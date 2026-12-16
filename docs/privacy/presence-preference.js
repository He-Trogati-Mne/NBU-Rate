(()=>{'use strict';
 const input=document.getElementById('presence-participation');if(!input)return;
 const key='nbu_presence_optout';
 function sync(){try{input.checked=localStorage.getItem(key)!=='1'&&navigator.globalPrivacyControl!==true;input.disabled=navigator.globalPrivacyControl===true}catch{input.checked=false;input.disabled=true}}
 input.addEventListener('change',()=>{try{localStorage.setItem(key,input.checked?'0':'1');window.NbuPresence?.setEnabled(input.checked)}catch{}sync()});
 window.addEventListener('storage',e=>{if(e.key===key)sync()});sync();
})();
