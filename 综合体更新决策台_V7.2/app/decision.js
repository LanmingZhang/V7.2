/* One deterministic rule set for file://, the report and Node. No prediction refitting. */
'use strict';
window.Decision=(()=>{
const E=window.EVIDENCE, letters='ABCD', labels=['商业配置','建筑自身','环境交通','城市目的地'],targets=['周三聚人','周六聚人','周三留人','周六留人'];
const codes=Core.metrics.slice(0,22).map(x=>x[0]),idx=k=>letters.indexOf(codes[k][0]);
const short=['品牌数量','一级业态重合','二级业态重合','品牌相似','商业面积','项目范围','开发强度','商业等级','体块高度','入口候选','住宅用地','办公用地','绿地','水体','周边开发强度','道路密度','轨交供给','公交供给','商业目的地','体育目的地','文化目的地','开放空间'];
const title=g=>letters[g]+' · '+labels[g];
const sum=rec=>rec.shap.reduce((a,v,k)=>(a[idx(k)]+=v,a),[0,0,0,0]);
const neg=g=>[0,1,2,3].filter(j=>g[j]<0).sort((a,b)=>g[a]-g[b]);
const q1=xs=>{const vs=xs.filter(Number.isFinite).sort((a,b)=>a-b),p=(vs.length-1)*.25,k=Math.floor(p);return vs.length>=5?vs[k]+(vs[Math.ceil(p)]-vs[k])*(p-k):null};
const book=[
 ['清点品牌与空铺，核对周末和日常到访目的','招商与运营','核对在营清单、铺位和价位，访谈未购买者。若确有需求缺口，先试一处短租或跨店活动。','绘制空铺、主力店及人流断点，在闲置界面测试临时展示位。','进店率、跨店购买率；仅分流原店则撤回。'],
 ['核对重合供给是否服务相同客群','招商与运营','抽查同类品牌的价格带、客群与消费目的，试一次互补联营，不直接撤换品牌。','对照不同楼层的同类铺位与入口可见性，试做分区导览。','跨店到访与实际购买；同质化不是已证实的客流原因。'],
 ['核实营业空间与垂直动线','建筑与物业','分楼层统计实际开铺、上下行与折返，试一场跨层活动。','核对商业边界、营业楼层与扶梯视线，实测折返后再试跨层标识。不要按模型改变建筑高度或容积率。','跨层率、总进店量；若只是重分配，不扩大。'],
 ['逐一核验入口和实际开放时段','建筑与物业','记录各入口分时进店和问路次数，比较不同开闭时段。','核对地下、地面与连廊入口。实走后仅在确认绕行处试临时导视，候选为零不等于没有入口。','到达时长、总进店量与入口分流。'],
 ['查清客源方向和到达断点','城市设计与管理','分午间、晚间记录客源方向与到店目的，试行分时活动。','从居住区、办公区及公共空间实走至商场，记录绕行、路口等待和界面断点，再试临时导览。','分时进店量、路径耗时和问路次数。'],
 ['实走换乘与过街路线','城市设计与交通管理','访谈乘客最后一段到店路径，测试站点到店路线指引。','沿公交和轨交主要来向计时，核验过街、接驳与遮挡，设置一条对照路线。','到店耗时、进店率与总到访。'],
 ['核验邻近活动能否接续到店','片区运营与城市设计','访谈离场人群的下一站，核实真实联访后与邻近场所试一次时段联动。','从附近活动场所步行至项目入口，记录过街、街面连续性与等候空间，设临时连接指引。','联访比例、到达时长和净新增进店。'],
 ['调查运动结束后的下一站','片区运营与城市设计','在场馆散场和培训结束时访谈陪同者，验证补给、等候与就餐需求，再试短时联动。','实走场馆到入口，核实绕行与陪同者等候点，测试临时座椅或路线标识。','运动后联访比、进店量和等候体验。'],
 ['记录离店原因和主动停步','体验运营与设计','区分通勤、快购、排队与主动停留；在已确认断点试短时体验。','记录座椅使用、视线、休息区与跨层动线；可移动座椅不得占用疏散通道。','主动停留、跨层与二次消费；排队延长不算改善。'],
 ['复测营业状态与样本边界','调研团队','核实正常营业日期、活动及天气，在两个普通周补采相同日型。','复核计数边界、入口和实际开放区域，校准观测范围。','先确认口径一致，补测之前不据此改造。'],
 ['保持现状并监测变化','设计与运营','记录客群来源与活动安排，保留已有优势，先监测而不扩大投入。','复查开放界面和到达路径，形成对照底图，不预设需要施工。','同日型复测；若连续异常，再启动核查。']
];
function make(n,priority,k,reason){let [name,owner,ops,design,kpi]=book[n];return {id:'p'+n,priority,k,name,owner,ops,design,kpi,reason,cost:n===9||n===10?'复测 · 低成本':'核查后微试点 · 低至中成本'}}
// Gap weights are a local screening rule, not a causal or predicted improvement.
function compare6(m,peers,a){
 const vals=Core.values(m,a.s),rows=peers.map(x=>Core.values(x,a.s));
 const list=a.rec.shap.map((shap,k)=>{
  const group=idx(k),v=vals[k],vs=rows.map(x=>x[k]).filter(Number.isFinite),n=vs.length,med=Core.median(vs),lo=q1(vs),hi=n>=5?-q1(vs.map(x=>-x)):null;
  const valid=n>=5&&Number.isFinite(v)&&Number.isFinite(med),delta=valid?v-med:null,spread=valid?hi-lo:null;
  const caution=(k===6&&m.supplement)||(group===0&&m.fixed[0]<20)||(k===9&&v===0);
  const exclude=k===7?'等级仅用于分组':!valid?'参照不足':caution?'先核实原始记录':k===13?'水体仅作背景':a.t>=2?'留人不排序':shap>=0?'未下拉预测':a.g[group]>=0?'该组整体未下拉':!delta?'与中位数相同':!(spread>0)?'同级差异不足':'';
  const weight=valid&&spread>0?Math.min(1,Math.abs(delta)/spread):0;
  const score=exclude?0:-shap*weight;
  return {k,group,v,med,n,lo,hi,shap,delta,spread,weight,score,exclude};
 });
 const downs=list.filter(f=>f.shap<0).sort((x,y)=>x.shap-y.shap||x.k-y.k);
 downs.forEach((f,j)=>f.pull=j+1);a.downCount=downs.length;
 a.factors=list;a.effects=list.slice().sort((x,y)=>Math.abs(y.shap)-Math.abs(x.shap)||x.k-y.k);
 a.candidates=list.filter(f=>f.score>0).sort((x,y)=>y.score-x.score||x.shap-y.shap||x.k-y.k);
}
function difference(f){if(!Number.isFinite(f.delta))return '—';const d=Math.abs(f.delta),k=f.k,pc=Core.metrics[k][2]==='%';
 if(!d)return '持平';const n=pc?d*100:d;
 const s=n<.01?'不足0.01':Core.fmt(n,Number.isInteger(n)?0:2);
 return (f.delta<0?'低 ':'高 ')+s+(pc?' 个百分点':' '+Core.metrics[k][2]);}
function reason6(f){return `${short[f.k]}：本店 ${Core.show(f.k,f.v)}，同级中位 ${Core.show(f.k,f.med)}，${difference(f)}。本店模型贡献 ${Core.fmt(f.shap,1)} 人/公顷，在拉低到访预测的因素中排第 ${f.pull}。`}
function select6(a){
 const ranked=[];
 for(const f of a.candidates){const j=f.group,k=f.k;
  const outside=f.v<f.lo||f.v>f.hi,top=a.level[j]>=[...a.level].sort((x,y)=>y-x)[1];
  const stable=a.other[j]<0&&a.noB4[j]<0;
  const strong=outside&&f.pull<=3&&stable&&top&&!a.large;
  const n=k<4?(k?1:0):k<10?(k===9?3:2):k<18?(k>=16?5:4):k===19?7:6;
  const why=[!outside?'差距仍在同级常见范围内':'',f.pull>3?'负向影响未进前三':'',!stable?'换尺度或去等级后组方向变化':'',!top?'该组在同级模型中的重要性未进前二':'',a.large?'本店预测误差较大':''].filter(Boolean);
  ranked.push({...make(n,strong?'先查':'再核实',k,reason6(f)),factor:f,strong,why:why.join('；')||'这项指标超出同级常见范围，负向影响排在前三，换尺度后该组仍拉低预测。'});
 }
 // Classify all factors before selecting a representative for each group.
 ranked.sort((x,y)=>Number(y.strong)-Number(x.strong)||y.factor.score-x.factor.score);
 const seen=new Set();
 for(const p of ranked){if(seen.has(p.factor.group))continue;seen.add(p.factor.group);p.rank=a.plans.length+1;a.plans.push(p);if(a.plans.length===3)break}
}
function run(m,s,t,extra=null){
 const y=(extra?.[m.id]?.y||m.y)[t],grade=Core.getGrade(m,extra),peers=STUDY.filter(x=>x.id!==m.id&&Core.getGrade(x,extra)===grade),vs=peers.map(p=>(extra?.[p.id]?.y||p.y)[t]).filter(Number.isFinite),cut=q1(vs),ok=Number.isFinite(y)&&cut!=null;
 const a={t,s,y,grade,cut,median:Core.median(vs),n:vs.length,low:ok&&y<cut,ok,order:[],pairs:[],plans:[],mode:'check',label:targets[t]+' · '+(s?5:1)+' km'};
 function stop(mode,title,note,n=9){a.mode=mode;a.title=title;a.note=note;a.plans=[make(n,n===8?'踏勘':'补测',22+t,note)];return a}
 if(extra)return stop('custom','仅作同级对照','临时导入不对应原模型。请核实数据版本与采样范围，不套用历史贡献。');
 if(m.id==='WS_269')return stop('closed','闭店期 · 暂停经营判断','样本日处于闭店调改期。先补采正常营业数据。');
 if(!ok)return stop('missing','待补足可比样本','需要本店数值和至少五家有效同级参照。');
 const h=4*s+t,task=RESEARCH.tasks[h],rec=task.data[m.id],alt=RESEARCH.tasks[4*(1-s)+t],g=sum(rec),other=sum(alt.data[m.id]),level=task.levels[grade],noB4=E.noB4[h][m.id],gradeKey=['international','city','district','community'][Core.grades.indexOf(grade)];
 const hit=x=>x.scale===task.scale&&x.target==='Y'+(t+1);
 const items=E.gradeItems.filter(x=>hit(x)&&x.group===gradeKey).sort((x,y)=>x.rank-y.rank).map(x=>({...x,k:codes.indexOf(x.feature),range:E.gradeRankRange[[x.scale,x.target,x.group,x.feature].join('|')]}));
 const error=Math.abs(y-rec.pred),large=error>task.mae,extreme=error>2*task.mae;
 Object.assign(a,{task,rec,g,level,noB4,other,items,large,extreme,error,importance:E.importance[h],altTop:neg(other)[0],altR2:alt.r2,positive:[0,1,2,3].filter(j=>g[j]>0).sort((i,j)=>g[j]-g[i])[0]});
 compare6(m,peers,a);
 if(t>=2)return stop('stay','留人先踏勘，不按模型排序',t===2?'周三预测不及均值基线。请记录停步位置、排队和离店原因。':'周六预测力很弱。先区分主动驻足与被动等待，再核验楼层动线。',8);
 a.pairs=E.topInteractions.filter(hit).sort((a,b)=>a.rank-b.rank).map(x=>{
  const vs=E.interactions.find(p=>hit(p)&&p.u===x.u&&p.v===x.v).values,own=vs.find(v=>v[6]===m.id),med=[0,1].map(k=>Core.median(vs.map(v=>v[k]))),cell=v=>2*(v[0]>=med[0])+(v[1]>=med[1]);
  return {...x,ks:[codes.indexOf(x.u),codes.indexOf(x.v)],own,med,cell:cell(own),bins:[0,1,2,3].map(c=>{const b=vs.filter(v=>cell(v)===c);return {n:b.length,med:Core.median(b.map(v=>v[2]))}})}
 });
 a.order=neg(g);
 if(!a.low){a.mode='monitor';a.title='未触发低密度筛查';a.note='本店不低于同级下四分位。负贡献不自动代表需要更新。';a.plans=[make(10,'监测',22+t,a.note)];return a}
 if(!a.order.length)return stop('gap','实测偏低，四组均未下拉','模型未解释本次低值。优先核实营业状态、统计范围与采样日，不强行指定改造方向。');
 if(extreme)return stop('retest','先复测到访密度','本店误差超过该任务平均绝对误差的两倍，暂不推荐改造。');
 select6(a);
 if(!a.plans.length)return stop('gap','先补证据','没有同时满足同级差距、模型下拉与数据要求的方向。');
 const first=a.plans[0];a.title=first.priority+' · '+short[first.k];a.note=first.reason;return a;
}
return {run,labels,letters,codes,short,idx,title,targets,q1,difference,reason6};
})();