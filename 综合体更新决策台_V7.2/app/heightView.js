'use strict';
// Display-only. Do not change FORMS, computed areas or machine-learning inputs.
const HeightView=(()=>{
 const cache=new Map(),volumetric=k=>[4,6,8].includes(k);
 const metres=h=>Number(h.toFixed(2))+' m';
 function get(m,original=false){
  const id=m.id,key=id+'/'+original;
  if(cache.has(key))return cache.get(key);
  const f=FORMS[id],r=HEIGHT_AUDIT[id],h=m.fixed[8];
  if(!r||r.high!==h||h!==f.high)throw new Error(id+' 高度表版本不一致');
  let parts=f.parts.slice();
  if(!original)parts=parts.map(b=>{
   const t=r.supp?.[b.code];
   if(!t)return b;
   return {...b,...t,poly:r.cuts?.[b.code]||b.poly,assumed:true,
    label:b.code+' · '+t.desc+(t.floors===1?' · 仅示位置':' · '+metres(t.height)+' · 待核')};
  });
  if(!original&&r.podium){
   // Reference podium floor counts have their own provenance. Do not divide a
   // maximum-area proxy height by 4.5 to generate a fictional storey count.
   parts=parts.map(b=>b.proxy?{...b,proxy:false,podium:true,floors:r.podium,height:r.podium*4.5,
    label:'裙房示意 · '+b.code+' · '+metres(r.podium*4.5)+' · 分片归属待核'}:b)
  }
  if(!original&&r.targets){
   for(const t of r.targets){
    const found=parts.findIndex(b=>b.code===t.code),prior=parts[found];
    const label=r.kind==='资料高度'?'资料高度':r.kind==='裙房估高'?'裙房估高':'塔楼估高';
    const layer={...prior,proxy:false,external:!!t.external,desc:t.desc,code:t.code,poly:t.poly||prior.poly,height:t.height,highlight:true,documented:r.kind==='资料高度',
     floors:t.floors,
     label:t.code+' · '+(t.desc||label)+' '+metres(t.height)+' · 轮廓示意'+(prior?.height?' · 原 '+metres(prior.height):'')};
    if(prior)parts[found]=layer;else parts.push(layer);
   }
  }
  if(!original&&r.cuts)parts=parts.map(b=>r.cuts[b.code]?{...b,poly:r.cuts[b.code]}:b);
  const junction=!original&&JUNCTIONS[id];
  if(junction){
   const byCode=new Map(parts.map(b=>[b.code,b]));
   const growth=new Map();
   for(const [code,j] of Object.entries(junction.joins)){
    const low=byCode.get(j.base),top=byCode.get(code);
    if(!low||!top||low.height!==j.z||low.floors!==j.levels)throw new Error('交接数据不匹配 '+id+'/'+code);
    // A common rising elevation prevents towers from appearing before the roof.
    growth.set(j.base,Math.max(growth.get(j.base)||0,top.height));
   }
   parts=parts.map(b=>{
    const join=junction.joins[b.code];
    if(join)return {...b,join,poly:join.poly||b.poly,growTo:growth.get(join.base)};
    if(growth.has(b.code))return {...b,...junction.bases[b.code],growTo:growth.get(b.code),
      label:b.code+' · 共用基座 · '+metres(b.height)+' · 仅作体量示意'};
    return b;
   })
  }
  parts.sort((a,b)=>(a.height||0)-(b.height||0));
  // The roof of the last rendered slab is the only elevation used for the audit.
  // The legacy switch also has undivided prisms from the maximum-area proxy.
  const solids=parts.filter(b=>b.poly.length&&b.height);
  if(!original&&parts.some(b=>b.poly.length&&(!b.floors||!b.height)))throw Error(id+' 有效分片未生成体量');
  const roof=b=>b.floors?Floors.build(id,b).at(-1)?.z1:original?b.height:NaN;
  const physical=Math.max(...solids.map(roof)),maxH=physical;
  const inside=Math.max(...solids.filter(b=>!b.external).map(roof));
  if(maxH!==(original?r.old:h)||inside!==(original?r.old:r.inside??h))throw new Error(id+' 三维实体屋面高度不符');
  const view={parts,maxH,physical,inside,r,original};
  cache.set(key,view);return view;
 }
 function note(m){
  const r=HEIGHT_AUDIT[m.id],src=r.kind==='资料高度'?r.source.replace('包内资料','资料高度'):r.storeys+' 层 × 4.5 m 估算';
  if(r.external)return '界内最高 '+metres(r.inside)+'，界外'+(m.id==='WS_3402'?'酒店':'办公楼')+'作表高参照。机器学习另取 '+m.b5+' 米。';
  return src+'。'+(r.added?'补绘 '+r.added+' 片，分栋层数待核。':r.targets?'按候选轮廓示意。':'与最高分片一致。')+'机器学习另取 '+m.b5+' 米。';
 }
 function details(m){
  const r=HEIGHT_AUDIT[m.id],v=get(m),e=r.kind==='资料高度'?'':'，按每层 4.5 米估算';
  return '<p>BC 表记录为“'+esc(r.source)+'”'+e+'。界内模型最高 '+metres(v.inside)+'。'+
    (r.external?'另绘界外参照 '+metres(v.maxH)+'。':'')+esc(r.note)+'</p>'+
    '<p>界内 '+v.parts.filter(b=>b.floors&&!b.external).length+' 个体块。'+(r.added?'本轮补绘原平面 '+r.added+' 片。':'')+
    (r.supp?'缺逐栋层数时参考项目裙房或低区层数。':'')+(r.placeholders?'其中 '+r.placeholders+' 片仅作单层占位，实际高度未知。':'')+
    (JUNCTIONS[m.id]?'塔楼与基座重合的楼层只绘一次。':'')+'仅供体量示意，未改变基底、开发强度及机器学习输入。</p>'+
    '<a class="auditLink" href="三维高度核查.html#'+m.id+'" target="_blank" rel="noopener">打开 80 家核查清单 ↗</a>';
 }
 function title(v){
  if(v.original)return (v.r.proxy?'原最大面参考':'原分片最高');
  if(v.r.external)return '界外参照';
  if(v.r.kind==='资料高度')return v.r.targets.length>1?'双塔各约':'塔楼约';
  if(v.r.kind==='裙房估高')return '裙房估高';
  if(v.r.old===v.r.high)return '分片估高';
  if(v.r.targets)return '候选楼估高';
  return '分片估高';
 }
 return {get,metres,note,details,title,volumetric};
})();

function heightScale(g,V,peak,h,tone){
 if(V.tilt<.11||!peak)return;
 const per=V.k*Math.sin(V.tilt)/5,H=per*h;
 if(H<76||V.h<355||V.w<426)return;
 const y=peak[1],bottom=y+H,x=V.w>570?78:59;
 if(y<89||bottom>V.h-65||peak[0]<x+45)return;
 g.save();
 g.shadowColor='#071822';g.shadowBlur=4;
 stroke(g,[x,y],[x,bottom],'#a1bec6aa');
 const step=[1,2,5,10,20,25,50,100,200,500].find(v=>v*per>=43)||500;
 for(let v=0;v<h;v+=step){
  const yy=bottom-per*v;
  if(yy-y<23)continue;
  stroke(g,[x-4,yy],[x+4,yy],'#aac3c9');textAt(g,String(v),x-10,yy,mist,11,'right')
 }
 stroke(g,[x-5,y],[x+5,y],tone,1.4);
 textAt(g,HeightView.metres(h),x-9,y,tone,11,'right',true);
 g.setLineDash([2,5]);stroke(g,[x+9,y],peak,tone+'73',.9);
 g.restore();
}
