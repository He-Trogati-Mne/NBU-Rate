(() => {
  'use strict';
  const panel = document.getElementById('compare-offers');
  const form = panel.querySelector('form');
  const verdict = form.querySelector('.fx-verdict');
  const threshold = form.querySelector('.fx-threshold');
  const fields = [...form.querySelectorAll('input[inputmode]')];
  const t = (uk,en) => document.documentElement.lang === 'en' ? en : uk;

  function reveal() {
    if (location.hash !== '#compare-offers') return;
    panel.open = true;
    requestAnimationFrame(() => panel.scrollIntoView({block:'start'}));
  }

  // Local metadata only. Do not download multi-megabyte price histories for the picker.
  const catalog = {"nbu":[["USD","Долар США","US Dollar","flags/us.png","доллар доллар сша"],["EUR","Євро","Euro","flags/eu.png","евро"],["GBP","Фунт стерлінгів","British Pound","flags/gb.png",""],["PLN","Польський злотий","Polish Zloty","flags/pl.png",""],["CNY","Китайський юань","Chinese Yuan","flags/cn.png",""],["CHF","Швейцарський франк","Swiss Franc","flags/ch.png",""],["JPY","Японська єна","Japanese Yen","flags/jp.png",""],["CAD","Канадський долар","Canadian Dollar","flags/ca.png",""],["AUD","Австралійський долар","Australian Dollar","flags/au.png",""],["TRY","Турецька ліра","Turkish Lira","flags/tr.png",""],["SEK","Шведська крона","Swedish Krona","flags/se.png",""],["NOK","Норвезька крона","Norwegian Krone","flags/no.png",""],["DKK","Данська крона","Danish Krone","flags/dk.png",""],["CZK","Чеська крона","Czech Koruna","flags/cz.png",""],["HUF","Угорський форинт","Hungarian Forint","flags/hu.png",""],["RON","Румунський лей","Romanian Leu","flags/ro.png",""],["ILS","Ізраїльський шекель","Israeli Shekel","flags/il.png",""],["KRW","Південнокорейська вона","South Korean Won","flags/kr.png",""],["SGD","Сінгапурський долар","Singapore Dollar","flags/sg.png",""],["HKD","Гонконгський долар","Hong Kong Dollar","flags/hk.png",""],["NZD","Новозеландський долар","New Zealand Dollar","flags/nz.png",""],["MXN","Мексиканське песо","Mexican Peso","flags/mx.png",""],["INR","Індійська рупія","Indian Rupee","flags/in.png",""],["TND","Туніський динар","Tunisian dinar","flags/tn.png",""],["EGP","Єгипетський фунт","Egyptian Pound","flags/eg.png",""],["DZD","Алжирський динар","Algerian Dinar","flags/dz.png",""],["AED","Дирхам ОАЕ","UAE Dirham","flags/ae.png",""],["SAR","Саудівський ріял","Saudi Riyal","flags/sa.png",""],["AZN","Азербайджанський манат","Azerbaijani Manat","flags/az.png",""],["GEL","Грузинський ларі","Georgian Lari","flags/ge.png",""],["KZT","Казахстанський теньге","Kazakhstani Tenge","flags/kz.png",""],["MYR","Малайзійський ринггіт","Malaysian Ringgit","flags/my.png",""],["THB","Таїландський бат","Thai baht","flags/th.png",""],["MDL","Молдовський лей","Moldovan Leu","flags/md.png",""],["ZAR","Південноафриканський ренд","South African Rand","flags/za.png",""],["RSD","Сербський динар","Serbian Dinar","flags/rs.png",""],["BDT","Бангладеська така","Bangladeshi taka","flags/bd.png",""],["IDR","Індонезійська рупія","Indonesian rupiah","flags/id.png",""],["LBP","Ліванський фунт","Lebanese pound","flags/lb.png",""],["VND","В’єтнамський донг","Vietnamese dong","flags/vn.png",""],["XDR","СПЗ (спеціальні права запозичення)","SDR (Special Drawing Rights)","",""],["XAU","Золото (тройська унція)","Gold (troy ounce)","","gold золото"],["XAG","Срібло (тройська унція)","Silver (troy ounce)","","silver серебро"],["XPT","Платина (тройська унція)","Platinum (troy ounce)","",""],["XPD","Паладій (тройська унція)","Palladium (troy ounce)","",""]],"crypto":[["BTC","Bitcoin","","crypto-logos/small-BTC.webp","біткоїн біткойн биткоин біткоін"],["ETH","Ethereum","","crypto-logos/small-ETH.webp","ефір эфириум етеріум"],["USDT","Tether","","crypto-logos/small-USDT.webp","тезер"],["BNB","BNB","","crypto-logos/small-BNB.webp",""],["USDC","USDC","","crypto-logos/small-USDC.webp",""],["XRP","XRP","","crypto-logos/original-XRP.svg",""],["SOL","Solana","","crypto-logos/small-SOL.webp","солана"],["TRX","TRON","","crypto-logos/small-TRX.webp",""],["DOGE","Dogecoin","","crypto-logos/original-DOGE.svg",""],["WBTC","Wrapped Bitcoin","","crypto-logos/small-WBTC.webp",""],["LINK","Chainlink","","crypto-logos/small-LINK.webp",""],["ADA","Cardano","","crypto-logos/small-ADA.webp",""],["XLM","Stellar","","crypto-logos/original-XLM.svg",""],["DAI","Dai","","crypto-logos/small-DAI.webp",""],["NEAR","NEAR Protocol","","crypto-logos/small-NEAR.webp",""],["LTC","Litecoin","","crypto-logos/small-LTC.webp",""],["AVAX","Avalanche","","crypto-logos/small-AVAX.webp",""],["UNI","Uniswap","","crypto-logos/small-UNI.webp",""],["SUI","Sui","","crypto-logos/small-SUI.webp",""],["GRAM","Gram (prev. Toncoin)","","crypto-logos/small-GRAM.webp",""],["DOT","Polkadot","","crypto-logos/small-DOT.webp",""],["ARB","Arbitrum","","crypto-logos/small-ARB.webp",""],["APT","Aptos","","crypto-logos/small-APT.webp",""],["OP","Optimism","","crypto-logos/small-OP.webp",""]],"stocks":[["KYIV","Київстар","Kyivstar","stock-logos/KYIV.svg","киевстар"],["MHPC.L","МХП","MHP","stock-logos/small-MHPC.L.webp",""],["FXPO.L","Ferrexpo","","stock-logos/small-FXPO.L.webp",""],["AST.WA","Астарта","Astarta","stock-logos/small-AST.WA.webp",""],["AAPL","Apple","","stock-logos/AAPL.svg","епл эпл"],["MSFT","Microsoft","","stock-logos/MSFT.ico",""],["NVDA","NVIDIA","","stock-logos/NVDA-color.svg","нвідіа"],["GOOGL","Alphabet","","stock-logos/GOOGL.svg","google"],["TSLA","Tesla","","stock-logos/TSLA-color.svg","тесла"],["AMZN","Amazon","","stock-logos/AMZN.svg",""],["KER.WA","Kernel Holding S.A.","","stock-logos/small-KER.WA.webp",""],["IMC.WA","IMC S.A.","","stock-logos/IMC.WA.webp",""],["KSG.WA","KSG Agro S.A.","","stock-logos/small-KSG.WA.webp",""],["AMD","Advanced Micro Devices, Inc.","","stock-logos/builtin-AMD.svg",""],["INTC","Intel Corporation","","stock-logos/INTC.png",""],["AVGO","Broadcom Inc.","","stock-logos/AVGO.png",""],["IBM","International Business Machines Corporation","","stock-logos/IBM.png",""],["ORCL","Oracle Corporation","","stock-logos/ORCL.ico",""],["META","Meta Platforms, Inc.","","stock-logos/META.webp","facebook"],["NFLX","Netflix, Inc.","","stock-logos/NFLX.png",""],["UBER","Uber Technologies, Inc.","","stock-logos/UBER.png",""],["ADBE","Adobe Inc.","","stock-logos/ADBE.ico",""],["CRM","Salesforce, Inc.","","stock-logos/builtin-CRM.svg",""],["PLTR","Palantir Technologies Inc.","","stock-logos/PLTR.ico",""],["ASML","ASML Holding N.V.","","stock-logos/ASML.ico",""],["TSM","Taiwan Semiconductor Manufacturing Company Limited","","stock-logos/small-TSM.webp",""],["QCOM","QUALCOMM Incorporated","","stock-logos/QCOM.png",""],["MU","Micron Technology, Inc.","","stock-logos/MU.png",""],["RACE","Ferrari N.V.","","stock-logos/RACE.png",""],["JPM","JPMorgan Chase & Co.","","stock-logos/small-JPM.webp",""],["BAC","Bank of America Corporation","","stock-logos/small-BAC.webp",""],["V","Visa Inc.","","stock-logos/V.png",""],["MA","Mastercard Incorporated","","stock-logos/MA.png",""],["BRK-B","Berkshire Hathaway Inc.","","stock-logos/BRK-B.svg",""],["XOM","ExxonMobil Holdings Corporation","","stock-logos/XOM.png",""],["CVX","Chevron Corporation","","stock-logos/CVX.png",""],["SHEL","Shell plc","","stock-logos/SHEL.png",""],["JNJ","Johnson & Johnson","","stock-logos/JNJ.png",""],["LLY","Eli Lilly and Company","","stock-logos/LLY.ico",""],["NVO","Novo Nordisk A/S","","stock-logos/NVO.png",""],["KO","The Coca-Cola Company","","stock-logos/builtin-KO.svg",""],["PEP","PepsiCo, Inc.","","stock-logos/PEP.png",""],["MCD","McDonald's Corporation","","stock-logos/small-MCD.webp",""],["WMT","Walmart Inc.","","stock-logos/WMT.png",""],["COST","Costco Wholesale Corporation","","stock-logos/COST.svg",""],["DIS","The Walt Disney Company","","stock-logos/small-DIS.webp",""],["SONY","Sony Group Corporation","","stock-logos/SONY.png",""],["SAP","SAP SE","","stock-logos/builtin-SAP.svg",""],["CAT","Caterpillar Inc.","","stock-logos/small-CAT.webp",""],["CSCO","Cisco Systems, Inc.","","stock-logos/builtin-CSCO.svg",""]]};
  const groups=Object.keys(catalog);
  const rows=groups.flatMap(group=>catalog[group].map(([code,uk,en,path,aliases])=>({group,code,uk,en:en||uk,path,aliases})));
  const initial=rows.find(r=>r.code==='USD');
  const trigger=panel.querySelector('#eg-code');
  const dialog=panel.querySelector('#asset-picker');
  const search=dialog.querySelector('input');
  const tabs=dialog.querySelector('.asset-tabs');
  const list=dialog.querySelector('#asset-list');
  const caption=dialog.querySelector('.asset-caption');
  const clear=dialog.querySelector('.asset-clear');
  const close=dialog.querySelector('.asset-close');
  const drafts=new Map();
  let chosen=initial, group=chosen.group;
  const name=r=>t(r.uk,r.en);
  const el=(tag,cls,txt='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
  function logo(r) {
    const wrap=el('span','asset-logo '+r.group);
    wrap.setAttribute('aria-hidden','true');
    if(['XLM','XRP'].includes(r.code))wrap.classList.add('asset-lightbase');
    wrap.dataset.letters=({XAU:'Au',XAG:'Ag',XPD:'Pd',XPT:'Pt',XDR:'SDR'})[r.code]||r.code.slice(0,2);
    if(r.path){
      const img=new Image();
      img.alt='';img.loading='lazy';img.decoding='async';
      img.onerror=()=>img.remove();
      img.onload=()=>wrap.classList.add('loaded');
      img.src='/'+r.path;
      wrap.append(img);
    }
    return wrap;
  }
  function current(){
    trigger.querySelector('.asset-current').replaceChildren(logo(chosen),el('b','',chosen.code));
    trigger.setAttribute('aria-label',t('Змінити актив','Change asset')+', '+name(chosen)+' ('+chosen.code+')');
    for(const label of form.querySelectorAll('.fx-bid label:has([name^=rate]) span')){
      label.removeAttribute('data-seo-uk'); label.removeAttribute('data-seo-en');
      label.textContent=chosen.group==='nbu'?t('Курс, ₴','Rate, ₴'):t('Ціна, ₴','Price, ₴');
    }
  }
  function choose(asset){
    if(asset!==chosen){
      drafts.set(chosen,fields.map(f=>f.value));
      chosen=asset;
      const values=drafts.get(asset)||['1','','0','','0'];
      fields.forEach((f,i)=>f.value=values[i]);
      current(); update();
    }
    dialog.close();
  }
  const fold=s=>s.toLowerCase().replace(/[’' .-]/g,'');
  function draw(){
    const q=fold(search.value.trim());
    clear.hidden=!search.value;
    tabs.hidden=!!q;
    const score=r=>fold(r.code)===q?0:fold(r.code).startsWith(q)?1:[r.uk,r.en].some(x=>fold(x).startsWith(q))?2:3;
    const visible=q?rows.filter(r=>[r.code,r.uk,r.en,r.aliases].some(x=>fold(x).includes(q))).sort((a,b)=>score(a)-score(b)):
      rows.filter(r=>r.group===group);
    tabs.querySelectorAll('button').forEach(btn=>{
      btn.setAttribute('aria-pressed',String(group===btn.dataset.group));
      btn.querySelector('small').textContent=rows.filter(r=>r.group===btn.dataset.group).length;
    });
    caption.textContent=q?t('Знайдено в усіх категоріях','Results in all categories')+' · '+visible.length:
      group==='nbu'?t('Валюти, СПЗ та банківські метали','Currencies, SDR and precious metals'):
      group==='crypto'?t('Криптовалюти','Cryptocurrencies'):t('Акції компаній','Company shares');
    const fragment=document.createDocumentFragment();
    for(const r of visible){
      const button=el('button','asset-row');
      button.type='button';
      button.dataset.code=r.code;
      button.setAttribute('aria-pressed',String(chosen===r));
      const label=el('span','asset-name',name(r));
      if(q)label.append(el('small','',r.group==='nbu'?t('НБУ','NBU'):r.group==='crypto'?t('Крипта','Crypto'):t('Акції','Stocks')));
      button.append(logo(r),label,el('span','asset-ticker',r.code));
      if(chosen===r)button.append(form.querySelector('.eg-best svg').cloneNode(true));
      button.addEventListener('click',()=>choose(r));
      fragment.append(button);
    }
    if(!visible.length){
      const msg=el('div','asset-empty',t('Нічого не знайдено','No matches'));
      msg.append(el('small','',t('Спробуйте назву або код, наприклад BTC чи AAPL.','Try a name or ticker such as BTC or AAPL.')));
      fragment.append(msg);
    }
    list.replaceChildren(fragment);
    list.scrollTop=0;
    if(!q && chosen.group===group && dialog.open)list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  }
  function translatePicker(){
    current();
    close.setAttribute('aria-label',t('Закрити','Close'));
    clear.setAttribute('aria-label',t('Очистити пошук','Clear search'));
    tabs.setAttribute('aria-label',t('Категорії','Categories'));
    search.placeholder=t('Пошук за назвою або кодом','Search by name or ticker');
    search.setAttribute('aria-label',search.placeholder);
    if(dialog.open)draw();
  }
  trigger.addEventListener('click',()=>{
    group=chosen.group;
    search.value='';
    trigger.setAttribute('aria-expanded','true');
    search.autofocus=matchMedia('(pointer:fine)').matches;
    dialog.showModal();
    draw();
    if(!search.autofocus)close.focus({preventScroll:true});
    refreshNbu();
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{
    trigger.setAttribute('aria-expanded','false');
    trigger.focus({preventScroll:true});
  });
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const rect=dialog.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();
  });
  tabs.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(btn){group=btn.dataset.group;draw();}
  });
  search.addEventListener('input',draw);
  clear.addEventListener('click',()=>{search.value='';draw();search.focus()});
  dialog.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Enter' && e.target===search){e.preventDefault();list.querySelector('button')?.click();return;}
    if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
    if(e.target===search && ['Home','End'].includes(e.key))return;
    const items=[...list.querySelectorAll('button')];
    const i=items.indexOf(e.target);
    e.preventDefault();
    if(e.key==='ArrowUp'&&i===0){search.focus();return;}
    const idx=e.key==='Home'?0:e.key==='End'?items.length-1:e.key==='ArrowUp'?(i<0?items.length-1:i-1):Math.min(items.length-1,i+1);
    items[idx]?.focus();
  });
  let requested=false;
  async function refreshNbu(){
    if(requested)return;
    requested=true;
    try{
      const response=await fetch('https://raw.githubusercontent.com/He-Trogati-Mne/nbu-rate-data/main/data/nbu.json',{signal:AbortSignal.timeout(6000)});
      if(!response.ok)throw Error();
      const {data}=await response.json();
      window.NbuExample?.accept(data.find(r=>r?.cc==='USD'));
      let changed=false;
      for(const r of data){
        if(!/^[A-Z]{3}$/.test(r?.cc)||!Number.isFinite(r.rate)||r.rate<=0||rows.some(x=>x.group==='nbu'&&x.code===r.cc))continue;
        const code=r.cc;
        rows.push({group:'nbu',code,uk:String(r.txt||code).slice(0,90),en:new Intl.DisplayNames('en',{type:'currency'}).of(code)||code,aliases:''});
        changed=true;
      }
      if(changed&&dialog.open&&!list.contains(document.activeElement))draw();
    }catch{requested=false;}
  }
  // Fixed point: quantity and price use 8 decimals. Fees and totals use kopecks.
  const scale=100000000n, toCents=scale*scale/100n;
  const result=form.querySelector('.eg-result'), note=form.querySelector('.eg-note span');
  function parse(f){
    const v=f.value.trim().replace(/[ \u00a0\u202f]/g,'').replace(',','.');
    const [whole,frac='']=v.split('.');
    const digits=Number(f.dataset.precision);
    const n=/^\d{1,12}(?:\.\d{1,8})?$/.test(v)&&frac.length<=digits?BigInt(whole+frac.padEnd(digits,'0')):null;
    const valid=n!==null&&n>=BigInt(f.dataset.minimum);
    f.setAttribute('aria-invalid',String(!valid&&v!==''));
    return valid?n:null;
  }
  function update(){
    const [units,rateA,feeA,rateB,feeB]=fields.map(parse);
    const buy=form.elements.operation.value==='buy',code=chosen.code,fx=chosen.group==='nbu';
    const locale=t('uk-UA','en-US'), fmt=new Intl.NumberFormat(locale);
    const decimal=t(',','.');
    const money=n=>fmt.format(n/100n)+decimal+String(n%100n).padStart(2,'0')+' ₴';
    const cost=(rate,fee)=>[units,rate,fee].includes(null)?null:(units*rate+toCents/2n)/toCents+(buy?fee:-fee);
    const a=cost(rateA,feeA),b=cost(rateB,feeB);
    form.classList.toggle('long-prices',fields.slice(1).some(f=>f.value.length>10));
    const valid=a!==null&&b!==null;
    const title=buy?t('Ви сплатите','You pay'):t('Ви отримаєте','You receive');
    const example=chosen===initial&&buy&&rateA===BigInt(defaultA)*1000000n&&rateB===BigInt(defaultB)*1000000n&&feeA===0n&&feeB===5000n;
    panel.querySelector('#eg-reference').hidden=chosen!==initial;
    const unit=chosen.group==='stocks'?t('за одну акцію','per share'):t('за 1 ','per 1 ')+code;
    note.textContent=example?
      t('Приклад купівлі доларів. A — обмінник без комісії, B — банк із комісією 50 ₴.','Sample dollar purchase. A is an exchange office with no fee. B is a bank with a ₴50 fee.'):
      name(chosen).replace(/\.$/,'')+'. '+(fx?(buy?t('Введіть курс продажу','Enter the selling rate'):t('Введіть курс купівлі','Enter the buying rate')):t('Введіть ціну','Enter the price'))+
      t(' у гривнях ',' in hryvnias ')+unit+t(' та комісію за всю операцію.',' and the total transaction fee.');
    for (const [i,total] of [a,b].entries()){
      const block=form.querySelectorAll('.fx-bid')[i];
      block.querySelector('.eg-pay').textContent=title;
      block.querySelector('output').textContent=total!==null&&total>=0n?money(total):'—';
      block.classList.toggle('preferred',valid&&a>=0n&&b>=0n&&a!==b&&total===((buy?a<b:a>b)?a:b));
    }
    result.dataset.mode='error';
    threshold.textContent='';
    if(!valid){
      const index=[units,rateA,feeA,rateB,feeB].indexOf(null);
      if(!fields[index].value.trim()){
        result.dataset.mode='waiting';
        verdict.textContent=index===0?t('Вкажіть кількість','Enter the quantity'):index%2?
          t('Введіть обидві ціни для '+code,'Enter both prices for '+code):t('Вкажіть комісію або 0','Enter the fee or 0');
        threshold.textContent=t('Тут з’явиться різниця між пропозиціями з урахуванням комісій.','The difference after fees will appear here.');
        return;
      }
      const key=index<3?'A':'B';
      verdict.textContent=index===0?t('Перевірте кількість','Check the quantity'):
        t('Перевірте '+(index%2?'ціну':'комісію')+' у пропозиції '+key,'Check the '+(index%2?'price':'fee')+' in offer '+key);
      threshold.textContent=index===2||index===4?t('Вкажіть 0 або додатну суму до двох знаків після коми.','Enter 0 or a positive fee with up to two decimals.'):
        t('Введіть число більше нуля. До 12 цифр перед комою та 8 після неї.','Use a positive number with up to 12 whole digits and 8 decimals.');
      return;
    }
    if(a<0n||b<0n){
      verdict.textContent=t('Комісія перевищує суму продажу.','The fee exceeds the proceeds.');
      threshold.textContent=t('Перевірте кількість, ціну та комісію.','Check the quantity, price and fee.');
      return;
    }
    const winner=(buy?a<b:a>b)?'A':'B';
    if(a===b){
      result.dataset.mode='tie';
      verdict.textContent=t('Обидві суми однакові','Both totals are equal');
    }else{
      result.dataset.mode='winner';
      verdict.textContent=buy?t('З пропозицією '+winner+' ви заощадите ','Offer '+winner+' saves you '):
        t('З пропозицією '+winner+' ви отримаєте на ','Offer '+winner+' pays you ');
      verdict.append(el('b','',money(a>b?a-b:b-a)));
      if(!buy)verdict.append(t(' більше',' more'));
    }
    const diff=rateA-rateB;
    const numerator=(buy?1n:-1n)*(feeB-feeA)*toCents;
    if(diff*numerator>0n){
      const high=(buy?rateA<rateB:rateA>rateB)?'A':'B', low=high==='A'?'B':'A';
      const raw=numerator/diff;
      if(raw===0n||raw>=1000000000000n*scale)return;
      const approx=numerator%diff===0n?'':t('приблизно ','about ');
      const fraction=String(raw%scale).padStart(8,'0').replace(/0+$/,'');
      const x=fmt.format(raw/scale)+(fraction?decimal+fraction:'')+' '+code;
      threshold.textContent=t('Якщо '+(buy?'купити ':'продати ')+approx+x+', суми однакові. Для меншої кількості вигідніша пропозиція '+low+', для більшої — '+high+'.',
        'The offers break even at '+approx+x+'. Below that, '+low+' is better. Above it, '+high+' is better.');
    }else{
      threshold.textContent=rateA===rateB&&feeA===feeB?t('Ціни та комісії збігаються.','Both prices and fees match.'):
        rateA===rateB?t('Ціни однакові. Різниця залежить від комісії.','The prices match. Only the fees affect the difference.'):
        feeA===feeB?t('Комісії однакові. Різниця залежить лише від ціни.','The fees match. Only the prices affect the difference.'):
        t('Розрахунок враховує ціну й комісію за всю операцію.','Totals include the price and the full transaction fee.');
    }
  }
  let defaultA=4550,defaultB=4530;
  let usdEdited=false;
  function syncExample(){
    const demo=window.NbuExample?.value;
    if(!demo)return;
    defaultA=demo.a;defaultB=demo.b;
    const values=[defaultA,defaultB].map(n=>(n/100).toFixed(2).replace('.',t(',','.')));
    [1,3].forEach((idx,i)=>{
      const field=fields[idx],old=field.value;
      field.defaultValue=values[i];
      field.value=chosen===initial&&!usdEdited?values[i]:old;
      if(!usdEdited&&drafts.has(initial))drafts.get(initial)[idx]=values[i];
    });
    update();
  }
  addEventListener('nbu-example-change',syncExample);
  panel.addEventListener('toggle',()=>{if(panel.open)refreshNbu()});
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',e=>{if(chosen===initial&&[fields[1],fields[3]].includes(e.target))usdEdited=true;update()});
  form.querySelector('[type=reset]').addEventListener('click',event=>{
    event.preventDefault();
    if(chosen!==initial)drafts.set(chosen,fields.map(f=>f.value));
    chosen=initial; usdEdited=false;drafts.delete(initial);form.reset();current();syncExample();update();
  });
  addEventListener('nbu-language-change',()=>{translatePicker();update()});
  addEventListener('hashchange',reveal);
  form.hidden=false;
  translatePicker();syncExample();update();reveal();
})();
