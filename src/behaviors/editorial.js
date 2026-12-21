'use strict';
const examples=document.querySelector('.examples');
if(examples){
 const choices=[...examples.querySelectorAll('[data-pick-example]')],panels=[...examples.querySelectorAll('[data-example]')];
 choices.forEach((choice,i)=>{
   const select=next=>{
      choices.forEach((item,n)=>item.setAttribute('aria-pressed',String(n===next)));
      panels.forEach((item,n)=>item.hidden=n!==next);
   };
   choice.addEventListener('click',()=>select(i));
   choice.addEventListener('keydown',evt=>{
     if(evt.key!=='ArrowRight'&&evt.key!=='ArrowLeft')return;
     evt.preventDefault();
     const next=(i+choices.length+(evt.key==='ArrowRight'?1:-1))%choices.length;
     select(next);choices[next].focus();
   });
 });
}
