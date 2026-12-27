
// Only load the 3D engine on devices where the animated experience makes sense.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const compact=matchMedia('(max-width: 750px), (pointer: coarse)');
const constrained=Boolean(navigator.connection?.saveData) ||
  (navigator.deviceMemory != null && navigator.deviceMemory <= 4) ||
  (navigator.hardwareConcurrency != null && navigator.hardwareConcurrency <= 2);
const root=document.getElementById('js-chrome');
const hero=root.querySelector('.hero');
const art=root.querySelector('.art');
const canvas=art.querySelector('.monogram');
const runway=root.querySelector('.hero-runway');
try {
  if (reduced.matches || compact.matches || constrained) {
    // The styled HTML monogram is the intentional lightweight fallback.
    art.classList.add('lightweight');
  } else {
  const [THREE, {RoomEnvironment}]=await Promise.all([
    import('./vendor/three.module.js'), import('./vendor/RoomEnvironment.js')
  ]);
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.25));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.25;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(42,1,.1,140);
  camera.position.z=8;
  const environment=new RoomEnvironment();
  for(const [color,x,y,z,w,h] of [
    [0x9dddda,-3.8,1.3,2.3,1.7,4.9],
    [0xff9b3e,3.6,-1.8,2.5,2.4,3.1],
    [0xf4f4e9,0,4.4,1.6,5.4,1.2]
  ]){
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));
    panel.position.set(x,y,z);
    panel.lookAt(0,0,0);
    environment.add(panel);
  }
  const pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(environment,.045).texture;
  environment.dispose();
  pmrem.dispose();
  const chrome=new THREE.MeshPhysicalMaterial({color:0xeff3f2,metalness:1,roughness:.16,clearcoat:1,clearcoatRoughness:.11,envMapIntensity:1.4});
  const lamp=new THREE.DirectionalLight(0xc8f7ff,2.7);
  lamp.position.set(-3,5,5);scene.add(lamp);
  const copper=new THREE.DirectionalLight(0xff8b59,3.4);
  copper.position.set(3,-2,2);scene.add(copper);
  const mark=new THREE.Group();
  scene.add(mark);
  const j=new THREE.Shape();
  j.moveTo(-1.63,1.15);j.lineTo(-.84,1.15);j.lineTo(-.84,-.26);
  j.bezierCurveTo(-.84,-1,-1.23,-1.19,-1.78,-1.19);
  j.bezierCurveTo(-2.18,-1.19,-2.42,-.96,-2.49,-.65);
  j.lineTo(-2.08,-.40);j.bezierCurveTo(-2,-.60,-1.89,-.67,-1.73,-.67);
  j.bezierCurveTo(-1.52,-.67,-1.44,-.54,-1.44,-.27);j.lineTo(-1.44,.61);j.lineTo(-1.63,.61);j.closePath();
  const s=new THREE.Shape();
  s.moveTo(.99,.87);s.bezierCurveTo(.72,1.14,.40,1.23,.03,1.17);
  s.bezierCurveTo(-.48,1.10,-.70,.80,-.65,.39);s.bezierCurveTo(-.62,.06,-.34,-.09,.10,-.19);
  s.bezierCurveTo(.39,-.26,.47,-.34,.46,-.47);s.bezierCurveTo(.43,-.68,.09,-.75,-.37,-.44);
  s.lineTo(-.69,-.85);s.bezierCurveTo(-.36,-1.16,.09,-1.27,.49,-1.14);
  s.bezierCurveTo(.89,-1.02,1.11,-.75,1.10,-.39);s.bezierCurveTo(1.09,.00,.79,.20,.35,.30);
  s.bezierCurveTo(.03,.36,-.07,.42,-.06,.54);s.bezierCurveTo(-.01,.72,.29,.71,.69,.51);s.closePath();
  for(const glyph of [j,s]){
    const geometry=new THREE.ExtrudeGeometry(glyph,{depth:.34,bevelEnabled:true,bevelSize:.10,bevelThickness:.11,bevelSegments:7,curveSegments:24});
    geometry.translate(.69,0,-.17);
    mark.add(new THREE.Mesh(geometry,chrome));
  }
  const points=new Float32Array(95*3);
  let seed=227;
  function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  for(let i=0;i<95;i++){
    points[3*i]=(random()-.5)*7.5;
    points[3*i+1]=(random()-.5)*4.1;
    points[3*i+2]=(random()-.5)*2.2;
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(points,3));
  const particles=new THREE.Points(geometry,new THREE.PointsMaterial({color:0xc1e2d3,size:.023,transparent:true,opacity:.58}));
  scene.add(particles);
  const anchors = [
    [0,0,7], [-.7,.05,5], [-3.3,.45,2.2], [-3.5,.6,-2.5],
    [.75,-.35,-17], [-.85,.25,-28], [.9,.15,-38],
    [-.75,-.3,-49], [0,.15,-60], [0,0,-70]
  ].map(point => new THREE.Vector3(...point));
  const route = new THREE.CatmullRomCurve3(anchors);
  const atmosphere = new Float32Array(920*3);
  for(let i=0;i<atmosphere.length;i+=3){
    atmosphere[i]=(random()-.5)*16;
    atmosphere[i+1]=(random()-.5)*10;
    atmosphere[i+2]=-random()*79;
  }
  const field=new THREE.BufferGeometry();
  field.setAttribute('position',new THREE.BufferAttribute(atmosphere,3));
  scene.add(new THREE.Points(field,new THREE.PointsMaterial({color:0x9be5d4,size:.032,opacity:.55,transparent:true})));
  const haze = new THREE.FogExp2(0x142122,.055);
  const gaze = new THREE.Vector3();
  let x=0,y=0,frame=0,timer=0,lastScroll=scrollY,velocity=0;
  let heroRange=1,remaining=1,scrollTarget=0,contextLost=false;
  function measure(){
    heroRange=Math.max(1,runway.offsetHeight-hero.offsetHeight);
    remaining=Math.max(1,document.documentElement.scrollHeight-innerHeight-heroRange);
    readScroll();
  }
  function readScroll(){
    const offset=Math.max(0,scrollY);
    scrollTarget=clamp(offset/heroRange)*.095+clamp(Math.max(0,offset-heroRange)/remaining)*.815;
  }
  const limited=()=>contextLost||reduced.matches||compact.matches||constrained;
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame=timer=0;
  }
  function queue(delay=0){
    if(document.hidden||limited()||frame||timer)return;
    // Avoid waking the compositor 60+ times a second, even on high refresh displays.
    timer=setTimeout(()=>{timer=0;frame=requestAnimationFrame(draw)},delay);
  }
  let progress=0, previousTime=0, pointerX=0, pointerY=0;
  const clamp=value=>Math.max(0,Math.min(1,value));
  function draw(now){
    frame=0;
    if(document.hidden||limited())return;
    const still=false;
    const time=now/1000;
    const target=scrollTarget;
    const delta = previousTime ? Math.min((now-previousTime)/1000,.12) : 1/60;
    previousTime=now;
    const damp=THREE.MathUtils.damp;
    const returning=target<progress;
    const eased=damp(progress,target,returning?2.8:4.8,delta);
    // Near the monogram, cap reverse travel to avoid sweeping the bevel across the viewport.
    progress=still?0:returning&&progress<.32?Math.max(eased,progress-.13*delta):eased;
    velocity=still?0:damp(velocity,Math.max(-1,Math.min(1,(scrollY-lastScroll)/Math.max(1,delta*1600))),5,delta);
    pointerX=damp(pointerX,still?0:x,5,delta);
    pointerY=damp(pointerY,still?0:y,5,delta);
    lastScroll=scrollY;
    route.getPoint(progress,camera.position);
    if(camera.aspect<.95)camera.position.z+=1.25*Math.max(0,1-progress*5);
    camera.position.x+=velocity*.19;
    camera.position.z+=Math.sin(progress*26)*.30*clamp(progress*10);
    route.getPoint(Math.min(1,progress+.06),gaze);
    gaze.x+=pointerX*.16;
    gaze.y+=velocity*.13+pointerY*.16;
    camera.lookAt(camera.position.x*.45 + pointerX*.12, gaze.y*.4, gaze.z);
    camera.rotateZ(Math.max(0,velocity)*.016);
    mark.position.set(camera.aspect<.95 ? .05 : camera.aspect*1.02,camera.aspect<.95 ? 1.2 : .12+Math.sin(time*.83)*.11,0);
    mark.rotation.set(.10+Math.sin(time*.77)*.13+pointerY*.38,
      -.33+Math.sin(time*.72)*.48+pointerX*.68,-.14+Math.sin(time*.51)*.045);
    mark.visible=progress<.27;
    chrome.transparent=true;
    chrome.opacity=1-THREE.MathUtils.smoothstep(progress,.095,.27);
    particles.rotation.y=time*.035;
    particles.position.y=Math.sin(time*.43)*.16;
    scene.fog = haze;
    renderer.render(scene,camera);
    art.classList.add('ready');
    const moving=Math.abs(progress-target)>.001 || Math.abs(velocity)>.01 ||
      Math.abs(pointerX-x)>.01 || Math.abs(pointerY-y)>.01;
    // Let the monogram breathe on the landing page; stop the expensive loop
    // once it is offscreen and the scroll-driven camera has settled.
    if(scrollTarget<.27||moving)queue(scrollTarget<.27?36:22);
  }
  function resize(){
    const {width,height}=art.getBoundingClientRect();
    if(!width||!height)return;
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    measure();
    stop();
    queue();
  }
  new ResizeObserver(resize).observe(art);
  new ResizeObserver(()=>{measure();queue()}).observe(root);
  addEventListener('scroll',()=>{readScroll();queue()},{passive:true});
  root.addEventListener('pointermove',event=>{
    if(limited()||event.pointerType!=='mouse')return;
    x=event.clientX/innerWidth-.5;
    y=event.clientY/innerHeight-.5;
    queue();
  });
  root.addEventListener('pointerleave',()=>{x=0;y=0;queue()});
  const preference=()=>{
    stop();
    art.classList.toggle('lightweight',limited());
    if(limited()) art.classList.remove('ready');
    else {previousTime=0;resize();}
  };
  reduced.addEventListener('change',preference);
  compact.addEventListener('change',preference);
  document.addEventListener('visibilitychange',()=>{
    stop();
    if(!document.hidden){previousTime=0;measure();queue();}
  });
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    contextLost=true;
    stop();
    art.classList.add('lightweight');
    art.classList.remove('ready');
  });
  canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;preference();});
  resize();
  }
}catch(error){
  console.debug('Chrome monogram uses the styled fallback',error);
}
