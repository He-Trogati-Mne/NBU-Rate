(()=>{'use strict';
 function enhance(list){
  const frame=list.parentElement,rail=frame.querySelector('.status-scroll-rail'),thumb=rail?.querySelector('.status-scroll-thumb');
  if(!rail||!thumb)return;
  frame.classList.add('is-enhanced');
  let raf=0,drag=null;
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  function geometry(){
   const viewport=list.clientHeight,content=list.scrollHeight,track=rail.clientHeight;
   const max=Math.max(0,content-viewport);
   const size=max>0?Math.min(track,Math.max(28,track*viewport/Math.max(1,content))):track;
   const travel=Math.max(0,track-size);
   return {max,size,travel,top:max?clamp(list.scrollTop/max,0,1)*travel:0};
  }
  function render(){
   raf=0;
   const hasOverflow=list.scrollHeight-list.clientHeight>1;
   rail.hidden=!hasOverflow;
   frame.classList.toggle('has-overflow',hasOverflow);
   if(!hasOverflow)return;
   const g=geometry();
   thumb.style.height=g.size+'px';
   thumb.style.transform='translateY('+g.top+'px)';
   rail.setAttribute('aria-valuemax',String(Math.ceil(g.max)));
   rail.setAttribute('aria-valuenow',String(Math.round(clamp(list.scrollTop,0,g.max))));
   const en=document.documentElement.lang.startsWith('en');
   rail.setAttribute('aria-label',list.id==='bank-list'?(en?'Scroll bank list':'Прокрутка списку банків'):(en?'Scroll currency list':'Прокрутка списку валют'));
  }
  function queue(){if(!raf)raf=requestAnimationFrame(render)}
  function moveTo(pointer,offset){
   const g=geometry();
   if(g.travel<=0||g.max<=0)return;
   const y=pointer-rail.getBoundingClientRect().top-offset;
   list.scrollTop=clamp(y/g.travel,0,1)*g.max;
   queue();
  }
  rail.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   const g=geometry();
   if(g.max<=0)return;
   e.preventDefault();
   const y=e.clientY-rail.getBoundingClientRect().top;
   const offset=e.target===thumb?clamp(y-g.top,0,g.size):g.size/2;
   drag={pointerId:e.pointerId,offset};rail.classList.add('is-dragging');
   rail.setPointerCapture?.(e.pointerId);moveTo(e.clientY,offset);
  });
  rail.addEventListener('pointermove',e=>{if(drag?.pointerId===e.pointerId){e.preventDefault();moveTo(e.clientY,drag.offset)}});
  function end(e){if(drag&&e.pointerId===drag.pointerId){drag=null;rail.classList.remove('is-dragging')}}
  for(const event of ['pointerup','pointercancel','lostpointercapture'])rail.addEventListener(event,end);
  rail.addEventListener('keydown',e=>{
   const max=Math.max(0,list.scrollHeight-list.clientHeight);
   const step={ArrowDown:40,ArrowUp:-40,PageDown:list.clientHeight,PageUp:-list.clientHeight};
   if(e.key==='Home'||e.key==='End'){e.preventDefault();list.scrollTop=e.key==='Home'?0:max;queue()}
   else if(Object.hasOwn(step,e.key)){e.preventDefault();list.scrollTop=clamp(list.scrollTop+step[e.key],0,max);queue()}
  });
  rail.addEventListener('wheel',e=>{
   if(e.ctrlKey)return;
   e.preventDefault();const scale=e.deltaMode===1?16:e.deltaMode===2?list.clientHeight:1;
   list.scrollTop+=e.deltaY*scale;queue();
  },{passive:false});
  list.addEventListener('scroll',queue,{passive:true});
  if(typeof ResizeObserver==='function')new ResizeObserver(queue).observe(list);
  else window.addEventListener('resize',queue);
  new MutationObserver(queue).observe(list,{childList:true,subtree:true,characterData:true});
  new MutationObserver(queue).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  queue();
 }
 function start(){document.querySelectorAll('.status-scroll-frame>.status-list').forEach(enhance)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
