/* V7.1 | Single source for the two sample days, file, Node and print. */
'use strict';
window.Scout71=(()=>{
 const cache=new Map(),median=Core.median,mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
 const levels=['未评级','暂不建议','暂不建议','值得关注','优先推荐','优先推荐'];
 const axes=['模型重要性','本店关联度','商圈机会','馆内缺口','证据稳定性'];
 const order=(x,y)=>y.stars-x.stars||y.total-x.total||x.j-y.j;
 function sample(m,peers){
  const clean=peers.filter(p=>p.id!=='WS_269'&&p.fixed[0]>=20);
  return [0,4].flatMap(k=>{
   const gap=p=>Math.abs(Math.log(p.fixed[k]/m.fixed[k])),sorted=clean.slice().sort((a,b)=>gap(a)-gap(b));
   return [5,7,9].map(n=>({by:k?'面积':'品牌数',n,ms:sorted.filter(p=>gap(p)<=gap(sorted[n-1])+1e-9)}));
  });
 }
 function feature(m,peers,r,type){
  const data=window.Points71?.[type];if(!data)return null;
  const stats=[r,r+2,r+4].map((k,i)=>{
   const vs=peers.map(p=>data[p.id][k]).sort((a,b)=>a-b),q=(vs.length-1)*.25,j=Math.floor(q),lo=vs[j]+(vs[j+1]-vs[j])*(q-j);
   return {radius:(r?5000:1000)*[.95,1,1.05][i],v:data[m.id][k],med:median(vs),lo};
  });return {type,stats,hits:stats.filter(x=>x.v<x.lo).length};
 }
 function rate(m,r,c,groups,peers,entries){
  const {name,j}=c,src=entries.find(a=>a.x).x,{k,code,kind,v,med,lo,hi,label,link,tip,gap,clear,indirect}=src;
  const days=entries.map(({x,a},idx)=>{
   const err=a.error,mae=a.task?.mae,day=idx?'周六':'周三';
   if(!x)return {day,pass:false,note:a.extreme?'误差超两倍，停评':'无可用模型',err,mae};
   const note=!x.agree?'两模型方向不符':x.why||(!x.stable?'名次波动':err>mae?'误差偏大':'支持');
   return {day,x,pass:note==='支持',note,err,mae};
  });
  const below=groups.filter(g=>g.low).length,above=groups.filter(g=>g.high).length;
  const fill=kind==='补足',sub=fill?feature(m,peers,r,code==='D1'?name:code==='D2'?'健身':code==='D4'&&name==='娱乐休闲'?name:null):null;
  const mismatch=days.some(d=>d.x&&!d.x.agree),both=days.every(d=>d.pass),pass=days.filter(d=>d.pass).length;
  const block=fill&&(code==='D1'&&sub?.hits!==3||code==='D4'||code==='D3'&&name==='教育培训');
  const rankScore=n=>Math.max(0,105-5*n);
  const scores=[mean(days.map(d=>d.x?rankScore(d.x.rank):0)),mean(days.map(d=>d.x&&(!d.x.why||d.x.why==='重要性不足')?rankScore(d.x.local):0)),100*gap,below*100/6,50*pass].map(Math.round);
  const total=mean(scores);
  let stars,reason;
  if(above===6){stars=1;reason='六组相近规模商场中，馆内品牌数和占比均不低，不支持按短缺引入。'}
  else if(mismatch){stars=2;reason='原模型与去等级模型的贡献方向不一致，不据此引入。'}
  else if(!pass){stars=2;reason='两个样本日都未通过模型复核，不把这一资源作为引入依据。'}
  else if(below<4){stars=2;reason=`仅 ${below}/6 组同时显示品牌数和占比偏低，馆内缺口不明显。`}
  else if(below<6||!both||!clear||block){stars=3;reason=[below<6?`${below}/6 组显示馆内偏少，参照变化会影响判断`:'',!both?'仅一个样本日支持':'',!clear?'周边供给仍在同级常见范围':'',block?(code==='D4'?'室外空间不能代表室内需求':code==='D3'?'文化场馆不能代表培训需求':sub?'周边分项未持续明显偏少':'缺少对应的周边分项'):''].filter(Boolean).join('；')+'。'}
  else {stars=total>=85?5:4;reason=`${label}明显${fill?'偏少':'丰富'}，两个样本日均支持，六组参照均显示馆内供给偏少。`}
  return {name,j,cat:c,groups,k,code,kind,v,med,lo,hi,label,link,tip,clear,indirect,sub,days,above,below,scores,total,stars,reason,status:levels[stars],confidence:both?'双日支持':pass?'单日支持':'未获支持'};
 }
 function build(m,r,extra=null){
  const key=m.id+'|'+r,label='周三＋周六聚人 · '+(r?5:1)+' km';
  const empty=(c,reason)=>({name:c.name,j:c.j,cat:c,stars:null,status:levels[0],scores:null,total:0,reason});
  if(extra)return {label,top:null,list:[],reason:'已导入临时数据，不沿用原模型评级。恢复课程数据后可查看。'};
  if(cache.has(key))return cache.get(key);
  const daily=[0,1].map(t=>{const a=Decision.run(m,r,t);return {a,o:Shop7.build(m,a)}});
  const peers=STUDY.filter(p=>p.id!==m.id&&p.grade===m.grade),pool=sample(m,peers);
  const stop=m.id==='WS_269'?'样本期闭店调整，不按闭店客流评级。':m.fixed[0]<20?`名录仅记录 ${m.fixed[0]} 个品牌，覆盖有限，不把缺失视作零供给。`:daily.every(d=>!d.o.rows.length)?'两日均缺乏可靠的到访预测，暂停评级。':'';
  const list=Shop7.categories(m).map(c=>{
   if(stop)return empty(c,stop);
   const groups=pool.map(({by,n,ms})=>{const qty=median(ms.map(p=>p.cats[c.j])),share=median(ms.map(p=>p.cats[c.j]/p.fixed[0]));return {by,n,ids:ms.map(p=>p.id),qty,share,low:c.count<qty&&c.rate<share,high:c.count>=qty&&c.rate>=share}});
   const routes=[];
   for(const [code,types] of Object.entries(Shop7.routes)){
    const entries=daily.map(({a,o})=>({a,x:o.rows.find(y=>y.code===code)}));
    if(!entries.some(d=>d.x&&!d.x.why&&types[d.x.kind]?.includes(c.name)))continue;
    routes.push(rate(m,r,c,groups,peers,entries));
   }
   if(!routes.length)return empty(c,Object.values(Shop7.routes).some(route=>Object.values(route).some(names=>names.includes(c.name)))?'两日均未找到方向与重要性符合筛选条件的对应资源。':'当前模型没有与该业态直接对应的资源规则。');
   routes.sort(order);return {...routes[0],alternatives:routes.slice(1)};
  }).sort(order);
  const top=list.find(x=>x.stars)||null;
  const result={label,top,list,reason:stop||(!top?'缺少与业态对应的模型线索，本尺度未评级。':''),peers,km:r?5:1};cache.set(key,result);return result;
 }
 return {build,levels,axes};
})();