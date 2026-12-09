const DEFAULT_SELECTED = ['USD', 'EUR', 'GBP', 'PLN', 'CNY'];
const AUTO_REFRESH_MS = 30 * 60 * 1000;
const MIN_FETCH_GAP_MS = 30 * 60 * 1000;
const DELTA_THRESHOLD = 1e-9;
const HISTORY_KEY = 'ratesHistory';
const HISTORY_KEEP_DAYS = 30;

let currentLang = 'uk';
let currentSource = 'nbu';

document.addEventListener('DOMContentLoaded', async () => {
  currentLang = await getLanguage();
  applyTranslations(currentLang);

  const { theme = 'system' } = await chrome.storage.sync.get('theme');
  await applyThemeValue(theme);

  await applyPopupDesign();

  await applyA11y(await getA11y());

  const { rateSource = 'nbu' } = await chrome.storage.sync.get('rateSource');
  currentSource = rateSource;
  highlightSource();

  document.querySelectorAll('#source-switch button').forEach(btn => {
    btn.addEventListener('click', async () => {
      currentSource = btn.dataset.source;
      highlightSource();
      try { await chrome.storage.sync.set({ rateSource: currentSource }); } catch (e) {}
      fetchRates(true);
    });
  });

  fetchRates();

  const settings = document.getElementById('settings-dialog');
  const frame = document.getElementById('settings-frame');
  document.getElementById('open-settings').addEventListener('click', () => {
    if (settings.open) return;
    document.getElementById('settings-title').textContent = t('options_title', currentLang);
    frame.title = t('options_title', currentLang);
    frame.src = 'options.html?popup=1';
    settings.showModal();
  });
  document.getElementById('settings-close').addEventListener('click', () => settings.close());
  settings.addEventListener('close', () => {
    frame.removeAttribute('src');
    document.getElementById('open-settings').focus();
  });
  window.addEventListener('message', event => {
    if (event.source === frame.contentWindow && event.data === 'nbu-close-settings') settings.close();
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change',async()=>{const {theme='system'}=await chrome.storage.sync.get('theme');if(theme==='system')await applyThemeValue(theme);});
  setInterval(() => fetchRates(true), AUTO_REFRESH_MS);

  chrome.storage.onChanged.addListener(async (changes, area) => {
    if (area === 'sync') {
      if (changes.theme) { await applyThemeValue(changes.theme.newValue); }
      if (changes.currencies) fetchRates(true);
      if (changes.showPreciseRate) fetchRates(true);
      if (changes.popupDesign || changes.classicDesign) {
        await applyPopupDesign();
       
        fetchRates(true);
      }
      if (changes.rateSource) {
        currentSource = changes.rateSource.newValue || 'nbu';
        highlightSource();
        fetchRates(true);
      }
      if (changes.language) {
        currentLang = changes.language.newValue;
        applyTranslations(currentLang);
        document.getElementById('settings-title').textContent = t('options_title', currentLang);
       
        fetchRates(true);
      }
      if (changes.a11y) await applyA11y(changes.a11y.newValue);
    }
    if (area === 'local' && currentSource !== 'nbu' && changes[`cachedAt_${currentSource}`]) {
      fetchRates();
    }
    if (area === 'local' && changes.customColors) {
      const { theme } = await chrome.storage.sync.get('theme');
      if (theme === 'custom') applyCustomColors(changes.customColors.newValue);
    }
  });
});

async function applyPopupDesign() {
  const s=await chrome.storage.sync.get(['popupDesign','classicDesign']);
  const mode=['flow','modern','legacy','classic'].includes(s.popupDesign)?s.popupDesign:(s.classicDesign?'classic':'flow');
  document.body.dataset.design=mode;
  document.body.classList.toggle('classic-mode',mode==='classic');
  document.body.classList.toggle('legacy-mode',mode==='legacy');
}

function highlightSource() {
  document.body.dataset.source = currentSource;
  document.querySelectorAll('#source-switch button').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.source === currentSource);
  });
}

async function loadHistory() {
  try {
    const { [HISTORY_KEY]: h = {} } = await chrome.storage.local.get(HISTORY_KEY);
    return h || {};
  } catch (e) { return {}; }
}

function toISODate(dateStr) {
  if (!dateStr) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(dateStr);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;

  const d = new Date(dateStr);
  if (!isNaN(d)) {
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  return dateStr;
}

async function saveToday(todayDate, rates) {
  if (!todayDate) return;
  const key = toISODate(todayDate);
  if (!key) return;

  const history = await loadHistory();
  history[key] = { ...history[key] };
  rates.forEach(r => {
    if (r && r.rate != null && r.cc) history[key][r.cc] = r.rate;
  });
  const sorted = Object.keys(history).sort();
  while (sorted.length > HISTORY_KEEP_DAYS) delete history[sorted.shift()];
  await chrome.storage.local.set({ [HISTORY_KEY]: history });
}

function previousRateDate(todayDate) {
  const todayKey = toISODate(todayDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKey || '')) return null;
  const date = new Date(`${todayKey}T00:00:00Z`);
  if (!Number.isFinite(date.getTime())) return null;
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function getPreviousRates(history, todayDate) {
  const date = previousRateDate(todayDate);
  return date ? history[date] || {} : {};
}

const historicalRequests = new Map();
async function ensurePreviousRates(todayDate, rates) {
  return false; // Web preview: no separate network request.

  const date = previousRateDate(todayDate);
  if (!date) return false;
  const history = await loadHistory();
  if (rates.every(r => !validRate(r.rate) || validRate(history[date]?.[r.cc]))) return false;
  if (historicalRequests.has(date)) return historicalRequests.get(date);
  const pending = (async () => {
    const key = 'nbuHistoryAttempt';
    const saved = (await chrome.storage.local.get(key))[key];
    if (saved?.date === date && Date.now() - saved.at < 30 * 60 * 1000) return false;
    await chrome.storage.local.set({[key]:{date,at:Date.now()}});
    try {
      const url = new URL('https://bank.gov.ua/NBUStatService/v1/statdirectory/exchangeNew');
      url.searchParams.set('date', date.replace(/-/g, ''));
      url.searchParams.set('json', '');
      const res = await fetch(url, {cache:'no-store', signal:AbortSignal.timeout(12000)});
      if (!res.ok) return false;
      const rows = await res.json();
      if (!Array.isArray(rows)) return false;
      const previous = rows.filter(r => r && toISODate(r.exchangedate) === date && /^[A-Z]{3}$/.test(r.cc) && validRate(r.rate));
      if (!previous.length) return false;
      await saveToday(date, previous);
      return true;
    } catch (err) { console.warn('[NBU Rate history]', err); return false; }
  })();
  historicalRequests.set(date, pending);
  try { return await pending; } finally { historicalRequests.delete(date); }
}

const PRIORITY_CODES = ['USD','EUR','GBP','PLN','CNY','ZAR','CHF','JPY','CAD','AUD','TRY','SEK','NOK','DKK','CZK','HUF','RON','ILS','KRW','SGD','HKD','NZD','MXN','INR','GEL','XDR','XAU','XAG','XPT','XPD'];
const priorityIndex = code => { const i = PRIORITY_CODES.indexOf(code); return i === -1 ? 999 : i; };

function isValidRates(rates) {
  return Array.isArray(rates) &&
         rates.length > 0 &&
         rates.some(item => item && typeof item === 'object' && typeof item.cc === 'string' && item.cc);
}

let renderGeneration = 0;
async function fetchRates() {
  const gen = ++renderGeneration;
  const source = currentSource;
  const lang = currentLang;
  const content = document.getElementById('content');
  const updatedEl = document.getElementById('updated');
  const {currencies = DEFAULT_SELECTED} = await chrome.storage.sync.get('currencies');
  const selected = Array.isArray(currencies) && currencies.length ? currencies : DEFAULT_SELECTED;
  const snapshot = await rateSnapshot(source, lang);
  if (gen !== renderGeneration || source !== currentSource) return;
  if (!snapshot.rates.length) { content.textContent = t('error_no_data', lang); updatedEl.textContent = ''; return; }
  await renderRates(snapshot.rates, selected, content, updatedEl, gen, snapshot.previous);
  if (gen !== renderGeneration) return;
  if (source === 'nbu') {
    const effectiveDate = snapshot.rates.find(r => r.date)?.date;
    ensurePreviousRates(effectiveDate, snapshot.rates).then(changed => {
      if (changed && gen === renderGeneration && currentSource === 'nbu') fetchRates();
    }).catch(err => console.warn('[NBU Rate history]',err));
  }
  const locale = lang;
  const date = snapshot.at ? new Date(snapshot.at).toLocaleString(locale) : '—';
  if(snapshot.demo){updatedEl.textContent = lang==='uk'?'Демонстраційні курси':'Sample rates';return;}
  updatedEl.textContent += ` · ${lang === 'uk' ? 'Дані отримано' : 'Fetched'}: ${date}${snapshot.stale ? (lang === 'uk' ? ' · кеш' : ' · cached') : ''}`;
}

// Preserve the displayed order separately for each source. Only swap two slots.
function canPromoteRate(entry, source) {
  if (!entry) return false;
  return source === 'nbu' ? validRate(entry.item.rate) :
    ['USD','EUR'].includes(entry.item.cc) && entry.hasBS && validRate(entry.item.buy) && validRate(entry.item.sell);
}
function orderFeaturedRates(entries, source, saved, modern = false) {
  const remaining = [...entries];
  const ordered = [];
  for (const code of Array.isArray(saved) ? saved : []) {
    const i = remaining.findIndex(e => e.item.cc === code);
    if (i >= 0) ordered.push(remaining.splice(i, 1)[0]);
  }
  if (!ordered.length) {
    const priority = modern ? ['USD','EUR','PLN'] : ['USD'];
    for (const code of priority) {
      const i = remaining.findIndex(e => e.item.cc === code);
      if (i >= 0) ordered.push(remaining.splice(i, 1)[0]);
    }
  }
  ordered.push(...remaining);
  if (!canPromoteRate(ordered[0], source)) {
    const i = ordered.findIndex(e => canPromoteRate(e, source));
    if (i > 0) [ordered[0],ordered[i]] = [ordered[i],ordered[0]];
  }
  return ordered;
}
function swapFeaturedRate(ordered, code, source) {
  const i = ordered.findIndex(e => e.item.cc === code);
  if (i <= 0 || !canPromoteRate(ordered[i], source)) return null;
  const next = [...ordered];
  [next[0], next[i]] = [next[i], next[0]];
  return next.map(e => e.item.cc);
}

async function renderRates(rates, selected, content, updatedEl, gen, previousBankSnapshot = null) {
  const safeRates = (Array.isArray(rates) ? rates : []).filter(
    item => item && typeof item === 'object' && typeof item.cc === 'string' && item.cc
  );

  const sourceRows = currentSource==='nbu' ? [...safeRates,...SPECIAL_CODES.filter(cc=>!safeRates.some(r=>r.cc===cc)).map(cc=>({cc,rate:null,name:t(cc,currentLang)}))] : safeRates;
  let filtered = sourceRows
    .filter(item => selected.includes(item.cc))
    .sort((a, b) => selected.indexOf(a.cc) - selected.indexOf(b.cc));

  if (filtered.length === 0) {
    const PRIORITY = ['USD','EUR','GBP','PLN','CNY','CHF','JPY'];
    filtered = safeRates.slice().sort((a, b) => {
      const ai = PRIORITY.indexOf(a.cc);
      const bi = PRIORITY.indexOf(b.cc);
      if (ai === -1 && bi === -1) {
        return String(a.cc || '').localeCompare(String(b.cc || ''));
      }
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }

  if (filtered.length === 0) {
    const msg = currentSource === 'mono'
      ? t('error_mono_empty', currentLang)
      : t('error_no_data', currentLang);
    content.innerHTML = `<div class="error">${msg}</div>`;
    return 0;
  }

  const { showPreciseRate = false } = await chrome.storage.sync.get('showPreciseRate');
  const decimals = showPreciseRate ? 4 : 2;

  const isNBU = currentSource === 'nbu';
  const todayDate = safeRates.find(r => r.date)?.date || null;

  const history = isNBU ? await loadHistory() : {};
  const prevRates = isNBU ? getPreviousRates(history, todayDate) : {};
  const previousBank = new Map((previousBankSnapshot?.rates || []).map(row => [row.cc, row]));
  const bankDelta = (item, field) => {
    const before = previousBank.get(item.cc)?.[field];
    const now = item[field];
    if (!validRate(now) || !validRate(before)) return null;
    const delta = now - before;
    return Math.abs(delta) <= DELTA_THRESHOLD ? 0 : delta;
  };
  const bankBadge = (item, field) => {
    if (!validRate(item[field])) return '';
    const delta = bankDelta(item, field);
    return changeBadge(delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat', delta, currentLang, true);
  };

  const formatRate = n => Number.isFinite(n) ? new Intl.NumberFormat(currentLang, {minimumFractionDigits:decimals,maximumFractionDigits:decimals}).format(n) : '—';
  let lastDate = null;

  const entries = filtered.map(item => {
    const name = item.name || t(item.cc, currentLang) || item.cc;
    const hasBS = item.hasBuySell && (item.buy != null || item.sell != null);

    let direction = 'flat';
    let delta = null;
    const value = hasBS ? (item.buy ?? item.sell ?? item.rate) : item.rate;

    if (value != null && !hasBS) {
      const prev = prevRates[item.cc];
      delta = isNBU ? (validRate(value) && validRate(prev) ? value - prev : null) : bankDelta(item, 'rate');
      if (delta != null) {
        if (delta > DELTA_THRESHOLD) direction = 'up';
        else if (delta < -DELTA_THRESHOLD) direction = 'down';
        else { direction = 'flat'; delta = 0; }
      }
    }

    const showBadge = !hasBS && validRate(value);
    if (item.date && !lastDate) lastDate = item.date;

    return { item, name, hasBS, direction, delta, value, showBadge };
  });

  const source = currentSource;
  const design = document.body.dataset.design;
  const featured = design === 'flow' || design === 'modern';
  const orderKey = `featuredOrder_${source}`;
  const saved = featured ? (await chrome.storage.local.get(orderKey))[orderKey] : null;
  const ordered = featured ? orderFeaturedRates(entries, source, saved, design === 'modern') : entries;
  const promoteAttrs = entry => featured && canPromoteRate(entry, source)
    ? ` data-promote-rate="${entry.item.cc}" role="button" tabindex="0" aria-label="${entry.item.cc} / UAH"` : '';

  const rowHtml = entry => {
    const { item, name, hasBS, direction, delta, showBadge } = entry;
    let valueHtml = '';
    let rowClass = '';

    if (hasBS) {
      rowClass = 'with-bs';
      const buyStr  = item.buy  != null ? formatRate(item.buy)  : '—';
      const sellStr = item.sell != null ? formatRate(item.sell) : '—';
      valueHtml = `
        <div class="bs-cell">
          <span class="bs-label">${t('buy_label', currentLang)}</span>
          <span class="bs-val buy">${buyStr}</span>
          ${bankBadge(item, 'buy')}
        </div>
        <div class="bs-cell">
          <span class="bs-label">${t('sell_label', currentLang)}</span>
          <span class="bs-val sell">${sellStr}</span>
          ${bankBadge(item, 'sell')}
        </div>
      `;
    } else {
      const rateStr = item.rate != null ? formatRate(item.rate) : '—';
      const rateClass = direction === 'up' ? 'up' : direction === 'down' ? 'down' : 'flat';
      valueHtml = `
        <div class="rate-right">
          <span class="rate-value ${rateClass}">${rateStr}${rateStr==='—'?'':' ₴'}</span>
          ${showBadge ? changeBadge(direction, delta, currentLang, !isNBU) : ''}
        </div>
      `;
    }

    return `
      <div class="rate-row ${rowClass}${!isNBU && item.cc === 'EUR' && hasBS ? ' bank-eur' : ''}"${promoteAttrs(entry)}>
        <div class="flag-wrapper">${flagHtml(item.cc, 62)}</div>
        <span class="currency-code">${item.cc}</span>
        <span class="currency-name">${name}</span>
        ${valueHtml}
      </div>
    `;
  };

  const quickHint = currentLang === 'uk' ? 'Швидкий огляд вибраних валют' : 'Quick view of selected currencies';
  const oneUnitText = cc => currentLang === 'uk' ? `1 ${cc} у гривнях` : `1 ${cc} in hryvnia`;

  const mainCardHtml = entry => {
    const { item, hasBS, direction, delta, showBadge } = entry;
    if (hasBS) {
      const buyStr  = item.buy  != null ? formatRate(item.buy)  : '—';
      const sellStr = item.sell != null ? formatRate(item.sell) : '—';
      return `
        <div class="showcase-main-card">
          <div class="showcase-main-head">
            <div class="showcase-main-meta">
              <div class="showcase-main-flag">${flagHtml(item.cc, 28)}</div>
              <div>
                <div class="showcase-kicker">${item.cc} / UAH</div>
                <div class="showcase-main-title">${currentLang === 'uk' ? 'Швидкий курс' : 'Quick rate'}</div>
              </div>
            </div>
            <div class="showcase-main-icon">₴</div>
          </div>
          <div class="showcase-bs-grid">
            <div class="showcase-bs-cell">
              <span class="showcase-bs-label">${t('buy_label', currentLang)}</span>
              <strong class="showcase-bs-value">${buyStr} ₴</strong>
              ${bankBadge(item, 'buy')}
            </div>
            <div class="showcase-bs-cell">
              <span class="showcase-bs-label">${t('sell_label', currentLang)}</span>
              <strong class="showcase-bs-value alt">${sellStr} ₴</strong>
              ${bankBadge(item, 'sell')}
            </div>
          </div>
        </div>
      `;
    }
    const rateStr = item.rate != null ? formatRate(item.rate) : '—';
    return `
      <div class="showcase-main-card">
        <div class="showcase-main-head">
          <div class="showcase-main-meta">
            <div class="showcase-main-flag">${flagHtml(item.cc, 28)}</div>
            <div>
              <div class="showcase-kicker">${item.cc} / UAH</div>
            <div class="showcase-main-title">${isNBU ? (currentLang === 'uk' ? 'Офіційний курс НБУ' : 'Official NBU rate') : (currentLang === 'uk' ? 'Курс банку' : 'Bank rate')}</div>
            </div>
          </div>
          <div class="showcase-main-icon">₴</div>
        </div>
        <div class="showcase-main-rate">${rateStr}${rateStr==='—'?'':' ₴'}</div>
        <div class="showcase-main-sub">${oneUnitText(item.cc)}</div>
        ${showBadge ? `<div class="showcase-main-badge">${changeBadge(direction, delta, currentLang, !isNBU)}</div>` : ''}
      </div>
    `;
  };

  const miniCardHtml = entry => {
    const { item, name, hasBS, direction, delta, showBadge } = entry;
    const valueHtml = hasBS
      ? `<div class="showcase-mini-dual">${['buy','sell'].map(field => `<div class="mini-bank-side"><span>${t(field+'_label', currentLang)} <strong>${formatRate(item[field])}</strong></span>${bankBadge(item, field)}</div>`).join('')}</div>`
      : `<div class="showcase-mini-rate">${validRate(item.rate) ? formatRate(item.rate)+' ₴' : '—'}</div>${showBadge ? `<div class="mini-change">${changeBadge(direction,delta,currentLang,!isNBU)}</div>` : ''}`;

    return `
      <div class="showcase-mini-card${!isNBU && item.cc === 'EUR' ? ' bank-eur' : ''}"${promoteAttrs(entry)}>
        <div class="showcase-mini-top">
          <div class="showcase-mini-flag">${flagHtml(item.cc, 24)}</div>
          <div class="showcase-mini-meta">
            <div class="showcase-mini-code">${item.cc}</div>
            <div class="showcase-mini-name">${name}</div>
          </div>
        </div>
        ${valueHtml}
      </div>
    `;
  };

  let html = '';
  if (document.body.dataset.design==='flow') {
    const [main, ...rest] = ordered;
    html = `
      <section class="flow-rates-shell">
        ${mainCardHtml(main)}
        <div class="flow-rate-list">${rest.map(rowHtml).join('')}</div>
        <button type="button" id="rate-add-currency" class="flow-add-currency">+ ${currentLang === 'uk' ? 'Додати валюту' : 'Add currency'}</button>
      </section>
    `;
  } else if (document.body.classList.contains('classic-mode') || document.body.classList.contains('legacy-mode')) {
    html = entries.map(rowHtml).join('');
  } else if (entries.length) {
    const [main, ...rest] = ordered;
    const mini = rest;
    html = `<section class="showcase-shell">${mainCardHtml(main)}${mini.length ? `<div class="showcase-mini-grid">${mini.map(miniCardHtml).join('')}</div>` : ''}</section>`;
  }

  if (!html) {
    html = `<div class="error">${t('error_no_data', currentLang)}</div>`;
  }

  if (gen !== renderGeneration) return 0;
  content.innerHTML = html;
  attachImgFallbacks(content);
  let swapping = false;
  for (const row of content.querySelectorAll('[data-promote-rate]')) {
    const promote = async () => {
      if (swapping || currentSource !== source || gen !== renderGeneration) return;
      const next = swapFeaturedRate(ordered, row.dataset.promoteRate, source);
      if (!next) return;
      swapping = true;
      try {
        await chrome.storage.local.set({[orderKey]: next});
        if (currentSource === source) await fetchRates();
      } catch (err) { console.warn('[NBU Rate swap]', err); }
      finally { swapping = false; }
    };
    row.addEventListener('click', promote);
    row.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); promote(); }
    });
  }
  const rateAddButton = content.querySelector('#rate-add-currency');
  if (rateAddButton) rateAddButton.addEventListener('click', () => openRatesCurrencyDialog(sourceRows, formatRate));

  if (isNBU && todayDate) await saveToday(todayDate, safeRates);
  if (gen !== renderGeneration) return 0;

  
  const srcLabel = {
    nbu:    t('updated_on_nbu',    currentLang),
    privat: t('updated_on_privat', currentLang),
    mono:   t('updated_on_mono',   currentLang)
  }[currentSource] || t('updated_on', currentLang);

  const dateStr = lastDate || '—';
  updatedEl.textContent = `${srcLabel} ${dateStr}`;
  if (!isNBU) {
    const hasComparable = entries.some(({item,hasBS}) => (hasBS ? ['buy','sell'] : ['rate']).some(field => bankDelta(item,field) !== null));
    updatedEl.textContent += hasComparable
      ? (currentLang === 'uk' ? ' · Зміни від попереднього оновлення' : ' · Changes since previous update')
      : (currentLang === 'uk' ? ' · Очікуємо наступне оновлення для порівняння' : ' · Waiting for next update to compare');
  }

  try {
    chrome.runtime.sendMessage({
      type: 'updateBadge',
      source: currentSource,
      rates: safeRates
    });
  } catch (e) {}

  return filtered.length;
}

async function openRatesCurrencyDialog(rates, formatRate) {
  const dialog = document.getElementById('currency-dialog');
  const title = document.getElementById('picker-title');
  const search = document.getElementById('currency-search');
  const list = document.getElementById('currency-options');
  if (!dialog || !title || !search || !list) return;
  const originalTitle = title.textContent;
  const originalPlaceholder = search.placeholder;
  const state = await chrome.storage.sync.get('currencies');
  if (dialog.open) return;
  const selected = new Set(Array.isArray(state.currencies) && state.currencies.length ? state.currencies : DEFAULT_SELECTED);
  const names = code => t(code, currentLang);
  const sortedRates = [...rates].sort((a,b)=>currencyOrder(a.cc,b.cc));
  const render = () => {
    const q = search.value.trim().toLocaleLowerCase();
    list.replaceChildren();
    for (const item of sortedRates) {
      const code = item.cc;
      const name = names(code);
      const hay = `${code} ${name}`.toLocaleLowerCase();
      if (q && !hay.includes(q)) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'picker-option';
      btn.setAttribute('aria-pressed', String(selected.has(code)));
      btn.innerHTML = `<span class="picker-flag">${flagHtml(code, 24)}</span><span class="picker-info"><strong>${code}</strong><span>${name}</span></span><span class="picker-side"><span class="picker-rate">${item.hasBuySell ? [item.buy,item.sell].map(formatRate).join(' / ') : formatRate(item.rate)}${item.hasBuySell || validRate(item.rate) ? ' ₴' : ''}</span><span class="picker-check">${selected.has(code) ? '✓' : '+'}</span></span>`;
      btn.addEventListener('click', async () => {
        if (selected.has(code)) {
          if (selected.size <= 1) return;
          selected.delete(code);
        } else selected.add(code);
        await chrome.storage.sync.set({ currencies: [...selected] });
        render();
        fetchRates(true);
      });
      list.append(btn);
    }
    attachImgFallbacks(list);
    if (!list.childElementCount) list.innerHTML = `<p class="daily-note">${currentLang === 'uk' ? 'Валют не знайдено' : 'No currencies found'}</p>`;
  };
  const onInput = () => render();
  const onClose = () => {
    search.removeEventListener('input', onInput);
    dialog.removeEventListener('close', onClose);
    title.textContent = originalTitle;
    search.placeholder = originalPlaceholder;
    search.value = '';
    document.getElementById('rate-add-currency')?.focus();
  };
  title.textContent = currentLang === 'uk' ? 'Додати валюту' : 'Add currency';
  search.placeholder = currentLang === 'uk' ? 'Код або назва валюти' : 'Currency code or name';
  search.removeEventListener('input', onInput);
  search.addEventListener('input', onInput);
  dialog.addEventListener('close', onClose, { once: true });
  render();
  list.scrollTop = 0;
  dialog.showModal();
  search.focus();
}


