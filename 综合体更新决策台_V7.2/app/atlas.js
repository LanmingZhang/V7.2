'use strict';
function makeAtlas(pick,metric){
 const el=one('#map'),g=el.getContext('2d'),tip=one('#tip'),popup=one('#crowded');
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),cache={};
 const path=key=>cache[key]??=new Path2D(LAND[key]||LAYERS[key]);
 const opts={road:'主干路',street:'次级路网',water:'水系',green:'绿地',district:'行政区界',labels:'行政区名',circle:'分析半径',peers:'同级项目',others:'其他项目',chart:'点位图表',motion:'过渡动画'};
 const show=Object.fromEntries(Object.keys(opts).map(x=>[x,true]));
 show.motion=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let original=false,state=null,mode=-1,activeExtra=null,tween=null,hit=[],points=[],current=null,mask=null,refMax=0,values=new Map(),progress=1;
 const camera=createCamera(el,draw,hover,click,stop),{V,project}=camera;
 const menu=one('#layerMenu');
 const palette={'国际级':'#ffa364','市级':'#72e1bb','地区级':'#8abaff','社区级':'#d8c5f5'};
 const mapped=k=>k>=16&&k<=21;let rawPoints=[];
 const city=()=>mode===-1||mode===7;
 const grade=p=>Core.getGrade(p,activeExtra);
 const size=p=>Math.max(3.2,Math.sqrt(p.gfa/1e5)*Math.min(6,Math.max(3.8,V.w/157)));
 const levelLegend=()=>Core.grades.map(l=>'<span><i style="background:'+palette[l]+'"></i>'+l+'</span>').join('')+'<em>点大小 · 估算地上建面</em>';
 menu.innerHTML=Object.entries(opts).map(([v,label])=>'<label><input type="checkbox" data-layer="'+v+'" '+(show[v]?'checked':'')+'>'+label+'</label>').join('');
 menu.onchange=e=>{show[e.target.dataset.layer]=e.target.checked;stop();camera.queue()};
 one('#rotate').hidden=false;
 function stop(){if(tween){tween=null;progress=1;camera.queue()}popup.hidden=true}
 function pose(k){
  const [x,y]=state.m.xy,W=V.w,H=V.h,tiny=H<400||W<500;
  const north=V.a-Math.atan2(Math.sin(V.a),Math.cos(V.a));
  if(step===2 && k>=0 && (!isBuilding(k)||rangeLock51))return {x,y,k:Math.min(W*.79,Math.max(94,H-(tiny?86:155))*.92)/(state.km*400),a:north,tilt:0,pivot:0};
  if(k<0)return {x,y,k:Math.min(W,H)/3400,a:north,tilt:0,pivot:0};
  if(k===7)return {...camera.fullView(),a:north};
  const target={x,y,k:V.k,a:north,tilt:0,pivot:0};
  if(isBuilding(k)){
   const b=state.form,view=HeightView.get(state.m,original),all=b.zone.flat(2).concat(HeightView.get(state.m).parts.flatMap(p=>p.poly.flat(2)),b.gates.map(t=>t.xy));
   const reach=Math.max(60,...all.map(([u,v])=>Math.hypot(u,v)));
   const maxH=view.r.high,flat=!HeightView.volumetric(k);
   target.tilt=flat ? 0 : maxH>250?1.02:.91;
   target.a=flat?north:state.m.id==='WS_10343'?north-.54:state.m.id==='WS_19461'?north+1.46:Math.abs(V.a-north)<.001?V.a+.46:V.a;
   const radius=2*reach,extent=flat?radius:Math.hypot(radius,maxH);
   target.k=Math.min(36,5*Math.min(W*.72/radius,Math.max(70,H-(tiny?112:214))*.96/extent));
   [target.x,target.y]=ANCHORS.center[state.m.id];
   target.pivot=flat?0:view.maxH/2;
  }else if(k in geoKeys||mapped(k)){
   target.k=Math.min(W*.83,Math.max(65,H-(tiny?100:165))*.94)/(state.km*400);
   target.tilt=0;
  }else{
   const cx=tiny?W*.26:W*.34,cy=tiny?H*.71:H*.56;
   target.k=clamp(Math.min(W/3900,H/2600),.1,.42);
   const dx=(cx-W/2)/target.k,dy=(cy-H/2)/(target.k*Math.cos(target.tilt));
   target.x=x-(dx*Math.cos(target.a)+dy*Math.sin(target.a));target.y=y+dx*Math.sin(target.a)-dy*Math.cos(target.a)
  }
  return target;
 }
 function transition(dest,fade=true){
  const from={...V};
  if(!show.motion){Object.assign(V,dest);progress=1;tween=null;camera.constrain();return}
  const duration=fade?(HeightView.volumetric(mode)?(state.form.high>250?1280:920):Math.abs(Math.log((dest.k??from.k)/from.k))>2?660:480):325;
  tween={from,to:{...from,...dest},start:performance.now(),duration,fade};progress=fade?0:1;camera.queue();
 }
 function animate(){
  if(!tween)return;
  const {start,duration,from,to,fade}=tween,raw=clamp((performance.now()-start)/duration,0,1);
  const t=raw*raw*(3-2*raw);
  V.k=from.k*Math.pow(to.k/from.k,t);
  const f=Math.abs(to.k-from.k)<1e-6?t:(1/from.k-1/V.k)/(1/from.k-1/to.k);
  for(const k of ['x','y','a','tilt','pivot'])V[k]=from[k]+(to[k]-from[k])*(k==='x'||k==='y'?f:t);
  const delay=isBuilding(mode)&&to.k>from.k*4 ? .32 : .12;
  const phase=clamp((raw-delay)/(1-delay),0,1);
  progress=fade?phase*phase*(3-2*phase):1;
  if(raw===1){tween=null;Object.assign(V,{x:to.x,y:to.y,k:to.k,a:to.a,tilt:to.tilt,pivot:to.pivot});progress=1}
  else camera.queue()
 }
 function comparison(){
  const r=HEIGHT_AUDIT[state.m.id],show=HeightView.volumetric(mode);
  one('#heightCompare').hidden=!show||!r.changed;
  one('[data-map=adjusted]').setAttribute('aria-pressed',!original);
  one('[data-map=original]').setAttribute('aria-pressed',original);
  if(!show)return;
  const info=original?'原分片 · '+HeightView.metres(r.old):r.external?'界内最高 '+HeightView.metres(r.inside):r.added?'补绘 '+r.added+' 片 · 待核':r.targets?'候选轮廓 · 待核':'原分片 · 与表一致';
  one('#legend').innerHTML='<span style="color:'+mint+'">建筑体量</span><span>'+info+'</span>'+(original&&r.proxy?'<em>最大面参考</em>':!original&&r.external?'<em>界外单列</em>':!original&&r.placeholders?'<em>'+r.placeholders+' 片占位</em>':!original&&r.supp?'<em>含估算</em>':'');
 }
 // 05 only: colour encodes the project decision, never the selected strategy or grade.
 const decisions72={improve:['优先改善','#FFA467'],keep:['优势巩固','#98FFD0'],hold:['保持现状','#939da6'],missing:['资料不足','#98a3ad']};
 let marks72=null;
 function prepareMarks72(z,extra){
  const legend=one('#legend');marks72=null;legend.classList.remove('key72');
  if(step!==4||role51!=='owner')return;
  marks72=new Map(projects.map(p=>[p.id,extra?'missing':Project72.build(p,z.s,filter52).mode]));
  legend.classList.add('key72');
  const items=Object.entries(decisions72).map(([key,[name,color]])=>`<span><i style="background:${key==='missing'?'transparent':color};border:1px solid ${color}"></i>${name}</span>`).join('');
  const info=mapped(mode)?(mode>=18?'蓝点 · 250 m 网格':'蓝点 · 站点 POI'):mode===9?'入口候选另示':mode in geoKeys?'范围内着色':'点径表示指标值';
  legend.innerHTML=items+'<em>白圈 · 本店　'+info+'</em>';
 }
 function mark72(p,x,y,d,own){
  const key=marks72.get(p.id),color=decisions72[key][1],hollow=key==='missing';
  const size=own?7:Math.max(3.4,d)+(current===p?1.5:0);
  g.save();
  if(own||current===p)dot(g,x,y,size+3,null,own?'#ffffff':'#d2e2ed',own?1.8:1);
  if(!own&&(hollow||key==='hold'))g.globalAlpha=current===p?1:.72;
  dot(g,x,y,size,hollow?null:color,hollow?color:'#142737',hollow?1.55:1.1);
  g.restore();
 }
 function set(z,k,extra,how){
  const previous=state?.m.id,changed=mode!==k,changeRange=state?.s!==z.s;
  if(previous!==z.m.id||changed)original=false;
  state=z;activeExtra=extra;mode=k;
  stop();hover(null);mask=new Path2D(LAND.masks[z.m.id][z.km*1000]);
  values=new Map(projects.map(p=>[p.id,k<0?null:get(p,k,z.s,extra)]));
  refMax=Math.max(0,...[...values.values()].filter(valid));
  const type=k<0?'全市综合体分布':names[k];
  one('#mapName').textContent=type;one('#mapName').title=type;
  one('#legend').classList.toggle('city',city());
  one('#legend').innerHTML=city()?levelLegend():'<span><i></i>本店</span><span><i></i>同级</span><span><i></i>其他</span>'+
  '<span><b></b>'+z.km+' km</span>'+(k>=0?'<em>'+(k in geoKeys?'范围内着色':k===9?'橙色优先 · 蓝色一般':isBuilding(k)?'逐层示意':k===7?'同等级高亮':refMax>0?'点径表示数值':'缺测保留原点')+'</em>':'');
  rawPoints=[];
  if(mapped(k)){
   const code=Decision.codes[k],[x,y]=z.m.xy;
   rawPoints=k>=18?EVIDENCE.grids[code][z.m.pid][z.s]:EVIDENCE.transit[code].filter(v=>(v[0]-x)**2+(v[1]-y)**2<=(z.km*200)**2);
   one('#legend').innerHTML='<span><i></i>本店</span><span><i></i>同级</span><span><i style="background:#77c5ff"></i>'+(k>=18?'250 m 网格':'站点 POI')+'</span><span>'+z.km+' km</span><em>蓝点为展示记录</em>';
  }
  comparison();prepareMarks72(z,extra);
  if(how==='all'){camera.overview()}
  else if(how==='focus'||previous!==z.m.id&&how!=='keep'||changed&&k>=0||changeRange&&(k in geoKeys||mapped(k)))transition(pose(k));
  else if(changed||changeRange||how==='fade')transition({},true);
  else camera.queue();
 }
 function mapBase(){
  g.fillStyle='#131f29';g.fillRect(0,0,V.w,V.h);
  g.save();g.translate(V.w/2,V.h/2+V.pivot*V.k/5*Math.sin(V.tilt));g.scale(V.k,V.k*Math.cos(V.tilt));g.rotate(V.a);g.translate(-V.x,-V.y);
  for(const key of ['green','water','street','road','district']){
   if(!show[key])continue;
   if(key==='water'||key==='green'){g.fillStyle=key==='green'?'#1c3937':'#1c485e';g.fill(path(key))}
   else{
    g.lineWidth=(key==='district'?1:key==='road'?1.95:1.04)/V.k;
    g.strokeStyle=key==='district'?'#596b78':key==='road'?'#435360':'#2b3b47';
    if(key==='district')g.setLineDash([4/V.k,4/V.k]);g.stroke(path(key));g.setLineDash([]);
   }
  }
  if(mode in geoKeys){
   g.save();g.clip(mask,'evenodd');g.globalAlpha=progress*.89;
   if(mode===15){g.strokeStyle=geoPaint[mode];g.lineWidth=clamp(V.k*1.2,.75,2.5)/V.k;g.stroke(path(geoKeys[mode]))}
   else {g.fillStyle=geoPaint[mode];g.fill(path(geoKeys[mode]))}
   g.restore();
  }
  if(mapped(mode)){
   g.save();g.globalAlpha=progress;g.fillStyle='#7ccaffb8';g.strokeStyle='#a7ddff';g.lineWidth=.6/V.k;
   for(const [px,py,n] of rawPoints){const radius=mode>=18?Math.min(12,2+Math.sqrt(n)*1.5):3;
    g.beginPath();g.arc(px,py,radius/V.k,0,Math.PI*2);g.fill();g.stroke()}
   g.restore();
  }
  if(step===2&&!isBuilding(mode)&&state.form?.zone){
   const [ax,ay]=ANCHORS.center[state.m.id];g.save();g.beginPath();
   for(const ring of state.form.zone.flat(1)) {ring.forEach(([x,y],j)=>g[j?'lineTo':'moveTo'](ax+x/5,ay-y/5));g.closePath()}
   g.fillStyle='#d7fff932';g.strokeStyle='#c4f4ec';g.lineWidth=1.6/V.k;g.fill('evenodd');g.stroke();g.restore()
  }
  if(show.circle&&(!city()||step===2)){
   const [cx,cy]=state.m.xy;
   if(state.km*200*V.k<4*Math.max(V.w,V.h)){
    g.beginPath();g.arc(cx,cy,state.km*200,0,Math.PI*2);
    g.fillStyle=isBuilding(mode)?mint+'08':'#ff9e4b0d';g.fill();g.strokeStyle=isBuilding(mode)?mint+'99':'#ffae65';g.setLineDash([5/V.k,4/V.k]);g.lineWidth=1.5/V.k;g.stroke()
   }
  }
  g.restore();
  if(show.labels){
   for(const [name,u,v] of ANCHORS.districts){
    const [x,y]=project([u,v]);
    if(x<26||y<86||x>V.w-26||y>V.h-80)continue;
    if(projects.some(p=>{const [a,b]=project(p.xy);return Math.abs(x-a)<27&&Math.abs(y-b)<14}))continue;
    textAt(g,name,x,y,'#839ba9',V.k<.09?11:13,'center',true);
   }
  }
 }
 function draw(){
  if(!state||!V.w)return;
  animate();g.setTransform(V.dpr,0,0,V.dpr,0,0);
  mapBase();hit=[];points=[];
  const close=isBuilding(mode)&&(V.k>.125||(!tween&&V.pivot>0&&V.k>.08));
  if(close){
   g.save();g.globalAlpha=progress;
   if(progress>0)drawVolume(g,camera,state,mode,progress,hit,HeightView.get(state.m,original));
   g.restore();
  }
  for(const p of (city()?[...projects].sort((a,b)=>b.gfa-a.gfa):projects)){
    const [x,y]=project(p.xy);if(x<-1||x>V.w+1||y<-1||y>V.h+1)continue;
    const own=p===state.m,same=state.peers.includes(p);
    if(!own&&!(same?show.peers:show.others))continue;
    const val=values.get(p.id);
    const radius=mode>=0&&valid(val)&&refMax>0?3+Math.sqrt(val/refMax)*progress*(V.k<.1?4:8):(same?5.1:3.8);
    const d=city()?size(p):own?9:radius;
    points.push({p,x,y,r:d});
    if(own)continue;
    if(marks72){mark72(p,x,y,d,false);continue}
    if(city()){
     g.save();g.globalAlpha=mode===7 ? .6+.4*progress : .92;
     dot(g,x,y,current===p?d+1.5:d,palette[grade(p)],current===p?'#fff':'#10232f',1.2);g.restore();continue
    }
    if(same)dot(g,x,y,d+4,'#4ee5bd22');
    dot(g,x,y,current===p?d+2:d,same?mint:'#9cabb9',current===p?'white':'#142737',1.3)
  }
  const [x,y]=project(state.m.xy);
  if(!close){
   if(marks72)mark72(state.m,x,y,7,true);
   else if(city()){
    const d=size(state.m);dot(g,x,y,d+4,'#14273480','#fff',1.4);dot(g,x,y,d,palette[state.grade],'#10232f',1.25);
   }else{dot(g,x,y,14,'#fb9a4e42');dot(g,x,y,8,gold,'white',2.2);dot(g,x,y,2.2,'#fff')}
   if(x>0&&y>0&&x<V.w&&y<V.h&&(mode<0||mapped(mode)||mode in geoKeys||isBuilding(mode)||mode===7||step===2||!show.chart))tag(g,state.m.name+(mode===7?' · '+state.grade:'') ,x,y,marks72?decisions72[marks72.get(state.m.id)][1]:city()?palette[state.grade]:gold,0,V.w,V.h);
  }
  if(step!==2&&show.chart&&!mapped(mode)&&mode>=0&&!(mode in geoKeys)&&!isBuilding(mode)&&mode!==7&&progress>.03){
   g.save();g.globalAlpha=progress;drawChart(g,camera,state,mode,progress,hit,activeExtra);g.restore()
  }
  one('[data-map=pitch]').textContent=V.tilt>.1?'俯视':'倾斜';
  one('#count').textContent=mapped(mode)?'本店 '+display(mode,values.get(state.m.id))+' · 同级中位 '+display(mode,state.stats[mode].med):'视野内 '+points.length+' / 80 家';
  one('#bearing i').style.transform='rotate('+Math.atan2(Math.sin(V.a),Math.cos(V.a)*Math.cos(V.tilt))+'rad)';
  const length=[1,2,5,10,20,50,100,200,500,1000,2000,5000,10000,20000,50000].filter(d=>d*V.k/5<90).at(-1)||1;
  one('#measure').style.width=(length*V.k/5)+'px';one('#measure').textContent=(length>=1000?length/1000+' km':length+' m');
  one('#atlas').dataset.metric=mode;one('#atlas').dataset.animating=String(!!tween);
 }
 function target(x,y){
  for(let j=hit.length-1;j>=0;j--){
   const [path,item]=hit[j];
   if(path.solid){g.save();g.resetTransform();const yes=g.isPointInPath(path.solid,x,y,'nonzero');g.restore();if(yes)return {item};continue}
   
   if(Array.isArray(path.rect)){const [a,b,w,h]=path.rect;if(x>=a&&x<=a+w&&y>=b&&y<=b+h)return {item}}
   else{g.save();g.resetTransform();const inside=g.isPointInPath(path,x,y,'evenodd');g.restore();if(inside)return {item}}
  }
  if(step!==2&&show.chart&&!mapped(mode)&&mode>=0&&mode!==7&&!(mode in geoKeys)&&!isBuilding(mode)&&hit.bounds){
    const [a,b,w,h]=hit.bounds;if(x>a&&x<a+w&&y>b&&y<b+h)return {};
  }
  const nearby=points.filter(o=>Math.hypot(o.x-x,o.y-y)<=Math.max(8,o.r+2)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
  return {point:nearby[0],nearby}
 }
 function hover(pos){
  if(!pos||tween){current=null;tip.hidden=true;return}
  const [x,y]=pos,{item,point}=target(x,y),p=point?.p;
  let label='';
  if(item)label=item.label?item.label+(item.top===undefined?'':item.top?' · 优先候选':' · 一般候选'):item.code+' · '+fmt(item.area,0)+' ㎡ · '+(item.proxy?'最大面模型参考 '+fmt(item.height,1)+' m':item.height?'分片估高 '+item.height+' m':'层数待核');
  else if(p)label=p.name+' · '+grade(p)+(city()?' · 地上建面约 '+fmt(p.gfa/1e4,2)+' 万㎡':'　'+display(mode,values.get(p.id)));
  if(!item&&p&&marks72)label+=' · '+decisions72[marks72.get(p.id)][0];
  tip.hidden=!label;tip.textContent=label;
  if(label){tip.style.left=clamp(x+14,5,V.w-tip.offsetWidth-6)+'px';tip.style.top=Math.max(4,y-tip.offsetHeight-12)+'px'}
  el.style.cursor=p||item?.store||item?.indicator?'pointer':'grab';
  if(current!==p){current=p;camera.queue()}
 }
 function click(x,y){
  const {point,nearby,item}=target(x,y);
  if(item?.store){pick(item.store.id);return}
  if(item?.indicator){metric(item.indicator);return}
  if(item){hover([x,y]);return}
  if(!point)return;
  if(nearby.length>1&&Math.hypot(point.x-x,point.y-y)>1.8){
   popup.innerHTML=nearby.slice(0,6).map(d=>'<button data-pick="'+d.p.id+'">'+esc(d.p.name)+(marks72?' · '+decisions72[marks72.get(d.p.id)][0]:'')+'</button>').join('');
   popup.hidden=false;popup.style.left=clamp(x+6,6,V.w-popup.offsetWidth-6)+'px';popup.style.top=clamp(y,5,V.h-popup.offsetHeight-5)+'px';
  }else pick(point.p.id)
 }
 one('#atlas').addEventListener('click',e=>{
  const action=e.target.closest('[data-map]')?.dataset.map;
  if(!e.target.closest('#layerMenu')&&action!=='layer')menu.hidden=true;
  if(!action)return;
  stop();hover(null);
  if(action==='original'||action==='adjusted'){
   if(original===(action==='original'))return;
   original=action==='original';comparison();prepareMarks72(state,activeExtra);
   transition({pivot:HeightView.get(state.m,original).maxH/2});return
  }
  if(action==='layer'){menu.hidden=!menu.hidden;return}
  if(action==='all'){if(!step){i=-1;metricPage=0}update('all');return}
  if(action==='focus'){transition(pose(mode===7?-1:mode));return}
  if(action==='in'||action==='out'){camera.zoom(action==='in'?1.55:1/1.55);return}
  if(action==='pitch'){transition({tilt:V.tilt>.1?0:.78},false);return}
  if(action==='reset'){transition({tilt:0,a:V.a-Math.atan2(Math.sin(V.a),Math.cos(V.a))},false);return}
  transition({a:V.a+(action==='left'?-1:1)*Math.PI/6},false)
 });
 // Refit when a projected high-rise changes from desktop to a smaller viewport.
 let prevW=V.w,prevH=V.h;
 new ResizeObserver(()=>{
  if(prevW===V.w&&prevH===V.h)return;
  prevW=V.w;prevH=V.h;
  if(!state||!HeightView.volumetric(mode)||V.pivot===0)return;
  stop();const dest=pose(mode);
  Object.assign(V,{k:dest.k,x:dest.x,y:dest.y,pivot:dest.pivot});camera.constrain()
 }).observe(el);
 return {set,camera};
}