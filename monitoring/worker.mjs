import {DurableObject} from 'cloudflare:workers';
const SITE='https://nbu-rate.info', path='/api/nbu-status', TTL=300, CHECK=300, RETAIN=86400;
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store, max-age=0','x-content-type-options':'nosniff'}});
export default {
 async fetch(request,env){
   const url=new URL(request.url);if(url.pathname!==path)return new Response('Not found',{status:404});
   if(!['GET','POST','DELETE'].includes(request.method))return json({error:'Method not allowed'},405);
   if(request.method!=='GET'){
    if(request.headers.get('origin')!==SITE&&request.headers.get('origin')!=='https://www.nbu-rate.info')return json({error:'Origin not allowed'},403);
    if(Number(request.headers.get('content-length')||0)>128)return json({error:'Too large'},413);
    const content=await request.text();if(content.length>128)return json({error:'Too large'},413);
    let id;try{id=JSON.parse(content).id}catch{return json({error:'Invalid body'},400)}
    if(typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))return json({error:'Invalid ID'},400);
    return env.STATUS.getByName('global').fetch('https://internal/presence',{method:request.method,body:JSON.stringify({id})});
   }
   return env.STATUS.getByName('global').fetch('https://internal/status');
 },
 async scheduled(event,env,ctx){
   ctx.waitUntil((async()=>{let ok=0,latencyMs=null;const start=Date.now();try{
     const r=await fetch(SITE+'/?uptime_check='+event.scheduledTime,{cache:'no-store',redirect:'follow',signal:AbortSignal.timeout(12000)});const body=await r.text();ok=r.ok&&body.includes('id="current-rates"')?1:0;latencyMs=Date.now()-start;
   }catch{latencyMs=Date.now()-start}
   await env.STATUS.getByName('global').fetch('https://internal/check',{method:'POST',body:JSON.stringify({ts:Math.floor(event.scheduledTime/1000/CHECK)*CHECK,ok,latencyMs})});
   })());
 }
};
export class StatusStore extends DurableObject {
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS presence (id TEXT PRIMARY KEY, seen INTEGER NOT NULL)');this.sql.exec('CREATE INDEX IF NOT EXISTS presence_seen ON presence(seen)');this.sql.exec('CREATE TABLE IF NOT EXISTS checks (ts INTEGER PRIMARY KEY, ok INTEGER NOT NULL, latencyMs INTEGER)');}
 async fetch(req){
   const p=new URL(req.url).pathname,now=Math.floor(Date.now()/1000);
   this.sql.exec('DELETE FROM presence WHERE seen < ?',now-TTL);
   this.sql.exec('DELETE FROM checks WHERE ts < ?',now-RETAIN);
   if(p==='/presence'){
     const {id}=await req.json();
     if(req.method==='DELETE')this.sql.exec('DELETE FROM presence WHERE id=?',id);
     else this.sql.exec('INSERT INTO presence(id,seen) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET seen=excluded.seen WHERE excluded.seen-presence.seen>=30',id,now);
     return json({ok:true});
   }
   if(p==='/check'){const {ts,ok,latencyMs}=await req.json();this.sql.exec('INSERT OR REPLACE INTO checks VALUES (?,?,?)',ts,ok,latencyMs);return json({ok:true})}
   if(p==='/status'){const online=this.sql.exec('SELECT COUNT(*) AS n FROM presence WHERE seen>=?',now-TTL).one().n;const checks=this.sql.exec('SELECT ts,ok,latencyMs FROM checks ORDER BY ts').toArray();return json({schemaVersion:1,checkedAt:new Date().toISOString(),online,checks})}
   return json({error:'Not found'},404);
 }
}