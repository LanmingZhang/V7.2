/* V7.2 单项策略检查器。04 是单日问题，05 是双日评估。 */
'use strict';
const current72=()=>Project72.build(m,r,filter52,extra);
let first72=setup52.get('strategy'),firstProof72=setup52.get('view')==='proof';
const roles72=()=>`<div class="tabs5 role5 roles72">${tag5('role','owner','项目决策与设计者',role51==='owner')}${tag5('role','shop','店铺经营者',role51==='shop')}</div>`;
function resource72(a){const o=Shop7.build(m,a);
 return `<section class="res72"><h2>商圈资源机会识别</h2><p>${a.label} · 点选资源，在地图查看分布。05 再看双日业态评级。</p>`+(o.rows.length?`<div class="resourceGrid72"><small>资源 / 方向</small><small>本店</small><small>同级中位</small><small>机会值</small></div>`+o.rows.map(x=>`<button class="resourceGrid72" data-map7="${x.k}" aria-pressed="${i===x.k}"><b>${x.label}</b><span>${Shop7.val(x.k,x.v)}</span><span>${Shop7.val(x.k,x.med)}</span><b class="${x.why?'unadvised':x.v<x.med?'neg':'pos'}">${x.why?'—':num71(x.score)}</b><small>${x.why||x.kind+' · '+(x.matches.map(c=>c.name).join('、')||'未映射到具体业态')}</small></button>`).join('')+`<details><summary>复核原始数据与筛选方法</summary><p>机会值＝100 × 同级模型权重 × 本店与同级中位的绝对差 ÷ 两者较大值。供给偏少且负贡献看补足，偏多且正贡献看借势；不等同于馆内缺口或支付意愿。</p>${o.rows.map(x=>`<p>${x.label} · 权重 ${rate51(x.share)} · 本店贡献 ${sign71(x.shap)} 人/公顷</p>`).join('')}</details>`:`<p>${o.reason}</p>`)+`<p class="muted5">${o.hint||''}</p></section>`}
function active72(o=current72()){if(o.mode==='missing')return null;return o.list.find(x=>x.id===view51().pick72)||o.top||null}
function layer72(x){if(!x?.stars)return 22+(goal%2);return view51().proof72?x.k:({popup:0,pair:0,level:8,entry:9,street:9,block:15,stop:x.k,sport:19,event:x.k}[x.key]??x.k)}
function focus72(){const v=view51();v.all72=false;v.pick72=first72;v.proof72=firstProof72;first72=null;firstProof72=false;return layer72(active72())}
function hash72(){const x=active72();return x?'&strategy='+x.id+(view51().proof72&&x.stars?'&view=proof':''):''}
function pick72(id,tab=false){const v=view51(),b=one('.vbody'),y=b.scrollTop;v.pick72=id;v.log=false;const x=active72();if(!x)return;i=layer72(x);update('focus');const box=one('.vbody'),target=one('.detail72');if(tab)box.scrollTop=y;
 if(target&&(v.all72||target.getBoundingClientRect().bottom>box.getBoundingClientRect().bottom&&!tab||one('.stage72')?.getBoundingClientRect().bottom>box.getBoundingClientRect().bottom))box.scrollTop+=target.getBoundingClientRect().top-box.getBoundingClientRect().top;
 (tab?one('.views72 [aria-pressed=true]'):target)?.focus({preventScroll:true})}
function handle72(d){const v=view51();if(d.role){role51=d.role;jumpStep(step);return true}
 if(d.op6!=null){const t=generate52(analysis5)[+d.op6];if(t){first72=Project72.catalog.find(c=>c.key===t.art)?.id;jumpStep(4)}return true}
 if(d.pick72){pick72(d.pick72);return true}if(d.view72){v.proof72=d.view72==='proof';pick72(active72().id,true);return true}
 if(d.all72!=null){v.all72=!v.all72;drawSide();one('.vbody').scrollTop=0;return true}if(d.back72!=null){v.all72=false;drawSide();one('.vbody').scrollTop=0;return true}
 if(d.log72!=null){const x=active72(),t=generate52(analysis5).find(t=>t.art===x?.art&&t.k===x?.k);if(t){selectAction6(t);v.log=!v.log;drawSide(true);if(v.log)one('#pick5')?.scrollIntoView({block:'center'})}return true}return false}
const dayTable72=o=>table71(['到访密度','本店','同级中位','下四分位'],o.days.map(d=>[d.day,num71(d.y),num71(d.median),num71(d.cut)]));
function raw72(o,x){let html='<p>到访密度 · 人/公顷，参照排除本店</p>'+dayTable72(o);
 if(x?.stars){const f=x.f;html+=`<h3>${D5.codes[x.k]} · ${D5.short[x.k]} · ${f.n} 家可比</h3>`+table71(['本店','同级中位','下四分位','上四分位'],[[f.v,f.med,f.lo,f.hi].map(v=>display(x.k,v))])+table71(['样本','权重 / 名次','本店贡献','去等级贡献'],x.days.map(d=>[d.day,rate51(d.share,2)+' / '+d.rank,sign71(d.shap),sign71(d.alt)]))+table71(['样本','分组复算名次','误差 / MAE','复核'],x.days.map(d=>[d.day,d.range?.join('–')||'—',num71(d.err)+' / '+num71(d.mae),d.note]))+`<p>贡献与误差单位：人/公顷。去等级单项未收录时显示“—”，只核对因素组方向，不给高星。${o.matches.filter(y=>y.id===x.id&&y.k!==x.k).map(y=>'同策略另有 '+D5.short[y.k]+'（'+y.stars+' 星），不重复计票。').join('')}</p>`}
 return html+`<p>默认双日聚人，不混入留人模型。两日和两尺度不是独立样本。到访、周边设施及品牌名录时相不同（2023 / 2024 / 2026）。关联不代表改造收益。</p>`}
const rule72=`<p>先筛问题，再评策略。负向候选沿用 04 矩阵；无候选时，仅在两日到访均未触发低值、误差不高且可维护的指标高于同级上四分位、两日正向前五并通过复核时判为优势。资料缺失、闭店或判断暂停时不推断保持现状。</p><p>单日支持：同级权重前十、本店及组贡献方向符合、换尺度和去等级后组方向一致、有单项复算时也须同向、误差不超 MAE。改善还须入当日矩阵。1 星缺联动对象；2 星缺充分支持；3 星可调查。4 星须双日支持，分组复算均前十、去等级单项可核、差距超四分位区间且有强信号。跨层、沿街补偿最多 3 星。5 星另须直接机制、双日强信号、权重前五与同向前三、适配至少 80。</p><p>前两轴按两日名次每降一名减 5，方向不符的关联度为 0。差距为绝对差 / 四分位距，封顶 100。稳定性每日支持 30、复算前十 10、去等级单项同向 10。空间适配按作用机制、干预位置和协调主体预设，投入限制行动深度，不代表产权许可或造价。五维不取均值定星。</p>`;
const note72=(o,x)=>o.mode==='missing'?'<p>补齐正常营业期的到访和同级数据，再比较两个样本日。资料不足不等于无需更新。</p>':x?.id==='10'?(o.mode==='hold'?'':'<p>'+x.reason+'</p>')+'<p>保留当前开放入口、营业时段和正常使用的服务。按相同时段复测到访密度、停留时间与入口通行；若持续低于同级下四分位，返回 04 排查。</p>'+dayTable72(o):`<p>${x?.reason||'当前范围没有达到推荐门槛的策略。返回 04 调整范围。'}</p>`;
function explain72(x){return `<p><b>${D5.short[x.k]}</b>　本店 ${display(x.k,x.f.v)} / 同级中位 ${display(x.k,x.f.med)}</p><p>${x.days.map(d=>d.day+'：'+d.note).join('　·　')}</p><p>${x.reason}</p><p>${scope51[x.where]} · ${x.owner}。空间适配 ${x.fit}/100 为设计规则，须核实权属、成本与实际需求。</p>`}
function actionText72(x){return `<p><b>${x.plus?'维护重点：':''}${x.caption}</b></p><p>${x.phase} · ${x.owner}</p><p class="muted5">${x.caution}</p><h3>具体行动</h3><ol>${x.steps.map(t=>`<li>${t}</li>`).join('')}</ol><h3>如何验证</h3><p>${x.kpi}</p>`}
function projectPanel72(){const v=view51(),o=current72(),x=active72(o),proof=v.proof72,small=o.list.slice(0,3);if(x&&!small.includes(x))small[2]=x;
 const list=v.all72?o.list:small;
 const row=t=>`<button class="choice72 ${tone71(t)}" data-pick72="${t.id}" ${o.mode==='missing'?'disabled':''} aria-pressed="${x===t}"><small>${t.id}</small><span>${t.name}</span>${stars71(t)}<b>${t.status}</b></button>`;
 const stage=x?.stars?`<div class="views72">${tag5('view72','space','空间策略',!proof)}${tag5('view72','proof','评级依据',!!proof)}</div><div class="stage72">${proof?radar71(x.scores,Project72.axes):`<img src="${art52(x)}" alt="${x.caption} · 设计示意">`}</div><p class="map72">地图 · ${proof?'原始指标':'候选调查范围'} / ${D5.short[layer72(x)]}　${proof?'':'非实测轨迹'}</p>`+(proof?explain72(x):actionText72(x)):note72(o,x);
 const log=x?.stars&&generate52(analysis5).some(t=>t.art===x.art&&t.k===x.k)?`<button data-log72>${v.log?'收起':'展开'}${goal%2?'周六':'周三'}试点记录</button>`+(v.log?trial5(analysis5).replace(/<select id="pick5"[\s\S]*?<\/select>/,`<b id="pick5">${x.name}</b>`):''):'';
 return `<section class="project72"><div class="decision72 ${o.mode}"><div><strong>${o.title}</strong><small>${o.label}</small></div><p>${o.reason}</p></div>
 <div class="bar71"><b>更新策略推荐榜</b><button data-all72 aria-expanded="${!!v.all72}">${v.all72?'收起 ↑':'全部 10 项 ↓'}</button></div><div class="list72 ${v.all72?'full72':''}">${list.map(row).join('')}</div>
 <section class="detail72" tabindex="-1"><div class="title71 ${x?tone71(x):''}"><b>${x?x.name:'暂无推荐'}</b>${x?.stars?stars71(x):''}<button data-back72>回榜单 ↑</button></div>${stage}</section>
 <details class="raw71"><summary>复核原始数据</summary>${raw72(o,x)}<details><summary>评级规则与边界</summary>${rule72}</details></details>${log}<button data-act="report">导出报告 ↗</button></section>`}
function trialExport72(x){
 if(!x?.stars||goal>=2||extra)return '';
 const action=generate52(analysis5).find(t=>t.art===x.art&&t.k===x.k);
 const row=action&&entry5()[action.id];if(!row||!Object.values(row).some(v=>v!=null&&v!==''))return '';
 const field=k=>esc(String(row[k]??'').trim()||'—');
 return `<section style="break-inside:avoid;overflow-wrap:anywhere"><h2>试点记录 · ${x.name} · ${goal===0?'周三':'周六'}聚人</h2><p>团队 ${field('owner')}　/　时段 ${field('dates')}　/　${field('outcome')}</p><p>本店 ${field('before')} → ${field('after')}；对照 ${field('cb')} → ${field('ca')}。${result5(row)}</p><div class="memo">${field('memo')}</div></section>`;
}
function report72(){const o=current72(),x=active72(o);return `<article class="report print71"><small>V7.2　/　项目决策与设计者　/　${o.label}　/　${scope51[o.scope]} · ${effort51[o.effort]}</small><h1>${esc(m.name)} · 更新策略评估报告</h1><h2>${o.title}</h2><p>${o.reason}</p><h2>${x?x.id+'　'+x.name+' · '+(x.stars?x.stars+' 星 · ':'')+x.status:'暂无推荐'}</h2>`+(x?.stars?`<div style="break-inside:avoid"><img src="${art52(x)}" alt="${x.caption}" style="display:block;object-fit:contain;width:100%;height:235px;background:white">${actionText72(x)}</div><section style="break-inside:avoid"><h2>评级依据</h2><div class="paper71">${radar71(x.scores,Project72.axes)}<div>${explain72(x)}</div></div></section>`:note72(o,x))+`${trialExport72(x)}<section style="break-inside:avoid"><h2>复核原始数据</h2>${raw72(o,x)}</section><section style="break-inside:avoid"><h2>十项策略筛选</h2>${table71(['编号','策略','星级','状态'],o.list.map(t=>[t.id,t.name,t.stars??'—',t.status]))}</section><h2>评级方法 · 课程研究</h2>${rule72}</article>`}
