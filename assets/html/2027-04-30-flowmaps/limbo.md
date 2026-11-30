
### Flow Map parametrization

In flow matching the model need not output the vector field directly. As long as we can recover the vector field from the model's parametrization, we can use the parametrization we want. Furthermore, like in flow matching, the specific flowmap parametrization can have a significant effect on the quality of the trained model.


#### Mean velocity

We write the mean velocity $u$ as the mean velocity along the trajectory:

$$ u(x,s,t) =  \frac{1}{t-s} \int_s^t v_l   (F(x,s,l)) dl $$

And thus:

$$ F(x,s,t) = x + (t-s) u(x,s,t) $$ 

<div class="l-body" style="display: flex; justify-content: center;">
  <iframe src="{{ 'assets/html/2027-04-30-flowmaps/mean_velocity.html' | relative_url }}"
          style="width: 100%; max-width: 740px; height: 400px; border: 0;"
          scrolling="no"></iframe>
</div>


Our neural network models $  u_\theta(x,s,t) \approx  u(x,s,t) $ and it's optimized using the same losses we saw before

<details markdown="1" style="border: 1px solid rgba(128,128,128,0.35); border-radius: 6px; padding: 0.6em 1em; margin: 1.2em 0;">
<summary style="cursor: pointer; font-weight: 600;">Details: the Euler and Lagrangian losses in terms of $u$</summary>

Plugging this mean velocity parametrization into the losses we have

**Euler**: with $F = x + (t-s)\,u$,

$$
\partial_s F(x,s,t) = -u(x,s,t) + (t-s)\,\partial_s u(x,s,t)$$

$$
\nabla_x F(x,s,t) = I + (t-s)\,\nabla_x u(x,s,t)
$$

Substituting into $\nabla_x F(x,s,t)\, v_s(x) + \partial_s F(x,s,t) = 0$:

$$
v_s(x) - u(x,s,t) + (t-s)\Big[\partial_s u(x,s,t) + \nabla_x u(x,s,t)\,v_s(x)\Big] = 0
$$

which, with $u_\theta$ in place of $u$, gives the loss

$$
\mathcal{L}_{\text{Eul}} = \Big\| v_s(X_s) - u_\theta(X_s,s,t) + (t-s)\Big[\partial_s u_\theta(X_s,s,t) + \nabla_x u_\theta(X_s,s,t)\,v_s(X_s)\Big] \Big\|_2^2
$$

**Lagrangian**: with $F = x + (t-s)\,u$,

$$
\partial_t F(x,s,t) = u(x,s,t) + (t-s)\,\partial_t u(x,s,t)
$$

Substituting into $\partial_t F(x,s,t) = v_t\big(F(x,s,t)\big)$:

$$
v_t\big(x + (t-s)\,u(x,s,t)\big) - u(x,s,t) - (t-s)\,\partial_t u(x,s,t) = 0
$$

which, with $u_\theta$ in place of $u$, gives the loss

$$
\mathcal{L}_{\text{Lag}} = \Big\| v_t\big(X_s + (t-s)\,u_\theta(X_s,s,t)\big) - u_\theta(X_s,s,t) - (t-s)\,\partial_t u_\theta(X_s,s,t) \Big\|_2^2
$$

</details>

Note that on the *diagonal* $s=t$ the mean velocity is simply the instantaneous velocity $u(x,s,s) = v_s(x)$. And the corresponding losses for $u_\theta$ simply reduce to $ \|\|u_\theta(x,s,s) - v_s(x)\|\|_2^2 $. It is just reproducing the vector field!


#### X1-like-pred

The network outputs $\hat x_1(x,s,t) = x + (1-s)\,u(x,s,t)$ so

$$
u(x,s,t) = \frac{\hat x_1(x,s,t) - x}{1-s}
$$

$$
F(x,s,t) = x + \frac{t-s}{1-s}\,\big(\hat x_1(x,s,t) - x\big)
$$

<div class="l-body" style="display: flex; justify-content: center;">
  <iframe src="{{ 'assets/html/2027-04-30-flowmaps/x1_pred.html' | relative_url }}"
          style="width: 100%; max-width: 740px; height: 400px; border: 0;"
          scrolling="no"></iframe>
</div>

<details markdown="1" style="border: 1px solid rgba(128,128,128,0.35); border-radius: 6px; padding: 0.6em 1em; margin: 1.2em 0;">
<summary style="cursor: pointer; font-weight: 600;">Details: the Euler and Lagrangian losses in terms of $\hat x_1$</summary>



**Euler**: 

$$
\partial_s F(x,s,t) = -\frac{1-t}{(1-s)^2}\,\big(\hat x_1(x,s,t) - x\big) + \frac{t-s}{1-s}\,\partial_s \hat x_1(x,s,t)$$

$$
\nabla_x F(x,s,t) = \frac{1-t}{1-s}\,I + \frac{t-s}{1-s}\,\nabla_x \hat x_1(x,s,t)
$$

Substituting into $\nabla_x F(x,s,t)\, v_s(x) + \partial_s F(x,s,t) = 0$:

$$
\frac{1-t}{1-s}\,v_s(x) - \frac{1-t}{(1-s)^2}\,\big(\hat x_1(x,s,t) - x\big) + \frac{t-s}{1-s}\Big[\partial_s \hat x_1(x,s,t) + \nabla_x \hat x_1(x,s,t)\,v_s(x)\Big] = 0
$$

which, with $\hat x_{1,\theta}$ in place of $\hat x_1$, gives the loss

$$
\mathcal{L}_{\text{Eul}} = \Big\| \frac{1-t}{1-s}\,v_s(X_s) - \frac{1-t}{(1-s)^2}\,\big(\hat x_{1,\theta}(X_s,s,t) - X_s\big) + \frac{t-s}{1-s}\Big[\partial_s \hat x_{1,\theta}(X_s,s,t) + \nabla_x \hat x_{1,\theta}(X_s,s,t)\,v_s(X_s)\Big] \Big\|_2^2
$$

**Lagrangian**:

$$
\partial_t F(x,s,t) = \frac{\hat x_1(x,s,t) - x}{1-s} + \frac{t-s}{1-s}\,\partial_t \hat x_1(x,s,t)
$$

Substituting into $\partial_t F(x,s,t) = v_t\big(F(x,s,t)\big)$:

$$
\frac{\hat x_1(x,s,t) - x}{1-s} + \frac{t-s}{1-s}\,\partial_t \hat x_1(x,s,t) - v_t\big(F(x,s,t)\big) = 0
$$

which gives the loss

$$
\mathcal{L}_{\text{Lag}} = \Big\| \frac{\hat x_{1,\theta}(X_s,s,t) - X_s}{1-s} + \frac{t-s}{1-s}\,\partial_t \hat x_{1,\theta}(X_s,s,t) - v_t\big(F_\theta(X_s,s,t)\big) \Big\|_2^2
$$


Note that these losses involve multiplicative constants depending on $(t,s)$ pair which can be removed or modified depending on how we so desire to weight each time pair loss.

</details>

## Learning without a teacher

Until now we always assumed access to the true vector field $v_t$. This is typically done from a *teacher model* $v_\theta$ that was previously trained via standard flow matching. However, a poet once said for teachers to 'leave them kids alone'  <span style="color:blue">Ok, im being goofy, probably should remove this</span>. Thus, the question then is: Can we train a model without a pretrained teacher $v_\theta$? Yes, and there are two ways to go about this: 
- You can be your own teacher, meaning that your model learns the vector field as it trains.
- You can use some object that you can sample from such that it is a viable proxy for your target unknown vector field. 

They are non-exclusive, meaning you can combine both types of approximations for training. This also show-cases the difference between our losses as *where* we evaluate the velocity makes a difference on the type of proxies available

### Random variable

We already know that our vector field is the expected value of a random variable: $v_s(x_s) =  E[X_1 - X_0 \| X_s = x_s]$. So $X_1 - X_0 \| X_s = x_s$ is an unbiased estimate of our vector field at time $s$. If we can sample from it then we can use it for optimization in a very similar manner to flow matching. How to sample from it? Same way as FM, sampling $X_s$ conditionally. More specifically, sample $(X_1 , X_0)$ and a time $s$. Define $X_s$ accordingly by the interpolator. 

Define 

This also 

## Bootstrapping the diagonal with a model

Now, beyond replacing the diagonal with the random variable you can "mix-and-match" a random variable estimate with a model estimate $v_\theta$ of the true velocity. As we saw before, $u_\theta(X_t,t,t)$ is already training the velocity model anyway.




This is particularly needed for the lagrangian formulation. The random variable replacement requires sampling $V_t| X_t = F(x,s,t)$. Meaning you want the instantaneous velocity *where you land*. 
It is not trivial to get this through random sampling without a model. The easy random tuple to sample from is $(X_s,V_s)$, that is, the velocity at the initial pont. This makes it so that in practice you require a model to estimate the velocity in your target location. You can train it before training the flow map, (that is, a pertained FM as *a teacher* ) or train it *along with the flowmap*. 
For the euler formulation, while it is not needed, you can still use it. <span style="color:blue">quote iMF?</span>.

You can even use same model as $u_\theta(x,s,s)$ is training the target velocity anyway.


---

### Limbo

$$\partial_s F(x,s,t) = -\,v_s(x) + \int_s^t \nabla v_l\big(F(x,s,l)\big)\,\partial_s F(x,s,l)\,dl.$$





### Replacing the diagonal with random variable

Similarly to what we do in flow matching, we can replace $u(x,s,s)$ with an unbiased random variable 
$ V_s | x_s $ thus 

**Euler**


$$ \bbox[lightblue,30px,border:2px solid blue] {
E \Big[ V_s | x  - u(x,s,t)   + (t-s)\Big[\partial_s u(x,s,t) + \nabla_x u(x,s,t)\, V_s | x \Big]  \Big] = 0
} 
$$


**Lagrangian**:

Write $x_t =  x + (t-s)\,u(x,s,t)  $

$$ \bbox[lightblue,30px,border:2px solid blue] {
E \Big[  V_t | x_t - u(x,s,t) - (t-s)\,\partial_t u(x,s,t)   \Big] = 0 
} 
$$


Which you can optimize the same way as in flow matching with MSE. 




### Flow matching as a special case

Note that your $u_\theta$ will still recover standard flow matching target in the diagonal $s=t$ as the $(t-s)$ terms become zero. This holds for both formulations.

$$ \| u_\theta(X_t,t,t) - V_t \|_2^2 $$




For both losses, minimizing the mean velocity loss for term $(s,t)$ involves evaluating the mean velocity on the diagonal $(s,s)$ or $(t,t)$ respectively. The two previous equations are valid for any arbitrary flow-map. However that it's not enough for our propose. They need to correspond to the flow matching mean velocity. That is: 
$u(x,s,s) = E[V_s|X_s=x]$. If the diagonal is not accurate, then our network is modeling a consistent but incorrect flow-map.






----


Which can be obtained in differential from:

$$ \partial_t F(x,s,t) = \partial_t \int_s^t v_l ( F(x,s,l) ) dl =  v_t ( F(x,s,t))  $$



<details markdown="1" style="border: 1px solid rgba(128,128,128,0.35); border-radius: 6px; padding: 0.6em 1em; margin: 1.2em 0;">
<summary style="cursor: pointer; font-weight: 600;">Derivation short hand</summary>


$$ F( F(x,s,r),r,t) = F( x, s,t) $$

Write $y=F(x,s,r)$ for short. Derivating with respect to $r$ gives us:

$$ \nabla F(y,r,t) \partial_r F(x,s,r) + \partial_r F(y,r,t)  = 0$$


And using $ \partial_t F(x,s,t) = v_t(F(x,s,t) )$ we get

$$ \nabla F(y,r,t) v_r(y) + \partial_r F(y,r,t)  = 0$$


**Euler**. 

Set $r=s$, then $y=x$ and the equation reduces to:

$$ \nabla F(x,s,t) v_s(x) + \partial_s F(x,s,t)  = 0$$

**Lagrangian**. 

It was already implied by our construction of the Flow map but we can also recover it from this equation. Setting $r=t$, we have that $\nabla_x F(x,t,t) = I$ and

$$ v_t(F(x,s,t)) + \partial_t F(x,s,t)  = 0$$


</details>
