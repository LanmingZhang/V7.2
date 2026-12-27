/* V7 | Independent category screening. Model outputs are read-only. */
'use strict';
window.Shop7=(()=>{
// Keyed by the model code and exact secondary categories, not by row position.
const routes={
 D1:{补足:['配套零售','超市','其它生活服务','中式餐饮','休闲餐饮'],借势:['儿童游乐','娱乐休闲','其它生活服务']},
 D2:{补足:['体育运动'],借势:['配套零售','休闲餐饮']},
 D3:{补足:['文化艺术','教育培训'],借势:['时尚生活','配套零售','休闲餐饮']},
 D4:{补足:['娱乐休闲','儿童游乐'],借势:['配套零售','休闲餐饮']},
 C1:{借势:['儿童教育','儿童服务','儿童游乐','儿童零售','超市','其它生活服务']},
 C2:{借势:['中式餐饮','休闲餐饮','其它生活服务']},
 C3:{借势:['配套零售','休闲餐饮']},
 C7:{借势:['配套零售','休闲餐饮','其它生活服务']},
 C8:{借势:['配套零售','休闲餐饮','其它生活服务']}
};
const links={
 D1:['补充周边较少的购物、餐饮或生活服务','为到周边消费的人提供另一站活动或服务'],
 D2:['补充运动场所和课程','为运动人群提供用品或餐饮配套'],
 D3:['补充文化活动和学习场所','为参加文化活动的人提供文创零售或餐饮'],
 D4:['提供室内休闲活动，不能替代公共空间','为户外活动人群提供用品或餐饮'],
 C1:[null,'为周边居民提供家庭和日常生活服务'],C2:[null,'为办公人群提供工作日餐饮或生活服务'],C3:[null,'为休闲出行提供用品或餐饮'],
 C7:[null,'为轨交通勤提供日常配套'],C8:[null,'为公交出行提供日常配套']
};
const tips={D1:'核对步行范围内同类商户的品类与价格，确认是否重复。',D2:'核对周边场馆实际营业、课程容量与分时使用率。',D3:'核对周边场馆的活动频次、时段和受众。',D4:'实地核对开放时段、可达性与实际使用情况。',C1:'核对居民的日常到店路径与常用服务。',C2:'分工作日午间和晚间核对办公人群是否到店。',C3:'核对绿地能否进入、实际使用人群和步行联系。',C7:'从常用地铁出口实走，核对通勤人群是否经过商场。',C8:'剔除重复站点，核对实际乘客来向。'};
const period='到访数据为 2023 年 6 月，周边兴趣点主要为 2024 年 7 月，品牌清单主要为 2026 年。跨期对照，清单可能不全。';
const rules=[
 '相同半径、同级其他商场作参照。商业、体育、文化、开放空间可看补足或借势；住宅、办公、绿地、轨交、公交只看借势。',
 '同级权重取去等级模型，单店贡献取原模型，排名均不含等级项。权重前五入围；第 6–10 名需本店同向贡献前五。供给低且贡献负看补足，供给高且贡献正看借势。',
 '资源分 = 权重百分数 × 供给差绝对值 ÷ 本地与中位数中的较大值。先分档，再按资源分、馆内占比缺口、数量缺口排序，同一业态保留首项。',
 '馆内逐项比 26 类品牌数和占比，均不低不列。优先考察须两者均低，去掉闭店和不足 20 个品牌的对照后仍成立，同级权重和本店同向贡献均前五，周边供给超出同级中间 50%。',
 '优先项还需两模型单项同向，轮流去掉一个空间分组后名次仍在前十，本店至少 20 个品牌，预测误差不超平均绝对误差。商业总量、开放空间不足仅作调查线索，不能证明缺某类店。',
 '门槛和业态对应关系均为研究者的筛选规则，不是模型预测的消费需求、店型或收入。请核查现有同类商户、实际客流和服务容量。两个半径不相加。'
];
const pct=x=>(100*x).toFixed(2)+'%', num=x=>Core.fmt(x,1), val=(k,x)=>Core.show(k,x);
const resource=x=>`${x.label}：周边 ${val(x.k,x.v)}，同级中位 ${val(x.k,x.med)}；同级权重 ${pct(x.share)}（第 ${x.rank}），本店贡献 ${x.shap>0?'+':''}${num(x.shap)} 人/公顷。`;
const inside=c=>`${c.name}：馆内 ${c.count} 个品牌，同级中位 ${c.mid} 个；占比 ${pct(c.rate)}，同级中位 ${pct(c.ref)}。`;
function categories(m){
 const peers=STUDY.filter(p=>p.id!==m.id&&p.grade===m.grade&&p.fixed[0]>0);
 return RESEARCH.categories.map((name,j)=>{
  const p=peers.filter(x=>Number.isFinite(x.cats[j])),mid=Core.median(p.map(x=>x.cats[j])),ref=Core.median(p.map(x=>x.cats[j]/x.fixed[0]));
  const count=m.cats[j],rate=count/m.fixed[0],n=p.length;
  const hits=n>=5&&Number.isFinite(rate)?Number(count<mid)+Number(rate<ref):-1;
  const reliable=p.filter(x=>x.fixed[0]>=20&&x.id!=='WS_269');
  const mid2=Core.median(reliable.map(x=>x.cats[j])),ref2=Core.median(reliable.map(x=>x.cats[j]/x.fixed[0]));
  const robust=reliable.length>=5&&(count<mid2)===(count<mid)&&(rate<ref2)===(rate<ref);
  return {name,j,count,rate,n,mid,ref,hits,robust,mid2,ref2,n2:reliable.length,verdict:hits<0?'样本不足':hits===2?'数量、占比均低':hits===1?count<mid?'仅数量低':'仅占比低':'均不偏低'};
 });
}
function build(m,a){
 const out={label:a.label,rows:[],cats:[],list:[],reason:'',hint:'',top:null};
 const stop=reason=>({...out,reason});
 if(!a.factors||!a.items?.length)return stop(a.note||'没有可用的单店模型数据。');
 if(a.t>=2)return stop('留人模型的预测能力不足，不据此推荐业态。请切换到同日聚人。');
 if(a.extreme)return stop('本店预测误差超过平均绝对误差的两倍。请先复测，暂不推荐业态。');
 if(!(m.fixed[0]>0))return stop('缺少在营品牌基数，不能复核馆内供给。');
 const cats=out.cats=categories(m),pool=[];
 out.hint=[a.large?'本店预测误差较大':'',m.fixed[0]<20?'在营品牌不足 20 个':''].filter(Boolean).join('，');
 for(const [code,map] of Object.entries(routes)){
  const k=Decision.codes.indexOf(code),f=a.factors[k],it=a.items.find(x=>x.k===k);
  if(!f||!it||f.n<5||![f.v,f.med,f.shap,it.share].every(Number.isFinite))continue;
  const {v,med,shap,n}=f,{rank,range,share}=it,fill=v<med,kind=fill?'补足':'借势';
  const local=1+a.factors.filter(y=>y.k!==7&&(fill?y.shap<shap:y.shap>shap)).length;
  const why=v===med?'与中位持平':!map[kind]?'只看借势':(fill?shap>=0:shap<=0)?'贡献方向不符':rank>10||rank>5&&local>5?'重要性不足':'';
  const gap=Math.abs(v-med)/(Math.max(v,med)||1),score=100*share*gap;
  const clear=fill?v<f.lo:v>f.hi;
  const alt=window.ShopCheck7?.[4*a.s+a.t]?.[m.id]?.[code],agree=Number.isFinite(alt)&&alt*shap>0;
  const stable=Array.isArray(range)&&range.length===2&&range[1]<=10;
  const indirect=fill&&['D1','D4'].includes(code);
  const checks=[!agree?(Number.isFinite(alt)?'两模型方向不一致':'缺去等级模型复核'):'',!stable?'权重名次不稳':'',indirect?(code==='D1'?'商业总量不能证明该品类短缺':'公共空间不足不能证明缺室内活动'):'',!clear?'周边仍在常见范围':'',rank>5?'同级权重未进前五':'',local>5?'本店同向贡献未进前五':''].filter(Boolean);
  const row={k,code,alt,agree,stable,indirect,checks,clear,lo:f.lo,hi:f.hi,label:Decision.short[k],kind,v,med,n,shap,share,rank,range,local,gap,score,why,link:links[code][+!fill],tip:tips[code],matches:[]};
  out.rows.push(row);if(why)continue;
  for(const name of map[kind]){
   const cat=cats.find(c=>c.name===name);if(!cat)throw Error('分类不匹配 '+name);
   row.matches.push(cat);if(cat.hits<1)continue;
   const flags=[...row.checks,cat.hits<2?cat.verdict:'',!cat.robust?'换参照后结论不稳':'',out.hint].filter(Boolean);
   const priority=flags.length===0;
   pool.push({...row,cat,name,flags,priority,status:priority?'优先考察':'待核实'});
  }
 }
 const order=(x,y)=>Number(y.priority)-Number(x.priority)||y.score-x.score||(y.cat.ref-y.cat.rate)-(x.cat.ref-x.cat.rate)||(y.cat.mid-y.cat.count)-(x.cat.mid-x.cat.count)||x.cat.j-y.cat.j;
 pool.sort(order);const used=new Set();for(const x of pool){if(!used.has(x.name)){used.add(x.name);out.list.push(x)}}
 out.rows.sort((x,y)=>Number(!!x.why)-Number(!!y.why)||y.score-x.score);
 out.top=out.list[0]||null;
 if(!out.top)out.reason=out.rows.some(x=>!x.why)?'周边有资源线索，但对应业态在馆内没有可确认的短缺。暂不推荐新增。':'周边供给差异与模型结果没有同时满足筛选条件。暂不推荐新增。';
 return out;
}
function reason(x){return x.priority?'馆内数量和占比均低，换参照后仍偏低。':x.flags.join('；')+'。'}
function verify(x){const c=x.cat;return `去掉等级后，同一指标贡献 ${Number.isFinite(x.alt)?num(x.alt):'未取得'} 人/公顷；同级权重复算第 ${x.range?.join('–')||'—'}，本店${x.shap>0?'正':'负'}向第 ${x.local}。剔除闭店及清单不足 20 个品牌的参照后，${c.n2} 家中位数为 ${c.mid2} 个、${pct(c.ref2)}。`}
return {build,categories,rules,period,reason,verify,pct,num,val,resource,inside,routes};
})();
