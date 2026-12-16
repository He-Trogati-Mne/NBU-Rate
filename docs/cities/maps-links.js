(()=>{'use strict';
 const queries={bank:'відділення банків',exchange:'пункти обміну валют',address:'обмін валют'};
 function link(kind,address){
   const place=window.NbuSettlements?.selectedPlace(),city=document.querySelector('#city-title')?.textContent?.trim();
   const parts=[address||queries[kind],place?.name||city,place?.community,place?.district,place?.regionUk,'Україна'].filter(Boolean);
   const url=new URL('https://www.google.com/maps/search/');url.searchParams.set('api','1');url.searchParams.set('query',[...new Set(parts)].join(', '));
   const a=document.createElement('a');a.className='nbu-map-link';a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';
   a.textContent=(window.NbuPage?.lang()==='en'?(address?'View address on Maps':'Find on Google Maps'):(address?'Адреса на Google Maps':'Знайти на Google Maps'));
   return a;
 }
 window.NbuMaps={link};
})();
