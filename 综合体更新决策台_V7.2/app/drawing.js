'use strict';
const mint='#72e1bb',gold='#ffa364',sky='#88b8fc',paper='#e8f3f6',mist='#acc1ca';
const geoKeys={10:'res',11:'off',12:'parks',13:'rivers',15:'roadnet'};
const geoPaint={10:'#e7a369',11:'#92b2ff',12:'#5bce93',13:'#57b8ee',15:'#ffc28a'};
const isBuilding=k=>[4,5,6,8,9,32].includes(k);
function paintPath(g,path,fill,line,width=1){
 if(fill){g.fillStyle=fill;g.fill(path,'evenodd')}
 if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(path)}
}
function stroke(g,p,q,color,width=1){
 g.beginPath();g.moveTo(...p);g.lineTo(...q);g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function dot(g,x,y,r,color,border,width=1){
 const p=new Path2D();p.arc(x,y,r,0,Math.PI*2);paintPath(g,p,color,border,width);return p
}
function font(g,size,bold=false){g.font=(bold?'600 ':'400 ')+size+'px "Segoe UI","Microsoft YaHei",sans-serif'}
function textAt(g,value,x,y,color=paper,size=12,align='left',bold=false){
 font(g,size,bold);g.textAlign=align;g.fillStyle=color;g.textBaseline='middle';g.fillText(value,x,y)
}
function panel(g,x,y,w,h,fill='#10232ff5',edge='#435966',radius=9){
 const path=new Path2D();path.roundRect(x,y,w,h,radius);paintPath(g,path,fill,edge);
}
function tag(g,label,x,y,ink,side,W,H,remote=false,minY=5){
 font(g,12,true);const w=g.measureText(label).width+21;
 const u=Math.min(W-w-6,Math.max(6,side===0?x-w/2:side>0?x+42:x-w-42)),v=Math.max(minY,Math.min(H-34,y-(remote?60:46)));
 stroke(g,[x,y],[u+w/2,v+22],ink,.85);
 panel(g,u,v,w,27,'#10232ff5',ink,5);textAt(g,label,u+w/2,v+14,ink,12,'center',true);
}
function drawVolume(g,c,z,k,progress,hit,view){
 const a=ANCHORS.center[z.m.id],form=z.form,V=c.V;
 const plane=k===32||k===5||k===9;
 const local=([x,y],h=0)=>c.project([a[0]+x/5,a[1]-y/5],h);
 const poly=(rings,h=0)=>{
  const p=new Path2D();
  for(const ring of rings){ring.forEach((q,n)=>p[n?'lineTo':'moveTo'](...local(q,h)));p.closePath()}
  return p
 };
 const topZ=V.k>.6;
 if(topZ){
  const surroundings=new Path2D();
  for(const b of BLOCKS[z.m.id])surroundings.addPath(poly([b]));
  paintPath(g,surroundings,'#293e49','#465967',.76)
 }
 g.setLineDash([5,4]);for(const pp of form.zone)paintPath(g,poly(pp),k===5?'#5ac5a34e':'#5ac5a32d',mint,1.6);g.setLineDash([]);
 const parts=plane?form.parts:view.parts;
 if(!plane&&!view.original&&view.r.external){
  g.save();g.setLineDash([3,4]);
  for(const face of parts.find(b=>b.external).poly)paintPath(g,poly(face),null,mint,1.5);
  g.restore()
 }
 // In this orthographic view nearer points on the same ray have greater z.
 // Interleave bands across buildings instead of painting entire towers by height.
 const queue=!plane&&!view.original&&V.tilt>.01?[]:null;
 let peak=null,peakZ=0,insideTip=null;
 for(const b of parts){
  const h=plane?0:(b.height||0)*progress;
  if(h>0&&V.tilt>.01&&b.floors){
   const result=Floors.paint(g,local,b,z.m.id,progress,V,hit,queue);
   if(!b.external&&view.r.external&&result?.tip&&result.high===view.inside&&(!insideTip||result.tip[1]<insideTip[1]))insideTip=result.tip;
   if(result?.tip&&(result.high>peakZ||result.high===peakZ&&(!peak||result.tip[1]<peak[1]))){
    peakZ=result.high;peak=result.tip
   }
   continue
  }
  for(const shape of b.poly){
   const faces=[],roof=poly(shape,h);
   if(h>0&&V.tilt>.01){
    for(const ring of shape)ring.forEach((n,j)=>{
     const next=ring[(j+1)%ring.length],p=local(n),q=local(next),u=local(next,h),v=local(n,h);
     const f=new Path2D();f.moveTo(...p);f.lineTo(...q);f.lineTo(...u);f.lineTo(...v);f.closePath();
     const side=(q[0]-p[0])*(q[1]-p[1])>0;
     faces.push({f,p,q,n,next,side,depth:q[1]+p[1]})
    });
    for(const face of faces.sort((a,b)=>a.depth-b.depth)){
     const {f,side,n,next}=face;
     paintPath(g,f,Floors.style[side?1:0],Floors.style[5]+'55',.7);
     hit.push([f,b])
    }
   }
   const roofFill=plane?(k===5?mint+'55':k===9?Floors.style[1]:Floors.style[3]):b.height?Floors.style[4]:Floors.style[0];
   if(!plane&&!b.height)g.setLineDash([3,3]);
   paintPath(g,roof,roofFill,!plane&&!b.height?Floors.style[2]:Floors.style[5],1);
   g.setLineDash([]);hit.push([roof,b]);
   if(h>=peakZ&&h>0&&shape[0].length){
    const tip=shape[0].map(x=>local(x,h)).sort((a,b)=>a[1]-b[1])[0];
    if(h>peakZ||!peak||tip[1]<peak[1]){peakZ=h;peak=tip}
   }
  }
 }
 if(queue)for(const op of queue.sort((a,b)=>a.z-b.z||a.d-b.d))op.draw();
 if(k===9)for(const gate of form.gates){
  const [x,y]=local(gate.xy),marker=dot(g,x,y,5.6,gate.top?gold:sky,'#102531',1.6);hit.push([marker,gate])
 }
 const [x,y]=local([0,0]);

 if(!plane&&peak&&peak[0]>0&&peak[0]<V.w&&peak[1]>5&&peak[1]<V.h){
  const tone=mint;
  if(k===8&&progress>.99)heightScale(g,V,peak,view.maxH,tone);
  if(k===8||view.r.targets){
   const label=HeightView.title(view)+' '+HeightView.metres(view.maxH);
   const short=V.h<420||V.w<480;
   const side=short||peak[0]>V.w-230||peak[0]<V.w*.42&&peak[0]>210||view.r.external&&peak[0]<V.w/2?-1:1;
   if(insideTip&&!view.original&&!short&&insideTip[0]>0&&insideTip[0]<V.w&&insideTip[1]>70&&insideTip[1]<V.h&&Math.abs(insideTip[1]-peak[1])>48)
    tag(g,'界内最高 '+HeightView.metres(view.inside),...insideTip,tone,-side,V.w,V.h,true,74);
   tag(g,label,...peak,tone,side,V.w,V.h,!short,short?47:74);
  }
 }
 if(k!==8&&V.k>.125&&x>0&&x<V.w&&y>0&&y<V.h){
  const a=form.zone.flat(2).map(p=>local(p)).sort((a,b)=>a[0]-b[0])[0];
  const value=k===9?'入口候选 '+form.gates.length+' 个':names[k]+' '+(valid(z.stats[k].v)?display(k,z.stats[k].v):'待核');
  tag(g,value,...a,mint,-1,V.w,V.h);
 }
}
function drawChart(g,c,z,k,progress,hit,extra){
 const V=c.V,[x,y]=c.project(z.m.xy),t=z.stats[k],tight=V.h<390||V.w<490;
 if(x<0||x>V.w||y<0||y>V.h)return;
 const price=k>=33,mix=k===0||k>=26&&k<=31,activity=k>=22&&k<=25;
 const w=Math.min(V.w-26,tight?Math.min(228,V.w*.57):330),h=Math.min(Math.max(116,V.h-86),(tight?0.82:1)*(mix?211:price?199:173));
 const left=x>V.w/2;
 const u=Math.max(10,Math.min(V.w-w-(tight?41:15),left?x-w-44:x+(tight?21:44)));
 let v=Math.min(V.h-h-(tight?40:80),Math.max(tight?46:92,y-h*.64));
 if(x>u&&x<u+w){v=y>V.h*.5?Math.max(42,y-h-38):Math.min(V.h-h-28,y+35)}
 hit.bounds=[u,v,w,h];
 const anchor=[Math.min(u+w,Math.max(x,u)),Math.min(v+h,Math.max(v,y))];
 stroke(g,[x,y],anchor,'#f5b181',1.4);
 g.save();g.translate(x,y);g.scale(.78+.22*progress,.78+.22*progress);g.translate(u-x,v-y);
 panel(g,0,0,w,h,'#10232ff5','#527284');
 const pad=tight?9:15,mid=w/2,H=h-35,small=tight?10:11;
 const title=k===33?'住宅成交价格分布':k===34?'年度成交笔数':k===35?'有成交的小区数':k===0?'品牌构成':names[k];
 textAt(g,title,pad,20,paper,tight?11:14,'left',true);
 textAt(g,price?z.km+' km':mix?'本店 / 同级':'有效参照 '+t.n+' 家',w-pad,20,mist,small,'right');
 if(price){
  const p=z.price;
  if(!p.n)textAt(g,'本圈无有效成交记录',mid,h*.55,mist,13,'center');
  else{
   const values=k===33?p.bins:p.annual.map(a=>a[k-34]),top=Math.max(1,...values),dx=(w-2*pad)/values.length;
   stroke(g,[pad,H],[w-pad,H],'#526471');
   values.forEach((val,j)=>{
    const len=(H-55)*val/top*progress,cx=pad+dx*(j+.5);
    g.fillStyle=k===33&&Math.min(10,Math.floor(p.med/20000))===j?gold:k===35?sky:mint;
    g.fillRect(cx-dx*.385,H-len,dx*.77,len);
    if(val===top||k!==33)textAt(g,fmt(val,0),cx,H-len-9,paper,small,'center');
    if(k!==33||j%2===0)textAt(g,k===33?(j===10?'20+':String(j*2)):String(2021+j),cx,H+11,mist,small,'center');
    hit.push([{rect:[u+cx-dx/2,v+36,dx,H-36]}, {label:k===33?j*2+(j===10?' 万及以上':'–'+(j+1)*2+' 万元/㎡')+' · '+val+' 笔':(2021+j)+' 年 · '+val+(k===34?' 笔':' 个')}])
   });
   textAt(g,k===33?'单价（万元/㎡） · 每档 2 万':k===34?'2021–2023 年 · 笔':'按年去重 · 个',mid,h-7,mist,small,'center')
  }
 }else if(mix){
  const max=Math.max(.01,...z.mix.flatMap(t=>[t.v,t.med]));
  [4,5,0,2,3,1].forEach((j,n)=>{
   const row=z.mix[j],Y=43+n*(h-55)/5.55,L=pad+50,B=w-L-66;
   textAt(g,categories[j],pad,Y+2,k===j+26?gold:paper,small);
   g.fillStyle=k===j+26?gold:mint;g.fillRect(L,Y-4,B*row.v/max*progress,6);
   g.fillStyle='#718996';g.fillRect(L,Y+4,B*row.med/max*progress,3);
   textAt(g,pct(row.v),w-pad,Y+2,paper,small,'right');
   hit.push([{rect:[u+5,v+Y-8,w-10,18]}, {label:categories[j]+' · 本店 '+pct(row.v)+' / 同级 '+pct(row.med),indicator:j+26}]);
  });
 }else if(activity){
  const a=22+k%2,b=a+2,pts=[...z.peers,z.m].map(m=>({m,x:get(m,a,0,extra),y:get(m,b,0,extra)})).filter(t=>valid(t.x)&&valid(t.y));
  if(!pts.length){
   textAt(g,'暂无可配对的人流与停留数据',mid,h*.51,paper,12,'center');
   textAt(g,'接入店级汇总后显示同级位置',mid,h*.69,mist,small,'center')
  }else{
   const maxX=Math.max(1,...pts.map(t=>t.x)),maxY=Math.max(1,...pts.map(t=>t.y)),minY=Math.max(0,Math.min(...pts.map(t=>t.y))-.08);
   const X=v=>38+(w-63)*v/maxX,Y=v=>H-3-(H-50)*(v-minY)/(maxY-minY);
   pts.sort((a,b)=>Number(a.m===z.m)-Number(b.m===z.m));
   stroke(g,[35,42],[35,H],mist);stroke(g,[35,H],[w-17,H],mist);
   textAt(g,fmt(maxY,1),31,48,mist,10,'right');textAt(g,fmt(minY,1),31,H-2,mist,10,'right');
   textAt(g,'0',36,H+9,mist,10);textAt(g,fmt(maxX,0),w-16,H+9,mist,10,'right');
   g.save();g.setLineDash([3,3]);
   const mx=median(pts.filter(q=>q.m!==z.m).map(q=>q.x)),my=median(pts.filter(q=>q.m!==z.m).map(q=>q.y));
   if(valid(mx))stroke(g,[X(mx),43],[X(mx),H],'#7da1ac');
   if(valid(my))stroke(g,[35,Y(my)],[w-17,Y(my)],'#7da1ac');
   g.restore();
   for(const q of pts){const a=X(q.x),b=Y(q.y);dot(g,a,b,q.m===z.m?5:3,q.m===z.m?gold:mint);hit.push([{rect:[u+a-4,v+b-4,8,8]},{label:q.m.name+' · '+fmt(q.x)+' 人/公顷 · '+fmt(q.y,2)+' 小时',store:q.m}])}
   textAt(g,'横轴 人/公顷 · 纵轴 小时 · 虚线同级中位',mid,h-9,mist,tight?9:small,'center')
  }
 }else{
  const vals=[...t.peers.map(item=>item.v),t.v].filter(valid),max=Math.max(.000001,...vals),pos=v=>pad+(w-pad*2)*v/max;
  for(const [j,entry] of t.peers.entries()){
   const X=pos(entry.v),Y=H-12-j/Math.max(1,t.n-1)*(H-58);
   dot(g,X,Y,3,mint);hit.push([{rect:[u+X-4,v+Y-4,8,8]},{label:entry.m.name+' · '+display(k,entry.v),store:entry.m}])
  }
  if(valid(t.med))stroke(g,[pos(t.med),37],[pos(t.med),H-5],mist);
  if(valid(t.v))dot(g,pos(t.v),H-12-t.peers.filter(y=>y.v<t.v).length/Math.max(1,t.n)*(H-58),6,gold,'#fff',1);
  textAt(g,valid(t.v)?'本店 '+display(k,t.v):'本店待核',pad,h-17,gold,small);
  textAt(g,'同级 '+display(k,t.med),w-pad,h-17,mist,small,'right');
 }
 g.restore()
}
function mixPlot(z,i){
 const max=Math.max(.1,...z.mix.flatMap(t=>[t.v,t.med]));
 return '<div class="mixPlot">'+[4,5,0,2,3,1].map(j=>{const t=z.mix[j];return '<button data-i="'+(26+j)+'" class="mixline '+(i===26+j?'on':'')+'"><span>'+categories[j]+'</span><div><i style="width:'+100*t.v/max+'%"></i><b style="width:'+100*t.med/max+'%"></b></div><strong>'+pct(t.v)+'</strong><span>'+pct(t.med)+'</span></button>'}).join('')+'</div>';
}

