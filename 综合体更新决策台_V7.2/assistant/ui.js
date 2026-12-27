'use strict';
const AskLocal=(()=>{
 const isLocal=location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname);
 let model=null,offline=!isLocal,history=[],selection=[],active='',revision=0,context='',job=null,scenario='';
 if(isLocal)fetch('/api/status').then(r=>r.json()).then(a=>{model=a.mode==='local'?a.model:null;offline=!model;badge()}).catch(()=>{offline=true;badge()});
 const by=id=>document.getElementById(id);
 function badge(){
  if(!by('ri-status'))return;
  const name=extra?'临时数据 · 离线计算':!isLocal?'离线查数 · 双击启动脚本使用 Qwen':offline?'离线计算':model?'本地 Qwen2.5 · 0.5B':'检测本地模型…';
  by('ri-status').textContent=name;
  by('ri-switch').hidden=!model||!!extra;
  by('ri-switch').textContent=offline?'使用 Qwen':'离线计算';
 }
 function list(){
  by('ri-basket').innerHTML=selection.map(id=>'<button data-drop="'+id+'">'+esc(lookupId(id).name.replace(/^上海/,''))+' ×</button>').join('');
  by('ri-compare').disabled=selection.length<2;
  by('ri-add').disabled=selection.length>=3||selection.includes(by('ri-mall').value);
 }
 function show(n){
  if(!by('ri-body'))return;
  const node=by('ri-body'),nav=by('ri-pages');
  if(!history.length){
   node.innerHTML='<div class="empty"><h3>围绕这家商场提问</h3><p>查询指标，或选择两到三家综合体对照。结果中的项目可直接定位到地图。</p><p>数字来自课程数据。模型协助理解问题和拟定现场核查建议。对话保留在本次页面。</p></div>';nav.innerHTML='';return;
  }
  n=clampPage(n,history.length);
  const {q,result:a,warning}=history[n];
  nav.innerHTML=arrows('question',n,history.length);popupContext=d=>show(n+d);
  node.innerHTML='<div class="userq" title="'+esc(q)+'">'+esc(q)+'</div><h3>'+esc(a.title)+'</h3>'+
   a.rows.map((x,j)=>'<button class="reply" data-where="'+x.id+'" data-k="'+x.key+'"><span>E'+(j+1)+'　'+esc(x.name)+'</span><b>'+esc(x.value)+'</b></button>').join('')+
   '<p>'+esc(a.note)+'</p>'+(a.modelText?'<div class="aiAnswer"><b>Qwen 核查建议 · '+a.modelText.ref+'</b>　'+esc(a.modelText.action)+(a.modelText.question?'<br>访谈草案　'+esc(a.modelText.question):'')+'</div>':'')+
   '<small>'+(warning?'模型暂不可用，已改用本地计算。':a.mode==='local'?'Qwen 辅助 · '+(a.timing.ms/1000).toFixed(1)+' 秒':'离线计算')+'　/　'+(extra?'本次导入':'Demo80 · 仅本地')+'</small>';
  node.querySelectorAll('[data-where]').forEach(btn=>btn.onclick=()=>{
   modal.close();m=lookupId(btn.dataset.where);r=a.scale;if(a.intent==='project'){goal=a.target;role51='owner';jumpStep(4);if(a.strategy)pick72(a.strategy);return}if(a.intent==='shop'){goal=a.target;role51='shop';jumpStep(4);const n=current71().list.findIndex(x=>x.j===a.category);if(n>=0)select7(n);return}step=0;if(['plan','model'].includes(a.intent)&&Number.isInteger(a.target))goal=a.target;else if(a.key>=22&&a.key<=25)goal=a.key-22;
   const k=+btn.dataset.k;chooseMetric(k<36?k:k===36?6:0)
  });
  fitDialog()
 }
 function fitDialog(){
  const el=by('ri-body');if(!el)return;
  el.style.zoom=1;
  const remaining=innerHeight*.91-(modal.scrollHeight-el.offsetHeight);
  if(el.offsetHeight>remaining)el.style.zoom=Math.max(.61,remaining/el.offsetHeight);
 }
 async function send(question){
  const q=question.trim();if(!q||!by('ri-input'))return;
  const ticket=++revision;
  job?.abort();job=new AbortController();
  const prev=history.at(-1)?.result;
  const input={role:role51,stay:goal>=2,lens,scope:filter52.scope,effort:filter52.effort,current:active,question:q.slice(0,400),day:by('ri-day').value,radius:+by('ri-radius').value,compare:selection.slice(),
   previous:prev?{key:prev.key,intent:prev.intent,target:prev.target,scale:prev.scale,ids:prev.ids}:null};
  by('ri-input').value='';by('ri-pages').innerHTML='';by('ri-body').innerHTML='<p class="empty">正在本机核对数据，首次加载模型会稍慢…</p>';
  let result=null,warning=false;
  if(!offline&&!extra&&isLocal){
   try{
    const req=await fetch('/api/ask',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input),signal:AbortSignal.any([job.signal,AbortSignal.timeout(80000)])});
    if(!req.ok)throw Error('无法连接');
    result=await req.json();
   }catch(e){warning=true}
  }
  if(ticket!==revision||!by('ri-body'))return;
  result??=Retail.run(input,null,extra);
  history.push({q,result,warning});if(history.length>30)history.shift();
  if(result.ids?.length===1){active=result.ids[0];by('ri-mall').value=active;list()}
  by('ri-day').value=result.day==='周六'?'sat':'wed';by('ri-radius').value=result.scale?'5000':'1000';
  show(history.length-1);
 }
 function open(id=m.id){
  ++revision;job?.abort();
  if(context!==extra||active!==id||scenario!==[role51,goal,r,lens,filter52.scope,filter52.effort].join()){selection=[];history=[]}scenario=[role51,goal,r,lens,filter52.scope,filter52.effort].join();
  active=id;context=extra;
  dialog('数据问答','<div id="ri"><div class="line"><b id="ri-status"></b><button id="ri-switch"></button></div>'+
   '<div class="ri-controls"><select id="ri-mall" aria-label="问答项目">'+projects.map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('')+'</select><select id="ri-day" aria-label="日期"><option value="wed">周三</option><option value="sat">周六</option></select><select id="ri-radius" aria-label="范围"><option value="1000">1 km</option><option value="5000">5 km</option></select><button id="ri-add">＋ 对比</button><button id="ri-compare">比较</button></div>'+
   '<div id="ri-basket"></div><div id="ri-body" aria-live="polite"></div>'+
   '<div class="line"><div class="promptlist">'+['本店画像','同级到访密度排名',role51==='shop'?'适合开什么店？':'模型更新建议'].map(s=>'<button data-prompt="'+s+'">'+s+'</button>').join('')+'</div><div id="ri-pages"></div></div>'+
   '<form id="ri-send"><input id="ri-input" maxlength="400" autocomplete="off" aria-label="输入问题" placeholder="如 周六到访和停留怎样？"><button class="mainbtn" type="submit">提问</button></form></div>',true);
  modal.classList.add('askdialog');by('ri-mall').value=active;
  by('ri-day').value=goal%2?'sat':'wed';by('ri-radius').value=r?'5000':'1000';
  by('ri-radius').onchange=by('ri-day').onchange=()=>{history=[];revision++;job?.abort();show(0)};by('ri-mall').onchange=e=>{active=e.target.value;history=[];revision++;job?.abort();list();show(0)};
  by('ri-switch').onclick=()=>{offline=!offline;badge()};
  by('ri-add').onclick=()=>{if(selection.length<3&&!selection.includes(active))selection.push(active);list()};
  by('ri-compare').onclick=()=>send('对比这几家商场的'+(by('ri-day').value==='sat'?'周六':'周三')+'到访密度');
  by('ri-basket').onclick=e=>{selection=selection.filter(v=>v!==e.target.dataset.drop);list()};
  by('ri-send').onsubmit=e=>{e.preventDefault();send(by('ri-input').value)};
  many('[data-prompt]').forEach(b=>b.onclick=()=>send(b.dataset.prompt));
  list();badge();show(history.length-1);by('ri-input').focus();
 }
 modal.addEventListener('close',()=>{if(!modal.open){revision++;job?.abort()}});
 return {open,ask(q,id){open(id);send(q)}}
})();