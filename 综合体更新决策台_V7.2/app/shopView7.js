/* Role-specific rendering; the recommendations always come from Shop7. */
'use strict';
function focus7(){
 const o=Shop7.build(m,analysis5),v=view51();v.pick7=0;
 return o.top?.k??o.rows.find(x=>!x.why)?.k??22+goal;
}
function select7(index){
 const x=Shop7.build(m,analysis5).list[index];if(!x)return;
 view51().pick7=index;i=x.k;drawSide();atlas.set(z,i,extra,'focus');
 const box=one('.vbody'),detail=box.querySelector('.detail7');
 if(detail&&detail.getBoundingClientRect().bottom>box.getBoundingClientRect().bottom)box.scrollTop+=detail.getBoundingClientRect().top-box.getBoundingClientRect().top-6;
}
const signed7=x=>(x.shap>0?'+':'')+Shop7.num(x.shap);
function evidence7(x){
 const c=x.cat,pct=Shop7.pct;
 return `<section class="detail7" aria-live="polite"><div class="name7"><b>${x.kind} · ${x.name}</b><span>${x.status}</span></div>
 <p>${x.link}。</p><div class="t7"><div><span>对比项</span><span>本地</span><span>同级中位</span></div>
 ${[[x.label,Shop7.val(x.k,x.v),Shop7.val(x.k,x.med),x.v<x.med],['馆内品牌数',c.count+' 个',c.mid+' 个',c.count<c.mid],['馆内品牌占比',pct(c.rate),pct(c.ref),c.rate<c.ref]].map(([n,u,v,low])=>`<div><span>${n}</span><b class="${low?'low7':''}">${u}</b><span>${v}</span></div>`).join('')}</div>
 <p class="why7">${x.code} · 同级权重 ${pct(x.share)}（第 ${x.rank}）｜本店贡献 ${signed7(x)} 人/公顷</p>
 <p>${Shop7.reason(x)}${x.tip}</p><details><summary>复核模型与参照样本</summary><p>${Shop7.verify(x)}</p></details><button data-map7="${x.k}">地图查看${x.label} ↗</button></section>`;
}
function screening7(o){return `<details><summary>周边资源怎么筛？ · ${o.rows.length} 项</summary><p>点指标看地图。括号内为同级中位数；权重名次在同级 21 项中比较。名次范围来自轮流移除一个空间分组后的复算。资源分不等于业态排名。</p>${o.rows.map(x=>`<div class="line7"><button data-map7="${x.k}">${x.code} ${x.label} ↗</button><span>${Shop7.val(x.k,x.v)}（${Shop7.val(x.k,x.med)}）</span><p>${Shop7.pct(x.share)} · 第 ${x.rank}（复算 ${x.range?.join('–')||'—'}） / 本店 ${signed7(x)} 人/公顷</p><small>同级中间 50%：${Shop7.val(x.k,x.lo)} 至 ${Shop7.val(x.k,x.hi)}<br>${x.why||x.kind+' · 资源分 '+x.score.toFixed(2)+'　'+x.matches.map(c=>c.name+'：'+c.verdict).join('；')}</small></div>`).join('')}</details>
 <details><summary>馆内业态供给 · 26 类</summary><p>按记录的在营品牌计。每列均为本商场 / 同级中位，橙色表示偏低。</p><div class="t7 cats7"><div><span>细分业态</span><span>数量</span><span>占比</span></div>${o.cats.map(c=>`<div data-cat7="${c.j}"><span>${c.name}</span><span class="${c.count<c.mid?'low7':''}">${c.count} / ${c.mid}</span><span class="${c.rate<c.ref?'low7':''}">${Shop7.pct(c.rate)} / ${Shop7.pct(c.ref)}</span></div>`).join('')}</div></details>
 <details><summary>排序规则与数据边界</summary>${Shop7.rules.map(t=>`<p>${t}</p>`).join('')}</details>`}
function shopPanel7(a){const o=Shop7.build(m,a),at=view51().pick7||0,x=o.list[at]||o.top;
 return `<div class="shop7"><div class="head7"><b>商业机会识别</b><span>${o.label}</span></div><p class="foot7">${Shop7.period}</p>`+
 (o.hint?`<p class="low7">${o.hint}，本轮只列待核实项。</p>`:'')+
 (x?`<p class="lede7">${o.top.priority?'优先考察':'暂无优先项，先核实'}：<b>${o.top.name}</b>　·　${o.top.kind}${o.top.label}</p><div class="picks7">${o.list.map((y,j)=>`<button data-pick7="${j}" aria-pressed="${x===y}"><b>${j+1}　${y.name}</b><span>${y.kind} · ${y.label}</span><span>${y.status}</span></button>`).join('')}</div>${evidence7(x)}`:`<p class="empty7">${o.reason}</p>`)+
 (a.mode==='stay'?tag5('goal',goal%2,'查看'+Decision.targets[goal%2]+' →',false):'')+
 (o.rows.length?screening7(o):'')+'<p class="foot7">独立于 04 的改造排序。只筛选值得调查的业态，不预测单铺收益。</p></div>';
}
function shopReport7(a){const o=Shop7.build(m,a);
 const table7=(head,rows)=>`<table><thead><tr>${head.map(v=>`<th>${v}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr style="break-inside:avoid">${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const pick=o.list.map((x,j)=>`<section style="break-inside:avoid"><h3>${j+1}　${x.name} · ${x.kind} · ${x.status}</h3><p>${x.link}。${Shop7.resource(x)}</p><p>${Shop7.inside(x.cat)}${Shop7.reason(x)}${x.tip}</p><p>${Shop7.verify(x)}</p></section>`).join('');
 const checks=o.rows.length?`<h2>周边资源复核</h2>${table7(['资源','本地 / 同级中位','权重 / 名次','贡献¹','资源分或未入选原因'],o.rows.map(x=>[x.label,Shop7.val(x.k,x.v)+' / '+Shop7.val(x.k,x.med),Shop7.pct(x.share)+' / '+x.rank,signed7(x),x.why||x.kind+' '+x.score.toFixed(2)]))}<p>¹ 本店模型贡献，单位：人/公顷。分值只对资源排序，馆内复核后才列业态。</p>
 <section style="break-before:page"><h2>馆内供给复核 · 26 类</h2><p>按记录的在营品牌计，同级中位不含本商场。低于中位不等于存在付费需求。</p>${table7(['业态','品牌数','同级中位','占比','同级中位','判断'],o.cats.map(c=>[c.name,c.count,c.mid,Shop7.pct(c.rate),Shop7.pct(c.ref),c.verdict]))}</section>`:'';
 return `<article class="report report7"><small>V7　/　店铺经营者　/　仅限授权本机课程研究</small><h1>${esc(m.name)} · 商业机会识别</h1><p>${a.label}　/　${esc(a.grade)} · ${a.n} 家同级参照　/　${esc(m.id)}</p><p>${Shop7.period}</p>${o.hint?`<p>${o.hint}，仅作核实。</p>`:''}${o.reason?`<h2>${o.reason}</h2>`:pick}${checks}<section style="break-inside:avoid"><h2>口径与限制</h2>${Shop7.rules.map(t=>`<p>${t}</p>`).join('')}</section></article>`;
}
