'use strict';
const projects=window.STUDY, {fmt,show,metrics,valid,median,summarize,categories}=Core;
const one=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s));
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const topics=[
 ['建筑自身',[8,32,5,4,6,9,7]],
 ['商业配置',[0,30,31,26,28,29,27,1,2,3]],
 ['周边环境',[10,11,12,13,15,14]],
 ['交通与设施',[16,17,18,19,20,21]],
 ['住宅成交',[33,34,35]],
 ['人流与停留',[22,23,24,25]]
];
const names=[...metrics.map(t=>t[1].replace('¹','')),...categories.map(c=>c+'占比'),'候选基底面积','住宅成交中位价','住宅成交笔数','成交小区数'];
const lookupId=id=>projects.find(x=>x.id===id);
const get=(m,i,r,extra)=>i===32?FORMS[m.id].base:i>=33?PRICES[m.id][r][['med','n','communities'][i-33]]:i>=26?m.mix[i-26]:Core.values(m,r,extra)[i];
const units=[...metrics.map(t=>t[2]),...Array(6).fill('%'),'㎡','元/㎡','笔','个'];
const display=(i,v)=>i===7?v:!valid(v)?'—':i<26?show(i,v):i<32?fmt(v*100)+'%':fmt(v,[32,33].includes(i)?1:Number.isInteger(v)?0:1)+' '+units[i];
const pct=x=>fmt(100*x,1)+'%';
function quantile(sample,q){
 const ordered=sample.filter(valid).sort((x,y)=>x-y);
 if(!ordered.length)return null;
 const p=(ordered.length-1)*q,k=Math.floor(p);
 return ordered[k]+(ordered[Math.ceil(p)]-ordered[k])*(p-k);
}
function profile(m,r,extra){
 const z=summarize(projects,m,r,extra);
 z.stats=names.map((name,i)=>{
  const v=get(m,i,r,extra),peers=z.peers.map(p=>({m:p,v:get(p,i,r,extra)})).filter(d=>valid(d.v)).sort((a,b)=>a.v-b.v);
  const ref=peers.map(p=>p.v),med=median(ref),n=ref.length;
  return {i,name,v,med,n,peers,d:valid(v)&&n?v-med:null,q1:quantile(ref,.25),q3:quantile(ref,.75)};
 });
 z.price=PRICES[m.id][r];z.form=FORMS[m.id];return z;
}
function compareText(t){
 if(t.i===7)return '按当前商业等级选择参照项目';
 if(!valid(t.d))return '暂无足够数据进行比较';
 if(!t.d)return '与同级中位数相等';
 const diff=units[t.i]==='%'?fmt(Math.abs(t.d)*100,t.i===3?2:1)+' 个百分点':display(t.i,Math.abs(t.d));
 return '较同级中位数'+(t.d>0?'高 ':'低 ')+diff;
}
const domains=[
 {name:'商业同质化',ids:[1,2,3],up:true,definition:'逐项检查业态重合度和品牌相似度。某一项偏高，仍需核实项目是否服务相同客群。',verify:'核对高占比品类的头部品牌、价格带和主力店，访谈顾客选择本店的理由。'},
 {name:'聚人能力',ids:[22,23],definition:'对比两个样本日的日均人流密度。需结合项目边界和营业状态理解差异。',verify:'核查交通站点到各入口的绕行、可见性与实际开放时间，补充普通周的到访计数。'},
 {name:'留人能力',ids:[24,25],definition:'分日比较人均停留时长。短停可能来自通勤或目的明确的消费。',verify:'在餐饮、休憩区和主力店之间记录停步、跨层和离场行为，并询问离场原因。'}
];
function diagnostics(z){
 return domains.map((d,j)=>{
  const stats=d.ids.map(i=>z.stats[i]),ok=stats.filter(t=>valid(t.v)&&t.n>=5);
  const flagged=ok.filter(t=>d.up?t.v>t.q3:t.v<t.q1);
  const status=!z.custom&&z.m.id==='WS_269'&&j>0?'闭店期 · 待复测':!ok.length?stats.every(t=>!valid(t.v))?'待接入数据':'参照不足':flagged.length?(d.up?'相似度偏高':j===1?'密度偏低':'停留偏短'):ok.length<stats.length?'部分可比':'未触发筛查';
  const body=!z.custom&&z.m.id==='WS_269'&&j>0?'采样时闭店改造，数值仅存档，暂停经营判断。':flagged.length?flagged.map(t=>t.name+'为 '+display(t.i,t.v)+'，'+(d.up?'高于同级上四分位 ':'低于同级下四分位 ')+display(t.i,d.up?t.q3:t.q1)).join('。')+'。':
   !ok.length?'需有本店数值及至少 5 家有效同级参照，暂不判断。':ok.length+' 项可比指标均未越过当前筛查线。';
  return {...d,stats,ok,flagged:!z.custom&&z.m.id==='WS_269'&&j>0?[]:flagged,status,body};
 });
}
const boundaries='高于同级第 75 百分位提示相似度偏高，低于第 25 百分位提示人流密度或停留时长偏低。每项至少需要 5 家有效同级参照。分位线仅用于探索性筛查。';
const method='以同级其他项目为参照，按指标排除缺失、保留零值。品牌数据和 LBS 跨年，模型关联不能证明改造效果。';
const reviewCycle='先记录两个普通周的基线，再选择可撤回的单点试验。同日型、同时段对照，标记节庆、促销与天气差异，复核后决定保留、调整或撤回。';