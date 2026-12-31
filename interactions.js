// Share one motion policy across the independent page effects.
const portfolioReduced=matchMedia('(prefers-reduced-motion: reduce)');
const portfolioCompact=matchMedia('(max-width: 750px), (pointer: coarse)');
const portfolioStill=()=>portfolioReduced.matches||portfolioCompact.matches||
  Boolean(navigator.connection?.saveData)||
  (navigator.deviceMemory!=null&&navigator.deviceMemory<=4)||
  (navigator.hardwareConcurrency!=null&&navigator.hardwareConcurrency<=2);

(() => {
  const root=document.getElementById('js-chrome');
  const hero=root.querySelector('.hero');
  const fallback=root.querySelector('.fallback');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  hero.addEventListener('pointermove',event=>{
    if(portfolioStill()||event.pointerType!=='mouse')return;
    const r=hero.getBoundingClientRect();
    fallback.style.setProperty('--yaw',(-15+28*((event.clientX-r.left)/r.width-.5))+'deg');
    fallback.style.setProperty('--pitch',(10-20*((event.clientY-r.top)/r.height-.5))+'deg');
  });
  hero.addEventListener('pointerleave',()=>{
    fallback.style.removeProperty('--yaw');
    fallback.style.removeProperty('--pitch');
  });
})();


(() => {
  const canvas=document.querySelector('#js-chrome .globe');
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const radians=Math.PI/180;
  const point=(lat,lon)=>[Math.cos(lat*radians)*Math.sin(lon*radians),Math.sin(lat*radians),Math.cos(lat*radians)*Math.cos(lon*radians)];
  const chennai=point(13.08,80.27);
  const cities=[[51.51,-.13],[1.35,103.82],[25.20,55.27],[35.68,139.69]].map(([lat,lon])=>point(lat,lon));
  const continents=[
    [[-167,67],[-140,72],[-82,75],[-56,49],[-80,25],[-98,18],[-107,23],[-125,44]],
    [[-81,10],[-60,12],[-35,-5],[-48,-28],[-68,-55],[-76,-24]],
    [[-17,32],[8,37],[34,31],[52,12],[32,-34],[18,-35],[-4,4],[-17,15]],
    [[-10,37],[-10,55],[30,71],[102,77],[175,64],[143,43],[126,35],[112,19],[104,3],[93,21],[80,8],[69,24],[49,15],[35,33]],
    [[113,-21],[132,-12],[152,-23],[146,-39],[115,-34]], [[-55,60],[-73,78],[-22,83],[-34,65]]
  ];
  function onLand(x,y,polygon){
    let inside=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const [a,b]=polygon[i],[c,d]=polygon[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
    }
    return inside;
  }
  const dots=[];
  for(let latitude=-80;latitude<=82;latitude+=4){
    for(let longitude=-180;longitude<180;longitude+=4/Math.cos(latitude*radians)){
      if(continents.some(poly=>onLand(longitude,latitude,poly)))dots.push(point(latitude,longitude));
    }
  }
  let frame=0,visible=true,hover=0,targetHover=0,pointer=0,targetPointer=0,phase=0,lastTime=null,lastPaint=0;
  function draw(now){
    frame=0;
    if(document.hidden||!visible)return;
    if(!portfolioStill()&&lastPaint&&now-lastPaint<48){
      frame=requestAnimationFrame(draw);return;
    }
    lastPaint=now;
    const interval=lastTime===null?0:Math.min((now-lastTime)/1000,.05);
    lastTime=now;
    hover+=(targetHover-hover)*Math.min(1,interval*6);
    pointer+=(targetPointer-pointer)*Math.min(1,interval*5);
    if(!portfolioStill())phase+=interval*(1-hover*.78);
    const clock=portfolioStill()?0:now/1000;
    const angle=(-80.27+29*Math.sin(phase*.32)+pointer*21)*radians;
    const c=Math.cos(angle),s=Math.sin(angle);
    const project=([x,y,z])=>[74+58*(x*c+z*s),74-58*y,z*c-x*s];
    ctx.clearRect(0,0,148,148);
    for(const dot of dots){
      const [x,y,z]=project(dot);
      ctx.fillStyle=z>0?'rgba(195,234,214,'+(.22+.46*z)+')':'rgba(161,201,195,.095)';
      ctx.fillRect(x,y,1.7,1.7);
    }
    for(const city of cities){
      const angle=Math.acos(chennai.reduce((sum,n,i)=>sum+n*city[i],0));
      ctx.beginPath();
      let pen=false;
      for(let step=0;step<=30;step++){
        const t=step/30;
        const a=Math.sin((1-t)*angle)/Math.sin(angle),b=Math.sin(t*angle)/Math.sin(angle);
        const rise=1+.18*Math.sin(t*Math.PI);
        const [x,y,z]=project(chennai.map((value,i)=>(a*value+b*city[i])*rise));
        if(z<0){pen=false;continue;}
        if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y);
        pen=true;
      }
      ctx.strokeStyle='rgba(192,251,214,.56)';ctx.lineWidth=1.15;ctx.stroke();
    }
    const [x,y]=project(chennai);
    const pulse=portfolioStill()?.3:(clock*.63)%1;
    ctx.beginPath();ctx.arc(x,y,4+pulse*10,0,Math.PI*2);
    ctx.strokeStyle='rgba(213,255,188,'+(.85*(1-pulse))+')';ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.fillStyle='#d4ffbb';ctx.fill();
    if(visible&&!portfolioStill()&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  const hero=canvas.closest('.hero');
  hero.addEventListener('pointermove',event=>{
    if(portfolioStill()||event.pointerType!=='mouse')return;
    const rect=canvas.getBoundingClientRect();
    const x=event.clientX-(rect.left+rect.width/2);
    const y=event.clientY-(rect.top+rect.height/2);
    targetHover=Math.max(0,1-Math.hypot(x,y)/125);
    targetPointer=Math.max(-1,Math.min(1,x/90))*targetHover;
  });
  hero.addEventListener('pointerleave',()=>{targetHover=0;targetPointer=0;});
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    if(visible)draw(performance.now());
  }).observe(canvas);
  const restart=()=>{
    if(frame)cancelAnimationFrame(frame);
    frame=0;lastPaint=0;lastTime=null;
    if(portfolioStill()){hover=targetHover=pointer=targetPointer=phase=0;}
    if(visible&&!document.hidden)draw(performance.now());
  };
  reduced.addEventListener('change',restart);
  portfolioCompact.addEventListener('change',restart);
  document.addEventListener('visibilitychange',restart);
  draw(performance.now());
})();

(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const certificate = document.querySelector('.certificate');
  const visuals = [...document.querySelectorAll('.project-visual')];
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        if (!portfolioStill()) certificate.classList.add('reveal');
        observer.disconnect();
      }
    }, {threshold:.35});
    observer.observe(certificate);
  }
  let frame = 0;
  function update() {
    frame = 0;
    for (const visual of visuals) {
      const rect = visual.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) continue;
      const tilt = portfolioStill() ? 0 : (1 - (rect.top + rect.height / 2) / innerHeight * 2) * 12;
      visual.style.setProperty('--scroll-tilt', tilt + 'deg');
    }
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener('scroll',()=>{if(!portfolioStill())queue()},{passive:true});
  window.addEventListener('resize', queue);
  motion.addEventListener('change', queue);
  portfolioCompact.addEventListener('change',queue);
  queue();
})();

(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const runway = document.querySelector('.hero-runway');
  const hero = document.querySelector('.hero');
  const content = hero.querySelector('.content');
  const projects = [...document.querySelectorAll('.project')];
  const headings = [...document.querySelectorAll('.section h2')];
  const clamp = value => Math.max(0,Math.min(1,value));
  let pending = false;
  function render() {
    pending = false;
    const gap=runway.offsetHeight-hero.offsetHeight;
    const p = portfolioStill()||gap<=1 ? 0 : clamp(-runway.getBoundingClientRect().top / gap);
    content.style.opacity = 1-clamp(p*1.35);
    document.querySelector(".hero-foot").style.opacity=1-p;
    document.querySelector(".fallback").style.opacity=1-p;
    content.style.transform = 'translateY('+(-p*100)+'px)';
    for (const project of projects) {
      const rect = project.getBoundingClientRect();
      const entry = portfolioStill() ? 1 : clamp((innerHeight-rect.top)/(innerHeight*.8));
      const exit = portfolioStill() ? 0 : clamp(-rect.top/(rect.height*.8));
      const visual = project.querySelector('.project-visual');
      const copy = project.querySelector('.project-copy');
      if(!visual||!copy)continue;
      visual.style.transform = 'perspective(1200px) translateZ('+(-230*(1-entry)-exit*130)+'px) rotateY('+((1-entry)*24-exit*13)+'deg) scale('+(1-.1*(1-entry))+')';
      copy.style.transform = 'translateY('+((1-entry)*80-exit*35)+'px)';
      copy.style.opacity = .25+.75*entry;
    }
    for (const heading of headings) {
      const rect=heading.getBoundingClientRect();
      const entry=portfolioStill()?1:clamp((innerHeight-rect.top)/(innerHeight*.3));
      heading.style.transform='translateY('+((1-entry)*35)+'px)';
      heading.style.opacity=.15+.85*entry;
    }
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(render);}}
  addEventListener('scroll',()=>{if(!portfolioStill())queue()},{passive:true});
  addEventListener('resize',queue);
  reduced.addEventListener('change',queue);
  portfolioCompact.addEventListener('change',queue);
  render();
})();

(() => {
  const root=document.querySelector('#js-chrome');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const chapters=[...root.querySelectorAll('.section')];
  const targets=[...chapters,...root.querySelectorAll('.project')];
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      entry.target.classList.add('entered');
      observer.unobserve(entry.target);
    }
  },{threshold:.22});
  targets.forEach(chapter=>observer.observe(chapter));
  const canvas=document.createElement('canvas');
  canvas.className='cursor-ripple';
  canvas.setAttribute('aria-hidden','true');
  root.prepend(canvas);
  const context=canvas.getContext('2d');
  if(!context)return;
  const text=[...root.querySelectorAll('h1, h2, h3, p, nav a, .links a:not(.button), .education span, .place span, footer a, .logotype, .project-object span, .project-object code')];
  for(const button of root.querySelectorAll('.button')){
    if(button.children.length)continue; // Preserve any authored icons and nested labels.
    const label=document.createElement('span');
    label.textContent=button.textContent;
    button.replaceChildren(label);
    label.classList.add('button-label');
    text.push(label);
  }
  // Avoid forcing transparent clipped text in the lightweight view.
  function syncSpectral(){
    text.forEach(element=>element.classList.toggle('spectral-text',!portfolioStill()));
  }
  syncSpectral();portfolioReduced.addEventListener('change',syncSpectral);
  portfolioCompact.addEventListener('change',syncSpectral);
  // A continuous, distance-bounded wake. Interpolating pointer samples avoids
  // gaps or sudden resets when a mouse traverses most of the screen at once.
  const points=[];
  const trailLength=480, sampleStep=9, maxPoints=74, life=950;
  let frame=0,lastDraw=0;
  function clearTrail(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;lastDraw=0;points.length=0;
    context.clearRect(0,0,canvas.width,canvas.height);
  }
  function resize(){
    clearTrail();
    canvas.width=portfolioStill()?1:innerWidth;canvas.height=portfolioStill()?1:innerHeight;
  }
  function appendPoint(x,y,now){
    const last=points.at(-1);
    if(!last||now-last.time>life){
      points.length=0;points.push({x,y,time:now});return;
    }
    const dx=x-last.x,dy=y-last.y,distance=Math.hypot(dx,dy);
    if(distance<2)return;
    // For extreme jumps only bridge the newest visible span; never drop the
    // complete trail. Even a single fast event creates a continuous curve.
    const span=Math.min(distance,trailLength);
    const steps=Math.max(1,Math.ceil(span/sampleStep));
    if(distance>trailLength)points.length=0;
    for(let i=0;i<=steps;i++){
      const t=1-(span/distance)*(1-i/steps);
      if(i===0&&distance<=trailLength)continue;
      points.push({x:last.x+dx*t,y:last.y+dy*t,time:now});
    }
    let length=0;
    for(let i=points.length-1;i>0;i--){
      length+=Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
      if(length>trailLength){points.splice(0,i);break;}
    }
    if(points.length>maxPoints)points.splice(0,points.length-maxPoints);
  }
  function draw(now){
    frame=0;
    if(portfolioStill()||document.hidden){clearTrail();return;}
    if(lastDraw&&now-lastDraw<24){frame=requestAnimationFrame(draw);return;}
    lastDraw=now;
    context.clearRect(0,0,canvas.width,canvas.height);
    while(points.length&&now-points[0].time>life)points.shift();
    if(points.length<2){points.length=0;lastDraw=0;return;}
    const age=now-points.at(-1).time;
    const alpha=Math.pow(Math.max(0,1-age/life),1.25);
    context.lineCap='round';context.lineJoin='round';
    for(const side of [-1,1]){
      const color=side<0?'#91eceb':'#ffc183';
      context.beginPath();
      const edge=points.map((p,i)=>{
        const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
        const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)||1;
        const t=i/(points.length-1);
        const width=side*Math.pow(Math.sin(t*Math.PI),.75)*(13+4*Math.sin(now*.006+t*5));
        return {x:p.x-dy/length*width,y:p.y+dx/length*width};
      });
      context.moveTo(edge[0].x,edge[0].y);
      for(let i=1;i<edge.length-1;i++){
        const p=edge[i],n=edge[i+1];
        context.quadraticCurveTo(p.x,p.y,(p.x+n.x)/2,(p.y+n.y)/2);
      }
      const head=edge.at(-1);
      context.lineTo(head.x,head.y);
      context.strokeStyle=color;context.shadowColor=color;context.shadowBlur=10;
      context.globalAlpha=.22*alpha;context.lineWidth=9;context.stroke();
      context.globalAlpha=.80*alpha;context.lineWidth=3.6;context.stroke();
    }
    context.shadowBlur=0;context.globalAlpha=1;frame=requestAnimationFrame(draw);
  }
  addEventListener('pointermove',e=>{
    if(portfolioStill()||e.pointerType!=='mouse')return;
    const now=performance.now(),samples=e.getCoalescedEvents?.()||[];
    for(const p of samples)appendPoint(p.clientX,p.clientY,now);
    appendPoint(e.clientX,e.clientY,now);
    if(points.length>=2&&!frame)frame=requestAnimationFrame(draw);
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTrail()});
  resize();addEventListener('resize',resize);
  reduced.addEventListener('change',resize);portfolioCompact.addEventListener('change',resize);
})();

// Magnetic halo: decorative only; the real pointer and hit targets never move.
(() => {
  const root = document.querySelector('#js-chrome');
  if (!root) return;
  const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const targets = [...root.querySelectorAll('a[href]:not(.skip), button:not([disabled])')];
  const halo = document.createElement('div');
  halo.className = 'magnetic-cursor';
  halo.setAttribute('aria-hidden', 'true');
  document.body.append(halo);

  const enabled = () => fine.matches && !portfolioStill() && !document.hidden;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  let x = 0, y = 0, active = false, pressed = false, frame = 0, last = 0;
  let current = {x:0, y:0, w:34, h:34, radius:17};
  let goal = {...current};
  function hit(element) {
    return element?.closest('a[href]:not(.skip), button:not([disabled])');
  }
  function findTarget() {
    const direct = hit(document.elementFromPoint(x, y));
    if (direct && targets.includes(direct)) return direct.getBoundingClientRect();
    let best = null, distance = 20;
    for (const target of targets) {
      const r = target.getBoundingClientRect();
      if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight ||
          r.right < 0 || r.left > innerWidth) continue;
      const dx = x - clamp(x, r.left, r.right);
      const dy = y - clamp(y, r.top, r.bottom);
      const d = Math.hypot(dx, dy);
      if (d >= distance) continue;
      // Ignore covered/off-screen elements and sticky content underneath other sections.
      const cx = clamp(x, Math.max(r.left + 1, 0), Math.min(r.right - 1, innerWidth - 1));
      const cy = clamp(y, Math.max(r.top + 1, 0), Math.min(r.bottom - 1, innerHeight - 1));
      if (hit(document.elementFromPoint(cx, cy)) !== target) continue;
      best = r; distance = d;
    }
    return best;
  }
  function update() {
    const r = findTarget();
    const size = pressed ? 27 : 34;
    if (r) {
      const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
      goal = {x:cx + clamp((x - cx) * .12, -9, 9),
        y:cy + clamp((y - cy) * .15, -6, 6),
        w:r.width + (pressed ? 4 : 14), h:r.height + (pressed ? 4 : 14),
        radius:Math.min(30, (r.height + 14) / 2)};
    } else {
      goal = {x, y, w:size, h:size, radius:size / 2};
    }
    halo.classList.toggle('is-magnetized', Boolean(r));
    if (!frame) {last = 0; frame = requestAnimationFrame(draw);}
  }
  function draw(now) {
    frame = 0;
    if (!active || !enabled()) {reset(); return;}
    const factor = 1 - Math.exp(-Math.min(last ? now - last : 16, 50) / 48);
    last = now;
    let settling = false;
    for (const key of Object.keys(goal)) {
      current[key] += (goal[key] - current[key]) * factor;
      if (Math.abs(goal[key] - current[key]) > .2) settling = true;
      else current[key] = goal[key];
    }
    halo.style.width = current.w + 'px';
    halo.style.height = current.h + 'px';
    halo.style.borderRadius = current.radius + 'px';
    halo.style.transform = 'translate3d(' + current.x + 'px,' + current.y + 'px,0) translate(-50%,-50%)';
    halo.classList.add('is-visible');
    if (settling) frame = requestAnimationFrame(draw);
  }
  function reset() {
    active = pressed = false;
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    halo.classList.remove('is-visible', 'is-magnetized');
  }
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !enabled()) {reset(); return;}
    x = event.clientX; y = event.clientY;
    if (!active) {current = {x, y, w:34, h:34, radius:17}; active = true;}
    update();
  }, {passive:true});
  window.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && active) {pressed = true; update();}
  }, {passive:true});
  window.addEventListener('pointerup', () => {if (active) {pressed = false; update();}}, {passive:true});
  window.addEventListener('pointercancel', reset);
  document.addEventListener('pointerout', event => {if (!event.relatedTarget) reset();});
  window.addEventListener('blur', reset);
  window.addEventListener('scroll', () => {if (active) update();}, {passive:true});
  window.addEventListener('resize', reset);
  document.addEventListener('visibilitychange', reset);
  [fine, portfolioReduced, portfolioCompact].forEach(query => query.addEventListener('change', reset));
})();
