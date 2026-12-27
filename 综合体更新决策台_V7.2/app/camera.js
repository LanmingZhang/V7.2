'use strict';
function createCamera(canvas,paint,hover,choose,interrupt){
 const V={w:0,h:0,x:0,y:0,a:0,tilt:0,pivot:0,k:1},clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const samples=projects.map(p=>p.xy);
 const [minX,maxX,minY,maxY]=[0,1].flatMap(n=>[Math.min(...samples.map(x=>x[n])),Math.max(...samples.map(x=>x[n]))]);
 const fit=()=>Math.min((V.w-92)/(maxX-minX),(V.h-(V.h<400?120:186))/(maxY-minY));
 let frame=0,gesture=null,touches=new Map(),dual=null;
 function queue(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})}
 function project([x,y],height=0){
  const u=(x-V.x)*V.k,v=(y-V.y)*V.k,cos=Math.cos(V.a),sin=Math.sin(V.a);
  return [V.w/2+u*cos-v*sin,V.h/2+(u*sin+v*cos)*Math.cos(V.tilt)+(V.pivot-height)*V.k/5*Math.sin(V.tilt)];
 }
 function inverse(dx,dy){
  const x=dx/V.k,y=dy/V.k/Math.cos(V.tilt),cos=Math.cos(V.a),sin=Math.sin(V.a);
  return [x*cos+y*sin,y*cos-x*sin];
 }
 function constrain(){
  V.x=clamp(V.x,-9500,10800);V.y=clamp(V.y,-9300,11000);
  V.tilt=clamp(V.tilt,0,1.19);V.k=clamp(V.k,Math.max(.006,fit()*.72),39);queue()
 }
 const fullView=()=>({x:(minX+maxX)/2,y:(minY+maxY)/2,k:Math.max(.008,fit()),a:0,tilt:0,pivot:0});
 function overview(){
  Object.assign(V,fullView());
  constrain();
 }
 function zoom(f,x=V.w/2,y=V.h/2){
  const a=inverse(x-V.w/2,y-V.h/2);
  V.k=clamp(V.k*f,Math.max(.006,fit()*.72),39);
  const b=inverse(x-V.w/2,y-V.h/2);
  V.x+=a[0]-b[0];V.y+=a[1]-b[1];constrain();
 }
 function anchor(p,x,y){
  const [dx,dy]=inverse(x-V.w/2,y-V.h/2-V.pivot*V.k/5*Math.sin(V.tilt));
  V.x=p[0]-dx;V.y=p[1]-dy;constrain()
 }
 function resize(){
  const initial=!V.w,all=!initial&&V.k<=fit()*1.05&&V.tilt===0&&V.a===0;
  const rect=canvas.getBoundingClientRect(),ratio=Math.min(2,window.devicePixelRatio||1);
  if(!rect.width||!rect.height)return;
  if(!initial&&V.w===rect.width&&V.h===rect.height&&V.dpr===ratio)return;
  V.w=rect.width;V.h=rect.height;
  canvas.width=Math.round(V.w*ratio);canvas.height=Math.round(V.h*ratio);
  V.dpr=ratio;
  if(initial||all)overview();else constrain();
 }
 const obs=new ResizeObserver(resize);obs.observe(canvas);resize();
 const pos=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
 const pinch=()=>{const [a,b]=[...touches.values()];return {len:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1])),angle:Math.atan2(b[1]-a[1],b[0]-a[0]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}};
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.button!==1)return;
  e.preventDefault();interrupt();canvas.setPointerCapture(e.pointerId);hover(null);
  const [x,y]=pos(e);
  if(e.pointerType==='touch'){touches.set(e.pointerId,[x,y]);if(touches.size>=2){dual=pinch();gesture=null;return}}
  gesture={id:e.pointerId,rotate:e.button===1,x,y,origin:{...V},moved:false};
  canvas.style.cursor=e.button===1?'move':'grabbing';
 });
 canvas.addEventListener('pointermove',e=>{
  const [x,y]=pos(e);
  if(touches.has(e.pointerId))touches.set(e.pointerId,[x,y]);
  if(dual&&touches.size>=2){const b=pinch();V.a+=b.angle-dual.angle;zoom(b.len/dual.len,b.x,b.y);dual=b;return}
  if(!gesture){if(!e.buttons)hover([x,y]);return}
  if(gesture.id!==e.pointerId)return;
  const dx=x-gesture.x,dy=y-gesture.y,o=gesture.origin;
  if(Math.hypot(dx,dy)>3)gesture.moved=true;
  if(!gesture.moved)return;
  if(gesture.rotate){V.a=o.a+dx*.008;V.tilt=o.tilt-dy*.006}
  else{const [px,py]=inverse(dx,dy);V.x=o.x-px;V.y=o.y-py}
  constrain()
 });
 function release(e){
  const g=gesture;
  if(e?.pointerId!=null)touches.delete(e.pointerId);else touches.clear();
  if(touches.size<2)dual=null;
  if(!g||!e||e.pointerId===g.id){gesture=null;canvas.style.cursor='grab'}
  if(g&&e?.type==='pointerup'&&g.id===e.pointerId&&!g.rotate&&!g.moved){
   const [x,y]=pos(e);if(Math.hypot(x-g.x,y-g.y)<5)choose(x,y);
  }
 }
 canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
 canvas.addEventListener('lostpointercapture',release);window.addEventListener('blur',()=>release());
 canvas.addEventListener('pointerleave',()=>{if(!gesture)hover(null)});
 for(const name of ['mousedown','auxclick'])canvas.addEventListener(name,e=>{if(e.button===1)e.preventDefault()});
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(gesture)return;interrupt();hover(null);zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?18:1),-160,160)*.0023),...pos(e))},{passive:false});
 canvas.addEventListener('keydown',e=>{
  interrupt();const keys={ArrowLeft:[-75,0],ArrowRight:[75,0],ArrowUp:[0,-75],ArrowDown:[0,75]};
  if(e.key in keys){const [x,y]=inverse(...keys[e.key]);V.x+=x;V.y+=y;constrain()}
  else if(e.key==='+'||e.key==='=')zoom(1.5);else if(e.key==='-')zoom(1/1.5);
  else if(e.key==='Home')overview();else return;e.preventDefault();
 });
 return {V,project,inverse,overview,fullView,zoom,anchor,queue,constrain};
}
