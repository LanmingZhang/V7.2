export const tasks={profile:'单店画像',compare:'多店对比',ranking:'指标排名',change:'来访升停留降',opportunity:'活动选点',stat:'统计',metric:'查询指标',model:'模型解释',plan:'更新建议',clarify:'需澄清',outside:'超出范围'};
export function prompts(q,r){
 const rows=r.rows.map((v,j)=>['E'+(j+1),v.name,v.value]);
 return ['你负责上海商场更新调研。在给定选项中挑选最契合问题、店级证据和模型局限的一项现场调查建议，返回证据编号与建议。禁止虚构数值、因果和未来收益。',
 '用户问题 '+q+'\n项目证据 '+JSON.stringify(rows)+'\n'+r.title+'。'+r.note+'\n可选建议 '+r.options.join('、')];
}
export function schema(r){
 return {type:'object',properties:{ref:{type:'string',enum:r.rows.map((v,i)=>'E'+(i+1))},action:{type:'string',enum:r.options}},required:['ref','action'],additionalProperties:false};
}
