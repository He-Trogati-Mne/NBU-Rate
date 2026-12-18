(()=>{'use strict';
const mq=matchMedia('(min-width: 1100px)'), folds=[...document.querySelectorAll('.home-fold')], buttons=[...document.querySelectorAll('[data-home-section]')];
const el=id=>document.getElementById(id), desktop=()=>mq.matches;
const opened=id=>{const n=el(id);return !!n&&(!n.closest('.home-fold')||n.closest('.home-fold').open);};
const observed=new Map();
const near=id=>{const n=el(id);if(!n||!opened(id)||document.hidden)return false;if(observed.has(id))return observed.get(id);const r=n.getBoundingClientRect();return r.width>0&&r.bottom>=-200&&r.top<=innerHeight+250;};
function sync(){buttons.forEach(b=>b.setAttribute('aria-expanded',String(!!el(b.getAttribute('aria-controls'))?.open)));}
function openFold(d,toggle=false){if(!d)return;if(desktop()){const next=!(toggle&&d.open);folds.forEach(x=>{x.open=x===d&&next;});}else d.open=true;sync();}
function layout(){folds.forEach(d=>{d.open=!desktop();});sync();}
layout();mq.addEventListener('change',layout);folds.forEach(d=>d.addEventListener('toggle',sync));
buttons.forEach(b=>b.addEventListener('click',()=>openFold(el(b.getAttribute('aria-controls')),true)));
document.addEventListener('click',e=>{const btn=e.target.closest('[data-market-nav]');if(!btn)return;const d=el(btn.dataset.marketNav)?.closest('.home-fold');if(d)openFold(d);},true);
function watch(id,fn){const n=el(id);if(!n)return;let was=false;const check=()=>{const now=near(id);if(now&&!was)fn();was=now;};if('IntersectionObserver'in window){observed.set(id,false);new IntersectionObserver(entries=>{for(const entry of entries){observed.set(id,entry.isIntersecting);const now=entry.isIntersecting&&opened(id)&&!document.hidden;if(now&&!was)fn();was=now;}},{rootMargin:'250px 0px 200px'}).observe(n);}else {window.addEventListener('scroll',check,{passive:true});requestAnimationFrame(check);}n.closest('.home-fold')?.addEventListener('toggle',()=>requestAnimationFrame(check));document.addEventListener('visibilitychange',check);}
window.NbuHomeLite={desktop,opened,near,watch};
const redirect=()=>{if(location.hash==='#privacy')location.replace('/privacy/');else if(location.hash==='#about-site')location.replace('/about/');};redirect();addEventListener('hashchange',redirect);
})();
