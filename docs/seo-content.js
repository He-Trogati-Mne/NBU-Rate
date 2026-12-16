(()=>{'use strict';
 const root=document.documentElement;
 function translate(){
  const en=root.lang.toLowerCase().startsWith('en');
  document.querySelectorAll('[data-seo-uk][data-seo-en]').forEach(el=>{
   const text=en?el.dataset.seoEn:el.dataset.seoUk;
   if(el.tagName==='META'){if(el.content!==text)el.content=text;}
   else if(el.textContent!==text)el.textContent=text;
  });
 }
 translate();
 new MutationObserver(translate).observe(root,{attributes:true,attributeFilter:['lang']});
 addEventListener('nbu-language-change',translate);
})();
