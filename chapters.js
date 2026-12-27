// A closed glass-like ribbon, lit from two sides. Pointer motion changes the view.
const lens = document.querySelector('.lens');
const ctx = lens.getContext('2d');
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const smallScreen=matchMedia('(max-width: 750px), (pointer: coarse)');
const simpleMotion=()=>quiet.matches||smallScreen.matches||
  Boolean(navigator.connection?.saveData)||
  (navigator.deviceMemory!=null&&navigator.deviceMemory<=4)||
  (navigator.hardwareConcurrency!=null&&navigator.hardwareConcurrency<=2);
const tau = 2 * Math.PI;
const loops = simpleMotion()?64:88, sides = simpleMotion()?10:12;
const vertices = [];
for (let i = 0; i < loops; i++) {
  const a = i * tau / loops;
  for (let j = 0; j < sides; j++) {
    const b = j * tau / sides + a * 2;
    const dx=Math.cos(a), dy=.86*Math.cos(2*a), len=Math.hypot(dx,dy);
    vertices.push([1.35*Math.sin(a)-.155*Math.cos(b)*dy/len,
      .58*Math.sin(2*a)+.155*Math.cos(b)*dx/len,.24*Math.cos(a)+.155*Math.sin(b)]);
  }
}
let targetX = 0, targetY = 0, yaw = 0, pitch = 0, active = false, frame = 0;
let previousPointer=null;
const aboutPanel=lens.closest('.float-card');
aboutPanel.addEventListener('pointermove',e=>{
  if(simpleMotion()||e.pointerType!=='mouse')return;
  if(previousPointer){
    targetX+=(e.clientX-previousPointer.x)*.009;
    targetY+=(e.clientY-previousPointer.y)*.008;
  }
  previousPointer={x:e.clientX,y:e.clientY};
});
aboutPanel.addEventListener('pointerleave',()=>{previousPointer=null});
let lastPaint=0;
function paint(time) {
  frame=0;
  if(document.hidden||!active)return;
  if(!simpleMotion()&&lastPaint&&time-lastPaint<48){
    frame=requestAnimationFrame(paint);
    return;
  }
  lastPaint=time;
  const size=Math.min(simpleMotion()?420:620,Math.ceil(lens.clientWidth*Math.min(devicePixelRatio||1,1.25)));
  if (!size || !ctx) return;
  if(lens.width!==size){lens.width=size;lens.height=size}
  ctx.clearRect(0,0,size,size);
  yaw=simpleMotion()?0:yaw+(targetX-yaw)*.07;
  pitch=simpleMotion()?0:pitch+(targetY-pitch)*.07;
  const t=simpleMotion()?0:time*.00016;
  const ax=.16+Math.sin(t)*.16+pitch, ay=-.16+Math.sin(t*.85)*.26+yaw;
  const projected=vertices.map(([x,y,z])=>{
    const h=y*Math.cos(ax)-z*Math.sin(ax), d=y*Math.sin(ax)+z*Math.cos(ax);
    return [x*Math.cos(ay)+d*Math.sin(ay),h,d*Math.cos(ay)-x*Math.sin(ay)];
  });
  const faces=[];
  for(let i=0;i<loops;i++) for(let j=0;j<sides;j++){
    const at=(a,b)=>projected[(a%loops)*sides+b%sides];
    const quad=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
    faces.push({quad,z:quad.reduce((s,v)=>s+v[2],0)});
  }
  faces.sort((a,b)=>a.z-b.z);
  for(const {quad:q} of faces){
    const u=q[1].map((v,i)=>v-q[0][i]),v=q[3].map((k,i)=>k-q[0][i]);
    const nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0];
    const n=Math.hypot(nx,ny,nz)||1, reflect=(nx*.6+ny*.7+nz*.38)/n;
    const light=Math.exp(-((reflect-.45)**2)/.007), warm=Math.exp(-((reflect+.37)**2)/.045);
    const color='rgb('+[35+210*light+185*warm,51+195*light+89*warm,52+185*light+26*warm].map(Math.round).join(',')+')';
    ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=.7;ctx.beginPath();
    q.forEach(([x,y,z],i)=>{const scale=size*.32/(1-z*.10);ctx[i?'lineTo':'moveTo'](size*.5+x*scale,size*.5+y*scale)});
    ctx.closePath();ctx.fill();ctx.stroke();
  }
  if(active&&!simpleMotion()&&!document.hidden)frame=requestAnimationFrame(paint);
}
function restart(){cancelAnimationFrame(frame);frame=0;lastPaint=0;if(active&&!document.hidden)frame=requestAnimationFrame(paint)}
new IntersectionObserver(([e])=>{active=e.isIntersecting;restart()}).observe(lens);
new ResizeObserver(restart).observe(lens);quiet.addEventListener('change',restart);smallScreen.addEventListener('change',restart);document.addEventListener('visibilitychange',restart);

const routePath=document.querySelector('.journey-line path');
const routeSvg=routePath.ownerSVGElement;
const titles=[...document.querySelectorAll('.chapter-title')];
const routes=[];
let fadeTimer,routeFrame=0;
function drawRoute(){
  routeFrame=0;
  if(simpleMotion()) {routeSvg.classList.remove('moving');return;}
  const focus=scrollY+innerHeight*.65;
  for(const {path,start,end} of routes){
    const p=Math.max(0,Math.min(1,(focus-start)/(end-start)));
    path.style.strokeDasharray=p+' 2';
  }
}
addEventListener('scroll',()=>{
  if(simpleMotion())return;
  if(!routeFrame)routeFrame=requestAnimationFrame(drawRoute);
  routeSvg.classList.add('moving');
  clearTimeout(fadeTimer);
  fadeTimer=setTimeout(()=>routeSvg.classList.remove('moving'),180);
},{passive:true});
function layoutRoute(){
  if(simpleMotion()){routeSvg.classList.remove('moving');return;}
  const box=routeSvg.getBoundingClientRect();
  const points=titles.map(title=>{
    const range=document.createRange();range.selectNodeContents(title);
    const rect=range.getBoundingClientRect();
    return {left:rect.left-box.left,right:rect.right-box.left,y:rect.bottom-box.top+12};
  });
  routeSvg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
  routeSvg.replaceChildren();
  routes.length=0;
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1],right=i%2===0;
    const edge=box.width*(right?.976:.024),inside=box.width*(right?.90:.10);
    const start=right?a.right:a.left,end=right?b.right:b.left,h=b.y-a.y;
    const d=`M ${start} ${a.y} C ${edge} ${a.y} ${inside} ${a.y+h*.3} ${edge} ${a.y+h*.46}
       C ${edge+(right?1:-1)*18} ${a.y+h*.59} ${inside} ${a.y+h*.55} ${edge} ${a.y+h*.4}
       C ${inside} ${a.y+h*.66} ${edge} ${b.y} ${end} ${b.y} `;
    const path=routePath.cloneNode(false);
    path.setAttribute('d',d);
    routeSvg.append(path);
    routes.push({path,start:a.y,end:b.y});
  }
  drawRoute();
}
new ResizeObserver(layoutRoute).observe(document.querySelector('main'));
document.fonts.ready.then(layoutRoute);
quiet.addEventListener('change',layoutRoute);smallScreen.addEventListener('change',layoutRoute);
layoutRoute();

const panels=[...document.querySelectorAll('.float-card')];
function positionPanels(){
  for(const panel of panels){
    if(simpleMotion()){
      panel.style.setProperty('--panel-scale',1);
      panel.style.setProperty('--panel-angle','0deg');
      continue;
    }
    const r=panel.getBoundingClientRect();
    const offset=Math.max(-1,Math.min(1,(r.top+r.height/2-innerHeight/2)/innerHeight));
    panel.style.setProperty('--panel-scale',quiet.matches?1:1-.16*offset*offset);
    panel.style.setProperty('--panel-angle',(quiet.matches?0:offset*7)+'deg');
  }
}
for(const panel of panels){
  panel.addEventListener('pointermove',e=>{
    if(simpleMotion()||e.pointerType!=='mouse')return;
    const r=panel.getBoundingClientRect();
    panel.style.setProperty('--spot-x',(e.clientX-r.left)+'px');
    panel.style.setProperty('--spot-y',(e.clientY-r.top)+'px');
  });
}
let panelFrame=0;
function queuePanels(){if(!panelFrame)panelFrame=requestAnimationFrame(()=>{panelFrame=0;positionPanels()})}
addEventListener('scroll',()=>{if(!simpleMotion())queuePanels()},{passive:true});addEventListener('resize',queuePanels);
quiet.addEventListener('change',queuePanels);smallScreen.addEventListener('change',queuePanels);positionPanels();

for(const title of titles){
  const clear=()=>{
    title.style.removeProperty('--shine-x');
    title.style.removeProperty('--shine-y');
  };
  title.addEventListener('pointermove',e=>{
    if(simpleMotion()||e.pointerType!=='mouse')return;
    const r=title.getBoundingClientRect();
    title.style.setProperty('--shine-x',(e.clientX-r.left)+'px');
    title.style.setProperty('--shine-y',(e.clientY-r.top)+'px');
  });
  title.addEventListener('pointerleave',clear);
  title.addEventListener('pointercancel',clear);
  window.addEventListener('blur',clear);
  window.addEventListener('scroll',clear,{passive:true});
}
