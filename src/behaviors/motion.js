'use strict';
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const motionHero=document.querySelector('.campaign');
const motionToggle=motionHero?.querySelector('[data-motion-toggle]');
if(motionHero&&motionToggle){
 const dots=[...motionHero.querySelectorAll('[data-select-slide]')];
 let t,rotation=!motionPreference.matches,heroVisible=true,firing=false;
 function schedule(){
  clearTimeout(t);
  if(!rotation||!heroVisible||document.hidden||motionHero.matches(':hover')||motionHero.contains(document.activeElement))return;
  t=setTimeout(()=>{
   const active=dots.findIndex(dot=>dot.getAttribute('aria-pressed')==='true');
   firing=true;dots[(active+1)%dots.length].click();firing=false;schedule();
  },7500);
 }
 function update(){motionToggle.textContent=rotation?'Pause rotation':'Play slides';motionHero.dataset.rotating=String(rotation);schedule();}
 motionToggle.hidden=false;
 motionToggle.addEventListener('click',()=>{rotation=!rotation;update();});
 dots.forEach(dot=>{
  dot.addEventListener('click',()=>{if(!firing){rotation=false;update();}});
  dot.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){rotation=false;update();}});
 });
 ['mouseenter','mouseleave','focusin'].forEach(e=>motionHero.addEventListener(e,schedule));
 motionHero.addEventListener('focusout',()=>setTimeout(schedule,0));
 document.addEventListener('visibilitychange',schedule);
 motionPreference.addEventListener('change',()=>{rotation=!motionPreference.matches;update();});
 if('IntersectionObserver' in window)new IntersectionObserver(e=>{heroVisible=e[0].isIntersecting;schedule();},{threshold:.15}).observe(motionHero);
 update();
}
const capability=document.querySelector('.motion-bands');
if(capability){
 const triggers=[...capability.querySelectorAll('[data-cap]')];
 let active=0;
 const show=(n)=>{
  active=(n+triggers.length)%triggers.length;
  triggers.forEach((button,i)=>{
   button.setAttribute('aria-expanded',String(i===active));
   button.closest('.cap-band').classList.toggle('is-active',i===active);
   document.getElementById(button.getAttribute('aria-controls')).hidden=i!==active;
  });
 };
 triggers.forEach((trigger,i)=>{
  trigger.addEventListener('click',()=>show(i));
  trigger.addEventListener('keydown',e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    e.preventDefault();show(active+(e.key==='ArrowRight'?1:-1));triggers[active].focus();
  });
 });
 capability.querySelector('[data-cap-prev]').addEventListener('click',()=>show(active-1));
 capability.querySelector('[data-cap-next]').addEventListener('click',()=>show(active+1));
}
const jumps=[...document.querySelectorAll('.jumpbar a[href^="#"]')];
if(jumps.length){
 const anchored=jumps.map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(x=>x[1]);
 let queued=false;
 const spot=()=>{
  let seen=null;
  for(const pair of anchored)if(pair[1].getBoundingClientRect().top<Math.min(245,innerHeight*.34))seen=pair[0];
  jumps.forEach(a=>{if(a===seen)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 };
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;spot();});}},{passive:true});
 addEventListener('resize',spot);
 spot();
}
if('IntersectionObserver' in window&&!motionPreference.matches){
 const reveals=[...document.querySelectorAll('.showcase article, .company .split, .help-grid article, .article-body, .feature-strip .split')];
 const reveal=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('just-revealed');reveal.unobserve(entry.target);}
  });
 },{threshold:.13});
 reveals.forEach(el=>reveal.observe(el));
}
