import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import engine from './data.cjs';
import {prompts,schema,tasks} from './prompts.mjs';
const path=fileURLToPath(new URL('../retail-qwen.gguf',import.meta.url));
const local=fs.existsSync(path)&&fs.existsSync(fileURLToPath(new URL('node_modules/node-llama-cpp/package.json',import.meta.url)));
const modelName='Qwen2.5-0.5B-Instruct Q4_K_M';
export function status(){return {mode:local?'local':'offline',model:local?modelName:''}}
let runtime,queue=Promise.resolve();
async function load(){
 const {getLlama,LlamaChatSession}=await import('node-llama-cpp');
 const llama=await getLlama({gpu:false,build:'never'});
 const model=await llama.loadModel({modelPath:path});
 const ctx=await model.createContext({contextSize:3072,threads:6});
 return {llama,model,ctx,LlamaChatSession};
}
async function generate(pair,shape,maxTokens){
 const started=performance.now();
 let answer,tokens;
 if(local){
  const {llama,model,ctx,LlamaChatSession}=await(runtime??=load());
  const seq=ctx.getSequence();
  const session=new LlamaChatSession({contextSequence:seq,systemPrompt:pair[0]});
  try{
   const grammar=typeof shape==='string'?await llama.createGrammar({grammar:shape}):shape?await llama.createGrammarForJsonSchema(shape):undefined;
   answer=await session.prompt(pair[1],{grammar,maxTokens,temperature:0,seed:42,signal:AbortSignal.timeout(60000)});
   tokens={input:seq.tokenMeter.usedInputTokens,output:seq.tokenMeter.usedOutputTokens};
   if(!tokens.input)tokens={input:model.tokenize(pair.join('\n')).length,output:model.tokenize(answer).length,estimated:true};
  }finally{session.dispose();if(!seq.disposed)seq.dispose();}
 }else throw Error('NO_MODEL');
 return {answer,tokens,ms:Math.round(performance.now()-started)};
}
async function invoke(input){
 const choices=Object.values(tasks);
 const route=await generate(['你是上海商场研究员。识别用户问题所属任务，只返回指定类型。',input.question+'\n可选任务 '+choices.join('、')],{type:'object',properties:{intent:{type:'string',enum:choices}},required:['intent'],additionalProperties:false},36);
 const hint=Object.keys(tasks).find(k=>tasks[k]===JSON.parse(route.answer).intent);
 const result=engine.run(input,hint);
 let ms=route.ms,modelText=null;
 if(result.rows.length&&result.options?.length){
  const call=await generate(prompts(input.question,result),schema(result),130);
  ms+=call.ms;
  let obj;try{obj=JSON.parse(call.answer)}catch{}
  if(obj&&result.options.includes(obj.action)&&result.rows.some((_,i)=>'E'+(i+1)===obj.ref)){
   modelText={action:obj.action,ref:obj.ref};
   if(['plan','model','profile'].includes(result.intent)&&!result.note.includes('闭店')){
    const example=result.target>=2?'您上次在哪个地方停留最久？':'您这次是从哪里过来的？';
    try{
     const draft=await generate(['你在商场入口做面对面访谈。只写一个自然简短的问题，用您开头。询问亲身经历，不要涉及隐私或推销。','根据这个核查建议拟一个问题。'+obj.action+' 例如，'+example],
      'root ::= "您" [一-鿿]{6,23} "？"',55);
     ms+=draft.ms;
     const q=draft.answer.trim();
     if(/^您[一-鿿]{6,23}？$/.test(q)&&/(来|停留|到|选择|喜欢|逛|离开|买|商场|店|入口|活动|经过|休息)/.test(q)&&/(哪里|哪个|哪些|怎么|怎样|什么|为什么|多久|如何|是否|吗|多长|哪家|几次|为何)/.test(q)&&!/(.)\1\1|收入|年龄|姓名|手机|地址|号码|上升|价格|模型|密度|销售|住址|本人|是是|请问|是否.*吗/.test(q))modelText.question=q;
    }catch{}
   }
  }
 }
 return {...result,...status(),modelText,timing:{ms},classified:hint}
}
export async function ask(input){
 const evidence=engine.run(input);
 if(!local||['shop','project'].includes(evidence.intent))return {...evidence,mode:'offline'};
 const work=queue.then(()=>invoke(input));queue=work.catch(()=>{});return work;
}
