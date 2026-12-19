(() => {
  const fallback = document.querySelector('style.darkreader--fallback');
  if (fallback && !document.documentElement.hasAttribute('data-darkreader-mode')) {
    fallback.media = 'not all';
  }
})();
(()=>{
'use strict';let config={};try{config=JSON.parse(decodeURIComponent(location.hash.slice(1)))}catch{};window.previewConfig=config;
const listeners=new Set();const areas={sync:{theme:config.theme==='light'?'light':'dark',language:config.lang==='en'?'en':'uk',popupDesign:'flow',showPreciseRate:config.precise!==false,currencies:['USD','EUR','GBP','PLN','CNY']},local:{dailyTools:{from:'UAH',to:'USD',amount:1000,favorites:['USD','EUR','PLN','GBP']}}};
const area=name=>({async get(keys){const obj=areas[name];if(keys==null)return structuredClone(obj);if(typeof keys==='string')keys=[keys];if(Array.isArray(keys))return Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,structuredClone(obj[k])]));return {...keys,...Object.fromEntries(Object.keys(keys).filter(k=>Object.hasOwn(obj,k)).map(k=>[k,structuredClone(obj[k])]))}},async set(values){const changes={};for(const [k,v] of Object.entries(values)){if(JSON.stringify(areas[name][k])===JSON.stringify(v))continue;changes[k]={oldValue:areas[name][k],newValue:structuredClone(v)};areas[name][k]=structuredClone(v)}if(Object.keys(changes).length)queueMicrotask(()=>listeners.forEach(fn=>fn(changes,name)))}});
window.chrome=window.chrome||{};Object.defineProperty(window.chrome,'storage',{configurable:true,value:{sync:area('sync'),local:area('local'),onChanged:{addListener:fn=>listeners.add(fn),removeListener:fn=>listeners.delete(fn)}}});if(!window.chrome.runtime)Object.defineProperty(window.chrome,'runtime',{configurable:true,value:{sendMessage:()=>Promise.resolve()}});document.documentElement.dataset.theme=areas.sync.theme;
})();
