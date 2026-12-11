/* NBU Rate — Launch V6, once per 24 hours on the home page. */
(()=>{
'use strict';
const root=document.documentElement,key='nbu_site_intro_last_shown_v1',interval=86400000,duration=3000;
const pending='nbu-intro-pending',running='nbu-intro-running';
async function launch(){
 if(!root.classList.contains(pending)){document.getElementById('nbu-launch')?.remove();return;}
 let overlay=document.getElementById('nbu-launch'),animations=[],timer,restore=[],finished=false;
 const initialWidth=root.clientWidth;
 function onResize(){if(Math.abs(root.clientWidth-initialWidth)>4)finish();}
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function finish(){if(finished)return;finished=true;clearTimeout(timer);restore.forEach(([el,value])=>el.style.visibility=value);root.classList.remove(pending,running);overlay?.remove();animations.forEach(a=>a.cancel());window.removeEventListener('resize',onResize);window.removeEventListener('pagehide',finish);document.removeEventListener('keydown',onKey);document.removeEventListener('visibilitychange',onVisibility);motion.removeEventListener?.('change',finish);}
 function onKey(e){if(e.key==='Escape'||e.key==='Tab'&&!overlay?.contains(document.activeElement))finish();}
 function onVisibility(){if(document.hidden)finish();}
 function play(el,frames){const a=el.animate(frames,{duration,fill:'both',easing:'linear'});animations.push(a);return a;}
 function node(tag,cls){const el=document.createElement(tag);el.className=cls;return el;}
 function font(el,source){const c=getComputedStyle(source);for(const prop of ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','lineHeight','color','textTransform'])el.style[prop]=c[prop];}
 const pos=(x,y,s=1)=>`translate(${x}px,${y}px) scale(${s})`;
 const px=n=>n+'px';
 try{
   const last=Number(localStorage.getItem(key));if((last>0&&Date.now()-last<interval)||motion.matches||document.hidden||scrollY>8||location.hash){finish();return;}
   const brand=document.querySelector('.hero .hero-brand'),img=brand?.querySelector('.hero-logo img'),title=brand?.querySelector('h1'),sub=document.querySelector('.hero .hero-subtitle');
   if(!brand||!img||!title||!sub){finish();return;}
   if(!img.complete||!img.naturalWidth){await Promise.race([img.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,700))]);}
   if(!root.classList.contains(pending)||!img.naturalWidth||document.hidden||scrollY>8||motion.matches){finish();return;}
   const latest=Number(localStorage.getItem(key));if(latest>0&&Date.now()-latest<interval){finish();return;}
   const r=brand.getBoundingClientRect(),ir=img.getBoundingClientRect(),tr=title.getBoundingClientRect(),sr=sub.getBoundingClientRect();if(r.width<=0||r.height<=0){finish();return;}
   const cover=overlay?.querySelector('.nbu-launch-cover');if(!cover){finish();return;}
   const floating=node('div','nbu-launch-brand'),logo=node('img','nbu-launch-logo'),name=node('div','nbu-launch-name'),subtitle=node('div','nbu-launch-subtitle'),skip=node('button','nbu-launch-skip');
   cover.setAttribute('aria-hidden','true');floating.setAttribute('aria-hidden','true');subtitle.setAttribute('aria-hidden','true');
   logo.src=img.currentSrc||img.src;logo.alt='';logo.style.cssText=`left:${px(ir.left-r.left)};top:${px(ir.top-r.top)};width:${px(ir.width)};height:${px(ir.height)};object-fit:contain;`;
   name.textContent=title.textContent;font(name,title);name.style.left=px(tr.left-r.left);name.style.top=px(tr.top-r.top);name.style.width=px(tr.width);name.style.height=px(tr.height);
   floating.style.width=px(r.width);floating.style.height=px(r.height);floating.append(logo,name);
   subtitle.textContent=sub.textContent;font(subtitle,sub);subtitle.style.width=px(sr.width);
   skip.type='button';skip.textContent=root.lang==='en'?'Skip':'Пропустити';skip.addEventListener('click',finish);
   overlay.append(floating,subtitle,skip);
   localStorage.setItem(key,String(Date.now()));
   for(const el of [brand,sub]){restore.push([el,el.style.visibility]);el.style.visibility='hidden';}
   const vw=root.clientWidth,vh=window.innerHeight,s=Math.min(1.85,(vw-32)/r.width),cx=(vw-r.width*s)/2,cy=(vh-r.height*s)/2-12;
   const startX=r.width/2-(ir.left-r.left)-ir.width/2;
   const subX=(vw-sr.width)/2,subY=cy+r.height*s+16;
   const ease='cubic-bezier(.22,.8,.25,1)';
   play(floating,[{transform:pos(cx,cy,s),offset:0},{transform:pos(cx,cy,s),offset:.62,easing:ease},{transform:pos(r.left,r.top),offset:.94},{transform:pos(r.left,r.top),offset:1}]);
   play(logo,[{opacity:0,transform:`translateX(${startX}px) scale(.7)`,offset:0,easing:ease},{opacity:1,transform:`translateX(${startX}px) scale(1.07)`,offset:.18},{opacity:1,transform:`translateX(${startX}px) scale(1)`,offset:.28,easing:ease},{opacity:1,transform:'none',offset:.51},{opacity:1,transform:'none',offset:1}]);
   play(name,[{opacity:0,transform:'translateX(-12px)',offset:0},{opacity:0,transform:'translateX(-12px)',offset:.31,easing:ease},{opacity:1,transform:'none',offset:.51},{opacity:1,transform:'none',offset:1}]);
   play(subtitle,[{opacity:0,transform:pos(subX,subY+6),offset:0},{opacity:0,transform:pos(subX,subY+6),offset:.43},{opacity:1,transform:pos(subX,subY),offset:.60},{opacity:1,transform:pos(subX,subY),offset:.62,easing:ease},{opacity:1,transform:pos(sr.left,sr.top),offset:.94},{opacity:1,transform:pos(sr.left,sr.top),offset:1}]);
   play(cover,[{opacity:1,offset:0},{opacity:1,offset:.64,easing:ease},{opacity:0,offset:.91},{opacity:0,offset:1}]);
   // Keep the real page in its normal layout (including sticky navigation).
   play(skip,[{opacity:1,offset:0},{opacity:1,offset:.6},{opacity:0,offset:.75},{opacity:0,offset:1}]);
   root.classList.add(running);root.classList.remove(pending);
   window.addEventListener('resize',onResize);window.addEventListener('pagehide',finish);document.addEventListener('keydown',onKey);document.addEventListener('visibilitychange',onVisibility);motion.addEventListener?.('change',finish);
   timer=setTimeout(finish,duration);
 }catch(_){finish();}
}
// No network fetch or fake data; the real header is measured after local scripts initialize.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',launch,{once:true});else launch();
})();
