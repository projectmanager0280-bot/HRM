'use strict';
const globalNav=document.querySelector('.enterprise-header');
const homePill=document.querySelector('.jump-shell');
if(globalNav){
 let lastY=Math.max(0,scrollY),scheduled=false,retreated=false;
 const engaged=()=>globalNav.matches(':focus-within')||!!globalNav.querySelector('.mega[open],.menu[aria-expanded="true"]')||document.querySelector('.site-search')?.open;
 const apply=(hide)=>{
   retreated=hide;
   globalNav.classList.toggle('is-retreated',hide);
   document.body.classList.toggle('nav-retreated',hide);
 };
 const update=()=>{
   scheduled=false;
   const y=Math.max(0,scrollY);
   const delta=y-lastY;
   globalNav.classList.toggle('is-scrolled',y>56);
   if(!homePill || engaged() || y<160)apply(false);
   else if(delta>=5)apply(true);
   else if(delta<=-5)apply(false);
   if(Math.abs(delta)>=5||y<160)lastY=y;
 };
 window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}},{passive:true});
 globalNav.addEventListener('focusin',()=>apply(false));
 window.addEventListener('resize',()=>{if(retreated&&engaged())apply(false);});
 update();
}
const lib=document.querySelector('[data-insight-library]');
if(lib){
 const buttons=[...lib.querySelectorAll('[data-insight-filter]')],articles=[...lib.querySelectorAll('[data-article-category]')],count=lib.querySelector('[data-insight-count]');
 buttons.forEach(button=>button.addEventListener('click',()=>{
   const chosen=button.dataset.insightFilter;
   let n=0;
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   articles.forEach(article=>{article.hidden=chosen!=='All'&&article.dataset.articleCategory!==chosen;if(!article.hidden)n++;});
   count.textContent=n+(n===1?' article':' articles');
 }));
}
