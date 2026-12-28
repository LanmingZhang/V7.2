/* V7 shared workbench controls */
'use strict';
let rangeLock51=false,role51=new URLSearchParams(location.hash.slice(1)).get('role')==='shop'?'shop':'owner';
const states51=new Map();
function view51(){const key=contextKey();if(!states51.has(key))states51.set(key,{pick7:0,why:false,detail:false,log:false});return states51.get(key)}
function map51(){const node=one('#zone51');node.hidden=step!==2;one('.switch').hidden=step===2;if(node.hidden)return;
 node.innerHTML=`<div class="rings51"><button id="ring5" data-km="1" aria-label="5 公里" aria-pressed="${r===1}">5 km</button><button id="ring1" data-km="0" aria-label="1 公里" aria-pressed="${r===0}">1 km</button></div><div class="inout51" title="项目边界为课程代用范围">${i>=0&&i<22?(i<10?'红线内':'红线外')+' · '+D5.codes[i]:'分析范围'}</div>`}
const rate51=(n,dp=1)=>valid(n)?(n*100).toFixed(dp)+'%':'—';
// Higher/lower is arithmetic, not a judgement of desirability.
function tone52(n,eps=0){return !valid(n)||Math.abs(n)<=eps?'flat52':n>0?'up52':'down52'}
function relative52(t){return t&&t.i!==7&&valid(t.v)&&valid(t.med)&&t.n>=5?tone52(t.v-t.med):'flat52'}
function problem51(a){const q=z.stats[goal+22],closed=a.mode==='closed',gap=!closed&&a.ok&&q.med>0?q.v/q.med-1:null;
 function line(k,label,v,med,p=true,dp=1){const f=n=>p?rate51(n,dp):valid(n)?fmt(n,0):'—';const delta=valid(v)&&valid(med)&&(p||med>0)?(p?v-med:v/med-1):null;return tag5('layer',k,`<span>${label}</span><b class="${tone52(delta,.005*10**(-dp))}">${f(v)}</b><span>${f(med)}</span><span class="${tone52(delta,.005*10**(-dp))}">${valid(delta)?(delta>0?'+':'')+(delta*100).toFixed(dp)+(p?' 点':'%'):'—'}</span>`,i===k)}
 const head='<div class="compare51"><div><span>指标</span><span>本店</span><span>同级中位</span><span>差异</span></div>';
 const daily=p=>p.y[0]>0&&valid(p.y[1])?p.y[1]/p.y[0]-1:null;
 const series=(k,name,fn)=>line(k,name,fn(m),Core.median(z.peers.map(fn).filter(valid)));
 const title=closed?'闭店期 · 请先复测':!a.ok?'可比资料不足':a.low?goal<2?'到访密度偏低':'停留时间偏短':'未触发低值筛查';
 return `<section class="lead5 big51"><small>${a.label}　·　同级参照 ${a.n} 家</small><h2>${title}</h2>${gap!=null?`<strong class="${tone52(gap,.000499999)}">${Math.abs(gap)<.0005?'接近同级中位':'比同级中位'+(gap<0?'低 ':'高 ')+rate51(Math.abs(gap))}</strong><p>本店 <b class="${tone52(gap,.000499999)}">${display(goal+22,q.v)}</b>　／　同级 ${display(goal+22,q.med)}</p>`:`<p>${a.note}</p>`}</section>`+
 (closed?'':clue6(a)+caption5('商业供给相似度','点行查看地图')+head+['大类业态','细分业态','品牌组合'].map((n,j)=>line(j+1,n,z.stats[j+1].v,z.stats[j+1].med,true,j===2?2:1)).join('')+'</div><p class="muted5">绿为高于中位，橙为低于中位，不代表好坏。差异按原值计算，点＝百分点。</p>'+
 caption5('周六与周三','人 / 公顷')+head+[22,23].map((k,j)=>line(k,['周三密度','周六密度'][j],z.stats[k].v,z.stats[k].med,false)).join('')+(extra?'':series(23,'周六较周三',daily)+series(26,'亲子业态',p=>p.childShare))+'</div><p class="muted5">排除本店，逐项剔除缺值。仅两个样本日，不代表长期趋势。</p>')+`<details><summary>样本日表现与判定依据</summary>${problem5(a).split('<section class="lead5">')[0]}</details>`}
function impact51(a){if(!a.task||goal>=2||a.mode==='retest')return a.mode==='retest'?headline(a)+grade5():why5(a);
 const v=view51(),max=Math.max(...a.g.map(Math.abs),.001),j=focusG();
 return `<div class="bars51"><div class="directions51"><b>本店净贡献</b><span>下拉　←　0　→　上推</span><small>${unit5()}</small></div>`+a.g.map((n,k)=>`<button class="impact" data-impact="${k}" aria-pressed="${j===k}"><span>${D5.letters[k]}　${D5.labels[k]}</span><i><em class="${n<0?'left51':'right51'}" style="width:${Math.abs(n)/max*50}%"></em></i><b class="${n<0?'minus5':'plus5'}">${signed5(n)}</b></button>`).join('')+`</div><button id="why" data-why aria-expanded="${v.why}">为什么这样判断？ <span>${v.why?'收起 －':'展开 ＋'}</span></button>`+
 (v.why?`<div class="reason51"><h3>22 项因素 · 按贡献强弱排列</h3><p>差距对比同级中位数；模型贡献相对预测基准，单位为人/公顷。点行看地图。</p>${factors6(a)}<p>各组把本店指标的正负贡献相加。左侧拉低预测，右侧推高预测；参照的是模型基准，不是同级中位数，也不是改造收益。</p>${groupTable(a)}<p class="muted5">总体为 22 项模型，同级为去商业等级后重训的模型。份额不是客流占比。</p>${quality5(a)}<button data-act="ml">查看 22 项证据</button> ${tag5('skip','pair','交互四格 ↓',false)}</div>`:'')+
 `<section class="lead5"><small>${a.label} · ${actual5(a)}</small>${a.mode==='check'?clue6(a):`<h2>${a.title}</h2><p>${a.note}</p>`}</section>`+caption5(D5.labels[j]+' · 对照','点指标联动地图')+`<div class="compare51"><div><span>细项</span><span>本店</span><span>同级中位</span><span>贡献</span></div>${featureOrder(a.rec).filter(x=>D5.idx(x.k)===j).map(({k,value})=>tag5('layer',k,`<span>${D5.short[k]}</span><b>${display(k,z.stats[k].v)}</b><span>${k===7?'分级项':display(k,z.stats[k].med)}</span><span>${signed5(value)}</span>`,i===k)).join('')}</div>`+(v.why?factors5(a)+pair5(a)+grade5():'')}
const axes51=['先查 · 需协调','先查 · 可先试','再核实 · 需协调','再核实 · 可先试'];
const scope51=['不限范围','商场内部','项目边界','周边公共空间'],effort51=['不限投入','轻量行动','局部改造','整体更新'];
function action51(a){return role51==='shop'?shopPanel7(a):projectPanel72()}
function reportBody(){return role51==='shop'?shopReport7():step===4?report72():reportResearch51()}
function hit51(d){if(handle72(d))return true;if(d.op6!=null){go6(+d.op6);return true}const v=view51();if(d.km!=null){r=+d.km;pairIndex=0;rangeLock51=true;try{jumpStep(2)}finally{rangeLock51=false}return true}
 if(d.all71!=null){v.all71=!v.all71;if(!v.all71&&!(current71().list[v.pick7]?.stars)){i=focus7();atlas.set(z,i,extra,'focus')}drawSide();return true}
 if(d.back71!=null){one('.vbody').scrollTop=0;one('.rank71[aria-pressed=true]')?.focus({preventScroll:true});return true}
 if(d.pick7!=null){select7(+d.pick7);return true}
 if(d.map7!=null){
  i=+d.map7;
  many('.res72 button[data-map7]').forEach(row=>row.setAttribute('aria-pressed',String(+row.dataset.map7===i)));
  atlas.set(z,i,extra,'focus');return true
 }
 if(d.impact!=null||d.group!=null){const j=+(d.impact??d.group),a=analysis5,items=featureOrder(a.rec).filter(x=>D5.idx(x.k)===j);chooseMetric((items.find(x=>x.value*a.g[j]>0)||items[0]).k);return true}
 if(d.why!=null)v.why=!v.why;
 else if(d.jump52!=null||d.evidence52!=null){const j=+(d.jump52??d.evidence52),t=generate52(analysis5)[j];if(t){v.log=false;selectAction6(t);i=t.k;update('focus');const box=one('.vbody'),item=box.querySelectorAll('[data-strategy]')[j];if(item)box.scrollTop+=item.getBoundingClientRect().top-box.getBoundingClientRect().top}return true}
 else if(d.lens){lens=d.lens;v.log=false;role51='owner';jumpStep(3);return true}
 else if(d.role){role51=d.role;const url=new URL(location.href);const prm=new URLSearchParams(url.hash.slice(1));prm.set('role',role51);url.hash=prm.toString();try{history.replaceState(null,'',url)}catch{}jumpStep(4);return true}
 else if(d.trial6!=null||d.log51!=null){
  const t=d.trial6!=null?generate52(analysis5)[+d.trial6]:null;
  if(t){selectAction6(t);i=t.k;atlas.set(z,i,extra,'keep')}
  v.log=t?true:!v.log;drawSide(true);
  if(v.log){const box=one('.vbody'),item=one('#pick5');if(item)box.scrollTop+=item.getBoundingClientRect().top-box.getBoundingClientRect().top-40}
  return true
 }
 else return false;
 drawSide(true);return true}
document.addEventListener('change',e=>{const k=e.target.dataset.limit;if(k==='scope'||k==='effort'){filter52[k]=+e.target.value;view51().log=false;role51='owner';jumpStep(3)}});
