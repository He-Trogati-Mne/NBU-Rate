(() => {
'use strict';
const DATA_URL='./__nbu-crypto-snapshot';
let cryptoCoins=[],cryptoUpdatedAt=0;
const DATA          = 'https://raw.githubusercontent.com/He-Trogati-Mne/nbu-rate-data/main/data';
const DATA_JSDELIVR = 'https://cdn.jsdelivr.net/gh/He-Trogati-Mne/nbu-rate-data@main/data';
const COINGECKO_FALLBACK = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,tether,binancecoin,solana,usd-coin,ripple,cardano,dogecoin,avalanche-2,tron,the-open-network,chainlink,polkadot,litecoin,dai,wrapped-bitcoin,uniswap,near,aptos,arbitrum,optimism,sui,stellar&order=market_cap_desc&per_page=25&page=1&sparkline=true&price_change_percentage=24h';
const HIDDEN_CRYPTO=new Set(['SHIB']);
const REQUEST_TIMEOUT=30000;
async function fetchWithTimeout(url, timeout, retries = 2, cacheMode = 'no-store') {
    let lastErr;
    for (let attempt = 0; attempt <= retries; attempt++) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeout);
        try {
            const res = await fetch(url, { signal: controller.signal, cache: cacheMode });
            clearTimeout(timer);
            if (!res.ok && res.status >= 500) throw new Error('HTTP ' + res.status);
            return res;
        } catch (e) {
            clearTimeout(timer);
            lastErr = e;
            if (attempt < retries) await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
        }
    }
    throw lastErr;
}
function dataTimestamp(value) {
    if (typeof value === 'number') return Number.isFinite(value) && value > 0 ? value : 0;
    const ms = Date.parse(value || '');
    return Number.isFinite(ms) ? ms : 0;
}

async function fetchFeedCandidates(name, timeout = 12000) {
    const urls = [`${DATA}/${name}.json`, `${DATA_JSDELIVR}/${name}.json`];
    const read = async url => {
        try {
            const res = name === 'crypto'
                ? await fetchWithTimeout(url, Math.min(timeout, 8000), 0, 'no-cache')
                : await fetchWithTimeout(`${url}?t=${Date.now()}`, timeout, 0);
            return res.ok ? await res.json() : null;
        } catch (_) { return null; }
    };
    if (name === 'crypto') {
        const primary = await read(urls[0]);
        const stamp = dataTimestamp(primary?.updatedAt);
        const coins = coinsOf(primary);
        const previous = cryptoCoins;
        const coverage = new Map(coins.map(c => [c.symbol, c]));
        // Fresh, usable primary data avoids downloading a second large JSON.
        // If a previous coin or history is missing, keep the original merge fallback.
        const complete = coins.length > 0 && coins.some(c => c.symbol === 'BTC') &&
            coins.some(c => c.symbol === 'USDT') && coins.every(c => Object.keys(c.history).length >= 2) &&
            previous.every(c => coverage.has(c.symbol) &&
                Object.keys(coverage.get(c.symbol).history).length >= Object.keys(c.history).length);
        if (complete && stamp >= cryptoUpdatedAt && Date.now()-stamp <= 35*60*1000 && stamp <= Date.now()+60000) return [primary];
        return [primary, await read(urls[1])].filter(x => x && typeof x === 'object');
    }
    const results = await Promise.all(urls.map(read));
    return results.filter(x => x && typeof x === 'object');
}
function chooseNewest(candidates) {
    return candidates.reduce((best, next) => !best || next.updatedAt > best.updatedAt ? next : best, null);
}
function normalizeCryptoData(raw) {
    if (!raw) return [];
    let list = [];
    if (Array.isArray(raw)) {
        list = raw;
    } else if (typeof raw === 'object') {
        if (Array.isArray(raw.data?.coins)) list = raw.data.coins;
        else if (Array.isArray(raw.data)) list = raw.data;
        else if (Array.isArray(raw.coins)) list = raw.coins;
        else if (Array.isArray(raw.rates)) list = raw.rates;
        else if (raw.data && typeof raw.data === 'object') {
            list = Object.entries(raw.data).map(([key, val]) =>
                (val && typeof val === 'object') ? { symbol: val.symbol || key, name: val.name || key, ...val } : null
            ).filter(Boolean);
        } else {
            list = Object.entries(raw).map(([key, val]) =>
                (val && typeof val === 'object') ? { symbol: val.symbol || key, name: val.name || key, ...val } : null
            ).filter(Boolean);
        }
    }
    return list.map(c => {
        if (!c || typeof c !== 'object') return null;
        const sym = String(c.symbol || c.code || '').toUpperCase();
        if (!sym || HIDDEN_CRYPTO.has(sym)) return null;
        const price = Number(c.current_price ?? c.price ?? c.usd ?? c.rate ?? 0);
        const change24h = Number(c.price_change_percentage_24h ?? c.change24h ?? c.usd_24h_change ?? 0) || 0;
        const hist = {};
        if (Array.isArray(c.sparkline_in_7d?.price)) {
            const now = Date.now();
            c.sparkline_in_7d.price.forEach((p, i) => {
                const d = new Date(now - (c.sparkline_in_7d.price.length - i) * 3600 * 1000).toISOString().slice(0, 10);
                const numVal = Number(p);
                if (!isNaN(numVal)) hist[d] = numVal;
            });
        }
        if (c.history && typeof c.history === 'object') {
            Object.entries(c.history).forEach(([k, v]) => {
                const numVal = Number(v);
                if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(numVal) && numVal > 0) hist[k] = numVal;
            });
        }
        return {
            symbol: sym,
            name: c.name || sym,
            image: c.image || null,
            price,
            change24h,
            history: hist
        };
    }).filter(c => c && !isNaN(c.price) && c.price > 0);
}


const normalized = new WeakMap();
function coinsOf(raw) {
    if (!raw || typeof raw!=='object') return [];
    if (!normalized.has(raw)) normalized.set(raw,normalizeCryptoData(raw));
    return normalized.get(raw);
}
async function refresh(legacy, emit) {
  let cache;
  try { cache=await caches.open('nbu-rate-history-data-v1'); } catch {}
  if(!cryptoCoins.length){
    let cached;
    try {cached=await (await cache.match(DATA_URL))?.json();}catch{}
    if (!cached && legacy) { try {cached=JSON.parse(legacy);}catch{} }
    if (cached?.data) {
      cryptoCoins=coinsOf(cached.data);
      cryptoUpdatedAt=dataTimestamp(cached.updatedAt);
      if (cryptoCoins.length) emit({type:'quotes',coins:cryptoCoins.map(({history,...quote})=>quote),updatedAt:cryptoUpdatedAt});
    }
  }
const feeds = await fetchFeedCandidates('crypto');
const candidates = feeds.map(raw => ({raw, updatedAt:dataTimestamp(raw.updatedAt), historyAt:dataTimestamp(raw.historyCheckedAt), normalized:coinsOf(raw)})).filter(x => x.normalized.length);
const best = chooseNewest(candidates);
if (best) {

    const previous = cryptoCoins;
    const historyBySymbol = new Map();
    const addHistory = coins => coins.forEach(c => {
        const prior = historyBySymbol.get(c.symbol) || {};
        historyBySymbol.set(c.symbol, Object.assign(prior,c.history));
    });
    addHistory(previous);
    [...candidates].sort((a,b)=>(a.historyAt || a.updatedAt)-(b.historyAt || b.updatedAt)).forEach(x=>addHistory(x.normalized));
    const quoteBase = !cryptoCoins.length || best.updatedAt >= cryptoUpdatedAt ? best.normalized : cryptoCoins;
    const quoteDate = new Date(Math.max(cryptoUpdatedAt || 0,best.updatedAt || 0)).toISOString().slice(0,10);
    cryptoCoins = quoteBase.map(c=>{
        const history = historyBySymbol.get(c.symbol);
        if (c.history?.[quoteDate] > 0) history[quoteDate] = c.history[quoteDate];
        return {...c,history};
    });
    cryptoUpdatedAt = Math.max(cryptoUpdatedAt || 0,best.updatedAt);
    if (cache) {
        try {
            const text=JSON.stringify({updatedAt:cryptoUpdatedAt,data:{coins:cryptoCoins}});
            await cache.put(DATA_URL,new Response(text,{headers:{'Content-Type':'application/json'}}));
            emit({type:'saved'});
        } catch {}
    }
} else if (!cryptoCoins.length) {
    const res = await fetchWithTimeout(COINGECKO_FALLBACK, REQUEST_TIMEOUT, 0);
    if (res.ok) cryptoCoins = normalizeCryptoData(await res.json());
}
if (!cryptoCoins.length) throw new Error('Empty crypto data');

  // Keep deserialization tasks short, even for a multi-year archive.
  for(const coin of cryptoCoins) emit({type:'coin',coin});
  emit({type:'done',updatedAt:cryptoUpdatedAt});
}
if (typeof document !== 'undefined') {
    window.nbuRefreshCrypto=refresh;
} else {
    self.onmessage=async ({data})=>{
        try {
            if(data.type==='history'){
                const obj=JSON.parse(new TextDecoder().decode(data.buffer));
                const days=Object.keys(obj.data || {});
                for(let i=0;i<days.length;i+=240){
                    const rows={};
                    for(const day of days.slice(i,i+240)) rows[day]=obj.data[day];
                    self.postMessage({type:'rows',rows});
                }
                self.postMessage({type:'done',timestamp:obj.timestamp,formatVersion:obj.formatVersion});
            }else await refresh(data.legacy,msg=>self.postMessage(msg));
        }catch(e){self.postMessage({type:'error',message:e.message});}
    };
}
})();
