(()=>{'use strict';
 const root=document.documentElement;
 function normalize(){
  for(const meta of document.querySelectorAll('.nbu-shared-footer .fx-footer-meta')){
   const links=[...meta.querySelectorAll('a[href="/uptime/"],a[href="../uptime/"]')];
   let link=links.shift();
   for(const duplicate of links)duplicate.remove();
   if(!link){link=document.createElement('a');link.href='/uptime/';}
   link.classList.add('privacy-footer-link','nbu-status-link');
   if(!link.querySelector('.status-link-icon')){
    link.innerHTML='<svg aria-hidden="true" class="privacy-icon status-link-icon" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" viewBox="0 0 24 24"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg><span data-market-uk="Статус сервісу" data-market-en="Service status">Статус сервісу</span>';
   }
   const about=meta.querySelector('a[href="/about/"],a[href="../about/"]');
   if(about)about.after(link);else meta.append(link);
  }
 }
 function translate(){
  const en=root.lang.toLowerCase().startsWith('en');
  document.querySelectorAll('.nbu-shared-footer [data-market-uk][data-market-en]').forEach(n=>n.textContent=en?n.dataset.marketEn:n.dataset.marketUk);
 }
 function start(){normalize();translate();new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['lang']});addEventListener('nbu-language-change',translate);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
