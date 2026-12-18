(() => {
 'use strict';
 const directoryURL=new URL('./company-profiles.js?v=d7ca9e4c36b0',document.currentScript.src);
 let directory;
 function profiles(){
   if(window.NbuCompany)return Promise.resolve(window.NbuCompany);
   if(!directory)directory=new Promise(resolve=>{
     const script=document.createElement('script');
     script.src=directoryURL;
     script.onload=()=>resolve(window.NbuCompany);
     script.onerror=()=>{script.remove();directory=null;resolve(null)};
     document.head.append(script);
   });
   return directory;
 }
 async function showCompany(...args){
   const company=await profiles();
   if(company)company.open(...args);
   else window.location.assign('/stocks/');
 }
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
 const options = [
    {symbol:'KYIV',name:'Київстар / Kyivstar Group',group:'ua',exchange:'NASDAQ'},
    {symbol:'MHPC.L',name:'МХП / MHP SE',group:'ua',exchange:'LSE'},
    {symbol:'FXPO.L',name:'Ferrexpo',group:'ua',exchange:'LSE'},
    {symbol:'AST.WA',name:'Астарта / Astarta',group:'ua',exchange:'WSE'},
    {symbol:'AAPL',name:'Apple',group:'world',exchange:'NASDAQ'},
    {symbol:'MSFT',name:'Microsoft',group:'world',exchange:'NASDAQ'},
    {symbol:'NVDA',name:'NVIDIA',group:'world',exchange:'NASDAQ'},
    {symbol:'GOOGL',name:'Alphabet',group:'world',exchange:'NASDAQ'},
    {symbol:'TSLA',name:'Tesla',group:'world',exchange:'NASDAQ'},
    {symbol:'AMZN',name:'Amazon',group:'world',exchange:'NASDAQ'}
 ];
 const ukraineStocks=new Set(['KYIV','MHPC.L','FXPO.L','AST.WA','KER.WA','IMC.WA','KSG.WA']);
 const failedBrandUrls=new Set();
 let localStockLogos={};
 const brokerSearch='https://www.interactivebrokers.com/';
 const t=(uk,en)=>document.documentElement.lang==='en'?en:uk;
 const locale=()=>t('uk-UA','en-US');
 const text=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
 const num=v=>v!==null&&v!==''&&v!==undefined&&Number.isFinite(Number(v))?Number(v):null;
 const fmt=(v,cc)=>v===null?'—':new Intl.NumberFormat(locale(),{minimumFractionDigits:2,maximumFractionDigits:4}).format(v)+(cc?' '+cc:'');
 const pct=v=>v===null?'—':(v>0?'+':'')+new Intl.NumberFormat(locale(),{minimumFractionDigits:2,maximumFractionDigits:2}).format(v)+'%';
 const date=(v,short=false)=>{const d=new Date(v);return Number.isFinite(+d)?d.toLocaleDateString(locale(),{day:'2-digit',month:'short',...(short?{}:{year:'numeric'}),timeZone:'UTC'}):'—';};
 const timestamp=v=>{const x=Date.parse(v||'');return Number.isFinite(x)?x:0;};
 const clock=v=>{const d=new Date(v);return Number.isFinite(+d)?d.toLocaleString(locale(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Kyiv'}):'—';};
 const cash=q=>typeof q?.currency==='string'?q.currency:'';
 const history=q=>Object.entries(q?.history||{}).map(([d,v])=>[d,num(v)]).filter(([d,v])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&timestamp(d)>0&&v!==null&&v>0).sort((a,b)=>a[0].localeCompare(b[0]));
 const delta=q=>{const a=history(q);return a.length>=2?(a[a.length-1][1]/a[a.length-2][1]-1)*100:null;};
 const stale=q=>!timestamp(q?.asOf)||Date.now()-timestamp(q.asOf)>5*86400000||timestamp(q.asOf)>Date.now()+86400000;
 const color=(el,v)=>{el.classList.toggle('up',v!==null&&v>0);el.classList.toggle('down',v!==null&&v<0);el.classList.add('market-change');};
 let region='ua', symbol='KYIV', period='365', quotes={}, checked=0, sourceChecked=0, online=false, busy=false, attempted=false, chartPoints=[];
 const cacheKey='nbu_stocks_quotes_v1';
 try{const c=JSON.parse(safeLS.getItem(cacheKey)||'null');if(c&&typeof c.data==='object'&&c.data){quotes=c.data;sourceChecked=Number(c.sourceChecked)||0;}}catch(_){}
 function discover(data){for(const [ticker,q] of Object.entries(data||{})){if(!/^[A-Z0-9][A-Z0-9.=-]{0,23}$/.test(ticker)||options.some(o=>o.symbol===ticker)||!q||typeof q!=='object'||!(num(q.price)>0)||!cash(q)||!timestamp(q.asOf))continue;const name=[q.name,q.companyName,q.shortName,q.longName].find(v=>typeof v==='string'&&v.trim())||ticker;const exchange=[q.exchange,q.exchangeName,q.fullExchangeName].find(v=>typeof v==='string'&&v.trim())||'—';const ua=ukraineStocks.has(ticker)||q.group==='ua'||['UA','UKRAINE','УКРАЇНА'].includes(String(q.country||'').toUpperCase());options.push({symbol:ticker,name:name.trim().slice(0,100),exchange:exchange.trim().slice(0,40),group:ua?'ua':'world'});}}
 discover(quotes);
 function merge(data){discover(data);for(const o of options){const q=data?.[o.symbol];if(!q||typeof q!=='object'||!(num(q.price)>0)||!cash(q)||!timestamp(q.asOf))continue;const old=quotes[o.symbol];if(!old||timestamp(q.asOf)>=timestamp(old.asOf)){quotes[o.symbol]={...q,history:{...(old&&cash(old)===cash(q)?old.history:{}),...(q.history||{})}};}else if(cash(old)===cash(q)){quotes[o.symbol]={...old,history:{...(q.history||{}),...(old.history||{})}};}}}
 function make(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x;}
 function brand(o){
  const el=make('span','market-stock-symbol');
  const fallback=make('span','market-brand-fallback',o.symbol.split('.')[0].slice(0,4));
  el.append(fallback);
  el.setAttribute('aria-hidden','true');el.dataset.brand=o.symbol;
  const local=Object.hasOwn(localStockLogos,o.symbol)?localStockLogos[o.symbol]:null;
  const sources=window.NbuLogos.candidates('stock',o.symbol,local);let i=0;
  function next(){while(i<sources.length&&failedBrandUrls.has(sources[i]))i++;if(i>=sources.length)return;const src=sources[i++],im=make('img','market-brand-img');im.alt='';im.width=40;im.height=40;im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';
   if((o.symbol==='NVDA'||o.symbol==='TSLA')&&(src.includes('simple-icons')||src.includes('simpleicons-team')))im.classList.add('brand-monochrome');
   if(o.symbol==='FXPO.L'&&src.endsWith('Ferrexpo.svg'))im.classList.add('brand-wide');
   if(o.symbol==='MSFT'||o.symbol==='GOOGL'||o.symbol==='TSM'||o.symbol==='JPM')im.classList.add('brand-refined');
   im.addEventListener('load',()=>{if(im.naturalWidth>0&&(!src.includes('google.com/s2/favicons')||im.naturalWidth>=32)){fallback.remove();im.classList.add('is-loaded');}else{failedBrandUrls.add(src);window.NbuLogos.fail(src);im.remove();next();}},{once:true});
   im.addEventListener('error',()=>{failedBrandUrls.add(src);window.NbuLogos.fail(src);im.remove();next();},{once:true});el.append(im);im.src=src;
  }next();return el;
 }
 function externalIcon(){const svg=sv('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});svg.append(sv('path',{d:'M13 5h6v6m0-6-9 9M19 13v6H5V5h6'}));return svg;}
 function buyLink(o){const a=make('a','market-stock-link');a.href=brokerSearch;a.target='_blank';a.rel='noopener noreferrer';const ticker=o.symbol.split('.')[0];a.title=t('Перейти до Interactive Brokers — '+ticker,'Visit Interactive Brokers — '+ticker);a.setAttribute('aria-label',a.title);a.append(make('span','',t('Купити у брокера','Buy at broker')),externalIcon());return a;}
 function press(sel,key,value){$$(sel).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)));}
 function status(){const el=$('#market-status');if(!el)return;const available=options.filter(o=>quotes[o.symbol]).length;el.dataset.state=attempted&&!online&&!busy?'error':'ok';el.textContent=busy?t('Перевіряємо котирування…','Checking quotes…'):online?t(`Дані: ${available}/${options.length} · Перевірка джерела: ${sourceChecked?clock(sourceChecked):'—'}${sourceChecked&&Date.now()-sourceChecked>7200000?' · давно не перевірялись':''}`,`Quotes: ${available}/${options.length} · Source checked: ${sourceChecked?clock(sourceChecked):'—'}${sourceChecked&&Date.now()-sourceChecked>7200000?' · check overdue':''}`):attempted?t(available?'Не синхронізовано · збережені котирування':'Котирування недоступні',available?'Not synchronized · saved quotes':'Quotes unavailable'):t('Завантаження котирувань…','Loading quotes…');}
 function cards(){const grid=$('#market-grid');grid.replaceChildren();for(const o of options.filter(o=>o.group===region)){const q=quotes[o.symbol],price=num(q?.price),ch=delta(q);const b=make('button','market-stock');b.type='button';b.setAttribute('aria-pressed',String(symbol===o.symbol));const top=make('span','market-stock-top');top.append(brand(o));const meta=make('span');meta.style.minWidth='0';meta.append(make('span','market-stock-ticker',o.symbol),make('span','market-stock-exchange',o.exchange));top.append(meta);b.append(top,make('span','market-stock-company',o.name),make('span','market-stock-price',fmt(price,cash(q))));const sub=make('span','market-stock-meta');const c=make('span','market-change',pct(ch));color(c,ch);sub.append(c,make('span','',q?(stale(q)?t('Застарілі · ','Stale · '):'')+clock(q.asOf):t('Немає даних','No data')));b.append(sub);b.addEventListener('click',()=>{symbol=o.symbol;grid.querySelectorAll('.market-stock').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));plot();$('#market-chart-wrap')?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});const shell=make('div','market-stock-shell');const info=make('button','company-info-button',t('Про компанію','About company'));info.type='button';info.addEventListener('click',()=>showCompany(o.symbol,o.name,top.querySelector('img.is-loaded')?.src,fmt(price,cash(q))));shell.append(b,info,buyLink(o));grid.append(shell);}}
 const ns='http://www.w3.org/2000/svg';
 function sv(tag,attrs={},txt){const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(txt!==undefined)el.textContent=txt;return el;}
 function plot(){const o=options.find(x=>x.symbol===symbol),q=quotes[symbol],cc=cash(q),a=history(q),last=a[a.length-1],cut=period==='all'?-Infinity:(last?timestamp(last[0]):0)-(Number(period)-1)*86400000;const series=a.filter(([d])=>timestamp(d)>=cut),first=series[0],end=series[series.length-1],p=num(q?.price),d=delta(q),pd=first&&end&&series.length>1?(end[1]/first[1]-1)*100:null;
 const logo=$('#market-chart-brand');if(o&&logo.dataset.symbol!==symbol){logo.replaceChildren(brand(o));logo.dataset.symbol=symbol;}if(o){const ticker=o.symbol.split('.')[0];text('market-broker-symbol',t('Шукайте '+ticker+' · '+o.exchange+(ticker==='MHPC'?' · GDR':'')+'. Перехід на сайт брокера, без автоматичної купівлі.','Search '+ticker+' · '+o.exchange+(ticker==='MHPC'?' · GDR':'')+'. External broker site; no automatic purchase.'));}
 text('market-chart-name',symbol+' · '+(o?.name||''));const info=$('#market-company-info');info.textContent=t('Про компанію','About company');info.onclick=()=>showCompany(symbol,o?.name,$('#market-chart-brand img.is-loaded')?.src,fmt(p,cc));text('market-chart-caption',q?t('Останнє котирування · ','Last quote · ')+clock(q.asOf)+(stale(q)?t(' · застарілі дані',' · stale'):''):t('Котирування недоступне','Quote unavailable'));text('market-chart-price',fmt(p,cc));text('market-chart-delta',pct(d));color($('#market-chart-delta'),d);const svg=$('#market-chart'),empty=$('#market-empty');svg.replaceChildren();$('#market-chart-tip').hidden=true;chartPoints=[];
 const vals=series.map(x=>x[1]);text('market-min',fmt(vals.length?Math.min(...vals):null,cc));text('market-max',fmt(vals.length?Math.max(...vals):null,cc));text('market-period-delta',pct(pd));color($('#market-period-delta'),pd);text('market-history-note',series.length?t(`${date(first[0])} — ${date(end[0])} · ${series.length} торгових днів`,`${date(first[0])} — ${date(end[0])} · ${series.length} trading days`):'');
 empty.hidden=series.length>=2;empty.textContent=t('Недостатньо історії за цей період','Not enough history for this period');if(series.length<2)return;
 const w=Math.max(240,Math.round(svg.clientWidth||700)),h=Math.max(180,Math.round(svg.clientHeight||300)),left=8,right=w-57,top=16,bottom=h-29;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);let lo=Math.min(...vals),hi=Math.max(...vals);const pad=Math.max((hi-lo)*.10,hi*.005,.0001);lo-=pad;hi+=pad;const from=timestamp(first[0]),to=timestamp(end[0]);const x=d=>left+(timestamp(d)-from)/(to-from||1)*(right-left),y=v=>top+(hi-v)/(hi-lo)*(bottom-top);const lineColor=pd===null?'var(--accent)':pd>=0?'var(--positive)':'var(--negative)';const defs=sv('defs');const grad=sv('linearGradient',{id:'market-fill',x1:'0',x2:'0',y1:'0',y2:'1'});grad.append(sv('stop',{offset:'0%','stop-color':lineColor,'stop-opacity':.18}),sv('stop',{offset:'100%','stop-color':lineColor,'stop-opacity':0}));defs.append(grad);svg.append(defs);
 for(let i=0;i<=4;i++){const yy=top+(bottom-top)*i/4,v=hi-(hi-lo)*i/4;svg.append(sv('line',{x1:left,y1:yy,x2:right,y2:yy,stroke:'var(--border)','stroke-dasharray':'3 4'}),sv('text',{x:right+5,y:yy+4,fill:'var(--text-muted)','font-size':10},new Intl.NumberFormat(locale(),{maximumFractionDigits:2,notation:Math.abs(v)>=10000?'compact':'standard'}).format(v)));}
 const points=series.map(([d,v])=>({d,v,x:x(d),y:y(v)}));chartPoints=points;const path=points.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ');svg.append(sv('path',{d:path+` L${points[points.length-1].x} ${bottom} L${points[0].x} ${bottom} Z`,fill:'url(#market-fill)'}),sv('path',{d:path,fill:'none',stroke:lineColor,'stroke-width':2.1,'stroke-linejoin':'round','stroke-linecap':'round','vector-effect':'non-scaling-stroke'}));
 const ticks=w<420?3:5;for(let i=0;i<ticks;i++){const v=from+(to-from)*i/(ticks-1),xx=left+(right-left)*i/(ticks-1);svg.append(sv('text',{x:xx,y:h-7,fill:'var(--text-muted)','font-size':10,'text-anchor':i===0?'start':i===ticks-1?'end':'middle'},new Date(v).toLocaleDateString(locale(),{month:'short',day:'numeric',...(to-from>365*86400000?{year:'2-digit'}:{}),timeZone:'UTC'})));}
 svg.append(sv('g',{id:'market-crosshair',visibility:'hidden'}));}
 $('#market-chart').addEventListener('pointermove',e=>{if(!chartPoints.length)return;const svg=$('#market-chart'),r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*svg.viewBox.baseVal.width/r.width;const p=chartPoints.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);const g=$('#market-crosshair');if(!g)return;g.replaceChildren(sv('line',{x1:p.x,y1:16,x2:p.x,y2:svg.viewBox.baseVal.height-29,stroke:'var(--text-muted)','stroke-dasharray':'3 4'}),sv('circle',{cx:p.x,cy:p.y,r:4,fill:'var(--accent)',stroke:'var(--bg-elev)','stroke-width':2}));g.setAttribute('visibility','visible');const tip=$('#market-chart-tip');tip.textContent=date(p.d)+' · '+fmt(p.v,cash(quotes[symbol]));tip.hidden=false;});
 $('#market-chart').addEventListener('pointerleave',()=>{const g=$('#market-crosshair');if(g)g.setAttribute('visibility','hidden');$('#market-chart-tip').hidden=true;});
 function render(){if(!window.NbuHomeLite?.near('nbu-stocks'))return;status();cards();plot();}
 fetch('./stock-logos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(m=>{if(!m||typeof m!=='object'||Array.isArray(m))return;for(const [k,v] of Object.entries(m)){if(/^[A-Z0-9][A-Z0-9.=-]{0,23}$/.test(k)&&typeof v==='string'&&/^stock-logos\/[a-zA-Z0-9._-]+\.(svg|png|webp|ico|jpg)$/i.test(v))localStockLogos[k]='./'+v;}if(Object.keys(localStockLogos).length){delete $('#market-chart-brand').dataset.symbol;render();}}).catch(()=>{});
 async function get(url){const c=new AbortController(),tm=setTimeout(()=>c.abort(),10000);try{const r=await fetch(url+'?v='+Math.floor(Date.now()/300000),{cache:'no-store',signal:c.signal});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(!j?.data||typeof j.data!=='object'||Array.isArray(j.data))throw Error('Invalid feed');return j;}finally{clearTimeout(tm);}}
 async function load(){if(busy || !window.NbuHomeLite?.near('nbu-stocks'))return;attempted=true;if(navigator.onLine===false){online=false;status();return;}busy=true;$('#market-reload').disabled=true;status();try{const urls=['https://raw.githubusercontent.com/He-Trogati-Mne/nbu-rate-data/main/data/stocks.json','https://cdn.jsdelivr.net/gh/He-Trogati-Mne/nbu-rate-data@main/data/stocks.json'];const res=await Promise.allSettled(urls.map(get));const valid=res.filter(x=>x.status==='fulfilled').map(x=>x.value).sort((a,b)=>timestamp(a.updatedAt)-timestamp(b.updatedAt));online=valid.length>0;if(online){for(const j of valid)merge(j.data);sourceChecked=Math.max(sourceChecked,...valid.map(j=>timestamp(j.checkedAt)||timestamp(j.updatedAt)));checked=Date.now();try{safeLS.setItem(cacheKey,JSON.stringify({data:quotes,sourceChecked}));}catch(_){}}}finally{busy=false;$('#market-reload').disabled=false;render();}}
 $$('.market-segments button').forEach(b=>b.addEventListener('click',()=>{region=b.dataset.marketRegion;symbol=options.find(o=>o.group===region).symbol;press('[data-market-region]','marketRegion',region);render();}));
 $$('.market-periods button').forEach(b=>b.addEventListener('click',()=>{period=b.dataset.marketPeriod;press('[data-market-period]','marketPeriod',period);plot();}));$('#market-reload').addEventListener('click',load);
 const tabs=$$('[data-market-nav]');
 let selected=null, clickedTab=null, pending=false;
 function navSelect(b){if(!b||selected===b)return;selected=b;tabs.forEach(x=>{x.classList.toggle('is-current',x===b);if(x===b)x.setAttribute('aria-current','location');else x.removeAttribute('aria-current');});}
 function visibleTarget(tab){const el=document.getElementById(tab.dataset.marketNav);if(!el)return null;const fold=el.closest('.home-fold');if(fold&&!fold.open)return null;const r=el.getBoundingClientRect();return r.width>0&&r.height>0?el:null;}
 function updateNav(){
   if(clickedTab&&visibleTarget(clickedTab)){navSelect(clickedTab);return;}
   clickedTab=null;
   const nav=$('.market-nav'),offset=Math.max(0,nav?.getBoundingClientRect().bottom||0)+16;
   const visible=tabs.map(tab=>({tab,el:visibleTarget(tab)})).filter(x=>x.el).map(x=>({...x,r:x.el.getBoundingClientRect()})).sort((a,b)=>a.r.top-b.r.top);
   if(!visible.length)return;
   let best=visible[0];for(const x of visible){if(x.r.top>offset)break;if(x.r.top>best.r.top+2||x.tab===selected)best=x;}
   navSelect(best.tab);
 }
 function queueNav(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;updateNav();});}}
 tabs.forEach(b=>b.addEventListener('click',()=>{
   clickedTab=b;navSelect(b);
   requestAnimationFrame(()=>{if(clickedTab!==b)return;const el=visibleTarget(b);if(el)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
 }));
 function releaseNav(){clickedTab=null;}
 window.addEventListener('wheel',releaseNav,{passive:true});window.addEventListener('touchmove',releaseNav,{passive:true});
 window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key)&&!e.target.closest('input,textarea,select,button,[contenteditable]'))releaseNav();});
 window.addEventListener('pointerdown',e=>{if(e.clientX>=document.documentElement.clientWidth)releaseNav();},{passive:true});
 window.addEventListener('scroll',queueNav,{passive:true});window.addEventListener('resize',()=>{releaseNav();queueNav();});
 $$('.home-fold').forEach(d=>d.addEventListener('toggle',queueNav));navSelect(tabs.find(b=>b.classList.contains('is-current'))||tabs[0]);
 const fee=$('#fx-fee');function updateFee(){fee.style.setProperty('--fee-progress',(Number(fee.value)/Number(fee.max)*100)+'%');}fee?.addEventListener('input',updateFee);updateFee();window.addEventListener('load',updateFee);setTimeout(updateFee,300);
 function translate(){
   $$('[data-market-uk]').forEach(el=>{
     const text=t(el.dataset.marketUk,el.dataset.marketEn);
     if(el.textContent!==text)el.textContent=text;
   });
   if(attempted)render();
 }new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-theme']});
 let plotFrame=0;function schedulePlot(){if(!attempted||!window.NbuHomeLite?.near('nbu-stocks'))return;if(!plotFrame)plotFrame=requestAnimationFrame(()=>{plotFrame=0;plot();});}if('ResizeObserver' in window)new ResizeObserver(schedulePlot).observe($('#market-chart-wrap'));else window.addEventListener('resize',schedulePlot);
 window.addEventListener('online',load);window.addEventListener('offline',()=>{online=false;status();});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!checked||Date.now()-checked>=300000))load();});setInterval(()=>{if(!document.hidden)load();},300000);
 translate();window.NbuHomeLite?.watch('nbu-stocks',()=>{profiles();render();if(!checked||Date.now()-checked>=300000)load();});
})();
