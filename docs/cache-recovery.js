
(() => {
'use strict';
const root=new URL('./',document.currentScript.src);
const $=id=>document.getElementById(id);
const normal=$('nbu-clear-cache'),deep=$('nbu-clear-deep'),status=$('nbu-cache-status');
const en=()=>document.documentElement.lang.toLowerCase().startsWith('en');
const tr=(uk,eng)=>en()?eng:uk;
const updateLang=()=>document.querySelectorAll('[data-cache-uk]').forEach(el=>{el.textContent=en()?el.dataset.cacheEn:el.dataset.cacheUk;});
new MutationObserver(updateLang).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});updateLang();
// Existing settings listeners run first; fallback activates only if they fail.
const mainModal=$('settings-modal'), modal=mainModal||$('page-modal');
const gear=$('open-settings')||$('page-settings-open'),closeButton=$('close-settings')||$('page-settings-close');
let savedOverflow='';
function open(){if(!modal||modal.classList.contains('visible'))return;savedOverflow=document.body.style.overflow;modal.inert=false;modal.setAttribute('aria-hidden','false');modal.classList.add('visible');gear?.classList.add('open');gear?.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';}
function close(){if(!modal||!modal.classList.contains('visible'))return;modal.classList.remove('visible');modal.inert=true;modal.setAttribute('aria-hidden','true');gear?.classList.remove('open');gear?.setAttribute('aria-expanded','false');document.body.style.overflow=savedOverflow;}
// Use a microtask so the page's normal settings handler is not overridden.
gear?.addEventListener('click',()=>queueMicrotask(open));closeButton?.addEventListener('click',()=>queueMicrotask(close));
modal?.addEventListener('click',e=>{if(e.target===modal)queueMicrotask(close);});document.addEventListener('keydown',e=>{if(e.key==='Escape')queueMicrotask(close);});
if(new URLSearchParams(location.search).get('settings')==='1')open();
if(!normal||!deep||!status)return;
const dataKey=k=>/^(?:nbu_site_commit_date_v1$|nbu_site_cache_|nbu_site_history_|nbu_site_banks_cache_|nbu_stocks_quotes_|nbu-place:)/i.test(k);
const siteKey=k=>/^(?:nbu_site_|nbu_|nbu-place:|nbu-rate-)/i.test(k);
const cacheKey=k=>/^nbu-rate(?:-|$)/i.test(k);
function removeKeys(store,predicate){const keys=Array.from({length:store.length},(_,i)=>store.key(i)).filter(k=>k&&predicate(k));for(const k of keys)store.removeItem(k);return keys.length;}
function show(text,error=false){status.hidden=false;status.textContent=text;status.dataset.error=String(error);}
let busy=false;
async function cleanup(full){
 if(busy)return;
 if(full&&!confirm(tr('Екстра очищення видалить налаштування теми, мови, доступності, сповіщень про курс та інші локальні дані NBU Rate. Продовжити?','Deep cleanup removes theme, language, accessibility, rate alerts and other local NBU Rate data. Continue?')))return;
 busy=true;normal.disabled=deep.disabled=true;
 show(tr('Перевіряємо з’єднання…','Checking connection…'));
 try{
   // Never destroy the offline copy unless a fresh page is reachable.
   const target=new URL('index.html',root);target.searchParams.set('_nbu_recovery',Date.now().toString());
   const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
   try{const response=await fetch(target.href,{cache:'no-store',signal:controller.signal});if(!response.ok||! /text\/html/i.test(response.headers.get('content-type')||''))throw new Error('Network');}finally{clearTimeout(timeout);}
 }catch(_){show(tr('Не вдалося завантажити сайт. Перевірте інтернет і спробуйте ще раз. Кеш не видалено.','Could not reach the site. Check your internet connection and try again. Cache was not deleted.'),true);busy=false;normal.disabled=deep.disabled=false;return;}
 show(tr('Очищення кешу…','Clearing cache…'));
 let errors=0;
 if(full&&navigator.serviceWorker){try{const regs=await navigator.serviceWorker.getRegistrations();const scope=root.href;for(const reg of regs.filter(r=>r.scope===scope)){if(!await reg.unregister())errors++;}}catch(_){errors++;}}
 try{if(window.caches){const keys=await caches.keys();const result=await Promise.allSettled(keys.filter(cacheKey).map(k=>caches.delete(k)));errors+=result.filter(r=>r.status==='rejected').length;}}catch(_){errors++;}
 try{removeKeys(localStorage,full?siteKey:dataKey);}catch(_){errors++;}
 try{removeKeys(sessionStorage,full?siteKey:dataKey);}catch(_){errors++;}
 // No IndexedDB databases are used by the current NBU Rate site.
 if(errors){show(tr('Деякі дані не вдалося видалити. Закрийте інші вкладки NBU Rate та повторіть очищення.','Some data could not be removed. Close other NBU Rate tabs and try again.'),true);busy=false;normal.disabled=deep.disabled=false;return;}
 show(tr('Кеш очищено. Перезавантаження…','Cache cleared. Reloading…'));
 const url=/\/(?:403|404|500|503|offline)\.html$/.test(location.pathname)?new URL(root):new URL(location.href);url.searchParams.delete('settings');url.searchParams.set('_nbu_recovery',Date.now().toString());location.replace(url.href);
}
normal.addEventListener('click',()=>cleanup(false));deep.addEventListener('click',()=>cleanup(true));
const url=new URL(location.href);if(url.searchParams.has('_nbu_recovery')){if(navigator.serviceWorker&&window.isSecureContext){navigator.serviceWorker.register(new URL('sw.js',root).href,{scope:root.href,updateViaCache:'none'}).catch(()=>{});}url.searchParams.delete('_nbu_recovery');history.replaceState(history.state,'',url.href);}
})();
