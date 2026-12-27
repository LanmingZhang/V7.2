/* V6: only render actions returned by the common decision engine. */
'use strict';
const rule6='仅筛查到访密度低于同级下四分位的商场。单项和所属组均拉低预测，且本店与同级中位有可比差距，才列入候选。';
const math6='加权值 = 负贡献绝对值 × 差距权重。权重为绝对差距除以同级四分位距，最大为 1；四分位距为零时不排序。本店指标在同级中间 50% 之外、负向排名前三、该组在同级模型中的重要性排前二、换尺度及去掉商业等级后该组贡献仍为负、本店误差不高于平均绝对误差，才列为“先查”。其余列为“再核实”。先分档，同档按加权值从高到低排。每组只保留最靠前的一项，最多三组，再按当前条件筛选。';
const title6=t=>t.k===15?'过街与绕行':short52[t.art];
const gap6=f=>D5.difference(f).replace(' 个百分点',' 点');
function factors6(a){return `<div class="list6"><div><span>本店因素</span><span>本店</span><span>同级中位</span><span>模型贡献</span></div>`+a.effects.map(f=>{
 const t=generate52(a).find(b=>b.k===f.k),tip=t?t.priority+' · '+title6(t):f.exclude||'未列入本次行动';
 return `<button data-layer="${f.k}" data-f6="${f.k}" aria-pressed="${i===f.k}"><span>${D5.codes[f.k]} ${D5.short[f.k]}</span><span>${display(f.k,f.v)}</span><span>${f.k===7?'分组项':display(f.k,f.med)}</span><b class="${tone52(f.shap)}">${signed5(f.shap)}</b><small>${f.k===7?'':gap6(f)+'　'}${tip}</small></button>`}).join('')+'</div>'}
function clue6(a,compact=false){const list=generate52(a),t=list[0];if(!t)return `<small>${a.mode==='check'?'暂无匹配，可在 04 调整范围或投入上限':a.title}</small>`;
 return `<button class="clue6" data-step="3"><span>${a.label}　·　${t.priority}：${title6(t)}　→</span><b>${D5.short[t.k]}比同级中位${gap6(t.factor)} · 负向影响第 ${t.factor.pull}</b>${compact?'':`<img alt="${title6(t)}策略示意" src="${art52(t)}">`}</button>`}
function trace6(t){const f=t.factor;return `${D5.short[t.k]}：本店 ${Core.show(t.k,f.v)}，同级中位 ${Core.show(t.k,f.med)}，${D5.difference(f)}；负向第 ${f.pull}。`}
function card6(t,j){return `<button class="tile6" data-op6="${j}" aria-label="查看行动 ${j+1} ${t.name}"><img src="${art52(t)}" alt="${t.caption} 示意"><span>${num52(j)}　${title6(t)} ↗</span><small>${D5.short[t.k]} <b class="${tone52(t.factor.delta)}">${gap6(t.factor)}</b></small><small>负向第 ${t.factor.pull} · <b class="down52">${signed5(t.factor.shap)}</b></small></button>`}
function matrix6(a,list){const t=list[0];return `<section class="intro6"><h2>先查什么？<b>${t.strong?'':'先补证据：'}${title6(t)}</b></h2><p>${trace6(t)}</p></section>`+
 `<div class="grid6"><span>实施难度</span><span>需协调</span><span>可先试</span>${['先查','再核实'].map((s,h)=>`<strong>${s}</strong>`+[0,1].map(c=>`<div class="cell51">${list.map((x,j)=>x.cell===h*2+c?card6(x,j):'').join('')||'<small>—</small>'}</div>`).join('')).join('')}</div>`+
 `<p class="muted5">负向排名只比较拉低本店到访预测的因素。模型贡献单位为人/公顷。点图查看行动。示意图不代表实测路线。</p><details><summary>为什么这样排？</summary>${list.map((x,j)=>`<p><b>${num52(j)} ${title6(x)}</b>　${x.reason}${x.why}（${x.factor.n} 家可比，差距权重 ${fmt(x.factor.weight,2)}，加权值 ${fmt(x.factor.score,1)}）</p>`).join('')}<p>${rule6}</p><p>${math6}</p><p>公共空间试点通常要跨方协调。实施难度不参与证据排序，负贡献不是可增加的客流。</p></details>`}
function go6(j){const t=generate52(analysis5)[j];if(!t)return;role51='owner';view51().log=false;jumpStep(4);hit51({jump52:String(j)})}
function summary6(a){const list=generate52(a);if(!list.length)return '';return `<h2>更新顺序与依据</h2><table><tr><th>顺序</th><th>方向</th><th>指标</th><th>本店 / 同级中位</th><th>差值</th><th>负向排名</th><th>贡献（人/公顷）</th></tr>${list.map((t,j)=>`<tr><td>${j+1} ${t.priority}</td><td>${title6(t)}</td><td>${D5.short[t.k]}</td><td>${Core.show(t.k,t.factor.v)} / ${Core.show(t.k,t.factor.med)}</td><td>${D5.difference(t.factor)}</td><td>${t.factor.pull}</td><td>${signed5(t.factor.shap)}</td></tr>`).join('')}</table><p>${rule6}${math6}排序用于决定先调查什么，不表示预期收益。</p>`}
