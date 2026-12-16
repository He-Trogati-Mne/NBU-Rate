(()=>{'use strict';
 const $=id=>document.getElementById(id),get=k=>{try{return localStorage.getItem(k)}catch{return null}};
 let en=(window.NbuPage?.lang?.()||get('nbu_site_lang_v1'))==='en',report=null,monitor=null,busy=false,feedError=false,monitorError=false;
 const t=(u,e)=>en?e:u, date=x=>Number.isFinite(Date.parse(x))?new Date(x).toLocaleString(en?'en-GB':'uk-UA',{timeZone:'Europe/Kyiv',dateStyle:'short',timeStyle:'short'}):'—';
 const label=s=>({updated:t('Оновлено','Refreshed'),not_updated:t('Не оновлено','Not refreshed'),unknown:t('Невідомо','Unknown')})[s]||'—';
 const txt=(id,value)=>{$(id).textContent=value};
 function appearance(){
  en=(window.NbuPage?.lang?.()||get('nbu_site_lang_v1'))==='en';
  document.title=t('Статус сервісу NBU Rate — доступність та оновлення курсів','NBU Rate service status — uptime and data updates');
  document.querySelectorAll('[data-uk][data-en]').forEach(e=>e.textContent=en?e.dataset.en:e.dataset.uk);
  $('bank-search').placeholder=t('Пошук банку','Search banks');$('currency-search').placeholder=t('Пошук валюти','Search currencies');
  for(const select of [$('bank-filter'),$('currency-filter')])for(const o of select.options)o.textContent=o.value==='all'?t('Усі','All'):label(o.value);
 }
 function row(root,title,subtitle,state,detail,img){
  const r=document.createElement('div');r.className='status-item';const left=document.createElement('div'),text=document.createElement('div'),name=document.createElement('strong'),sub=document.createElement('small');name.textContent=title;sub.textContent=subtitle;text.append(name,sub);
  if(img){const i=document.createElement('img');i.src=img;i.alt='';i.loading='lazy';i.onerror=()=>i.remove();left.append(i)}left.append(text);const right=document.createElement('div'),badge=document.createElement('div'),meta=document.createElement('small');badge.className='status-label '+state;badge.textContent=label(state);meta.style.textAlign='right';meta.textContent=detail||'';right.append(badge,meta);r.append(left,right);root.append(r);
 }
 const fmtRate=v=>typeof v==='number'&&v>0?v.toLocaleString(en?'en-GB':'uk-UA',{maximumFractionDigits:12})+' ₴':'—';
 const age=()=>Date.now()-Date.parse(report?.checkedAt);
 const freshness=()=>report&&age()>=-60000&&age()<=90*60000;
 function renderBanks(){
  const root=$('bank-list');root.replaceChildren();if(!report){root.textContent=t('Звіт ще недоступний.','Report not available yet.');return}
  const q=$('bank-search').value.trim().toLowerCase(),filter=$('bank-filter').value;
  for(const b of report.banks.items.slice().sort((a,b)=>(a.status==='updated')-(b.status==='updated')||a.id.localeCompare(b.id))){
   const n=window.NbuBankNames?.[b.id]||b.id;if(filter!=='all'&&b.status!==filter||q&&!String(n+' '+b.id).toLowerCase().includes(q))continue;
   row(root,n,[b.reason,b.via,b.health].filter(Boolean).join(' · ')||b.id,b.status,date(b.updatedAt),'/bank/'+b.id+'.png')
  }
  if(!root.children.length)root.textContent=t('Нічого не знайдено.','No results.');
 }
 function renderCurrencies(){
  const root=$('currency-list');root.replaceChildren();if(!report){root.textContent=t('Звіт ще недоступний.','Report not available yet.');return}
  const q=$('currency-search').value.trim().toLowerCase(),filter=$('currency-filter').value;
  for(const [code,c] of Object.entries(report.currencies||{}).sort(([a],[b])=>a.localeCompare(b))){
   if(!['updated','not_updated','unknown'].includes(c.status))continue;
   const info=window.NbuCurrencyDirectory?.[code],title=info?(code+' · '+(en?info.en:info.uk)):code;
   if(filter!=='all'&&filter!==c.status||q&&!title.toLowerCase().includes(q))continue;
   const value=c.status==='updated'&&c.rate&&c.date===report.nbu.quoteDate?fmtRate(c.rate):'—';
   row(root,title,value,c.status,c.date||'—',info?.flag?'/flags/'+info.flag+'.png':null)
  }
  if(!root.children.length)root.textContent=t('Нічого не знайдено.','No results.');
 }
 function render(){
  appearance();const recent=freshness(),dot=$('overall-dot');dot.className='status-dot';
  if(report){const b=report.banks,n=report.nbu;txt('bank-count',b.updated+' / '+b.total);txt('currency-count',n.updated+' / '+n.total);txt('bank-note',t('Не оновлено: ','Not refreshed: ')+b.notUpdated+' · '+t('Невідомо: ','Unknown: ')+b.unknown);txt('currency-note',t('Не оновлено: ','Not refreshed: ')+n.notUpdated+' · '+t('Невідомо: ','Unknown: ')+n.unknown);$('bank-meter').style.width=(b.updated/Math.max(1,b.total)*100)+'%';$('currency-meter').style.width=(n.updated/Math.max(1,n.total)*100)+'%';txt('last-run',t('Останній звіт: ','Latest report: ')+date(report.checkedAt)+(recent?'':t(' · застарілий',' · stale'))+(feedError?t(' · збережений звіт',' · saved report'):''));txt('nbu-date',t('Дата курсу: ','Rate date: ')+(n.quoteDate||'—')+' · '+t('Синхронізація: ','Synced: ')+date(n.updatedAt));if(report.runId&&/^\d+$/.test(String(report.runId)))$('run-link').href='https://github.com/He-Trogati-Mne/nbu-rate-data/actions/runs/'+report.runId;}
  const freshMonitor=monitor&&!monitorError&&Date.now()-Date.parse(monitor.checkedAt)<3*60000;
  const checks=monitor?.checks||[], latest=checks.at(-1),lastProbe=latest&&Date.now()-latest.ts*1000<12*60000;
  if(freshMonitor){txt('online-count',monitor.online);txt('online-note',t('Активні браузери за 5 хв','Active browsers in 5 min'));txt('uptime',checks.length?(checks.filter(c=>c.ok===1).length/checks.length*100).toFixed(2)+'%':'—');txt('uptime-note',checks.length?checks.length+'/288 '+t('перевірок','checks'):t('Очікуємо на першу перевірку','Waiting for the first check'));txt('probe-note',latest?(t('Перевірено: ','Checked: ')+date(new Date(latest.ts*1000).toISOString())):'—')}
  else{txt('online-count','—');txt('uptime','—');txt('online-note',monitorError?t('Не вдалося отримати дані моніторингу','Monitoring data unavailable'):t('Очікування моніторингу','Awaiting monitor'));txt('uptime-note','—');txt('probe-note','—')}
  if(freshMonitor&&lastProbe&&latest.ok===0){dot.classList.add('fail');txt('overall',t('Остання перевірка сайту неуспішна','Latest website probe failed'))}
  else if(!report||!recent||feedError){dot.classList.add('warn');txt('overall',t('Дані недоступні або застаріли','Data unavailable or stale'))}
  else if(report.banks.notUpdated||report.banks.unknown||report.nbu.notUpdated||report.nbu.unknown){dot.classList.add('warn');txt('overall',t('Часткова синхронізація','Partial synchronization'))}
  else{dot.classList.add('ok');txt('overall',t('Джерела синхронізовано','Sources synchronized'))}
  const chart=$('uptime-chart');chart.replaceChildren();const end=Math.floor(Date.now()/1200000)*1200;for(let i=71;i>=0;i--){const start=end-i*1200, a=freshMonitor?checks.filter(c=>c.ts>=start&&c.ts<start+1200):[],s=document.createElement('span');s.className=!a.length?'':a.every(x=>x.ok===1)?'ok':a.every(x=>x.ok===0)?'fail':'warn';s.title=date(new Date(start*1000).toISOString())+' · '+a.length+' '+t('перевірок','checks');chart.append(s)}
  renderBanks();renderCurrencies();
 }
 async function request(url){const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(url.startsWith('/api/')?16000:10000)});if(!r.ok)throw Error('HTTP '+r.status);return r.json();}
 async function readMonitor(){
  // Wait for this browser's first heartbeat before reading the server count.
  await window.NbuPresence?.pulse?.();
  return request('/api/nbu-status?now='+Date.now());
 }
 async function refresh(){
  if(busy)return;busy=true;$('refresh').disabled=true;
  const bases=['https://raw.githubusercontent.com/He-Trogati-Mne/nbu-rate-data/main/data/','https://cdn.jsdelivr.net/gh/He-Trogati-Mne/nbu-rate-data@main/data/'];
  const tasks=await Promise.allSettled([Promise.allSettled(bases.map(b=>request(b+'service-status.json?v='+Math.floor(Date.now()/60000)))).then(r=>r.filter(x=>x.status==='fulfilled').map(x=>x.value).filter(x=>x.schemaVersion===1&&Array.isArray(x.banks?.items)&&x.currencies&&x.nbu&&Number.isFinite(Date.parse(x.checkedAt))).sort((a,b)=>Date.parse(b.checkedAt)-Date.parse(a.checkedAt))[0]),readMonitor()]);
  const next=tasks[0].status==='fulfilled'?tasks[0].value:null;feedError=!next;if(next&&(!report||Date.parse(next.checkedAt)>=Date.parse(report.checkedAt)))report=next;
  const m=tasks[1].status==='fulfilled'?tasks[1].value:null;monitorError=!(m?.schemaVersion===1&&Number.isInteger(m.online)&&Array.isArray(m.checks));if(!monitorError)monitor=m;
  busy=false;$('refresh').disabled=false;render()
 }
 $('refresh').onclick=refresh;
 $('bank-search').oninput=renderBanks;$('bank-filter').onchange=renderBanks;$('currency-search').oninput=renderCurrencies;$('currency-filter').onchange=renderCurrencies;
 window.addEventListener('nbu-language-change',render);window.addEventListener('online',refresh);render();refresh();setInterval(refresh,60000);
})();
