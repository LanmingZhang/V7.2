/* 05 / 双日业态报告。界面、复核与导出均使用同一个证据对象。 */
'use strict';
const current71=()=>Scout71.build(m,r,extra),tone71=x=>x.stars>=4?'pos':x.stars===3?'neg':'unadvised';
let firstCategory71=new URLSearchParams(location.hash.slice(1)).get('category');
function focus7(){const o=current71(),n=o.list.findIndex(x=>x.name===firstCategory71);firstCategory71=null;view51().pick7=Math.max(n,0);view51().all71=false;return o.list[view51().pick7]?.k??0}
function select7(at){const x=current71().list[at];if(!x)return;view51().pick7=at;i=x.k??0;drawSide();atlas.set(z,i,extra,'focus');const b=one('.vbody'),d=one('.detail71');if(d){b.scrollTop+=d.getBoundingClientRect().top-b.getBoundingClientRect().top-3;d.focus({preventScroll:true})}}
function radar71(scores,axes=Scout71.axes){
 const xy=(j,s)=>{const a=j*Math.PI*2/5;return [(180+76*s*Math.sin(a)).toFixed(2),(124-76*s*Math.cos(a)).toFixed(2)]};
 const pts=s=>scores.map((v,j)=>xy(j,s??v/100).join(',')).join(' ');
 const ls=[[180,18],[305,91],[249,210],[111,210],[55,91]];
 return `<svg role="img" aria-label="${axes.map((k,j)=>k+scores[j]).join('，')}" viewBox="0 0 360 236" class="radar71" xmlns="http://www.w3.org/2000/svg">
 ${[1,.75,.5,.25].map(s=>`<polygon points="${pts(s)}" fill="none" stroke="currentColor" opacity="${s===1?.39:.16}"/>`).join('')}
 ${scores.map((v,j)=>`<path d="M180 124L${xy(j,1).join(' ')}" stroke="currentColor" opacity=".22"/>`).join('')}
 <polygon points="${pts()}" fill="#98FFD0" fill-opacity="0.15" stroke="var(--ok)" stroke-width="2" stroke-linejoin="round"/>
 ${scores.map((v,j)=>`<circle cx="${xy(j,v/100)[0]}" cy="${xy(j,v/100)[1]}" r="3.4" stroke="var(--dot)" stroke-width="1.5" fill="var(--ok)"/><text x="${ls[j][0]}" y="${ls[j][1]}" text-anchor="middle" font-size="14" fill="currentColor">${axes[j]}<tspan x="${ls[j][0]}" dy="19" font-weight="700" font-size="16" fill="var(${v<50?'--neg':'--ok'})">${v}</tspan></text>`).join('')}</svg>`
}
const stars71=x=>x.stars?`<span class="stars71" aria-label="${x.stars} 星">${'★'.repeat(x.stars)}<span class="off">${'★'.repeat(5-x.stars)}</span></span>`:'<span>—</span>';
const table71=(heads,rows)=>`<table><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(y=>`<td>${y}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const num71=n=>Number.isFinite(n)?Core.fmt(n,1):'—',sign71=v=>(v>0?'+':'')+num71(v),val71=(x,n)=>Shop7.val(x.k,n);
function basis71(x){const c=x.cat;return table71(['供给指标','本项目','同级中位'],[[x.label,val71(x,x.v),val71(x,x.med)],['馆内品牌',c.count,c.mid],['馆内占比',Shop7.pct(c.rate),Shop7.pct(c.ref)]].map(([k,a,b],j)=>[k,`<b class="${[x.v-x.med,c.count-c.mid,c.rate-c.ref][j]<0?'minus71':[x.v-x.med,c.count-c.mid,c.rate-c.ref][j]>0?'plus71':''}">${a}</b>`,b]))}
function raw71(x,print=false){const c=x.cat,pc=Shop7.pct;
 const detail=table71(['聚人模型',...x.days.map(d=>d.day)],['同级权重','重要性名次','空间复算名次','本店同向名次','原模型贡献','去等级贡献','绝对误差 / MAE','复核结果'].map((key,j)=>[key,...x.days.map(d=>{let y=d.x;return j===7?d.note:j===6?num71(d.err)+' / '+num71(d.mae):!y?'—':[pc(y.share),y.rank,y.range?.join('–')||'—',y.local,sign71(y.shap),sign71(y.alt)][j]})]));
 const sub=x.sub?`<h4>${x.sub.type}点位 · 补充统计</h4>`+table71(['半径','本地','同级中位','下四分位'],x.sub.stats.map(s=>[s.radius+' m',s.v,s.med,num71(s.lo)]))+`<p>${x.sub.hits}/3 个半径低于下四分位。排除本项目范围，按点位 ID 去重。${x.code==='D1'?'此分项只验证供给，不是模型单独训练的特征。':'子类仅作参考，不改变评级。'}</p>`:'';
 return `<h4>聚人贡献与模型误差</h4>${detail}<p>贡献及误差单位为人/公顷。名次不含商业等级。周边同级中间 50%：${val71(x,x.lo)} – ${val71(x,x.hi)}。${x.clear?'在此范围外。':'仍在此范围内。'}</p>${sub}
 <h4>相近规模复算 · 馆内 ${c.count} / ${m.fixed[0]} 个品牌</h4>`+table71(['参照依据','数量中位','占比中位','两项偏低'],x.groups.map(g=>[g.by+' '+g.ids.length+' 家',g.qty,pc(g.share),g.low?'是':'否']))+`<p>按品牌总数、商业面积分别选最近 5 / 7 / 9 家同级商场，末位同距一并纳入。排除本店、闭店样本和品牌数不足 20 的参照。六组有重叠。</p>`+(print?'':`<details><summary>逐组查看参照项目和原值</summary>${x.groups.map(g=>`<h4>${g.by} · 最近 ${g.n} 家</h4>${table71(['项目','面积㎡','总品牌','本类'],g.ids.map(id=>{const p=lookupId(id);return [esc(p.name),p.fixed[4],p.fixed[0],p.cats[c.j]]}))}`).join('')}</details>`)+`<p>以上六组用于检验规模差异，评级不直接采用全体同级中位数。五维均值 ${x.total.toFixed(1)}，先按证据定档，均值不能突破档位。${x.alternatives.length?'其他入围依据：'+x.alternatives.map(a=>a.label+' '+a.stars+' 星').join('、')+'。':''}</p>`;
}
const rules71=`<h4>先定档，再排星</h4><p>只用同一半径的周三、周六聚人结果。供给低且贡献负看补足；供给高且贡献正看借势。同级权重前五，或第 6–10 且本店同向前五可入围。按资源类型关联业态，不预测营收。</p><p>两模型贡献同向、空间分组复算最差仍在前十、误差不超过对应平均绝对误差，且入围，计为当日支持。超两倍的当日停评。</p><p>六组数量和占比均不低为一星；其余若模型冲突、无支持日或不足四组双低为二星。至少四组双低且有支持日为三星起。四至五星须六组双低、双日支持、周边超出同级中间 50%，且通过品类适用性检查。</p><p>商业总量补足须分项在原半径及 ±5% 均低于下四分位。休闲餐饮合并休闲餐饮、茶艺、咖啡、甜品、冷饮、糕饼。开放空间不足不直接推室内活动，文化场所少不直接推培训。两者及缺少商业分项时最高三星。</p><h4>雷达数值 · 0–100</h4><p>前两轴按同级重要性、本店同向名次从 100 起每名减 5 分，取双日平均；停评按无支持计 0，本店贡献反向也计 0。商圈机会为与中位数之差的绝对值除以两者较大值；馆内缺口为六组数量和占比均低的比例；稳定性为两日通过比例。三项均换成百分制。</p><p>五轴取整后等权平均。最高档均值至少 85 为五星，否则四星。多条资源线索先比星级再比均值，不叠加。以上均为课程筛选规则，不是开店成功率。${Shop7.period}</p>`;
function scaleNote71(x){const v=x.groups.map(g=>g.qty),lo=Math.min(...v),hi=Math.max(...v);return `馆内记录 ${x.cat.count} 个，同级中位 ${x.cat.mid} 个。按规模匹配后，六组中位数为 ${lo===hi?lo:lo+'–'+hi} 个。`}
function reasons71(x){return `<p><b>商圈</b>　${x.label} ${val71(x,x.v)}，同级中位 ${val71(x,x.med)}。${x.kind==='借势'?'考察配套消费，不把周边活动当成进店客流。':'从周边资源偏少出发，检查馆内是否仍有缺口。'}</p><p><b>馆内</b>　${scaleNote71(x)}评级看相近规模：${x.below}/6 组数量和占比都偏低，${x.above} 组都不低。</p><p><b>模型线索</b>　${x.days.map(d=>d.day+'：'+d.note).join('，')}。仅解释到访，不代表付费需求。</p>`}
function shopPanel7(){const o=current71(),at=view51().pick7||0,x=o.list[at]||o.top,expanded=view51().all71;
 const active=o.list.filter(a=>a.stars),short=active.slice(0,3);if(at>=3&&x?.stars)short[2]=x;
 const rows=(expanded?o.list:short).map(y=>`<button class="rank71 ${tone71(y)}" data-pick7="${o.list.indexOf(y)}" aria-pressed="${y===x}"><b>${y.name}</b><span>${y.kind||'—'}</span>${stars71(y)}<span>${y.status}</span></button>`).join('');
 const hero=!x?.stars?`<div class="empty71"><b>${o.top?x.name+' · ':''}未评级</b><p>${o.reason||x?.reason}</p>${x?`<p>馆内记录 ${x.cat.count} 个品牌，占 ${Shop7.pct(x.cat.rate)}。</p>`:''}</div>`:`<div class="title71 ${tone71(x)}"><b>${x.name}</b>${stars71(x)}<strong>${x.status}</strong></div>
 <p class="lead71">${x.reason}</p><div class="chart71">${radar71(x.scores)}</div>
 <div class="days71">${x.days.map(d=>`<span>${d.day}资源线索 <b class="${d.pass?'plus71':'minus71'}">${d.note}</b></span>`).join('')}</div>
 <div class="why71"><b class="plus71">${x.stars>=3?'考察方向':'关联资源'}</b><span>${x.stars>=3?x.link+'。':x.label+' · '+x.kind+'线索。'}</span><b class="minus71">限制条件</b><span>${x.tip}</span></div>
 <button data-map7="${x.k}" class="layer71">定位地图 · ${x.label}　↗</button>
 <details class="basis71"><summary>为什么这样判断？</summary>${reasons71(x)}${basis71(x)}</details><details class="raw71"><summary>复核原始数据</summary>${raw71(x)}</details>`;
 return `<div class="scout71 ${expanded?'expanded71':'fold71'}"><div class="bar71 listHead71"><b>业态推荐榜 <small> · ${active.length} 类获评</small></b>${o.list.length?`<button data-all71 aria-expanded="${expanded}">${expanded?'收起清单 ↑':'全部 26 类 ↓'}</button>`:''}</div>${!o.reason&&!active.some(y=>y.stars>=3)?'<p>没有达到值得关注的业态，以下为筛选依据。</p>':''}${rows}<section class="detail71" tabindex="-1"><div class="bar71 resource71"><small>${x?.stars?x.kind+'型 · '+x.label:'数据覆盖'}</small>${rows?'<button data-back71>返回榜单 ↑</button>':''}</div>${hero}</section><details><summary>星级规则与数据来源</summary>${rules71}</details><p class="foot71">星级表示引入依据，不代表盈利概率。留人模型不参与评级。${Shop7.period}</p></div>`;
}
function shopReport7(){const o=current71(),x=o.list[view51().pick7||0],rated=o.list.filter(y=>y.stars);
 return `<article class="report report7 print71"><small>V7.2　/　店铺经营者　/　仅限授权本机课程研究</small><h1>${esc(m.name)} · 业态推荐报告</h1><p>${o.label}　 ·　${esc(z.grade)}　 ·　星级不表示盈利概率</p>${o.reason?`<p>${o.reason}</p>`:''}
 ${x?.stars?`<section class="panel"><h2>当前查看　${x.name} · ${x.stars} 星 · ${x.status}</h2><div class="paper71">${radar71(x.scores)}<div><p>${x.reason}</p>${reasons71(x)}<p>限制条件：${x.tip}</p></div></div></section>`:x?`<p>${x.name} · 未评级　${x.reason}</p>`:''}
 ${rated.length?'<h2>综合评级</h2>'+table71(['业态','星级','结论','依据','资源线索复核'],rated.map(y=>[y.name,y.stars+' 星',y.status,y.label+' · '+y.kind,y.confidence])):''}
 ${x?.stars?`<section style="break-before:page"><h2>${x.name} · 数据复核</h2>${basis71(x)}${raw71(x,true)}</section>`:''}
 ${o.list.length?'<section style="break-before:page"><h2>馆内供给 · 26 类</h2>'+table71(['分类','品牌数','同级中位','占比','同级中位','评级'],o.list.map(y=>[y.name,y.cat.count,y.cat.mid,Shop7.pct(y.cat.rate),Shop7.pct(y.cat.ref),y.status]))+'</section>':''}<section style="break-before:page"><h2>判定依据与适用范围</h2>${rules71}</section></article>`;
}