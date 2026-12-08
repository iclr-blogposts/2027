
(() => {
/* The figure sits in an iframe on the same origin as the post, so it can read the
   host page's light/dark setting directly. Nothing is added to the post itself. */
(function followHostTheme(){
  try{
    if (window.parent === window) return;
    const host = window.parent.document.documentElement;
    const apply = () => {
      const t = host.getAttribute('data-theme');
      if (t) document.documentElement.setAttribute('data-theme', t);
    };
    apply();
    new MutationObserver(() => { apply(); location.reload(); })
      .observe(host, {attributes:true, attributeFilter:['data-theme']});
  } catch (e) { /* cross-origin: fall back to prefers-color-scheme */ }
})();

const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const N_KEYS=['--n0','--n1','--n2','--n3','--n4','--n5','--n6'];
const D_KEYS=['--d0','--d1','--d2','--d3','--d4','--d5','--d6'];
const K_KEYS=['--k0','--k1','--k2','--k3','--k4','--k5'];
const fmtN = n => n >= 1e7 ? `${Math.round(n/1e6)}M` : `${(n/1e6).toFixed(1)}M`;
const fmtH = n => n < 1000 ? `${n}` : n < 1e4 ? `${+(n/1e3).toFixed(1)}K` : n < 1e6 ? `${Math.round(n/1e3)}K`
                 : n < 1e9 ? `${+(n/1e6).toFixed(1)}M` : `${+(n/1e9).toFixed(1)}B`;
const SUP={'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'};
const pow10 = v => { const e=Math.round(Math.log10(v));
  return e===0?'1':e===1?'10':e===2?'100':`10${String(e).split('').map(c=>SUP[c]).join('')}`; };
const si = v => d3.format('~s')(v).replace('k','K').replace('G','B');
const fmtT = n => n >= 1e6 ? `${+(n/1e6).toFixed(1)}M` : `${Math.round(n/1e3)}K`;
const f3 = v => v.toFixed(3);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function el(tag, attrs={}, text){ const e=document.createElement(tag);
  for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
  if (text!==undefined) e.textContent=text; return e; }

function legend(container, items, {title,onHover,onToggle}={}){
  if(!container) return;
  container.replaceChildren();
  if (title) container.append(el('span',{class:'legend-title'},title));
  for (const it of items){
    const b=el('button',{type:'button','aria-pressed':'true'});
    const k=el('span',{class: it.dash?'key dash':'key'}); k.style.setProperty('--c', it.color);
    const lab=el('span'); if(it.html) lab.innerHTML=it.html; else lab.textContent=it.label;
    b.append(k,lab);
    b.addEventListener('mouseenter',()=>onHover&&onHover(it.id));
    b.addEventListener('mouseleave',()=>onHover&&onHover(null));
    b.addEventListener('focus',()=>onHover&&onHover(it.id));
    b.addEventListener('blur',()=>onHover&&onHover(null));
    if (onToggle) b.addEventListener('click',()=>{ const off=b.classList.toggle('off');
      b.setAttribute('aria-pressed',String(!off)); onToggle(it.id,!off); });
    container.append(b);
  }
}

function tooltip(chart){
  const tip=el('div',{class:'tip',role:'status'}); chart.append(tip);
  return {
    show(x,y,head,rows){
      tip.replaceChildren(el('div',{class:'th'},head));
      for (const r of rows){
        const tr=el('div',{class:r.hot?'tr hot':'tr'});
        const k=el('span',{class:'k'}); k.style.setProperty('--c',r.color);
        tr.append(k, el('span',{class:'val'},r.value), el('span',{class:'nm'},r.label));
        tip.append(tr);
      }
      const w=chart.clientWidth, tw=tip.offsetWidth, th=tip.offsetHeight;
      let left=x+16; if(left+tw>w) left=x-tw-16; if(left<0) left=0;
      let top=y-th/2; top=Math.max(0,Math.min(top,chart.clientHeight-th));
      tip.style.left=`${left}px`; tip.style.top=`${top}px`; tip.classList.add('on');
    },
    hide(){ tip.classList.remove('on'); }
  };
}

function lineChart(node, opt){
  const chart=document.getElementById(node), tip=tooltip(chart);
  const state={series:opt.series,hidden:new Set(),hot:null};
  const fmtY=opt.yFmt||f3;
  let svg,g,x,y,inner;
  function draw(){
    const W=chart.clientWidth, H=opt.height||Math.max(310,Math.min(400,W*0.54));
    const m={top:30,right:opt.endLabels?48:12,bottom:44,left:40};
    inner={w:W-m.left-m.right,h:H-m.top-m.bottom};
    if(!svg){
      svg=d3.select(chart).insert('svg','.tip').attr('role','img').attr('aria-label',opt.aria);
      g=svg.append('g');
      g.append('g').attr('class','gridline y');
      g.append('g').attr('class','axis x');
      g.append('g').attr('class','axis y');
      g.append('text').attr('class','axis-label xl').attr('text-anchor','middle');
      g.append('text').attr('class','axis-label yl').attr('text-anchor','start');
      g.append('g').attr('class','refs');
      g.append('g').attr('class','annot');
      const cid=`clip-${node}`;
      svg.append('defs').append('clipPath').attr('id',cid).append('rect');
      g.append('g').attr('class','plot').attr('clip-path',`url(#${cid})`);
      g.append('line').attr('class','crosshair').style('display','none');
      g.append('rect').attr('class','hit').attr('fill','transparent');
    }
    svg.attr('viewBox',`0 0 ${W} ${H}`).attr('height',H);
    svg.select('clipPath rect').attr('x',-8).attr('y',-8).attr('width',W).attr('height',inner.h+16);
    g.attr('transform',`translate(${m.left},${m.top})`);
    const allPts=state.series.flatMap(s=>s.points);
    const xs=allPts.map(p=>p[0]), ys=allPts.map(p=>p[1]).concat(opt.yExtra||[]);
    x = opt.xType==='log' ? d3.scaleLog() : opt.xType==='point' ? d3.scalePoint().padding(0.3) : d3.scaleLinear();
    x.domain(opt.xType==='point' ? opt.xDomain : (opt.xDomain||d3.extent(xs))).range([0,inner.w]);
    const yd=d3.extent(ys), pad=(yd[1]-yd[0])*0.06;
    y = opt.yType==='log' ? d3.scaleLog().domain(opt.yDomain||yd).range([inner.h,0])
      : d3.scaleLinear().domain(opt.yDomain||[yd[0]-pad,yd[1]+pad]).range([inner.h,0]).nice();
    const inX=v=>v>=x.domain()[0]&&v<=x.domain()[1];
    const xAxis = opt.xType==='point' ? d3.axisBottom(x).tickFormat(opt.xTick)
      : opt.xTickValues ? d3.axisBottom(x).tickValues(opt.xTickValues.filter(inX)).tickFormat(opt.xTick)
      : d3.axisBottom(x).ticks(opt.xTicks||6).tickFormat(opt.xTick);
    g.select('.axis.x').attr('transform',`translate(0,${inner.h})`).call(xAxis.tickSizeOuter(0).tickSize(4).tickPadding(8));
    const yAx=()=>opt.yTickValues?d3.axisLeft(y).tickValues(opt.yTickValues):d3.axisLeft(y).ticks(6);
    g.select('.axis.y').call(yAx().tickFormat(opt.yTick||d3.format('.2f')).tickSizeOuter(0).tickSize(0).tickPadding(8));
    g.select('.gridline.y').call(yAx().tickSize(-inner.w).tickFormat(''));
    g.select('.xl').attr('x',inner.w/2).attr('y',inner.h+40).text(opt.xLabel);
    g.select('.yl').attr('x',-m.left).attr('y',-16).text(opt.yLabel);
    const refs=g.select('.refs').selectAll('g.r').data(opt.refs||[]).join(e=>{
      const r=e.append('g').attr('class','r'); r.append('path').attr('class','ref');
      r.append('text').attr('class','ref-label'); return r; });
    refs.select('path').attr('d',r=>d3.line().x(p=>x(p[0])).y(p=>y(p[1]))(r.points));
    const refAt=r=>r.anchor==='end'?r.points[r.points.length-1]:r.points[0];
    refs.select('text').attr('x',r=>x(refAt(r)[0])+(r.anchor==='end'?-4:4))
      .attr('y',r=>y(refAt(r)[1])+(r.above?-6:14))
      .attr('text-anchor',r=>r.anchor==='end'?'end':'start').text(r=>r.label);
    g.select('.annot').selectAll('text').data(opt.annotations||[]).join('text').attr('class','ref-label')
      .attr('x',a=>x(a.x)+(a.dx||0)).attr('y',a=>y(a.y)+(a.dy||0))
      .attr('text-anchor',a=>a.anchor||'start').text(a=>a.text);
    const line=d3.line().x(p=>x(p[0])).y(p=>y(p[1])).curve(opt.curve||d3.curveMonotoneX);
    const groups=g.select('.plot').selectAll('g.series').data(state.series,s=>s.id)
      .join(e=>{ const s=e.append('g').attr('class','series'); s.append('path').attr('class','line');
        s.append('g').attr('class','pts'); s.append('text').attr('class','end-label'); return s; });
    groups.style('display',s=>state.hidden.has(s.id)?'none':null);
    groups.select('path.line').attr('stroke',s=>s.noLine?'none':s.color).attr('stroke-width',s=>s.width||2)
      .attr('stroke-dasharray',s=>s.dash||null)
      .attr('d',s=>(s.curve?line.curve(s.curve):line.curve(opt.curve||d3.curveMonotoneX))(s.points));
    groups.select('.pts').selectAll('circle').data(s=>(s.dots===false||s.square?[]:s.points.map(p=>({p,s}))))
      .join('circle').attr('r',d=>d.s.r||3.5).attr('fill',d=>d.s.color).attr('cx',d=>x(d.p[0])).attr('cy',d=>y(d.p[1]));
    groups.select('.pts').selectAll('rect').data(s=>(s.square?s.points.map(p=>({p,s})):[]))
      .join('rect').attr('width',9).attr('height',9).attr('fill',d=>d.s.color)
      .attr('stroke',css('--bg')).attr('stroke-width',2)
      .attr('x',d=>x(d.p[0])-4.5).attr('y',d=>y(d.p[1])-4.5);
    groups.select('.end-label').text(s=>(opt.endLabels&&opt.endLabels(s))||'')
      .attr('x',s=>x(s.points[s.points.length-1][0])+8).attr('y',s=>y(s.points[s.points.length-1][1])+4);
    applyHot();
    g.select('rect.hit').attr('width',inner.w).attr('height',inner.h)
      .on('pointermove',ev=>hover(d3.pointer(ev))).on('pointerleave',leave);
  }
  const group=opt.group||(s=>s.id);
  function applyHot(){ g.select('.plot').selectAll('g.series')
    .classed('dim',s=>state.hot!==null&&group(s)!==state.hot&&!s.noHover)
    .classed('hot',s=>state.hot!==null&&group(s)===state.hot); }
  function setHot(id){ state.hot=id; if(g) applyHot(); }
  function hover([px,py]){
    const visible=state.series.filter(s=>!state.hidden.has(s.id)&&!s.noHover);
    if(!visible.length) return;
    if(opt.hover==='nearest'){
      let best=null;
      for(const s of visible) for(const p of s.points){
        const d=Math.hypot(x(p[0])-px,y(p[1])-py);
        if(!best||d<best.d) best={d,s,p}; }
      if(!best||best.d>48) return leave();
      setHot(group(best.s));
      tip.show(x(best.p[0])+52,y(best.p[1])+12,opt.nearestHead(best.s,best.p),opt.nearestRows(best.s,best.p));
      return;
    }
    const xsAll=[...new Set(visible.flatMap(s=>s.points.map(p=>p[0])))];
    let xv=xsAll[0],dmin=Infinity;
    for(const v of xsAll){ const d=Math.abs(x(v)-px); if(d<dmin){dmin=d;xv=v;} }
    const at=visible.map(s=>({s,p:s.points.find(p=>p[0]===xv)})).filter(d=>d.p);
    let near=at[0];
    for(const d of at) if(Math.abs(y(d.p[1])-py)<Math.abs(y(near.p[1])-py)) near=d;
    setHot(group(near.s));
    g.select('.crosshair').style('display',null).attr('x1',x(xv)).attr('x2',x(xv)).attr('y1',0).attr('y2',inner.h);
    const order=opt.higherIsBetter?(a,b)=>b.p[1]-a.p[1]:(a,b)=>a.p[1]-b.p[1];
    const rows=at.slice().sort(order).map(d=>({color:d.s.color,value:fmtY(d.p[1]),label:d.s.label,hot:d===near}));
    tip.show(x(xv)+52,py+12,opt.xFmt(xv),rows);
  }
  function leave(){ setHot(null); g.select('.crosshair').style('display','none'); tip.hide(); }
  let raf=0;
  new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
  return { setHot, toggle(id,on){ on?state.hidden.delete(id):state.hidden.add(id); draw(); } };
}

function heatmap(node, D){
  const chart=document.getElementById(node), tip=tooltip(chart);
  const models=D.models, sizes=D.data_sizes;
  function draw(){
    const W=chart.clientWidth, m={top:8,right:4,bottom:32,left:80};
    const cw=(W-m.left-m.right)/sizes.length, ch=Math.min(42,Math.max(28,cw*0.5));
    const H=m.top+m.bottom+ch*models.length;
    d3.select(chart).select('svg').remove();
    const svg=d3.select(chart).insert('svg','.tip').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H)
      .attr('role','img').attr('aria-label','Test loss for every model size and number of training households');
    const g=svg.append('g').attr('transform',`translate(${m.left},${m.top})`);
    const val=(mm,j)=>D.grid[mm.id].ce[j];
    const vals=models.flatMap(mm=>sizes.map((_,j)=>val(mm,j)));
    const color=d3.scaleQuantize().domain([d3.min(vals),d3.max(vals)]).range(N_KEYS.map(css).reverse());
    models.forEach((mm,i)=>g.append('text').attr('class','axis-label').attr('x',-10)
      .attr('y',i*ch+ch/2+4).attr('text-anchor','end').text(`${fmtN(mm.N)} model`));
    sizes.forEach((s,j)=>g.append('text').attr('class','axis-label').attr('x',j*cw+cw/2)
      .attr('y',models.length*ch+20).attr('text-anchor','middle').text(fmtH(s.households)));
    g.append('text').attr('class','axis-label').attr('x',-10).attr('y',models.length*ch+20)
      .attr('text-anchor','end').text('households');
    const cells=g.append('g');
    models.forEach((mm,i)=>sizes.forEach((s,j)=>{
      const v=val(mm,j), fill=color(v);
      const r=cells.append('rect').attr('class','cell').attr('x',j*cw).attr('y',i*ch)
        .attr('width',cw).attr('height',ch).attr('rx',3).attr('fill',fill).attr('tabindex',0)
        .attr('aria-label',`${fmtN(mm.N)} model, ${fmtH(s.households)} households: ${f3(v)}`);
      g.append('text').attr('class','cell-text').attr('x',j*cw+cw/2).attr('y',i*ch+ch/2+4)
        .attr('text-anchor','middle').attr('fill',d3.hsl(fill).l>0.55?'#141414':'#ffffff')
        .text(f3(v)).style('display',cw<54?'none':null);
      const show=ev=>{ svg.classed('hm-dim',true); cells.selectAll('rect').classed('hot',false); r.classed('hot',true);
        const rect=chart.getBoundingClientRect();
        const px=ev&&ev.clientX?ev.clientX-rect.left:m.left+(j+1)*cw;
        const py=ev&&ev.clientY?ev.clientY-rect.top:m.top+i*ch;
        tip.show(px,py,`${fmtN(mm.N)} model · ${fmtH(s.households)} households (${fmtT(s.D)} trips)`,[
          {color:fill,value:f3(v),label:'test loss',hot:true},
          {color:'transparent',value:D.grid[mm.id].recall10[j].toFixed(3),label:'recall@10'}]); };
      const hide=()=>{ svg.classed('hm-dim',false); r.classed('hot',false); tip.hide(); };
      r.on('pointermove',show).on('pointerleave',hide).on('focus',()=>show()).on('blur',hide);
    }));
    const lg=document.getElementById('legend-hm');
    if(lg&&!lg.childElementCount){
      const ramp=el('span',{class:'ramp'});
      ramp.append(el('span',{class:'legend-title'},'Test loss'),document.createTextNode(d3.max(vals).toFixed(2)));
      N_KEYS.forEach(k=>{const i=el('i');i.style.background=css(k);ramp.append(i);});
      ramp.append(document.createTextNode(d3.min(vals).toFixed(2)));
      const bst=el('span',{class:'best'});
      bst.append(el('i'),document.createTextNode('best model for each number of households'));
      lg.append(ramp,bst);
    }
    sizes.forEach((_,j)=>{ const i=models.reduce((b,mm,k)=>val(mm,j)<val(models[b],j)?k:b,0);
      g.append('rect').attr('class','cell-best').attr('x',j*cw+2).attr('y',i*ch+2)
        .attr('width',cw-4).attr('height',ch-4).attr('rx',3); });
  }
  let raf=0; new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
}

const FIG = {};
window.FIG = FIG;
FIG.run = name => fetch('data.json').then(r=>r.json()).then(D => FIG[name](D));

/* --- figure 1: how many alternatives each transformer choice model predicts over --- */
FIG.lit = D => {
  const chart=document.getElementById('chart-lit');
  const W_=D.lit.map(w=>({...w, ours:w.who==='This work'}));
  let shown=reduced;
  function draw(){
    const Wd=chart.clientWidth, narrow=Wd<560, rowH=30;
    const m={top:4,right:60,bottom:48,left:narrow?150:200}, iw=Wd-m.left-m.right,
          ih=rowH*W_.length, H=ih+m.top+m.bottom;
    d3.select(chart).select('svg').remove();
    const svg=d3.select(chart).insert('svg','.tip').attr('viewBox',`0 0 ${Wd} ${H}`).attr('height',H)
      .attr('role','img').attr('aria-label','Number of alternatives each transformer choice model predicts over, on a log scale, with this work at 1,460');
    const ours=css('--best'), ink2=css('--ink-2'), grey=css('--ref');
    const defs=svg.append('defs');
    const gr=defs.append('linearGradient').attr('id','lit-ours').attr('gradientUnits','userSpaceOnUse')
      .attr('x1',0).attr('x2',0).attr('y1',0).attr('y2',0);
    gr.append('stop').attr('offset','0%').attr('stop-color',ours).attr('stop-opacity',.15);
    gr.append('stop').attr('offset','100%').attr('stop-color',ours).attr('stop-opacity',1);
    const g=svg.append('g').attr('transform',`translate(${m.left},${m.top})`);
    const x=d3.scaleLog().domain([1,1e5]).range([0,iw]), y=i=>i*rowH+rowH/2;
    gr.attr('x1',m.left).attr('x2',m.left+x(W_.find(w=>w.ours).n));
    d3.range(5).forEach(k=>g.append('rect').attr('x',x(10**k)).attr('y',0)
      .attr('width',x(10**(k+1))-x(10**k)).attr('height',ih)
      .attr('fill',css('--surface')).attr('opacity',k%2?0:1));
    g.append('g').attr('class','axis x').attr('transform',`translate(0,${ih})`)
      .call(d3.axisBottom(x).tickValues([1,10,100,1e3,1e4,1e5])
        .tickFormat(v=>narrow?si(v):d3.format(',')(v)).tickSizeOuter(0).tickSize(4).tickPadding(8));
    g.append('text').attr('class','axis-label').attr('x',iw/2).attr('y',ih+42)
      .attr('text-anchor','middle').text('Alternatives the model predicts over (log scale)');
    const rows=W_.map((w,i)=>{
      const row=g.append('g');
      row.append('text').attr('x',-14).attr('y',y(i)+4).attr('text-anchor','end')
        .attr('class',w.ours?'band-label':'axis-label').style('fill',w.ours?ours:ink2).text(w.who);
      const line=row.append('line').attr('x1',0).attr('y1',y(i)).attr('y2',y(i))
        .attr('x2',shown?x(w.n):0).attr('stroke',w.ours?'url(#lit-ours)':grey)
        .attr('stroke-width',w.ours?3:1.25).attr('stroke-linecap','round').attr('opacity',w.ours?1:.55);
      const halo=w.ours?row.append('circle').attr('cx',x(w.n)).attr('cy',y(i)).attr('r',shown?11:0)
        .attr('fill',ours).attr('opacity',.16):null;
      const dot=row.append('circle').attr('cx',x(w.n)).attr('cy',y(i)).attr('r',shown?(w.ours?5.5:4):0)
        .attr('fill',w.ours?ours:ink2).attr('stroke',css('--bg')).attr('stroke-width',1.5);
      const num=row.append('text').attr('x',x(w.n)+(w.ours?16:10)).attr('y',y(i)+4)
        .attr('class',w.ours?'band-label':'end-label').style('fill',w.ours?ours:null)
        .attr('opacity',shown?1:0).text(d3.format(',')(w.n));
      return {w,line,halo,dot,num};
    });
    if(!shown){
      const io=new IntersectionObserver(([e])=>{
        if(!e.isIntersecting) return; io.disconnect(); shown=true;
        rows.forEach((r,i)=>{ const t0=i*90;
          r.line.transition().delay(t0).duration(900).ease(d3.easeCubicOut).attr('x2',x(r.w.n));
          r.dot.transition().delay(t0+700).duration(350).ease(d3.easeBackOut).attr('r',r.w.ours?5.5:4);
          r.num.transition().delay(t0+800).duration(400).attr('opacity',1);
          if(r.halo) r.halo.transition().delay(t0+800).duration(600).ease(d3.easeCubicOut).attr('r',11); });
      },{threshold:0.4});
      io.observe(chart);
    }
  }
  let raf=0; new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
};

/* shared derived values */
function ctx(D){
  const models=D.models, sizes=D.data_sizes, full=sizes.length-1;
  return {models,sizes,full,
    mColor:i=>css(N_KEYS[i]), dColor:j=>css(D_KEYS[j]), kColor:i=>css(K_KEYS[i]),
    mName:m=>fmtN(m.N), hName:s=>`${fmtH(s.households)} households`,
    hTip:v=>{const s=sizes.find(ss=>ss.households===v);
             return `${fmtH(v)} households · ${fmtT(s.D)} trips to predict`;},
    mById:id=>models.find(m=>m.id===id), iById:id=>models.findIndex(m=>m.id===id)};
}

/* --- 2: test loss as model size grows --- */
FIG.ln = D => { const C=ctx(D);
  const ch=lineChart('chart-ln',{
    series:C.sizes.map((s,j)=>({id:`d${j}`,label:C.hName(s),color:C.dColor(j),
      points:C.models.map(m=>[m.N,D.grid[m.id].ce[j]])})),
    aria:'Test loss against model size for each number of training households',
    xType:'log',xLabel:'Model size (non-embedding parameters)',yLabel:'Test loss',
    xTickValues:[1e6,1e7,1e8],xTick:si,xFmt:v=>`${fmtN(v)}-parameter model`,
    endLabels:s=>(s.id==='d0'||s.id===`d${C.full}`)?fmtH(C.sizes[+s.id.slice(1)].households):''});
  legend(document.getElementById('legend-ln'),
    C.sizes.map((s,j)=>({id:`d${j}`,label:fmtH(s.households),color:C.dColor(j)})),
    {title:'Training households',onHover:id=>ch.setHot(id),onToggle:(id,on)=>ch.toggle(id,on)});
};

/* --- 3: test loss as training households grow --- */
FIG.ld = D => { const C=ctx(D);
  const best=j=>C.models.reduce((b,m)=>D.grid[m.id].ce[j]<D.grid[b.id].ce[j]?m:b,C.models[0]);
  const bF=best(C.full);
  const ch=lineChart('chart-ld',{
    series:C.models.map((m,i)=>({id:m.id,label:`${C.mName(m)} model`,color:C.mColor(i),
      points:C.sizes.map((s,j)=>[s.households,D.grid[m.id].ce[j]])})),
    aria:'Test loss against training households for each model size',
    xType:'log',xLabel:'Training households',yLabel:'Test loss',
    xTickValues:[1e3,3e3,1e4,3e4],xTick:v=>fmtH(v),xFmt:C.hTip,
    refs:[{points:C.sizes.map((s,j)=>[s.households,D.baselines.static[j]]),label:'same list for everyone'}],
    yExtra:[D.baselines.static[0]+0.01],
    endLabels:s=>(s.id===C.models[0].id||s.id===bF.id)?C.mName(C.mById(s.id)):''});
  legend(document.getElementById('legend-ld'),
    C.models.map((m,i)=>({id:m.id,label:C.mName(m),color:C.mColor(i)})),
    {title:'Model size',onHover:id=>ch.setHot(id),onToggle:(id,on)=>ch.toggle(id,on)});
};

/* --- 4: heatmap --- */
FIG.hm = D => heatmap('chart-hm', D);

/* --- 5: test loss as training compute grows --- */
FIG.compute = D => { const C=ctx(D);
  const runs=D.compute_curves.map(c=>{
    const i=C.iById(c.model), s=C.sizes.find(ss=>ss.denom===c.denom);
    return {id:`${c.model}-${c.denom}`,model:c.model,
            label:`${C.mName(C.models[i])} model, ${C.hName(s)}`,
            color:C.mColor(i),points:c.points,width:1.25,r:3};});
  const env=(()=>{const pts=runs.flatMap(s=>s.points).slice().sort((p,q)=>p[0]-q[0]);
    const out=[];let lo=Infinity; for(const p of pts) if(p[1]<lo){lo=p[1];out.push(p);} return out;})();
  const ch=lineChart('chart-c',{
    series:runs.concat([{id:'env',model:'env',label:'lowest loss reached',color:css('--ink'),
      points:env,dots:false,width:2,noHover:true}]),
    aria:'Test loss against training compute for every run',hover:'nearest',group:s=>s.model,
    xType:'log',xLabel:'Training compute (PF-days)',yLabel:'Test loss',
    curve:d3.curveLinear,yDomain:[4.88,5.80],
    xTick:pow10,xTickValues:[1e-6,1e-5,1e-4,1e-3,1e-2],
    nearestHead:s=>s.label,
    nearestRows:(s,p)=>[{color:s.color,value:f3(p[1]),label:'test loss',hot:true},
                        {color:'transparent',value:d3.format('.2e')(p[0]),label:'PF-days'}]});
  legend(document.getElementById('legend-c'),
    C.models.map((m,i)=>({id:m.id,label:C.mName(m),color:C.mColor(i)}))
      .concat([{id:'env',label:'lowest loss at each budget',color:css('--ink')}]),
    {title:'Model size',onHover:id=>ch.setHot(id==='env'?null:id)});
};

/* --- 6: compute-optimal split between model size and households --- */
FIG.split = D => {
  const chart=document.getElementById('chart-split'), tip=tooltip(chart);
  const a0=D.compute.law.a, C0=1e-4, C1=1e2;
  function draw(){
    const W=chart.clientWidth, H=Math.max(320,Math.min(420,W*0.52));
    const m={top:30,right:12,bottom:44,left:40}, iw=W-m.left-m.right, ih=H-m.top-m.bottom;
    d3.select(chart).select('svg').remove();
    const svg=d3.select(chart).insert('svg','.tip').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H)
      .attr('role','img').attr('aria-label','Multiplicative contribution of model size and households as compute grows a millionfold');
    const g=svg.append('g').attr('transform',`translate(${m.left},${m.top})`);
    const x=d3.scaleLog().domain([C0,C1]).range([0,iw]),
          y=d3.scaleLog().domain([1,(C1/C0)*1.0001]).range([ih,0]);
    const cs=d3.range(0,61).map(k=>C0*Math.pow(C1/C0,k/60));
    const mult=(c,a)=>Math.pow(c/C0,a);
    g.append('g').attr('class','gridline y').call(d3.axisLeft(y).tickValues([1,10,100,1e3,1e4,1e5,1e6]).tickSize(-iw).tickFormat(''));
    g.append('g').attr('class','axis x').attr('transform',`translate(0,${ih})`)
      .call(d3.axisBottom(x).tickValues([1e-4,1e-3,1e-2,1e-1,1,10,100]).tickFormat(pow10).tickSizeOuter(0).tickSize(4).tickPadding(8));
    g.append('g').attr('class','axis y').call(d3.axisLeft(y).tickValues([1,10,100,1e3,1e4,1e5,1e6])
      .tickFormat(v=>v===100?'10²×':`${pow10(v)}×`).tickSize(0).tickPadding(8));
    g.append('text').attr('class','axis-label').attr('x',iw/2).attr('y',ih+40).attr('text-anchor','middle').text('Training compute (PF-days)');
    g.append('text').attr('class','axis-label').attr('x',-m.left).attr('y',-16).text('Multiplicative contribution');
    const nCol=css('--n3'), dCol=css('--d2');
    const area=(lo,hi)=>d3.area().x(c=>x(c)).y0(c=>y(lo(c))).y1(c=>y(hi(c)));
    g.append('path').attr('d',area(()=>1,c=>mult(c,a0))(cs)).attr('fill',nCol).attr('opacity',.14);
    g.append('path').attr('d',area(c=>mult(c,a0),c=>c/C0)(cs)).attr('fill',dCol).attr('opacity',.12);
    const line=f=>d3.line().x(c=>x(c)).y(c=>y(f(c)))(cs);
    g.append('path').attr('class','band').attr('d',line(c=>mult(c,a0))).attr('fill','none').attr('stroke',nCol);
    g.append('path').attr('class','band').attr('d',line(c=>c/C0)).attr('fill','none').attr('stroke',dCol);
    const mEnd=mult(C1,a0), total=C1/C0, dEnd=total/mEnd;
    const fmtX=v=>v>=1e4?`${d3.format(',')(Math.round(v/1000)*1000)}×`:`${Math.round(v)}×`;
    const note=(xv,yv,lines,anchor='start')=>{
      const t=g.append('text').attr('class','band-label').attr('x',x(xv)).attr('y',y(yv)).attr('text-anchor',anchor);
      lines.forEach((ln,i)=>t.append('tspan').attr('x',x(xv)).attr('dy',i?16:0).attr('class',i?'band-value':null).text(ln));};
    note(2e-3,3e3,['Data requirements grow quickly',`×${fmtX(dEnd).replace('×','')}`]);
    note(8,4,['Optimal model size grows slowly',`×${fmtX(mEnd).replace('×','')}`],'end');
    const cross=g.append('line').attr('class','crosshair').attr('y1',0).attr('y2',ih).style('display','none');
    g.append('rect').attr('width',iw).attr('height',ih).attr('fill','transparent')
      .on('pointermove',ev=>{ const [px,py]=d3.pointer(ev), c=x.invert(Math.max(0,Math.min(iw,px)));
        cross.style('display',null).attr('x1',x(c)).attr('x2',x(c));
        const mm=mult(c,a0), tt=c/C0;
        const pf=v=>{const e=Math.floor(Math.log10(v));return `${(v/Math.pow(10,e)).toFixed(1)}e${e}`;};
        tip.show(m.left+x(c),m.top+py,`${pf(c)} PF-days (${fmtX(tt)} compute)`,[
          {color:dCol,value:fmtX(tt/mm),label:'households',hot:true},
          {color:nCol,value:fmtX(mm),label:'model size'}]); })
      .on('pointerleave',()=>{cross.style('display','none');tip.hide();});
  }
  let raf=0; new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
  legend(document.getElementById('legend-split'),
    [{id:'m',html:`model size ∝ <i>C</i><sup>${a0.toFixed(2)}</sup>`,color:css('--n3')},
     {id:'d',html:`households ∝ <i>C</i><sup>${(1-a0).toFixed(2)}</sup>`,color:css('--d2')}]);
};

/* --- 7: recall@10 against rankings that need no training --- */
FIG.rc = D => { const C=ctx(D);
  const rPers=D.baselines.recall10.personal_all_history,
        rStatic=D.baselines.recall10.static_recall_optimal_list;
  const best=j=>C.models.reduce((b,m)=>D.grid[m.id].ce[j]<D.grid[b.id].ce[j]?m:b,C.models[0]);
  const bF=best(C.full);
  const ch=lineChart('chart-rc',{
    series:C.models.map((m,i)=>({id:m.id,label:`${C.mName(m)} model`,color:C.mColor(i),
      points:C.sizes.map((s,j)=>[s.households,D.grid[m.id].recall10[j]])})),
    aria:'Recall at 10 against training households for each model size, with two rankings that need no training',
    xType:'log',xLabel:'Training households',yLabel:'Recall@10',higherIsBetter:true,
    xTickValues:[1e3,3e3,1e4,3e4],xTick:v=>fmtH(v),xFmt:C.hTip,yDomain:[0.23,0.39],
    refs:[{points:[[C.sizes[0].households,rPers],[C.sizes[C.full].households,rPers]],
           label:"each household's own most-bought categories",anchor:'end'},
          {points:[[C.sizes[0].households,rStatic],[C.sizes[C.full].households,rStatic]],
           label:'best single list for everyone',above:true}],
    endLabels:s=>(s.id===C.models[0].id||s.id===bF.id)?C.mName(C.mById(s.id)):''});
  legend(document.getElementById('legend-rc'),
    C.models.map((m,i)=>({id:m.id,label:C.mName(m),color:C.mColor(i)})),
    {title:'Model size',onHover:id=>ch.setHot(id),onToggle:(id,on)=>ch.toggle(id,on)});
};

/* --- 9: top-10 rate by category popularity --- */
FIG.pop = D => { const C=ctx(D);
  const PP=D.segments.popularity, H=C.sizes.map(s=>s.households);
  const tiers=[['head','Head: 74 categories, half of purchases',css('--k1')],
               ['torso','Torso: next 294 categories',css('--k3')],
               ['tail','Tail: remaining 1,092 categories',css('--k5')]];
  const ch=lineChart('chart-pop',{
    series:tiers.map(([k,label,color])=>({id:k,label,color,points:H.map((h,j)=>[h,PP[k][j]])})),
    aria:'Share of purchased categories ranked in the top 10 against training households, for head, torso and tail categories',
    xType:'log',xLabel:'Training households',yLabel:'Ranked in the top 10',
    yTick:d3.format('.0%'),yFmt:d3.format('.1%'),yDomain:[0,0.42],
    xTickValues:[1e3,3e3,1e4,3e4],xTick:v=>fmtH(v),xFmt:C.hTip,higherIsBetter:true});
  legend(document.getElementById('legend-pop'),
    tiers.map(([k,label,color])=>({id:k,label,color})),{onHover:id=>ch.setHot(id)});
};

/* --- 8: where the gains go, by household segment --- */
FIG.seg = D => {
  const SG=D.segments, chart=document.getElementById('chart-seg');
  const rows=SG.gains.filter(x=>x.family==='history').map(x=>({group:'Past trips',label:`${x.segment} past trips`,g:x}))
    .concat(SG.gains.filter(x=>x.family==='basket').map(x=>({group:'Basket',label:`${x.segment} categories per trip`,g:x})));
  const cData=css('--d3'), cModel=css('--n4');
  function draw(){
    const W=chart.clientWidth, narrow=W<560, rowH=30, gapH=18;
    const m={top:6,right:44,bottom:40,left:narrow?150:190}, iw=W-m.left-m.right;
    let yy=0; const pos=rows.map((r,i)=>{ if(i>0&&r.group!==rows[i-1].group) yy+=gapH; const p=yy; yy+=rowH; return p; });
    const ih=yy, H=ih+m.top+m.bottom;
    d3.select(chart).select('svg').remove();
    const svg=d3.select(chart).insert('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H).attr('role','img')
      .attr('aria-label','Reduction in test loss for each household segment, from more households and from a larger model');
    const g=svg.append('g').attr('transform',`translate(${m.left},${m.top})`);
    const x=d3.scaleLinear().domain([0,0.12]).range([0,iw]);
    g.append('g').attr('class','gridline x')
      .call(d3.axisBottom(x).tickValues([0.03,0.06,0.09,0.12]).tickSize(ih).tickFormat(''))
      .selectAll('line').attr('stroke',css('--grid'));
    g.select('.gridline.x path').remove();
    g.append('g').attr('class','axis x').attr('transform',`translate(0,${ih})`)
      .call(d3.axisBottom(x).tickValues([0,0.03,0.06,0.09,0.12]).tickFormat(d3.format('.0%')).tickSizeOuter(0).tickSize(4).tickPadding(8));
    g.append('text').attr('class','axis-label').attr('x',iw/2).attr('y',ih+36).attr('text-anchor','middle').text('Reduction in test loss');
    rows.forEach((r,i)=>{ const y0=pos[i], bh=9;
      g.append('text').attr('class','axis-label').attr('x',-12).attr('y',y0+rowH/2+4)
        .attr('text-anchor','end').style('fill',css('--ink-2')).text(r.label);
      [['data',cData,y0+rowH/2-bh-1],['model',cModel,y0+rowH/2+1]].forEach(([k,col,yb])=>{
        g.append('rect').attr('x',0).attr('y',yb).attr('width',x(r.g[k])).attr('height',bh).attr('rx',2).attr('fill',col);
        g.append('text').attr('class','end-label').attr('x',x(r.g[k])+5).attr('y',yb+bh-1)
          .style('font-size','11px').text(d3.format('.1%')(r.g[k])); }); });
  }
  let raf=0; new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
  legend(document.getElementById('legend-seg'),
    [{id:'d',label:'751 → 48K households (59M model)',color:cData},
     {id:'m',label:'0.5M → 235M parameters (48K households)',color:cModel}]);
};

const BL = b => b.K==='header' ? 0 : b.history_baskets<10 ? Math.round(b.history_baskets) : Math.round(b.history_baskets/5)*5;
const kLabel = b => b.K==='header' ? 'no history' : `${BL(b)} training baskets`;

/* --- 10: test loss as training baskets grow --- */
FIG.kn = D => { const C=ctx(D);
  const P=D.personalization, budgets=P.budgets, keys=Object.keys(P.full_by_model);
  const ch=lineChart('chart-kn',{
    series:keys.map(id=>({id,label:`${C.mName(C.mById(id))} model`,color:C.mColor(C.iById(id)),
      points:budgets.map((b,j)=>[b.history_baskets,P.full_by_model[id][j]])})),
    aria:'Test loss against the mean number of history baskets per prompt for each model size',
    xType:'linear',xDomain:[0,96],xTickValues:[0,20,40,60,80],xTick:d3.format('d'),
    xLabel:'Training baskets',yLabel:'Test loss, 48K households',curve:d3.curveLinear,
    refs:[{points:[[0,D.baselines.static[C.full]],[96,D.baselines.static[C.full]]],
           label:'same list for everyone',anchor:'end',above:true}],
    xFmt:v=>v===0?'household description only':`${+v.toFixed(1)} training baskets`,
    endLabels:s=>(s.id===keys[0]||s.id===keys[keys.length-1])?C.mName(C.mById(s.id)):''});
  legend(document.getElementById('legend-kn'),
    keys.map(id=>({id,label:C.mName(C.mById(id)),color:C.mColor(C.iById(id))})),
    {title:'Model size',onHover:id=>ch.setHot(id),onToggle:(id,on)=>ch.toggle(id,on)});
};

/* --- 11: households against history, 6.7M model --- */
FIG.kd = D => { const C=ctx(D);
  const P=D.personalization, budgets=P.budgets;
  const ch=lineChart('chart-kd',{
    series:budgets.map((b,i)=>({id:b.K,label:kLabel(b),color:C.kColor(i),
      points:C.sizes.map((s,j)=>[s.households,P.s2_by_data[b.K][j]])})),
    aria:'Test loss against training households for each history length, 6.7M model',
    xType:'log',xLabel:'Training households',yLabel:'Test loss, 6.7M model',
    xTickValues:[1e3,3e3,1e4,3e4],xTick:v=>fmtH(v),xFmt:C.hTip,
    refs:[{points:C.sizes.map((s,j)=>[s.households,D.baselines.static[j]]),label:'same list for everyone'}]});
  legend(document.getElementById('legend-kd'),
    budgets.map((b,i)=>({id:b.K,label:String(BL(b)),color:C.kColor(i)})),
    {title:'Training baskets',onHover:id=>ch.setHot(id),onToggle:(id,on)=>ch.toggle(id,on)});
};

/* --- 12: test loss at equal training tokens --- */
FIG.iso = D => { const C=ctx(D);
  const P=D.personalization, budgets=P.budgets;
  const keys=budgets.map(b=>b.K).filter(k=>P.iso_token[k]);
  const ch=lineChart('chart-iso',{
    series:keys.map(k=>{ const i=budgets.findIndex(b=>b.K===k);
      return {id:k,label:kLabel(budgets[i]),color:C.kColor(i),
              points:P.iso_token[k].map(p=>[p[0],p[1]]),dots:false};}),
    aria:'Test loss against training tokens for each history length, 6.7M model',
    hover:'nearest',xType:'log',xLabel:'Training tokens',yLabel:'Test loss, 6.7M model',
    xTick:si,xTickValues:[1e7,3e7,1e8,3e8,1e9,3e9],curve:d3.curveLinear,
    nearestHead:(s,p)=>`${s.label} · ${d3.format('.3s')(p[0])} tokens`,
    nearestRows:(s,p)=>{ const rec=P.iso_token[s.id].find(q=>q[0]===p[0]);
      const hh=rec?Math.round(rec[2]/C.sizes[C.full].D*C.sizes[C.full].households):null;
      return [{color:s.color,value:f3(p[1]),label:'test loss',hot:true},
              {color:'transparent',value:hh?fmtH(hh):'–',label:'households (approx.)'}];}});
  legend(document.getElementById('legend-iso'),
    keys.map(k=>{const i=budgets.findIndex(b=>b.K===k);
      return {id:k,label:String(BL(budgets[i])),color:C.kColor(i)};}),
    {title:'Training baskets',onHover:id=>ch.setHot(id),onToggle:(id,on)=>ch.toggle(id,on)});
};

/* --- 13: history saturates, households do not --- */
FIG.sat = D => { const C=ctx(D);
  const HL=D.hist_law, LAW=D.compute.law, tph=D.compute.trips_per_household, P=D.personalization;
  const chart=document.getElementById('chart-sat'), tip=tooltip(chart);
  const hb=P.budgets.map((b,i)=>({h:b.history_baskets,i})).filter(o=>o.i>0);
  const Hmax=C.sizes[C.full].households;
  const fHist=id=>b=>{const q=HL.by_model[id];return q.c+q.B*Math.exp(-b/q.b0);};
  const fHH=N=>H=>LAW.E+LAW.A*Math.pow(N,-LAW.alpha)+LAW.B*Math.pow(H*tph,-LAW.beta);
  let hot=null, redraw=()=>{};
  function draw(){
    const W=chart.clientWidth, gap=W<560?16:36;
    const pw=(W-gap)/2, ph=300;
    const m={top:30,right:12,bottom:44,left:W<560?30:40}, iw=pw-m.left-m.right, ih=ph-m.top-m.bottom;
    const H=ph, thin=pw<240;
    d3.select(chart).select('svg').remove();
    const svg=d3.select(chart).insert('svg','.tip').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H)
      .attr('role','img').attr('aria-label','Test loss against history baskets, which saturates, and against households, which keeps falling');
    const y=d3.scaleLinear().domain([4.5,5.45]).range([ih,0]);
    const series=[];
    const panel=(ox,oy,x,title,xLabel,ticks,tickFmt,lines,note,xName)=>{
      const g=svg.append('g').attr('transform',`translate(${ox+m.left},${oy+m.top})`);
      g.append('text').attr('class','axis-label').attr('x',-m.left).attr('y',-16).text(title);
      g.append('g').attr('class','gridline y').call(d3.axisLeft(y).ticks(5).tickSize(-iw).tickFormat(''));
      g.append('g').attr('class','axis x').attr('transform',`translate(0,${ih})`)
        .call(d3.axisBottom(x).tickValues(ticks).tickFormat(tickFmt).tickSizeOuter(0).tickSize(4).tickPadding(8));
      g.append('g').attr('class','axis y').call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('.2f')).tickSize(0).tickPadding(8));
      g.append('text').attr('class','axis-label').attr('x',iw/2).attr('y',ih+40).attr('text-anchor','middle').text(xLabel);
      note(g,x);
      lines.forEach(L=>{
        const col=C.mColor(C.iById(L.id)), sg=g.append('g').attr('data-id',L.id);
        const line=d3.line().x(v=>x(v)).y(v=>y(L.f(v)));
        sg.append('path').attr('d',line(L.xs.filter(v=>v<=L.sep))).attr('fill','none').attr('stroke',col).attr('stroke-width',1.75);
        const out=L.xs.filter(v=>v>=L.sep);
        if(out.length>1) sg.append('path').attr('d',line(out)).attr('fill','none')
          .attr('stroke',col).attr('stroke-width',1.5).attr('stroke-dasharray','4 4');
        sg.selectAll('circle').data(L.pts).join('circle').attr('cx',d=>x(d[0])).attr('cy',d=>y(d[1]))
          .attr('r',3).attr('fill',col).attr('stroke',css('--bg')).attr('stroke-width',1.5);
        series.push(sg);});
      const cross=g.append('line').attr('class','crosshair').attr('y1',0).attr('y2',ih).style('display','none');
      g.append('rect').attr('width',iw).attr('height',ih).attr('fill','transparent')
        .on('pointermove',ev=>{ const [px,py]=d3.pointer(ev);
          const v=x.invert(Math.max(0,Math.min(iw,px)));
          cross.style('display',null).attr('x1',x(v)).attr('x2',x(v));
          const rows=lines.map(L=>({id:L.id,v:L.f(v)})).sort((p,q)=>q.v-p.v)
            .map(r=>({color:C.mColor(C.iById(r.id)),value:r.v.toFixed(3),label:C.mName(C.mById(r.id)),hot:r.id===hot}));
          tip.show(ox+m.left+x(v),oy+m.top+py,xName(v),rows);})
        .on('pointerleave',()=>{cross.style('display','none');tip.hide();});
    };
    const xh=d3.scaleLinear().domain([0,96]).range([0,iw]);
    const hxs=d3.range(1,96.5,0.5);
    panel(0,0,xh,'Test loss, 48K households','Training baskets',thin?[0,40,80]:[0,20,40,60,80],d3.format('d'),
      Object.keys(HL.by_model).map(id=>({id,f:fHist(id),xs:hxs,sep:1e9,
        pts:hb.map(o=>[o.h,P.full_by_model[id][o.i]])})),
      ()=>{}, v=>`${Math.round(v)} training baskets`);
    const xd=d3.scaleLog().domain([500,1e9]).range([0,iw]);
    const dxs=d3.range(0,121).map(k=>500*Math.pow(1e9/500,k/120));
    panel(pw+gap,0,xd,'Test loss, full history','Training households',thin?[1e3,1e6,1e9]:[1e3,1e5,1e7,1e9],v=>fmtH(v),
      C.models.map(mm=>({id:mm.id,f:fHH(mm.N),xs:dxs,sep:Hmax,
        pts:C.sizes.map((sz,j)=>[sz.households,D.grid[mm.id].ce[j]])})),
      (g,x)=>{ g.append('line').attr('x1',x(Hmax)).attr('x2',x(Hmax)).attr('y1',0).attr('y2',ih).attr('class','ref');
        g.append('text').attr('class','ref-label').attr('x',x(Hmax)+6).attr('y',12).text('48K');},
      v=>`${fmtH(Math.round(v))} households`);
    redraw=()=>series.forEach(sg=>sg.attr('opacity',!hot||sg.attr('data-id')===hot?1:0.18));
    redraw();
  }
  let raf=0; new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
  legend(document.getElementById('legend-sat'),
    C.models.map((mm,i)=>({id:mm.id,label:C.mName(mm),color:C.mColor(i)})),
    {title:'Model size',onHover:id=>{hot=id;redraw();}});
};

/* --- 14: loss-optimal split of a token budget --- */
FIG.hsplit = D => {
  const HL=D.hist_law, chart=document.getElementById('chart-hsplit'), tip=tooltip(chart);
  const T0=1e7, T1=1e12;
  const lossAt=(H,b)=>HL.E+HL.A*Math.pow(H,-HL.alpha)+HL.B*Math.exp(-b/HL.b0);
  const best=T=>{ let o=null;
    for(let k=0;k<=700;k++){ const h=0.5+k*(HL.b_max-0.5)/700,
      prompt=HL.header_tokens+HL.tokens_per_basket*h,
      H=T/(HL.trips_per_household*prompt), L=lossAt(H,h);
      if(!o||L<o.L) o={h,prompt,H,L}; } return o; };
  const ts=d3.range(0,61).map(k=>T0*Math.pow(T1/T0,k/60));
  const path=ts.map(t=>({t,...best(t)})), p0=path[0], pE=path[path.length-1];
  const histMult=o=>o.prompt/p0.prompt;
  function draw(){
    const W=chart.clientWidth, H=Math.max(320,Math.min(420,W*0.52));
    const m={top:30,right:12,bottom:44,left:40}, iw=W-m.left-m.right, ih=H-m.top-m.bottom;
    d3.select(chart).select('svg').remove();
    const svg=d3.select(chart).insert('svg','.tip').attr('viewBox',`0 0 ${W} ${H}`).attr('height',H)
      .attr('role','img').attr('aria-label','Multiplicative contribution of households and history as the token budget grows');
    const g=svg.append('g').attr('transform',`translate(${m.left},${m.top})`);
    const x=d3.scaleLog().domain([T0,T1]).range([0,iw]),
          y=d3.scaleLog().domain([1,(T1/T0)*1.0001]).range([ih,0]);
    const yt=[1,10,100,1e3,1e4,1e5];
    g.append('g').attr('class','gridline y').call(d3.axisLeft(y).tickValues(yt).tickSize(-iw).tickFormat(''));
    g.append('g').attr('class','axis x').attr('transform',`translate(0,${ih})`)
      .call(d3.axisBottom(x).tickValues([1e7,1e8,1e9,1e10,1e11,1e12]).tickFormat(si).tickSizeOuter(0).tickSize(4).tickPadding(8));
    g.append('g').attr('class','axis y').call(d3.axisLeft(y).tickValues(yt)
      .tickFormat(v=>v===100?'10²×':`${pow10(v)}×`).tickSize(0).tickPadding(8));
    g.append('text').attr('class','axis-label').attr('x',iw/2).attr('y',ih+40).attr('text-anchor','middle').text('Training tokens');
    g.append('text').attr('class','axis-label').attr('x',-m.left).attr('y',-16).text('Multiplicative contribution');
    const kCol=css('--k3'), dCol=css('--d2');
    const area=(lo,hi)=>d3.area().x(o=>x(o.t)).y0(o=>y(lo(o))).y1(o=>y(hi(o)));
    g.append('path').attr('d',area(()=>1,histMult)(path)).attr('fill',kCol).attr('opacity',.22);
    g.append('path').attr('d',area(histMult,o=>o.t/T0)(path)).attr('fill',dCol).attr('opacity',.12);
    const line=f=>d3.line().x(o=>x(o.t)).y(o=>y(f(o)))(path);
    g.append('path').attr('class','band').attr('d',line(histMult)).attr('fill','none').attr('stroke',kCol);
    g.append('path').attr('class','band').attr('d',line(o=>o.t/T0)).attr('fill','none').attr('stroke',dCol);
    const note=(xv,yv,lines,anchor='start')=>{
      const t=g.append('text').attr('class','band-label').attr('x',x(xv)).attr('y',y(yv)).attr('text-anchor',anchor);
      lines.forEach((ln,i)=>t.append('tspan').attr('x',x(xv)).attr('dy',i?16:0).attr('class',i?'band-value':null).text(ln));};
    note(2e7,800,['More households take almost all of the growth',
      `×${d3.format(',')(Math.round(pE.H/p0.H/100)*100)}`]);
    note(5e11,2.8*histMult(pE),['History saturates',
      `${Math.round(p0.h)} → ${Math.round(pE.h)} baskets`],'end');
    const cross=g.append('line').attr('class','crosshair').attr('y1',0).attr('y2',ih).style('display','none');
    g.append('rect').attr('width',iw).attr('height',ih).attr('fill','transparent')
      .on('pointermove',ev=>{ const [px,py]=d3.pointer(ev),
        t=x.invert(Math.max(0,Math.min(iw,px))), o=best(t);
        cross.style('display',null).attr('x1',x(t)).attr('x2',x(t));
        tip.show(m.left+x(t),m.top+py,`${si(+t.toPrecision(2))} training tokens`,[
          {color:dCol,value:fmtH(Math.round(o.H)),label:'households',hot:true},
          {color:kCol,value:`${Math.round(o.h)} baskets`,label:'training baskets'},
          {color:'transparent',value:o.L.toFixed(3),label:'predicted loss'}]);})
      .on('pointerleave',()=>{cross.style('display','none');tip.hide();});
  }
  let raf=0; new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
  legend(document.getElementById('legend-hsplit'),
    [{id:'h',label:'history',color:css('--k3')},{id:'d',label:'households',color:css('--d2')}]);
};

/* --- 15: transformers and choice models --- */
FIG.pr = D => { const C=ctx(D);
  const chart=document.getElementById('chart-pr'), tip=tooltip(chart), PR=D.priors;
  const H=C.sizes.map(sz=>sz.households);
  const bestOf=grid=>C.sizes.map((_,j)=>Math.min(...Object.values(grid).map(v=>v[j])));
  const plainGrid=Object.fromEntries(C.models.map(m=>[m.id,D.grid[m.id].ce]));
  const series=[
    {id:'l',label:'LDA-X',color:css('--k1'),ys:PR['lda-x'].alone_ce,alone:true},
    {id:'m',label:'MDM',color:css('--d1'),ys:PR.mdm.alone_ce,alone:true},
    {id:'tl',label:'Transformer + LDA-X',color:css('--k3'),ys:bestOf(PR['lda-x'].ce)},
    {id:'t',label:'Transformer',color:css('--ink'),ys:bestOf(plainGrid)},
    {id:'tm',label:'Transformer + MDM',color:css('--d2'),ys:bestOf(PR.mdm.ce)}];
  let hot=null;
  function draw(){
    const W=chart.clientWidth, narrow=W<560, HT=Math.max(320,Math.min(400,W*0.56));
    const m={top:30,right:narrow?108:140,bottom:44,left:40}, iw=W-m.left-m.right, ih=HT-m.top-m.bottom;
    d3.select(chart).select('svg').remove();
    const svg=d3.select(chart).insert('svg','.tip').attr('viewBox',`0 0 ${W} ${HT}`).attr('height',HT)
      .attr('role','img').attr('aria-label','Test loss against training households for the transformer, the transformer started from each choice model, and each choice model alone');
    const g=svg.append('g').attr('transform',`translate(${m.left},${m.top})`);
    const x=d3.scaleLog().domain([H[0],H[H.length-1]]).range([0,iw]),
          y=d3.scaleLinear().domain([4.8,5.4]).range([ih,0]);
    g.append('g').attr('class','gridline y').call(d3.axisLeft(y).ticks(6).tickSize(-iw).tickFormat(''));
    g.append('g').attr('class','axis x').attr('transform',`translate(0,${ih})`)
      .call(d3.axisBottom(x).tickValues([1e3,3e3,1e4,3e4]).tickFormat(v=>fmtH(v)).tickSizeOuter(0).tickSize(4).tickPadding(8));
    g.append('g').attr('class','axis y').call(d3.axisLeft(y).ticks(6).tickFormat(d3.format('.2f')).tickSize(0).tickPadding(8));
    g.append('text').attr('class','axis-label').attr('x',iw/2).attr('y',ih+40).attr('text-anchor','middle').text('Training households');
    g.append('text').attr('class','axis-label').attr('x',-m.left).attr('y',-16).text('Test loss');
    const line=d3.line().x((v,j)=>x(H[j])).y(v=>y(v)).curve(d3.curveMonotoneX);
    const groups=series.map(sr=>{
      const sg=g.append('g').attr('data-id',sr.id);
      sg.append('path').attr('d',line(sr.ys)).attr('fill','none').attr('stroke',sr.color)
        .attr('stroke-width',sr.alone?1.5:2).attr('stroke-dasharray',sr.alone?'2 4':null).attr('stroke-linecap','round');
      if(!sr.alone) sg.selectAll('circle').data(sr.ys).join('circle')
        .attr('cx',(v,j)=>x(H[j])).attr('cy',v=>y(v)).attr('r',3).attr('fill',sr.color)
        .attr('stroke',css('--bg')).attr('stroke-width',1.5);
      return sg;});
    const labs=series.map(sr=>({sr,y:y(sr.ys[sr.ys.length-1])})).sort((a,b)=>a.y-b.y);
    for(let k=1;k<labs.length;k++) if(labs[k].y-labs[k-1].y<16) labs[k].y=labs[k-1].y+16;
    labs.forEach(l=>groups[series.indexOf(l.sr)].append('text').attr('class','end-label')
      .attr('x',iw+10).attr('y',l.y+4)
      .style('fill',l.sr.alone?css('--muted'):css('--ink'))
      .text(narrow?l.sr.label.replace('Transformer','Transf.'):l.sr.label));
    const paint=()=>groups.forEach((sg,i)=>sg.attr('opacity',!hot||series[i].id===hot?1:0.2));
    const cross=g.append('line').attr('class','crosshair').attr('y1',0).attr('y2',ih).style('display','none');
    g.append('rect').attr('width',iw).attr('height',ih).attr('fill','transparent')
      .on('pointermove',ev=>{ const [px,py]=d3.pointer(ev); let j=0;
        H.forEach((h,q)=>{ if(Math.abs(x(h)-px)<Math.abs(x(H[j])-px)) j=q; });
        let near=series[0]; series.forEach(sr=>{ if(Math.abs(y(sr.ys[j])-py)<Math.abs(y(near.ys[j])-py)) near=sr; });
        hot=near.id; paint();
        cross.style('display',null).attr('x1',x(H[j])).attr('x2',x(H[j]));
        tip.show(m.left+x(H[j]),m.top+py,C.hTip(H[j]),series.slice().sort((a,b)=>a.ys[j]-b.ys[j])
          .map(sr=>({color:sr.color,value:f3(sr.ys[j]),label:sr.label,hot:sr===near})));})
      .on('pointerleave',()=>{hot=null;paint();cross.style('display','none');tip.hide();});
  }
  let raf=0; new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
};

/* --- 16: change in test loss from adding a choice model --- */
FIG.prg = D => { const C=ctx(D);
  const chart=document.getElementById('chart-prg'), tip=tooltip(chart), PR=D.priors;
  const kinds=[['mdm','MDM'],['lda-x','LDA-X']], H=C.sizes.map(sz=>sz.households);
  const delta=(k,mm,j)=>PR[k].ce[mm.id][j]-D.grid[mm.id].ce[j];
  let hot=null, redraw=()=>{};
  function draw(){
    const W=chart.clientWidth, gap=W<560?16:36;
    const pw=(W-gap)/2, ph=300;
    const m={top:30,right:12,bottom:44,left:W<560?34:44}, iw=pw-m.left-m.right, ih=ph-m.top-m.bottom;
    const HT=ph, thin=pw<240;
    d3.select(chart).select('svg').remove();
    const svg=d3.select(chart).insert('svg','.tip').attr('viewBox',`0 0 ${W} ${HT}`).attr('height',HT)
      .attr('role','img').attr('aria-label','Change in test loss from adding MDM or LDA-X against training households, for each model size');
    const x=d3.scaleLog().domain([H[0],H[H.length-1]]).range([0,iw]),
          y=d3.scaleLinear().domain([-0.5,0.1]).range([ih,0]);
    const fmt=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(2), series=[];
    const defs=svg.append('defs');
    kinds.forEach(([k,name],q)=>{
      const ox=q*(pw+gap), oy=0;
      const g=svg.append('g').attr('transform',`translate(${ox+m.left},${oy+m.top})`);
      g.append('text').attr('class','axis-label').attr('x',-m.left).attr('y',-16).text(`Change in test loss with ${name}`);
      g.append('g').attr('class','gridline y').call(d3.axisLeft(y).tickValues([-0.4,-0.3,-0.2,-0.1,0,0.1]).tickSize(-iw).tickFormat(''));
      g.append('g').attr('class','axis x').attr('transform',`translate(0,${ih})`)
        .call(d3.axisBottom(x).tickValues(thin?[1e3,1e4]:[1e3,3e3,1e4,3e4]).tickFormat(v=>fmtH(v)).tickSizeOuter(0).tickSize(4).tickPadding(8));
      g.append('g').attr('class','axis y').call(d3.axisLeft(y).tickValues([-0.4,-0.3,-0.2,-0.1,0,0.1]).tickFormat(fmt).tickSize(0).tickPadding(8));
      g.append('text').attr('class','axis-label').attr('x',iw/2).attr('y',ih+40).attr('text-anchor','middle').text('Training households');
      g.append('line').attr('x1',0).attr('x2',iw).attr('y1',y(0)).attr('y2',y(0)).attr('class','ref');
      g.append('text').attr('class','zone-label').attr('x',6).attr('y',y(0)-7).style('fill',css('--best')).text('Hurts');
      g.append('text').attr('class','zone-label').attr('x',6).attr('y',y(0)+16).style('fill',css('--n4')).text('Helps');
      const cid=`prg-${q}`;
      defs.append('clipPath').attr('id',`${cid}-up`).append('rect').attr('x',-10).attr('y',-10).attr('width',iw+20).attr('height',y(0)+10);
      defs.append('clipPath').attr('id',`${cid}-dn`).append('rect').attr('x',-10).attr('y',y(0)).attr('width',iw+20).attr('height',ih-y(0)+10);
      C.models.forEach((mm,i)=>{
        const col=C.mColor(i), bad=css('--best'), pts=H.map((h,j)=>[h,delta(k,mm,j)]);
        const sg=g.append('g').attr('data-id',mm.id);
        const dPath=d3.line().x(p=>x(p[0])).y(p=>y(p[1]))(pts);
        sg.append('path').attr('d',dPath).attr('fill','none').attr('stroke',col).attr('stroke-width',1.75).attr('clip-path',`url(#${cid}-dn)`);
        sg.append('path').attr('d',dPath).attr('fill','none').attr('stroke',bad).attr('stroke-width',2.25).attr('clip-path',`url(#${cid}-up)`);
        sg.selectAll('circle').data(pts).join('circle').attr('cx',p=>x(p[0])).attr('cy',p=>y(p[1]))
          .attr('r',p=>p[1]>0?3.5:3).attr('fill',p=>p[1]>0?bad:col)
          .attr('stroke',css('--bg')).attr('stroke-width',1.5);
        series.push(sg);});
      const cross=g.append('line').attr('class','crosshair').attr('y1',0).attr('y2',ih).style('display','none');
      g.append('rect').attr('width',iw).attr('height',ih).attr('fill','transparent')
        .on('pointermove',ev=>{ const [px,py]=d3.pointer(ev); let j=0;
          H.forEach((h,q2)=>{ if(Math.abs(x(h)-px)<Math.abs(x(H[j])-px)) j=q2; });
          cross.style('display',null).attr('x1',x(H[j])).attr('x2',x(H[j]));
          const rows=C.models.map((mm,i)=>({v:delta(k,mm,j),mm,i})).sort((p,q2)=>q2.v-p.v)
            .map(r=>({color:C.mColor(r.i),value:fmt(r.v),label:C.mName(r.mm),hot:r.mm.id===hot}));
          tip.show(ox+m.left+x(H[j]),oy+m.top+py,`${fmtH(H[j])} households · with ${name}`,rows);})
        .on('pointerleave',()=>{cross.style('display','none');tip.hide();});
    });
    redraw=()=>series.forEach(sg=>sg.attr('opacity',!hot||sg.attr('data-id')===hot?1:0.18));
    redraw();
  }
  let raf=0; new ResizeObserver(()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}).observe(chart);
  legend(document.getElementById('legend-prg'),
    C.models.map((mm,i)=>({id:mm.id,label:C.mName(mm),color:C.mColor(i)})),
    {title:'Model size',onHover:id=>{hot=id;redraw();}});
};

/* --- plan a training run --- */
FIG.planner = D => {
  const PF=8.64e19, tau=D.compute.tau, tph=D.compute.trips_per_household, main=D.compute.law;
  const loss=(l,N,Dd)=>l.E+l.A*Math.pow(N,-l.alpha)+l.B*Math.pow(Dd,-l.beta);
  const opt=(l,Cc)=>{ const K=Cc*PF/(6*tau), a=l.beta/(l.alpha+l.beta),
    G=Math.pow(l.alpha*l.A/(l.beta*l.B),1/(l.alpha+l.beta)), N=G*Math.pow(K,a);
    return {N,D:K/N,K}; };
  const computeFor=(l,H)=>{ const a=l.beta/(l.alpha+l.beta),
    G=Math.pow(l.alpha*l.A/(l.beta*l.B),1/(l.alpha+l.beta));
    return Math.pow(H*tph*G,1/(1-a))*6*tau/PF; };
  const parse=t=>{ const m=String(t).trim().replace(/,/g,'').match(/^([0-9]*\.?[0-9]+(?:e[-+]?\d+)?)\s*([kmb]?)$/i);
    return m?+m[1]*({'':1,k:1e3,m:1e6,b:1e9})[m[2].toLowerCase()]:NaN; };
  const big=v=>d3.format('.2~s')(v).replace('G','B').replace('k','K');
  const cIn=document.getElementById('pl-c'), cR=document.getElementById('pl-cr'), hIn=document.getElementById('pl-h');
  const out=id=>document.getElementById(id);
  const cFmt=v=>v>=0.01&&v<1e4?String(+v.toPrecision(2)):v.toExponential(1).replace('e+','e');
  function update(){
    const Cc=parse(cIn.value), Hu=parse(hIn.value), msg=out('pl-msg');
    if(!(Cc>0)){ ['pl-n','pl-d','pl-l'].forEach(id=>out(id).textContent='–');
      msg.textContent='Enter compute in PF-days, for example 0.5 or 1e-2.'; return; }
    const o=opt(main,Cc), H=o.D/tph;
    if(Hu>0&&Hu<H){
      const Dd=Hu*tph, Nsat=Math.pow(main.A/0.01,1/main.alpha), Nall=o.K/Dd,
            N=Math.min(Nall,Nsat), Cuse=6*N*Dd*tau/PF;
      out('pl-n').textContent=big(N); out('pl-d').textContent=big(Hu);
      out('pl-l').textContent=loss(main,N,Dd).toFixed(2);
      msg.innerHTML='<b>Data is the bottleneck.</b> '+(N<Nall
        ? `Beyond about ${big(Nsat)} parameters a larger model gains less than 0.01, so ${cFmt(Cuse)} PF-days are enough for ${big(Hu)} households.`
        : `The whole budget goes into the largest model it can train on ${big(Hu)} households.`)
        + ` With ${big(H)} households, ${cFmt(Cc)} PF-days would reach ${loss(main,o.N,o.D).toFixed(2)}.`;
    } else {
      out('pl-n').textContent=big(o.N); out('pl-d').textContent=big(H);
      out('pl-l').textContent=loss(main,o.N,o.D).toFixed(2);
      msg.innerHTML=Hu>0
        ? `You have more households than this budget can use; ${cFmt(computeFor(main,Hu))} PF-days would put all ${big(Hu)} to work.`
        : '';
    }
  }
  cIn.addEventListener('input',()=>{const Cc=parse(cIn.value); if(Cc>0) cR.value=Math.log10(Cc); update();});
  cR.addEventListener('input',()=>{cIn.value=cFmt(Math.pow(10,+cR.value)); update();});
  hIn.addEventListener('input',update);
  update();
};
})();
