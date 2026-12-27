/* Offline strategy generator: asset, instructions and indicators share one key. */
'use strict';
const setup52=new URLSearchParams(location.hash.slice(1));
const filter52={scope:/^[0-3]$/.test(setup52.get('scope'))?+setup52.get('scope'):0,effort:/^[0-3]$/.test(setup52.get('effort'))?+setup52.get('effort'):2};
const roleName52=()=>'项目决策与设计者';
function generate52(a){return Actions6.build(a,lens,filter52)}
function tasks52(a){return a.mode==='check'?generate52(a):a.plans.slice(0,1)}
function conditions52(a){return `${a.label} · ${roleName52()} · ${effort51[filter52.effort]}${filter52.scope?' · '+scope51[filter52.scope]:''}`}
function noPlan52(a,report){return a.mode==='check'?'<p>当前条件没有匹配行动。请在 04 更换可调整范围，或调整投入上限。</p>':`<section class="lead5"><h2>${a.title}</h2><p>${a.note}</p><p>${a.plans[0][lens]}</p><small>本轮不生成改造图。${a.plans[0].kpi}</small></section>`}
function matrix51(a){if(role51==='shop')return resource72(a);const list=generate52(a);
 const controls=
 `<div class="limits51">${[scope51,effort51].map((names,k)=>`<label>${k?'投入上限':'可调整范围'}<select aria-label="${k?'投入上限':'可调整范围'}" data-limit="${k?'effort':'scope'}">${names.map((name,j)=>`<option value="${j}" ${filter52[k?'effort':'scope']===j?'selected':''}>${name}</option>`).join('')}</select></label>`).join('')}</div>`;
 if(!list.length)return controls+noPlan52(a);
 return controls+matrix6(a,list)}
function num52(j){return String(j+1).padStart(2,'0')}
function art52(t){return t.art==='entry'?figs51[0]:strategyArt51[t.art]}
function sheet52(t,j,report){const source=art52(t);
 const figure=source?`<figure style="margin:8px 0 12px;break-inside:avoid"><img src="${source}" alt="${t.caption} · 设计假设" style="width:100%;height:${report?210:203}px;object-fit:contain;display:block;background:white;border-radius:7px"><figcaption style="font-size:13px;line-height:1.55;margin-top:6px"><b>${t.caption}</b><br>${t.caution}</figcaption></figure>`:'<p>该策略暂无对应图解。</p>';
 return `<section class="action52" data-strategy="${t.art}" style="break-inside:avoid"><small>行动 ${num52(j)}　/　${t.priority} · ${scope51[t.where]}</small><h2>${t.name}</h2><h3>研究依据</h3><p>${t.evidence}</p>${t.reason.includes('须先核实')?'<p>数据质量有限，先核实指标和分组口径。</p>':''}<h3>空间策略示意</h3>${figure}<p class="muted5">${t.why}　仅表示调查顺序，不等于改造收益。</p><h3>具体行动</h3><ol>${t.steps.map(x=>`<li>${x}</li>`).join('')}</ol><h3>如何验证</h3><p>${t.kpi}</p><p class="team52">建议责任方：${t.owner} · ${t.phase}</p>${report?'':`<button data-evidence52="${j}" data-metric52="${t.k}">地图依据 · ${D5.short[t.k]||D5.targets[goal]}</button> <button data-trial6="${j}">记录本项试点</button>`}</section>`}
function owner51(a,report=false){const list=generate52(a),filter=`<div class="context52"><span>${conditions52(a)}</span>${report?'':'<button data-step="3">调整条件</button>'}</div>`;
 if(!list.length)return filter+noPlan52(a,report);
 const jump=report||list.length<2?'':`<div class="toc52">${list.map((t,j)=>`<button data-jump52="${j}">${num52(j)} ${title6(t)} ↓</button>`).join('')}</div>`;
 return filter+jump+list.map((t,j)=>sheet52(t,j,report)).join('')+'<p class="muted5">灰色为建筑，绿色为公共空间，橙色为试点介入。箭头只表达设想。图解由 Google Flow · Nano Banana 3 生成。</p>'}
const short52={sport:'场馆步行',street:'沿街休息',block:'街坊来向',stop:'站点接续',popup:'快闪试点',level:'跨层导向',entry:'入口导向',event:'活动联访',pair:'跨店联动'};

function selectAction6(t){if(!t||picked()===t.id)return;entry5().selected=t.id;save5()}
// Scrolling the action book follows the evidence layer, never a fabricated line.
document.addEventListener('scroll',e=>{
 const box=e.target;if(step!==4||role51!=='owner'||!box.matches?.('.vbody')||!box.isConnected)return;
 if(view51().log)return;
 const list=box.querySelectorAll('[data-strategy]');if(!list.length)return;
 const cut=box.getBoundingClientRect().top+box.clientHeight*.39;let at=0;
 list.forEach((el,j)=>{if(el.getBoundingClientRect().top<=cut)at=j});
 const k=Number(list[at].querySelector('[data-evidence52]').dataset.metric52);
 selectAction6(generate52(analysis5)[at]);
 if(Number.isInteger(k)&&k!==i){i=k;atlas.set(z,i,extra,'keep')}
},true);
