'use strict';
const panels=[...document.querySelectorAll('.mega')];
panels.forEach(panel=>panel.addEventListener('toggle',()=>{
 if(panel.open) panels.forEach(other=>{if(other!==panel)other.open=false;});
}));
document.addEventListener('click',evt=>{
 if(!evt.target.closest('.mega')) panels.forEach(panel=>panel.open=false);
});
document.addEventListener('keydown',evt=>{
 if(evt.key==='Escape') panels.forEach(panel=>{
  if(panel.open){panel.open=false;panel.querySelector('summary').focus();}
 });
});
const camp=document.querySelector('.campaign');
if(camp){
 const slides=[...camp.querySelectorAll('[data-slide]')];
 const selectors=[...camp.querySelectorAll('[data-select-slide]')];
 const show=(index)=>{
   slides.forEach((slide,i)=>slide.hidden=i!==index);
   selectors.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
 };
 selectors.forEach((button,i)=>{
  button.addEventListener('click',()=>show(i));
  button.addEventListener('keydown',evt=>{
   if(evt.key==='ArrowRight'||evt.key==='ArrowLeft'){
    evt.preventDefault();const next=(i+selectors.length+(evt.key==='ArrowRight'?1:-1))%selectors.length;
    show(next);selectors[next].focus();
   }
  });
 });
}
const dialog=document.querySelector('.site-search');
const launch=document.querySelector('.search-open');
if(dialog&&launch){
 const query=dialog.querySelector('[data-site-query]');
 const results=dialog.querySelector('[data-site-results]');
 const status=dialog.querySelector('[data-search-status]');
 let catalog=null;
 const update=()=>{
   results.replaceChildren();
   if(!catalog)return;
   const terms=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
   if(!terms.length){status.textContent='Try cloud, healthcare, or automation.';return;}
   const matches=catalog.filter(row=>terms.every(word=>(row.label+' '+row.type+' '+row.extra).toLowerCase().includes(word)))
   .sort((a,b)=>Number(terms.every(word=>b.label.toLowerCase().includes(word)))-Number(terms.every(word=>a.label.toLowerCase().includes(word))));
   status.textContent=matches.length?(matches.length+(matches.length===1?' result':' results')):'No matches. Try a different search.';
   matches.forEach(row=>{
    const li=document.createElement('li'),a=document.createElement('a'),tag=document.createElement('small');
    a.href=row.url;a.textContent=row.label;tag.textContent=row.type;a.append(tag);li.append(a);results.append(li);
   });
 };
 launch.addEventListener('click',async()=>{
  dialog.showModal();query.focus();
  if(!catalog){
   status.textContent='Loading search…';
   try{
    const res=await fetch('/zulu-assets/search-index.json');if(!res.ok)throw new Error();
    catalog=await res.json();
   }catch{status.textContent='Search is unavailable. You can still browse from the menu.';return;}
  }
  update();
 });
 query.addEventListener('input',update);
 dialog.addEventListener('close',()=>launch.focus());
 results.addEventListener('click',evt=>{if(evt.target.closest('a'))dialog.close();});
}
function revealIndustry(){
 const id=window.location.hash.slice(1);
 const details=id ? document.getElementById(id) : null;
 if(details?.matches('details.industry')) details.open=true;
}
window.addEventListener('hashchange',revealIndustry);
revealIndustry();
