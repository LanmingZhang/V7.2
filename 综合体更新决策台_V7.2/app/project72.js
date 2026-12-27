/* 共享决策层：网页、本机问答、报告。只读取归档输出。 */
'use strict';
window.Project72=(()=>{
 const catalog=[
 ['popup','短租快闪空间',1,'核查空铺与短租需求','招商与运营团队',80],
 ['pair','跨店互补联营',1,'核查跨店联访与消费互补','运营团队与商户',85],
 ['level','跨层动线改善',1,'核查跨层折返与导向断点','建筑设计与物业团队',55],
 ['entry','入口识别改善',2,'核实入口开放及街道可见性','建筑设计与物业团队',85],
 ['block','街坊步行联系',3,'实走街坊到商场的候选路径','城市设计与街区管理方',55],
 ['stop','公共交通接续',3,'核实站点到入口的换乘路径','交通管理方与设计团队',60],
 ['sport','场馆步行联系',3,'核查场馆散场后的到店联系','场馆、街区及商场运营方',60],
 ['event','活动目的地联访',3,'核查活动散场后的联访','场所运营方与设计团队',55],
 ['street','沿街短时休息',2,'核实等候、休息和短时消费需求','建筑设计与运营团队',40],
 [null,'不推荐进行更新',0,'保留现状，按同一口径定期监测','项目运营方',0]
 ].map(([key,name,where,aim,owner,fit],i)=>({id:String(i+1).padStart(2,'0'),key,name,where,aim,owner,fit}));
 const axes=['模型重要性','本店关联度','现状差距','证据稳定性','空间可干预性'];
 const titles={improve:'优先改善',keep:'优势巩固',hold:'保持现状',missing:'资料不足'};
 const cache=new Map(),val=(a,k)=>a.items.find(x=>x.k===k),rankScore=n=>Math.max(0,105-n*5),mean=x=>x.reduce((a,b)=>a+b,0)/x.length;
 const priority=['未评级','暂不建议','暂不建议','值得考虑','优先推进','优先推进'];
 function evaluate(m,r,ds,k,meta,tasks,plus){
  const f=ds[0].factors[k],sign=plus?1:-1;
  const days=ds.map((a,t)=>{
   const item=val(a,k),s=a.factors[k].shap,alt=window.ShopCheck7?.[4*r+t]?.[m.id]?.[Decision.codes[k]],j=f.group;
   const local=s*sign>0?a.factors.filter(q=>q.shap*sign>s*sign).length+1:0;
   const consistent=a.noB4[j]*sign>0&&a.other[j]*sign>0&&(!Number.isFinite(alt)||alt*sign>0);
   const matched=plus||tasks[t]?.k===k;
   const pass=matched&&!!local&&consistent&&!a.large&&item.rank<=10&&a.g[j]*sign>0;
   const note=a.extreme?'误差过大':!matched?'未入当日矩阵':!local?'贡献方向不符':!consistent?'复算方向有变':a.large?'误差较高':item.rank>10?'重要性偏低':pass?'支持':'组贡献不符';
   return {t,day:t?'周六':'周三',rank:item.rank,share:item.share,range:item.range,shap:s,local,alt,pass,note,matched,consistent,err:a.error,mae:a.task.mae,strong:plus?pass&&local<=3&&item.rank<=5:!!tasks[t]?.strong};
  });
  const hits=days.filter(d=>d.pass).length,clear=f.v<f.lo||f.v>f.hi;
  const scores=[mean(days.map(d=>rankScore(d.rank))),mean(days.map(d=>d.local?rankScore(d.local):0)),100*f.weight,days.reduce((sum,d)=>sum+(d.pass?30:0)+(d.range?.[1]<=10?10:0)+(d.local&&d.alt*sign>0?10:0),0),meta.fit].map(Math.round);
  const signal=days.some(d=>d.strong),direct=['entry','popup','pair'].includes(meta.key),poor=days.every(d=>!d.local||d.rank>10||d.err>d.mae),indirect=['street','level'].includes(meta.key);
  const unavailable=['sport','event','stop'].includes(meta.key)&&f.v<=0;
  let stars=unavailable?1:poor||!hits?2:3;
  if(!unavailable&&hits===2&&clear&&signal&&!indirect&&days.every(d=>d.range?.[1]<=10&&Number.isFinite(d.alt)))stars=direct&&days.every(d=>d.strong&&d.rank<=5&&d.local<=3)&&meta.fit>=80?5:4;
  const reason=unavailable?'未记录可联动的目的地或站点，不能据此安排接续。':stars>=4?'两个样本日均支持，指标超出同级常见范围。先核查现场条件。':poor||!hits?'未通过双日中的任一日复核，暂不以此启动更新。':indirect?'指标只能提示现场调查，不能证明存在空间缺陷。':hits===1?'仅一个样本日通过复核，先观察相应时段。':!clear?'仍在同级常见范围，建议先跟踪变化。':'存在方向一致的线索，但优先程度有限。';
  const t=tasks.find((x,j)=>x?.k===k&&days[j].pass)||tasks.find(x=>x?.k===k),lib=Actions6.library[meta.key];
  const steps=stars<3?[meta.aim+'，仅补充观察记录。','暂不布置设施或安排工程，复测后重新判断。']:plus?['记录现有服务时段和主要来向，标出维护时不能中断的节点。',`结合“${meta.aim}”走访实际使用者，记录使用频次和障碍。`,'保留运行良好的联系；只在已核实的断点测试可撤回的维护措施。']:t.steps;
  return {...meta,art:meta.key,k,f,days,stars,status:priority[stars],scores,total:hits*1000+scores[3]*3+scores[4]+scores[0]+scores[1]+scores[2],reason,steps,kpi:stars<3?'复测同类时段到访密度及现场问题频次。':plus?'跟踪同类时段的使用率、到达用时与总进店量，避免维护期间中断既有服务。':t.kpi,caption:lib[2],caution:plus?'图中橙色表示应关注的联系，不代表必须增建设施。':t.caution,phase:plus?'保留与维护':stars<3?'只记录，不实施':t.phase,plus};
 }
 function build(m,r,filters={},extra=null){
  const scope=[1,2,3].includes(filters.scope)?filters.scope:0,effort=[0,1,2,3].includes(filters.effort)?filters.effort:2;
  const key=[m.id,r,scope,effort].join('/');if(!extra&&cache.has(key))return cache.get(key);
  const ds=[0,1].map(t=>Decision.run(m,r,t,extra)),rows=ds.map(a=>Actions6.build(a,'design',{scope:0,effort}));
  const none=extra?'临时导入数据不能沿用历史模型。':m.id==='WS_269'?'样本日处于闭店调整期，请补采正常营业数据。':ds.some(a=>!a.ok)?'同级参照不足，暂不评级。':ds.every(a=>a.extreme)?'两日预测误差均超出任务平均绝对误差的两倍。':ds.some(a=>a.low)&&!rows.some(l=>l.length)?'到访偏低但缺少可解释的方向，先复测。':ds.some(a=>a.extreme)&&!rows.some(l=>l.length)?'有样本日预测误差过大，先复测，不据此判断维持现状。':'';
  let matches=[];
  if(!none)for(const meta of catalog.slice(0,9)){
   const tasks=rows.map(list=>list.find(x=>x.art===meta.key));
   for(const k of new Set(tasks.filter(Boolean).map(t=>t.k)))matches.push(evaluate(m,r,ds,k,meta,tasks,false));
  }
  if(!none&&!matches.length&&ds.every(a=>a.mode==='monitor'&&!a.large)){
   const positive={9:'entry',10:'block',11:'block',12:'block',15:'block',16:'stop',17:'stop',18:'event',19:'sport',20:'event',21:'event'};
   for(const [index,art] of Object.entries(positive)){
    const k=+index,f=ds[0].factors[k];if(!(f.v>f.hi&&f.weight>0))continue;
    const x=evaluate(m,r,ds,k,catalog.find(y=>y.key===art),[],true);
    if(x.days.every(d=>d.pass&&d.local<=5))matches.push(x);
   }
  }
  matches.sort((x,y)=>y.stars-x.stars||y.total-x.total||x.id.localeCompare(y.id));
  const best=matches[0],mode=none?'missing':best?.plus?'keep':best?.stars>=3?'improve':'hold';
  const title=titles[mode],reason=none||(mode==='keep'?`${Decision.short[best.k]}高于同级上四分位，两日均有正向贡献。优先维护已有联系。`:mode==='improve'?`${ds.filter(a=>a.low).map(a=>a.t?'周六':'周三').join('、')}到访偏低，先核查${best.name}。`:best?'到访偏低，但没有达到建议门槛的策略。暂缓干预并复测。':'两日到访均未低于同级下四分位，不主动改造。');
  const empty=(c,status,reason)=>({...c,status,reason,stars:null,art:null,scores:null});
  let list=catalog.slice(0,9).map(c=>{
   const x=matches.find(y=>y.id===c.id);if(none)return empty(c,'未评级',none);
   if(scope&&scope!==c.where)return empty(c,'范围外','超出当前可调整范围，切换范围后重新查看。');
   if(!x)return empty(c,'未入选',mode==='keep'?'未通过稳定优势筛选。':'没有对应的双日候选线索，不据此推荐。');
   return effort===1?{...x,phase:'只调查，不施工',steps:[x.aim+'。','分时段记录位置、频次和来向，换同类时段复测。','本轮仅调查，不设置设施。'],kpi:'记录同一地点、同一时段的到访和使用情况，建立对照基线。'}:x;
  }).sort((x,y)=>y.stars-x.stars||(y.total||0)-(x.total||0)||x.id.localeCompare(y.id));
  const hold=empty(catalog[9],none?'未评级':mode==='hold'?'本次建议':'备选',mode==='hold'||none?reason:'本次已有优先调查或维护方向。若现场不支持干预，可保留现状并监测。');
  if(mode==='hold')list.unshift(hold);else list.push(hold);
  const top=none?null:mode==='hold'?hold:list.find(x=>x.stars>=3)||null;
  const o={mode,title,reason,list,top,matches,scope,effort,days:ds.map(a=>({day:a.t?'周六':'周三',y:a.y,median:a.median,cut:a.cut,mode:a.mode,large:a.large,extreme:a.extreme})),label:'周三＋周六聚人 · '+(r?5:1)+' km'};
  if(!extra)cache.set(key,o);return o;
 }
 return {catalog,axes,build};
})();