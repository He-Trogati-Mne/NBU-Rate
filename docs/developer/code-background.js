/* Decorative, bounded terminal stream. These snippets are text, never executed. */
(()=>{
  'use strict';
  const cols=[...document.querySelectorAll('.dev-code-column pre')];
  if(!cols.length)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const names=['rates','history','banks','converter','market','charts','settings','widgets','cache','currency','theme','regional'];
  const samples=[
    n=>`// ${n}.js :: NBU RATE`,
    n=>`import { normalize } from './${n}.js';`,
    n=>`const ${n} = new Map();`,
    n=>`async function load_${n}(source) {`,
    n=>`  const response = await fetch(source);`,
    n=>`  if (!response.ok) return null;`,
    n=>`  const data = await response.json();`,
    n=>`  return normalize(data);`,
    n=>`}`,
    n=>`const update = (value) => Number(value);`,
    n=>`export const ${n}State = { ready: true };`,
    n=>`  // sync ${n} / preserve user preferences`,
    n=>`  const timestamp = Date.now();`,
    n=>`  return { data, timestamp };`,
    n=>`  if (document.hidden) return;`,
    n=>`  const pair = base + '/' + quote;`,
    n=>`  const rate = Number(base) / Number(quote);`,
    n=>`  cache.set(key, Object.freeze(result));`,
    n=>`  render({ currency, amount, rate });`,
    n=>`  // ${n}: ready for next update`,
    n=>`  return Promise.resolve(state);`,
    n=>`  const theme = getStoredTheme();`,
    n=>`  if (signal.aborted) return;`,
    n=>`  const result = await readCache(key);`
  ];
  const states=cols.map((pre,i)=>{const text=document.createTextNode('');const cursor=document.createElement('span');cursor.className='dev-code-cursor';cursor.textContent='▌';pre.replaceChildren(text,cursor);return {pre,text,cursor,lines:[],seq:1000+i*239,step:i*7,part:'',pos:0};});
  let rows=38,timer=null;
  const makeLine=s=>{const n=names[Math.floor(s.step/samples.length)%names.length];const snippet=samples[s.step++%samples.length](n);return `${(s.seq++%65536).toString(16).toUpperCase().padStart(4,'0')}  ${snippet}`;};
  function paint(s){s.text.nodeValue=s.lines.join('\n')+'\n'+s.part.slice(0,s.pos);}
  function size(){rows=Math.max(12,Math.min(100,Math.ceil(innerHeight/(innerWidth<=600?19.25:21))-2));for(const s of states){while(s.lines.length>rows)s.lines.shift();while(s.lines.length<rows)s.lines.push(makeLine(s));if(!s.part)s.part=makeLine(s);paint(s);}}
  function tick(){for(const s of states){if(!s.pre.getClientRects().length)continue;s.pos=Math.min(s.part.length,s.pos+3+Math.floor(Math.random()*4));if(s.pos>=s.part.length){s.lines.push(s.part);if(s.lines.length>rows)s.lines.shift();s.part=makeLine(s);s.pos=0;}paint(s);}}
  function sync(){if(timer!==null){clearInterval(timer);timer=null;}if(!document.hidden&&!reduced.matches)timer=setInterval(tick,115);}
  size();sync();addEventListener('resize',size,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',sync);addEventListener('pagehide',()=>{if(timer!==null)clearInterval(timer);timer=null;});addEventListener('pageshow',sync);
})();
