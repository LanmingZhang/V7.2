'use strict';
// Each storey consists of a recessed perimeter and a separate projecting slab.
// All z values are metres above the same datum. Slabs are inside the height budget.
const Floors=(()=>{
 const meshes=new WeakMap();
 // All massing uses the original green. Provenance belongs in the readout.
 const style=Object.freeze(['#174441','#23625c','#468f81','#64b29f','#91ddc8','#a2ead3']);
 // A schematic section clipped from the two opposing corners of a square.
 // Use a local diagonal frame so the portal really is hollow at every bearing.
 function worldFinance(b,z,opening,inset){
  const pts=b.poly[0][0],origin=pts.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]);
  const dx=pts[0][0]-pts[2][0],dy=pts[0][1]-pts[2][1],len=Math.hypot(dx,dy),ex=dx/len,ey=dy/len;
  const t=z/b.height,half=len/2-12*t**4-inset,depth=Math.min(half,3.6+(len/2-3.6)*(1-t**1.42)-inset);
  const edge=half-depth;
  const project=([u,v])=>[origin[0]+ex*u-ey*v,origin[1]+ey*u+ex*v];
  const end=[[edge,-depth],[half,0],[edge,depth]];
  if(opening){
   const gap=10.4+10.6*Math.min(1,Math.max(0,(z-444)/30))+inset;
   const wing=[[gap,-depth],...end,[gap,depth]];
   return [[wing.map(project)],[wing.map(([u,v])=>project([-u,-v]))]];
  }
  return [[[...end,...end.map(([u,v])=>[-u,-v])].map(project)]];
 }
 function build(id,b){
  if(meshes.has(b))return meshes.get(b);
  const n=b.floors,sw=id==='WS_10343'&&b.code==='B0610570',out=[];
  if(!Number.isInteger(n)||n<1||!b.height)return out;
  // A common podium is rendered once. Start the remaining storeys at its
  // exact roof elevation, keeping absolute heights and the SWFC portal fixed.
  const start=b.join?.levels??0,baseZ=b.join?.z??0;
  const level=i=>sw?(i<=96?baseZ+(439-baseZ)*(i-start)/(96-start):[444,459,474,482,492][i-97]):
   i===n?b.height:baseZ+(b.height-baseZ)*(i-start)/(n-start);
  if(start>=n||baseZ>=b.height)throw new Error('交接高度异常 '+id+'/'+b.code);
  for(let i=start;i<n;i++){
   const z0=level(i),z1=level(i+1),split=z1-Math.min(.86,.185*(z1-z0));
   const opening=sw&&i>=97&&i<99;
   const slice=(z,slab)=>sw?worldFinance(b,z,opening,slab?0:.46):slab?b.poly:(b.recess||RECESS[id][b.code]);
   out.push({z0,split,z1,wallBase:slice(z0,false),wallTop:slice(split,false),slabBase:slice(split,true),slabTop:slice(z1,true),opening});
  }
  if(out.at(-1).z1!==b.height)throw new Error('分层总高不符 '+id+'/'+b.code);
  meshes.set(b,out);return out
 }
 function blend(lo,hi,t){
  if(lo===hi||t>=1)return hi;
  return lo.map((p,k)=>p.map((r,j)=>r.map(([x,y],i)=>{
   const q=hi[k][j][i];return [x+(q[0]-x)*t,y+(q[1]-y)*t]
  })))
 }
 function panelPath(points){
  const path=new Path2D();
  for(const ring of points){path.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)path.lineTo(...ring[i]);path.closePath()}
  return path
 }
 function paint(g,local,b,id,progress,V,hit,queue){
  const layers=build(id,b);
  if(!layers.length)return null;
  const zMax=Math.min(b.height,(b.growTo||b.height)*progress);
  if(zMax<=layers[0].z0)return null;
  const sideHits=new Path2D(),roofs=[];
  const emit=(z,d,draw)=>queue?queue.push({z,d,draw}):draw();
  let tip=null,high=0;
  const screen=(shape,h)=>shape.map(r=>r.map(q=>local(q,h)));
  function band(lo,hi,z0,z1,slab,cap){
   if(zMax<=z0)return;
   const h=Math.min(z1,zMax),top=blend(lo,hi,(h-z0)/(z1-z0));
   for(let k=0;k<lo.length;k++){
    const base=screen(lo[k],z0),up=screen(top[k],h);
    const faces=[];
    for(let j=0;j<base.length;j++){
     const ring=base[j],upper=up[j];
     let winding=0;
     for(let i=0;i<ring.length;i++){
      const a=ring[i],d=ring[(i+1)%ring.length];
      winding+=a[0]*d[1]-d[0]*a[1];
     }
     const dir=(winding>0?1:-1)*(j===0?1:-1);
     for(let i=0;i<ring.length;i++){
      const next=(i+1)%ring.length,p=ring[i],q=ring[next],r=upper[next],s=upper[i];
      const dx=q[0]-p[0],dy=q[1]-p[1];
      if((dx*(s[1]-p[1])-dy*(s[0]-p[0]))*dir<=0)continue;
      const path=panelPath([dir>0?[p,q,r,s]:[q,p,s,r]]);
      const shade=(dx*dy>0?1:0)+(slab?2:0);
      faces.push({path,shade,d:p[1]+q[1]})
     }
    }
    for(const f of faces.sort((a,b)=>a.d-b.d)){
     emit((z0+h)/2,f.d,()=>{
      paintPath(g,f.path,style[f.shade],style[f.shade],.37);
      if(queue)hit.push([{solid:f.path},b]);else sideHits.addPath(f.path);
     })
    }
    // Storey tops remain visible in the recess, as do caps on the two portal piers.
    if(slab||cap||h===zMax){
     const roof=panelPath(up),end=h===zMax;
     emit(h,Infinity,()=>{
      paintPath(g,roof,end?style[4]:slab?style[3]:style[1],end?style[5]:slab?style[5]+'bc':null,end?.88:.42);
      if(queue)hit.push([roof,b]);else if(end)roofs.push(roof);
     })
    }
    if(h>high){high=h;tip=null}
    for(const p of up[0])if(!tip||p[1]<tip[1])tip=p;
   }
  }
  for(const layer of layers){
   if(layer.z0>=zMax)break;
   band(layer.wallBase,layer.wallTop,layer.z0,layer.split,false,false);
   band(layer.slabBase,layer.slabTop,layer.split,layer.z1,true,true);
  }
  if(!queue)hit.push([{solid:sideHits},b]);
  for(const roof of roofs)hit.push([roof,b]);
  return {high,tip}
 }
 return {paint,build,style}
})();
