'use strict';
const targets=['周三到访密度','周六到访密度','周三人均停留','周六人均停留'];
const groups=['商业配置','建筑与项目','环境与交通','周边目的地'];
const taskOf=(s,t)=>RESEARCH.tasks[4*s+t];
const limitNote=t=>t===2?'周三停留的预测弱于均值基线，不据此安排更新优先级。':t===3?'周六停留预测力很弱，仅作访谈线索。':'到访模型有一定解释力，关联需经现场验证。';
const factorName=k=>k===8?'建筑高度（3 米/层）':names[k];
function caveat(p){
 return [p.id==='WS_269'?'采样时处于闭店改造期，不能代表正常经营。':'',p.fixed[0]<20?'观察品牌不足 20 个，先核对清单。':'',p.supplement?'项目开发强度沿用 Demo80 补录估值。':''].join('');
}
function featureOrder(rec){return rec.shap.map((value,k)=>({k,value})).sort((a,b)=>Math.abs(b.value)-Math.abs(a.value))}
function modelViewer(t=goal,s=r,page=0){
 if(m.id==='WS_269'&&!extra)return dialog('闭店期 · 待复测','<p>本店在采样期闭店，暂停经营归因。</p>');
 if(extra)return dialog('模型证据','<div class="help"><p>当前为临时数据。原模型仅对应课程 Demo80，恢复内置数据后可查看。</p><button data-act="import">管理数据</button></div>');
 const task=taskOf(s,t),p=task.data[m.id],order=featureOrder(p),prec=t<2?1:3;
 const unit=t<2?'人/公顷':'小时',f=v=>fmt(v,prec),num=v=>Core.signed(v,prec);
 const tabs=(arr,index,key)=>'<div class="mltabs">'+arr.map((v,j)=>'<button data-'+key+'="'+j+'" aria-pressed="'+(j===index)+'">'+v+'</button>').join('')+'</div>';
 const lines=innerHeight<660||innerWidth<560?3:5,total=Math.ceil(22/lines);
 page=clampPage(page,total);
 const row=({k,value})=>{
   const L=47*Math.abs(value)/Math.max(1e-10,Math.abs(order[0].value));
   return '<button class="effect" data-factor="'+k+'" title="查看地图与指标"><span>'+factorName(k)+'</span><i><b style="width:'+L+'%;'+(value<0?'right:50%;background:#d88947':'left:50%')+'"></b></i><strong>'+num(value)+'</strong></button>'
 };
 const shares=(values,label)=>'<div class="shares"><b>'+label+'</b>'+values.map((v,j)=>'<span>'+groups[j]+' '+pct(v)+'</span>').join('')+'</div>';
 dialog('模型证据 · '+m.name,'<div class="ml"><div class="mlnav">'+tabs(['周三到访','周六到访','周三停留','周六停留'],t,'target')+tabs(['1 km','5 km'],s,'scale')+'</div>'+
 '<div class="mlfacts">'+[['观测',f(m.y[t])],['折外预测',f(p.pred)],['模型基准',f(p.base)],['空间 R²',fmt(task.r2,3)]].map(([l,v])=>'<div>'+l+'<strong>'+v+'</strong></div>').join('')+'</div>'+
 '<div class="line"><b>本店 SHAP 贡献 · '+unit+'</b>'+arrows('ml',page,total)+'</div><div class="effects">'+order.slice(page*lines,page*lines+lines).map(row).join('')+'</div>'+
 '<p class="mlnote">向左降低预测，向右提高预测。点指标回地图。基准加全部贡献等于本店折外预测。</p>'+
 '<section class="mlcompare">'+shares(task.groups,'全市 22 项')+shares(task.levels[z.grade],z.grade+' 去等级')+'<p>组内贡献先相加，再按样本取绝对值均值占比。同级为去等级模型。全市交互强度最高的组合为 '+task.pair.map(factorName).join(' × ')+'。</p></section>'+
 '<p class="mlwarn">'+(m.id==='WS_269'?caveat(m):limitNote(t))+' CatBoost 空间五折，80 家，平均绝对误差 '+f(task.mae)+' '+unit+'，均值基线 R² '+fmt(task.baseline_r2,3)+'。</p>'+
 '<div class="line"><button data-ml-info>方法与分组</button><button data-ml-ask class="mainbtn">结合模型问更新建议</button></div></div>',true);
 popupContext=d=>modelViewer(t,s,page+d);
 one('.ml').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.target!=null){goal=+d.target;jumpStep(step);modelViewer(goal,s)}
  if(d.scale!=null){r=+d.scale;jumpStep(step);modelViewer(t,r)}
  if(d.factor!=null){modal.close();r=s;chooseMetric(+d.factor)}
  if(d.mlInfo!=null){
    setDialogPage('方法与分组',['<p>统一解释模型为 CatBoost。空间五折每次留出 16 家，本店在第 '+p.fold+' 折。计算本店预测时，训练集排除了本店。1 km 和 5 km 均使用同一组观测，5 km 包含 1 km。</p><p>模型 B5 按每层 3 米，本店 '+fmt(m.b5,0)+' m。地图高度采用核查表及每层 4.5 米估算。两种口径独立使用。</p>','<p>'+[task.groups,task.levels[z.grade]].map((v,n)=>(n?z.grade+'（去等级模型）':'全市')+'　'+v.map((x,j)=>groups[j]+' '+pct(x)).join('、')).join('。</p><p>')+'。</p><p>全市交互强度最高的组合为 '+task.pair.map(factorName).join(' × ')+'。'+'</p><p>全市与同级使用不同模型，不能直接相减。折外贡献仅解释预测。周三和周六为 2023 年 6 月样本，品牌快照主要为 2026 年。</p>'].map(h=>h+'<button class="mainbtn" data-act="returnML">返回模型证据</button>'));
    actions.returnML=()=>modelViewer(t,s,page)
  }
  if(d.mlAsk!=null)AskLocal.ask((s?5:1)+'公里'+targets[t]+'的模型依据和更新建议',m.id);
 };
}