'use strict';
const body=document.querySelector('tbody'),rows=[...body.rows],query=document.querySelector('input'),sort=document.querySelector('select');
let mode='all';
function updateList(){
 const term=query.value.trim().toLowerCase(),key=sort.value;
 let n=0;
 const list=key==='default'?rows:[...rows].sort((a,b)=>+b.dataset[key]-a.dataset[key]);
 for(const row of list){
  row.hidden=!(mode==='all'||(mode==='diff'&&+row.dataset.gap>0)||row.classList.contains(mode))||!row.cells[0].textContent.toLowerCase().includes(term);
  if(!row.hidden)n++;
  body.append(row)
 }
 document.querySelector('#n').textContent=n+' 家';
 for(const b of document.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.mode===mode);
 document.querySelector('section').scrollTop=0
}
for(const b of document.querySelectorAll('button'))b.onclick=()=>{mode=b.dataset.mode;updateList()};
query.oninput=sort.onchange=updateList;
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'});
