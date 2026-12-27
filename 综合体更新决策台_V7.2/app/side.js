'use strict';
let atlas,which=0,metricPage=0,sub=0,docPart=0,popupContext=null;
const clampPage=(val,count)=>Math.min(Math.max(0,count-1),Math.max(0,val));
function arrows(name,index,length){
 return length<2?'':'<div class="pager"><button data-turn="'+name+'" data-dir="-1" aria-label="上一页" '+(!index?'disabled':'')+'>‹</button><span>'+(index+1)+' / '+length+'</span><button data-turn="'+name+'" data-dir="1" aria-label="下一页" '+(index+1>=length?'disabled':'')+'>›</button></div>';
}
function rowsQty(){
 const h=screen.clientHeight,compact=window.innerWidth<=680;
 const fixed=compact?(h<300?146:h>=480?204:185):h>=680?310:h>=480?270:h>=395?254:h>=300?183:146;
 const row=h<480?32:41;
 return Math.max(1,Math.min(10,Math.floor((h-fixed-(compact?75:h>=680?60:88))/row)))
}
function switcher(labels,n){
 return '<div class="selector">'+labels.map((t,j)=>'<button data-mode="'+j+'" aria-pressed="'+(n===j)+'">'+t+'</button>').join('')+'</div>'
}
function metricRow(k){
 const t=z.stats[k],value=valid(t.v)||k===7?display(k,t.v):k===6?'待核':k===33?'无成交':'待接入';
 return '<button class="stat" aria-pressed="'+(k===i)+'" data-i="'+k+'"><span>'+names[k]+'</span><b class="'+relative52(t)+'">'+value+'</b><span>'+(k===7?'同级分组':display(k,t.med))+'</span></button>';
}
function portrait(){
 const n=topic()<0?0:topic(),ids=topics[n][1],size=rowsQty();
 metricPage=clampPage(metricPage,Math.ceil(ids.length/size));
 const t=z.stats[i];
 return '<div class="themes">'+topics.map(([name,ks],j)=>'<button data-topic="'+j+'" aria-pressed="'+(j===n)+'">'+name+'</button>').join('')+'</div>'+
 '<div class="columns"><span>绿高橙低 · 点行看地图</span><span>本店</span><span>同级中位</span></div>'+
 '<div class="statList">'+ids.slice(metricPage*size,metricPage*size+size).map(metricRow).join('')+'</div>'+
 '<div class="nextrow">'+arrows('metric',metricPage,Math.ceil(ids.length/size))+'</div>'+
 (t?'<section class="readout"><b class="'+relative52(t)+'">'+(i===7?'同级参照 '+z.peers.length+' 家':compareText(t)+' · '+t.n+' 家可比')+'</b><p>'+metricNotes()+'</p><button class="deeper" data-act="detail">指标说明 ↗</button></section>':
 '<section class="readout"><b>地上建面约 '+fmt(m.gfa/1e4,2)+' 万㎡</b><p>白环标记本店。点色对应商业等级，大小按项目范围面积 × 容积率估算。</p></section>')+
 clue6(analysis5)+'<div class="bottom"><button data-act="detail">'+(t?'查看指标依据':'地图操作说明')+'</button>'+(i>=22&&i<=25?'<button data-act="ml">模型解释</button>':'')+'<button class="solid" data-step="1">问题识别 →</button></div>'
}
function drawSide(keep=false){
 const old=one('.vbody')?.scrollTop||0;
 screen.innerHTML=step?desk():portrait();if(keep&&one('.vbody'))one('.vbody').scrollTop=old;
}
function update(how='keep'){
 z=profile(m,r,extra);analysis5=Decision.run(m,r,goal,extra);
 one('#identity').textContent=[m.district,z.grade,z.mode,m.id].join('  /  ');
 one('#project').innerHTML=esc(m.name)+' <span>⌄</span>';one('#project').title=m.name;
 one('#peer').textContent='同级参照 '+z.peers.length+' 家 ↗';
 one('#method').textContent=m.id==='WS_269'?'闭店期样本 · 待复测':m.fixed[0]<20?'品牌不足 20 个 · 待核':'排除本店 · 逐项剔除缺值';
 one('#import').textContent=extra?'临时数据':'课程数据 · 仅本地';
 many('nav button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.step===step));
 many('.switch button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.range===r));
 drawSide();atlas.set(z,i,extra,how); map51();
 try{history.replaceState(null,'','#id='+m.id+'&km='+z.km+'&step='+step+'&t='+goal+'&pair='+pairIndex+'&lens='+lens+'&role='+role51+'&scope='+filter52.scope+'&effort='+filter52.effort+(step===4&&role51==='shop'&&current71().list[view51().pick7]?'&category='+encodeURIComponent(current71().list[view51().pick7].name):'')+(step===4&&role51==='owner'?hash72():i===8?'&view=height':''))}catch{}
}
function chooseMetric(k){
 if(k>=22&&k<26){goal=k-22;pairIndex=0}i=k;metricPage=Math.floor(topics[topic()][1].indexOf(i)/rowsQty());
 update('focus')
}
function chooseStore(key,focus=true){
 m=lookupId(key)||m;modal.close();pairIndex=0;if(step){jumpStep(step);return}update(focus?'focus':'keep');
}
function jumpStep(n){
 step=n;z=profile(m,r,extra);analysis5=Decision.run(m,r,goal,extra);
 if(step===4&&role51==='owner'){view51().log=false}
 if(step===1)i=22+goal;
 if(step>=2)i=step===4?(role51==='shop'?focus7():focus72()):step===3&&role51==='shop'?(Shop7.build(m,analysis5).rows[0]?.k??22+goal):(tasks52(analysis5)[0]?.k??22+goal);
 if(!step&&i>=0)metricPage=Math.floor(topics[topic()][1].indexOf(i)/rowsQty());
 update('focus');
}
function evidence(){
 if(i<0)return dialog('地图操作','<div class="help"><p>左键拖动平移，滚轮缩放。按住滚轮向左或向右拖动旋转，向上或向下拖动调整俯仰。点「回正」恢复正北俯视。</p><p>点位重叠时，放大或从搜索列表选店。右侧点指标，地图自动聚焦并叠加图形。按「全市」恢复 80 家点位视野。</p></div>');
 const t=z.stats[i];
 dialog(names[i],'<div class="help"><h3>'+esc(m.name)+'　'+display(i,t.v)+'</h3><p>'+metricNotes()+'</p>'+
 (i===7?'':'<p>同级参照 '+t.n+' 家。中位数 '+display(i,t.med)+'，下四分位 '+display(i,t.q1)+'，上四分位 '+display(i,t.q3)+'。</p>')+
 (i>=10&&i<22||i>=33?'<p>1 km　'+display(i,get(m,i,0,extra))+'　　 5 km　'+display(i,get(m,i,1,extra))+'</p>':'')+
 (i===8?HeightView.details(m):isBuilding(i)?'<p>地面虚线是代用项目边界。补绘体量与界外楼栋仅在三维专题示意，未计入基底和开发强度。</p>':'')+
 (i>=22&&i<=25?'<button data-act="ml" class="mainbtn">查看模型证据</button>':'')+'</div>');
}
function searchPanel(usePeers=false){
 const data=usePeers?z.peers:projects;
 dialog(usePeers?'同级参照 · '+data.length+' 家':'全市选店 · 80 家','<input type="search" placeholder="搜索综合体、行政区或 PID" id="search" aria-label="搜索综合体"><div id="matches"></div>');
 const input=one('#search');
 function list(page=0){
  const s=input.value.toLowerCase().trim(),filtered=data.filter(n=>(n.name+n.district+n.id).toLowerCase().includes(s)),limit=Math.max(1,Math.min(9,Math.floor((window.innerHeight*.86-197)/46)));
  const total=Math.ceil(filtered.length/limit);page=clampPage(page,total);
  one('#matches').innerHTML=(filtered.slice(page*limit,page*limit+limit).map(o=>'<button data-pick="'+o.id+'"><strong>'+esc(o.name)+'</strong><span>'+o.district+' · '+Core.getGrade(o,extra)+'</span></button>').join('')||'<p>没有匹配项目</p>')+'<div class="line"><small>'+filtered.length+' 家</small>'+arrows('pick',page,total)+'</div>';
  popupContext=d=>list(page+d)
 }
 input.oninput=()=>list();input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();one('#matches button[data-pick]')?.click()}};list();input.focus()
}
function reportViewer(){
 dialog((role51==='shop'?'业态推荐报告 · '+current71().label:'更新决策报告 · '+(step===4?current72().label:analysis5.label)),'<div class="rtools"><button data-act="web">下载网页</button> <button class="mainbtn" data-act="print">打印 / PDF</button></div>'+reportBody(),true);modal.classList.add('review5');
}
function setDialogPage(title,pages,n=0){
 n=clampPage(n,pages.length);dialog(title,'<div class="help">'+pages[n]+'</div>'+arrows('guide',n,pages.length));
 popupContext=d=>setDialogPage(title,pages,n+d);
}
function start(){
 atlas=makeAtlas(key=>chooseStore(key,i>=0),chooseMetric);
 Object.assign(actions,{consult:()=>AskLocal.ask(z.km+'公里'+Decision.targets[goal]+'模型更新建议',m.id),choose:()=>searchPanel(),peer:()=>searchPanel(true),detail:evidence,report:reportViewer,
  help:()=>{help();const pages=Array.from(many('#modal h3')).map(h=>{let s=h.outerHTML,e=h.nextElementSibling;while(e&&e.tagName!=='H3'){s+=e.outerHTML;e=e.nextElementSibling}return s});setDialogPage('地图操作与判读口径',['<h3>左键平移 · 中键转动 · 滚轮缩放</h3><p>按住滚轮水平拖动改变方向，向上拖动增加倾斜，向下拖动回到俯视。回正恢复正北。按 / 搜索商场。</p><p>点指标时，地图平滑聚焦，建筑从基底升起，专题面和统计图渐显。拖动地图或另点指标即可中断，在图层菜单里可关闭过渡动画。指标点径随数值变化，缺值保留普通点。点状统计图绑定商场位置，不能解释为街道上的分布。</p>',...pages])}
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.closest('.report'))return;
  const a=b.dataset;
  if(handleDesk(a))return;
  if(a.turn){const d=Number(a.dir);if(a.turn==='metric'){metricPage+=d;drawSide()}else popupContext?.(d);return}
  if(a.act){actions[a.act]?.();return}
  if(a.pick){chooseStore(a.pick);return}
  if(a.step!=null){jumpStep(+a.step);return}
  if(a.range!=null){r=+a.range;pairIndex=0;if(step)jumpStep(step);else update('fade');return}
  if(a.topic!=null){chooseMetric(topics[+a.topic][1][0]);return}
  if(a.i!=null){chooseMetric(+a.i);return}
  if(a.mode!=null){which=+a.mode;jumpStep(step)}
 });
 screen.addEventListener('input',editTrial);
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!modal.open&&!e.target.closest('textarea,input,select')){e.preventDefault();searchPanel()}});
 window.onbeforeprint=()=>one('#print').innerHTML=reportBody();
 window.onafterprint=()=>one('#print').innerHTML='';
 modal.addEventListener('click',e=>{if(e.target!==modal)return;const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()});
 modal.addEventListener('close',()=>{if(!modal.open){one('#modal').innerHTML='';popupContext=null}});
 new ResizeObserver(()=>{if(!z)return;if(i>=0)metricPage=Math.floor(topics[topic()][1].indexOf(i)/rowsQty());if(!step)drawSide()}).observe(screen);
 if(step)jumpStep(step);else update('all');
 if(hash.get('view')==='height'&&lookupId(hash.get('id')))chooseMetric(8)
}