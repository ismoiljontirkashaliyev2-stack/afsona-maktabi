(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.getElementById('referenceObjectStage');
  const base = stage?.querySelector('.reference-hero-image');
  const activeMask = stage?.querySelector('.ribbon-mask-active-asset');
  const inverseMask = stage?.querySelector('.ribbon-mask-inverse-asset');

  function assetUrl(img) { return img?.currentSrc || img?.src || ''; }
  function applyDesktopRibbonFlow() {
    if (!stage || !base || !activeMask || !inverseMask) return;
    const activeUrl = assetUrl(activeMask);
    const inverseUrl = assetUrl(inverseMask);
    const baseUrl = assetUrl(base);
    if (!activeUrl || !inverseUrl || !baseUrl) return;

    // The static base shows everything EXCEPT the original ribbon pixels.
    // A second, perfectly aligned copy contains ONLY those same pixels and receives the liquid filter.
    base.style.position = 'relative';
    base.style.zIndex = '0';
    base.style.maskImage = `url("${inverseUrl}")`;
    base.style.webkitMaskImage = `url("${inverseUrl}")`;
    base.style.maskSize = '100% 100%';
    base.style.webkitMaskSize = '100% 100%';
    base.style.maskRepeat = 'no-repeat';
    base.style.webkitMaskRepeat = 'no-repeat';
    base.style.maskMode = 'alpha';

    const ribbonLayer = document.createElement('div');
    ribbonLayer.className = 'reference-hero-ribbon-source';
    ribbonLayer.setAttribute('aria-hidden', 'true');
    ribbonLayer.style.backgroundImage = `url("${baseUrl}")`;
    ribbonLayer.style.maskImage = `url("${activeUrl}")`;
    ribbonLayer.style.webkitMaskImage = `url("${activeUrl}")`;
    ribbonLayer.style.filter = reduceMotion ? 'none' : 'url(#ribbon-wave-filter)';
    stage.insertBefore(ribbonLayer, base.nextSibling);

    const defs = stage.querySelector('.ribbon-wave-filter-defs');
    if (defs && !reduceMotion && 'IntersectionObserver' in window) {
      const filter = defs.querySelector('#ribbon-wave-filter');
      const observer = new IntersectionObserver(([entry]) => {
        if (!filter) return;
        const animations = filter.querySelectorAll('animate');
        animations.forEach(node => {
          if (entry.isIntersecting) node.beginElement?.();
          else node.endElement?.();
        });
      }, { threshold: 0.01 });
      observer.observe(stage);
    }
  }

  function waitForImages(images, done) {
    const pending = images.filter(img => !img.complete);
    if (!pending.length) { done(); return; }
    let remaining = pending.length;
    const finish = () => { remaining -= 1; if (remaining <= 0) done(); };
    pending.forEach(img => { img.addEventListener('load', finish, { once: true }); img.addEventListener('error', finish, { once: true }); });
  }
  waitForImages([base, activeMask, inverseMask].filter(Boolean), applyDesktopRibbonFlow);

  // Mobile uses the same palette and direction, but a lighter pair of broad SVG waves sized to its editorial layout.
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
  };
  const mobileSpecs = [
    {palette:'cyan',half:8,amp:0.95,fine:.18,cycles:.85,speed:.16,phase:.35,opacity:.43,points:[[-35,208],[45,178],[125,166],[205,178],[285,207],[365,222],[445,207],[525,179],[635,183]]},
    {palette:'violet',half:6,amp:0.72,fine:.14,cycles:.9,speed:.13,phase:2.4,opacity:.32,points:[[-35,268],[45,248],[125,238],[205,248],[285,274],[365,284],[445,266],[525,239],[635,235]]}
  ];
  const catmull=(pts,steps=10)=>{
    const out=[];
    for(let i=0;i<pts.length-1;i++){
      const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
      for(let j=0;j<steps;j++){
        const t=j/steps,t2=t*t,t3=t2*t;
        out.push([.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]);
      }
    }
    out.push(pts[pts.length-1]); return out;
  };
  const path = pts => 'M'+pts.map(([x,y])=>`${x.toFixed(2)} ${y.toFixed(2)}`).join(' L');
  const mobileHost=document.querySelector('.mobile-source-scene');
  if(!mobileHost || reduceMotion) return;
  const svg=make('svg',{class:'mobile-flow-ribbon-layer',viewBox:'0 0 600 320',preserveAspectRatio:'none','aria-hidden':'true',focusable:'false'});
  const defs=make('defs');
  const grad=(id,stops)=>{
    const g=make('linearGradient',{id,x1:'0%',y1:'0%',x2:'0%',y2:'100%'});
    stops.forEach(([off,color,op])=>g.appendChild(make('stop',{offset:off,'stop-color':color,'stop-opacity':op})));
    defs.appendChild(g);
  };
  grad('mobile-cyan-band',[['0%','#0567ff',.01],['34%','#12baff',.11],['50%','#d8fbff',.25],['66%','#26caff',.11],['100%','#1558ff',.01]]);
  grad('mobile-violet-band',[['0%','#275aff',.01],['34%','#9c5aff',.12],['50%','#f0c8ff',.22],['66%','#984bff',.11],['100%','#244eff',.01]]);
  const blur=make('filter',{id:'mobile-ribbon-blur',x:'-30%',y:'-180%',width:'160%',height:'460%'}); blur.appendChild(make('feGaussianBlur',{stdDeviation:'2.0'}));defs.appendChild(blur);svg.appendChild(defs);
  const streams=mobileSpecs.map((spec,index)=>{
    const g=make('g',{opacity:spec.opacity});
    const p=make('path',{fill:`url(#mobile-${spec.palette}-band)`,filter:'url(#mobile-ribbon-blur)'});
    g.appendChild(p);svg.appendChild(g);return {spec,samples:catmull(spec.points),path:p};
  });
  mobileHost.appendChild(svg);
  let raf=0,active=true,last=0;
  function update(now){
    raf=0;if(!active||document.visibilityState!=='visible')return;
    if(now-last>1000/24){
      const t=now/1000;
      streams.forEach(({spec,samples,path:p})=>{
        const top=[],bottom=[],n=samples.length;
        for(let i=0;i<n;i++){
          const [x,y]=samples[i],prev=samples[Math.max(0,i-1)],next=samples[Math.min(n-1,i+1)];
          const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,u=i/(n-1);
          const wave=Math.sin(u*spec.cycles*Math.PI*2-t*spec.speed+spec.phase)*spec.amp+Math.sin(u*spec.cycles*2.2*Math.PI*2-t*spec.speed*1.45+spec.phase)*spec.fine;
          const cx=x+nx*wave,cy=y+ny*wave;
          const fade=Math.max(0,Math.min(1,u/.13));
          const width=spec.half*(fade*fade*(3-2*fade))*(.97+.03*Math.sin(u*4-t*.11));
          top.push([cx+nx*width,cy+ny*width]);bottom.push([cx-nx*width,cy-ny*width]);
        }
        p.setAttribute('d',path(top)+' L'+bottom.reverse().map(([x,y])=>`${x.toFixed(2)} ${y.toFixed(2)}`).join(' L')+' Z');
      });
      last=now;
    }
    raf=requestAnimationFrame(update);
  }
  if('IntersectionObserver' in window){
    const obs=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;if(active&&!raf)raf=requestAnimationFrame(update);else if(!active&&raf){cancelAnimationFrame(raf);raf=0;}},{threshold:.01});
    obs.observe(mobileHost);
  }
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&active&&!raf)raf=requestAnimationFrame(update);else if(document.visibilityState!=='visible'&&raf){cancelAnimationFrame(raf);raf=0;}});
  if(!('IntersectionObserver' in window)) raf=requestAnimationFrame(update);
})();
