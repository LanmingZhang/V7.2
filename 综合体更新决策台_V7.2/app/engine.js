/* Pure comparison and local ingestion. Missing metrics are excluded from each peer group. */
'use strict';
const Core=(()=>{
const categories=['儿童亲子','其他类型','文体娱','生活服务','零售','餐饮'];
const metrics=[
 ['A1','在营品牌','个'],['A2','一级业态重合度','%'],['A3','二级业态重合度','%'],['A4','品牌组合相似度','%'],
 ['B1','商业建筑面积','㎡'],['B2','项目范围面积','㎡'],['B3','项目开发强度','倍'],['B4','商业等级',''],['B5','最高体块高度¹','m'],['B6','入口候选','个'],
 ['C1','住宅用地覆盖率','%'],['C2','写字楼范围覆盖率','%'],['C3','绿地覆盖率','%'],['C4','水体覆盖率','%'],['C5','周边开发强度','倍'],['C6','机动车道路密度','km/km²'],['C7','地铁站与线路组合','组'],['C8','公交站原始点','个'],
 ['D1','商业目的地（含餐饮）','个'],['D2','体育目的地','个'],['D3','文化目的地','个'],['D4','开放空间','个'],
 ['Y1','周三日均人流密度','人/公顷'],['Y2','周六日均人流密度','人/公顷'],['Y3','周三人均停留','小时'],['Y4','周六人均停留','小时']
];
const grades=['国际级','市级','地区级','社区级'];
const valid=Number.isFinite;
function median(values){
 const v=values.filter(valid).sort((a,b)=>a-b),n=v.length;
 return n?(v[(n-1)>>1]+v[n>>1])/2:null;
}
const getGrade=(m,extra)=>extra?.[m.id]?.grade||m.grade;
const values=(m,s,extra)=>[...m.fixed.slice(0,7),getGrade(m,extra),...m.fixed.slice(8),...m.around[s],...(extra?.[m.id]?.y||m.y)];
function summarize(data,m,s=0,extra=null){
 const grade=getGrade(m,extra);
 const peers=data.filter(p=>p.id!==m.id&&getGrade(p,extra)===grade);
 const ref=peers.map(p=>values(p,s,extra)),own=values(m,s,extra);
 function column(v,arr){
  const ok=arr.filter(valid),med=median(ok);
  return {v,med,n:ok.length,d:valid(v)&&valid(med)?v-med:null,max:Math.max(0,...ok,valid(v)?v:0)};
 }
 const stats=own.map((v,i)=>column(v,ref.map(x=>x[i])));
 const mix=m.mix.map((v,i)=>({...column(v,peers.map(x=>x.mix[i])),i}));
 const gap=mix.filter(x=>valid(x.d)&&x.i!==1).sort((x,y)=>x.d-y.d);
 const low=gap[0],high=gap.at(-1);
 const mode=extra?'临时导入':'Demo80';
 return {m,s,peers,grade,stats,mix,low,high,mode,custom:!!extra,km:s?5:1};
}
const fmt=(v,p=1)=>valid(v)?v.toLocaleString('zh-CN',{minimumFractionDigits:p,maximumFractionDigits:p}):'—';
const signed=(d,p=1)=>!valid(d)?'—':(d>0?'+':d<0?'−':'')+fmt(Math.abs(d),p);
const pp=d=>!valid(d)?'暂无参照':(Math.abs(d)<0.0005?'与同级接近':(d>0?'高出 ':'低于 ')+fmt(Math.abs(d)*100)+' 个百分点');
function show(n,v,withUnit=true){
 if(n===7)return v;
 if(!valid(v))return '—';
 const u=metrics[n][2];
 const p=u==='%'?(n===3?2:1):u==='人/公顷'?1:['倍','km/km²','小时'].includes(u)?2:Number.isInteger(v)?0:1;
 return fmt(u==='%'?100*v:v,p)+(withUnit?(u==='%'?'%':' '+u):'');
}
function parseCsv(text,data){
 const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(s=>s.trim());
 const read=line=>line.split(',').map(v=>v.trim().replace(/^"([^"]*)"$/,'$1'));
 if(read(lines.shift()||'').join(',')!=='mall_uid,grade,Y1,Y2,Y3,Y4')throw Error('表头应与模板完全一致。');
 const ids=new Set(data.map(m=>m.id)),output=Object.create(null);
 const counts=[0,0,0,0];let filled=0;
 for(let i=0;i<lines.length;i++){
  const fields=read(lines[i]),[id,grade,...ys]=fields;
  if(fields.length!==6||!ids.has(id)||output[id])throw Error('第 '+(i+2)+' 行列数、主键或重复记录有误。');
  if(grade&&!grades.includes(grade))throw Error(id+' 的分级不在指定四档内。');
  if(grade)filled++;
  const y=ys.map((s,j)=>{
   if(!s)return null;
   const v=Number(s);
   if(!/^\d+(\.\d+)?$/.test(s)||!valid(v)||v<0||(j>=2&&v>24))throw Error(id+' 的 Y'+(j+1)+' 数值无效，停留时间单位为小时。');
   counts[j]++;return v;
  });
  output[id]={grade,y};
 }
 if(Object.keys(output).length!==ids.size)throw Error('请保留模板全部 '+ids.size+' 家，暂缺指标留空。');
 if(filled!==0&&filled!==ids.size)throw Error('分级需全填或全空，避免混用两套等级。');
 if(filled&&grades.some((g,i)=>Object.values(output).filter(x=>x.grade===g).length!==[14,22,22,22][i]))throw Error('四档数量与研究方案不符，请核对国际、市、地区、社区四级的 14 / 22 / 22 / 22 家。');
 if(!filled&&!counts.some(Boolean))throw Error('模板尚未填写。');
 return {data:output,counts,filled};
}
return {categories,metrics,grades,summarize,median,valid,fmt,pp,signed,show,parseCsv,getGrade,values};
})();
if(typeof module!=='undefined')module.exports=Core;