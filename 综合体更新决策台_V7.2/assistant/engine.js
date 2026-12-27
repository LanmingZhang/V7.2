/* Shared by the local Node service and file:// map. Demo80 only. */
(function(root){
'use strict';
const data=root.STUDY,records=new Map(data.map(p=>[p.id,p])),valid=id=>records.has(id);
const types=['profile','compare','ranking','change','opportunity','stat','metric','model','plan','shop','project','clarify','outside'];
const labels=[...Core.metrics.map(x=>x[1].replace('¹','')),...Core.categories.map(x=>x+'占比'),'候选基底面积','住宅成交中位价','成交笔数','成交小区数','估算地上建面',...root.RESEARCH.categories.map(x=>x+'占比')];
const values=(m,s,extra)=>[...Core.values(m,s,extra),...m.mix,root.FORMS[m.id].base,...['med','n','communities'].map(x=>root.PRICES[m.id][s][x]),m.gfa,...m.cats.map(n=>n/m.fixed[0])];
const format=(k,v)=>v==null?'缺测':k<26?Core.show(k,v):k<32||k>36?Core.fmt(v*100,1)+'%':Core.fmt(v,1)+[' ㎡',' 元/㎡',' 笔',' 个',' ㎡'][k-32];
const aliases=data.flatMap(p=>[p.name,p.name.replace(/^上海市?/,''),p.id,...(p.name.includes('港汇恒隆')?['港汇']:p.name.includes('兴业太古汇')?['太古汇']:[])].map(a=>[a.toLowerCase(),p.id])).sort((a,b)=>b[0].length-a[0].length);
const questions=[
 ['询问顾客上一次专程来这里是为了什么。','在入口记录顾客从哪里来，是否中途绕行。','对照不同到达方向的入口识别与过街条件。'],
 ['访谈离店顾客，了解最后停留的位置和原因。','区分排队、通行和主动驻足，分时记录时长。','标记休息点与主力店之间的动线断点。'],
 ['对照同级门店的实际价位、店型与核心客群。','询问顾客选择本店而非邻近商场的原因。','复查品牌清单与空铺，区分实际重复和记录偏差。']
];
function run(input,hint,extra=null){
 const q=input.question.toLowerCase().trim(),prev=input.previous||{},follow=/那|呢|还有|改(为|成)|换|它|这几家|再|继续|他们/.test(q);
 let rest=q,ids=[];const push=id=>{if(valid(id)&&!ids.includes(id))ids.push(id)};
 for(const [alias,id]of aliases)if(rest.includes(alias)){push(id);rest=rest.replaceAll(alias,' ')}
 const pid=q.match(/(?:pid|编号)\s*([0-9]+)/);if(pid)push('WS_'+pid[1]);
 const named=ids.length;
 if(!ids.length&&/比较|对比|这几家|这两家/.test(q))for(const id of input.compare||[])push(id);
 if(!ids.length&&follow)for(const id of (prev.intent==='ranking'||prev.intent==='change'||prev.intent==='opportunity'?[input.current]:prev.ids||[]))push(id);
 if(!ids.length)push(input.current);
 const first=records.get(ids[0])||data[0];
 const sat=/周六|周末|星期六/.test(q)?1:/周三|星期三/.test(q)?0:input.day==='sat'?1:input.day==='wed'?0:follow&&prev.key>=22&&prev.key<=25?prev.key%2:0;
 const scale=/5\s*(km|公里|千米)|五公里/.test(q)?1:/1\s*(km|公里|千米)|一公里/.test(q)?0:Number(input.radius===5000);
 const keyTerms=[[/总建筑面积|地上建面|总建面/,36],[/商业(建筑)?面积/,4],[/项目范围|占地面积/,5],[/周边.*(容积率|强度)/,14],[/容积率|开发强度/,6],[/商业等级|什么等级/,7],[/高度|楼高/,8],[/入口|出入口/,9],[/基底/,32],[/地铁|轨交/,16],[/公交/,17],[/房价|住宅成交价|单价/,33],[/住宅覆盖|居住/,10],[/办公|写字楼/,11],[/绿地/,12],[/水体/,13],[/路网|道路/,15],[/周边商业|商业目的地/,18],[/体育/,19],[/文化目的地/,20],[/开放空间/,21],[/品牌相似|品牌组合|同质|jaccard/,3],[/二级业态/,2],[/一级业态/,1],[/品牌数|多少.*品牌|品牌总量/,0],[/停留|留人|时长|逛得久/,24+sat],[/密度|人流|客流|来访|聚人|到访/,22+sat]];
 const sub=root.RESEARCH.categories.findIndex(x=>rest.includes(x)),cat=Core.categories.findIndex(x=>rest.includes(x));
 const exact=labels.findIndex(t=>rest.includes(t.toLowerCase()));
 let key=sub>=0?37+sub:exact>=0?exact:cat>=0&&/份额|占比|比例|业态/.test(q)?26+cat:keyTerms.find(([re])=>re.test(rest))?.[1];
 const specified=key!=null;
 if(key==null&&follow&&Number.isInteger(prev.key))key=prev.key>=22&&prev.key<=25?22+2*Math.floor((prev.key-22)/2)+sat:prev.key;
 const wantsPlan=/建议|更新|改善|试点|改造|优化|策略|先查|优先|机会|核查|怎么改/.test(q);
 const wantsModel=/机器学习|模型|权重|归因|主要因素|影响因素|预测|shap|贡献|为什么/.test(q);
 if(key==null)key=22+sat;
 const metric=p=>values(p,scale,extra)[key],scope=(key>=10&&key<=21||key>=33&&key<=35)?(scale?5:1)+' km ':'';
 const grade=p=>Core.getGrade(p,extra),peers=data.filter(p=>grade(p)===grade(first)&&p!==first);
 const day=sat?'周六':'周三';
 const outside=!!pid&&!valid('WS_'+pid[1])||/销售额|营业额|购买力|利润|实时|轨迹|个人信息|租金|今日|今天|天气|客单价|转化率|星期[一二四五日]|周[一二四五日天]|202[456789].*(来访|到访|停留|人流)|访客人数|客流总量|总客流/.test(q);
 const unknown=!named&&(!/当前|本店|这家|全市|哪家|这些|商场里|综合体中/.test(q)&&/广场|环球港|商厦|万象城|购物中心|大悦城/.test(q)||/ws_\d+/.test(q));
 const goal=/停留|留人|时长|体验/.test(q)||key===24||key===25||((wantsPlan||wantsModel)&&input.stay===true&&!/聚人|到访|人流|密度/.test(q));
 const target=(goal?2:0)+sat,task=root.RESEARCH.tasks[scale*4+target];
 let intent='metric',title=scope+labels[key],note='',rows=[],options=questions[goal?1:key<=3||key>=26&&key<=31||key>36?2:0];
 const row=(p,value= format(key,metric(p)))=>({id:p.id,name:p.name,value,key});
 const compare=/比较|对比|这几家|哪家更/.test(q)&&!/周三.*周六|周六.*周三/.test(q);
 const specific=Core.grades.find(g=>q.includes(g)),pool=specific?data.filter(p=>grade(p)===specific):/同级|同等级/.test(q)?[first,...peers]:data;
 const set=pool.filter(p=>Number.isFinite(metric(p)));
 const label=specific||(/同级|同等级/.test(q)?'同级':'全市');
 const named72=Project72.catalog.find(c=>q.includes(c.name));
 if(!outside&&!unknown&&ids.length===1&&(named72||/更新策略|策略评级|项目评级|总体决策|要不要改造|是否需要改造|保持现状|优势巩固/.test(q)||input.role!=='shop'&&sub<0&&!/店铺|业态|开店|留人|停留|周三|周六/.test(q)&&(wantsPlan||/几星|评级/.test(q)))){
  const o=Project72.build(first,scale,input,extra),x=named72?o.list.find(z=>z.id===named72.id):o.top,k=x?.k??22;
  const value=x?x.name+' · '+(x.stars?x.stars+' 星 · ':'')+x.status:o.title;
  return {intent:'project',key:k,scale,target:sat,title:'更新策略评估 · '+o.title+' / '+o.label,day,ids:[first.id],rows:[{id:first.id,name:first.name,key:k,value}],note:o.reason+(x?' '+value+'。'+(x.reason===o.reason?'':x.reason):'')+' 星级是调查与试点优先度，不预测客流收益。',options:[],strategy:x?.id};
 }
 const shopQuery=/评级|星级|几星|开(什么|哪种|哪类|个什么)|开店|商业机会|经营机会|店铺经营|业态(推荐|建议|机会|方向|值得|适合|缺口)|推荐.{0,6}(店|业态)|适合.{0,6}(店|业态)|引入.{0,5}(品牌|业态)|补足|借势|店型|快取|堂坐|外带/.test(q)||input.role==='shop'&&/更新|改造|设计|试点/.test(q)===false&&/机会|建议|经营|优先|怎么做|推荐/.test(q)||prev.intent==='shop'&&/^(那|换|改|再|周三|周六|聚人|留人|1|5|一公里|五公里)/.test(q)&&!wantsPlan&&!wantsModel&&!/多少|对比|排名|密度|比较/.test(q);
 if(shopQuery&&!outside&&!unknown&&ids.length===1){
  const o=Scout71.build(first,scale,extra),x=sub>=0?o.list.find(z=>z.j===sub):o.top,k=x?.k??0;
  const title='业态推荐报告 · '+o.label;
  const note=(x?.stars?`${x.name} · ${x.stars} 星 · ${x.status}。${x.reason}${x.label} ${Shop7.val(k,x.v)}，同级 ${Shop7.val(k,x.med)}；${x.days.map(d=>d.day+'：'+d.note).join('，')}。馆内 ${x.cat.count} 个品牌，${x.below}/6 组数量与占比均低。`:(o.reason||x?.reason||'缺少评级依据。'))+' 只用两个聚人样本日，不判断店型和收益。';
  return {intent:'shop',key:k,scale,target:sat,title,day,ids:[first.id],rows:[{id:first.id,name:first.name,key:k,value:x?.stars?x.name+' · '+x.stars+' 星 · '+x.status:'未评级'}],note,options:[],category:x?.j};
 }
 if(outside||unknown||shopQuery&&ids.length!==1){
  intent='outside';title='缺少相应数据';note=shopQuery&&!outside&&!unknown?'业态推荐请一次选择一家商场。':'仅支持课程 80 家样本和两个观测日。请检查店名与指标，不能据此推断实时客流、消费或个人轨迹。'
 }else if(ids.length>3){intent='clarify';title='每次最多比较三家';note='请缩小范围。'}
 else if(/(变多|升高|上升|密度.*高|增|更多|人流多).*?(减少|降|短)/.test(q)){
  intent='change';const hits=pool.filter(p=>{const v=values(p,scale,extra).slice(22,26);return v.every(Number.isFinite)&&v[1]>v[0]&&v[3]<v[2]});
  title=label+'有 '+hits.length+' 家周六到访更密、停留更短';note='按周三到周六的顺序列出，最多显示三家。';
  rows=hits.slice(0,3).map(p=>{const v=values(p,scale,extra);return row(p,[22,24].map(i=>format(i,v[i])+' → '+format(i+1,v[i+1])).join('，'))})
 }else if(/哪家最|排行|排名|最高|最低|前[三3]|最多|最少|最长|最短|选址|派样|快闪/.test(q)&&!q.includes('最高体块')){
  intent=/选址|派样|快闪/.test(q)?'opportunity':'ranking';
  const low=/最低|最少|最短/.test(q);
  title=label+' · '+title+' · '+(low?'最低':'最高')+'三家';
  rows=set.sort((a,b)=>(metric(b)-metric(a))*(low?-1:1)).slice(0,3).map(p=>row(p));
  note=set.length?'共 '+set.length+' 家有值。'+(intent==='opportunity'?'仅作活动踏勘候选。':'按指标排序。'):'该指标无法数值排序。'
 }else if(compare&&ids.length<2&&!/同级|同等级|中位|平均/.test(q)&&!(input.compare?.length>1)){
  intent='clarify';title='请选择比较对象';note='使用“＋ 对比”添加两到三家，或在问题中写出两家店名。';
 }else if(ids.length>=2||compare&&input.compare?.length>1){
  intent='compare';if(!named)for(const id of input.compare||[])if(ids.length<3)push(id);
  rows=ids.map(id=>row(records.get(id)));note='逐店使用相同口径。点选一行定位到地图。'
 }else if(wantsPlan||wantsModel||!specified&&/原因|如何|问题|不足/.test(q)&&['model','plan'].includes(hint)){
  intent=wantsPlan?'plan':'model';
  const mix=/同质|业态|品牌|招商|商业配置/.test(q);
  key=mix?3:22+target;
  title=(scale?5:1)+' km · '+(mix?'品牌组合相似度':labels[key])+' · '+(wantsPlan?'更新核查':'模型解读');
  rows=[row(first)];
  if(extra)note='临时数据未参与模型训练，恢复课程数据后可查看。';
  else if(first.id==='WS_269')note='观察期闭店调改，建议先补采正常营业日数据。';
  else if(mix&&!wantsPlan){
   const gap=Core.summarize(data,first,scale,extra).low;
   const detail=gap&&gap.d<0?Core.categories[gap.i]+'占比较同级中位低 '+Core.fmt(-gap.d*100,1)+' 个百分点。先核对客群需求，再做短租试验。':'先核对相似品牌是否服务不同客群。';
   note='品牌相似度的同级中位数为 '+format(3,Core.median(peers.map(p=>p.fixed[3])))+'。移除三项相似度指标后，四个到访情境都没有稳定的预测损失。'+detail;options=questions[2]
  }
  else{
   const a=root.Decision.run(first,scale,target),list=root.Actions6.build(a,input.lens,{scope:+input.scope||0,effort:input.effort==null?2:+input.effort}),p=list[0];
   title=first.name+' · '+a.label+' · '+(p?p.priority+' · '+root.Decision.short[p.k]:a.mode==='check'?'当前条件暂无匹配':a.title);
   note=p?list.map((t,j)=>`${j+1}. ${t.name}。${t.evidence}`).join(' ')+' 这是调查顺序，不是收益预测。':a.mode==='check'?'请回到 04 更换范围或调整投入上限。':a.note;
   options=p?[p.steps[0],p.steps[1]]:[a.mode==='check'?'核对可调整范围与投入上限。':a.plans[0][input.lens==='design'?'design':'ops']];
   if(p){key=p.k;rows=[{...row(first),key,value:root.Decision.short[key]+' '+Core.show(key,p.factor.v)}]}
  }
 }else if(/中位|平均值|均值|统计/.test(q)&&key!==7){
  intent='stat';const group=(/同级|同等级/.test(q)?peers:set).map(metric).filter(Number.isFinite),avg=/平均值|均值/.test(q);
  title=label+' · '+title+(avg?'均值':'中位数')+' '+format(key,group.length?(avg?group.reduce((a,b)=>a+b,0)/group.length:Core.median(group)):null);
  note=group.length+' 家有效样本。'+(/同级|同等级/.test(q)?'参照组已排除本店。':'')
 }else if(/(密度|到访|人流|客流|来访).*(停留|时长)|(停留|时长).*(到访|人流|客流|来访|密度)/.test(q)&&!/周三.*周六|周六.*周三/.test(q)){
  intent='profile';title=day+'到访密度与人均停留';key=22+sat;
  const v=values(first,scale,extra);rows=[row(first,format(key,v[key])+' / '+format(key+2,v[key+2]))];note='同级其他项目中位数 '+[key,key+2].map(k=>format(k,Core.median(peers.map(p=>values(p,scale,extra)[k])))).join(' / ')+'。';
 }else if(/周三.*周六|周六.*周三|画像|概况|分析当前/.test(q)||!specified&&!follow&&named){
  intent='profile';title='周三与周六 · 到访和停留';
  const v=values(first,scale,extra);rows=[row(first,[22,23,24,25].map(k=>format(k,v[k])).join(' / '))];note='前两项为周三、周六密度，后两项为相应的停留时间。'
 }else if(specified||follow&&prev.ids?.length){
  rows=[row(first)];
  note=key===7?'同级其他项目 '+peers.length+' 家。':'同级其他项目中位数 '+format(key,Core.median(peers.map(metric)))+'。';
  if(key===8){
   const f=root.FORMS[first.id],peak=Math.max(...f.parts.map(b=>b.height||0));
   note+=(['WS_10343','WS_32447'].includes(first.id)?'资料记录为“'+f.source+'”。':'展示按 '+f.storeys+' 层 × 4.5 米估算。')+
    (peak<f.high?'原分片最高 '+peak+' 米。项目最高值与分片高度口径不同，请在地图查看候选轮廓或标高。':'')+
    '模型另按每层 3 米，本店 '+first.b5+' 米。'
  }
 }else{intent='clarify';title='请补充想看的指标';note='可以查到访、停留、商业配置、建筑、环境和房价，也可以问模型依据和更新策略。'}
 if(rows.some(x=>x.id==='WS_269')&&!extra)note+=' 百联西郊为闭店期样本。';
 if(first.id==='WS_269'&&!extra)options=['核实恢复营业的日期和开放范围后再采样。','先补采正常营业日的到访和停留数据。'];
 else if(intent==='plan'&&!goal&&!/同质|品牌|招商/.test(q)&&note.includes('跨店联营'))options=['访谈本次专程到店的目的和选择依据。','询问消费者是否愿意体验跨店活动。'];
 return {intent,key,scale,title,rows,note,options,ids:rows.length?rows.map(r=>r.id):[first.id],target,day};
}
root.Retail={run,valid,types,labels};
})(typeof window==='object'?window:globalThis);