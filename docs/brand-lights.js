(() => {
  'use strict';
  // One winter only. Kyiv is UTC+02:00 at this midnight.
  const until = Date.parse('2027-01-11T00:00:00+02:00');
  if (Date.now() >= until) return;
  const host = document.querySelector('.hero .hero-brand, .site-head > .brand, main > a.brand');
  const title = host?.querySelector('h1, strong, [data-key="brand"]');
  if (!title) return;

  const style = document.createElement('style');
  style.textContent = `
    .winter-anchor {position:relative}
    .winter-host {isolation:isolate}
    .winter-strand {
      position:absolute!important; inset:0; grid-area:1/1/2/-1;
      display:block!important; pointer-events:none!important; user-select:none;
      overflow:visible; z-index:auto;
    }
    .winter-strand > svg {
      position:absolute!important; left:0; top:0;
      width:100%!important; height:100%!important; overflow:visible!important;
      display:block; max-width:none; fill:none; stroke:none;
    }
    .winter-strand > .winter-back {z-index:-1}
    .winter-strand > .winter-front {z-index:2}
    @media (prefers-reduced-motion:no-preference){
      @keyframes nbu-glimmer {0%,100%{opacity:.52} 43%{opacity:1} 72%{opacity:.75}}
      .winter-strand .halo {animation:nbu-glimmer 3.6s ease-in-out infinite;animation-delay:var(--lag)}
      .winter-strand.paused .halo {animation-play-state:paused}
    }`;
  document.head.append(style);

  const tones=[['#50bcff', '#d2f7ff', '#0843dc'], ['#ff9235', '#fff395', '#ea330c'], ['#88ed48', '#ecffad', '#288f28'], ['#ff4c39', '#fff4b6', '#c62314']];
  const mounts = [];
  const round = n=>Math.round(n*100)/100;
  // Anchor the wire to the rendered letters, including the variable word space.
  // The actual text stays in the document, available for translation and selection.
  function draw(el, strand, word, id) {
    const node = word.firstChild;
    if (!node || node.nodeType!==3 || node.length<8) return;
    const en = /^NBU/i.test(node.data);
    const area = strand.getBoundingClientRect();
    const rect = word.getBoundingClientRect();
    if (!area.width || !rect.width) return;
    const cap = parseFloat(getComputedStyle(word).fontSize) * .715;
    const top = rect.top-area.top+(rect.height-cap)/2;
    const range = document.createRange();
    const letters = [];
    for (let i=0;i<8;i++){
      range.setStart(node,i);
      range.setEnd(node,i+1);
      const char = range.getBoundingClientRect();
      letters.push({left:char.left-area.left, width:char.width});
    }
    const x = (i,u=0)=>round(letters[i].left+letters[i].width*u);
    const y = u=>round(top+cap*u);
    const dx = u=>round(cap*u);
    const mark = el.querySelector('img').getBoundingClientRect();
    const join = mark.right-area.left;
    const gap = x(en ? 3 : 4,.5);
    const start = (join+x(0))/2;
    const unit = Math.max(.69,cap/27);
    const svg = (layer,body)=>`<svg class="winter-${layer}" viewBox="0 0 ${area.width} ${area.height}" preserveAspectRatio="none" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
    const defs = tones.map(([light,core,shade],i)=>`
      <radialGradient id="${id}b${i}" cx=".43" cy=".42" r=".6">
        <stop stop-color="#fff"/><stop offset=".23" stop-color="${core}"/><stop offset=".7" stop-color="${light}"/><stop offset="1" stop-color="${shade}"/>
      </radialGradient>
      <radialGradient id="${id}h${i}">
        <stop stop-color="${core}"/><stop offset=".23" stop-color="${light}" stop-opacity=".64"/>
        <stop offset=".52" stop-color="${light}" stop-opacity=".22"/><stop offset="1" stop-color="${light}" stop-opacity="0"/>
      </radialGradient>`).join('');
    const light = ([X,Y,a,c,k=1],i)=>`
      <g transform="translate(${round(X)} ${y(Y)}) rotate(${a}) scale(${round(unit*k)})">
        <path d="M-1.45 -5.4h2.9l.45 3.5h-3.8Z" fill="#283530" stroke="#9c9a80" stroke-width=".35"/>
        <path d="M-1.5 -3.7h3" stroke="#b5a77b" stroke-width=".58"/>
        <circle class="halo" style="--lag:-${(i*1.33)%4}s" r="11.5" fill="url(#${id}h${c})"/>
        <path d="M-1.95 -2.5Q0 -3.2 1.95 -2.5C3.66 -.52 2.15 2.74 0 3.85C-2.15 2.74 -3.66 -.52 -1.95 -2.5Z" fill="url(#${id}b${c})"/>
        <path d="M-.76 -1.54Q-1.4 -.82 -.94 .17" stroke="#fff" stroke-width=".77" stroke-linecap="round" fill="none"/>
      </g>`;
    const cable=d=>`<path d="${d}" opacity=".44" stroke="#65746c" fill="none" stroke-width="${round(Math.max(.68,unit*.94))}" stroke-linecap="round"/>`;
    // Bulbs emerge at the edges of the strokes. The thread stays behind the letters.
    const points = [
      [start-.5,.86,25,0,1.15],
      [x(0,.76),1.10,-28,1],
      [x(2,.46),en ? -.085 : .155,163,2,1.04],
      [en?x(4,.92):x(5,.76),1.095,27,1,.94],
      [x(7,.46),en ? .13 : -.075,-146,3,1.06]
    ];
    const line=`M${join-2} ${y(.52)}
      Q${start} ${y(.79)} ${x(0,.53)} ${y(.91)}
      C${x(1,.21)} ${y(1.10)} ${x(1,.91)} ${y(.13)} ${x(2,.55)} ${y(en ? .06 : .29)}
      Q${gap-dx(.3)} ${y(.94)} ${gap} ${y(.92)}
      Q${gap+dx(.5)} ${y(.98)} ${x(en ? 4 : 5,.88)} ${y(.91)}
      Q${x(6,.36)} ${y(.80)} ${x(7,.34)} ${y(en ? .31 : .081)}`;
    const details='';
    const stars='';
    strand.innerHTML=svg('back',cable(line))+svg('front','<defs>'+defs+'</defs>'+details+points.map(light).join('')+stars);
  }
  function mount(el) {
    if (Date.now() >= until) return;
    const word = el===host?title:el.querySelector('.nbu-launch-name');
    if (!word) return;
    const strand = document.createElement('div');
    strand.className = 'winter-strand';
    strand.setAttribute('aria-hidden','true');
    if (el.classList.contains('hero-brand') || (el===host && getComputedStyle(el).position==='static')) el.classList.add('winter-anchor');
    el.classList.add('winter-host');
    el.append(strand);
    mounts.push([el,strand]);
    if(el!==host || !('ResizeObserver' in window)) draw(el,strand,word,el===host?'nbu-word-':'nbu-intro-');
    return strand;
  }

  let timer, observer, resize;
  function check() {
    clearTimeout(timer);
    const left=until-Date.now();
    if (left>0) {
      timer=setTimeout(check,Math.min(3600000,left));
      return;
    }
    observer?.disconnect();
    resize?.disconnect();
    for(const [el,strand] of mounts) {
      strand.remove();
      el.classList.remove('winter-anchor','winter-host');
    }
    style.remove();
    delete window.NbuWinter;
    removeEventListener('pageshow',check);
    removeEventListener('resize',redraw);
    removeEventListener('nbu-language-change',redraw);
    document.removeEventListener('visibilitychange',check);
  }
  const header=mount(host);
  function redraw() {
    if (header?.isConnected) draw(host,header,title,'nbu-word-');
  }
  if (header && 'ResizeObserver' in window) {
    resize=new ResizeObserver(redraw);
    resize.observe(host);
    resize.observe(title);
  } else addEventListener('resize',redraw);
  if (header && 'IntersectionObserver' in window) {
    observer=new IntersectionObserver(([e])=>header.classList.toggle('paused',!e.isIntersecting));
    observer.observe(host);
  }
  function detachIntro() {
    const index=mounts.findIndex(([el])=>el.classList.contains('nbu-launch-brand'));
    if (index>=0) mounts.splice(index,1);
  }
  window.NbuWinter={mount,detachIntro};
  addEventListener('nbu-language-change',redraw);
  addEventListener('pageshow',check);
  document.addEventListener('visibilitychange',check);
  check();
})();
