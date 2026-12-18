(()=>{
'use strict';
const root=document.documentElement,key='nbu_site_intro_last_shown_v1',interval=86400000,duration=3000;
const preview=new URLSearchParams(location.search).get('intro')==='1';
const pending='nbu-intro-pending',running='nbu-intro-running';
async function launch(){
 if(!root.classList.contains(pending)){document.getElementById('nbu-launch')?.remove();return;}
 let overlay=document.getElementById('nbu-launch'),animations=[],timer,restore=[],finished=false;
 const initialWidth=root.clientWidth,initialHeight=window.innerHeight,initialX=window.scrollX,initialY=window.scrollY;
 function onResize(){if(Math.abs(root.clientWidth-initialWidth)>4||Math.abs(window.innerHeight-initialHeight)>4)finish();}
 function onScroll(){if(Math.abs(window.scrollX-initialX)>1||Math.abs(window.scrollY-initialY)>1)finish();}
 function blockScroll(e){if(e.cancelable)e.preventDefault();}
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function finish(){if(finished)return;finished=true;clearTimeout(timer);restore.forEach(([el,value])=>el.style.visibility=value);root.classList.remove(pending,running);overlay?.remove();window.NbuWinter?.detachIntro();animations.forEach(a=>a.cancel());window.removeEventListener('resize',onResize);window.removeEventListener('pagehide',finish);window.removeEventListener('scroll',onScroll);document.removeEventListener('wheel',blockScroll,true);document.removeEventListener('touchmove',blockScroll,true);document.removeEventListener('keydown',onKey,true);document.removeEventListener('visibilitychange',onVisibility);motion.removeEventListener?.('change',finish);}
 function onKey(e){
   if(e.key==='Escape'||e.key==='Tab'&&!overlay?.contains(document.activeElement)){finish();return;}
   if(e.key===' '&&e.target?.closest?.('.nbu-launch-skip'))return;
   if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End',' '].includes(e.key))e.preventDefault();
 }
 function onVisibility(){if(document.hidden)finish();}
 function play(el,frames){const a=el.animate(frames,{duration,fill:'both',easing:'linear'});animations.push(a);return a;}

 function illuminate(strand) {
   const cable=strand.querySelector('.winter-back path');
   const lights=Array.from(strand.querySelectorAll('.winter-front > g'));
   const slide='cubic-bezier(.22,.8,.25,1)';
   for(const layer of strand.children){
     play(layer,[
       {opacity:0,transform:'translateX(-12px)',offset:0},
       {opacity:0,transform:'translateX(-12px)',offset:.31,easing:slide},
       {opacity:1,transform:'none',offset:.51},
       {opacity:1,transform:'none',offset:1}
     ]);
   }
   if (cable) {
     const length=cable.getTotalLength();
     if (length>0) {
       cable.style.strokeDasharray=length+'px '+length+'px';
       play(cable,[
         {strokeDashoffset:length+'px',offset:0},
         {strokeDashoffset:length+'px',offset:.345},
         {strokeDashoffset:'0px',offset:.55},
         {strokeDashoffset:'0px',offset:1}
       ]);
     }
   }
   lights.forEach((socket,index)=>{
     const bulb=document.createElementNS('http://www.w3.org/2000/svg','g');
     bulb.classList.add('winter-ignite');
     while(socket.firstChild)bulb.appendChild(socket.firstChild);
     socket.appendChild(bulb);
     bulb.style.transformBox='fill-box';
     bulb.style.transformOrigin='center';
     const t=.365+.19*index/Math.max(1,lights.length-1);
     const dark={opacity:0,transform:'scale(.35)'};
     const lit={opacity:1,transform:'scale(1)'};
     play(bulb,[
       {...dark,offset:0},
       {...dark,offset:t,easing:slide},
       {opacity:1,transform:'scale(1.35)',offset:t+.039,easing:'ease-out'},
       {...lit,offset:t+.099},
       {...lit,offset:1}
     ]);
     const halo=bulb.querySelector('.halo');
     if(halo){
       halo.style.transformBox='fill-box';
       halo.style.transformOrigin='center';
       play(halo,[
         {transform:'scale(.68)',offset:0},
         {transform:'scale(.68)',offset:t,easing:'ease-out'},
         {transform:'scale(1.5)',offset:t+.046,easing:'ease-in-out'},
         {transform:'scale(1)',offset:t+.118},
         {transform:'scale(1)',offset:1}
       ]);
     }
   });
 }
 function node(tag,cls){const el=document.createElement(tag);el.className=cls;return el;}
 function font(el,source){const c=getComputedStyle(source);for(const prop of ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','lineHeight','color','textTransform'])el.style[prop]=c[prop];}
 const pos=(x,y,s=1)=>`translate(${x}px,${y}px) scale(${s})`;
 const px=n=>n+'px';
 window.addEventListener('scroll',onScroll,{passive:true});
 document.addEventListener('wheel',blockScroll,{passive:false,capture:true});
 document.addEventListener('touchmove',blockScroll,{passive:false,capture:true});
 document.addEventListener('keydown',onKey,true);
 try{
   const last=Number(localStorage.getItem(key));if((!preview&&last>0&&Date.now()-last<interval)||motion.matches||document.hidden||scrollY>8||location.hash){finish();return;}
   const brand=document.querySelector('.hero .hero-brand'),img=brand?.querySelector('.hero-logo img'),title=brand?.querySelector('h1'),sub=document.querySelector('.hero .hero-subtitle');
   if(!brand||!img||!title||!sub){finish();return;}
   if(!img.complete||!img.naturalWidth){await Promise.race([img.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,700))]);}
   if(finished||!root.classList.contains(pending)||!img.naturalWidth||document.hidden||scrollY>8||motion.matches){finish();return;}
   const latest=Number(localStorage.getItem(key));if(!preview&&latest>0&&Date.now()-latest<interval){finish();return;}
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
   const lights=window.NbuWinter?.mount(floating);
   if(lights)illuminate(lights);
   const travel=lights ? .69 : .62;
   if(!preview)localStorage.setItem(key,String(Date.now()));
   for(const el of [brand,sub]){restore.push([el,el.style.visibility]);el.style.visibility='hidden';}
   const vw=initialWidth,vh=initialHeight,s=Math.min(1.85,(vw-32)/r.width),cx=(vw-r.width*s)/2,cy=(vh-r.height*s)/2-12;
   const startX=r.width/2-(ir.left-r.left)-ir.width/2;
   const subX=(vw-sr.width)/2,subY=cy+r.height*s+16;
   const ease='cubic-bezier(.22,.8,.25,1)';
   play(floating,[{transform:pos(cx,cy,s),offset:0},{transform:pos(cx,cy,s),offset:travel,easing:ease},{transform:pos(r.left,r.top),offset:.94},{transform:pos(r.left,r.top),offset:1}]);
   play(logo,[{opacity:0,transform:`translateX(${startX}px) scale(.7)`,offset:0,easing:ease},{opacity:1,transform:`translateX(${startX}px) scale(1.07)`,offset:.18},{opacity:1,transform:`translateX(${startX}px) scale(1)`,offset:.28,easing:ease},{opacity:1,transform:'none',offset:.51},{opacity:1,transform:'none',offset:1}]);
   play(name,[{opacity:0,transform:'translateX(-12px)',offset:0},{opacity:0,transform:'translateX(-12px)',offset:.31,easing:ease},{opacity:1,transform:'none',offset:.51},{opacity:1,transform:'none',offset:1}]);
   play(subtitle,[{opacity:0,transform:pos(subX,subY+6),offset:0},{opacity:0,transform:pos(subX,subY+6),offset:.43},{opacity:1,transform:pos(subX,subY),offset:.60},{opacity:1,transform:pos(subX,subY),offset:travel,easing:ease},{opacity:1,transform:pos(sr.left,sr.top),offset:.94},{opacity:1,transform:pos(sr.left,sr.top),offset:1}]);
   play(cover,[{opacity:1,offset:0},{opacity:1,offset:travel+.02,easing:ease},{opacity:0,offset:.91},{opacity:0,offset:1}]);
   play(skip,[{opacity:1,offset:0},{opacity:1,offset:.6},{opacity:0,offset:.75},{opacity:0,offset:1}]);
   root.classList.add(running);root.classList.remove(pending);
   window.addEventListener('resize',onResize);window.addEventListener('pagehide',finish);document.addEventListener('visibilitychange',onVisibility);motion.addEventListener?.('change',finish);
   timer=setTimeout(finish,duration);
 }catch(_){finish();}
}
const start=()=>requestAnimationFrame(()=>requestAnimationFrame(launch));
if(document.readyState==='complete')start();
else document.addEventListener('DOMContentLoaded',start,{once:true});
})();
