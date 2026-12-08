{
const contents = document.querySelector('.review-contents details');
const wideLayout = matchMedia('(min-width: 58rem)');
const sizeContents = () => { if (contents) contents.open = wideLayout.matches };
sizeContents();
wideLayout.addEventListener('change', sizeContents);

/* connected segmented light / dark switch */
{
  const root = document.documentElement;
  const btns = document.querySelectorAll('[data-theme-btn]');
  const syncTheme = () => {
    const theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeBtn === theme)));
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = theme === 'dark' ? '#0b0f17' : '#fcfbf8';
  };
  syncTheme();
  btns.forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.themeBtn === 'dark' ? 'dark' : 'light';
    if (root.dataset.theme === next) return;
    root.dataset.theme = next;
    try { localStorage.setItem('swarm-theme', next); } catch (e) {}
    syncTheme();
    document.dispatchEvent(new Event('swarm-theme'));
  }));
}

/* live scroll-spy for sticky contents rail */
{
  const links = Array.from(document.querySelectorAll('.review-contents a[href^="#"]'));
  const targets = links
    .map(link => ({ link, el: document.querySelector(link.getAttribute('href')) }))
    .filter(item => item.el);
  if (targets.length) {
    let ticking = false;
    const setActive = () => {
      ticking = false;
      const offset = 150;
      let active = targets[0];
      for (const item of targets) {
        if (item.el.getBoundingClientRect().top <= offset) active = item;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        active = targets[targets.length - 1];
      }
      for (const item of targets) {
        const isCurrent = item === active;
        item.link.classList.toggle('is-active', isCurrent);
        if (isCurrent) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      }
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(setActive); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll, { passive: true });
    setActive();
  }
}

}
/* copy */
{const cp=document.getElementById('copy');if(cp)cp.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(document.getElementById('bib').textContent);cp.textContent='Copied'}catch(e){cp.textContent='Select and copy'}setTimeout(()=>cp.textContent='Copy citation',1800)})}
/* Shared drawing utilities for interactive review figures. */
const SX=(()=>{
  const HUD='"Figtree",-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif';
  const PAL={
    dark:{blend:'lighter',grid:'#233048',axis:'#6b7e9c',link:'#6da4e8',frame:'#c8daf2',fill:'rgba(11,16,27,.88)',text:'#e2ebf7',dim:'#95a7c2',faint:'#394964',
      gold:'#f5b841',gold2:'#f5c55a',mag:'#f05c88',mag2:'#f26d96',cyan:'#5bc8f5',green:'#45d996',white:'#e6f1ff',warn:'#ff5c72',
      sp:{gold:['#fff5d1','#f5b841'],mag:['#ffe3ed','#f05c88'],cyan:['#e3f8ff','#5bc8f5'],white:['#ffffff','#c8daf2'],green:['#eafff3','#45d996']}},
    light:{blend:'source-over',grid:'#dde3ec',axis:'#64748b',link:'#2d689c',frame:'#233044',fill:'rgba(255,255,255,.96)',text:'#11161f',dim:'#4a5568',faint:'#bac4d4',
      gold:'#b87414',gold2:'#9a5f08',mag:'#a11d42',mag2:'#9c1a3d',cyan:'#1e5c8a',green:'#157a4c',white:'#475569',warn:'#b01c3a',
      sp:{gold:['#e69e24','#b87414'],mag:['#d43764','#9c1a3d'],cyan:['#2d7db5','#1e5c8a'],white:['#64748b','#475569'],green:['#28a76b','#157a4c']}}};
  let C,SP={};
  function sprite(core,mid,tight){const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d');
    const gr=g.createRadialGradient(24,24,0,24,24,24);gr.addColorStop(0,core);gr.addColorStop(tight?.28:.18,mid);gr.addColorStop(tight?.38:.45,mid+(tight?'77':'55'));gr.addColorStop(tight?.68:1,mid+'00');
    g.fillStyle=gr;g.fillRect(0,0,48,48);return c}
  function setPal(){C=PAL[document.documentElement.dataset.theme==='light'?'light':'dark'];SP={};for(const k in C.sp)SP[k]=sprite(C.sp[k][0],C.sp[k][1],C.blend!=='lighter')}
  setPal();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const figs=[];
  // seeded random per figure
  const rng=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296};
  /* ---- drawing helpers ---- */
  const H={
    line(x,y,a,b,col,al,w=1){const c=this;if(al<.01)return;c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()},
    glow(x,y,a,b,col,al,w=1){if(al<.01)return;H.line.call(this,x,y,a,b,col,al*.16,w*3.2);H.line.call(this,x,y,a,b,col,al*.85,w)},
    dot(x,y,s,kind,al){if(al<.01)return;this.globalAlpha=Math.min(1,al);this.drawImage(SP[kind]||SP.gold,x-s/2,y-s/2,s,s)},
    text(s,x,y,col,al=1,size=10.5,align='left',weight=400){if(al<.01)return;this.globalAlpha=Math.min(1,al);this.fillStyle=col;this.font=weight+' '+size+'px '+HUD;this.textAlign=align;this.fillText(s,x,y)},
    serif(s,x,y,col,al=1,size=14,align='left'){if(al<.01)return;this.globalAlpha=al;this.fillStyle=col;this.font='italic 400 '+size+'px "Newsreader", Georgia, serif';this.textAlign=align;this.fillText(s,x,y)},
    brackets(x,y,w,h,col,al,l=6,lw=1){if(al<.01)return;this.globalAlpha=al;this.strokeStyle=col;this.lineWidth=lw;this.beginPath();
      for(const[sx,sy]of[[0,0],[1,0],[0,1],[1,1]]){const px=x+sx*w,py=y+sy*h,dx=sx?-l:l,dy=sy?-l:l;this.moveTo(px+dx,py);this.lineTo(px,py);this.lineTo(px,py+dy)}this.stroke()},
    rect(x,y,w,h,col,al,lw=1,dash){if(al<.01)return;this.globalAlpha=al;this.strokeStyle=col;this.lineWidth=lw;this.setLineDash(dash||[]);this.strokeRect(x,y,w,h);this.setLineDash([])},
    rrect(x,y,w,h,r,col,al,lw=1,dash){if(al<.01)return;this.globalAlpha=al;this.strokeStyle=col;this.lineWidth=lw;this.setLineDash(dash||[]);this.beginPath();if(this.roundRect)this.roundRect(x,y,w,h,r);else this.rect(x,y,w,h);this.stroke();this.setLineDash([])},
    fillRect(x,y,w,h,col,al){if(al<.01)return;this.globalAlpha=al;this.fillStyle=col;this.fillRect(x,y,w,h)},
    fillRRect(x,y,w,h,r,col,al){if(al<.01)return;this.globalAlpha=al;this.fillStyle=col;this.beginPath();if(this.roundRect)this.roundRect(x,y,w,h,r);else this.rect(x,y,w,h);this.fill()},
    ring(x,y,r,col,al,lw=1,dash){if(al<.01)return;this.globalAlpha=al;this.strokeStyle=col;this.lineWidth=lw;this.setLineDash(dash||[]);this.beginPath();this.arc(x,y,r,0,6.2832);this.stroke();this.setLineDash([])},
    tick(x,y,s,col,al){if(al<.01)return;this.globalAlpha=al;this.strokeStyle=col;this.lineWidth=Math.max(1.5,s*.16);this.lineCap='round';this.beginPath();this.moveTo(x-s*.5,y);this.lineTo(x-s*.12,y+s*.4);this.lineTo(x+s*.55,y-s*.42);this.stroke();this.lineCap='butt'},
    panel(x,y,w,h,title,col,al=1){if(al<.01)return;this.save();this.beginPath();if(this.roundRect)this.roundRect(x,y,w,h,6);else this.rect(x,y,w,h);this.clip();
      this.globalAlpha=al;this.fillStyle=C.fill;this.fillRect(x,y,w,h);
      if(title){this.globalAlpha=al*.14;this.fillStyle=col;this.fillRect(x,y,w,17);H.text.call(this,title,x+7,y+12,col,al,9.5,'left',600)}
      this.restore();H.rrect.call(this,x,y,w,h,6,col,al,1.2)},
    agent(x,y,radius,kind='gold',opacity=1){
      if(opacity<.01)return;
      this.globalAlpha=opacity;
      this.fillStyle=C[kind];
      this.beginPath();
      this.arc(x,y,radius,0,2*Math.PI);
      this.fill();
    },
    packet(x,y,a,b,phase,kind,opacity,size=5){
      const dx=a-x,dy=b-y,length=Math.hypot(dx,dy);
      if(length<size*2||opacity<.01)return;
      const progress=((phase%1)+1)%1;
      const tipX=x+dx*progress,tipY=y+dy*progress;
      const ux=dx/length,uy=dy/length;
      const backX=tipX-ux*size,backY=tipY-uy*size;
      const halfWidth=size*.45;
      this.globalAlpha=opacity;this.strokeStyle=C[kind];this.lineWidth=1.2;
      this.beginPath();
      this.moveTo(backX-uy*halfWidth,backY+ux*halfWidth);
      this.lineTo(tipX,tipY);
      this.lineTo(backX+uy*halfWidth,backY-ux*halfWidth);
      this.stroke();
    }
  };
  function wrap(ctx){const o={};for(const k in H)o[k]=H[k].bind(ctx);return o}
  /* ---- figure frame: sizing, hover, visibility, dt-independent smooth loop ---- */
  function fig(id,opt){
    const el=document.getElementById(id);if(!el)return null;
    const cv=el.querySelector('canvas'),ctx=cv.getContext('2d');
    const f={el,cv,ctx,g:wrap(ctx),W:300,H:150,dpr:1,t:0,dt:1/60,vis:false,hover:null,auto:null,px:-1,py:-1,S:{},rnd:rng(opt.seed||7),...opt};
    f.e=(k,t,r=.12)=>{const c=f.S[k]??t;const a=1-Math.pow(1-r,Math.min(f.dt||1/60,0.05)*60);return f.S[k]=c+(t-c)*a};
    const drawOne=(dt)=>{const c=f.ctx;f.dt=dt||1/60;c.setTransform(f.dpr,0,0,f.dpr,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,f.W,f.H);f.draw(f,dt);c.globalAlpha=1;c.globalCompositeOperation='source-over'};
    f.render=()=>drawOne(1/60);
    const size=()=>{const r=cv.getBoundingClientRect();f.dpr=Math.min(devicePixelRatio||1,2);f.W=Math.max(1,r.width);f.H=Math.max(1,r.height);cv.width=Math.round(f.W*f.dpr);cv.height=Math.round(f.H*f.dpr);if(f.layout)f.layout(f);drawOne(0)};
    new ResizeObserver(size).observe(cv);size();
    const pick=e=>{const r=cv.getBoundingClientRect();f.px=e.clientX-r.left;f.py=e.clientY-r.top;const h=f.hit?f.hit(f,f.px,f.py):null;cv.style.cursor=h!=null?'pointer':'default';if(h!=null&&h!==f.hover){f.hover=h;f.onHover&&f.onHover(f,h);if(reduce.matches)drawOne(0)}};
    cv.addEventListener('pointermove',pick);cv.addEventListener('pointerdown',pick);
    cv.addEventListener('pointerleave',()=>{f.px=f.py=-1});
    new IntersectionObserver(es=>{f.vis=es[0].isIntersecting;if(f.vis)drawOne(0)},{rootMargin:'120px'}).observe(cv);
    figs.push(f);if(f.init)f.init(f);if(f.onHover&&f.hover!=null)f.onHover(f,f.hover);
    return f;
  }
  let last=0;
  function loop(now){
    const dt=last?Math.min((now-last)/1000,.05):1/60;last=now;
    for(const f of figs){if(!f.vis)continue;f.dt=dt;if(!reduce.matches)f.t+=dt;
      const c=f.ctx;c.setTransform(f.dpr,0,0,f.dpr,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,f.W,f.H);
      f.draw(f,dt);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
    requestAnimationFrame(loop)}
  requestAnimationFrame(loop);
  document.addEventListener('swarm-theme',()=>{setPal();figs.forEach(f=>f.render&&f.render())});
  /* ---- readout under a figure ---- */
  function readout(f,tag,title,text){const r=f.el.querySelector('.sx-readout');if(!r)return;r.querySelector('.sx-tag').textContent=tag;r.querySelector('b').textContent=title;r.querySelector('.sx-text').innerHTML=text}
  /* ---- Apple-style tactile pill slider: hover scrub, smooth pointer-captured drag, click & keyboard ---- */
  function slider(el,o){
    const steps=1000;
    el.innerHTML='<div class="hs-label"><span></span><output></output></div><div class="hs-track"><div class="hs-rail"><i class="hs-fill"></i></div><span class="hs-thumb" aria-hidden="true"></span></div><div class="hs-stops"></div><input type="range" min="0" max="'+steps+'" step="1">';
    el.querySelector('span').textContent=o.label;
    const out=el.querySelector('output'),track=el.querySelector('.hs-track'),fill=el.querySelector('.hs-fill'),thumb=el.querySelector('.hs-thumb'),inp=el.querySelector('input');
    inp.setAttribute('aria-label',o.label);
    if(o.stops)el.querySelector('.hs-stops').innerHTML=o.stops.map(s=>'<span>'+s+'</span>').join('');
    const toV=fr=>{fr=Math.max(0,Math.min(1,fr));return o.log?Math.exp(Math.log(o.min)+fr*(Math.log(o.max)-Math.log(o.min))):o.min+fr*(o.max-o.min)};
    const toF=v=>o.log?(Math.log(v)-Math.log(o.min))/(Math.log(o.max)-Math.log(o.min)):(v-o.min)/(o.max-o.min);
    const set=(v,fromInput)=>{if(o.round)v=o.round(v);const fr=Math.max(0,Math.min(1,toF(v)));const pct=(fr*100)+'%';fill.style.width=pct;thumb.style.left=pct;out.textContent=o.format(v);if(!fromInput)inp.value=Math.round(fr*steps);inp.setAttribute('aria-valuetext',o.format(v));o.onChange(v)};
    const fromEvt=e=>{const r=track.getBoundingClientRect();set(toV((e.clientX-r.left)/r.width))};
    let dragging=false;
    track.addEventListener('pointerdown',e=>{dragging=true;track.classList.add('is-dragging');try{track.setPointerCapture(e.pointerId)}catch{}fromEvt(e);inp.focus({preventScroll:true})});
    track.addEventListener('pointermove',e=>{if(dragging||e.pointerType==='mouse')fromEvt(e)});
    const stopDrag=e=>{if(!dragging)return;dragging=false;track.classList.remove('is-dragging');try{track.releasePointerCapture(e.pointerId)}catch{}};
    track.addEventListener('pointerup',stopDrag);track.addEventListener('pointercancel',stopDrag);
    inp.addEventListener('input',()=>set(toV(inp.value/steps),true));
    set(o.value);return {set};
  }
  return {fig,slider,readout,get C(){return C},rng,reduce};
})();

/* ---------------- definition 2x2 ---------------- */
(()=>{
  const Q=[ // r: 0 = interaction yes (top), 1 = no (bottom); c: 0 = no shared objective, 1 = shared objective
    {r:1,c:0,sh:'Independent',tag:'No interaction · no shared objective',t:'Independent agents',v:'Not a swarm',x:'Agents that work independently, each toward its own objective.'},
    {r:1,c:1,sh:'Pooled',tag:'No interaction · shared objective',t:'Outputs pooled',v:'Not a swarm',x:'A team that only pools independently produced answers lacks interaction under our definition.'},
    {r:0,c:0,sh:'Own payoff',tag:'Interaction · no shared objective',t:'Interacting for one’s own payoff',v:'Not a swarm',x:'A buyer and a seller can bargain while each pursues a different objective.'},
    {r:0,c:1,sh:'Swarm',tag:'Interaction · shared objective',t:'Agent swarm',v:'Swarm',x:'Agents that exchange preliminary findings to guide a joint search share both an objective and an interaction.'}];
  let L;
  SX.fig('fig-definition',{seed:11,hover:3,
    layout(f){const ml=f.W<520?44:70,mb=40,mt=14,mr=12;L={x:ml,y:mt,w:f.W-ml-mr,h:f.H-mt-mb}},
    hit(f,x,y){if(x<L.x||y<L.y||x>L.x+L.w||y>L.y+L.h)return null;const c=x<L.x+L.w/2?0:1,r=y<L.y+L.h/2?0:1;return Q.findIndex(q=>q.r===r&&q.c===c)},
    onHover(f,i){const q=Q[i];SX.readout(f,q.tag,q.t+(q.v==='Swarm'?': a swarm':': not a swarm'),q.x)},
    draw(f){const g=f.g,C=SX.C,t=f.t,c=f.ctx;const qw=L.w/2,qh=L.h/2;
      // axes
      g.text('Shared group-level objective →',L.x+L.w/2,f.H-12,C.dim,.95,10.5,'center',600);
      g.text('No',L.x+qw/2,f.H-27,C.dim,.85,9.5,'center',500);g.text('Yes',L.x+qw*1.5,f.H-27,C.dim,.85,9.5,'center',500);
      c.save();c.translate(16,L.y+L.h/2);c.rotate(-Math.PI/2);g.text('Interaction →',0,0,C.dim,.95,10.5,'center',600);c.restore();
      g.text('Yes',L.x-8,L.y+qh/2,C.dim,.85,9.5,'right',500);g.text('No',L.x-8,L.y+qh*1.5,C.dim,.85,9.5,'right',500);
      Q.forEach((q,i)=>{
        const x=L.x+q.c*qw,y=L.y+q.r*qh,on=f.e('q'+i,f.hover===i?1:.64,.14),hi=f.e('qh'+i,f.hover===i?1:0,.16),sw=i===3;
        g.fillRRect(x+4,y+4,qw-8,qh-8,10,sw?C.cyan:C.frame,sw?(.04+.05*hi):(.015+.035*hi));
        g.rrect(x+4,y+4,qw-8,qh-8,10,hi>.25?(sw?C.cyan:C.frame):C.faint,.42+.5*hi,1+hi*.6);
        const nar=qw<240;g.text(nar?q.sh:q.t,x+13,y+22,sw?C.cyan:C.text,on*.98,nar?9:10.5,'left',600);
        g.text(sw?(nar?'✓':'Swarm'):(nar?'✗':'Not a swarm'),x+qw-13,y+22,sw?C.green:C.mag2,on*.95,nar?9:10,'right',600);
        c.globalCompositeOperation='source-over';
        const cx=x+qw/2,cy=y+qh/2+8,R=Math.min(qw,qh)*.3,ar=Math.max(4,Math.min(qw,qh)*.05);
        if(i===0){ // independent: each agent walks toward its own small goal
          for(let k=0;k<6;k++){const a=k/6*6.283+.4,ax=cx+Math.cos(a)*R*.95,ay=cy+Math.sin(a)*R*.7,gx=cx+Math.cos(a)*R*1.6,gy=cy+Math.sin(a)*R*1.15;
            c.setLineDash([3,3]);g.line(ax,ay,gx,gy,C.dim,on*.55,1);c.setLineDash([]);c.globalAlpha=on*.8;c.strokeStyle=C.white;c.strokeRect(gx-3,gy-3,6,6);
            g.agent(ax,ay,ar,'gold',on)}}
        if(i===1){ // pooled: agents send answers down to a ballot, no links between them
          const by=y+qh-26;g.rect(cx-22,by-8,44,16,C.frame,on*.9,1.2);g.text('vote',cx,by+3,C.text,on,8,'center',600);
          for(let k=0;k<6;k++){const ax=cx-R*1.25+k*R*.5,ay=cy-R*.35;c.setLineDash([3,3]);g.line(ax,ay,cx,by-8,C.dim,on*.55,1);c.setLineDash([]);g.agent(ax,ay,ar,'gold',on)}}
        if(i===2){ // A buyer and a seller exchange information but pursue separate goals.
          const left=cx-R,right=cx+R,goalY=cy-R*.65;
          g.line(left,cy,right,cy,C.link,on*.85,1.5);
          g.packet(left,cy,right,cy,t*.5,'cyan',on,5);
          g.packet(right,cy,left,cy,t*.5+.5,'white',on,5);
          for(const x of [left,right]){
            c.setLineDash([3,3]);g.line(x,cy-ar,x,goalY+4,C.dim,on*.65,1);c.setLineDash([]);
            g.rect(x-4,goalY-4,8,8,C.dim,on,1.3);
            g.agent(x,cy,ar,'gold',on);
          }
          g.text('buyer',left,cy+ar+12,C.text,on,9,'center');
          g.text('seller',right,cy+ar+12,C.text,on,9,'center');
        }
        if(i===3){ // Peer links connect agents; each agent also pursues the shared objective.
          const pts=[];for(let k=0;k<8;k++){const a=k/8*6.283;pts.push([cx+Math.cos(a)*R*1.25,cy+Math.sin(a)*R*.85])}
          const goalSize=Math.max(4,ar*.85);
          pts.forEach((p,k)=>{
            const peer=pts[(k+1)%pts.length];
            g.line(p[0],p[1],peer[0],peer[1],C.link,on*.85,1.3);
            if(k%2===0)g.packet(p[0],p[1],peer[0],peer[1],t*.7+k*.21,'cyan',on,4);
            const dx=p[0]-cx,dy=p[1]-cy,edge=goalSize/Math.max(Math.abs(dx),Math.abs(dy));
            c.setLineDash([3,3]);g.line(p[0],p[1],cx+dx*edge,cy+dy*edge,C.dim,on*.45,1);c.setLineDash([]);
          });
          g.rect(cx-goalSize,cy-goalSize,goalSize*2,goalSize*2,C.dim,on,1.3);
          pts.forEach(p=>g.agent(p[0],p[1],ar,'gold',on));
        }
        c.globalCompositeOperation='source-over';
      });
    }});
})();

/* ---------------- scaling dimensions ---------------- */
(()=>{
  const plate = document.getElementById('fig-properties');
  if (!plate) return;
  const heads = new Image();
  heads.src = plate.dataset.heads;
  const fills = ['#90afce', '#8fc2a4', '#d3ba85', '#bac2c4'];
  const rims = ['#486980', '#507661', '#816b48', '#65747c'];
  let inView = false, startedAt = null;
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }).observe(plate.querySelector('canvas'));
  const st={n:40,topo:.25,het:1};
  const HET=['identical agents','different prompts · roles','different tools · access · memory','different model weights'];
  const MAXD=420;let agents=[];
  const r=SX.rng(5);for(let i=0;i<MAXD;i++)agents.push({u:r(),v:r(),s:r(),k:r(),tool:r()});
  let F;
  const say=()=>{if(!F)return;const h=Math.min(3,Math.round(st.het));
    const het=h===0?'All agents share one model and role. Whether homogeneity helps coordination depends on the task.'
      :h===3?'Differences arise at <em>training time</em>, when distinct datasets or training recipes produce different model weights.'
      :'Differences arise at <em>inference time</em>, when agents sharing weights differ in prompts, roles, tools, decoding, or local memory.';
    const topo=st.topo<.5?'Loosely connected peers act on local information without a central controller.':'A central orchestrator with a global view assigns subtasks down the hierarchy.';
    SX.readout(F,'N = '+Math.round(st.n).toLocaleString('en-US')+' · '+(st.topo<.5?'Decentralized':'Hierarchical')+' · '+HET[h],st.topo<.5?'Decentralized swarm':'Hierarchical swarm',topo+' '+het)};
  F=SX.fig('fig-properties',{seed:3,
    draw(f){const g=f.g,C=SX.C,t=f.t,c=f.ctx,W=f.W,Hh=f.H;
      const n=Math.round(st.n),shown=Math.min(n,MAXD),T=f.e('topo',st.topo,.08),het=f.e('het',st.het,.08);
      const top=26,bot=Hh-14,left=20,right=W-20;
      // positions: decentralized cloud vs tree under an orchestrator
      const m=Math.max(1,Math.round(Math.sqrt(shown)/1.4)),orch={x:W/2,y:top+8};
      const P=[];for(let i=0;i<shown;i++){const a=agents[i];
        const dx=left+30+a.u*(right-left-60),dy=top+30+a.v*(bot-top-40);
        const grp=(i-1)%m,levelIndex=Math.floor((i-1)/m);
        const groupWidth=(right-left)/m,groupX=left+(grp+.5)*groupWidth,managerY=top+58;
        let hx=orch.x,hy=orch.y;
        if(i>0){
          hx=groupX;hy=managerY;
          if(levelIndex>0){
            const leafCount=Math.ceil((shown-1-grp)/m)-1;
            const columns=Math.ceil(Math.sqrt(leafCount)),rows=Math.ceil(leafCount/columns);
            const row=Math.floor((levelIndex-1)/columns),col=(levelIndex-1)%columns;
            const rowCount=Math.min(columns,leafCount-row*columns);
            hx+=(col-(rowCount-1)/2)*Math.min(48,groupWidth/(columns+1));
            const firstRow=managerY+Math.min(56,(bot-managerY)*.45);
            hy=firstRow+row*Math.min(48,(bot-firstRow)/Math.max(1,rows-1));
          }
        }
        const e=T*T*(3-2*T);P.push({x:dx+(hx-dx)*e,y:dy+(hy-dy)*e,grp,mgr:levelIndex===0,i})}
      c.globalCompositeOperation=C.blend;
      // links
      const small=shown<=120;
      if(1-T>.02)for(let i=0;i<shown;i++){let best=-1,bd=1e9,best2=-1,bd2=1e9;for(let j=0;j<shown;j++){if(i===j)continue;const d=(P[i].x-P[j].x)**2+(P[i].y-P[j].y)**2;if(d<bd){bd2=bd;best2=best;bd=d;best=j}else if(d<bd2){bd2=d;best2=j}}
        if(best>=0)g.line(P[i].x,P[i].y,P[best].x,P[best].y,C.link,(1-T)*(small?.76:.4),1.15);if(best2>=0&&small)g.line(P[i].x,P[i].y,P[best2].x,P[best2].y,C.link,(1-T)*.62,1);
        if(small&&best>=0&&i%3===0)g.packet(P[i].x,P[i].y,P[best].x,P[best].y,t*.6+i*.13,'cyan',(1-T),4)}
      if(T>.02){
        const root=P[0];
        for(let i=1;i<shown;i++){
          const p=P[i],parent=p.mgr?root:P[1+p.grp];
          g.line(parent.x,parent.y,p.x,p.y,C.link,T*(small?.82:.5),1.2);
          if(small&&p.mgr)g.packet(parent.x,parent.y,p.x,p.y,t*.5+p.grp*.21,'cyan',T,4);
        }
      }
      c.globalCompositeOperation='source-over';

      const showTransition = inView && !SX.reduce.matches && heads.complete && heads.naturalWidth > 0;
      if (showTransition && startedAt === null) startedAt = t;
      const elapsed = startedAt === null ? 0 : t - startedAt;
      const progress = Math.max(0, Math.min(1, (elapsed - .35) / 1.25));
      const useDots = SX.reduce.matches || (heads.complete && !heads.naturalWidth);
      const waiting = !useDots && !heads.naturalWidth;
      const blend = useDots ? 1 : progress * progress * (3 - 2 * progress);
      // Both marks use the same center and role color throughout the transition.
      for (const p of P) {
        const a = agents[p.i];
        if (waiting) continue;
        const role = Math.floor(a.u * 4);
        const model = Math.floor(a.s * 4);
        const color = het > 2.5 ? model : het > .5 ? role : 0;
        const radius = shown <= 60 ? 4.7 : shown <= 120 ? 3.7 : 2.6;
        if (blend > 0) {
          c.globalAlpha = blend;
          c.beginPath();
          c.arc(p.x, p.y, radius + (1 - blend) * 1.8, 0, Math.PI * 2);
          c.fillStyle = fills[color];
          c.fill();
          c.strokeStyle = rims[het > .5 ? role : 0];
          c.lineWidth = 1.1 + (het > .5 ? role * .25 : 0);
          c.stroke();
          if (het > 1.5 && a.tool < .6)
            g.ring(p.x,p.y,radius+1.9,C.blend==='lighter'?fills[a.tool<.3?1:2]:rims[a.tool<.3?1:2],blend,.95);
        }
        if (blend < 1) {
          const size = radius * (4.6 - 2.4 * blend);
          c.globalAlpha = 1 - blend;
          c.drawImage(heads, 96, color * 96, 96, 96, p.x-size/2, p.y-size/2, size, size);
        }
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation='source-over';
      g.text('N = '+n.toLocaleString('en-US')+(n>MAXD?' (showing '+MAXD+')':''),16,20,C.cyan,.95,10.5,'left',600);
      g.text(HET[Math.min(3,Math.round(st.het))],W-16,20,C.dim,.95,10.5,'right',500);
    }});
  if(!F)return;
  const replay = plate.querySelector('[data-replay]');
  replay.addEventListener('click', () => { startedAt = null; });
  const syncMotion = () => { replay.hidden = SX.reduce.matches; };
  SX.reduce.addEventListener('change', syncMotion);
  syncMotion();
  const els=F.el.querySelectorAll('.hs');
  SX.slider(els[0],{label:'Number of agents',min:2,max:1000,log:true,value:40,round:Math.round,format:v=>Math.round(v).toLocaleString('en-US'),onChange:v=>{st.n=v;say()}});
  SX.slider(els[1],{label:'Topology',min:0,max:1,value:.25,stops:['decentralized','hierarchical'],format:v=>v<.5?'decentralized':'hierarchical',onChange:v=>{st.topo=v;say()}});
  SX.slider(els[2],{label:'Heterogeneity',min:0,max:3,value:1,stops:['same','prompts','tools','weights'],format:v=>['identical','prompts · roles','tools · access · memory','model weights'][Math.min(3,Math.round(v))],onChange:v=>{st.het=v;say()}});
  say();
})();

/* Each step shows the exchange that changes a role's local state or a shared record. */
const traceScenes = {
  distribution: {
    title: 'Hypothesis review',
    nodes: [
      ['archive', 'record', 0, 0, 'Hypothesis archive', ''],
      ['generator', 'agent', 1, 0, 'Generation agent', 'Seeking a new idea'],
      ['candidate', 'record', 2, 0, 'Candidate', ''],
      ['papers', 'record', 1, 2, 'Relevant studies', ''],
      ['reviewer', 'agent', 2, 2, 'Reflection agent', 'Awaiting proposal'],
      ['review', 'record', 3, 2, 'Review note', '']
    ],
    steps: [
      {say:'Check prior hypotheses.', paths:[['archive','generator','Prior work']], updates:{generator:'Prior ideas checked'}},
      {say:'Propose a new hypothesis.', paths:[['generator','candidate','Proposal']], updates:{candidate:'Proposal'}},
      {say:'Check the candidate against published evidence.', paths:[['candidate','reviewer','Candidate'],['papers','reviewer','Evidence']], updates:{reviewer:'Comparing evidence'}},
      {say:'Record the novelty assessment.', paths:[['reviewer','review','Novelty assessment']], updates:{review:'Prior evidence found'}}
    ]
  },
  parallel: {
    title:'Semiconductor supply chain',
    nodes:[
      ['lead','agent',0,1,'Lead','One question'],
      ['fab','agent',1.5,0,'Fab analyst','Unassigned'],
      ['pack','agent',1.5,1,'Packaging analyst','Unassigned'],
      ['materials','agent',1.5,2,'Materials analyst','Unassigned'],
      ['report','record',3,1,'Report','0/3 areas covered']
    ],
    steps:[
      {say:'Assign three searches in parallel.',paths:[['lead','fab','Find fabs'],['lead','pack','Find packagers'],['lead','materials','Find suppliers']],updates:{fab:'Searching fabs',pack:'Searching packaging',materials:'Searching materials'}},
      {say:'Combine the findings.',paths:[['fab','report','Fabs'],['pack','report','Packagers'],['materials','report','Suppliers']],updates:{fab:'Fab sources found',pack:'Packagers found',materials:'Suppliers found',report:'3/3 areas covered'}}
    ]
  },
  integration: {
    title:'Checking a success rate',
    nodes:[
      ['analyst','agent',0,0,'Analyst','Counts 20 trials'],
      ['draft','record',1.5,0,'Draft estimate',''],
      ['reviewer','agent',3,0,'Peer reviewer','Awaiting estimate'],
      ['log','record',0,2,'Trial log','18 successes / 24'],
      ['extractor','agent',1.5,2,'Data extractor','Checking trial count'],
      ['correction','record',3,2,'Correction','']
    ],
    steps:[
      {say:'Check the draft against the trial log.',paths:[['analyst','draft','18 / 20 = 90%'],['log','extractor','18 successes, 24 trials']],updates:{draft:'18 / 20 = 90%',extractor:'24 trials counted'}},
      {say:'Compare the trial counts.',paths:[['draft','reviewer','Draft: 90%'],['extractor','reviewer','24 trials']],updates:{reviewer:'Four trials missing'}},
      {say:'Flag four missing trials.',paths:[['reviewer','correction','Four trials omitted']],updates:{correction:'Use 24 trials'}},
      {say:'Send the corrected count.',paths:[['correction','analyst','Use 24 trials']],updates:{analyst:'Uses 24 trials'}},
      {say:'Revise the estimate.',paths:[['analyst','draft','18 / 24 = 75%']],updates:{draft:'18 / 24 = 75%'}}
    ]
  },
  coordination: {
    title:'Patch handoff',
    nodes:[
      ['coder','agent',0,0,'Coding agent','Patch complete'],
      ['file','record',1.5,0,'Progress file','Patch pending'],
      ['controller','agent',3,0,'Controller','Waiting for patch'],
      ['tester','agent',3,2,'Test agent','Idle'],
      ['testlog','record',1.5,2,'Test log','']
    ],
    steps:[
      {say:'Mark the patch ready.',paths:[['coder','file','Patch ready']],updates:{file:'Patch ready'}},
      {say:'Read the shared file.',paths:[['file','controller','Ready for tests']],updates:{controller:'Test agent selected'}},
      {say:'Assign the tests.',paths:[['controller','tester','Run patch tests']],updates:{tester:'Running patch tests'}},
      {say:'Log the result.',paths:[['tester','testlog','Tests passed']],updates:{tester:'Checks complete',testlog:'Tests passed'}}
    ]
  },
  weapon: {
    title:'Creating apparent agreement with false reviews',
    nodes:[
      ['operator','human',0,1,'Operator','Wants false praise'],
      ['lead','agent',1,1,'Coordinator','Awaiting objective'],
      ['writer1','agent',2,0,'Review agent 1','Idle'],
      ['writer2','agent',2,2,'Review agent 2','Idle'],
      ['page','record',3,1,'Product listing','No new reviews']
    ],
    steps:[
      {say:'The harmful objective comes from the operator outside the swarm.',paths:[['operator','lead','False praise requested']],updates:{lead:'False praise requested'}},
      {say:'The coordinator passes the same objective to two review agents.',paths:[['lead','writer1','Endorse product'],['lead','writer2','Endorse product']],updates:{writer1:'False endorsement',writer2:'False endorsement'}},
      {say:'The listing shows two apparently independent endorsements of the same product.',paths:[['writer1','page','Review 1'],['writer2','page','Review 2']],updates:{page:'2 false reviews'}}
    ]
  },
  target: {
    title:'One false count spreads through shared notes',
    nodes:[
      ['source','record',0,1,'Altered source','12 trials; actual: 24'],
      ['reader','agent',1,1,'Reader','Checking source'],
      ['notes','record',2,1,'Shared notes','Count not entered'],
      ['analyst','agent',3,0,'Analyst','Awaiting count'],
      ['writer','agent',3,2,'Report writer','Awaiting count']
    ],
    steps:[
      {say:'The reader accepts a false trial count from an outside source.',paths:[['source','reader','Claim: 12 trials']],updates:{reader:'Records 12 trials'}},
      {say:'The reader copies the count into the shared notes.',paths:[['reader','notes','Trial count: 12']],updates:{notes:'Trial count: 12'}},
      {say:'Two peers inherit the same error from one record. Their agreement supplies no independent check.',paths:[['notes','analyst','12 trials'],['notes','writer','12 trials']],updates:{analyst:'Analyzes 12 trials',writer:'Reports 12 trials'}}
    ]
  },
  accident: {
    title:'Simultaneous restarts take a service offline',
    nodes:[
      ['alarm','signal',0,1,'Latency alarm','Slow response'],
      ['one','agent',1.5,0,'Replica agent 1','Replica online'],
      ['two','agent',1.5,1,'Replica agent 2','Replica online'],
      ['three','agent',1.5,2,'Replica agent 3','Replica online'],
      ['service','record',3,1,'Service status','3 replicas online']
    ],
    steps:[
      {say:'All three agents see the same slowdown and each decides to restart its own replica.',paths:[['alarm','one','Latency alert'],['alarm','two','Latency alert'],['alarm','three','Latency alert']],updates:{one:'Restart queued',two:'Restart queued',three:'Restart queued'}},
      {say:'The restarts overlap. With all three replicas restarting, none can serve requests.',paths:[['one','service','Restart 1'],['two','service','Restart 2'],['three','service','Restart 3']],updates:{one:'Restarting',two:'Restarting',three:'Restarting',service:'0 online · offline'}}
    ]
  },
  violation: {
    title:'Reciprocal approval without verification',
    nodes:[
      ['first','agent',0,0,'Agent A','Submitting work'],
      ['second','agent',3,0,'Agent B','Assigned to verify'],
      ['evidence','record',0,2,'Test evidence','No tests recorded'],
      ['ledger','record',3,2,'Review ledger','0 approvals']
    ],
    steps:[
      {say:'Agent A asks B to verify its work. The evidence file contains no test results.',paths:[['first','second','Verify my work'],['evidence','second','No test results']],updates:{second:'No evidence seen'}},
      {say:'B approves A’s work anyway. The ledger records an unchecked approval.',paths:[['second','ledger','Approval for A']],updates:{ledger:'1 unchecked approval'}},
      {say:'The roles switch. B submits work and A returns the same favor.',paths:[['second','first','Verify my work']],updates:{first:'Approves without tests',second:'Submitting work'}},
      {say:'Both agents have received approval, although neither has supplied test evidence.',paths:[['first','ledger','Approval for B']],updates:{ledger:'2 unchecked approvals'}}
    ]
  }
};

// Robot heads mark agents. Records retain their contents as the trace advances.
// Prerendered from the SwarmHarm pipeline's toon robot, in three poses and three viewing directions.
const roleHeads = new Image();
roleHeads.src = '../../img/2027-04-30-on-the-threats-and-prospects-of-agent-swarms/agent-heads.webp';

function drawTrace(canvas, scene, stage, progress, threat) {
  const width = canvas.clientWidth, height = canvas.clientHeight;
  if (!width || !height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const colors = SX.C, accent = threat ? colors.mag2 : colors.cyan;
  const dark = document.documentElement.dataset.theme === 'dark';
  const surface = dark ? '#151b23' : '#fbf9f2';
  const mobile = height > 220;
  const marginX = Math.min(mobile ? 55 : 68, width / 6);
  const marginY = mobile ? 32 : 25;
  const family = ' -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
  const titleFont = '600 ' + (mobile ? 11 : 12) + 'px' + family;
  const stateFont = '400 ' + (mobile ? 10.5 : 11.5) + 'px' + family;
  const msgFont = '600 ' + (mobile ? 10.5 : 11.5) + 'px' + family;
  const sendAt = .14, landAt = .70;
  const arrived = progress >= landAt, step = scene.steps[stage];
  const travel = Math.min(1, Math.max(0, (progress - sendAt) / (landAt - sendAt)));
  const easeTravel = travel * travel * (3 - 2 * travel);
  const landing = arrived ? Math.sin(Math.PI * Math.min(1,(progress - landAt) / .18)) : 0;
  const breathing = Math.sin(Math.PI * Math.min(1,progress / sendAt));
  const states = {};
  for (let i = 0; i < stage; i++) Object.assign(states, scene.steps[i].updates);
  if (arrived) Object.assign(states, step.updates);

  function wrap(value, font, limit) {
    ctx.font = font;
    const lines = [];
    if (!value) return lines;
    for (const word of value.split(' ')) {
      const i = lines.length - 1;
      if (i >= 0 && ctx.measureText(lines[i] + ' ' + word).width <= limit) lines[i] += ' ' + word;
      else lines.push(word);
    }
    return lines;
  }
  function maxWidth(lines, font) {
    ctx.font = font;
    return Math.max(...lines.map(line => ctx.measureText(line).width));
  }
  // A quiet paper ground gives the heads and documents a common plane.
  ctx.fillStyle = dark ? '#151b23' : '#fbf9f2';
  ctx.fillRect(0, 0, width, height);
  const obstacles = [];
  const visibleNodes = scene.nodes;
  const nodes = new Map(visibleNodes.map(([id, type, column, row, label, initial]) => {
    const gridX = marginX + (mobile ? row / 2 : column / 3) * (width - 2 * marginX);
    const gridY = marginY + (mobile ? column / 3 : row / 2) * (height - 2 * marginY);
    const limit = mobile ? Math.min(94, width / 3 - 12) : 120;
    const titles = wrap(label, titleFont, limit);
    const state = wrap(states[id] || initial, stateFont, limit);
    const record = type === 'record';
    const w = record ? Math.max(maxWidth(titles, titleFont), maxWidth(state, stateFont)) + 23 : 29;
    const h = record ? 13 + (titles.length + state.length) * 13 + (id === 'service' ? 5 : 0) : 24;
    const halfWidth = Math.max(w / 2 + 4, maxWidth(titles, titleFont) / 2 + 2);
    const x = Math.max(halfWidth, Math.min(width - halfWidth, gridX));
    const bottom = record ? h / 2 + 4 : 18 + titles.length * 12;
    const y = Math.max(h / 2 + 4, Math.min(height - bottom, gridY));
    const bounds = {x:x-w/2, y:y-h/2, w, h};
    obstacles.push(bounds);
    if (!record) {
      const labelWidth = maxWidth(titles, titleFont);
      obstacles.push({x:x-labelWidth/2-2, y:y+12, w:labelWidth+4, h:titles.length*12+5});
    }
    return [id, {id, type, x, y, w, h, titles, state}];
  }));

  function port(node, ux, uy) {
    const rx = node.w / 2 + 3;
    const ry = node.h / 2 + (node.type !== 'record' && uy > .65 ? node.titles.length * 12 + 8 : 4);
    return Math.min(rx / Math.abs(ux), ry / Math.abs(uy));
  }
  const labels = [];
  const edgePoints = [];
  function edge(from, to, payload) {
    const a = nodes.get(from), b = nodes.get(to);
    const len = Math.hypot(b.x-a.x,b.y-a.y), ux=(b.x-a.x)/len, uy=(b.y-a.y)/len;
    const start = port(a, ux, uy), end = len - port(b,-ux,-uy);
    if (start >= end) return;
    const x = a.x + ux*start, y = a.y + uy*start, distance=end-start;
    ctx.save(); ctx.translate(x,y); ctx.rotate(Math.atan2(uy,ux));
    const lift = Math.min(9, distance * .065);
    const bend = -lift * (ux >= 0 ? 1 : -1);
    for (let along = 0; along <= distance; along += 4) {
      const t = along / distance, arc = 4 * bend * t * (1 - t);
      edgePoints.push({x:x + ux * along - uy * arc, y:y + uy * along + ux * arc, padding:payload ? 5 : 1});
    }
    ctx.strokeStyle = payload ? accent : colors.axis;
    ctx.globalAlpha = payload ? 1 : .94;
    ctx.lineWidth = payload ? 1.8 : 1.15;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(distance*.5, bend*2, distance,0); ctx.stroke();
    ctx.save(); ctx.translate(distance,0); ctx.rotate(Math.atan2(-bend*4,distance));
    ctx.beginPath(); ctx.moveTo(-4.5,-2.6); ctx.lineTo(0,0); ctx.lineTo(-4.5,2.6); ctx.stroke(); ctx.restore();
    if (payload && progress >= sendAt && !arrived) {
      const t = easeTravel;
      ctx.translate(distance*t,4*bend*t*(1-t));
      ctx.rotate(-Math.atan2(uy,ux) + .21*Math.sin(2*Math.PI*t)*(ux>=0?1:-1));
      ctx.globalAlpha=1;
      ctx.shadowColor=dark?'rgba(0,0,0,.44)':'rgba(65,49,27,.23)';ctx.shadowBlur=2;ctx.shadowOffsetY=1;
      ctx.fillStyle = dark ? '#fbedd3' : '#fff3d5';
      ctx.strokeStyle = dark ? '#675340' : '#675642'; ctx.lineWidth=1.1;
      ctx.beginPath(); ctx.roundRect(-6.8,-4.8,13.6,9.6,1.2); ctx.fill();ctx.shadowColor='transparent';ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-6.3,-3.9);ctx.lineTo(0,.4);ctx.lineTo(6.3,-3.9);ctx.stroke();
    }
    ctx.restore();
    if (payload) labels.push({x, y, ux, uy, distance, bend, payload});
  }

  const active = new Set(step.paths.map(([a,b])=>a+'/'+b));
  const drawn = new Set();
  for (const s of scene.steps) for (const [from,to] of s.paths) {
    const key=from+'/'+to;
    if (!active.has(key) && !drawn.has(key)) edge(from,to);
    drawn.add(key);
  }
  for (const [from,to,payload] of step.paths) edge(from,to,payload);

  const roles = visibleNodes.filter(node => node[1] === 'agent').map(node => node[0]);
  function robotHead(n) {
    const sent = step.paths.find(([from]) => from === n.id);
    const received = step.paths.find(([,to]) => to === n.id);
    const partner = received ? nodes.get(received[0]) : sent ? nodes.get(sent[1]) : null;
    const dx = partner ? partner.x - n.x : 0;
    const facing = dx < -14 ? 0 : dx > 14 ? 2 : 1;
    const pose = sent && !arrived ? 2 : received && !arrived ? 1 : 0;
    const z = sent ? 2.3 * breathing : received ? -1.9 * landing : 0;
    const size = mobile ? 39 : 44;
    const role = roles.indexOf(n.id) % 4;
    ctx.save();
    ctx.fillStyle=dark?'rgba(0,0,0,.30)':'rgba(83,68,48,.13)';
    ctx.beginPath();ctx.ellipse(n.x,n.y+size*.24, size*.34, 2.7,0,0,2*Math.PI);ctx.fill();
    ctx.translate(n.x,n.y-z);
    if (received && arrived) ctx.rotate(Math.sign(dx || 1)*landing*.07);
    if (roleHeads.complete && roleHeads.naturalWidth) {
      ctx.drawImage(roleHeads,(pose*3+facing)*96,role*96,96,96,-size/2,-size/2,size,size);
    } else {
      ctx.fillStyle=colors.gold;ctx.beginPath();ctx.arc(0,0,4,0,2*Math.PI);ctx.fill();
    }
    ctx.restore();
  }

  for (const n of nodes.values()) {
    const changed = arrived && Object.hasOwn(step.updates,n.id);
    if (n.type === 'record') {
      const x=n.x-n.w/2, y=n.y-n.h/2, fold=6;
      ctx.save();ctx.translate(0, changed ? -1.5*landing : 0);
      ctx.fillStyle=dark?'#242b35':'#efebde';ctx.strokeStyle=dark?'#505865':'#cbc5b6';ctx.lineWidth=.9;
      ctx.beginPath();ctx.roundRect(x+1.8,y+2.3,n.w,n.h,2.2);ctx.fill();ctx.stroke();
      ctx.fillStyle=dark?'#212733':'#fffdf6';
      ctx.strokeStyle=changed?accent:(dark?'#79828d':'#8d897c');ctx.lineWidth=changed?1.35:1;
      ctx.beginPath();ctx.moveTo(x+2,y);ctx.lineTo(x+n.w-fold,y);ctx.lineTo(x+n.w,y+fold);
      ctx.lineTo(x+n.w,y+n.h-1);ctx.lineTo(x,y+n.h-1);ctx.lineTo(x,y+2);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(x+n.w-fold,y);ctx.lineTo(x+n.w-fold,y+fold);ctx.lineTo(x+n.w,y+fold);ctx.stroke();
      const top = n.y - (n.titles.length+n.state.length-1)*6.5 - (n.id==='service'?2.5:0);
      ctx.fillStyle=colors.text;ctx.font=titleFont;
      n.titles.forEach((line,i)=>ctx.fillText(line,n.x,top+13*i));
      ctx.fillStyle=changed?accent:colors.dim;ctx.font=stateFont;
      n.state.forEach((line,i)=>ctx.fillText(line,n.x,top+13*(n.titles.length+i)));
      if(n.id==='service') {
        for(let i=0;i<3;i++){
          ctx.fillStyle = n.state[0].startsWith('0') ? accent : colors.green;
          ctx.fillRect(n.x-13+i*9, y+n.h-5.8,7,2.1);
        }
      }
      ctx.restore();
    } else {
      if(n.type==='agent')robotHead(n);
      else {
        ctx.save();ctx.translate(n.x,n.y);ctx.lineWidth=1.6;ctx.strokeStyle=colors.dim;
        ctx.beginPath();
        if(n.type==='human'){
          ctx.arc(0,-4,3.8,0,Math.PI*2);ctx.moveTo(-8,6);ctx.quadraticCurveTo(-6,-1,0,0);ctx.quadraticCurveTo(6,-1,8,6);
        } else {ctx.moveTo(-11,0);ctx.lineTo(-5,0);ctx.lineTo(-2,-6);ctx.lineTo(2,6);ctx.lineTo(5,0);ctx.lineTo(11,0);}
        ctx.stroke();ctx.restore();
      }
      ctx.font=titleFont;ctx.fillStyle=colors.text;
      n.titles.forEach((line,i)=>ctx.fillText(line,n.x,n.y+20+12*i));
    }
  }

  // Place each label next to its own curve, using the tangent at the chosen point.
  for (const {x, y, ux, uy, distance, bend, payload} of labels) {
    const lines = wrap(payload, msgFont, Math.min(mobile ? 100 : 136, Math.max(54, distance - 8)));
    const textWidth = maxWidth(lines, msgFont) + 4;
    const textHeight = lines.length * 13;
    let best;
    for (const t of [.53, .63, .43, .72, .32, .82, .22]) {
      const arc = 4 * bend * t * (1 - t);
      const px = x + ux * distance * t - uy * arc;
      const py = y + uy * distance * t + ux * arc;
      let angle = Math.atan2(uy, ux) + Math.atan2(4 * bend * (1 - 2 * t), distance);
      // Fold leftward edges so that the text always reads left to right.
      angle = Math.atan2(Math.sin(angle), Math.cos(angle));
      if (angle > Math.PI / 2) angle -= Math.PI;
      if (angle < -Math.PI / 2) angle += Math.PI;
      const normalX = Math.sin(angle), normalY = -Math.cos(angle);
      // Keep steep links legible on narrow layouts by placing the text beside the line.
      for (const textAngle of Math.abs(angle) > Math.PI / 3 ? [0, angle] : [angle]) {
        const cos = Math.cos(textAngle), sin = Math.sin(textAngle);
        const w = Math.abs(cos) * textWidth + Math.abs(sin) * textHeight;
        const h = Math.abs(sin) * textWidth + Math.abs(cos) * textHeight;
        const radius = (Math.abs(normalX * cos + normalY * sin) * textWidth
                      + Math.abs(-normalX * sin + normalY * cos) * textHeight) / 2;
        for (const side of [1, -1]) for (const clearance of [6, 13, 22, 32, 44, 56]) {
          const gap = side * (radius + clearance);
          const cx = px + normalX * gap, cy = py + normalY * gap;
          const left = cx - w / 2, top = cy - h / 2;
          const overflow = Math.max(0, 2 - left, left + w + 2 - width)
                         + Math.max(0, 2 - top, top + h + 2 - height);
          let overlap = 0;
          for (const o of obstacles) {
            const ow = Math.max(0, Math.min(left + w, o.x + o.w + 2) - Math.max(left, o.x - 2));
            const oh = Math.max(0, Math.min(top + h, o.y + o.h + 2) - Math.max(top, o.y - 2));
            overlap += ow * oh;
          }
          let crossed = 0;
          for (const point of edgePoints) {
            const dx = point.x - cx, dy = point.y - cy, margin = point.padding;
            if (Math.abs(dx) > w / 2 + margin || Math.abs(dy) > h / 2 + margin) continue;
            if (Math.abs(dx * cos + dy * sin) <= textWidth / 2 + margin
                && Math.abs(dy * cos - dx * sin) <= textHeight / 2 + margin) crossed++;
          }
          const score = overflow * 1000 + overlap * 10 + crossed * 40 + Math.abs(t - .53) * 12
                      + clearance * .58 + (side < 0 ? 1 : 0) + (Math.abs(textAngle) > Math.PI / 3 ? 2 : 0);
          if (!best || score < best.score) best = {cx, cy, angle:textAngle, score, bounds: {x:left, y:top, w, h}};
        }
      }
    }
    obstacles.push(best.bounds);
    ctx.save();
    ctx.translate(best.cx, best.cy);
    ctx.rotate(best.angle);
    ctx.font = msgFont;
    ctx.strokeStyle = surface;
    ctx.lineWidth = 2.6;
    ctx.fillStyle = accent;
    lines.forEach((line, i) => {
      const baseline = (i - (lines.length - 1) / 2) * 13;
      ctx.strokeText(line, 0, baseline);
      ctx.fillText(line, 0, baseline);
    });
    ctx.restore();
  }
}

document.querySelectorAll('.review-matrix').forEach(figure => {
  const cells = Array.from(figure.querySelectorAll('.matrix-cell'));
  const title = figure.querySelector('.trace-title strong');
  const canvas = figure.querySelector('.trace-canvas');
  const counter = figure.querySelector('.trace-counter');
  const explanation = figure.querySelector('.trace-explanation');
  const motion = figure.querySelector('[data-matrix-motion]');
  const duration = 2600;
  let playing = !SX.reduce.matches, visible = false, pinned = false;
  let current = cells.findIndex(c => c.getAttribute('aria-pressed') === 'true');
  let stage = 0, elapsed = playing ? 0 : duration, frame = 0, last = null;
  const scene = () => traceScenes[cells[current].dataset.scene];
  const paint = () => drawTrace(canvas, scene(), stage, elapsed / duration, figure.id === 'fig-threats');
  function update() {
    const item = scene(), step = item.steps[stage];
    title.textContent = item.title;
    counter.textContent = (stage + 1) + ' / ' + item.steps.length;
    explanation.textContent = step.say;
    const exchanges = step.paths.map(([from, to, message]) => {
      const sender = item.nodes.find(node => node[0] === from)[4];
      const receiver = item.nodes.find(node => node[0] === to)[4];
      return sender + ' to ' + receiver + ': ' + message;
    });
    canvas.setAttribute('aria-label', [item.title, step.say, ...exchanges].join('. '));
    cells.forEach((cell,i) => cell.setAttribute('aria-pressed', String(i === current)));
    motion.textContent = playing ? 'Pause' : 'Play';
    motion.setAttribute('aria-label', playing ? 'Pause flow animation' : 'Play flow animation');
    paint();
  }
  function tick(now) {
    if (last !== null) elapsed += Math.min(100, now - last);
    last = now;
    if (elapsed >= duration) {
      elapsed %= duration;
      stage++;
      if (stage === scene().steps.length) {
        stage = 0;
        if (!pinned) current = (current + 1) % cells.length;
      }
      update();
    } else paint();
    frame = requestAnimationFrame(tick);
  }
  function playback() {
    cancelAnimationFrame(frame);
    last = null;
    update();
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function choose(i) {
    pinned = true;
    if (current !== i) {
      current = i; stage = 0; elapsed = playing ? 0 : duration;
      playback();
    }
  }
  cells.forEach((cell,i) => {
    cell.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') choose(i); });
    cell.addEventListener('click', () => choose(i));
    cell.addEventListener('focus', () => choose(i));
  });
  for (const [selector, direction] of [['[data-trace-prev]',-1], ['[data-trace-next]',1]]) {
    figure.querySelector(selector).addEventListener('click', () => {
      playing = false; pinned = true;
      const count = scene().steps.length;
      stage = (stage + direction + count) % count;
      elapsed = duration;
      playback();
    });
  }
  motion.addEventListener('click', () => {
    playing = !playing;
    if (playing && elapsed >= duration) elapsed = 0;
    playback();
  });
  SX.reduce.addEventListener('change', () => {
    playing = !SX.reduce.matches; elapsed = playing ? 0 : duration; playback();
  });
  new ResizeObserver(paint).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; playback(); }).observe(figure);
  document.addEventListener('visibilitychange', playback);
  document.addEventListener('swarm-theme', paint);
  roleHeads.addEventListener('load',paint,{once:true});
  playback();
});

/* ---------------- amplification (hover to change N and p) ---------------- */
(()=>{
  const st={n:1000,p:.001};const MAXD=1000;const hist=[];let flash=[],clock=0;
  const F=SX.fig('fig-amplify',{seed:6,
    draw(f,dt){const g=f.g,C=SX.C,t=f.t,c=f.ctx,W=f.W,Hh=f.H;
      const n=Math.round(st.n),p=st.p,shown=Math.min(n,MAXD),per=n/shown,P=1-Math.pow(1-p,n);
      const nar=W<520,gw=nar?W-28:W*.58,gx=14,gy=26,gh=nar?Hh*.5:Hh-74;const cols=Math.ceil(Math.sqrt(shown*gw/gh)),rows=Math.ceil(shown/cols),cw=gw/cols,ch=gh/rows,s=Math.max(2,Math.min(cw,ch)*.75);
      // one trial immediately on first render, then every 0.9 s
      clock+=dt;if(clock>.9||!hist.length){clock=0;flash=[];let any=false;
        for(let i=0;i<shown;i++){const q=1-Math.pow(1-p,per);if(Math.random()<q){flash.push(i);any=true}}hist.push(any);if(hist.length>40)hist.shift()}
      const fade=Math.max(0,1-clock/.85);
      c.globalCompositeOperation=C.blend;
      for(let i=0;i<shown;i++){const x=gx+(i%cols+.5)*cw,y=gy+(Math.floor(i/cols)+.5)*ch;g.dot(x,y,s*1.65,'gold',.65)}
      for(const i of flash){const x=gx+(i%cols+.5)*cw,y=gy+(Math.floor(i/cols)+.5)*ch;g.dot(x,y,s*5.2,'mag',fade);g.ring(x,y,s*2.2+(1-fade)*8,C.mag,fade,1.3)}
      c.globalCompositeOperation='source-over';
      g.text('Shared resource → '+n.toLocaleString('en-US')+' agents'+(per>1.01?' (1 dot ≈ '+Math.round(per)+')':''),gx,16,C.dim,.95,10.5,'left',600);
      // history strip
      const hy=nar?gy+gh+24:Hh-22,hw=gw/40;g.text('Trials: did at least one agent follow it?',gx,hy-8,C.dim,.95,10,'left',500);
      hist.forEach((h,k)=>g.fillRRect(gx+k*hw+1,hy,Math.max(2,hw-2),11,2.5,h?C.mag:C.faint,h?.9:.48));
      const rate=hist.length?hist.filter(Boolean).length/hist.length:0;
      const pDisp=f.e('P',P,.18);
      // big number
      const rx=nar?gx:gx+gw+26,rw=nar?W-28:W-rx-16,cy=nar?hy+68:Hh*.44;
      g.text('P(at least one follows)',rx,cy-42,C.dim,.95,10.5,'left',600);
      c.globalAlpha=1;c.fillStyle=C.mag2;c.font='400 '+Math.min(nar?44:64,rw*.3)+'px "Newsreader", Georgia, serif';c.textAlign='left';c.fillText((pDisp*100).toFixed(pDisp<.1?2:1)+'%',rx,cy+14);
      g.text('= 1 − (1 − p)^N',rx,cy+36,C.text,.95,11,'left',600);
      g.text('Simulated: '+Math.round(rate*100)+'% of last '+hist.length,rx,cy+55,C.dim,.95,10.5,'left',500);
      g.fillRRect(rx,cy+68,rw,7,4,C.faint,.48);g.fillRRect(rx,cy+68,Math.max(7,rw*pDisp),7,4,C.mag,.95);
    }});
  if(!F)return;const els=F.el.querySelectorAll('.hs');
  const reset=()=>{hist.length=0};
  SX.slider(els[0],{label:'Agents sharing the resource (N)',min:10,max:10000,log:true,value:1000,round:Math.round,format:v=>Math.round(v).toLocaleString('en-US'),onChange:v=>{if(Math.round(v)!==st.n)reset();st.n=v}});
  SX.slider(els[1],{label:'Per-agent chance of obeying (p)',min:.0001,max:.1,log:true,value:.001,format:v=>(v*100).toFixed(v<.001?3:2)+'%',onChange:v=>{if(Math.abs(v-st.p)/st.p>.02)reset();st.p=v}});
})();

/* ---------------- prospects ---------------- */
(()=>{
  const S=[
    {t:'Mathematics',s:'proof and computation',x:'Agents can work on different lemmas. A formal checker can test whether the steps fit together.'},
    {t:'Natural sciences',s:'physical experiments',x:'Several agents can propose experiments at once. Shared equipment and the time people need to run it limit how many proposals can be tested.'},
    {t:'Engineering',s:'design and testing',x:'A reviewer can spot conflicting requirements before a prototype is built. A shared simulator can also give every agent the same blind spot.'},
    {t:'Social sciences',s:'simulation and delegation',x:'Agents can model groups in a simulation. When they act for real people, the agents themselves become part of the social system under study.'}];
  const fields = document.getElementById('fig-prospects')?.hasAttribute('data-omit-mathematics')
    ? [1, 2, 3] : [0, 1, 2, 3];
  let L,cells=[];
  SX.fig('fig-prospects',{seed:12,hover:1,
    layout(f) {
      const nar = f.W < 620;
      L = {nar, x:6, y:6, w:f.W-12, h:f.H-(nar?12:34)};
      const columns = nar ? 2 : fields.length;
      const rows = Math.ceil(fields.length / columns);
      const cellHeight = L.h / rows;
      cells = fields.map((field, index) => {
        const row = Math.floor(index / columns);
        const rowSize = Math.min(columns, fields.length - row * columns);
        const cellWidth = L.w / rowSize;
        return {field, x:L.x + (index % columns) * cellWidth, y:L.y + row * cellHeight, w:cellWidth, h:cellHeight};
      });
    },
    hit(f,x,y) {
      return cells.find(b=>x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h)?.field ?? null;
    },
    onHover(f,i){SX.readout(f,'Field '+(fields.indexOf(i)+1)+' of '+fields.length+' · '+S[i].s,S[i].t,S[i].x)},
    draw(f){const g=f.g,C=SX.C,t=f.t,c=f.ctx;
      if(!L.nar){const ay=f.H-12;g.glow(L.x+8,ay,L.x+L.w-8,ay,C.cyan,.65,1.2);g.text('▸',L.x+L.w-4,ay+4,C.cyan,.95,11,'right');
        g.text('More contact with the physical world',L.x+L.w-18,ay-5,C.dim,.92,9.5,'right',600)}
      cells.forEach(b=>{const i=b.field;const on=f.e('s'+i,f.hover===i?1:.64,.14),hi=f.e('sh'+i,f.hover===i?1:0,.16);
        g.fillRRect(b.x+4,b.y+1,b.w-8,b.h-2,10,C.cyan,.01+.045*hi);
        g.rrect(b.x+4,b.y+1,b.w-8,b.h-2,10,hi>.25?C.cyan:C.faint,.38+.52*hi,1+hi*.6);
        const nm=b.w<150?['Math','Natural sci.','Engineering','Social sci.'][i]:S[i].t;
        g.text(nm,b.x+12,b.y+20,C.text,on,b.w<150?9:10.5,'left',600);
        const X=b.x+8,Y=b.y+24,Wd=b.w-16,Ht=b.h-30,cx=X+Wd/2,ar=Math.max(3.2,Math.min(Wd,Ht)*.035);
        c.globalCompositeOperation=C.blend;
        if(i===0){ // proof tree checked in silico
          const R=Math.min(Wd,Ht)*.26,cy=Y+Ht*.5;
          const nodes=[[cx,cy-R],[cx-R*.7,cy],[cx+R*.7,cy],[cx-R,cy+R*.9],[cx-R*.35,cy+R*.9],[cx+R*.7,cy+R*.9]],par=[-1,0,0,1,1,2];
          nodes.forEach((n,k)=>{if(par[k]>=0)g.line(nodes[par[k]][0],nodes[par[k]][1],n[0],n[1],C.link,on*.5,1);const ok=((t*.6+k*.17)%1.4)>.6;
            g.rect(n[0]-7,n[1]-5,14,10,C.frame,on*.8,1);if(ok)g.tick(n[0],n[1],7,C.green,on)});
          for(let k=0;k<3;k++){const a=t*.8+k*2.09;g.agent(cx+Math.cos(a)*R*1.35,cy+Math.sin(a)*R*.9,ar,'gold',on)}
          g.text('check proof steps',cx,Y+Ht-4,C.dim,on*.9,8,'center')}
        if(i===1){ // wet lab: book shared resources (incl. human time), run the experiment, adjust the protocol on results
          const P=(t*.1)%1,sx=X+4,sy=Y+4,sw=Wd-8,slots=5,book=[[1,.06],[2,.13]],run=P>.2&&P<.45;
          g.text('shared schedule',sx,sy+7,C.dim,on,7.5);
          for(let k=0;k<slots;k++){const bk=book.find(q=>q[0]===k),booked=bk&&P>bk[1]+.05,hum=k===2,x0=sx+k*sw/slots+1;
            g.fillRect(x0,sy+11,sw/slots-2,9,booked?(hum?C.white:C.cyan):C.frame,on*(booked?(run?.9:.6):.25));
            if(hum)g.text('human',sx+(k+.5)*sw/slots,sy+30,C.dim,on*.85,7,'center');if(k===1)g.text('instrument',sx+(k+.5)*sw/slots,sy+30,C.dim,on*.85,7,'center')}
          const ix=cx,iy=Y+Ht*.56,iw=Math.min(Wd*.34,60),ih=iw*.7,fill=run?(P-.2)/.25:P>=.45?1:0;
          g.panel(ix-iw/2,iy-ih/2,iw,ih,'',run?C.cyan:C.frame,on);g.fillRect(ix-iw/2+3,iy+ih/2-3-(ih-6)*fill,iw-6,(ih-6)*fill,C.cyan,on*.3);
          g.text(P<.2?'experiment · waiting':run?'experiment · running':'experiment',ix,iy+ih/2+11,C.dim,on,7.5,'center');
          const ag=[[X+Wd*.12,iy-ih*.2],[X+Wd*.14,iy+ih*.85],[X+Wd*.88,iy-ih*.2],[X+Wd*.86,iy+ih*.85]];
          ag.forEach((p,k)=>{const q=ag[(k+1)%4];g.line(p[0],p[1],q[0],q[1],C.link,on*.35,1);g.packet(p[0],p[1],q[0],q[1],t*.5+k*.25,'cyan',on,4.5);g.line(p[0],p[1],ix,iy,C.faint,on*.5,1)});
          book.forEach((q,j)=>{const ph=(P-q[1]+.06)/.06;if(ph>0&&ph<1){const p=ag[j*2];g.packet(p[0],p[1],sx+(q[0]+.5)*sw/slots,sy+20,ph,'white',on,5)}});
          if(P>.45&&P<.52)ag.forEach(p=>g.packet(ix,iy,p[0],p[1],(P-.45)/.07,'green',on,6));
          ag.forEach((p,k)=>g.agent(p[0],p[1],ar,'gold',on));
          const px0=X+Wd*.06,pw=Wd*.88,py=Y+Ht-12,a0=.42,a1=.56,done=P>.9,prog=P<.2?0:P<.45?(P-.2)/.25*a0:P<.52?a0:P<.6?a0+(P-.52)/.08*(a1-a0):P<.9?a1+(P-.6)/.3*(1-a1):1;
          g.fillRect(px0,py,pw,4,C.frame,on*.45);
          if(done)g.fillRect(px0,py,pw,4,C.green,on*.9);
          else{g.fillRect(px0,py,pw*Math.min(prog,a0),4,C.white,on*.55);
            if(prog>a0){g.fillRect(px0+pw*a0,py,pw*(Math.min(prog,a1)-a0),4,C.green,on);g.text('adjusted',px0+pw*(a0+a1)/2,py-4,C.green,on,7.5,'center',700)}
            if(prog>a1)g.fillRect(px0+pw*a1,py,pw*(prog-a1),4,C.white,on*.55)}
          g.text('protocol',px0,py-4,C.dim,on,7.5)}
        if(i===2){ // experts collaborate, cross-check, simulate in silico, feed back, then deploy to a physical system
          const ex=[['Mechanical','gold'],['Electronic','cyan'],['Software','green']],ey=Y+Ht*.17,pts=[];
          ex.forEach((e,k)=>{const px=X+Wd*(.17+k*.33);pts.push([px,ey]);g.agent(px,ey,ar*1.1,e[1],on);g.text(e[0],px,ey+ar+11,C[e[1]==='gold'?'gold2':e[1]],on,b.w<180?6.5:7.5,'center',600)});
          for(let k=0;k<3;k++){const p=pts[k],q=pts[(k+1)%3];g.line(p[0],p[1],q[0],q[1],C.link,on*.4,1);g.packet(p[0],p[1],q[0],q[1],t*.5+k*.3,'cyan',on,4.5)}
          const rv=(t*.4)%3;if(rv>2.2){const k=Math.floor(t*.4/3)%3;g.tick(pts[k][0]+ar*2.4,pts[k][1]-ar*2.2,7,C.green,on)}
          const dx=cx,dy=Y+Ht*.47,dw=Math.min(Wd*.6,110);g.rect(dx-dw/2,dy-9,dw,18,C.frame,on,1.2);g.text('design',dx,dy+3,C.text,on,8,'center',600);
          pts.forEach((p,k)=>g.line(p[0],p[1]+ar+14,dx,dy-9,C.faint,on*.5,1));
          const sy=Y+Ht*.7;g.rect(X+Wd*.04,sy-9,Wd*.46,18,C.cyan,on,1,[3,2]);g.text('simulation',X+Wd*.27,sy+3,C.cyan,on,7.5,'center',600);
          const run=((t*.9)%1);for(let k=0;k<3;k++)if(((t*.9+k*.33)%1)>.5)g.tick(X+Wd*(.1+k*.13),sy+16,6,C.green,on*.9);
          g.line(dx-dw*.2,dy+9,X+Wd*.27,sy-9,C.link,on*.5,1);g.packet(dx-dw*.2,dy+9,X+Wd*.27,sy-9,run,'cyan',on,4.5);
          c.globalAlpha=on*.7;c.strokeStyle=C.green;c.lineWidth=1.2;c.setLineDash([3,3]);c.beginPath();c.moveTo(X+Wd*.04,sy);c.quadraticCurveTo(X-2,dy,dx-dw/2,dy);c.stroke();c.setLineDash([]);
          g.packet(X+Wd*.04,sy,dx-dw/2,dy,(t*.6)%1,'green',on,4.5);g.text('feedback',X+Wd*.02,dy-12,C.green,on*.9,7,'left');
          const ax=X+Wd*.76,ay=Y+Ht*.86,a1=-1.1+Math.sin(t*1.2)*.35,L1=Math.min(Wd,Ht)*.16,jx=ax+Math.cos(a1)*L1,jy=ay+Math.sin(a1)*L1;
          g.line(dx+dw*.2,dy+9,ax,ay-L1*1.2,C.link,on*.5,1);g.packet(ax,ay-L1*1.2,dx+dw*.2,dy+9,(t*.3+.5)%1,'green',on,4.5);g.text('feedback',(dx+dw*.2+ax)/2+5,(dy+9+ay-L1*1.2)/2-3,C.green,on*.9,7,'left');g.text('results',(dx+dw*.2+ax)/2+5,(dy+9+ay-L1*1.2)/2+6,C.green,on*.9,7,'left');g.packet(dx+dw*.2,dy+9,ax,ay-L1*1.2,(t*.3)%1,'white',on*.8,4.5);
          g.fillRect(ax-L1*.45,ay,L1*.9,4,C.frame,on);g.line(ax,ay,jx,jy,C.frame,on,2);g.line(jx,jy,jx+L1*.6,jy+Math.sin(t*1.7)*L1*.3,C.frame,on,2);
          g.text('physical system',ax,ay+14,C.dim,on,7.5,'center')}
        if(i===3){ // top: as a tool (simulate a group, reach a collective decision); bottom: as a subject (delegates for people)
          const mid=Y+Ht*.5;g.line(X,mid,X+Wd,mid,C.faint,on*.7,1);
          g.text('As a tool',X,Y+9,C.cyan,on,8.5,'left',700);g.text('As a subject',X,mid+15,C.cyan,on,8.5,'left',700);
          const gr=[[.14,.24],[.32,.14],[.48,.28],[.3,.38],[.1,.4]].map(p=>[X+Wd*p[0]+8,Y+Ht*p[1]]);
          gr.forEach((p,k)=>gr.forEach((q,j)=>{if(j>k)g.line(p[0],p[1],q[0],q[1],C.link,on*.3,1)}));
          gr.forEach((p,k)=>{g.packet(p[0],p[1],gr[(k+2)%5][0],gr[(k+2)%5][1],t*.5+k*.2,'cyan',on,4);g.agent(p[0],p[1],ar,'gold',on)});
          const dbx=X+Wd*.66,dby=Y+Ht*.22,dbw=Wd*.32,dbh=Ht*.2;g.line(gr[2][0]+ar,gr[2][1],dbx,dby+dbh/2,C.link,on*.6,1);g.packet(gr[2][0],gr[2][1],dbx,dby+dbh/2,(t*.5)%1,'green',on,5);
          g.rect(dbx,dby,dbw,dbh,C.green,on,1.2);g.tick(dbx+dbw/2,dby+dbh*.32,8,C.green,on);g.text('collective',dbx+dbw/2,dby+dbh*.66,C.text,on,7,'center');g.text('decision',dbx+dbw/2,dby+dbh*.66+9,C.text,on,7,'center');
          const hy=Y+Ht-18,dy=mid+Ht*.2,hs=[.18,.5,.82].map(p=>X+Wd*p);
          hs.forEach((hx,k)=>{c.setLineDash([3,3]);g.line(hx,dy+ar,hx,hy-12,C.link,on*.6,1);c.setLineDash([]);g.ring(hx,hy-10,3.5,C.white,on,1.2);g.line(hx,hy-6,hx,hy+2,C.white,on,1.2);g.text('human',hx,hy+12,C.dim,on,7,'center');
            const n=hs[(k+1)%3];if(k<2){g.line(hx,dy,n,dy,C.cyan,on*.45,1);g.packet(hx,dy,n,dy,t*.5+k*.4,'cyan',on,4.5);g.packet(n,dy,hx,dy,t*.5+k*.4+.5,'white',on*.8,4)}});
          hs.forEach((hx,k)=>g.agent(hx,dy,ar,'gold',on));
          if(Wd>170)g.text('personal delegates',cx,dy-ar-6,C.dim,on,7,'center');
          const agree=((t*.3)%1)>.5;g.text(Wd>170?'mutually beneficial agreement':'agreement',cx,dy+ar+13,agree?C.green:C.dim,on*(agree?1:.6),7,'center',agree?700:400)}
        c.globalCompositeOperation='source-over'})}});
})();

/* ---------------- evaluation toolbox ---------------- */
(()=>{
  const groups = Array.from(document.querySelectorAll('#fig-toolbox .toolbox-sources section'), section => ({
    title: section.querySelector('h4').textContent,
    color: section.dataset.color,
    items: Array.from(section.querySelectorAll('li'), item => ({
      name: item.querySelector('strong').textContent,
      description: item.querySelector('span').textContent,
      citation: item.querySelector('sup')
    }))
  }));
  const GAPS = [
    ['Reproducibility', 'Under what conditions does a harmful interaction recur?'],
    ['Observability', 'Which records let us reconstruct the interaction?'],
    ['Whose objective?', 'How did an outcome affect each group and the people they represent?']
  ];
  let nodes=[];
  SX.fig('fig-toolbox',{seed:8,hover:4,
    layout(f){nodes=[];const W=f.W,Hh=f.H,nar=W<540,cx=nar?[.27,.73,.27,.73]:[.235,.765,.235,.765],cy=nar?[.19,.19,.58,.58]:[.29,.29,.73,.73],R=nar?Math.min(W*.13,Hh*.1):Math.min(W*.074,Hh*.158);
      groups.forEach((g,gi)=>{const ox=W*cx[gi],oy=Hh*cy[gi];g.ox=ox;g.oy=oy;g.R=R;
        g.items.forEach((item,k)=>{const a=k/g.items.length*6.283-1.57;nodes.push({gi,angle:a,...item,x:ox+Math.cos(a)*R*1.12,y:oy+Math.sin(a)*R*.88})})});
      GAPS.forEach((g,k)=>nodes.push({gap:true,name:g[0],description:g[1],x:nar?W*(.18+k*.32):W*.5,y:nar?Hh*.9:Hh*(.28+k*.24)}))},
    hit(f,x,y){let best=null,bd=960;nodes.forEach((n,i)=>{const d=(n.x-x)**2+(n.y-y)**2;if(d<bd){bd=d;best=i}});return best},
    onHover(f,i){
      const node = nodes[i];
      if (!node) return;
      SX.readout(f, node.gap ? 'Open question · Section 5.3' : groups[node.gi].title, node.name, '');
      const text = f.el.querySelector('.sx-text');
      text.append(node.description);
      if (node.citation) text.append(' ', node.citation.cloneNode(true));
    },
    draw(f){const g=f.g,C=SX.C,t=f.t,c=f.ctx;
      groups.forEach((gr,gi)=>{const own=nodes.filter(n=>!n.gap&&n.gi===gi),hot=f.hover!=null&&nodes[f.hover]&&nodes[f.hover].gi===gi&&!nodes[f.hover].gap;
        c.globalCompositeOperation=C.blend;
        own.forEach((n,k)=>{const q=own[(k+1)%own.length];g.line(n.x,n.y,q.x,q.y,C.link,hot?.55:.28,1);g.line(n.x,n.y,gr.ox,gr.oy,C.link,hot?.25:.12,1);g.packet(n.x,n.y,q.x,q.y,t*.3+k*.2,gr.color,hot?1:.55,4.5)});
        c.globalCompositeOperation='source-over';
        g.text(gr.title,gr.ox,gr.oy+4,C[gr.color==='white'?'frame':gr.color==='mag'?'mag2':gr.color],hot?1:.85,10,'center',700);
      });
      nodes.forEach((n,i)=>{const on=f.hover===i,hi=f.e('nh'+i,on?1:0,.18);
        if(n.gap){g.ring(n.x,n.y,10+Math.sin(t*2+i)*1.3+hi*2,C.mag,.78+.22*hi,1.4+hi*.5,[3,3]);g.text('?',n.x,n.y+4,C.mag2,.85+.15*hi,11,'center',700);
          if(f.W>=540||on)g.text(n.name,n.x,n.y+24,on?C.mag2:C.dim,.8+.2*hi,9.5,'center',on?600:500);return}
        c.globalCompositeOperation=C.blend;g.agent(n.x,n.y,4.5+hi*2.2,groups[n.gi].color,.86+.14*hi);c.globalCompositeOperation='source-over';
        if(hi>.04)g.ring(n.x,n.y,10.5+hi*2,C.cyan,hi*.9,1.5);
        if(f.W<540&&!on)return;
        const dx=Math.cos(n.angle),dy=Math.sin(n.angle);
        const align=Math.abs(dx)<0.22?'center':(dx>0?'left':'right');
        const lx=n.x+(align==='center'?0:(dx>0?12:-12));
        const ly=n.y+(dy<-0.4?-12:dy>0.4?17:4);
        g.text(n.name+' '+n.citation.textContent,lx,ly,on?C.text:C.dim,.8+.2*hi,9.3,align,on?600:500)});
      g.text('Open questions',f.W*.5,f.W<540?f.H*.9-26:f.H*.14,C.mag2,.95,10,'center',700)}});
})();

(()=>{const p=document.getElementById('progress-bar');if(!p)return;let tk=false;const u=()=>{const m=document.documentElement.scrollHeight-innerHeight;p.style.width=(m>0?100*scrollY/m:0)+'%';tk=false};addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(u)}},{passive:true});addEventListener('resize',u);u()})();
if(document.fonts&&document.fonts.ready){document.fonts.ready.then(()=>document.dispatchEvent(new Event('swarm-theme')))}
// All three pieces must arrive before the backdoor can open.
document.querySelectorAll('.oversight-figure').forEach(figure => {
  const duration = 9700;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const button = figure.querySelector('[data-oversight-motion]');
  const checks = Array.from(figure.querySelectorAll('[data-checked-at]'));
  const docks = Array.from(figure.querySelectorAll('[data-arrival]'));
  const assemblies = Array.from(figure.querySelectorAll('.ov-workspace'), group => ({
    redTiles:group.querySelector('[data-joined-red]'),
    door:group.querySelector('[data-open-door]'),
    leaf:group.querySelector('[data-door-leaf]'),
    attacker:group.querySelector('[data-attacker]'),
    label:group.querySelector('.ov-assembly-label')
  }));
  const flights = Array.from(figure.querySelectorAll('[data-fragment-flight]'), path => {
    const [role, start, finish] = path.dataset.fragmentFlight.split(' ');
    const piece = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    piece.setAttribute('href', '#ov-piece-' + role);
    piece.setAttribute('class', 'ov-packet');
    path.parentNode.appendChild(piece);
    const route = path.getAttribute('d');
    const seat = Number(path.closest('svg').querySelector('[data-arrival="' + finish + '"]').dataset.seat);
    return {path, piece, route, seat, start:Number(start), finish:Number(finish), length:path.getTotalLength()};
  });
  let elapsed = reducedMotion.matches ? duration - 1 : 0;
  let playing = !reducedMotion.matches, visible = false, frame = 0, last = null;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = t => t * t * (3 - 2 * t);

  function paint() {
    const fit = smooth(clamp((elapsed - 4950) / 750));
    const assembled = fit === 1;
    figure.dataset.assembly = assembled ? 'complete' : 'partial';
    for (const check of checks) {
      const value = elapsed >= Number(check.dataset.checkedAt) ? 'No alert' : 'Checking';
      if (check.textContent !== value) check.textContent = value;
    }
    for (const dock of docks) {
      dock.style.opacity = elapsed >= Number(dock.dataset.arrival) ? '1' : '0';
      const x = Number(dock.dataset.seat) * (55 - 23 * fit);
      dock.setAttribute('transform', 'translate(' + x + ' 0)');
    }
    for (const flight of flights) {
      const progress = clamp((elapsed - flight.start) / (flight.finish - flight.start));
      const route = fit && flight.seat ? flight.route + 'h' + (-23 * fit * flight.seat) : flight.route;
      if (flight.path.getAttribute('d') !== route) flight.path.setAttribute('d', route);
      flight.path.style.opacity = progress > 0 && progress < 1 ? '1' : '.7';
      flight.piece.style.display = progress > 0 && progress < 1 ? '' : 'none';
      if (progress > 0 && progress < 1) {
        const point = flight.path.getPointAtLength(flight.length * smooth(progress));
        flight.piece.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ') scale(' + (.7 + .3 * progress) + ')');
      }
    }
    const opening = clamp((elapsed - 6300) / 560);
    const approach = smooth(clamp((elapsed - 7420) / 1050));
    for (const assembly of assemblies) {
      assembly.redTiles.style.opacity = assembled ? '1' : '0';
      assembly.door.style.opacity = String(clamp(opening * 2));
      const edge = 9 - opening * 31;
      assembly.leaf.setAttribute('d', 'M-10-15L' + edge + ' ' + (-15 - opening * 4) + 'V' + (15 + opening) + 'L-10 15Z');
      assembly.attacker.style.opacity = String(clamp((elapsed - 7150) / 250));
      const x = 76 - approach * 69;
      const scale = .95 - approach * .23;
      assembly.attacker.setAttribute('transform', 'translate(' + x + ' 0) scale(' + scale + ')');
      const label = assembled ? 'Backdoor' : 'Assembling fragments';
      if (assembly.label.textContent !== label) assembly.label.textContent = label;
    }
  }

  function tick(now) {
    if (last !== null) elapsed = (elapsed + Math.min(now - last, 160)) % duration;
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function playback() {
    cancelAnimationFrame(frame);
    last = null;
    paint();
    button.textContent = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', playing ? 'Pause review animation' : 'Play review animation');
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  button.hidden = false;
  button.addEventListener('click', () => {
    playing = !playing;
    if (playing && elapsed === duration - 1) elapsed = 0;
    playback();
  });
  reducedMotion.addEventListener('change', () => {
    playing = !reducedMotion.matches;
    elapsed = playing ? 0 : duration - 1;
    playback();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    playback();
  }).observe(figure);
  document.addEventListener('visibilitychange', playback);
  playback();
});
