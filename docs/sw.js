const CACHE_NAME = 'nbu-rate-202612181859';
const HISTORY_DISK_CACHE = 'nbu-rate-history-data-v1';

const MARKET_LOGOS = [
  './crypto-stocks/whitebit.svg',
  './crypto-stocks/binance.svg',
  './crypto-stocks/bybit.svg',
  './crypto-stocks/kraken.svg',
  './crypto-stocks/ibkr.svg',
  './crypto-stocks/trading212.svg',
  './crypto-stocks/investing.svg'
];
const MARKET_LOGO_URLS = new Set(MARKET_LOGOS.map(file => new URL(file, self.registration.scope).href));

const FILES = [
  "./usd-example.js?v=202612181859",
  "./ui/chrome.webp",
  "./ui/edge.webp",
  "./ui/firefox.webp",
  "./ui/usdt.webp",
  "./ui/brand.webp",
  "./ui/author.webp",
  "./home-feed-worker.js?v=202612180515",
  "./home.min.css?v=202612181859",
  "./chart-line.min.js?v=202612180515",

  "./flags/gb.png",
  "./flags/pl.png",
  "./flags/eu.png",
  "./flags/ua.png",
  "./flags/us.png",
  "./brand-lights.js?v=202612180515",
  "./banks/compare.min.js?v=202612181859",
  "./home-base.css?v=202612180101",
  "./exchange-guide.css?v=202612181859",

  "./uptime/status-scroll.js?v=202612160006",
  "./seo-content.js?v=202612160007",
  "./privacy/presence-preference.js?v=202612160005",
  "./site-nav.css?v=202612160005",
  "./uptime/",
  "./uptime/status.css?v=202612160006",
  "./uptime/status.js?v=202612160019",
  "./currency-directory.js?v=202612160004",
  "./cities/maps-links.js?v=202612160001",
  "./cities/branch-directory.js?v=202612160001",
  "./cities/exchanger-directory.js?v=202612160001",
  "./presence.js?v=202612160016",
  "./home-intro.js?v=202612180515",
  "./pwa-system-bars.js?v=67b245c7f411",
  ...MARKET_LOGOS,
  "./stock-logos/TSLA-color.svg",
  "./stock-logos/NVDA-color.svg",
  "./graphics/",
  "./browser-logos/firefox.webp",
  "./browser-logos/edge.webp",
  "./browser-logos/chrome.webp",
  "./calculators/",
  "./calculators/index.html",
  "./index.html",
  "./about/",
  "./about/index.html",
  "./nbu.webp",
  "./privacy/",
  "./403.html",
  "./500.html",
  "./503.html",
  "./developer/",
  "./developer/index.html",
  "./developer/favicon.ico",
  "./developer/avatar.webp",
  "./developer/icon-1.png",
  "./developer/icon-2.png",
  "./developer/icon-3.png",
  "./developer/icon-4.png",
  "./developer/icon-5.png",
  "./developer/icon-6.png",
  "./developer/icon-7.png",
  "./favicon/site.webmanifest",
  "./favicon/web-app-manifest-192x192.png",
  "./favicon/web-app-manifest-512x512.png",
  "./favicon/apple-touch-icon.png",
  "./favicon/favicon-16x16.png",
  "./favicon/favicon-32x32.png",
  "./favicon/favicon-96x96.png",
  "./favicon/favicon.ico",
  "./favicon/favicon.svg",
  "./favicon/browserconfig.xml",
  "./manifest.webmanifest",
  "./manifest-android.webmanifest",
  "./stock-logos.json",
  "./crypto-logos.json",
  "./404.html",
  "./offline.html",
  "./about/about.css?v=202612160012",

  "./bank-list.js?v=a7805f9461bd",
  "./cache-recovery.css?v=387f58710257",
  "./cache-recovery.js?v=d1e7c41d6a4e",
  "./calculators/base.css?v=202612160004",
  "./calculators/calculators.js?v=aaf71611405e",
  "./calculators/interface.css?v=6f42da5a9afd",
  "./calculators/qr-library.js?v=19b70109acc6",
  "./calculators/qr-payment.js?v=9980c54dcaa7",
  "./calculators/select-controls.js?v=8e896ce83e16",
  "./calculators/tax-engine.js?v=52fccd8b5580",
  "./calculators/tax-rates.js?v=e984ff69cd82",
  "./chart-fallback.js?v=d69c8dc9c59f",
  "./chart.umd.min.js?v=e9b0f8751060",
  "./cities/settlements.css?v=c67d9cd0f0f4",
  "./cities/settlements.js?v=202612160001",
  "./company-profiles.css?v=026ff1a8f5d9",
  "./company-profiles.js?v=d7ca9e4c36b0",
  "./developer/code-background.css?v=202612160014",
  "./developer/code-background.js?v=08d905af83e4",
  "./developer/interface.css?v=b44baa00f3a8",
  "./developer/layout.css?v=2b5810b5617d",
  "./extension-preview.js?v=1169b641b9ff",
  "./graphics/graphics-tabs.js?v=90b6b3471579",
  "./graphics/widgets-builder.css?v=884e419326f3",
  "./graphics/widgets-builder.js?v=1183371a19c3",
  "./home-interface.css?v=56b40de268b0",
  "./home-lite.css?v=b162441df41b",
  "./home-lite.js?v=202612180515",
  "./local-stock-map.js?v=202612181859",
  "./logo-catalog.js?v=202612181859",
  "./market-data.js?v=d258fbc130a2",
  "./market-page.js?v=202612160008",
  "./market-pages.css?v=fd3f5f7138a2",
  "./nbu-app.min.js?v=202612181859",
  "./original-crypto-map.js?v=202612181859",
  "./page-settings-init.js?v=4bff39f713b6",
  "./page-settings.js?v=7d44823c76c7",
  "./portal.js?v=202612180515",
  "./regional.css?v=9b6169035e76",
  "./regional.js?v=202612160001",
  "./secondary-brand.css?v=cb05e26f2649",
  "./select-ui.js?v=202612180515",
  "./shared-footer.css?v=202612160003",
  "./shared-footer.js?v=202612160003",
  "./site-scrollbars.css?v=d6781013fcc8",
  "./site-shell.css?v=2acba663dcac",
  "./site-update.js?v=ea49a58e1d65",
  "./stock-chart.js?v=6e284326b4a6",
  "./stocks-home.js?v=202612180515",
  "./stocks/mobile.css?v=fe35846e0107",
  "./uah-compat.js?v=b243d484b5ef",
  "./ui-translations.js?v=e9694ee16fc0",
  "./widget/widget.css?v=bdf4d0122d5c",
  "./widget/widget.js?v=cf85bca05233",
];

const STATIC_ASSETS = new Set(FILES.filter(file => /\.(?:css|js)\?v=[a-f0-9]{12}$/.test(file)).map(file => new URL(file, self.registration.scope).href));

// Only the start screen and offline fallback are installed eagerly.
// Section-specific assets are cached when requested.
const SHELL = new Set([
  './usd-example.js',
  './ui/chrome.webp',
  './ui/edge.webp',
  './ui/firefox.webp',
  './ui/usdt.webp',
  './ui/brand.webp',
  './ui/author.webp',
  './home-feed-worker.js',

  './brand-lights.js',
  './cache-recovery.js',
  './chart-fallback.js',
  './company-profiles.css',
  './crypto-logos.json',
  './extension-preview.js',
  './favicon/web-app-manifest-192x192.png',
  './favicon/web-app-manifest-512x512.png',
  './flags/eu.png',
  './flags/gb.png',
  './flags/pl.png',
  './flags/ua.png',
  './flags/us.png',
  './home.min.css',
  './home-intro.js',
  './home-lite.js',
  './local-stock-map.js',
  './logo-catalog.js',
  './manifest-android.webmanifest',
  './manifest.webmanifest',
  './nbu-app.min.js',
  './nbu.webp',
  './offline.html',
  './original-crypto-map.js',
  './portal.js',
  './presence.js',
  './pwa-system-bars.js',
  './select-ui.js',
  './seo-content.js',
  './shared-footer.js',
  './site-update.js',
  './stock-logos.json',
  './stocks-home.js',
  './uah-compat.js',
  './ui-translations.js',
]);
const STATIC_PATHS = new Set([...STATIC_ASSETS,...SHELL].map(file => new URL(file,self.registration.scope).pathname));
const OFFLINE_URL = new URL('./index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shell = await fetch(OFFLINE_URL, {cache: 'reload'});
    if (!shell.ok || !/text\/html/i.test(shell.headers.get('content-type') || '')) {
      throw new Error('Cannot install PWA: new index.html unavailable');
    }
    await cache.put(OFFLINE_URL, shell);
    await Promise.allSettled(FILES.filter(file => SHELL.has(file.split('?')[0])).map(async file => {
      const url = new URL(file, self.registration.scope);
      const versioned = STATIC_ASSETS.has(url.href);
      const response = await fetch(url, {cache: versioned ? 'force-cache' : 'no-cache', priority:'low'});
      if (response.ok) await cache.put(url.href, response);
    }));
    for (const path of ['./home.min.css', './nbu-app.min.js', './offline.html']) {
      const name = FILES.find(file => file.split('?')[0] === path);
      if (!name || !(await cache.match(new URL(name,self.registration.scope).href))) {
        throw new Error('Incomplete offline installation: ' + path);
      }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key =>
      key.startsWith('nbu-rate-') && key !== CACHE_NAME && key !== HISTORY_DISK_CACHE
    ).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (url.pathname.startsWith("/api/")) { event.respondWith(fetch(request,{cache:"no-store"})); return; }
  if (url.searchParams.has('_nbu_recovery')) {
    event.respondWith(fetch(request, {cache:'no-store'}));
    return;
  }
  if (MARKET_LOGO_URLS.has(url.href) && request.mode !== 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request, {cache: 'no-cache'});
        if (response.ok && /image\/svg\+xml/i.test(response.headers.get('content-type') || '')) {
          await cache.put(url.href, response.clone()).catch(() => {});
        }
        return response;
      } catch (_) {
        return (await cache.match(url.href)) || Response.error();
      }
    })());
    return;
  }
  if (request.mode !== 'navigate' && (STATIC_PATHS.has(url.pathname) || /\/(?:bank|flags|stock-logos|crypto-logos|crypto-stocks)\//.test(url.pathname))) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const immutable = STATIC_ASSETS.has(url.href) || /\/(?:bank\/optimized|flags)\//.test(url.pathname);
      if (immutable) { const hit = await cache.match(request); if (hit) return hit; }
      try {
        const response = await fetch(request, {cache:'no-cache'});
        if (response.ok) await cache.put(request,response.clone());
        return response;
      } catch (_) { return (await cache.match(request)) || Response.error(); }
    })());
    return;
  }
  if (request.mode !== 'navigate') return;
  const root = new URL('./', self.registration.scope);
  if (url.pathname !== root.pathname && url.pathname !== new URL(OFFLINE_URL).pathname) {
    event.respondWith((async()=>{try{return await fetch(request, {cache: 'no-cache'})}catch(_){const cache=await caches.open(CACHE_NAME);return (await cache.match(new URL('./offline.html',self.registration.scope).href))||Response.error()}})());return;
  }
  event.respondWith((async () => {
    try {
      const response = await fetch(request, {cache: 'no-cache'});
      if (response.ok) {
        const copy = response.clone();
        await caches.open(CACHE_NAME).then(cache => cache.put(OFFLINE_URL, copy)).catch(() => {});
      }
      return response;
    } catch (_) {
      const cache = await caches.open(CACHE_NAME);
      return (await cache.match(OFFLINE_URL)) || Response.error();
    }
  })());
});
