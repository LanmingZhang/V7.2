/* The target stays independent of the displayed map layer. */
'use strict';
const D5=Decision, signed5=n=>Core.signed(n,goal>1?3:1),unit5=()=>goal>1?'小时':'人/公顷';
const tag5=(key,n,label,on)=>`<button data-${key}="${n}" aria-pressed="${on}">${label}</button>`;
const layer5=(k,label)=>tag5('layer',k,label||`${D5.codes[k]} ${D5.short[k]}`,i===k);
const caption5=(a,b='')=>`<h3>${a}<small>${b}</small></h3>`;
function grade5(){return `<p class="warn5">${caveat(m)}${m.fixed[9]===0?'未筛得候选入口不代表没有入口。':''}</p>`}
function actual5(a){return !a.ok?'有效参照或本店观测不足':`${display(22+goal,a.y)}，${a.low?'低于':'不低于'}同级下四分位 ${display(22+goal,a.cut)}。`}
function headline(a,desc=true){return `<section class="lead5"><small>${a.label}　/　${a.mode==='closed'?'样本异常':!a.ok?'待补数据':a.low?'低于同级下四分位':'未触发低值线'}</small><h2>${a.title}</h2>${desc?`<p>${a.note}</p>`:''}</section>`}
function problem5(a){
 const d=diagnostics(z)[0],x=EVIDENCE.gradeActual[z.grade],c=EVIDENCE.childGroups.findIndex(g=>g.ids.includes(m.id));
 return `${caption5('样本日表现','点行切换目标 · 参照排除本店')}<div class="vals5"><div><span>目标</span><span>本店</span><span>同级中位</span><span>下四分位</span></div>${D5.targets.map((name,j)=>{const q=z.stats[22+j],f=n=>valid(n)?fmt(n,j<2?0:2):'—',low=q.n>=5&&valid(q.v)&&q.v<q.q1&&a.mode!=='closed';return tag5('goal',j,`<span>${name}</span><b class="${relative52(q)}">${low?'↓ ':''}${f(q.v)}</b><span>${f(q.med)}</span><span>${q.n>=5?f(q.q1):'—'}</span>`,goal===j)}).join('')}</div><p class="muted5">聚人：人/公顷　·　留人：小时　·　↓ 严格低于筛查线</p>
 <section class="lead5"><small>${a.label} · 有效参照 ${a.n} 家</small><h2>${a.mode==='closed'?'闭店期 · 复测优先':!a.ok?'资料不足':a.low?(goal<2?'到访密度偏低':'停留时间偏短'):'未触发低值筛查'}</h2><p>${actual5(a)}${goal>=2?'短停也可能是高效消费，需现场核查。':''}</p></section>${grade5()}
 ${caption5('供给相似度',d.status)}<p>${d.body} 同质化是独立线索，不直接解释到访不足。</p><div class="chips5">${[1,2,3].map(k=>layer5(k)).join('')}</div>
 ${!extra&&a.mode!=='closed'?`${caption5('周六与周三','研究汇报 · P09 / P13–14')}<p>本店密度变化 ${m.y[0]?Core.signed(100*(m.y[1]/m.y[0]-1),1)+'%':'基数为零'}；${z.grade} ${x.n} 家中有 ${x.up} 家上升，增幅中位数 ${Core.signed(x.change*100,1)}%。</p><p>${layer5(26,'亲子占比 '+pct(m.childShare))} 位于按占比升序的第 ${c+1} 组（每组 20 家），组内变化中位数 ${Core.signed(EVIDENCE.childGroups[c].change*100,1)}%。分组含本店，不是招商收益。</p>`:''}`;
}
function cross5(a){return [0,1].map(s=>{const b=s===r?a:Decision.run(m,s,goal,extra);return tag5('range',s,`<small>${s?5:1} km · R² ${fmt(b.task.r2,3)}</small><strong>${!b.order.length?'无净下拉':D5.title(b.order[0])}</strong>`,s===r)}).join('')}
function groupTable(a){
 const max=Math.max(...a.g.map(Math.abs),1e-7);
 return `<div class="g5"><div><span>分组</span><span>总体</span><span>${z.grade}</span><span>本店净贡献</span><span>${unit5()}</span></div>${a.g.map((x,j)=>`<button data-group="${j}" aria-pressed="${j===focusG()}"><b>${D5.letters[j]} ${D5.labels[j]}</b><span>${pct(a.task.groups[j])}</span><span>${pct(a.level[j])}</span><i><u style="${x<0?'right':'left'}:50%;width:${49*Math.abs(x)/max}%;background:var(--${x<0?'orange':'mint'})"></u></i><strong class="${x<0?'minus5':'plus5'}">${signed5(x)}</strong></button>`).join('')}</div>`;
}
function focusG(){return i>=0&&i<22?D5.idx(i):analysis5.order[0]??0}
function factors5(a){
 const j=focusG(),fs=featureOrder(a.rec).filter(x=>D5.idx(x.k)===j),rr=a.noB4[j];
 return `<div id="group5"></div>${caption5(D5.title(j)+' · 组内拆解','点指标看地图')}<div class="factor5"><div><span>指标</span><span>本店贡献</span><span>同级份额</span><span>去一折名次</span></div>${fs.map(({k,value})=>{const item=a.items.find(x=>x.k===k);return tag5('layer',k,`<span>${D5.codes[k]} ${D5.short[k]}</span><b class="${value<0?'minus5':'plus5'}">${signed5(value)}</b><span>${item?pct(item.share):'已剔除'}</span><span>${item?item.range.join('–'):'—'}</span>`,i===k)}).join('')}</div>
 <p class="muted5">去等级模型本店 ${D5.letters[j]} 组 ${signed5(rr)} ${unit5()}。名次为同级 21 项中轮流去一空间折后的范围，区间宽需谨慎。</p><details><summary>同级与全样本的前三项</summary><p>同级（去 B4，${a.items[0].n} 家）：${a.items.slice(0,3).map(q=>layer5(q.k,`${q.feature} ${D5.short[q.k]} ${pct(q.share)}`)).join(' ')}</p><p>全样本（22 项）：${Object.entries(a.importance).sort((u,v)=>u[1][1]-v[1][1]).slice(0,3).map(([k,q])=>layer5(D5.codes.indexOf(k),`${k} ${D5.short[D5.codes.indexOf(k)]} ${pct(q[0])}`)).join(' ')}</p><p>单项份额按平均绝对贡献归一，不能相加当作组份额。</p></details>`;
}
function pair5(a){const p=a.pairs[pairIndex]||a.pairs[0],x=p.ks[0],y=p.ks[1],q=['低 / 低','低 / 高','高 / 低','高 / 高'];
 return `<div id="pair5"></div>${caption5('指标交互 · 前三组','研究汇报 · P15–16')}<div class="tabs5">${a.pairs.map((v,j)=>tag5('pair',j,`${v.rank}　${v.u} × ${v.v}`,v===p)).join('')}</div>
 <div class="chips5">${layer5(x)} × ${layer5(y)}</div><p>全样本平均绝对交互强度 ${fmt(p.strength,1)}；本店有符号交互 ${signed5(p.own[3])} 人/公顷。交互已包含在贡献中，不再加总。</p>
 <div class="cells5">${p.bins.map((b,j)=>`<div class="${j===p.cell?'here5':''}">${q[j]}<strong>${b.n?fmt(b.med,0):'—'}</strong><small>${b.n} 家${j===p.cell?' · 本店':''}</small></div>`).join('')}</div>
 <p class="muted5">四格为周${goal?'六':'三'}实际密度中位数（人/公顷）。按 ${p.u} / ${p.v} 分组，≥ 中位数算高（${p.med.map(v=>fmt(v,2)).join(' / ')}）。样本构成不同，不能换算更新收益。</p>
 <p>${p.u==='A1'&&p.v==='D2'?'现场核查：培训或运动结束后，陪同者会去哪里休息、补给？':p.u==='A1'&&p.v==='D1'?'问顾客会连续逛两处还是二选一，区分联访与分流。':'实地对照两项条件是否在同一条到访路径上出现。'}</p>`}
function quality5(a){const q=a.task,p=a.rec;return `<p>空间五折 R² ${fmt(q.r2,3)}，均值基线 ${fmt(q.baseline_r2,3)}。实测 ${display(22+goal,a.y)}，折外预测 ${display(22+goal,p.pred)}；绝对误差 ${fmt(a.error,goal>1?3:1)}，任务 MAE ${fmt(q.mae,goal>1?3:1)} ${unit5()}。</p>`}
function why5(a){
 if(!a.task)return headline(a)+grade5();
 if(goal>1)return headline(a)+quality5(a)+caption5('现场记录顺序','不按贡献排序')+'<p>① 记录入口与第一处停步　② 区分候场、排队与主动驻足　③ 访谈离店原因并记录跨层路径。</p><div class="chips5">'+layer5(5)+layer5(9)+'</div><p>项目范围和入口候选仅用于定位，不代表停留体验。</p>';
 return headline(a,false)+`<div class="cross5">${cross5(a)}</div>`+caption5('四组证据','<button class="skip5" data-skip="group">组内指标 ↓</button> <button class="skip5" data-skip="pair">交互四格 ↓</button>')+groupTable(a)+`<p class="muted5">橙色为下拉，绿色为上推。份额不是客流占比。总体及本店用 22 项；同级用去等级模型，口径不可相减。</p>`+factors5(a)+pair5(a)+caption5('模型适用范围','CatBoost · 80 家')+quality5(a)+grade5()+`<p>双圈重叠，周三、周六均为单一样本日。模型 B5 使用原训练高度，地图为核查高度；10 家 B3 训练时折内插补。</p><button data-act="ml">查看全部 22 项贡献</button>`;
}
function bridge5(a){
 if(!a.low||a.mode!=='check'||!a.pairs.length)return '';
 const p=a.pairs[pairIndex]||a.pairs[0],links=p.ks.map(k=>D5.short[k]).join(' × ');
 const note=p.u==='A1'&&p.v==='D2'?'在运动场馆离场时段核对陪同者是否继续到店补给。':p.u==='A1'&&p.v==='D1'?'访谈顾客是跨店联访还是二选一，对照差异化供给。':'分别走访两项条件所在位置，核对它们是否出现在同一次出行中。';
 return `联查 ${links}：本店交互 ${signed5(p.own[3])} 人/公顷。${note}交互正负不能直接证明协同或分流。`;
}
function action5(a){return headline(a)+`<div class="tabs5 role5">${tag5('lens','ops','商业运营',lens==='ops')}${tag5('lens','design','建筑与城市设计者',lens==='design')}</div>`+grade5()+a.plans.map((p,j)=>`<section class="job5"><small>${p.priority}　/　${p.owner}　·　${p.cost}</small><h2>${p.name}</h2>${j?`<p class="muted5">${p.reason}</p>`:''}<p>${p[lens]}</p>${!j&&bridge5(a)?`<p class="muted5">${bridge5(a)}</p>`:''}<p class="muted5">复核：${p.kpi}</p><div class="line">${layer5(p.k,'地图 · '+(D5.short[p.k]||D5.targets[goal]))}<button data-enroll="${p.id}" class="solid">${p.id===picked()?'继续复核':'选择此项'} →</button></div></section>`).join('')+(goal<2&&a.positive!=null&&!a.extreme&&a.mode!=='gap'?`<p class="plus5">保留线索 · ${D5.title(a.positive)} 净上推。先核实已有优势，避免盲目替换。</p>`:'')+`<details><summary>核查顺序如何确定？</summary><p>${rule5}</p></details>`}
const rule5='仅在到访密度低于同级下四分位时筛选更新方向。预测误差超过平均绝对误差两倍时先复测。模型贡献解释预测值，不是改造增量。';

const cache5=new Map();let persistent5=true;
const contextKey=()=>['retail-v6',m.id,r,goal].join(':');
function entry5(){const key=contextKey();if(!cache5.has(key)){let obj={};try{if(!extra)obj=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{persistent5=false}cache5.set(key,obj)}return cache5.get(key)}
function save5(){if(!extra)try{localStorage.setItem(contextKey(),JSON.stringify(entry5()))}catch{persistent5=false}}
const picked=()=>entry5().selected;
const chosen=()=>{const list=tasks52(analysis5);return list.find(p=>p.id===picked())||list[0]||null};
const record=()=>chosen()?(entry5()[chosen().id]??={}):{};
function result5(x){const num=k=>x[k]!=null&&x[k]!==''&&Number.isFinite(+x[k])&&+x[k]>=0&&(goal<2||+x[k]<=24)?+x[k]:null,[b,f,c,d]=['before','after','cb','ca'].map(num);
 if([b,f].includes(null))return '请填有效前后值：非负，停留不超过 24 小时。';
 let line=`本店变化 ${signed5(f-b)} ${unit5()}${b?`（${Core.signed(100*(f-b)/b,1)}%）`:' · 零基线不算增幅'}`;
 return line+([c,d].includes(null)?'；缺有效对照，暂不算净差。':`；扣除对照变化后 ${signed5((f-b)-(d-c))} ${unit5()}。仅作描述，不证明因果。`)
}
const validTrial=()=>['before','after','cb','ca'].every(k=>{const x=record()[k];return x==null||x===''||(Number.isFinite(+x)&&+x>=0&&(goal<2||+x<=24))});
function trial5(a){const p=chosen(),x=record();const input=(k,label,type='text')=>`<label>${label}<input type="${type}" ${type==='number'?'step="any" min="0" '+(goal>=2?'max="24"':''):''} maxlength="90" data-input="${k}" value="${esc(x[k])}"></label>`;
 return `${caption5(a.label,'现场记录 · '+unit5())}<select id="pick5" aria-label="复核任务">${tasks52(a).map(v=>`<option value="${v.id}" ${p.id===v.id?'selected':''}>${v.priority} · ${v.name}</option>`).join('')}</select><p>${p.kpi}</p><p class="muted5">${reviewCycle}</p>
 <div class="form5">${input('owner','责任人 / 团队')}${input('dates','复测日期与时段')}${input('before','本店 · 试点前','number')}${input('after','本店 · 试点后','number')}${input('cb','对照 · 同期前','number')}${input('ca','对照 · 同期后','number')}</div>
 <p id="result5" aria-live="polite">${result5(x)}</p><textarea maxlength="1200" aria-label="现场记录" data-input="memo" placeholder="填写对照对象、现场证据、天气与促销差异、试点调整理由。">${esc(x.memo)}</textarea>
 <div class="tabs5">${['待复测','保留','调整','撤回'].map(n=>tag5('outcome',n,n,n===(x.outcome||'待复测'))).join('')}</div><p class="muted5" id="saved5">${status5()}</p><button data-reset5>清空当前任务记录</button>`}
const status5=()=>extra||!persistent5?'仅本页临时保留，刷新前请导出报告。':'自动保存于当前浏览器与访问地址，按店 / 目标 / 尺度 / 任务分开。结论由团队填写。';
function editTrial(e){const el=e.target;if(el.id==='pick5'){entry5().selected=el.value;save5();const p=chosen();if(p){i=p.k;atlas.set(z,i,extra,'keep')}drawSide(true);return}const k=el.dataset.input;if(!k)return;record()[k]=el.value;
 if(['before','after','cb','ca'].includes(k)){
  record().outcome='待复测';many('button[data-outcome]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.outcome==='待复测'))
 }
 save5();one('#result5').textContent=result5(record());one('#saved5').textContent=status5()}
function handleDesk(d){
 if(hit51(d))return true;
 if(d.skip){const box=one('.vbody'),node=one('#'+d.skip+'5');if(node)box.scrollTop+=node.getBoundingClientRect().top-box.getBoundingClientRect().top}
 else if(d.goal!=null){goal=+d.goal;pairIndex=0;jumpStep(step)}
 else if(d.group!=null||d.layer!=null){const y=one('.vbody')?.scrollTop;const k=d.group!=null?featureOrder(analysis5.rec).find(x=>D5.idx(x.k)===+d.group).k:+d.layer;chooseMetric(k);if(one('.vbody'))one('.vbody').scrollTop=y||0;if(d.group!=null)handleDesk({skip:'group'})}
 else if(d.pair!=null){pairIndex=+d.pair;drawSide(true);try{history.replaceState(null,'',location.href.replace(/pair=\d/,'pair='+pairIndex))}catch{}}
 else if(d.lens){lens=d.lens;update('keep')}
 else if(d.enroll){entry5().selected=d.enroll;save5();jumpStep(4)}
 else if(d.outcome){const x=record();if(d.outcome!=='待复测'&&(!validTrial()||!x.before||!x.after)){one('#saved5').textContent='先填写有效的本店前后值，再选择复核结论。';return}x.outcome=d.outcome;save5();drawSide(true)}
 else if(d.reset5!=null){if(confirm('只清空本店当前目标、尺度与任务的复核记录？')){delete entry5()[chosen().id];save5();drawSide()}}
 else return false;return true
}
function desk(){const next=['','影响因素','更新方向',role51==='owner'?'评估更新策略':'查看业态推荐'];return `${step>=3?roles72():''}${step===4?(role51==='shop'?'<div class="dual71"><b>业态推荐报告</b><span>周三＋周六聚人　/　'+z.km+' km</span></div>':''):`<div class="tabs5 goals5">${D5.targets.map((t,j)=>tag5('goal',j,t,j===goal)).join('')}</div>`}<div class="vbody">${[null,problem51,impact51,matrix51,action51][step](analysis5)}</div><div class="go5"><button data-act="${step===3?'consult':'detail'}">${step===3?'问本店':'地图依据'}</button><button data-step="${step-1}">上一步</button>${step<4?`<button class="solid" data-step="${step+1}">${next[step]} →</button>`:'<button class="solid" data-act="report">预览报告 →</button>'}</div>`}
function reportResearch51(){const a=analysis5,x=record(),p=chosen(),d=diagnostics(z)[0];
 const table=(head,rows)=>`<table><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const md=a.task&&goal<2?table(['组别','全样本','同级（去等级）','本店贡献','去等级本店'],a.g.map((v,j)=>[D5.title(j),pct(a.task.groups[j]),pct(a.level[j]),signed5(v),signed5(a.noB4[j])]))+`<p>本店贡献单位：${unit5()}。模型基准 ${fmt(a.rec.base,1)} 加四组净贡献等于折外预测。另一尺度 ${r?1:5} km：${a.altTop==null?'没有下拉组':'最大净下拉为 '+D5.title(a.altTop)}。尺度重叠，不累加。</p>`+table(['指标交互前三','平均绝对强度','本店有符号交互'],a.pairs.map(v=>[v.u+' × '+v.v,fmt(v.strength,1),signed5(v.own[3])]))+'<p>交互项不再加总。'+rule5+'</p>':'';
 return `<article class="report"><small>何以聚人，何以留人　 /　 V7.1　 /　课程内部 · 仅限本机</small><h1>${esc(m.name)} · ${a.label}</h1><p>${m.id}　${m.district}　${z.grade}　${z.mode}　${lens==='ops'?'商业运营':'建筑与城市设计者'}视角</p>
 ${summary6(a)}<h2>问题识别与模型归因</h2><p>${actual5(a)} 同级有效参照 ${a.n} 家。${caveat(m)}</p><p>供给核查：${d.body}</p>${a.mode==='check'?'':`<h3>${a.title}</h3><p>${a.note}</p>`}${a.task?quality5(a):''}${md}
 ${p?`<h2>试点记录 · ${p.name} · ${esc(x.outcome||'待复测')}</h2><p>${esc(x.owner||'未填团队')}　${esc(x.dates||'未填日期')}　/　${unit5()}</p><p>本店 ${esc(x.before||'—')} → ${esc(x.after||'—')}；对照 ${esc(x.cb||'—')} → ${esc(x.ca||'—')}。${result5(x)}</p><div class="memo">${esc(x.memo||'暂无现场记录')}</div><p>${reviewCycle}</p>`:''}
 <section class="break"><h2>指标附表 · ${z.km} km</h2><p>${boundaries}${method} ${extra?'行为值来自临时导入。':'行为：2023 年 6 月；品牌主要为 2026 年。'} B5 展示核查高度，模型采用训练表高度。入口未经现场逐项核实。${goal>=2?'停留不按 SHAP 排序。':''}</p>${table(['指标','本店','同级中位','有效参照',a.task&&goal<2?'本店 SHAP':'—'],z.stats.map((q,k)=>[names[k],esc(display(k,q.v)),k===7?'分级项':display(k,q.med),q.n,a.task&&goal<2&&k<22?signed5(a.rec.shap[k]):'—']))}</section></article>`;
}