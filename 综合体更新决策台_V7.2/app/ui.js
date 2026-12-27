'use strict';
const hash=new URLSearchParams(location.hash.slice(1)),modal=one('dialog');
let m=lookupId(hash.get('id'))||lookupId('WS_25846'),r=hash.get('km')==='5'?1:0,i=-1,step=/^[0-4]$/.test(hash.get('step'))?+hash.get('step'):2,z,extra=null;
const screen=one('#screen');
let goal=/^[0-3]$/.test(hash.get('t'))?+hash.get('t'):1, lens='design',analysis5,pairIndex=/^[0-2]$/.test(hash.get('pair'))?+hash.get('pair'):0;
function topic(){return topics.findIndex(q=>q[1].includes(i))}

function metricNotes(){
 const f=z.form;
 if(i===8)return HeightView.note(m);
 if(i===32||i===5)return '项目边界为课程代用范围。候选基底求并集，覆盖率 '+pct(f.base/m.fixed[5])+'。'+esc(f.review)+'。';
 if(i===6)return (m.supplement?'本店为 Demo80 补录估值，已纳入比较。':'按局部地上建面与项目范围之比估算。')+'推算地上建面约 '+fmt(m.gfa/10000,2)+' 万㎡，仅供课程比较。';
 if(i===9)return '入口未经现场逐个确认，优先候选属于宽筛中的子集。';
 if(i===7)return '四级颜色区分商业等级。圆点大小按地上建面估值，本店约 '+fmt(m.gfa/10000,2)+' 万㎡。';
 if(i===4)return '商业建筑面积由原表万平方米换算。与所有用途合计建面、场地面积分开使用。';
 if(i===14)return '圈内纳入建筑的局部估算建面总和除以有效分析面积。未对地块容积率做简单平均。';
 if(i===11)return '写字楼范围用于估计办公用地覆盖，不能涵盖所有办公功能。';
 if(i===16)return '按站点和线路组合计数，一站两线计两组。该数值不代表地铁出入口数。';
 if(i===17)return '包含电车站的原始站点，未按站名合并。';
 if(i>=18&&i<=21)return '蓝点表示 250 m 网格内的原始设施记录，点越大记录越多。正式指标另剔除本项目范围，不能由地图点数反推，也不代表真实联访。';
 if(i>=33)return '本圈 '+fmt(z.price.n,0)+' 笔住宅成交，涉及 '+fmt(z.price.communities,0)+' 个小区。房价用于了解周边背景，不能直接推断顾客消费能力。';
 if(i>=22&&i<=25)return (extra?'临时导入，仅本次有效。':'2023 年 6 月样本日，限课程本地使用。')+(m.id==='WS_269'&&!extra?caveat(m):'两天观测不代表全年。');
 if(i>=26)return '本店 '+m.fixed[0]+' 个在营品牌中，'+categories[i-26]+'有 '+m.brands[i-26]+' 个。占比按品牌数计算。';
 if(i===3)return '品牌组合相似度采用 Jaccard 指数。值越高，品牌清单越相似。';
 if(i===1||i===2)return '按'+(i===1?'六类一级':'二十六类二级')+'业态的品牌份额衡量结构重合。相似度偏高需要结合定位核查。';
 return i===0?'品牌记录较少时，单个品牌的增减就会显著改变占比。':'以本店为中心，分别观察 1 km 和 5 km 范围。两个范围存在重叠。';
}

function render(){states51.clear();cache5.clear();pairIndex=0;jumpStep(step)}
function dialog(title,html,wide=false){
 modal.className=wide?'wide':'';one('.dhead h2').textContent=title;
 one('#modal').innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0;
}

function download(name,text,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function ingest(){
 dialog('课程数据 · 仅本地使用','<div class="help"><p>内置 Demo80 四级分组和 320 个行为观测，限本课程在本机使用。导入其他版本会暂停原模型解释。导出的报告也含店级数据。</p><p>下载模板，保留全部 80 个 mall_uid。可只填人流指标，缺测留空。grade 如填写，请完整使用国际级、市级、地区级、社区级四档，对应 14、22、22、22 家。</p><p>Y1、Y2 分别为周三和周六的人流密度（人/公顷）。Y3、Y4 为对应日的人均停留时间（小时）。按 UTF-8 CSV 保存。</p><div class="row"><button data-act="csv">下载模板</button><button class="mainbtn" data-act="file">选择 CSV</button>'+(extra?'<button data-act="clear">恢复内置数据</button>':'')+'</div><input hidden id="file" type="file" accept=".csv"><p id="result">'+(extra?'本次接入的四项有效家数为 '+[0,1,2,3].map(j=>Object.values(extra).filter(v=>valid(v.y[j])).length).join(' / ')+'。':'当前使用内置 80 家课程数据。')+'</p><p>只处理获准使用的店级汇总。本机内存保存，刷新即清除。报告会包含当前项目的已接入指标。</p></div>');
 one('#file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{if(file.size>512000)throw Error('请使用 80 行模板。');const x=Core.parseCsv(await file.text(),projects);if(!modal.open||!one('#result'))return;extra=x.data;render();ingest()}catch(e){if(one('#result'))one('#result').textContent=e.message}
 };
}
function help(){
 dialog('口径','<div class="help"><h3>80 家 · 仅供本课程本地研究</h3><p>内置 Demo80 四级分组。国际级 14 家，市级、地区级、社区级各 22 家。2023 年 6 月周三和周六的人流为人/公顷，停留为小时。商业快照主要来自 2026 年。'+method+'</p><p>百联西郊购物中心观察期闭店调改，保留原值并标记。'+boundaries+'</p><h3>面积与建筑</h3><p>全市点色表示商业等级，白环为本店。按项目范围面积乘以估算容积率推算地上建面，设置了最小点径以便点击。10 家补录值均计入。商业面积单独显示。</p><p>78 家界内模型最高点与 BC 表一致，另 2 家单列界外参照。补绘分片包含裙房估算与单层占位。体量统一用绿色，塔楼与裙房重合的低区共用楼层。可切换原分片查看。入口为候选。展示优先用资料，其余按每层 4.5 米。机器学习另用每层 3 米。</p><h3>双尺度与住宅成交</h3><p>5 km 包含 1 km，不相加。周边专题按原表扣除项目。房价来自 2021–2023 年 72,545 条住宅成交，经估计校正坐标，直方图每档 2 万元/㎡，末档含 20 万及以上。</p><h3>模型和问答</h3><p>空间五折留出。CatBoost 的单店 SHAP 只解释预测，停留模型表现较弱。问答由程序检索，使用启动脚本后可调用本地 Qwen 辅助归类并拟定核查问题。所有导出仅限本机课程研究。</p></div>');
}
const actions={ml:()=>modelViewer(),ask:()=>AskLocal.open(),close:()=>modal.close(),import:ingest,help,print:()=>{modal.close();setTimeout(()=>window.print(),80)},web:()=>download(m.name+'_'+(role51==='shop'?current71().label+'_业态推荐报告_V7.2.html':(step===4?current72().label:analysis5.label)+'_更新决策_V7.2.html'),'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(m.name)+(role51==='shop'?' · 业态推荐报告 V7.2':' · 更新分析报告')+'</title><style>'+reportStyle+'</style><body>'+reportBody().replaceAll('<button','<div').replaceAll('</button>','</div>')+'</body></html>','text/html;charset=utf-8'),clear:()=>{extra=null;render();ingest()},file:()=>one('#file').click(),csv:()=>download('分级和行为模板.csv','\uFEFFmall_uid,grade,Y1,Y2,Y3,Y4\r\n'+projects.map(x=>x.id+',,,,,').join('\r\n'),'text/csv;charset=utf-8')};

start();