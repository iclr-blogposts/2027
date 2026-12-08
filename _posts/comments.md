
<!-- ## Baselines for Accident Prediction

We group existing approaches into six model classes: negative binomial regression, multilayer perceptrons and gradient-boosted trees, node embedding methods, graph neural networks, spatio-temporal graph neural networks, and convolutional neural networks on imagery. These models estimate the label $$y_{uv}$$ of each road segment to predict accident-related outcomes using some subset of the node features $$x_v$$, edge features $$e_{uv}$$, graph structure $$G$$ and past labels.

| Model class | Uses the graph | Uses time | Inputs | Typical task |
| --- | --- | --- | --- | --- |
| Negative binomial regression | no | no | AADT, length, a few edge features | network screening by agencies |
| MLPs and gradient-boosted trees | through hand-crafted features | no | node and edge features | baselines on tabular data |
| Node embedding methods | structure only, unsupervised | no | graph, optionally features | baselines on a fixed graph |
| Graph neural networks | yes | per snapshot | node and edge features, optionally image embeddings | monthly or long-term risk on road networks |
| Spatio-temporal GNNs | yes | yes | time-varying node features | hourly or daily forecasting in cities |
| CNNs on imagery | no | no | satellite images, rasterized maps or traces | risk maps where records are sparse |

### Negative Binomial Regression

U.S. transportation agencies predict accidents with safety performance functions (SPFs) from the AASHTO Highway Safety Manual. An SPF uses negative binomial regression, a generalized linear model for overdispersed counts, and is typically fitted separately for each road type:

$$
\mathbb{E}[y_{uv}] = \ell_{uv} \cdot \mathrm{AADT}_{uv}^{\beta_1} \cdot \exp\left(\beta_0 + \beta^\top z_{uv}\right),
$$

where $$\ell_{uv}$$ is the segment length, $$\mathrm{AADT}_{uv}$$ is the average daily traffic volume, and $$z_{uv}$$ denotes a few other edge features such as lane count or speed limit. Agencies use it for network screening, which flags segments with more accidents than the model expects <d-cite key="gayah2024calibration"></d-cite>.

SPFs are suited to ranking segments of one road type in one state where traffic volume is measured. They have few parameters, and their coefficients are directly interpretable, since an agency can read off how much expected accidents change with each additional lane or unit of speed limit. This transparency is one reason SPFs remain standard practice, and the more flexible models below typically give it up. However, each state and road type needs its own calibration <d-cite key="srinivasan2013spf"></d-cite>. They use only a few hand-picked features, ignore neighboring segments, and cannot be applied where AADT is missing.

### Multilayer Perceptrons and Gradient-Boosted Trees

These models replace the log-linear form with a learned function of the features at both ends of a segment and on the segment itself

$$
\hat{y}_{uv} = g\left(x_u, x_v, e_{uv}\right),
$$

where $$g$$ is a multilayer preceptrons model or a gradient-boosted tree ensemble such as XGBoost. Graph structure enters only through hand-crafted node features such as degree and betweenness centrality.

These models are fast, handle heterogeneous tabular features well, and are a necessary baseline for any graph-based method. Their limitation is that each segment is predicted independently. Risk on adjacent roads is invisible unless it is engineered into the features.

### Node Embedding Methods

Node embedding methods such as DeepWalk and Node2Vec learn an unsupervised embedding $$\omega_v$$ for each node from the graph structure alone. They sample random walks on $$G$$ and maximize the skip-gram objective

$$
\max_{\omega} \sum_{v \in V} \sum_{u \in C(v)} \log \frac{\exp\left(\omega_u^\top \omega_v\right)}{\sum_{w \in V} \exp\left(\omega_w^\top \omega_v\right)},
$$

where $$C(v)$$ is the set of nodes that co-occur with $$v$$ within a window of the walks. Node2Vec biases the walks with a return and an in-out parameter to interpolate between breadth-first and depth-first exploration. The learned graph embeddings are combined with the original road features and fed into a prediction model, $$\hat{y}_{uv} = g\left([x_u \,\|\, \omega_u], [x_v \,\|\, \omega_v], e_{uv}\right)$$.

Node embeddings capture the position of a segment in the network without using labels. These methods are transductive, because their embeddings are trained for a fixed set of nodes seen during training and cannot directly transfer to a new city or state. The model would need to retrain the embeddings before applying them elsewhere. The embedding step also ignores node and edge features.

### Graph Neural Networks

A GNN learns node representations $$h_v$$ by message passing along the road graph. It starts from $$h_v^{(0)} = x_v$$ and, for $$K$$ layers, updates each node from its neighbors $$N(v)$$ as

$$
h_v^{(k+1)} = \phi\left(h_v^{(k)},\ \mathrm{AGG}\left\{\psi\left(h_v^{(k)}, h_u^{(k)}, e_{uv}\right) : u \in N(v)\right\}\right),
\qquad
\hat{y}_{uv} = g\left(h_u^{(K)}, h_v^{(K)}, e_{uv}\right).
$$

After $$K$$ layers, the prediction for a segment depends on roads up to $$K$$ hops away. Standard architectures differ in $$\phi$$, $$\psi$$ and the aggregator. GCN averages the neighbors with degree normalization, $$h_v^{(k+1)} = \sigma\big(\sum_{u \in N(v) \cup \{v\}} (d_u d_v)^{-1/2} W h_u^{(k)}\big)$$. GraphSAGE combines a node's representation with an aggregate of its sampled neighbors, $$h_v^{(k+1)} = \sigma\big(W [h_v^{(k)} \,\|\, \mathrm{AGG}\{h_u^{(k)}\}]\big)$$. GIN sums the neighbors and applies an MLP, $$h_v^{(k+1)} = \mathrm{MLP}\big((1+\epsilon) h_v^{(k)} + \sum_{u \in N(v)} h_u^{(k)}\big)$$, which makes it as expressive as the Weisfeiler-Lehman test.

Two extensions address the data problems described earlier. Multitask learning trains a shared encoder with one prediction head per state, so that states with few records borrow strength from the others. An auxiliary task that predicts traffic volume on each edge, trained jointly as $$L = \tfrac{1}{2}\left(L_{\text{accident}} + L_{\text{volume}}\right)$$, pushes the representation to encode exposure even where AADT is not an input. Road geometry can also enter the messages, for example through the angles and directions of the roads that meet at an intersection.

Node features can also include image embeddings. A pretrained vision encoder such as a ViT or CLIP maps the satellite image $$I_v$$ around each node to $$z_v = \mathrm{Enc}(I_v)$$, or a general-purpose geospatial encoder such as MOSAIKS <d-cite key="rolf2021mosaiks"></d-cite>, SatCLIP <d-cite key="klemmer2025satclip"></d-cite> or AlphaEarth Foundations <d-cite key="brown2025alphaearth"></d-cite> supplies the embedding directly. The image embedding is then fused with the graph representation, either by an MLP applied to their combined values $$[h_v^{(K)} \,\|\, z_v]$$, by a gate $$\alpha_v = \sigma\big(W_g [h_v^{(K)} \,\|\, z_v]\big)$$ that mixes the two as $$\alpha_v \odot h_v^{(K)} + (1 - \alpha_v) \odot W_z z_v$$, or by a mixture of experts that routes each node to specialized subnetworks.

GNNs suit monthly or long-term risk on a state or city road network. They use the roads around each segment and are inductive. After learning from one network, they can apply the learned parameters to unseen nodes or graphs, allowing one model to share parameters across states. Their main limitation is over-smoothing, in which repeated neighborhood aggregation drives the representations of adjacent segments toward each other and blurs sharp local differences in risk.

### Spatio-Temporal Graph Neural Networks

For short time steps, the graph is observed as a sequence $$G^1, \dots, G^t$$ with time-varying node features $$X^\tau$$. A spatio-temporal GNN applies a graph layer at each step and a recurrent or temporal convolution layer across steps

$$
H^\tau = \mathrm{GNN}\left(G^\tau, X^\tau\right), \qquad
s^\tau = \mathrm{GRU}\left(s^{\tau-1}, H^\tau\right), \qquad
\hat{y}^{\,t+1} = g\left(s^t\right).
$$

DCRNN, STGCN and Graph WaveNet follow this pattern on road graphs. City-scale models use regions as nodes. GSNet <d-cite key="wang2021gsnet"></d-cite> builds three graphs that link regions with similar accident history, road structure and points of interest, applies graph convolutions on each, and models time with a GRU and temporal attention. RiskOracle <d-cite key="zhou2020riskoracle"></d-cite> uses edge weights that change over time. A grid, as in Hetero-ConvLSTM <d-cite key="yuan2018hetero"></d-cite>, is the special case in which each cell is linked to its neighboring cells and a convolutional LSTM plays the role of the GNN. ALCo-FM <d-cite key="neogi2025alcofm"></d-cite> trains one model on 15 U.S. cities with graph attention over hexagonal cells and a sparse transformer over the whole city, then fine-tunes it on new cities with little data.

At hourly resolution, almost every label is zero, so these models modify the loss or the labels. GSNet and SSL-eKamba <d-cite key="tan2024sslekamba"></d-cite> weight the loss by risk level, $$L = \sum_{uv} w(y_{uv})\, \ell(\hat{y}_{uv}, y_{uv})$$, assigning larger $$w$$ to rarer, higher-risk labels, while RiskOracle transforms the zero labels before training.

Spatio-temporal GNNs are suited to forecasting over the next few hours or days and can help guide the deployment of police or ambulances. They capture daily and weekly patterns, as well as changes in weather and traffic. However, they require dense and recent dynamic inputs such as taxi trips or traffic counts. These face extremely sparse labels and have mostly been evaluated on only one or two cities.

### Convolutional Neural Networks on Imagery

These models predict risk directly from images, without a road graph, as

$$
\hat{y}(I) = g\left(\mathrm{CNN}(I)\right),
$$

where $$I$$ is a satellite tile, possibly stacked with rasterized road maps or GPS traces as extra channels, and $$\hat{y}$$ is either a class for the whole tile or a risk value for every pixel. In the tile-level form, a CNN classifies each satellite tile into a few safety levels <d-cite key="najjar2017combining"></d-cite>. In the pixel-level form, the satellite image, the road map and GPS trajectories are stacked into one tensor, encoded by a ResNet, and decoded into a dense risk map at a resolution of a few meters <d-cite key="he2021inferring"></d-cite>.

Satellite imagery can cover every road and reveal geometry, crosswalks and land use that tabular features omit. This makes image-based models useful in regions with sparse accident records, the same setting in which Jean et al. <d-cite key="jean2016combining"></d-cite> mapped poverty from satellite images. However, images also reflect how busy a place is, so a model may learn exposure rather than risk. Imagery also carries licensing costs, and pixel or tile outputs must still be mapped back to road segments for decisions. -->













# Traffic crashes cause about 1.16 million deaths each year, and machine learning offers a way to find high-risk roads before crashes occur. 
# # \ziniu{in united states, how many} 
# Existing studies use different data, prediction units and label definitions, so their results are hard to compare. # for example, one way to model this problem is by revieweing the road network as a graph. (to formulate the problem) the edges of the graph is the roads and the edge has a road label. for each edge or vertex, there have attributes and features(weather, aadt, or others). with atonomous driving veachles, images by satellite or automous veachles itself. (mention the advanced technology) (add some hints and backgrounds)
# In this blogpost, we formulate accident prediction as a learning problem on road graphs and identify three challenges for benchmarks, namely noisy and underreported labels, systematically missing features, and metrics that do not match agency decisions. 
# # no need to "formulate" , just discuss from the p of machine learning.
# For each challenge, we propose a benchmark design principle and test it on several open-source benchmarks. We also discuss two extensions. The first is a model that combines road features with each road's own accident history and states how certain each estimate is. 
# # add more highlights, more take aways.
# The second is the role of explainable AI in models that inform public safety decisions. # transition?