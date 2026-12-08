// Adapted from the November 24 neuron-zoom report. The live widget also supplies
// final-position tensors directly from its inference worker.
/* One color per signed logit value across every question, view and resolution. */
(() => {
  "use strict";

  const limit = 10;
  const softScale = 0.0001;
  const extent = Math.asinh(limit / softScale);
  // Paired stops have matching OKLab lightness. The legend and marks both
  // interpolate their sRGB values at equal steps on the transformed axis.
  const stops = [[139, 56, 19], [216, 150, 113], [247, 246, 243], [99, 186, 167], [15, 99, 88]];
  const rgb = channels => "rgb(" + channels.join(", ") + ")";
  const gradient = "linear-gradient(90deg in srgb, " + stops.map(rgb).join(", ") + ")";

  function position(value) {
    if (!Number.isFinite(value)) throw new TypeError("Expected a finite logit contribution");
    const clipped = Math.max(-limit, Math.min(limit, value));
    return (1 + Math.asinh(clipped / softScale) / extent) / 2;
  }

  function channels(value) {
    const index = position(value) * (stops.length - 1);
    const left = Math.min(Math.floor(index), stops.length - 2);
    const fraction = index - left;
    return stops[left].map((c, i) => Math.round(c + fraction * (stops[left + 1][i] - c)));
  }

  function ink(value) {
    const [r, g, b] = channels(value).map(channel => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return (luminance + 0.05) / 0.05 >= 1.05 / (luminance + 0.05) ? "#000" : "#fff";
  }

  function legend(winner, foil) {
    function span(text) {
      const el = document.createElement("span");
      el.textContent = text;
      return el;
    }
    const key = document.createElement("div");
    key.className = "contribution-scale";
    key.setAttribute("role", "figure");
    const description = "Net contribution in logits. Orange favors “" + foil + "” and teal favors “" + winner +
      "”. Zero is neutral. Darker colors show larger magnitudes. The inverse hyperbolic sine scale expands " +
      "small differences near zero, with a soft scale of 0.0001 logit. Colors saturate at −10 and +10 logits.";
    key.setAttribute("aria-label", description);
    key.title = description;
    const headings = document.createElement("div");
    headings.className = "contribution-scale-heading";
    headings.append(span("Toward “" + foil + "”"), span("Net logits · nonlinear"), span("Toward “" + winner + "”"));
    const ramp = document.createElement("div");
    ramp.className = "contribution-ramp";
    ramp.style.backgroundImage = gradient;
    const ticks = document.createElement("div");
    ticks.className = "contribution-ticks";
    for (const [value, label] of [[-limit, "≤−10"], [-0.01, "−0.01"], [0, "0"], [0.01, "+0.01"], [limit, "≥+10"]]) {
      const tick = span(label);
      tick.className = "contribution-tick";
      tick.dataset.value = String(value);
      tick.style.left = (100 * position(value)) + "%";
      ticks.append(tick);
    }
    key.append(headings, ramp, ticks);
    return key;
  }

  window.RecallZoomColors = {color: value => rgb(channels(value)), ink, legend};
})();

/* The model always occupies one world. Geometry and picking share its oblique projection. */
window.NeuronModelWorld = (() => {
  "use strict";

  const UX = 1, UY = .145, VX = -.52, VY = .57;
  const DET = UX * VY - UY * VX;
  const mono = 'ui-monospace, "SFMono-Regular", Consolas, monospace';
  const sans = '"Inter", system-ui, sans-serif';
  const point = (x, y) => ({x, y});
  const add = (a, b) => point(a.x + b.x, a.y + b.y);
  const project = (origin, u, v, z = 0) => point(origin.x + u * UX + v * VX, origin.y + u * UY + v * VY - z);
  const unproject = (origin, x, y, z) => {
    const dx = x - origin.x, dy = y - origin.y + z;
    return [(dx * VY - dy * VX) / DET, (UX * dy - UY * dx) / DET];
  };
  const quad = (origin, u, v, w, h, z) => [
    project(origin, u, v, z), project(origin, u + w, v, z),
    project(origin, u + w, v + h, z), project(origin, u, v + h, z)
  ];
  function box(points) {
    const xs = points.map(p => p.x), ys = points.map(p => p.y);
    const x = Math.min(...xs), y = Math.min(...ys);
    return {x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y};
  }
  const overlaps = (a, b) => a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;
  function path(g, points, close = false) {
    g.beginPath();
    g.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
    if (close) g.closePath();
  }
  function face(g, points, fill, stroke, width) {
    path(g, points, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke && width) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
  }
  function line(g, points, color, width) {
    path(g, points);
    g.strokeStyle = color; g.lineWidth = width; g.stroke();
  }
  function text(g, p, str, px, color, scale, opts = {}) {
    g.save(); g.translate(p.x, p.y);
    if (opts.slope) g.rotate(Math.atan(UY));
    g.font = (opts.bold ? "650 " : "500 ") + (px / scale) + "px " + (opts.mono ? mono : sans);
    g.fillStyle = color; g.textAlign = opts.align || "left"; g.textBaseline = opts.baseline || "middle";
    if (opts.halo) {
      g.strokeStyle = "#07141d"; g.lineWidth = 3 / scale;
      g.strokeText(str, 0, 0);
    }
    g.fillText(str, 0, 0); g.restore();
  }
  function solid(g, item, roofColor, wallColor, edge, s, wire, sideColor = "#1c3440") {
    const {roof, depth} = item;
    const down = p => point(p.x, p.y + depth);
    const a = roof[1], b = roof[2], c = roof[3], hair = .72 / s;
    face(g, [a,down(a),down(b),b], wire ? null : sideColor, edge, hair);
    face(g, [b,down(b),down(c),c], wire ? null : wallColor, edge, hair);
    face(g, roof, roofColor, edge, hair);
  }
  function geometry(origin, u, v, w, h, z = 0, depth = 0) {
    const roof = quad(origin, u, v, w, h, z), mid = project(origin, u + w/2, v + h/2, z);
    return {origin,u,v,w,h,z,depth,roof, x:mid.x,y:mid.y,
      bounds:box(roof.concat(roof.map(p => point(p.x, p.y + depth))))};
  }
  function tensorGrid(g, item, cols, rows, color, scale) {
    // Native row/column boundaries stay in place. Each finer grid bisects the
    // previous bins, including the short final bin of the vocabulary matrix.
    const stride = (n, size) => 2 ** Math.max(0,Math.ceil(Math.log2(n*5/Math.max(1,size*scale))));
    const horizontal = stride(cols,item.w), vertical = stride(rows,item.h*DET);
    const p = (a,b) => project(item.origin,item.u+a*item.w,item.v+b*item.h,item.z);
    g.beginPath();
    function segment(a,b) { g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); }
    for(let i=horizontal;i<cols;i+=horizontal)segment(p(i/cols,0),p(i/cols,1));
    for(let j=vertical;j<rows;j+=vertical)segment(p(0,j/rows),p(1,j/rows));
    g.strokeStyle=color; g.lineWidth=.56/scale;g.stroke();
  }
  const abbreviated = value => {
    if (!value) return "0";
    const magnitude = Math.abs(value);
    const digits = magnitude >= .001 ? Number(magnitude.toPrecision(3)).toString() : magnitude.toExponential(1);
    return (value < 0 ? "−" : "+") + digits;
  };
  function distanceToSide(item,x,y) {
    const [u,v] = unproject(item.origin,x,y,item.z);
    return Math.min(u-item.u, item.u+item.w-u, v-item.v, item.v+item.h-v);
  }

  // Coordinate units depend on the basis and hook. Scale a linear palette to
  // the actual largest absolute coefficient in this heatmap at this position.
  const zeroRGB = [216, 229, 237], negativeRGB = [177, 66, 127], positiveRGB = [37, 102, 167];
  function activationColor(value, scale) {
    const fraction = scale > 0 ? Math.min(1, Math.abs(value) / scale) : 0;
    const stop = value < 0 ? negativeRGB : positiveRGB;
    const rgb = zeroRGB.map((a,i) => Math.round(a + fraction * (stop[i] - a)));
    return "rgb(" + rgb.join(", ") + ")";
  }
  const packedFloats = new WeakMap();
  function finalCoordinates(pack, width) {
    if (pack.values && pack.values.length === width) return pack.values;
    const count = pack.shape.at(0);
    if (count < 1 || pack.shape.slice(1).reduce((p,d) => p*d,1) !== width)
      throw Error("Activation tensor width disagrees with its coordinate index");
    if (!packedFloats.has(pack)) {
      const bytes = Uint8Array.from(atob(pack.f32le), c => c.charCodeAt(0));
      if (bytes.length !== count*width*4) throw Error("Invalid packed activation length");
      const view = new DataView(bytes.buffer);
      const final = Float32Array.from({length:width}, (_,i) => view.getFloat32(4*((count-1)*width+i),true));
      packedFloats.set(pack,final);
    }
    return packedFloats.get(pack);
  }

  function create(trace, colorFn, context, bases = null, residuals = null, headWeights) {
    const data = trace.layers, model = trace.model, ids = new Map(), layers = [];
    const color = typeof colorFn === "function" ? colorFn : window.RecallZoomColors.color;
    const hudInk = window.RecallZoomColors?.ink || (() => "#142626");
    const q = trace.task.input_tokens.length;
    const sum = array => array.reduce((a,b) => a+b,0);
    const headWidth = model.d_model / model.n_heads;
    const fmt = n => n.toLocaleString('en-US');
    const serial = model.architecture?.residual_layout === 'serial';
    const hasNorm = model.architecture?.normalization !== 'none';
    const absolutePositions = model.architecture?.position_embedding === 'learned_absolute';
    const activation = model.architecture?.activation ?? 'GELU';
    const modelName = model.id === 'noanabeshima/tiny_model' ? 'TinyModel' : 'Pythia-70M-deduped';
    const branchNames = ['attention','mlp'];
    const basisNames = ['neuron', 'sae', 'pca'];
    const modes = data.map(() => ({attention:'neuron',mlp:'neuron'}));
    let quantity = 'contribution', circuitFrame = null;
    const liveMaps = () => Boolean(circuitFrame);
    const waitingText = () => circuitFrame.status === 'error' ? 'Circuit heatmaps unavailable' : 'Loading circuit heatmaps';
    const originAt = i => point(42*i,-121*i);
    const make = (id,kind,label,description,geom,extra = {}) => {
      const item = {id,kind,label,description,...geom,...extra};
      ids.set(id,item);
      return item;
    };
    const operation = (stage,id,key,label,short,detail,shape,args,geometryArgs,extra={}) => {
      const item = make(id,"operation",label,detail,geometry(stage.origin,...geometryArgs),{
        op:key,short,shape,dimensions:args,layer:stage.layer,...extra
      });
      stage.objects.push(item);
      return item;
    };
    const projectionNames = {q:'Query',k:'Key',v:'Value',o:'Output'};
    const projectionInk = {q:'#9effdc',k:'#ffd29b',v:'#d4bdff',o:'#acdeff'};
    const cleanAttentionRows = context.layers.map(row => {
      if (row.final_attention?.length === model.n_heads*q) return row.final_attention;
      const packed = row.causal_attention;
      const bytes = Uint8Array.from(atob(packed.f32le), c => c.charCodeAt(0));
      const floats = new DataView(bytes.buffer);
      return Float32Array.from({length:model.n_heads*q}, (_,i) =>
        floats.getFloat32(4*((Math.floor(i/q)*q+q-1)*q+i%q),true));
    });
    let attentionRows = cleanAttentionRows;

    function headProjection(layer, head, port) {
      return ids.get('b'+layer+'-h'+head+'-'+port) || null;
    }

    function weightShades(weights) {
      const colors = {};
      for (const side of [1,2,4,8]) {
        const stride = headWeights.bins/side;
        colors[side] = Array.from({length:side*side},(_,i)=>{
          let total=0;
          const row=Math.floor(i/side)*stride, col=(i%side)*stride;
          for (let y=row;y<row+stride;y++) for (let x=col;x<col+stride;x++)
            total+=weights.tiles[y*headWeights.bins+x]**2;
          const rms=Math.sqrt(total)/stride;
          const v=Math.sqrt(rms/headWeights.max_rms);
          return 'rgb('+Math.round(38+168*v)+','+Math.round(51+157*v)+','+Math.round(63+150*v)+')';
        });
      }
      return colors;
    }

    // The same physical slices are drawn, picked, and used by every circuit edge.
    // Head order and Q/K/V order agree with the checkpoint's tensor decomposition.
    function layoutHeadTiles(host) {
      const isScore = host.op === 'scores';
      const ports = host.op === 'qkv' ? ['q','k','v'] : [isScore ? 'scores' : 'o'];
      const cols = 2**Math.ceil(Math.log2(model.n_heads)/2), rows = Math.ceil(model.n_heads/cols);
      const du = host.w/cols, dv = host.h/rows;
      host.headTiles = [];
      for (let head=0; head<model.n_heads; head++) {
        const u = host.u + (head%cols)*du + .55, v = host.v + Math.floor(head/cols)*dv + .7;
        const w = du-1.1, h = dv-1.4, z = host.z+.35;
        const bank = geometry(host.origin,u,v,w,h,z);
        bank.parts = ports.map((port,i) => {
          const pitch = w/ports.length, gap = Math.min(.36,pitch*.07);
          const geom = geometry(host.origin,u+i*pitch+gap,v+.4,pitch-2*gap,h-.8,z+.15);
          const existing = headProjection(host.layer,head,port);
          if (existing) return Object.assign(existing,geom);
          const id = 'b'+host.layer+'-h'+head+'-'+port;
          const label = 'Block '+host.layer+' · head '+head+' · ';
          if (isScore) return make(id,'operation',label+'attention probabilities',
            'Each stripe shows the probability assigned to one prompt token by this head at the final query position.',
            geom,{layer:host.layer,head,port,dimensions:q+' key positions',op:'head-attention'});
          const weights = headWeights.layers[host.layer][head][port];
          const size = port==='o' ? [model.d_model,headWidth] : [headWidth,model.d_model];
          const action = port==='o' ? 'Maps this head’s context channels into a residual-stream write.'
            : 'Maps a residual vector into this head’s '+projectionNames[port].toLowerCase()+' channels.';
          return make(id,'operation',label+projectionNames[port]+' weights',action+
            ' Brighter tiles have larger root-mean-square weights. The 8 × 8 grid groups output rows and input columns. Slice RMS '+weights.rms.toPrecision(4)+'.',
            geom,{layer:host.layer,head,port,op:'head-projection',dimensions:size[0]+' outputs × '+size[1]+' inputs',
              weightRms:weights.rms,weightTiles:weights.tiles,weightShades:weightShades(weights)});
        });
        host.headTiles.push(bank);
      }
    }
    const voxelBucket = 8;
    function bucketKey(x, y) {
      return Math.floor(x / voxelBucket) + "," + Math.floor(y / voxelBucket);
    }
    function makeField(stage, row, branch) {
      const layer = stage.layer, basis = modes[layer][branch], attention = branch === 'attention';
      const ctx = context.layers[layer], learned = bases?.layers[layer]?.[branch];
      const fieldId = (attention ? 'head-' : 'neuron-') + layer;
      let pack, idsBySlot, readout, writes, width, summary, site;
      const family = basis === 'neuron' ? (attention ? 'channel' : 'neuron') : basis;
      if (basis === 'neuron') {
        width = attention ? model.d_model : model.d_mlp;
        pack = attention ? ctx.head_context : (ctx.post_activation ?? ctx.post_gelu);
        writes = attention ? ctx.head_channel_writes.flat() : row.neurons;
        readout = attention ? ctx.head_channel_readout.flat() : ctx.neuron_readout;
        site = attention ? 'Attention context before the output projection' : 'Post-'+activation+' activation before the MLP output projection';
        summary = attention ? model.n_heads+' heads × '+headWidth+' channels' : fmt(width)+' MLP neurons';
      } else {
        const coords = learned?.[basis];
        if (!coords) throw Error('Missing '+basis+' coordinates for '+branch+' in block '+layer);
        ({width, activations:pack, readout, writes} = coords);
        idsBySlot = coords.ids;
        site = learned.site;
        summary = basis === 'pca' ? fmt(width)+' PCs · branch output' : '';
      }
      const cleanActivations = finalCoordinates(pack,writes.length);
      const cleanScale = cleanActivations.reduce((m,v) => Math.max(m,Math.abs(v)),0);
      const pending = Boolean(learned?.[basis]?.pending);
      let activations, sample, scale = cleanScale, available = !pending;
      if (liveMaps()) {
        sample = circuitFrame.layer?.(layer,branch,basis,quantity);
        available = !!sample;
        if (!available && circuitFrame.status==='ready') throw Error('Missing circuit heatmap for '+branch+' in block '+layer);
        activations = sample?.values ?? [];
        idsBySlot = sample?.ids;
        writes = sample?.writes ?? [];
        readout = sample?.readout;
        if (!cleanScale) scale = sample?.scale ?? 0;
      } else activations = cleanActivations;
      const count = activations.length;
      if (available && (count !== (idsBySlot?.length ?? width) || (readout && readout.length !== count)))
        throw Error('Mismatched coordinate arrays for '+branch+' in block '+layer);
      const sparse = basis === 'sae';
      const order = Array.from({length:count}, (_,i) => i);
      const slots = sparse ? order.filter(i => activations[i] !== 0).sort((a,b) => idsBySlot[a]-idsBySlot[b]) : order;
      if (sparse) summary = fmt(slots.length)+' active / '+fmt(width)+' SAE features';
      if (!available) summary = pending ? 'Select this site to load its SAE dictionary.' : waitingText();
      const description = basis === 'neuron' ? site+'. Voxels follow native index order.' :
        basis === 'pca' ? 'Each voxel is a principal component of the centered '+branch+' output after its projection. Components follow decreasing background variance.' :
        'Each voxel is an SAE feature active at the last token, ordered by its dictionary ID. The remaining features have zero activation here.';
      const field = make(fieldId,'family',
        (attention ? 'Attention' : 'MLP')+' · '+({neuron:attention?'head channels':'neurons',pca:'principal components',sae:'SAE features'}[basis]),
        description, geometry(stage.origin,...(attention ? [190,17,78,77] : [440,9,145,90]),2,0),{
          layer, basis, branch, quantity, width, scale, site, summary, family:attention?'head':'neuron',unitFamily:family,
          value:quantity==='contribution' ? (circuitFrame ? sample?.ledger?.[0] : row[branch+'_output']) : undefined,
          contribution:!circuitFrame || sample?.writes ? sum(writes) : undefined,
          ledger:sample?.ledger,coefficient:sample?.coefficient,available,cleanScale,reason:available ? null : summary,
          pending, siteKey:branch+'-'+layer,
          units:[], banks:[], pickBuckets:new Map(), textures:new Map(),
          coordinateSlots:sparse ? new Map(Array.from(idsBySlot ?? [],(id,i) => [id,i])) : null,
          readout
        });
      const nativeHeads = attention && basis === 'neuron';
      if (nativeHeads) {
        const bankCols = Math.ceil(Math.sqrt(model.n_heads*2)), bankRows = Math.ceil(model.n_heads/bankCols);
        const cols = Math.max(1,Math.round(Math.sqrt(headWidth/2))), rows = Math.ceil(headWidth/cols);
        for (let head=0; head<model.n_heads; head++) {
          const u = field.u + (head%bankCols)*field.w/bankCols + .85;
          const v = field.v + Math.floor(head/bankCols)*field.h/bankRows + 1.1;
          const w=field.w/bankCols-1.7, h=field.h/bankRows-2.2, imprint=4.3;
          const bank=make('b'+layer+'-head-'+head,'head','Block '+layer+' · attention head '+head,
            'This head contains '+headWidth+' context channels before the attention output projection. Their logit contributions sum to the head contribution.',
            geometry(stage.origin,u,v,w,h,field.z),{layer,branch,basis,quantity:'contribution',family:'head',head,index:head,
              value:circuitFrame ? (sample?.writes ? sum(writes.subarray(head*headWidth,(head+1)*headWidth)) : undefined) : row.heads[head]});
          field.banks.push(bank);
          if (!available) continue;
          for(let channel=0;channel<headWidth;channel++) {
            const slot=head*headWidth+channel,du=w/cols,dv=(h-imprint)/rows;
            addVoxel(field,family,slot,slot,activations[slot],writes[slot],readout?.[slot],
              u+channel%cols*du,v+Math.floor(channel/cols)*dv,du,dv,head,channel);
          }
        }
      } else {
        fillGrid(field,slots,idsBySlot,activations,writes,readout);
      }
      return prepareField(field);
    }
    function fillGrid(field,slots,idsBySlot,activations,writes,readout) {
      const cols=Math.max(1,Math.ceil(Math.sqrt(slots.length))), rows=Math.max(1,Math.ceil(slots.length/cols));
      const du=field.w/cols, dv=field.h/rows;
      slots.forEach((slot,k) => addVoxel(field,field.unitFamily,idsBySlot?.[slot] ?? slot,slot,
        activations[slot],writes[slot],readout?.[slot],field.u+k%cols*du,field.v+Math.floor(k/cols)*dv,du,dv));
    }
    function coordinateId(field,index) {
      if (field.checkpointId) return field.id+'-'+field.unitFamily+'-'+index;
      return 'b'+field.layer+'-'+(field.basis==='neuron' ? '' : field.branch+'-')+field.unitFamily+'-'+index;
    }
    function addVoxel(field,family,index,slot,activation,contribution,coefficient,u,v,pitchU,pitchV,head,channel) {
      const {basis,branch,scale,layer,quantity,site}=field;
      const value=quantity==='activation' ? activation : contribution;
      const width=pitchU*.79, height=pitchV*.68;
      const magnitude = quantity==='activation' ? (scale ? Math.min(1,Math.abs(value)/scale) : 0) :
        Math.min(1, Math.asinh(Math.abs(value)/.0001)/Math.asinh(10/.0001));
      const depth = Math.min(pitchU,pitchV*DET)*(.31+.105*Math.sign(value)*magnitude);
      const z=field.z+depth;
      const geom=geometry(field.origin,u+(pitchU-width)/2,v+(pitchV-height)/2,width,height,z,depth);
      const state = field.checkpoint;
      const name = family==='channel' ? 'head '+head+' · channel '+channel : family==='neuron' ? 'MLP neuron '+index :
        family==='coordinate' ? 'Residual coordinate '+index :
        (state ? 'Residual' : branch==='attention'?'Attention':'MLP')+(basis==='pca'?' PC '+(index+1):' SAE feature '+index);
      const desc = state ? field.description :
        basis==='pca' ? 'Signed projection of the centered '+branch+' output onto PC '+(index+1)+'.' :
        basis==='sae' ? 'Sparse feature activation of the '+branch+' output after its projection.' : site+'.';
      const roofColor = quantity==='activation' ? activationColor(value,scale) : color(value,{quantity,basis,branch,scale});
      const rgb=roofColor.match(/[\d.]+/g).map(Number);
      const shade=factor => 'rgb('+rgb.map(c=>Math.round(c*factor)).join(',')+')';
      const item = make(coordinateId(field,index),'unit',(state ? state.label : 'Block '+layer)+' · '+name,desc,geom,{
        layer,family,index,slot,basis,branch,quantity,value,activation,contribution,coefficient,scale,site,checkpointId:field.checkpointId,
        voxel:true,head,channel,color:roofColor,ink:quantity==='activation' ? (rgb[1]>137?'#101c29':'#fff') : hudInk(value),
        frontColor:shade(.65),sideColor:shade(.42)
      });
      const [a,b,c,d]=item.roof, lower=p=>point(p.x,p.y+depth);
      item.insetRoof=quad(field.origin,item.u+width*.13,item.v+height*.13,width*.74,height*.74,z);
      item.contour=[d,c,b].map(p=>point(p.x,p.y+depth*.5));
      item.rim=[d,a,b];
      item.rightFace=[b,lower(b),lower(c),c];
      item.frontFace=[c,lower(c),lower(d),d];
      field.units.push(item);
    }
    function prepareField(field) {
      field.paintOrder=field.units.slice().sort((a,b)=>(a.y+a.depth)-(b.y+b.depth));
      field.highestRoof=field.units.reduce((z,v)=>Math.max(z,v.z),field.z);
      let {x,y,w,h}=field.bounds;
      let right=x+w, bottom=y+h;
      for (const unit of field.paintOrder) {
        const b=unit.bounds;
        x=Math.min(x,b.x);y=Math.min(y,b.y);
        right=Math.max(right,b.x+b.w);bottom=Math.max(bottom,b.y+b.h);
        for(let row=Math.floor(b.y/voxelBucket);row<=Math.floor((b.y+b.h)/voxelBucket);row++) {
          for(let col=Math.floor(b.x/voxelBucket);col<=Math.floor((b.x+b.w)/voxelBucket);col++) {
            const key=col+','+row;
            if(!field.pickBuckets.has(key)) field.pickBuckets.set(key,[]);
            field.pickBuckets.get(key).push(unit);
          }
        }
      }
      field.bounds={x,y,w:right-x,h:bottom-y};
      return field;
    }
    const checkpoints = residuals?.checkpoints ?? [];
    const residualScales = {};
    function stateScale(basis) {
      if (!(basis in residualScales)) {
        let max = 0;
        for (const checkpoint of checkpoints) {
          const c = checkpoint[basis];
          for (const x of finalCoordinates(c.activations,c.width)) max=Math.max(max,Math.abs(x));
        }
        residualScales[basis]=max;
      }
      return residualScales[basis];
    }
    function makeStateField(stage,basis) {
      const {checkpoint,origin}=stage, layer=checkpoint.layer, branch='resid-'+checkpoint.stage;
      const c=checkpoint[basis];
      if (!c && (basis!=='sae' || !checkpoint.sae_unavailable)) throw Error('Missing residual coordinates at '+checkpoint.id);
      const sample=circuitFrame && c ? circuitFrame.state?.(checkpoint.id,basis,quantity) : null;
      const available=Boolean(c && !c.pending && (!liveMaps() || sample));
      if (c && !available && circuitFrame?.status==='ready') throw Error('Missing circuit heatmap at '+checkpoint.id);
      const indices=liveMaps() ? sample?.ids : c?.ids;
      const writes=(circuitFrame ? sample?.writes : c?.writes) ?? [], readout=circuitFrame ? sample?.readout : c?.readout ?? [];
      const values=liveMaps() ? sample?.values ?? [] : c ? finalCoordinates(c.activations,c.writes.length) : [];
      if ((!circuitFrame && values.length!==readout.length) || (available && (indices?.length ?? c.width)!==values.length)) throw Error('Mismatched residual coordinate arrays at '+checkpoint.id);
      const cleanScale=basis==='sae' ? (c ? finalCoordinates(c.activations,c.writes.length).reduce((m,v)=>Math.max(m,Math.abs(v)),0) : 0) : stateScale(basis);
      const scale=cleanScale || sample?.scale || 0;
      const slots=Array.from({length:values.length},(_,i)=>i).filter(i=>basis!=='sae' || values[i]!==0);
      const summary=c?.pending ? 'Select this site to load its SAE dictionary.' : !available ? (c ? waitingText() : 'SAE unavailable') : basis==='neuron' ? fmt(c.width)+' residual coordinates' :
        basis==='pca' ? fmt(c.width)+' shared residual PCs' : fmt(slots.length)+' active / '+fmt(c.width)+' SAE features';
      const description=!available ? (c ? summary : checkpoint.sae_unavailable) : circuitFrame ?
        'The residual rail follows the mixture of live and corrupt writes delivered to the final readout through this checkpoint.' : basis==='pca' ?
        'Signed projection of the centered residual state onto a principal component. Each checkpoint uses the same residual axes and corpus mean.' :
        basis==='sae' ? 'Active feature in the SAE trained at this residual checkpoint. Its readout gives one term of the cumulative state score.' :
        'A native coordinate of the accumulated residual vector at the final prompt position. Its signed readout is one term of the cumulative state score.';
      const field=make('residual-'+checkpoint.id,'family',checkpoint.label+' · residual stream',description,
        geometry(origin,691,-6,119,54,3),{
          layer,branch,basis,quantity,site:checkpoint.site,summary,checkpoint,checkpointId:checkpoint.id,
          pending:Boolean(c?.pending),siteKey:checkpoint.id,
          unitFamily:basis==='neuron'?'coordinate':basis, family:'residual',available,reason:!available ? description : null,
          value:available && quantity==='contribution' ? (circuitFrame ? sample.ledger[0] : checkpoint.direct) : undefined,
          contribution:!circuitFrame || sample?.writes ? sum(writes) : undefined,
          ledger:sample?.ledger,coefficient:sample?.coefficient,width:c?.width ?? 0,scale,cleanScale,units:[],banks:[],textures:new Map(),pickBuckets:new Map(),
          coordinateSlots:indices ? new Map(Array.from(indices,(id,i)=>[id,i])) : null,readout
        });
      fillGrid(field,slots,indices,values,writes,readout);
      return prepareField(field);
    }
    // For learned bases, move the output projection upstream of its heatmap.
    // The heatmap footprint itself stays fixed when the camera is zoomed in.
    function branchGeometry(branch, native) {
      if (branch==='attention') return {
        scores:native ? [133,10,46,87,5,3] : [131,10,24,87,5,3],
        'attn-out':native ? [274,10,39,87,6,4] : [159,10,28,87,6,4]
      };
      return {
        up:native ? [385,21,39,64,12,8] : [378,21,24,64,12,8],
        down:native ? [598,21,30,64,12,8] : [407,21,25,64,12,8]
      };
    }
    function createBlock(row) {
      const i=row.index, origin=originAt(i), d=fmt(model.d_model), m=fmt(model.d_mlp);
      const stage = make('block-'+i,'block','Block '+i,
        (serial ? 'The attention output is added to the input residual. The MLP reads that sum and adds its output to it.' : 'Attention and MLP both read the incoming residual stream. Their outputs add to it in parallel.')+' The block contribution includes both output biases.',
        geometry(origin,-9,-2,645,119,0,5),{layer:i,value:row.attention_output+row.mlp_output,objects:[]});
      const op=(name,label,short,detail,shape,dim,geom)=>operation(stage,'block-'+i+'-'+name,name,label,short,detail,shape,dim,geom);
      const attentionOps=branchGeometry('attention',true), mlpOps=branchGeometry('mlp',true);
      if (hasNorm) op('attn-norm','Attention layer norm','LN','Normalizes the '+d+'-dimensional input to the attention branch.','norm',d,[6,26,22,51,7,5]);
      layoutHeadTiles(op('qkv','Query, key and value weights by head','Q · K · V','Each head has separate query, key and value projections. The three slices in each tile read residual coordinates and write '+headWidth+' head coordinates.','qkv',d+' → 3 × '+d,[37,10,90,87,6,4]));
      layoutHeadTiles(op('scores','Causal attention by head','Attention','Each head compares queries with allowed keys. Its tile shows attention from the last position to every prompt token.','mask',q+' final-query probabilities per head',attentionOps.scores));
      stage.heads=makeField(stage,row,'attention');stage.objects.push(stage.heads);
      layoutHeadTiles(op('attn-out','Output projection weights by head','Wₒ','Each slice reads one head’s context channels and writes to all '+d+' residual coordinates. The full attention output sums these head writes and adds the projection bias.','matrix',d+' × '+d,attentionOps['attn-out']));
      if (serial) op('attn-add','Attention residual addition','+','Adds the attention output to the incoming residual. This sum feeds the MLP.','add',d,[318,67,18,18,5,4]);
      if (hasNorm) op('mlp-norm','MLP layer norm','LN','Independently normalizes the same block input for the MLP branch.','norm',d,[349,26,22,51,7,5]);
      op('up','MLP expansion and '+activation,'W↑','Projects '+d+' input channels into '+m+' preactivations and applies '+activation+'.','up',d+' → '+m,mlpOps.up);
      stage.neurons=makeField(stage,row,'mlp');stage.objects.push(stage.neurons);
      op('down','MLP contraction','W↓','Projects '+m+' neuron activations back to '+d+' residual channels.','down',m+' → '+d,mlpOps.down);
      op('add','Residual addition','+',serial ? 'Adds the MLP output to the residual coming from attention.' : 'Adds the attention and MLP outputs to the incoming residual stream. Each branch includes its own output bias.','add',d,[318,11,18,18,5,4]);
      return stage;
    }
    data.forEach(row=>layers.push(createBlock(row)));
    const inputOrigin=originAt(-.86), outputOrigin=originAt(layers.length+.1);
    const input={origin:inputOrigin,objects:[]}, output={origin:outputOrigin,objects:[]};
    operation(input,'tokens','tokens','Input tokens','Tokens',
      'The prompt contains '+q+' native vocabulary tokens. The last token supplies the position whose next-token scores are explained.','tokens',q+' positions',[72,30,171,43,8,6]);
    operation(input,'embedding','embedding','Token embedding','Embedding',
      'Looks up one '+fmt(model.d_model)+'-channel residual vector per token. Only the final-position vector enters the direct logit sum.',
      'embed',fmt(model.vocab_size)+' × '+fmt(model.d_model),absolutePositions ? [261,3,90,32,10,6] : [261,18,97,68,14,10],{value:trace.accounting.token_embedding ?? trace.accounting.embedding});
    if (absolutePositions) {
      operation(input,'position-embedding','position','Position embedding','Position',
        'Looks up a learned residual vector for each position in the prompt.','matrix','256 × '+fmt(model.d_model),[261,61,90,32,10,6],{value:trace.accounting.position_embedding});
      operation(input,'input-add','input-add','Input residual','+','Adds the token and learned position vectors before the first block.','add',fmt(model.d_model),[390,38,20,20,5,4],{value:trace.accounting.embedding});
    }
    if (hasNorm) operation(output,'final-norm','final-norm','Final layer norm','Final LN',
      'Normalizes the final residual stream. Its observed scale and gain define the direction used for direct attribution.',
      'norm',fmt(model.d_model),[272,27,46,52,10,7]);
    operation(output,'unembedding','unembedding','Vocabulary projection','Unembed',
      'Projects the '+(hasNorm ? 'normalized state' : 'final residual')+' into a score for each vocabulary token.',
      'embed',fmt(model.d_model)+' × '+fmt(model.vocab_size),[341,17,88,72,15,12]);
    operation(output,'readout','readout','Next-token logits','Readout',
      'The highest scoring token is '+JSON.stringify(trace.prediction.winner.text)+' followed by '+JSON.stringify(trace.prediction.runner_up.text)+
      '. The contribution view decomposes their score difference.','readout',fmt(model.vocab_size)+' logits',[460,23,111,61,11,8],
      {value:trace.prediction.margin});
    const stateStages = checkpoints.map(checkpoint=>{
      const depth=checkpoint.stage==='input' ? -.3 : checkpoint.layer+(checkpoint.stage==='mid' ? .2 : .7);
      const origin=originAt(depth);
      const stage={checkpoint,origin,plate:geometry(origin,687,-11,127,64,0,4)};
      stage.field=makeStateField(stage,'neuron');
      return stage;
    });
    const stateBySite = new Map(stateStages.map(stage=>[stage.field.layer+'/'+stage.field.branch,stage]));
    const architecture=[...input.objects,...layers,...output.objects];
    const extents = box([...architecture,...stateStages.map(stage=>stage.plate)].flatMap(it=>it.roof));
    const bounds={x:extents.x-84,y:extents.y-38,w:extents.w+140,h:extents.h+88};
    const overview=make('model','model',modelName,fmt(layers.length)+' transformer blocks transform the prompt into a distribution over the next token.',
      {bounds,x:bounds.x+bounds.w/2,y:bounds.y+bounds.h/2}, {value:trace.prediction.margin});
    const cleanScores=new Map([...architecture,overview].filter(item=>Number.isFinite(item.value)).map(item=>[item,item.value]));
    function fieldFor(layer, branch) {
      return layers[layer]?.[{attention:'heads',mlp:'neurons'}[branch]] ?? stateBySite.get(layer+'/'+branch)?.field ?? null;
    }
    function configure(options={}) {
      const previous = circuitFrame;
      if ('circuitFrame' in options) {
        circuitFrame = options.circuitFrame;
        for (const [item,score] of cleanScores) {
          const prediction=item.id==='model' || item.id==='readout';
          item.value=circuitFrame ? (prediction ? circuitFrame.margin : undefined) : score;
        }
      }
      const frameChanged = previous !== circuitFrame && !(previous?.status === 'loading' && circuitFrame?.status === 'loading');
      const nextQuantity=options.quantity ?? quantity;
      if(!['activation','contribution'].includes(nextQuantity)) throw Error('Unknown heatmap quantity');
      const next=modes.map((current,layer)=>Object.fromEntries(branchNames.map(branch=>{
        const basis=options.layers?.[layer]?.[branch] ?? options[branch] ?? current[branch];
        if(!basisNames.includes(basis) || (basis!=='neuron' && !bases?.layers[layer]?.[branch]?.[basis]))
          throw Error('Unavailable basis '+basis+' for block '+layer+' '+branch);
        return [branch,basis];
      })));
      const nextStates=stateStages.map(({field})=>{
        const basis=options.layers?.[field.layer]?.[field.branch] ?? options.residual ?? field.basis;
        if(!basisNames.includes(basis)) throw Error('Unknown residual basis '+basis);
        return basis;
      });
      quantity=nextQuantity;
      for(const stage of layers) for(const branch of branchNames) {
        const layer=stage.layer, field=fieldFor(layer,branch), basis=next[layer][branch];
        if(!frameChanged && options.refresh!==field.siteKey && field.quantity===quantity && field.basis===basis) continue;
        modes[layer][branch]=basis;
        for(const item of [...field.units,...field.banks]) ids.delete(item.id);
        const replacement=makeField(stage,data[layer],branch);
        stage.objects[stage.objects.indexOf(field)]=replacement;
        stage[branch==='attention'?'heads':'neurons']=replacement;
        for(const [id,coords] of Object.entries(branchGeometry(branch,basis==='neuron'))) {
          const op=ids.get('block-'+layer+'-'+id);
          Object.assign(op,geometry(stage.origin,...coords));
          if(op.headTiles) layoutHeadTiles(op);
        }
      }
      stateStages.forEach((stage,i)=>{
        const field=stage.field, basis=nextStates[i];
        if (!frameChanged && options.refresh!==field.siteKey && field.quantity===quantity && field.basis===basis) return;
        for (const unit of field.units) ids.delete(unit.id);
        stage.field=makeStateField(stage,basis);
      });
    }
    function locate(layer,family,index) {
      if(!Number.isInteger(index) || index<0) return null;
      const field=fieldFor(layer,family);
      if (!field) return ids.get('b'+layer+'-'+family+'-'+index) || null;
      if(index>=field.width || field.available===false) return null;
      const id=coordinateId(field,index);
      const unit=ids.get(id);
      if(unit || field.basis!=='sae') return unit || null;
      const slot=field.coordinateSlots.get(index) ?? null;
      return {id,kind:'unit',family:'sae',index,slot,layer,basis:'sae',branch:family,quantity,checkpointId:field.checkpointId,
        label:(field.checkpoint ? field.checkpoint.label+' · Residual' : 'Block '+layer+' · '+(family==='attention'?'Attention':'MLP'))+' SAE feature '+index,
        description:'This feature has zero activation at the last token and no visible voxel.',
        site:field.site,scale:field.scale,voxel:false,activation:0,contribution:quantity==='contribution' || !circuitFrame ? 0 : undefined,value:0,
        coefficient:field.coefficient ? field.coefficient(index) : slot===null ? null : field.readout?.[slot],bounds:field.bounds};
    }
    function containsFace(corners,x,y) {
      let positive=false, negative=false;
      for(let i=0;i<corners.length;i++) {
        const a=corners[i],b=corners[(i+1)%corners.length];
        const cross=(b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x);
        if(cross>1e-8) positive=true;
        if(cross< -1e-8) negative=true;
        if(positive && negative)return false;
      }
      return true;
    }
    function inField(field,x,y) {
      const units=field.pickBuckets.get(bucketKey(x,y)) || [];
      for(let i=units.length-1;i>=0;i--) {
        const voxel=units[i];
        if(containsFace(voxel.roof,x,y) || containsFace(voxel.frontFace,x,y) ||
            containsFace(voxel.rightFace,x,y))return voxel;
      }
      for(const head of field.banks) if(containsFace(head.roof,x,y))return head;
      return null;
    }
    function hit(x,y) {
      for(const {field,plate} of stateStages) {
        if (x<plate.bounds.x || x>plate.bounds.x+plate.bounds.w || y<field.bounds.y-5 || y>plate.bounds.y+plate.bounds.h) continue;
        const unit=inField(field,x,y);
        if (unit) return unit;
        if (distanceToSide(plate,x,y)>=0) return field;
      }
      for (const stage of [output,...layers.slice().reverse(),input]) {
        for (let i=stage.objects.length-1;i>=0;i--) {
          const item=stage.objects[i];
          if (item.headTiles && distanceToSide(item,x,y)>=-1) {
            for (const bank of item.headTiles) for (const part of bank.parts)
              if (containsFace(part.roof,x,y)) return part;
          }
          if (item.kind==='family') {
            const found=inField(item,x,y);
            if(found) return found;
          }
          if(distanceToSide(item,x,y)>=0 || (item.depth && distanceToSide(item,x,y-item.depth*.6)>=0)) return item;
        }
        if(stage.kind==='block' && distanceToSide(stage,x,y)>=0) return stage;
      }
      return null;
    }

    function paintVoxel(g, voxel, style, density) {
      const wire = style === "xray", relief = style === "relief";
      const edge = wire ? voxel.sideColor : null;
      const hair = wire ? Math.min(voxel.h*.05,.65/density) : 0;
      face(g,voxel.rightFace,wire ? "#182b39" : voxel.sideColor,edge,hair);
      face(g,voxel.frontFace,wire ? "#20384b" : voxel.frontColor,edge,hair);
      if (wire) {
        face(g,voxel.roof,"#142a39",voxel.color,hair*1.6);
        face(g,voxel.insetRoof,voxel.color);
      } else {
        face(g,voxel.roof,voxel.color);
        // Relief adds a contour of the actual voxel halfway up its signed-height profile.
        if (relief && voxel.depth*density > 2.5) {
          line(g,voxel.contour,voxel.sideColor,.68/density);
          line(g,voxel.rim,voxel.ink,.53/density);
        }
      }
    }

    function fieldTexture(field, style, pixelsPerUnit) {
      // Filter images of the same fixed cuboids at distance. Sampling happens
      // after the signed colormap and face lighting; values are never summed.
      if (!field.textures.has(style)) {
        const b=field.bounds, x=Math.floor(b.x)-1, y=Math.floor(b.y)-1;
        const w=Math.ceil(b.x+b.w)-x+1, h=Math.ceil(b.y+b.h)-y+1;
        const density=4, first=document.createElement("canvas");
        first.width=w*density; first.height=h*density;
        const tg=first.getContext("2d");
        tg.setTransform(density,0,0,density,-x*density,-y*density);
        for (const voxel of field.paintOrder) paintVoxel(tg,voxel,style,density);
        const images=[first];
        for (let i=0; i<4; i++) {
          const previous=images.at(-1), next=document.createElement("canvas");
          next.width=Math.ceil(previous.width/2); next.height=Math.ceil(previous.height/2);
          const ng=next.getContext("2d");
          ng.imageSmoothingQuality="high";
          ng.drawImage(previous,0,0,next.width,next.height);
          images.push(next);
        }
        field.textures.set(style,{x,y,w,h,density,images});
      }
      const texture=field.textures.get(style);
      const level=Math.max(0,Math.min(texture.images.length-1,Math.floor(Math.log2(texture.density/pixelsPerUnit))));
      return {image:texture.images[level], x:texture.x, y:texture.y, w:texture.w, h:texture.h};
    }

    function draw(g, frame, options={}) {
      const s=frame.scale, {width,height}=frame, style=options.style||"structure";
      const wire=style==="xray", relief=style==="relief";
      const visible=frame.visible||{x:frame.x-width/(2*s),y:frame.y-height/(2*s),w:width/s,h:height/s};
      const show=it=>overlaps(it.bounds,visible);
      const diag={marks:0,nativeMarks:0,voxelCountByFamily:{channel:0,neuron:0},cachedFields:0,visibleBlocks:[],style};
      const neutrals=wire?{roof:"#122434",side:"#10202e",front:"#0b1925",edge:"#7196bc",floor:"#0b1721",floorEdge:"#344d68",track:"#688bbc"}:
        relief?{roof:"#5a514a",side:"#3b3635",front:"#302c30",edge:"#8d8271",floor:"#25272b",floorEdge:"#535354",track:"#b49a70"}:
        {roof:"#466374",side:"#233a4a",front:"#283f4f",edge:"#7796a3",floor:"#1d2b36",floorEdge:"#415563",track:"#71909f"};
      const titleColor=wire?"#c5ddfa":"#d9e6e8", traceColor=wire?"#80bafd":"#e6ba7a";
      g.save();
      g.fillStyle=wire?"#081420":relief?"#191e24":"#101c26"; g.fillRect(0,0,width,height);
      g.translate(width/2,height/2); g.scale(s,s); g.translate(-frame.x,-frame.y);
      g.lineJoin="round"; g.lineCap="round";
      // The survey grid translates with the camera; its spacing changes only by octaves.
      const spacing=32*2**Math.floor(Math.log2(1/s));
      g.beginPath();
      for(let x=Math.floor(visible.x/spacing)*spacing;x<visible.x+visible.w;x+=spacing) {
        g.moveTo(x,visible.y);g.lineTo(x,visible.y+visible.h);
      }
      for(let y=Math.floor(visible.y/spacing)*spacing;y<visible.y+visible.h;y+=spacing) {
        g.moveTo(visible.x,y);g.lineTo(visible.x+visible.w,y);
      }
      g.strokeStyle=wire?"#142839":relief?"#21292f":"#1a2933"; g.lineWidth=.56/s;g.stroke();
      function track(stage, coords, color=neutrals.track, weight=1) {
        line(g,coords.map(([u,v,z=1])=>project(stage.origin,u,v,z)),color,Math.min(3,weight/s));
      }
      function bridge(a,b) {
        line(g,[a,b],wire?"#324c66":"#4a473e",Math.min(8,6/s));
        line(g,[a,b],traceColor,Math.min(2,.95/s));
        if(s>.43){
          const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy), m=point((a.x+b.x)/2,(a.y+b.y)/2);
          const d=Math.min(3,3/s), nx=dx/len,ny=dy/len;
          face(g,[point(m.x+nx*d,m.y+ny*d),point(m.x-ny*d*.6-nx*d,m.y+nx*d*.6-ny*d),point(m.x+ny*d*.6-nx*d,m.y-nx*d*.6-ny*d)],traceColor);
        }
      }
      const inlet=st=>project(st.origin,327,116,1), outlet=st=>project(st.origin,327,0,1);
      const inputExit=project(input.origin,absolutePositions ? 400 : 310,absolutePositions ? 38 : 18,1);
      bridge(inputExit,inlet(layers[0]));
      for(let i=1;i<layers.length;i++) bridge(outlet(layers[i-1]),inlet(layers[i]));
      bridge(outlet(layers.at(-1)),project(output.origin,hasNorm ? 294 : 376,hasNorm ? 79 : 88,1));
      // A dashed tap connects the operation to the same measured state on the
      // side rail. Only the continuous lines carry the forward direction.
      function stateTap(site) {
        const {field,checkpoint}=site;
        const end=project(field.origin,field.u-4,field.v+field.h/2,0);
        let points;
        if (checkpoint.stage==='input') {
          points=[inputExit,project(input.origin,435,10,1),end];
        } else {
          const layer=layers[field.layer], mid=checkpoint.stage==='mid', edge=mid ? 126 : -10;
          const source=project(layer.origin,327,mid ? 76 : 20,3);
          points=[source,project(layer.origin,340,mid ? 76 : 20,1),
            project(layer.origin,340,edge,1),project(layer.origin,655,edge,1),end];
        }
        g.save(); g.setLineDash([3/s,3/s]);
        line(g,points,wire?'#87acc0':'#b0a78e',Math.min(2,.78/s));g.restore();
      }
      function branchTraces(stage) {
        track(stage,[[327,116],[327,0]],traceColor,2.3);
        if (serial) {
          track(stage,[[327,113],[17,113],[17,50],[303,50],[303,76],[327,76]],neutrals.track,1.25);
          track(stage,[[327,67],[360,67],[360,50],[613,50],[613,20],[327,20]],neutrals.track,1.25);
          return;
        }
        for(const [first,last] of [[17,295],[360,613]]) {
          track(stage,[[327,113],[first,113],[first,50],[last,50],[last,20],[327,20]],wire?"#7e9cca":neutrals.track,1.25);
        }
        if(s>.42) {
          const fork=project(stage.origin,327,113,1);
          g.beginPath();g.arc(fork.x,fork.y,2,0,Math.PI*2);g.fillStyle=traceColor;g.fill();
        }
      }
      function headTiles(item) {
        const scores = item.op==='scores', probabilities=attentionRows[item.layer];
        for (const [h,bank] of item.headTiles.entries()) {
          if (!show(bank)) continue;
          face(g,bank.roof,'#172532');
          for (const part of bank.parts) {
            const {origin,u,v,w,h:height,z}=part;
            if (scores) {
              for(let t=0;t<q;t++){
                const value=probabilities?.[h*q+t] ?? 0;
                const tint=probabilities?'rgb('+Math.round(28+139*value)+','+
                  Math.round(54+158*value)+','+Math.round(72+157*value)+')':'#354453';
                face(g,quad(origin,u+t*w/q,v,w/q,height,z),tint);
              }
            } else {
              const size=Math.min(w,height*DET)*s;
              const side=size>=22 ? 8 : size>=11 ? 4 : size>=5.5 ? 2 : 1;
              for(let i=0;i<side*side;i++) {
                face(g,quad(origin,u+(i%side)*w/side,v+Math.floor(i/side)*height/side,
                  w/side,height/side,z),part.weightShades[side][i]);
              }
              line(g,[part.roof[0],part.roof[1]],projectionInk[part.port],Math.min(height*.13,1.25/s));
              if (item.op==='qkv' && w*s>=12 && height*DET*s>=12) {
                const pos=project(origin,u+w*.5,v+height*.48,z);
                text(g,pos,part.port.toUpperCase(),Math.min(11,w*s*.53),'#eef5f7',s,
                  {align:'center',mono:true,bold:true,halo:true,slope:true});
              }
            }
          }
          const width=bank.w*s, height=bank.h*DET*s;
          if (width>=11 && height>=8) {
            const p=project(bank.origin,bank.u+bank.w*.5,bank.v+bank.h*.87,bank.z+.6);
            text(g,p,width>=15 ? 'H'+h : String(h),Math.min(10,width*.43,height*.55),'#eff7f9',s,
              {align:'center',mono:true,bold:true,halo:true,slope:true});
          }
        }
        if(item.w*s>15) {
          const title = item.op==='qkv' ? (item.w*s>=66?'Q · K · V weights':'Q · K · V')
            : scores ? (item.w*s>=68?'Attention / token':'Attn') : (item.w*s>=65?'Output weights':'Wₒ');
          const p=project(item.origin,item.u+item.w*.5,item.v,item.z);
          text(g,add(p,point(0,-5.5/s)),title,Math.min(10,Math.max(7,item.w*s/8)),titleColor,s,
            {align:'center',mono:true,bold:true,halo:true,slope:true});
        }
      }
      function housing(item) {
        const edge=wire?"#738ca9":neutrals.edge, outlineOnly=wire;
        const roof=wire?"rgba(18,36,54,.37)":neutrals.roof;
        solid(g,item,roof,neutrals.front,edge,s,outlineOnly,neutrals.side);
        const local=(u,v,z=item.z)=>project(item.origin,item.u+item.w*u,item.v+item.h*v,z);
        const minSide=Math.min(item.w,item.h*DET)*s;
        const hair=wire?"#6686a4":"#87a2ac";
        if(item.headTiles){headTiles(item);return;}
        if(item.shape==="tokens"){
          for(let i=0;i<q;i++) {
            const pitchU=item.w/q;
            const roof=quad(item.origin,item.u+i*pitchU,item.v,pitchU-Math.min(1,pitchU*.15),item.h,item.z);
            face(g,roof,i===q-1?(wire?"#486b84":"#516e7b"):(wire?"#233a52":"#39505f"),edge,.8/s);
            const raw=trace.task.input_tokens[i], label=raw.trim() || JSON.stringify(raw), pitch=item.w/q*s;
            const px=Math.min(15,Math.max(8,pitch*.52));
            if(pitch>Math.max(8,label.length*px*.62+3))text(g,local((i+.5)/q,.5),label,px,"#e7eff0",s,{mono:true,bold:true,align:"center",slope:true});
          }
        }else if(item.shape==="add"){
          const col="#e3c690";line(g,[local(.2,.5),local(.8,.5)],col,1.4/s);line(g,[local(.5,.2),local(.5,.8)],col,1.4/s);
        }else if(item.shape==="readout" && circuitFrame){
          if (minSide>12) {
            const word = JSON.stringify(circuitFrame.topToken.trim());
            text(g,local(.5,.48),word,Math.min(13,minSide*.35,item.w*s/(word.length*.75+1)),titleColor,s,
              {mono:true,bold:true,slope:true,align:'center'});
          }
        }else if(item.shape==="readout"){
          const result=trace.prediction;
          const label=t=>t.text.trim() && result.winner.text.trim()!==result.runner_up.text.trim() ? t.text.trim() : JSON.stringify(t.text);
          const winner=label(result.winner), rival=label(result.runner_up);
          const end=.05+.84*result.runner_up.probability/result.winner.probability;
          face(g,[local(.05,.14),local(.89,.14),local(.89,.36),local(.05,.36)],"#a4c3d3");
          face(g,[local(.05,.59),local(end,.59),local(end,.81),local(.05,.81)],"#7f99a8");
          if(minSide>19) {
            for(const [glyph,probability,v] of [[winner,result.winner.probability,.25],[rival,result.runner_up.probability,.70]]){
              const str=item.w*s>190 ? glyph+"  "+(100*probability).toFixed(1)+"%" : glyph;
              text(g,local(.08,v),str,Math.min(12,minSide*.32),"#10232c",s,{mono:true,bold:true,slope:true});
            }
          }
        }else if(item.shape==="norm") {
          tensorGrid(g,item,1,model.d_model,hair,s);
        }else if(minSide>5) {
          const cols=item.shape==="down"?model.d_mlp:model.d_model;
          const rows=item.shape==="embed"?model.vocab_size:item.shape==="up"?model.d_mlp:model.d_model;
          tensorGrid(g,item,cols,rows,wire?"#3b627e":"#7893a1",s);
          if(item.shape==="embed" && minSide>16){
            for(let j=1;j<4;j++)line(g,[local(0,1,item.z-j*item.depth/4),local(1,1,item.z-j*item.depth/4)],hair,.7/s);
          }
        }
        if (s>1.18 && item.shape!=="add" && item.shape!=="tokens" && item.shape!=="readout") {
          const space=item.w*s,short=item.short;
          if(space>short.length*6+8) text(g,local(.48,.5),short,Math.min(15,Math.max(9,space/8)),"#eef6f6",s,{mono:true,align:"center",bold:true,halo:true,slope:true});
        }
        if(s>2.65 && item.shape!=="add"){
          text(g,add(local(.5,.0),point(0,-8/s)),item.dimensions,10,titleColor,s,{mono:true,align:"center",halo:true,slope:true});
        }
      }
      function fieldDraw(field) {
        if (field.available === false) {
          face(g,field.roof,neutrals.floor,neutrals.floorEdge,.8/s);
          if (field.w*s>52) text(g,point(field.x,field.y),field.pending?'Load SAE':circuitFrame?.status === 'loading'?'Loading…':'Unavailable',10,titleColor,s,{align:'center'});
          return;
        }
        const family=field.unitFamily;
        if (!(family in diag.voxelCountByFamily)) diag.voxelCountByFamily[family]=0;
        const pixelsPerUnit=s*(frame.dpr || 1);
        const cached=pixelsPerUnit<3.35;
        if (cached) {
          const texture=fieldTexture(field,style,pixelsPerUnit);
          g.drawImage(texture.image,texture.x,texture.y,texture.w,texture.h);
          diag.cachedFields++;
        }
        for (const voxel of field.paintOrder) {
          if (!show(voxel)) continue;
          diag.marks++;
          if (field.basis==='neuron') diag.nativeMarks++;
          diag.voxelCountByFamily[family]++;
          if (cached) continue;
          paintVoxel(g,voxel,style,pixelsPerUnit);
          const cellHeight=voxel.h*DET*s;
          const label=family==='channel' ? 'H'+voxel.head+'·C'+voxel.channel :
            family==='pca' ? 'PC'+(voxel.index+1) : (family==='sae'?'F':family==='coordinate'?'R':'N')+voxel.index;
          if (cellHeight>16 && voxel.w*s > label.length*6.4+6) {
            const numbers=cellHeight>32 && voxel.w*s>66;
            text(g,point(voxel.x,voxel.y-(numbers ? 4/s : 0)),label,Math.min(12,cellHeight*.42),voxel.ink,s,
              {mono:true,align:"center",bold:true,slope:true});
            if (numbers) text(g,point(voxel.x,voxel.y+8/s),abbreviated(voxel.value),9,voxel.ink,s,
              {mono:true,align:"center",slope:true});
          }
        }
        for (const bank of field.banks) {
          if (s<1.2 || !show(bank)) continue;
          const p=project(bank.origin,bank.u+bank.w*.5,bank.v+bank.h-1.4,bank.z);
          text(g,p,"H"+bank.index,Math.min(10,Math.max(6,3.7*s)),titleColor,s,
            {mono:true,align:"center",halo:true,slope:true});
        }
      }
      function stageTitle(stage,visibleName) {
        const anchor=project(stage.origin,-5,59,0);
        const txt=s>=.56?"Block "+stage.layer:"B"+stage.layer;
        const leaderStart=point(anchor.x-8,anchor.y), leaderEnd=point(anchor.x-24,anchor.y);
        if(!visibleName)return;
        line(g,[leaderStart,leaderEnd],wire?"#6387a7":"#728b95",.85/s);
        text(g,point(leaderEnd.x-4/s,leaderEnd.y),txt,s<.4?9:11,titleColor,s,{align:"right",bold:true,mono:true,halo:true});
      }
      function stageLabels(stage) {
        const headPt=project(stage.origin,138,119,0),mlpPt=project(stage.origin,501,117,0);
        if(s>.49){
          for (const [p,txt] of [[headPt,"Attention"],[mlpPt,"MLP"]])text(g,add(p,point(0,7/s)),txt,s>1.1?12:9,"#abbfca",s,{align:"center",mono:true,halo:true,slope:true});
        }
        if(s>1.25) {
          for(const f of [stage.heads,stage.neurons]){
            const p=project(stage.origin,f.u+f.w/2,f.v,f.highestRoof);
            text(g,add(p,point(0,-8/s)),f.summary,10,titleColor,s,{mono:true,align:"center",halo:true,slope:true});
          }
        }
      }
      function terminal(stage,isInput){
        const objects=stage.objects;
        const left=objects[0],right=objects.at(-1);
        if (isInput && absolutePositions) {
          track(stage,[[160,52],[240,52],[240,20],[308,20],[400,20],[400,48]],traceColor);
          track(stage,[[308,76],[400,76],[400,48]],traceColor);
        } else bridge(project(stage.origin,left.u+left.w/2,54,1),project(stage.origin,right.u+right.w/2,54,1));
        for(const item of objects) if(show(item))housing(item);
        const margin= isInput ? "INPUT  /  EMBEDDING" : "OUTPUT  /  NEXT TOKEN";
        const p=isInput?project(stage.origin,left.u-10,left.v-24,0):project(stage.origin,left.u+5,left.v+left.h+30,0);
        text(g,p,s>.45?margin:(isInput?"INPUT":"OUTPUT"),s>.45?10:9,"#b6cddd",s,{mono:true,bold:true,halo:true});
      }
      for (let i=1;i<stateStages.length;i++) {
        const a=stateStages[i-1].plate,b=stateStages[i].plate;
        bridge(project(a.origin,a.u+a.w/2,a.v,1),project(b.origin,b.u+b.w/2,b.v+b.h,1));
      }
      terminal(input,true);
      if(stateStages.length) stateTap(stateStages[0]);
      for(const stage of layers) {
        const visibleStage=overlaps({...stage.bounds,x:stage.bounds.x-110,w:stage.bounds.w+125},visible);
        if(visibleStage) {
          diag.visibleBlocks.push(stage.layer);
          solid(g,stage,neutrals.floor,wire?"#132235":"#15242f",neutrals.floorEdge,s,wire,neutrals.front);
          branchTraces(stage);
        }
        for (const key of ['resid-mid','resid-post']) {
          const site=stateBySite.get(stage.layer+'/'+key);
          if(site) stateTap(site);
        }
        if(visibleStage) {
          for(const obj of stage.objects)if(show(obj)) {
            if(obj.kind==="family")fieldDraw(obj);else housing(obj);
          }
          stageTitle(stage,true);stageLabels(stage);
        }
      }
      terminal(output,false);
      for(const {field,plate,checkpoint} of stateStages) {
        if (!show(plate) && !show(field)) continue;
        solid(g,plate,wire?'#122330':'#202a2d','#343430',wire?'#88abc4':'#a49b78',s,wire,'#3b3931');
        if (field.available) fieldDraw(field);
        else {
          g.save();
          path(g,field.roof,true);g.clip();
          const b=field.bounds;
          for(let x=b.x-b.h;x<b.x+b.w;x+=Math.max(5,5/s)) {
            line(g,[point(x,b.y+b.h),point(x+b.h,b.y)],wire?'#43596b':'#515455',.8/s);
          }
          g.restore();
          const short=field.checkpoint[field.basis] ? (circuitFrame?.status==='error'?'Unavailable':'Loading…') : 'No SAE';
          text(g,point(field.x,field.y),field.w*s<32?'∅':short,field.w*s<32?10:11,titleColor,s,{mono:true,bold:true,align:'center',halo:true});
        }
        if (s>.43) {
          const label=checkpoint.stage==='input' ? 'Input state' : 'B'+field.layer+' · '+(checkpoint.stage==='mid'?'after attention':'output state');
          const pos=project(field.origin,field.u,field.v-10,field.highestRoof);
          text(g,pos,label,s>1?11:8,titleColor,s,{mono:true,halo:true,slope:true});
        }
      }
      if(stateStages.length) {
        const last=stateStages.at(-1).plate;
        const label=project(last.origin,last.u,last.v-34,1);
        text(g,add(label,point(0,-9/s)),s>.42?'Residual stream':'Residual',s>.42?12:9,traceColor,s,{mono:true,bold:true,halo:true,slope:true});
      }
      function highlight(it,selected) {
        if(typeof it==="string")it=ids.get(it);
        if(!it || !it.roof || !show(it))return;
        const stroke=selected?"#fadb88":"#f4fdff";
        face(g,it.roof,null,"#07111a",4/s);
        face(g,it.roof,null,stroke,(selected?2.15:1.6)/s);
      }
      highlight(options.selection,true);
      if(options.hover?.id!==options.selection?.id)highlight(options.hover,false);
      g.restore();
      return diag;
    }
    return {bounds,draw,hit,locate,configure,fieldFor,headProjection,
      setAttentionRows(rows) { attentionRows = rows || cleanAttentionRows; },
      basisFor:(layer,branch)=>fieldFor(layer,branch)?.basis ?? null,
      target:id=>ids.get(id)||null,
      targets:[...architecture.map(it=>it.id),...stateStages.map(stage=>stage.field.id)],
      blocks:layers,
      get residualFields(){return stateStages.map(stage=>stage.field);},
      get unitCount(){
        return layers.reduce((n,layer)=>n+layer.heads.units.length+layer.neurons.units.length,0)+
          stateStages.reduce((n,stage)=>n+stage.field.units.length,0);
      }};
  }
  return {create,activationColor};
})();

/* A continuous orthographic camera over projected model coordinates. */
window.NeuronWorldCamera = (() => {
  "use strict";
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

  function rectOf(rect) {
    const result = {x: rect.x, y: rect.y, w: rect.w ?? rect.width, h: rect.h ?? rect.height};
    if (!Object.values(result).every(Number.isFinite) || result.w <= 0 || result.h <= 0) {
      throw new RangeError("Expected finite, positive world bounds");
    }
    return result;
  }

  function create(canvas, options) {
    const bounds = rectOf(options.bounds);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("The model camera needs a 2D canvas");
    const lifecycle = new AbortController();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const center = {x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2};
    let fitCenter = {...center};
    let current = {...center, scale: 1}, target = {...current};
    let width = 0, height = 0, dpr = 1, fitScale = 1, minScale = 1, maxScale = 30;
    let raf = 0, lastTime = 0, destroyed = false, gesture = null;
    let lastTap = null, hover = null, hovering = false, refreshHover = false;
    const pointers = new Map(), held = new Set();
    const directions = {
      ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
      ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1]
    };
    let boost = false;

    function invalidate() {
      if (!raf && !destroyed) raf = requestAnimationFrame(tick);
    }
    function screenToWorld(x, y, camera = current) {
      return {x: camera.x + (x - width / 2) / camera.scale, y: camera.y + (y - height / 2) / camera.scale};
    }
    function worldToScreen(x, y) {
      return {x: (x - current.x) * current.scale + width / 2, y: (y - current.y) * current.scale + height / 2};
    }
    function snapshot() {
      const {x, y, scale} = current;
      return {x, y, scale, width, height, dpr, fitScale, minScale, maxScale,
        moving: isMoving() || held.size > 0,
        visible: {x: x - width / (2 * scale), y: y - height / (2 * scale), w: width / scale, h: height / scale}};
    }
    function isMoving() {
      return current.x !== target.x || current.y !== target.y || current.scale !== target.scale;
    }
    function paddingFor(requested) {
      const padding = typeof requested === "function" ? requested(width, height) : requested;
      return clamp(padding ?? Math.min(width, height) * .047, 0, Math.min(width, height) * .42);
    }
    function scaleFor(rect, padding) {
      const p = paddingFor(padding);
      return Math.min((width - 2 * p) / rect.w, (height - 2 * p) / rect.h);
    }
    function limited(x, y, scale) {
      const k = clamp(scale, minScale, maxScale);
      // Allow the inspection point to reach every outer edge with room for labels.
      const mx = .18 * width / k, my = .18 * height / k;
      return {x: clamp(x, bounds.x - mx, bounds.x + bounds.w + mx),
        y: clamp(y, bounds.y - my, bounds.y + bounds.h + my), scale: k};
    }
    function clearHover() {
      if (hovering) options.onHover?.(null, null);
      hovering = false;
    }
    function updateHover(event) {
      if (!hover || pointers.size) return;
      const p = hover;
      hovering = true;
      options.onHover?.(screenToWorld(p.x, p.y), p, event);
    }
    function moveTo(x, y, scale, animate) {
      if (![x, y, scale].every(Number.isFinite) || scale <= 0) return;
      target = limited(x, y, scale);
      if (!animate || reduced.matches) current = {...target};
      if (hover) refreshHover = true;
      clearHover();
      invalidate();
    }
    function fit(animate = true) {
      moveTo(fitCenter.x, fitCenter.y, fitScale, animate);
    }
    function flyTo(x, y, scale = current.scale, animate = true) {
      moveTo(x, y, scale, animate);
    }
    function frameBounds(rect, settings = {}) {
      const b = rectOf(rect);
      const scale = Math.min(settings.maxScale ?? maxScale, scaleFor(b, settings.padding ?? options.padding));
      flyTo(b.x + b.w / 2, b.y + b.h / 2, scale, settings.animate !== false);
    }
    function panBy(dx, dy, animate = true) {
      moveTo(target.x + dx / target.scale, target.y + dy / target.scale, target.scale, animate);
    }
    function zoomBy(factor, screenPoint, animate = true) {
      if (!(factor > 0 && Number.isFinite(factor))) return;
      const p = screenPoint || {x: width / 2, y: height / 2};
      const anchor = screenToWorld(p.x, p.y);
      const k = clamp(target.scale * factor, minScale, maxScale);
      moveTo(anchor.x - (p.x - width / 2) / k, anchor.y - (p.y - height / 2) / k, k, animate);
    }
    function resize() {
      const box = canvas.getBoundingClientRect();
      const nextDpr = clamp(window.devicePixelRatio || 1, 1, 2.5);
      if (box.width < 1 || box.height < 1 ||
          (box.width === width && box.height === height && dpr === nextDpr)) return;
      const refit = width === 0 || (Math.abs(target.scale / fitScale - 1) < .01 &&
        Math.hypot(target.x - fitCenter.x, target.y - fitCenter.y) * fitScale < 1);
      width = box.width; height = box.height; dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      fitScale = scaleFor(bounds, options.padding);
      const insets = options.fitInsets?.(width,height);
      fitCenter = {...center};
      if (insets) {
        fitScale = Math.min(fitScale,(height-insets.top-insets.bottom)/bounds.h);
        fitCenter.y -= (insets.top-insets.bottom)/(2*fitScale);
      }
      minScale = fitScale * .68;
      maxScale = Math.max(fitScale, options.maxScale ?? 30);
      if (refit) fit(false);
      else moveTo(target.x, target.y, target.scale, false);
    }
    function tick(time) {
      raf = 0;
      if (destroyed || !width || !height) return;
      const dt = lastTime ? clamp((time - lastTime) / 1000, .001, .05) : 1 / 60;
      lastTime = time;
      if (held.size) {
        let dx = 0, dy = 0;
        for (const key of held) { dx += directions[key][0]; dy += directions[key][1]; }
        const length = Math.hypot(dx, dy);
        if (length) {
          const speed = (boost ? 1.25 : .64) * Math.min(width, height) * dt / length;
          const destination = limited(target.x + dx * speed / target.scale, target.y + dy * speed / target.scale, target.scale);
          target = destination;
          if (reduced.matches) current = {...target};
          clearHover(); refreshHover = !!hover;
        }
      }
      if (isMoving()) {
        const alpha = 1 - Math.exp(-dt * 16);
        const oldInv = 1 / current.scale, fitInv = 1 / target.scale;
        const k = current.scale * Math.pow(target.scale / current.scale, alpha);
        // Interpolate centers in inverse-scale space. A stationary zoom anchor
        // then projects to the same screen pixel on every animation frame.
        const fraction = Math.abs(fitInv - oldInv) > oldInv * 1e-9 ?
          clamp((1 / k - oldInv) / (fitInv - oldInv), 0, 1) : alpha;
        current = {x: current.x + (target.x - current.x) * fraction,
          y: current.y + (target.y - current.y) * fraction, scale: k};
        if (Math.abs(Math.log(target.scale / k)) < .00008 &&
            Math.hypot(target.x - current.x, target.y - current.y) * k < .08) current = {...target};
      }
      if (refreshHover && !isMoving() && !held.size) {
        refreshHover = false;
        updateHover();
      }
      ctx.save();
      try {
        ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        ctx.clearRect(0, 0, width, height);
        options.onFrame?.({...snapshot(), ctx, worldToScreen, screenToWorld});
      } finally { ctx.restore(); }
      if (isMoving() || held.size) invalidate();
      else lastTime = 0;
    }

    function local(event) {
      const rect = canvas.getBoundingClientRect();
      return {x: event.clientX - rect.left, y: event.clientY - rect.top};
    }
    function pair() {
      const [a, b] = [...pointers.values()];
      return {mid: {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2}, distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))};
    }
    function startDrag(p, suppressTap) {
      gesture = {type: "drag", start: {...p}, anchor: screenToWorld(p.x, p.y), dragged: suppressTap};
    }
    function startPinch() {
      const {mid, distance} = pair();
      gesture = {type: "pinch", distance, scale: current.scale, anchor: screenToWorld(mid.x, mid.y)};
      lastTap = null;
      canvas.classList.add("is-dragging");
    }
    function listen(node, event, handler, extra = {}) {
      node.addEventListener(event, handler, {...extra, signal: lifecycle.signal});
    }
    canvas.style.touchAction = "none";
    if (!canvas.hasAttribute("tabindex")) canvas.tabIndex = 0;
    listen(canvas, "pointerdown", e => {
      if (e.button !== 0 && e.button !== 1) return;
      e.preventDefault();
      canvas.focus({preventScroll: true});
      const p = local(e);
      pointers.set(e.pointerId, p);
      canvas.setPointerCapture(e.pointerId);
      target = {...current};
      hover = null; refreshHover = false;
      clearHover();
      if (pointers.size === 1) startDrag(p, e.button === 1);
      if (pointers.size === 2) startPinch();
    });
    listen(canvas, "pointermove", e => {
      const p = local(e);
      if (!pointers.has(e.pointerId)) {
        if (e.pointerType !== "touch") {
          hover = p;
          if (!isMoving()) updateHover(e);
          else refreshHover = true;
        }
        return;
      }
      pointers.set(e.pointerId, p);
      if (pointers.size >= 2 && gesture?.type === "pinch") {
        const {mid, distance} = pair();
        const k = clamp(gesture.scale * distance / gesture.distance, minScale, maxScale);
        moveTo(gesture.anchor.x - (mid.x - width / 2) / k,
          gesture.anchor.y - (mid.y - height / 2) / k, k, false);
      } else if (pointers.size === 1 && gesture?.type === "drag") {
        if (!gesture.dragged && Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y) < 4) return;
        gesture.dragged = true;
        canvas.classList.add("is-dragging");
        moveTo(gesture.anchor.x - (p.x - width / 2) / current.scale,
          gesture.anchor.y - (p.y - height / 2) / current.scale, current.scale, false);
      }
    });
    function release(e) {
      if (!pointers.has(e.pointerId)) return;
      const p = local(e), valid = e.type === "pointerup" && gesture?.type === "drag" && !gesture.dragged;
      pointers.delete(e.pointerId);
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      if (pointers.size >= 2) startPinch();
      else if (pointers.size === 1) startDrag([...pointers.values()][0], true);
      else {
        canvas.classList.remove("is-dragging");
        gesture = null;
        if (valid) {
          const now = performance.now();
          const double = lastTap && lastTap.type === e.pointerType && now - lastTap.time < 340 &&
            Math.hypot(p.x - lastTap.x, p.y - lastTap.y) <= 12;
          if (double) {
            lastTap = null;
            if (options.onActivate) options.onActivate(screenToWorld(p.x, p.y), p, e);
            else zoomBy(2, p);
          } else {
            lastTap = {...p, type: e.pointerType, time: now};
            options.onPick?.(screenToWorld(p.x, p.y), p, e);
          }
        } else lastTap = null;
      }
    }
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) listen(canvas, event, release);
    listen(canvas, "pointerleave", () => {
      hover = null; refreshHover = false;
      clearHover();
    });
    listen(canvas, "dblclick", e => e.preventDefault());
    listen(canvas, "wheel", e => {
      e.preventDefault();
      if (pointers.size) return;
      const p = local(e), units = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
      hover = p;
      if (!e.ctrlKey && (e.shiftKey || e.altKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))) {
        if (e.shiftKey) panBy((e.deltaX || e.deltaY) * units, 0);
        else panBy(e.deltaX * units, e.deltaY * units);
      } else {
        const speed = e.ctrlKey ? .009 : .0026;
        zoomBy(Math.exp(clamp(-e.deltaY * units * speed, -1.2, 1.2)), p);
      }
    }, {passive: false});
    listen(canvas, "keydown", e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const code = e.code;
      boost = e.shiftKey;
      if (directions[code]) {
        e.preventDefault();
        if (!held.has(code)) {
          held.add(code);
          const [dx, dy] = directions[code];
          panBy(dx * 19, dy * 19);
        }
      } else {
        switch (e.key) {
          case "+": case "=": zoomBy(1.45); break;
          case "-": case "_": zoomBy(1 / 1.45); break;
          case "Home": fit(); break;
          case "Escape": options.onEscape?.(); break;
          case "Enter": {
            const p = {x: width / 2, y: height / 2};
            options.onPick?.(screenToWorld(p.x, p.y), p, e);
            break;
          }
          default: return;
        }
        e.preventDefault();
      }
    });
    listen(window, "keyup", e => { held.delete(e.code); boost = e.shiftKey; });
    function stopKeys() { held.clear(); boost = false; }
    listen(canvas, "blur", stopKeys);
    listen(window, "blur", stopKeys);
    listen(window, "resize", resize);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return {snapshot, worldToScreen, screenToWorld, invalidate, fit, frameBounds, flyTo, panBy, zoomBy,
      destroy() {
        destroyed = true;
        lifecycle.abort();
        observer.disconnect();
        cancelAnimationFrame(raf);
        for (const id of pointers.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
      }};
  }
  return {create};
})();
