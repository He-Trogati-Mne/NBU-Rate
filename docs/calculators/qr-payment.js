(()=>{'use strict';
const $=id=>document.getElementById(id),en=()=>document.documentElement.lang==='en',t=(uk,eng)=>en()?eng:uk;
const tax=$('tax-calc'),note=document.querySelector('.tax-note'),qr=$('qr-panel'),tab=$('qr-tab'),form=$('qr-form');
let active=false,qrLogo=null,liveTimer=0,drawVersion=0;

function show(on){
  active=on;qr.hidden=!on;tax.hidden=note.hidden=on;tab.setAttribute('aria-pressed',String(on));
  if(on)document.querySelectorAll('.tax-tabs [data-tab]').forEach(b=>b.setAttribute('aria-pressed','false'));
  document.querySelectorAll('.site-head a[href*="calculators/"]').forEach(a=>{
    if(a.href.includes('?type=qr')===on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
}

tab.addEventListener('click',()=>show(true));
document.querySelectorAll('.tax-tabs [data-tab]').forEach(b=>b.addEventListener('click',()=>show(false)));
addEventListener('nbu-language-change',()=>{if(active)show(true);if(!$('qr-canvas').hidden)renderCurrent(true)});
if(new URLSearchParams(location.search).get('type')==='qr')show(true);

function invalidate(hide=true){
  drawVersion++;
  if(hide){ $('qr-canvas').hidden=true; $('qr-output').hidden=true; }
  $('qr-status').textContent=t('Заповніть реквізити, щоб створити QR.','Enter your details to generate a QR.');
}
function scheduleLive(){
  clearTimeout(liveTimer);drawVersion++;$('qr-save').disabled=true;
  liveTimer=setTimeout(()=>renderCurrent(true),180);
}
function currentMethod(){ return $('qr-method').value; }
function activeSections(){
  const mode=currentMethod();
  return {
    iban: mode==='iban',
    card: mode==='card',
    link: mode==='link'
  };
}
function method(){
  const m=activeSections();
  for(const [id,on] of [['qr-iban-fields',m.iban],['qr-card-fields',m.card],['qr-link-fields',m.link]]){
    const el=$(id); if(!el) continue;
    el.hidden=!on;
    el.querySelectorAll('input,button').forEach(x=>x.disabled=!on);
  }
  invalidate();
  scheduleLive();
}
$('qr-method').addEventListener('change',method);
form.addEventListener('input',scheduleLive);
form.addEventListener('change',scheduleLive);
document.querySelectorAll('[data-qr-amount]').forEach(b=>b.addEventListener('click',()=>{
  const target=$(b.dataset.qrTarget||'qr-amount');
  if(target){target.value=b.dataset.qrAmount;target.dispatchEvent(new Event('input',{bubbles:true}));}
}));
$('qr-logo')?.addEventListener('change',e=>{
  const file=e.target.files&&e.target.files[0];
  $('qr-file-name').textContent=file?file.name:'PNG, JPG, WebP, GIF';
  if(!file){qrLogo=null;scheduleLive();return;}
  if(file.size>5*1024*1024||!/^image\/(png|jpeg|webp|gif)$/.test(file.type)){
    e.target.value='';qrLogo=null;invalidate();$('qr-file-name').textContent=t('Оберіть зображення до 5 МБ','Choose an image up to 5 MB');return;
  }
  const reader=new FileReader();
  reader.onload=()=>{qrLogo=reader.result;scheduleLive()};
  reader.readAsDataURL(file);
});
method();
initQrColorMode();

function parseColor(v){
  v=(v||'').trim();
  if(/^#?[a-f0-9]{6}$/i.test(v))return '#'+v.replace('#','').toLowerCase();
  const m=/^(?:rgb\(\s*)?(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)?$/i.exec(v);
  if(!m||m.slice(1).some(n=>+n>255))return null;
  return '#'+m.slice(1).map(n=>(+n).toString(16).padStart(2,'0')).join('');
}
function initQrColorMode(){
  for(const prefix of ['qr-dark','qr-light']){
    const color=$(prefix+'-color'),field=$(prefix+'-hex');if(!color||!field)continue;
    color.addEventListener('input',()=>{field.value=color.value;field.setCustomValidity('');scheduleLive()});
    field.addEventListener('input',()=>{const v=parseColor(field.value);field.setCustomValidity(v?'':t('Введіть HEX або RGB, наприклад #123456 або rgb(18,52,86).','Enter a HEX or RGB color, e.g. #123456 or rgb(18,52,86).'));if(v)color.value=v;scheduleLive()});
  }
}
function validIban(iban){
  if(!/^UA\d{27}$/.test(iban))return false;
  let n=0;
  for(const c of iban.slice(4)+iban.slice(0,4)){
    for(const x of /[A-Z]/.test(c)?String(c.charCodeAt(0)-55):c)n=(n*10+Number(x))%97;
  }
  return n===1;
}
function validCard(card){
  const digits=card.replace(/\D/g,'');
  if(!/^\d{13,19}$/.test(digits))return false;
  let sum=0,alt=false;
  for(let i=digits.length-1;i>=0;i--){
    let n=Number(digits[i]);
    if(alt){n*=2;if(n>9)n-=9;}sum+=n;alt=!alt;
  }
  return sum%10===0;
}
function cleanText(s){ return String(s||'').trim().replace(/[\r\n\x00-\x1f]+/g,' '); }
function build(details){
  const iban=details.iban.replace(/\s/g,'').toUpperCase();
  if(!validIban(iban))throw Error('IBAN');
  if(!/^(\d{8}|\d{10})$/.test(details.id))throw Error('ID');
  const name=cleanText(details.name),purpose=cleanText(details.purpose);
  if(!name||!purpose)throw Error('FIELDS');
  const amount=Number(details.amount);
  if(!Number.isFinite(amount)||amount<=0||amount>999999999)throw Error('AMOUNT');
  const bytes=new TextEncoder().encode(['BCD','002','1','UCT','',name,iban,'UAH'+amount.toFixed(2),details.id,'','',purpose,''].join('\n'));
  const data=btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(data.length>475)throw Error('LENGTH');
  return 'https://qr.bank.gov.ua/'+data;
}
function buildCard(details){
  const card=details.card.replace(/\D/g,'');
  if(!validCard(card))throw Error('CARD');
  const name=cleanText(details.name),purpose=cleanText(details.purpose);
  if(!name||!purpose)throw Error('FIELDS');
  const amount=Number(details.amount);
  if(!Number.isFinite(amount)||amount<=0||amount>999999999)throw Error('AMOUNT');
  const lines=[
    t('Переказ на картку','Card transfer'),
    `${t('Отримувач','Recipient')}: ${name}`,
    `${t('Картка','Card')}: ${card.replace(/(\d{4})(?=\d)/g,'$1 ')}`,
    `${t('Сума','Amount')}: ${amount.toFixed(2)} UAH`,
    `${t('Призначення','Purpose')}: ${purpose}`
  ];
  return lines.join('\n');
}
function roundRect(ctx,x,y,w,h,r){
  const rr=Math.max(0,Math.min(r,Math.min(w,h)/2));
  ctx.beginPath();
  ctx.moveTo(x+rr,y);
  ctx.arcTo(x+w,y,x+w,y+h,rr);
  ctx.arcTo(x+w,y+h,x,y+h,rr);
  ctx.arcTo(x,y+h,x,y,rr);
  ctx.arcTo(x,y,x+w,y,rr);
  ctx.closePath();
}
// Round only exposed corners; adjacent modules stay connected and QR finder patterns stay intact.
function draw(value){
  const version=++drawVersion, c=$('qr-canvas'), size=12,pad=5;
  const q=new NbuQRCode(-1,qrLogo?2:0);q.addData(String.fromCharCode(...new TextEncoder().encode(value)));q.make();
  const n=q.getModuleCount();c.width=c.height=(n+pad*2)*size;
  const ctx=c.getContext('2d'),dark=$('qr-dark-color').value,light=$('qr-light-color').value,transparent=$('qr-transparent').checked;
  const isDark=(y,x)=>y>=0&&x>=0&&y<n&&x<n&&q.isDark(y,x);
  // Keep finder, timing and alignment patterns square, including their separators.
  const pos=NbuQRCode.alignmentPositions(q.typeNumber),fixed=(y,x)=>y===6||x===6||(y<9&&(x<9||x>=n-8))||(x<9&&y>=n-8)||pos.some(cy=>Math.abs(cy-y)<=2&&pos.some(cx=>Math.abs(cx-x)<=2));
  ctx.clearRect(0,0,c.width,c.height);
  if(!transparent){ctx.fillStyle=light;roundRect(ctx,0,0,c.width,c.height,size);ctx.fill();}
  ctx.fillStyle=dark;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(isDark(y,x)){
    const X=(x+pad)*size,Y=(y+pad)*size;
    if(fixed(y,x)){ctx.fillRect(X,Y,size,size);continue;}
    const rad=size*.38,top=isDark(y-1,x),bottom=isDark(y+1,x),left=isDark(y,x-1),right=isDark(y,x+1);
    const tl=top||left?0:rad,tr=top||right?0:rad,br=bottom||right?0:rad,bl=bottom||left?0:rad;
    ctx.beginPath();ctx.moveTo(X+tl,Y);ctx.lineTo(X+size-tr,Y);ctx.quadraticCurveTo(X+size,Y,X+size,Y+tr);ctx.lineTo(X+size,Y+size-br);ctx.quadraticCurveTo(X+size,Y+size,X+size-br,Y+size);ctx.lineTo(X+bl,Y+size);ctx.quadraticCurveTo(X,Y+size,X,Y+size-bl);ctx.lineTo(X,Y+tl);ctx.quadraticCurveTo(X,Y,X+tl,Y);ctx.closePath();ctx.fill();
  }
  const finalize=()=>{if(version!==drawVersion)return;c.hidden=false;$('qr-output').hidden=false;$('qr-save').disabled=false;};
  if(qrLogo){
    const img=new Image();img.onload=()=>{
      if(version!==drawVersion)return;
      const logoSize=Math.round(n*size*.12),bgSize=logoSize+size*2,x=(c.width-logoSize)/2,y=(c.height-logoSize)/2,bgX=(c.width-bgSize)/2,bgY=(c.height-bgSize)/2;
      ctx.save();ctx.clearRect(bgX,bgY,bgSize,bgSize);ctx.fillStyle=light;roundRect(ctx,bgX,bgY,bgSize,bgSize,8);ctx.fill();
      roundRect(ctx,x,y,logoSize,logoSize,6);ctx.clip();const ratio=Math.min(logoSize/img.naturalWidth,logoSize/img.naturalHeight),w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;ctx.drawImage(img,x+(logoSize-w)/2,y+(logoSize-h)/2,w,h);ctx.restore();finalize();
    };img.onerror=finalize;img.src=qrLogo;
  }else finalize();
}

function collect(){
  const mode=currentMethod();
  if(mode==='iban'){
    const details={iban:$('qr-iban').value,name:$('qr-name').value,id:$('qr-id').value,amount:$('qr-amount').value,purpose:$('qr-purpose').value};
    return {value:build(details),summary:`${cleanText(details.name)} · ${Number(details.amount).toFixed(2)} UAH`};
  }
  if(mode==='card'){
    const details={card:$('qr-card-number').value,name:$('qr-card-name').value,amount:$('qr-card-amount').value,purpose:$('qr-card-purpose').value};
    const masked=details.card.replace(/\D/g,'').replace(/^(\d{0,4}).*(\d{4})$/,'$1…$2');
    return {value:buildCard(details),summary:`${cleanText(details.name)} · ${Number(details.amount).toFixed(2)} UAH · ${masked}`};
  }
  const u=new URL($('qr-link').value.trim());
  if(u.protocol!=='https:'||u.username||u.password)throw Error('LINK');
  const value=u.href;
  if(value.length>475)throw Error('LENGTH');
  return {value,summary:`${u.hostname} · ${t('сума за посиланням','amount set by link')}`};
}
function applyResult(result){
  if(!form.checkValidity())throw Error('FIELDS');
  draw(result.value);
  $('qr-summary').textContent=result.summary;
  const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const fg=lum($('qr-dark-color').value),bg=lum($('qr-light-color').value),risk=$('qr-transparent').checked||fg>=bg||(bg+.05)/(fg+.05)<4.5;
  $('qr-status').textContent=risk?t('Для надійного сканування використовуйте темний QR на світлому фоні. Перевірте код камерою.','For reliable scanning use a dark QR on a light background. Test with a camera.'):t('QR готовий. Перевірте реквізити в банку.','QR ready. Verify details in your bank.');
}
function handleError(e,quiet=false){
  const msg={
    IBAN:t('Перевірте IBAN: потрібні 29 символів та правильна контрольна сума.','Check IBAN length and checksum.'),
    ID:t('Перевірте код отримувача.','Check recipient ID.'),
    CARD:t('Перевірте номер картки.','Check the card number.'),
    LENGTH:t('Забагато даних. Скоротіть текст або посилання.','Too much data. Shorten text or link.'),
    LINK:t('Потрібне HTTPS-посилання.','Use an HTTPS link.'),
    AMOUNT:t('Вкажіть коректну суму.','Enter a valid amount.')
  };
  invalidate(true);
  $('qr-status').textContent=msg[e?.message]||t('Заповніть поля, щоб побачити QR у реальному часі.','Fill in the fields to preview the QR live.');
}
function renderCurrent(quiet=false){
  try{
    const result=collect();
    applyResult(result);
    return true;
  }catch(e){
    handleError(e,quiet);
    return false;
  }
}

form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;renderCurrent(false)});
$('qr-save').addEventListener('click',()=>{if($('qr-canvas').hidden||$('qr-save').disabled)return;const a=document.createElement('a');a.href=$('qr-canvas').toDataURL('image/png');a.download=$('qr-transparent')?.checked?'payment-qr-transparent.png':'payment-qr.png';a.click()});

function enhance(){
  document.querySelectorAll('.tax-form input[type=number]').forEach(input=>{
    if(input.closest('.tax-number-wrap'))return;
    const wrap=document.createElement('span');wrap.className='tax-number-wrap';input.before(wrap);wrap.append(input);
    const controls=document.createElement('span');controls.className='tax-number-controls';
    for(const [symbol,delta] of [['−',-1],['+',1]]){
      const b=document.createElement('button');b.type='button';b.textContent=symbol;
      b.setAttribute('aria-label',delta>0?t('Збільшити','Increase'):t('Зменшити','Decrease'));
      b.addEventListener('click',()=>{try{delta>0?input.stepUp():input.stepDown();input.dispatchEvent(new Event('input',{bubbles:true}));}catch{}});
      controls.append(b);
    }
    wrap.append(controls);
  });
}
enhance();new MutationObserver(enhance).observe(tax,{childList:true,subtree:true});
})();

