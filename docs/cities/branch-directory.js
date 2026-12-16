(()=>{'use strict';
 const root=document.querySelector('#city-rates'),title=document.querySelector('#city-title');
 if(!root||!title)return;
 const panel=document.createElement('section');panel.className='regional-local-section';root.after(panel);
 const urls=['https://raw.githubusercontent.com/He-Trogati-Mne/nbu-rate-data/main/data/city-branches.json','https://cdn.jsdelivr.net/gh/He-Trogati-Mne/nbu-rate-data@main/data/city-branches.json'];
 let payload=null,failed=false,last='',expanded=false;
 const el=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
 const norm=x=>String(x||'').toLocaleLowerCase('uk').normalize('NFC').replace(/[’ʼ`']/g,"'").trim();
 function render(){
  const p=window.NbuSettlements?.selectedPlace();if(!p)return;
  const en=window.NbuPage?.lang()==='en',t=(u,e)=>en?e:u,key=JSON.stringify([p,en,payload?.checkedAt,failed,expanded]);if(key===last)return;last=key;
  const rows=(payload?.data||[]).filter(r=>{
   const region=norm(r.region),chosen=norm(p.regionUk);
   return norm(r.settlement)===norm(p.name)&&((p.region==='kyiv'&&norm(p.name)==='київ'&&(region.includes('київ')||region.includes('києв'))) || (p.region==='sevastopol'&&region.includes('севастопол')) ||(p.region==='simferopol'&&region.includes('крим'))|| (region&&chosen.includes(region)));
  }).flatMap(r=>Array.isArray(r.branches)?r.branches:[]);
  panel.replaceChildren();const h=el('div',null,'regional-local-head');h.append(el('h3',t('Адреси відділень банків · НБУ','Bank branch addresses · NBU')),el('span',payload?String(rows.length):'…','regional-local-count'));panel.append(h);
  panel.append(el('p',t('Офіційний довідник НБУ: адреси, а не підтвердження роботи каси чи наявності валюти. Звірте адресу на карті.','Official NBU directory: addresses, not proof that a branch or currency service is open. Verify the location on the map.'),'muted'));
  if(window.NbuMaps)panel.append(window.NbuMaps.link('bank'));
  if(!rows.length){panel.append(el('p',failed?t('Довідник недоступний.','Directory unavailable.'):payload?t('Адреси для цього населеного пункту не знайдено.','No addresses found for this settlement.'):t('Завантаження…','Loading…'),'regional-local-empty'));return}
  const list=el('ul');list.style.cssText='list-style:none;padding:0;margin:0';
  for(const row of rows.slice(0,expanded?rows.length:10)){const item=el('li');item.style.cssText='padding:10px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere';item.append(el('strong',row.bank),el('p',row.address,'muted'));if(window.NbuMaps)item.append(window.NbuMaps.link('bank',row.address));list.append(item)}panel.append(list);
  if(rows.length>10){const b=el('button',expanded?t('Згорнути','Show less'):t('Показати всі','Show all'),'secondary');b.type='button';b.addEventListener('click',()=>{expanded=!expanded;render()});panel.append(b)}
 }
 async function load(){
  for(const url of urls){try{const r=await fetch(url+'?v='+Math.floor(Date.now()/1800000),{signal:AbortSignal.timeout(12000),cache:'no-store'});if(!r.ok)continue;const j=await r.json();if(!Array.isArray(j.data)||!Number.isFinite(Date.parse(j.checkedAt)))continue;payload=j;failed=false;render();return}catch{}}
  failed=true;render()
 }
 window.addEventListener('nbu-settlement-change',()=>{expanded=false;render()});window.addEventListener('nbu-language-change',render);new MutationObserver(render).observe(title,{childList:true,subtree:true});render();load();
})();
