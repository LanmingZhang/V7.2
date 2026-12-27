import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {status,ask} from './model.mjs';
import engine from './data.cjs';
const root=fileURLToPath(new URL('../',import.meta.url));
let port=Number(process.env.RETAIL_PORT||0);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.md':'text/plain','.ico':'image/x-icon'};
let pending=0;
const server=http.createServer(async(req,res)=>{
 const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
 try{
  const host=req.headers.host;
  if(!['localhost:'+port,'127.0.0.1:'+port].includes(host))return send(403,{error:'本机服务'});
  const url=decodeURIComponent(new URL(req.url,'http://'+host).pathname);
  if(url==='/api/status')return send(200,status());
  if(url==='/api/ask'&&req.method==='POST'){
   if((req.headers.origin&&req.headers.origin!=='http://'+host)||!req.headers['content-type']?.startsWith('application/json'))return send(403,{error:'请从本机网页提问'});
   if(pending>=3)return send(429,{error:'模型正在处理其他问题，请稍后重试。'});
   let raw='';req.setEncoding('utf8');for await(const chunk of req){raw+=chunk;if(raw.length>6000)return send(413,{error:'输入过长'})}
   const x=JSON.parse(raw);
   if(typeof x?.question!=='string'||!x.question.trim()||x.question.length>400||!Array.isArray(x.compare||[])||(x.compare||[]).length>3||!(x.compare||[]).every(engine.valid)||(x.current&&!engine.valid(x.current)))return send(400,{error:'请检查问题或选择的商场。'});
   if(x.previous&&(!Array.isArray(x.previous.ids)||!x.previous.ids.every(engine.valid)||x.previous.ids.length>3||!engine.types.includes(x.previous.intent)||!Number.isInteger(x.previous.key)||x.previous.key<0||x.previous.key>62))return send(400,{error:'请重新选择上下文。'});
   pending++;
   try{return send(200,await ask(x))}
   catch(e){console.error('推理失败',e.name,e.message?.slice(0,150));return send(502,{error:'模型暂时无法响应。可重新生成，或切换到离线计算。'})}
   finally{pending--}
  }
  const rel=url==='/'?'index.html':url.slice(1);
  const ext=path.extname(rel).toLowerCase();
  const safe=['index.html','三维高度核查.html','产品架构.html','产品需求与架构.md','assistant/engine.js','assistant/ui.js'].includes(rel)||/^app\/[a-zA-Z0-9_-]+\.(js|css)$/.test(rel);
  if(!safe||!types[ext]||!['GET','HEAD'].includes(req.method))return send(404,{error:'未找到资源'});
  const fn=path.resolve(root,rel);
  if(!fn.startsWith(root)||!fs.existsSync(fn))return send(404,{error:'未找到资源'});
  res.writeHead(200,{'Content-Type':types[ext]+'; charset=utf-8','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",'X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')res.end();else fs.createReadStream(fn).pipe(res);
 }catch{if(!res.headersSent)send(400,{error:'无法解析请求。'})}
});
// Keep a stable loopback origin for trial records; fall back when already in use.
if(!port)port=38765;
server.once('error',err=>{
 if(err.code!=='EADDRINUSE'&&err.code!=='EACCES')throw err;
 console.log('Default port busy. Temporary address; export trial notes before closing.');
 server.listen(0,'127.0.0.1');
});
server.on('listening',()=>{
 port=server.address().port;
 const url='http://127.0.0.1:'+port+'/';
 console.log('V7.1 Demo80    '+url+'   '+status().mode);
 if(process.env.URBAN_OPEN==='1')import('node:child_process').then(({spawn})=>{
  const viewer=spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore',detached:true});
  viewer.on('error',()=>console.log('Please open '+url));viewer.unref();
 });
});
server.listen(port,'127.0.0.1');
