/* ============================================================
   Прапори
   ============================================================ */

const FLAG_CODES = {
  UAH:'ua', BDT:'bd', IDR:'id', IQD:'iq', IRR:'ir', LBP:'lb', PKR:'pk', SDG:'sd', VND:'vn', USD:'us', EUR:'eu', GBP:'gb', PLN:'pl', CNY:'cn', CHF:'ch', JPY:'jp',
  CAD:'ca', AUD:'au', TRY:'tr', SEK:'se', NOK:'no', DKK:'dk', CZK:'cz',
  HUF:'hu', RON:'ro', ILS:'il', KRW:'kr', SGD:'sg', HKD:'hk', NZD:'nz',
  MXN:'mx', INR:'in',
  TND:'tn', EGP:'eg', DZD:'dz', AED:'ae', SAR:'sa',
  AZN:'az', GEL:'ge', KZT:'kz', MYR:'my', THB:'th',
  MDL:'md', ZAR:'za', RSD:'rs'
};

const METAL_COLORS = {
  XAU: '#D4AF37',
  XAG: '#A8A8A8',
  XPT: '#D8D8DC',
  XPD: '#B8BCC8',
  XDR: '#7C83B8'
};
const SPECIAL_CODES = Object.keys(METAL_COLORS);
function currencyOrder(a,b) {
  const special=['XDR','XAU','XAG','XPT','XPD'];
  const priority=['UAH','USD','EUR','GBP','PLN','CNY','ZAR','CHF','JPY','CAD','AUD','TRY','GEL'];
  const rank=c=>special.includes(c)?1000+special.indexOf(c):priority.includes(c)?priority.indexOf(c):100;
  return rank(a)-rank(b)||a.localeCompare(b);
}
function flagHtml(cc, width = 62) {
  const height = Math.round(width * 2 / 3);

  if (cc in METAL_COLORS) {
    const size = Math.max(18, Math.round(Math.min(width, height) * 0.72));
    return `<span class="flag-metal-rect" aria-hidden="true" title="${cc}" style="width:${width}px;height:${height}px;background:${METAL_COLORS[cc]}"></span>`;
  }

  const code = FLAG_CODES[cc];
  if (!code) {
    return `<span class="flag-empty" style="width:${width}px;height:${height}px"></span>`;
  }

  return `<img class="flag" src="flags/${code}.png"
               width="${width}" height="${height}"
               alt="${cc}" draggable="false">`;
}

function attachImgFallbacks(root = document) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll('img.flag, img.flag-metal-icon, img.footer-icon').forEach(img => {
    if (img.dataset.fallbackBound) return;
    img.dataset.fallbackBound = '1';
    img.addEventListener('error', () => {
      if (img.classList.contains('footer-icon')) {
        img.style.display = 'none';
      } else {
        img.style.visibility = 'hidden';
      }
    });
  });
}

/* ===== Доступність ===== */

const A11Y_DEFAULTS = {
  cvd: false, palette: 'universal', font: false,
  symbols: true, underline: false
};

async function getA11y() {
  try {
    const stored = await chrome.storage.sync.get('a11y');
    return { ...A11Y_DEFAULTS, ...(stored.a11y || {}) };
  } catch (e) { return { ...A11Y_DEFAULTS }; }
}

async function applyA11y(a11y) {
  const root = document.documentElement;
  const a = { ...A11Y_DEFAULTS, ...a11y };
  root.setAttribute('data-a11y-cvd',       a.cvd ? 'true' : 'false');
  root.setAttribute('data-a11y-palette',   a.palette);
  const scale = Math.max(100,Math.min(150,Number(a.fontScale)||(a.font?115:100)));
  root.style.setProperty('--a11y-font-scale',scale/100);
  root.setAttribute('data-a11y-font',scale>100?'true':'false');
  root.setAttribute('data-a11y-symbols',   a.symbols ? 'true' : 'false');
  root.setAttribute('data-a11y-underline', a.underline ? 'true' : 'false');
}

/* ===== Бейдж зміни курсу ===== */

function changeBadge(direction, delta, lang = 'uk', bank = false) {
  const uk = lang === 'uk';
  const map = {
    up:   { arrow: '↑', label: uk ? 'Зростання' : 'Increase', symbol: '▲' },
    down: { arrow: '↓', label: uk ? 'Падіння' : 'Decrease', symbol: '▼' },
    flat: { arrow: '→', label: uk ? 'Без змін' : 'No change', symbol: '●' },
    unknown: { arrow: '—', label: bank ? (uk ? 'Попередній курс ще недоступний' : 'Previous quote unavailable') : (uk ? 'Немає курсу за попередній день' : 'Previous day rate unavailable'), symbol: '—' }
  };
  const known = Number.isFinite(delta);
  const state = known && map[direction] ? direction : 'unknown';
  const m = map[state];
  // Keep unavailable history compact even with accessibility labels enabled.
  // The accessible name and tooltip explain the dash without repeating text.
  if (!known) return `<span class="rate-change flat rate-change-pending" role="img" aria-label="${m.label}" title="${m.label}">—</span>`;
  const digits = known && delta !== 0 && Math.abs(delta) < 0.0001 ? 8 : 4;
  const deltaStr = known ? `${delta > 0 ? '+' : ''}${new Intl.NumberFormat(uk?'uk-UA':'en-GB',{minimumFractionDigits:4,maximumFractionDigits:digits}).format(delta)}` : '';
  const comparison = bank ? (uk ? 'Порівняно з попереднім успішним оновленням' : 'Compared with the previous successful update') : (uk ? 'Порівняно з попереднім днем' : 'Compared with the previous day');
  const label = `${m.label}${known ? `: ${deltaStr} ₴. ${comparison}` : ''}`;
  return `<span class="rate-change ${state==='unknown'?'flat':state}" aria-label="${label}" title="${label}">
    <span class="change-symbol" aria-hidden="true">${m.symbol}</span>
    <span class="change-arrow" aria-hidden="true">${m.arrow}</span>
    <span class="change-value">${deltaStr}</span>
    <span class="change-label">${m.label}</span>
  </span>`;
}

/* ===== Кольори ===== */

function hexToRgb(hex) {
  if (!hex) return null;
  hex = String(hex).replace('#', '').trim();
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  if (hex.length !== 6 || !/^[0-9a-f]{6}$/i.test(hex)) return null;
  const num = parseInt(hex, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}
function rgbToHex({ r, g, b }) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}
function mixHex(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  if (!A || !B) return a;
  return rgbToHex({ r: A.r + (B.r - A.r) * t, g: A.g + (B.g - A.g) * t, b: A.b + (B.b - A.b) * t });
}
function luminance(hex) {
  const c = hexToRgb(hex); if (!c) return 0.5;
  return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
}

/* ===== Словники ===== */

const TRANSLATIONS = {
  uk: {
    options_title: 'Налаштування', options_subtitle: 'Налаштуйте розширення під себе',
    footer_made_with: 'Курс НБУ', footer_website: 'Сайт',
    popup_title: 'Курс НБУ до гривні',
    settings_tooltip: 'Налаштування', website_tooltip: 'Сайт',
    loading: 'Завантаження...',
    error_network: 'Помилка мережі', error_no_data: 'Немає даних за вибраними валютами.',
    error_loading: 'Помилка завантаження',
    error_mono_empty: 'МоноБанк не повернув курсів USD/EUR. Спробуйте НБУ або ПриватБанк.',
    updated_on: 'Офіційний курс на',
    updated_on_nbu:    'Офіційний курс НБУ на',
    updated_on_privat: 'Курс ПриватБанку на',
    updated_on_mono:   'Курс МоноБанку на',
    next_update_in: 'Наступне оновлення через',
    last_fetch: 'Остання перевірка',
    last_fetch_never: 'Ще не оновлювалось',
    soon: 'за мить',
    hour_short: 'год',
    min_short: 'хв',
    sec_short: 'с',
    section_theme: 'Тема оформлення', theme_light: 'Світла', theme_dark: 'Темна',
    theme_system: 'Системна', theme_custom: 'Власна',
    section_custom_colors: 'Власні кольори', color_bg: 'Фон', color_text: 'Текст',
    color_accent: 'Акцент', color_reset: 'Скинути', color_preset_label: 'Швидкі пресети:',
    section_source: 'Джерело курсу',
    source_nbu: 'НБУ', source_privat: 'ПриватБанк', source_mono: 'monobank',
    source_hint: 'НБУ — офіційний курс без купівлі/продажу. ПриватБанк і МоноБанк показують купівлю та продаж.',
    buy_label: 'Купівля', sell_label: 'Продаж', rate_label: 'Курс',
    section_accessibility: 'Доступність',
    a11y_cvd: 'Режим для дальтоніків',
    a11y_cvd_desc: 'Замінює кольори та додає символи до курсів',
    a11y_palette_universal: 'Універсальна',
    a11y_palette_universal_desc: 'Okabe-Ito — для всіх типів дальтонізму',
    a11y_palette_redgreen: 'Для червоно-зеленого',
    a11y_palette_redgreen_desc: 'Протанопія, дейтеранопія — найпоширеніші',
    a11y_palette_blueyellow: 'Для синьо-жовтого',
    a11y_palette_blueyellow_desc: 'Трітанопія — рожеве/бірюзове',
    a11y_palette_mono: 'Чорно-біла',
    a11y_palette_mono_desc: 'Ахроматопсія — тільки форма і текст',
    a11y_font: 'Великий шрифт',
    a11y_font_desc: 'Розмір тексту інтерфейсу (100–150%)',
    a11y_symbols: 'Символи замість кольору',
    a11y_symbols_desc: 'Додає ▲▼● та текстові мітки до курсів',
    a11y_underline: 'Підкреслювати зміну курсу',
    a11y_underline_desc: 'Стрілки ↑↓→ підкреслені — видно без кольору',
    version_whats_new: 'Що нового',
    version_subtitle: 'Останні оновлення з GitHub',
    version_loading: 'Завантаження...',
    version_empty: 'Поки що немає релізів',
    version_error: 'Не вдалося завантажити релізи',
    version_all_releases: 'Всі релізи на GitHub',
    version_current: 'Поточна', version_latest: 'Остання',
    section_advanced: 'Додатково',
    precise_rate: 'Точний курс (4 знаки)',
    precise_rate_desc: 'Показувати 44.6743 замість 44.67',
    classic_design: 'Дизайн вікна розширення',
    classic_design_desc: 'Оберіть зручний вигляд курсів. Усі інструменти залишаються доступними.',
    design_modern: 'Сучасний · v2.9', design_legacy: 'Попередній · v2.7', design_classic: 'Класичний · v2.6',
    clear_cache: 'Очистити кеш',
    cache_cleared: 'Кеш очищено',
    section_language: 'Мова', lang_uk: 'Українська', lang_en: 'English',
    section_currencies: 'Валюти', saved: 'Збережено',

    USD:'Долар США', EUR:'Євро', GBP:'Фунт стерлінгів', PLN:'Польський злотий',
    CNY:'Китайський юань', CHF:'Швейцарський франк', JPY:'Японська єна',
    CAD:'Канадський долар', AUD:'Австралійський долар', TRY:'Турецька ліра',
    SEK:'Шведська крона', NOK:'Норвезька крона', DKK:'Данська крона',
    CZK:'Чеська крона', HUF:'Угорський форинт', RON:'Румунський лей',
    ILS:'Ізраїльський шекель', KRW:'Південнокорейська вона', SGD:'Сінгапурський долар',
    HKD:'Гонконгський долар', NZD:'Новозеландський долар', MXN:'Мексиканське песо',
    INR:'Індійська рупія',
    TND:'Туніський динар', EGP:'Єгипетський фунт',
    DZD:'Алжирський динар', AED:'Дирхам ОАЕ',
    SAR:'Саудівський ріял', AZN:'Азербайджанський манат', GEL:'Грузинський ларі',
    KZT:'Казахстанський теньге', MYR:'Малайзійський ринггіт', THB:'Таїландський бат',
    MDL:'Молдовський лей', ZAR:'Південноафриканський ренд',
    RSD:'Сербський динар', XDR:'СПЗ (спеціальні права запозичення)',
    XAU:'Золото (тройська унція)', XAG:'Срібло (тройська унція)',
    XPT:'Платина (тройська унція)', XPD:'Паладій (тройська унція)'
  },
  en: {
    options_title: 'Settings', options_subtitle: 'Customize the extension your way',
    footer_made_with: 'NBU Rate', footer_website: 'Website',
    popup_title: 'NBU Rate to Hryvnia',
    settings_tooltip: 'Settings', website_tooltip: 'Website',
    loading: 'Loading...',
    error_network: 'Network error', error_no_data: 'No data for selected currencies.',
    error_loading: 'Loading error',
    error_mono_empty: 'MonoBank returned no USD/EUR rates. Try NBU or PrivatBank.',
    updated_on: 'Official rate on',
    updated_on_nbu:    'NBU official rate on',
    updated_on_privat: 'Privatbank rate on',
    updated_on_mono:   'monobank rate on',
    next_update_in: 'Next update in',
    last_fetch: 'Last fetch',
    last_fetch_never: 'Not fetched yet',
    soon: 'soon',
    hour_short: 'h',
    min_short: 'min',
    sec_short: 's',
    section_theme: 'Theme', theme_light: 'Light', theme_dark: 'Dark',
    theme_system: 'System', theme_custom: 'Custom',
    section_custom_colors: 'Custom colors', color_bg: 'Background', color_text: 'Text',
    color_accent: 'Accent', color_reset: 'Reset', color_preset_label: 'Presets:',
    section_source: 'Rate source',
    source_nbu: 'NBU', source_privat: 'Privatbank', source_mono: 'monobank',
    source_hint: 'NBU — official rate without buy/sell. PrivatBank and MonoBank show buy and sell.',
    buy_label: 'Buy', sell_label: 'Sell', rate_label: 'Rate',
    section_accessibility: 'Accessibility',
    a11y_cvd: 'Colorblind mode',
    a11y_cvd_desc: 'Replaces colors and adds symbols to rates',
    a11y_palette_universal: 'Universal',
    a11y_palette_universal_desc: 'Okabe-Ito — for all types of color blindness',
    a11y_palette_redgreen: 'For red-green',
    a11y_palette_redgreen_desc: 'Protanopia, deuteranopia — most common',
    a11y_palette_blueyellow: 'For blue-yellow',
    a11y_palette_blueyellow_desc: 'Tritanopia — pink/teal',
    a11y_palette_mono: 'Black and white',
    a11y_palette_mono_desc: 'Achromatopsia — form and text only',
    a11y_font: 'Large font',
    a11y_font_desc: 'Interface text size (100–150%)',
    a11y_symbols: 'Symbols instead of color',
    a11y_symbols_desc: 'Adds ▲▼● and text labels to rates',
    a11y_underline: 'Underline rate changes',
    a11y_underline_desc: '↑↓→ arrows underlined — visible without color',
    version_whats_new: 'What\'s new',
    version_subtitle: 'Latest updates from GitHub',
    version_loading: 'Loading...',
    version_empty: 'No releases yet',
    version_error: 'Failed to load releases',
    version_all_releases: 'All releases on GitHub',
    version_current: 'Current', version_latest: 'Latest',
    section_advanced: 'Advanced',
    precise_rate: 'Precise rate (4 decimals)',
    precise_rate_desc: 'Show 44.6743 instead of 44.67',
    classic_design: 'Popup design',
    classic_design_desc: 'Choose your preferred rates layout. All tools remain available.',
    design_modern: 'Modern · v2.9', design_legacy: 'Previous · v2.7', design_classic: 'Classic · v2.6',
    clear_cache: 'Clear cache',
    cache_cleared: 'Cache cleared',
    section_language: 'Language', lang_uk: 'Українська', lang_en: 'English',
    section_currencies: 'Currencies', saved: 'Saved',

    USD:'US Dollar', EUR:'Euro', GBP:'British Pound', PLN:'Polish Zloty',
    CNY:'Chinese Yuan', CHF:'Swiss Franc', JPY:'Japanese Yen',
    CAD:'Canadian Dollar', AUD:'Australian Dollar', TRY:'Turkish Lira',
    SEK:'Swedish Krona', NOK:'Norwegian Krone', DKK:'Danish Krone',
    CZK:'Czech Koruna', HUF:'Hungarian Forint', RON:'Romanian Leu',
    ILS:'Israeli Shekel', KRW:'South Korean Won', SGD:'Singapore Dollar',
    HKD:'Hong Kong Dollar', NZD:'New Zealand Dollar', MXN:'Mexican Peso',
    INR:'Indian Rupee',
    TND:'Tunisian Dinar', EGP:'Egyptian Pound',
    DZD:'Algerian Dinar', AED:'UAE Dirham',
    SAR:'Saudi Riyal', AZN:'Azerbaijani Manat', GEL:'Georgian Lari',
    KZT:'Kazakhstani Tenge', MYR:'Malaysian Ringgit', THB:'Thai Baht',
    MDL:'Moldovan Leu', ZAR:'South African Rand',
    RSD:'Serbian Dinar', XDR:'SDR (Special Drawing Rights)',
    XAU:'Gold (troy ounce)', XAG:'Silver (troy ounce)',
    XPT:'Platinum (troy ounce)', XPD:'Palladium (troy ounce)'
  }
};


Object.assign(TRANSLATIONS.uk,{design_fresh:'Новий · Flow',addCurrency:'Додати валюту',removeCurrency:'Видалити валюту',copyAll:'Копіювати все',language_preview:'Мова інтерфейсу',language_partial:'Додаткові мови: основний інтерфейс перекладено, окремі пояснення поки англійською.'});
Object.assign(TRANSLATIONS.en,{design_fresh:'New · Flow',addCurrency:'Add currency',removeCurrency:'Remove currency',copyAll:'Copy all',language_preview:'Interface language',language_partial:'Additional languages: main interface translated; some explanatory text remains in English.'});
const EXTRA_UI = {"be":{"rates":"Курсы","convert":"Канвертар","banks":"Банкі","amount":"Сума","result":"Вынік","swap":"Памяняць","copy":"Капіяваць","multi":"Некалькі валют","buy":"Купіць","sell":"Прадаць","fee":"Камісія","chooseCurrency":"Выберыце валюту","searchCurrency":"Код або назва валюты","nothing":"Валюты не знойдзены","close":"Закрыць","addCurrency":"Дадаць валюту","removeCurrency":"Выдаліць валюту","copyAll":"Капіяваць усё","brand":"Фінансы пад рукой","options_title":"Налады","section_language":"Мова","section_theme":"Тэма","theme_light":"Светлая","theme_dark":"Цёмная","theme_system":"Сістэмная","theme_custom":"Уласная","section_source":"Крыніца курса","section_currencies":"Валюты","section_accessibility":"Даступнасць","section_advanced":"Дадатковыя","classic_design":"Дызайн","precise_rate":"Дакладны курс (4 знакі)","clear_cache":"Ачысціць кэш","saved":"Захавана","loading":"Загрузка…","nodata":"Курс недаступны","best":"Лепшы курс","pay":"Вы плаціце","receive":"Вы атрымаеце","base":"Без камісіі","feeCost":"Камісія","comparison":"Параўнанне банкаў"},"bg":{"rates":"Курсове","convert":"Конвертор","banks":"Банки","amount":"Сума","result":"Резултат","swap":"Размени","copy":"Копирай","multi":"Няколко валути","buy":"Купи","sell":"Продай","fee":"Такса","chooseCurrency":"Изберете валута","searchCurrency":"Код или име на валута","nothing":"Няма намерени валути","close":"Затвори","addCurrency":"Добави валута","removeCurrency":"Премахни валута","copyAll":"Копирай всичко","brand":"Финанси под ръка","options_title":"Настройки","section_language":"Език","section_theme":"Тема","theme_light":"Светла","theme_dark":"Тъмна","theme_system":"Системна","theme_custom":"Персонализирана","section_source":"Източник на курса","section_currencies":"Валути","section_accessibility":"Достъпност","section_advanced":"Разширени","classic_design":"Дизайн","precise_rate":"Точен курс (4 знака)","clear_cache":"Изчисти кеша","saved":"Запазено","loading":"Зареждане…","nodata":"Курсът е недостъпен","best":"По-добър курс","pay":"Плащате","receive":"Получавате","base":"Без такса","feeCost":"Такса","comparison":"Сравнение на банки"},"bs":{"rates":"Kursevi","convert":"Konverter","banks":"Banke","amount":"Iznos","result":"Rezultat","swap":"Zamijeni","copy":"Kopiraj","multi":"Više valuta","buy":"Kupi","sell":"Prodaj","fee":"Naknada","chooseCurrency":"Odaberite valutu","searchCurrency":"Kod ili naziv valute","nothing":"Nema pronađenih valuta","close":"Zatvori","addCurrency":"Dodaj valutu","removeCurrency":"Ukloni valutu","copyAll":"Kopiraj sve","brand":"Finansije nadohvat ruke","options_title":"Postavke","section_language":"Jezik","section_theme":"Tema","theme_light":"Svijetla","theme_dark":"Tamna","theme_system":"Sistemska","theme_custom":"Prilagođena","section_source":"Izvor kursa","section_currencies":"Valute","section_accessibility":"Pristupačnost","section_advanced":"Napredno","classic_design":"Dizajn","precise_rate":"Precizan kurs (4 decimale)","clear_cache":"Očisti predmemoriju","saved":"Sačuvano","loading":"Učitavanje…","nodata":"Kurs nije dostupan","best":"Bolji kurs","pay":"Plaćate","receive":"Dobijate","base":"Bez naknade","feeCost":"Naknada","comparison":"Poređenje banaka"},"cs":{"rates":"Kurzy","convert":"Převodník","banks":"Banky","amount":"Částka","result":"Výsledek","swap":"Prohodit","copy":"Kopírovat","multi":"Více měn","buy":"Koupit","sell":"Prodat","fee":"Poplatek","chooseCurrency":"Vyberte měnu","searchCurrency":"Kód nebo název měny","nothing":"Žádné měny nenalezeny","close":"Zavřít","addCurrency":"Přidat měnu","removeCurrency":"Odebrat měnu","copyAll":"Kopírovat vše","brand":"Finance na dosah ruky","options_title":"Nastavení","section_language":"Jazyk","section_theme":"Motiv","theme_light":"Světlý","theme_dark":"Tmavý","theme_system":"Systémový","theme_custom":"Vlastní","section_source":"Zdroj kurzu","section_currencies":"Měny","section_accessibility":"Přístupnost","section_advanced":"Pokročilé","classic_design":"Vzhled","precise_rate":"Přesný kurz (4 desetinná místa)","clear_cache":"Vymazat mezipaměť","saved":"Uloženo","loading":"Načítání…","nodata":"Kurz není dostupný","best":"Lepší kurz","pay":"Zaplatíte","receive":"Obdržíte","base":"Bez poplatku","feeCost":"Poplatek","comparison":"Porovnání bank"},"da":{"rates":"Kurser","convert":"Omregner","banks":"Banker","amount":"Beløb","result":"Resultat","swap":"Byt","copy":"Kopiér","multi":"Flere valutaer","buy":"Køb","sell":"Sælg","fee":"Gebyr","chooseCurrency":"Vælg valuta","searchCurrency":"Valutakode eller navn","nothing":"Ingen valutaer fundet","close":"Luk","addCurrency":"Tilføj valuta","removeCurrency":"Fjern valuta","copyAll":"Kopiér alt","brand":"Økonomi lige ved hånden","options_title":"Indstillinger","section_language":"Sprog","section_theme":"Tema","theme_light":"Lyst","theme_dark":"Mørkt","theme_system":"System","theme_custom":"Brugerdefineret","section_source":"Kurskilde","section_currencies":"Valutaer","section_accessibility":"Tilgængelighed","section_advanced":"Avanceret","classic_design":"Design","precise_rate":"Præcis kurs (4 decimaler)","clear_cache":"Ryd cache","saved":"Gemt","loading":"Indlæser…","nodata":"Kurs ikke tilgængelig","best":"Bedre kurs","pay":"Du betaler","receive":"Du modtager","base":"Uden gebyr","feeCost":"Gebyr","comparison":"Sammenlign banker"},"de":{"rates":"Kurse","convert":"Umrechner","banks":"Banken","amount":"Betrag","result":"Ergebnis","swap":"Tauschen","copy":"Kopieren","multi":"Mehrere Währungen","buy":"Kaufen","sell":"Verkaufen","fee":"Gebühr","chooseCurrency":"Währung auswählen","searchCurrency":"Währungscode oder Name","nothing":"Keine Währungen gefunden","close":"Schließen","addCurrency":"Währung hinzufügen","removeCurrency":"Währung entfernen","copyAll":"Alles kopieren","brand":"Finanzen immer griffbereit","options_title":"Einstellungen","section_language":"Sprache","section_theme":"Design","theme_light":"Hell","theme_dark":"Dunkel","theme_system":"System","theme_custom":"Benutzerdefiniert","section_source":"Kursquelle","section_currencies":"Währungen","section_accessibility":"Barrierefreiheit","section_advanced":"Erweitert","classic_design":"Fensterdesign","precise_rate":"Genauer Kurs (4 Dezimalstellen)","clear_cache":"Cache leeren","saved":"Gespeichert","loading":"Laden…","nodata":"Kurs nicht verfügbar","best":"Besserer Kurs","pay":"Sie zahlen","receive":"Sie erhalten","base":"Ohne Gebühr","feeCost":"Gebühr","comparison":"Bankenvergleich"},"el":{"rates":"Ισοτιμίες","convert":"Μετατροπέας","banks":"Τράπεζες","amount":"Ποσό","result":"Αποτέλεσμα","swap":"Ανταλλαγή","copy":"Αντιγραφή","multi":"Πολλά νομίσματα","buy":"Αγορά","sell":"Πώληση","fee":"Προμήθεια","chooseCurrency":"Επιλέξτε νόμισμα","searchCurrency":"Κωδικός ή όνομα νομίσματος","nothing":"Δεν βρέθηκαν νομίσματα","close":"Κλείσιμο","addCurrency":"Προσθήκη νομίσματος","removeCurrency":"Αφαίρεση νομίσματος","copyAll":"Αντιγραφή όλων","brand":"Τα οικονομικά στα χέρια σας","options_title":"Ρυθμίσεις","section_language":"Γλώσσα","section_theme":"Θέμα","theme_light":"Φωτεινό","theme_dark":"Σκούρο","theme_system":"Συστήματος","theme_custom":"Προσαρμοσμένο","section_source":"Πηγή ισοτιμίας","section_currencies":"Νομίσματα","section_accessibility":"Προσβασιμότητα","section_advanced":"Σύνθετες","classic_design":"Σχεδίαση","precise_rate":"Ακριβής ισοτιμία (4 δεκαδικά)","clear_cache":"Εκκαθάριση cache","saved":"Αποθηκεύτηκε","loading":"Φόρτωση…","nodata":"Μη διαθέσιμη ισοτιμία","best":"Καλύτερη ισοτιμία","pay":"Πληρώνετε","receive":"Λαμβάνετε","base":"Χωρίς προμήθεια","feeCost":"Προμήθεια","comparison":"Σύγκριση τραπεζών"},"es":{"rates":"Tipos de cambio","convert":"Conversor","banks":"Bancos","amount":"Importe","result":"Resultado","swap":"Intercambiar","copy":"Copiar","multi":"Varias monedas","buy":"Comprar","sell":"Vender","fee":"Comisión","chooseCurrency":"Elige una moneda","searchCurrency":"Código o nombre de moneda","nothing":"No se encontraron monedas","close":"Cerrar","addCurrency":"Añadir moneda","removeCurrency":"Quitar moneda","copyAll":"Copiar todo","brand":"Finanzas al alcance de tu mano","options_title":"Ajustes","section_language":"Idioma","section_theme":"Tema","theme_light":"Claro","theme_dark":"Oscuro","theme_system":"Sistema","theme_custom":"Personalizado","section_source":"Fuente del tipo de cambio","section_currencies":"Monedas","section_accessibility":"Accesibilidad","section_advanced":"Avanzado","classic_design":"Diseño","precise_rate":"Tipo preciso (4 decimales)","clear_cache":"Borrar caché","saved":"Guardado","loading":"Cargando…","nodata":"Tipo no disponible","best":"Mejor tipo","pay":"Pagas","receive":"Recibes","base":"Sin comisión","feeCost":"Comisión","comparison":"Comparación de bancos"},"et":{"rates":"Kursid","convert":"Konverter","banks":"Pangad","amount":"Summa","result":"Tulemus","swap":"Vaheta","copy":"Kopeeri","multi":"Mitu valuutat","buy":"Osta","sell":"Müü","fee":"Teenustasu","chooseCurrency":"Vali valuuta","searchCurrency":"Valuuta kood või nimi","nothing":"Valuutasid ei leitud","close":"Sulge","addCurrency":"Lisa valuuta","removeCurrency":"Eemalda valuuta","copyAll":"Kopeeri kõik","brand":"Rahaasjad käeulatuses","options_title":"Seaded","section_language":"Keel","section_theme":"Teema","theme_light":"Hele","theme_dark":"Tume","theme_system":"Süsteemne","theme_custom":"Kohandatud","section_source":"Kursi allikas","section_currencies":"Valuutad","section_accessibility":"Ligipääsetavus","section_advanced":"Täpsemad","classic_design":"Kujundus","precise_rate":"Täpne kurss (4 kohta)","clear_cache":"Tühjenda vahemälu","saved":"Salvestatud","loading":"Laadimine…","nodata":"Kurss pole saadaval","best":"Parem kurss","pay":"Maksad","receive":"Saad","base":"Teenustasuta","feeCost":"Teenustasu","comparison":"Pankade võrdlus"},"fi":{"rates":"Kurssit","convert":"Muunnin","banks":"Pankit","amount":"Summa","result":"Tulos","swap":"Vaihda","copy":"Kopioi","multi":"Useita valuuttoja","buy":"Osta","sell":"Myy","fee":"Palkkio","chooseCurrency":"Valitse valuutta","searchCurrency":"Valuutan koodi tai nimi","nothing":"Valuuttoja ei löytynyt","close":"Sulje","addCurrency":"Lisää valuutta","removeCurrency":"Poista valuutta","copyAll":"Kopioi kaikki","brand":"Talous aina käsillä","options_title":"Asetukset","section_language":"Kieli","section_theme":"Teema","theme_light":"Vaalea","theme_dark":"Tumma","theme_system":"Järjestelmä","theme_custom":"Mukautettu","section_source":"Kurssin lähde","section_currencies":"Valuutat","section_accessibility":"Esteettömyys","section_advanced":"Lisäasetukset","classic_design":"Ulkoasu","precise_rate":"Tarkka kurssi (4 desimaalia)","clear_cache":"Tyhjennä välimuisti","saved":"Tallennettu","loading":"Ladataan…","nodata":"Kurssi ei saatavilla","best":"Parempi kurssi","pay":"Maksat","receive":"Saat","base":"Ilman palkkiota","feeCost":"Palkkio","comparison":"Pankkien vertailu"},"fr":{"rates":"Taux","convert":"Convertisseur","banks":"Banques","amount":"Montant","result":"Résultat","swap":"Inverser","copy":"Copier","multi":"Plusieurs devises","buy":"Acheter","sell":"Vendre","fee":"Commission","chooseCurrency":"Choisir une devise","searchCurrency":"Code ou nom de devise","nothing":"Aucune devise trouvée","close":"Fermer","addCurrency":"Ajouter une devise","removeCurrency":"Retirer la devise","copyAll":"Tout copier","brand":"Vos finances à portée de main","options_title":"Paramètres","section_language":"Langue","section_theme":"Thème","theme_light":"Clair","theme_dark":"Sombre","theme_system":"Système","theme_custom":"Personnalisé","section_source":"Source du taux","section_currencies":"Devises","section_accessibility":"Accessibilité","section_advanced":"Avancé","classic_design":"Apparence","precise_rate":"Taux précis (4 décimales)","clear_cache":"Vider le cache","saved":"Enregistré","loading":"Chargement…","nodata":"Taux indisponible","best":"Meilleur taux","pay":"Vous payez","receive":"Vous recevez","base":"Sans commission","feeCost":"Commission","comparison":"Comparaison des banques"},"hr":{"rates":"Tečajevi","convert":"Pretvarač","banks":"Banke","amount":"Iznos","result":"Rezultat","swap":"Zamijeni","copy":"Kopiraj","multi":"Više valuta","buy":"Kupi","sell":"Prodaj","fee":"Naknada","chooseCurrency":"Odaberite valutu","searchCurrency":"Kod ili naziv valute","nothing":"Nema pronađenih valuta","close":"Zatvori","addCurrency":"Dodaj valutu","removeCurrency":"Ukloni valutu","copyAll":"Kopiraj sve","brand":"Financije nadohvat ruke","options_title":"Postavke","section_language":"Jezik","section_theme":"Tema","theme_light":"Svijetla","theme_dark":"Tamna","theme_system":"Sustav","theme_custom":"Prilagođena","section_source":"Izvor tečaja","section_currencies":"Valute","section_accessibility":"Pristupačnost","section_advanced":"Napredno","classic_design":"Dizajn","precise_rate":"Precizan tečaj (4 decimale)","clear_cache":"Očisti predmemoriju","saved":"Spremljeno","loading":"Učitavanje…","nodata":"Tečaj nije dostupan","best":"Bolji tečaj","pay":"Plaćate","receive":"Primate","base":"Bez naknade","feeCost":"Naknada","comparison":"Usporedba banaka"},"hu":{"rates":"Árfolyamok","convert":"Átváltó","banks":"Bankok","amount":"Összeg","result":"Eredmény","swap":"Felcserélés","copy":"Másolás","multi":"Több pénznem","buy":"Vétel","sell":"Eladás","fee":"Díj","chooseCurrency":"Válasszon pénznemet","searchCurrency":"Pénznem kódja vagy neve","nothing":"Nincs találat","close":"Bezárás","addCurrency":"Pénznem hozzáadása","removeCurrency":"Pénznem eltávolítása","copyAll":"Összes másolása","brand":"Pénzügyek kéznél","options_title":"Beállítások","section_language":"Nyelv","section_theme":"Téma","theme_light":"Világos","theme_dark":"Sötét","theme_system":"Rendszer","theme_custom":"Egyéni","section_source":"Árfolyam forrása","section_currencies":"Pénznemek","section_accessibility":"Akadálymentesség","section_advanced":"Speciális","classic_design":"Megjelenés","precise_rate":"Pontos árfolyam (4 tizedesjegy)","clear_cache":"Gyorsítótár törlése","saved":"Mentve","loading":"Betöltés…","nodata":"Árfolyam nem elérhető","best":"Jobb árfolyam","pay":"Fizetendő","receive":"Kapott összeg","base":"Díj nélkül","feeCost":"Díj","comparison":"Bankok összehasonlítása"},"is":{"rates":"Gengi","convert":"Gjaldmiðlabreytir","banks":"Bankar","amount":"Upphæð","result":"Niðurstaða","swap":"Víxla","copy":"Afrita","multi":"Margir gjaldmiðlar","buy":"Kaupa","sell":"Selja","fee":"Gjald","chooseCurrency":"Veldu gjaldmiðil","searchCurrency":"Kóði eða heiti gjaldmiðils","nothing":"Engir gjaldmiðlar fundust","close":"Loka","addCurrency":"Bæta við gjaldmiðli","removeCurrency":"Fjarlægja gjaldmiðil","copyAll":"Afrita allt","brand":"Fjármál við höndina","options_title":"Stillingar","section_language":"Tungumál","section_theme":"Þema","theme_light":"Ljóst","theme_dark":"Dökkt","theme_system":"Kerfi","theme_custom":"Sérsniðið","section_source":"Gengisheimild","section_currencies":"Gjaldmiðlar","section_accessibility":"Aðgengi","section_advanced":"Ítarlegt","classic_design":"Útlit","precise_rate":"Nákvæmt gengi (4 aukastafir)","clear_cache":"Hreinsa skyndiminni","saved":"Vistað","loading":"Hleður…","nodata":"Gengi ófáanlegt","best":"Betra gengi","pay":"Þú greiðir","receive":"Þú færð","base":"Án gjalds","feeCost":"Gjald","comparison":"Samanburður banka"},"it":{"rates":"Tassi","convert":"Convertitore","banks":"Banche","amount":"Importo","result":"Risultato","swap":"Inverti","copy":"Copia","multi":"Più valute","buy":"Compra","sell":"Vendi","fee":"Commissione","chooseCurrency":"Scegli valuta","searchCurrency":"Codice o nome valuta","nothing":"Nessuna valuta trovata","close":"Chiudi","addCurrency":"Aggiungi valuta","removeCurrency":"Rimuovi valuta","copyAll":"Copia tutto","brand":"Finanze a portata di mano","options_title":"Impostazioni","section_language":"Lingua","section_theme":"Tema","theme_light":"Chiaro","theme_dark":"Scuro","theme_system":"Sistema","theme_custom":"Personalizzato","section_source":"Fonte del tasso","section_currencies":"Valute","section_accessibility":"Accessibilità","section_advanced":"Avanzate","classic_design":"Aspetto","precise_rate":"Tasso preciso (4 decimali)","clear_cache":"Svuota cache","saved":"Salvato","loading":"Caricamento…","nodata":"Tasso non disponibile","best":"Tasso migliore","pay":"Paghi","receive":"Ricevi","base":"Senza commissione","feeCost":"Commissione","comparison":"Confronto banche"},"lt":{"rates":"Kursai","convert":"Keitiklis","banks":"Bankai","amount":"Suma","result":"Rezultatas","swap":"Sukeisti","copy":"Kopijuoti","multi":"Kelios valiutos","buy":"Pirkti","sell":"Parduoti","fee":"Mokestis","chooseCurrency":"Pasirinkite valiutą","searchCurrency":"Valiutos kodas arba pavadinimas","nothing":"Valiutų nerasta","close":"Uždaryti","addCurrency":"Pridėti valiutą","removeCurrency":"Pašalinti valiutą","copyAll":"Kopijuoti viską","brand":"Finansai po ranka","options_title":"Nustatymai","section_language":"Kalba","section_theme":"Tema","theme_light":"Šviesi","theme_dark":"Tamsi","theme_system":"Sistemos","theme_custom":"Pasirinktinė","section_source":"Kurso šaltinis","section_currencies":"Valiutos","section_accessibility":"Prieinamumas","section_advanced":"Išplėstiniai","classic_design":"Dizainas","precise_rate":"Tikslus kursas (4 skaitmenys)","clear_cache":"Išvalyti podėlį","saved":"Išsaugota","loading":"Įkeliama…","nodata":"Kursas nepasiekiamas","best":"Geresnis kursas","pay":"Mokate","receive":"Gaunate","base":"Be mokesčio","feeCost":"Mokestis","comparison":"Bankų palyginimas"},"lv":{"rates":"Kursi","convert":"Konvertētājs","banks":"Bankas","amount":"Summa","result":"Rezultāts","swap":"Mainīt vietām","copy":"Kopēt","multi":"Vairākas valūtas","buy":"Pirkt","sell":"Pārdot","fee":"Komisija","chooseCurrency":"Izvēlieties valūtu","searchCurrency":"Valūtas kods vai nosaukums","nothing":"Valūtas nav atrastas","close":"Aizvērt","addCurrency":"Pievienot valūtu","removeCurrency":"Noņemt valūtu","copyAll":"Kopēt visu","brand":"Finanses pa rokai","options_title":"Iestatījumi","section_language":"Valoda","section_theme":"Motīvs","theme_light":"Gaišs","theme_dark":"Tumšs","theme_system":"Sistēmas","theme_custom":"Pielāgots","section_source":"Kursa avots","section_currencies":"Valūtas","section_accessibility":"Pieejamība","section_advanced":"Papildu","classic_design":"Dizains","precise_rate":"Precīzs kurss (4 zīmes)","clear_cache":"Notīrīt kešatmiņu","saved":"Saglabāts","loading":"Ielādē…","nodata":"Kurss nav pieejams","best":"Labāks kurss","pay":"Jūs maksājat","receive":"Jūs saņemat","base":"Bez komisijas","feeCost":"Komisija","comparison":"Banku salīdzinājums"},"mk":{"rates":"Курсеви","convert":"Конвертор","banks":"Банки","amount":"Износ","result":"Резултат","swap":"Замени","copy":"Копирај","multi":"Повеќе валути","buy":"Купи","sell":"Продади","fee":"Провизија","chooseCurrency":"Изберете валута","searchCurrency":"Код или име на валута","nothing":"Нема пронајдени валути","close":"Затвори","addCurrency":"Додај валута","removeCurrency":"Отстрани валута","copyAll":"Копирај сè","brand":"Финансии на дофат","options_title":"Поставки","section_language":"Јазик","section_theme":"Тема","theme_light":"Светла","theme_dark":"Темна","theme_system":"Системска","theme_custom":"Прилагодена","section_source":"Извор на курсот","section_currencies":"Валути","section_accessibility":"Пристапност","section_advanced":"Напредно","classic_design":"Дизајн","precise_rate":"Прецизен курс (4 децимали)","clear_cache":"Исчисти кеш","saved":"Зачувано","loading":"Се вчитува…","nodata":"Курсот е недостапен","best":"Подобар курс","pay":"Плаќате","receive":"Добивате","base":"Без провизија","feeCost":"Провизија","comparison":"Споредба на банки"},"mt":{"rates":"Rati","convert":"Konvertitur","banks":"Banek","amount":"Ammont","result":"Riżultat","swap":"Ibdel","copy":"Ikkopja","multi":"Diversi muniti","buy":"Ixtri","sell":"Bigħ","fee":"Tariffa","chooseCurrency":"Agħżel munita","searchCurrency":"Kodiċi jew isem tal-munita","nothing":"Ma nstabet l-ebda munita","close":"Agħlaq","addCurrency":"Żid munita","removeCurrency":"Neħħi munita","copyAll":"Ikkopja kollox","brand":"Finanzi dejjem fil-qrib","options_title":"Settings","section_language":"Lingwa","section_theme":"Tema","theme_light":"Ċara","theme_dark":"Skura","theme_system":"Sistema","theme_custom":"Personalizzata","section_source":"Sors tar-rata","section_currencies":"Muniti","section_accessibility":"Aċċessibbiltà","section_advanced":"Avvanzati","classic_design":"Disinn","precise_rate":"Rata preċiża (4 deċimali)","clear_cache":"Ħassar il-cache","saved":"Issejvjat","loading":"Qed jitgħabba…","nodata":"Rata mhux disponibbli","best":"Rata aħjar","pay":"Tħallas","receive":"Tirċievi","base":"Mingħajr tariffa","feeCost":"Tariffa","comparison":"Tqabbil tal-banek"},"nl":{"rates":"Koersen","convert":"Omrekenen","banks":"Banken","amount":"Bedrag","result":"Resultaat","swap":"Wisselen","copy":"Kopiëren","multi":"Meerdere valuta’s","buy":"Kopen","sell":"Verkopen","fee":"Kosten","chooseCurrency":"Kies valuta","searchCurrency":"Valutacode of naam","nothing":"Geen valuta gevonden","close":"Sluiten","addCurrency":"Valuta toevoegen","removeCurrency":"Valuta verwijderen","copyAll":"Alles kopiëren","brand":"Financiën binnen handbereik","options_title":"Instellingen","section_language":"Taal","section_theme":"Thema","theme_light":"Licht","theme_dark":"Donker","theme_system":"Systeem","theme_custom":"Aangepast","section_source":"Koersbron","section_currencies":"Valuta’s","section_accessibility":"Toegankelijkheid","section_advanced":"Geavanceerd","classic_design":"Vormgeving","precise_rate":"Nauwkeurige koers (4 decimalen)","clear_cache":"Cache wissen","saved":"Opgeslagen","loading":"Laden…","nodata":"Koers niet beschikbaar","best":"Betere koers","pay":"Je betaalt","receive":"Je ontvangt","base":"Zonder kosten","feeCost":"Kosten","comparison":"Banken vergelijken"},"no":{"rates":"Kurser","convert":"Omregner","banks":"Banker","amount":"Beløp","result":"Resultat","swap":"Bytt","copy":"Kopier","multi":"Flere valutaer","buy":"Kjøp","sell":"Selg","fee":"Gebyr","chooseCurrency":"Velg valuta","searchCurrency":"Valutakode eller navn","nothing":"Ingen valutaer funnet","close":"Lukk","addCurrency":"Legg til valuta","removeCurrency":"Fjern valuta","copyAll":"Kopier alt","brand":"Økonomi lett tilgjengelig","options_title":"Innstillinger","section_language":"Språk","section_theme":"Tema","theme_light":"Lyst","theme_dark":"Mørkt","theme_system":"System","theme_custom":"Tilpasset","section_source":"Kurskilde","section_currencies":"Valutaer","section_accessibility":"Tilgjengelighet","section_advanced":"Avansert","classic_design":"Utforming","precise_rate":"Nøyaktig kurs (4 desimaler)","clear_cache":"Tøm hurtigbuffer","saved":"Lagret","loading":"Laster…","nodata":"Kurs ikke tilgjengelig","best":"Bedre kurs","pay":"Du betaler","receive":"Du mottar","base":"Uten gebyr","feeCost":"Gebyr","comparison":"Sammenlign banker"},"pl":{"rates":"Kursy","convert":"Przelicznik","banks":"Banki","amount":"Kwota","result":"Wynik","swap":"Zamień","copy":"Kopiuj","multi":"Wiele walut","buy":"Kup","sell":"Sprzedaj","fee":"Prowizja","chooseCurrency":"Wybierz walutę","searchCurrency":"Kod lub nazwa waluty","nothing":"Nie znaleziono walut","close":"Zamknij","addCurrency":"Dodaj walutę","removeCurrency":"Usuń walutę","copyAll":"Kopiuj wszystko","brand":"Finanse zawsze pod ręką","options_title":"Ustawienia","section_language":"Język","section_theme":"Motyw","theme_light":"Jasny","theme_dark":"Ciemny","theme_system":"Systemowy","theme_custom":"Własny","section_source":"Źródło kursu","section_currencies":"Waluty","section_accessibility":"Dostępność","section_advanced":"Zaawansowane","classic_design":"Wygląd","precise_rate":"Dokładny kurs (4 miejsca)","clear_cache":"Wyczyść pamięć podręczną","saved":"Zapisano","loading":"Ładowanie…","nodata":"Kurs niedostępny","best":"Lepszy kurs","pay":"Zapłacisz","receive":"Otrzymasz","base":"Bez prowizji","feeCost":"Prowizja","comparison":"Porównanie banków"},"pt":{"rates":"Taxas","convert":"Conversor","banks":"Bancos","amount":"Montante","result":"Resultado","swap":"Trocar","copy":"Copiar","multi":"Várias moedas","buy":"Comprar","sell":"Vender","fee":"Comissão","chooseCurrency":"Escolher moeda","searchCurrency":"Código ou nome da moeda","nothing":"Nenhuma moeda encontrada","close":"Fechar","addCurrency":"Adicionar moeda","removeCurrency":"Remover moeda","copyAll":"Copiar tudo","brand":"Finanças sempre à mão","options_title":"Definições","section_language":"Idioma","section_theme":"Tema","theme_light":"Claro","theme_dark":"Escuro","theme_system":"Sistema","theme_custom":"Personalizado","section_source":"Fonte da taxa","section_currencies":"Moedas","section_accessibility":"Acessibilidade","section_advanced":"Avançado","classic_design":"Aspeto","precise_rate":"Taxa exata (4 casas decimais)","clear_cache":"Limpar cache","saved":"Guardado","loading":"A carregar…","nodata":"Taxa indisponível","best":"Melhor taxa","pay":"Paga","receive":"Recebe","base":"Sem comissão","feeCost":"Comissão","comparison":"Comparação de bancos"},"ro":{"rates":"Cursuri","convert":"Convertor","banks":"Bănci","amount":"Sumă","result":"Rezultat","swap":"Inversează","copy":"Copiază","multi":"Mai multe valute","buy":"Cumpără","sell":"Vinde","fee":"Comision","chooseCurrency":"Alege moneda","searchCurrency":"Cod sau nume de monedă","nothing":"Nu s-au găsit monede","close":"Închide","addCurrency":"Adaugă monedă","removeCurrency":"Elimină moneda","copyAll":"Copiază tot","brand":"Finanțe la îndemână","options_title":"Setări","section_language":"Limbă","section_theme":"Temă","theme_light":"Luminoasă","theme_dark":"Întunecată","theme_system":"Sistem","theme_custom":"Personalizată","section_source":"Sursa cursului","section_currencies":"Valute","section_accessibility":"Accesibilitate","section_advanced":"Avansat","classic_design":"Aspect","precise_rate":"Curs precis (4 zecimale)","clear_cache":"Șterge memoria cache","saved":"Salvat","loading":"Se încarcă…","nodata":"Curs indisponibil","best":"Curs mai bun","pay":"Plătești","receive":"Primești","base":"Fără comision","feeCost":"Comision","comparison":"Compararea băncilor"},"ru":{"rates":"Курсы","convert":"Конвертер","banks":"Банки","amount":"Сумма","result":"Результат","swap":"Поменять","copy":"Копировать","multi":"Несколько валют","buy":"Купить","sell":"Продать","fee":"Комиссия","chooseCurrency":"Выберите валюту","searchCurrency":"Код или название валюты","nothing":"Валюты не найдены","close":"Закрыть","addCurrency":"Добавить валюту","removeCurrency":"Удалить валюту","copyAll":"Копировать всё","brand":"Финансы всегда под рукой","options_title":"Настройки","section_language":"Язык","section_theme":"Тема","theme_light":"Светлая","theme_dark":"Тёмная","theme_system":"Системная","theme_custom":"Своя","section_source":"Источник курса","section_currencies":"Валюты","section_accessibility":"Доступность","section_advanced":"Дополнительно","classic_design":"Дизайн","precise_rate":"Точный курс (4 знака)","clear_cache":"Очистить кеш","saved":"Сохранено","loading":"Загрузка…","nodata":"Курс недоступен","best":"Выгоднее","pay":"Вы платите","receive":"Вы получаете","base":"Без комиссии","feeCost":"Комиссия","comparison":"Сравнение банков"},"sk":{"rates":"Kurzy","convert":"Prevodník","banks":"Banky","amount":"Suma","result":"Výsledok","swap":"Vymeniť","copy":"Kopírovať","multi":"Viac mien","buy":"Kúpiť","sell":"Predať","fee":"Poplatok","chooseCurrency":"Vyberte menu","searchCurrency":"Kód alebo názov meny","nothing":"Žiadne meny sa nenašli","close":"Zavrieť","addCurrency":"Pridať menu","removeCurrency":"Odstrániť menu","copyAll":"Kopírovať všetko","brand":"Financie na dosah","options_title":"Nastavenia","section_language":"Jazyk","section_theme":"Motív","theme_light":"Svetlý","theme_dark":"Tmavý","theme_system":"Systémový","theme_custom":"Vlastný","section_source":"Zdroj kurzu","section_currencies":"Meny","section_accessibility":"Prístupnosť","section_advanced":"Pokročilé","classic_design":"Vzhľad","precise_rate":"Presný kurz (4 desatinné miesta)","clear_cache":"Vymazať vyrovnávaciu pamäť","saved":"Uložené","loading":"Načítava sa…","nodata":"Kurz nedostupný","best":"Lepší kurz","pay":"Zaplatíte","receive":"Dostanete","base":"Bez poplatku","feeCost":"Poplatok","comparison":"Porovnanie bánk"},"sl":{"rates":"Tečaji","convert":"Pretvornik","banks":"Banke","amount":"Znesek","result":"Rezultat","swap":"Zamenjaj","copy":"Kopiraj","multi":"Več valut","buy":"Kupi","sell":"Prodaj","fee":"Provizija","chooseCurrency":"Izberite valuto","searchCurrency":"Koda ali ime valute","nothing":"Ni najdenih valut","close":"Zapri","addCurrency":"Dodaj valuto","removeCurrency":"Odstrani valuto","copyAll":"Kopiraj vse","brand":"Finance na dosegu roke","options_title":"Nastavitve","section_language":"Jezik","section_theme":"Tema","theme_light":"Svetla","theme_dark":"Temna","theme_system":"Sistemska","theme_custom":"Po meri","section_source":"Vir tečaja","section_currencies":"Valute","section_accessibility":"Dostopnost","section_advanced":"Napredno","classic_design":"Videz","precise_rate":"Natančen tečaj (4 decimalke)","clear_cache":"Počisti predpomnilnik","saved":"Shranjeno","loading":"Nalaganje…","nodata":"Tečaj ni na voljo","best":"Boljši tečaj","pay":"Plačate","receive":"Prejmete","base":"Brez provizije","feeCost":"Provizija","comparison":"Primerjava bank"},"sq":{"rates":"Kurset","convert":"Konvertues","banks":"Bankat","amount":"Shuma","result":"Rezultati","swap":"Ndërro","copy":"Kopjo","multi":"Disa monedha","buy":"Bli","sell":"Shit","fee":"Komisioni","chooseCurrency":"Zgjidh monedhën","searchCurrency":"Kodi ose emri i monedhës","nothing":"Nuk u gjet asnjë monedhë","close":"Mbyll","addCurrency":"Shto monedhë","removeCurrency":"Hiq monedhën","copyAll":"Kopjo të gjitha","brand":"Financat pranë jush","options_title":"Cilësimet","section_language":"Gjuha","section_theme":"Tema","theme_light":"E çelët","theme_dark":"E errët","theme_system":"Sistemi","theme_custom":"E personalizuar","section_source":"Burimi i kursit","section_currencies":"Monedhat","section_accessibility":"Aksesueshmëria","section_advanced":"Të avancuara","classic_design":"Pamja","precise_rate":"Kurs i saktë (4 shifra dhjetore)","clear_cache":"Pastro cache","saved":"U ruajt","loading":"Po ngarkohet…","nodata":"Kursi nuk është i disponueshëm","best":"Kurs më i mirë","pay":"Paguani","receive":"Merrni","base":"Pa komision","feeCost":"Komisioni","comparison":"Krahasimi i bankave"},"sr":{"rates":"Курсеви","convert":"Конвертор","banks":"Банке","amount":"Износ","result":"Резултат","swap":"Замени","copy":"Копирај","multi":"Више валута","buy":"Купи","sell":"Продај","fee":"Накнада","chooseCurrency":"Изаберите валуту","searchCurrency":"Код или назив валуте","nothing":"Нема пронађених валута","close":"Затвори","addCurrency":"Додај валуту","removeCurrency":"Уклони валуту","copyAll":"Копирај све","brand":"Финансије надохват руке","options_title":"Подешавања","section_language":"Језик","section_theme":"Тема","theme_light":"Светла","theme_dark":"Тамна","theme_system":"Системска","theme_custom":"Прилагођена","section_source":"Извор курса","section_currencies":"Валуте","section_accessibility":"Приступачност","section_advanced":"Напредно","classic_design":"Изглед","precise_rate":"Прецизан курс (4 децимале)","clear_cache":"Очисти кеш","saved":"Сачувано","loading":"Учитавање…","nodata":"Курс није доступан","best":"Бољи курс","pay":"Плаћате","receive":"Добијате","base":"Без накнаде","feeCost":"Накнада","comparison":"Поређење банака"},"sv":{"rates":"Kurser","convert":"Omvandlare","banks":"Banker","amount":"Belopp","result":"Resultat","swap":"Byt","copy":"Kopiera","multi":"Flera valutor","buy":"Köp","sell":"Sälj","fee":"Avgift","chooseCurrency":"Välj valuta","searchCurrency":"Valutakod eller namn","nothing":"Inga valutor hittades","close":"Stäng","addCurrency":"Lägg till valuta","removeCurrency":"Ta bort valuta","copyAll":"Kopiera allt","brand":"Ekonomi nära till hands","options_title":"Inställningar","section_language":"Språk","section_theme":"Tema","theme_light":"Ljust","theme_dark":"Mörkt","theme_system":"System","theme_custom":"Anpassat","section_source":"Kurskälla","section_currencies":"Valutor","section_accessibility":"Tillgänglighet","section_advanced":"Avancerat","classic_design":"Utseende","precise_rate":"Exakt kurs (4 decimaler)","clear_cache":"Rensa cache","saved":"Sparat","loading":"Läser in…","nodata":"Kurs ej tillgänglig","best":"Bättre kurs","pay":"Du betalar","receive":"Du får","base":"Utan avgift","feeCost":"Avgift","comparison":"Jämför banker"},"tr":{"rates":"Kurlar","convert":"Dönüştürücü","banks":"Bankalar","amount":"Tutar","result":"Sonuç","swap":"Değiştir","copy":"Kopyala","multi":"Birden çok para birimi","buy":"Al","sell":"Sat","fee":"Komisyon","chooseCurrency":"Para birimi seçin","searchCurrency":"Para birimi kodu veya adı","nothing":"Para birimi bulunamadı","close":"Kapat","addCurrency":"Para birimi ekle","removeCurrency":"Para birimini kaldır","copyAll":"Tümünü kopyala","brand":"Finans her an elinizin altında","options_title":"Ayarlar","section_language":"Dil","section_theme":"Tema","theme_light":"Açık","theme_dark":"Koyu","theme_system":"Sistem","theme_custom":"Özel","section_source":"Kur kaynağı","section_currencies":"Para birimleri","section_accessibility":"Erişilebilirlik","section_advanced":"Gelişmiş","classic_design":"Görünüm","precise_rate":"Hassas kur (4 ondalık)","clear_cache":"Önbelleği temizle","saved":"Kaydedildi","loading":"Yükleniyor…","nodata":"Kur kullanılamıyor","best":"Daha iyi kur","pay":"Ödeyeceğiniz","receive":"Alacağınız","base":"Komisyonsuz","feeCost":"Komisyon","comparison":"Banka karşılaştırması"}};
for(const [lang,metals] of Object.entries({"be": {"XAU": "Золата", "XAG": "Срэбра", "XPT": "Плаціна", "XPD": "Паладый"}, "bg": {"XAU": "Злато", "XAG": "Сребро", "XPT": "Платина", "XPD": "Паладий"}, "bs": {"XAU": "Zlato", "XAG": "Srebro", "XPT": "Platina", "XPD": "Paladij"}, "cs": {"XAU": "Zlato", "XAG": "Stříbro", "XPT": "Platina", "XPD": "Palladium"}, "da": {"XAU": "Guld", "XAG": "Sølv", "XPT": "Platin", "XPD": "Palladium"}, "de": {"XAU": "Gold", "XAG": "Silber", "XPT": "Platin", "XPD": "Palladium"}, "el": {"XAU": "Χρυσός", "XAG": "Άργυρος", "XPT": "Πλατίνα", "XPD": "Παλλάδιο"}, "es": {"XAU": "Oro", "XAG": "Plata", "XPT": "Platino", "XPD": "Paladio"}, "et": {"XAU": "Kuld", "XAG": "Hõbe", "XPT": "Plaatina", "XPD": "Pallaadium"}, "fi": {"XAU": "Kulta", "XAG": "Hopea", "XPT": "Platina", "XPD": "Palladium"}, "fr": {"XAU": "Or", "XAG": "Argent", "XPT": "Platine", "XPD": "Palladium"}, "hr": {"XAU": "Zlato", "XAG": "Srebro", "XPT": "Platina", "XPD": "Paladij"}, "hu": {"XAU": "Arany", "XAG": "Ezüst", "XPT": "Platina", "XPD": "Palládium"}, "is": {"XAU": "Gull", "XAG": "Silfur", "XPT": "Platína", "XPD": "Palladíum"}, "it": {"XAU": "Oro", "XAG": "Argento", "XPT": "Platino", "XPD": "Palladio"}, "lt": {"XAU": "Auksas", "XAG": "Sidabras", "XPT": "Platina", "XPD": "Paladis"}, "lv": {"XAU": "Zelts", "XAG": "Sudrabs", "XPT": "Platīns", "XPD": "Pallādijs"}, "mk": {"XAU": "Злато", "XAG": "Сребро", "XPT": "Платина", "XPD": "Паладиум"}, "mt": {"XAU": "Deheb", "XAG": "Fidda", "XPT": "Platinu", "XPD": "Palladju"}, "nl": {"XAU": "Goud", "XAG": "Zilver", "XPT": "Platina", "XPD": "Palladium"}, "no": {"XAU": "Gull", "XAG": "Sølv", "XPT": "Platina", "XPD": "Palladium"}, "pl": {"XAU": "Złoto", "XAG": "Srebro", "XPT": "Platyna", "XPD": "Pallad"}, "pt": {"XAU": "Ouro", "XAG": "Prata", "XPT": "Platina", "XPD": "Paládio"}, "ro": {"XAU": "Aur", "XAG": "Argint", "XPT": "Platină", "XPD": "Paladiu"}, "ru": {"XAU": "Золото", "XAG": "Серебро", "XPT": "Платина", "XPD": "Палладий"}, "sk": {"XAU": "Zlato", "XAG": "Striebro", "XPT": "Platina", "XPD": "Paládium"}, "sl": {"XAU": "Zlato", "XAG": "Srebro", "XPT": "Platina", "XPD": "Paladij"}, "sq": {"XAU": "Ari", "XAG": "Argjendi", "XPT": "Platini", "XPD": "Paladiumi"}, "sr": {"XAU": "Злато", "XAG": "Сребро", "XPT": "Платина", "XPD": "Паладијум"}, "sv": {"XAU": "Guld", "XAG": "Silver", "XPT": "Platina", "XPD": "Palladium"}, "tr": {"XAU": "Altın", "XAG": "Gümüş", "XPT": "Platin", "XPD": "Paladyum"}})) Object.assign(EXTRA_UI[lang],metals);
const UI_LANGUAGES = ["uk","en",...Object.keys(EXTRA_UI).sort()];

async function getLanguage() {
  const { language = 'uk' } = await chrome.storage.sync.get('language');
  return UI_LANGUAGES.includes(language) ? language : "uk";
}
function t(key, lang) {
  const extra = EXTRA_UI[lang];
  if (extra) {
    if (extra[key]) return extra[key];
    const aliases = {settings_tooltip:'options_title',buy_label:'buy',sell_label:'sell',error_no_data:'nodata',version_loading:'loading',rate_label:'rates',popup_title:'brand'};
    if (aliases[key] && extra[aliases[key]]) return extra[aliases[key]];
    if (/^[A-Z]{3}$/.test(key)) { try { const name=new Intl.DisplayNames([lang],{type:'currency'}).of(key); if(name&&name!==key)return name; } catch {} }
  }
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  if (/^[A-Z]{3}$/.test(key) && !dict[key]) { try { return new Intl.DisplayNames([lang],{type:'currency'}).of(key)||key; } catch {} }
  return dict[key] || TRANSLATIONS.en[key] || key;
}
function applyTranslations(lang, root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'), lang);
  });
  root.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.setAttribute('title', t(el.getAttribute('data-i18n-title'), lang));
  });
  document.documentElement.setAttribute('lang', lang);
}

/* ===== Тема ===== */

const FAVICON_COLORS = [
  { name: 'blue',     hex: '#1a73e8' },
  { name: 'midnight', hex: '#38bdf8' },
  { name: 'nord',     hex: '#88c0d0' },
  { name: 'purple',   hex: '#bd93f9' },
  { name: 'brown',    hex: '#8b5a2b' },
  { name: 'green',    hex: '#4ade80' },
  { name: 'red',      hex: '#e11d48' }
];

function pickFaviconColor(accent) {
  const c = hexToRgb(accent);
  if (!c) return 'blue';
  let best = 'blue', bestD = Infinity;
  for (const p of FAVICON_COLORS) {
    const pc = hexToRgb(p.hex);
    const d = (pc.r-c.r)**2 + (pc.g-c.g)**2 + (pc.b-c.b)**2;
    if (d < bestD) { bestD = d; best = p.name; }
  }
  return best;
}

// Shared mapping for the popup, settings and browser toolbar.
function themeIconPath(colorName, size = 128) {
  if (colorName === 'blue') return `icon${size}.png`;
  const prefix = {midnight:'blue',nord:'lightblue',purple:'purple',brown:'brown',green:'green',red:'red'}[colorName];
  return prefix ? `color-fvcn/${prefix}${size === 48 ? 128 : size}.png` : `icon${size}.png`;
}

function setFavicon(colorName) {
  if (typeof document === 'undefined' || !document.head) return;
  const path = themeIconPath(colorName);
  for (const img of document.querySelectorAll('img[data-theme-logo]')) {
    if (img.getAttribute('src') !== path) img.setAttribute('src', path);
  }
  let link = document.querySelector("link[rel='icon'], link[rel='shortcut icon']");
  if (!link) {
    link = document.createElement('link');
    document.head.appendChild(link);
  }
  link.rel = 'icon';
  link.type = 'image/png';
  link.href = path;
}

async function applyThemeValue(theme) {
  const root = document.documentElement;
  ['--bg','--bg-elev','--text','--text-muted','--text-faint',
   '--accent','--border','--hover','--surface-1','--surface-2','--border-strong','--accent-text','--accent-glow'].forEach(v => root.style.removeProperty(v));

  root.dataset.themeMode = theme;
  if (theme === 'custom') {
    let customColors = {};
    try {
      const stored = await chrome.storage.local.get('customColors');
      customColors = stored.customColors || {};
    } catch (e) {}
    applyCustomColors(customColors);
    return;
  }

  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const effective = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;
  root.setAttribute('data-theme', effective);

  setFavicon('blue');
}

function applyCustomColors(colors) {
  const root = document.documentElement;
  const bg = hexToRgb(colors.bg) ? colors.bg : '#1a1a1a';
  const text = hexToRgb(colors.text) ? colors.text : '#e8eaed';
  const accent = hexToRgb(colors.accent) ? colors.accent : '#8ab4f8';

  const isDark = luminance(bg) < 0.5;
  const elev   = isDark ? mixHex(bg, '#ffffff', 0.07) : mixHex(bg, '#000000', 0.04);
  const border = isDark ? mixHex(bg, '#ffffff', 0.18) : mixHex(bg, '#000000', 0.14);
  const hover  = isDark ? mixHex(bg, '#ffffff', 0.12) : mixHex(bg, '#000000', 0.06);
  const muted  = mixHex(text, bg, 0.45);
  const faint  = mixHex(text, bg, 0.6);

  root.setAttribute('data-theme', isDark ? 'dark' : 'light');
  root.style.setProperty('--bg', bg);
  root.style.setProperty('--bg-elev', elev);
  root.style.setProperty('--surface-1',mixHex(bg,isDark?'#ffffff':'#000000',0.09));
  root.style.setProperty('--surface-2',mixHex(bg,isDark?'#ffffff':'#000000',0.14));
  root.style.setProperty('--border-strong',mixHex(bg,isDark?'#ffffff':'#000000',0.26));
  root.style.setProperty('--accent-text',luminance(accent) > 0.5?'#10141a':'#ffffff');
  root.style.setProperty('--accent-glow',mixHex(bg,accent,0.25));
  root.style.setProperty('--text', text);
  root.style.setProperty('--text-muted', muted);
  root.style.setProperty('--text-faint', faint);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--border', border);
  root.style.setProperty('--hover', hover);

  setFavicon(pickFaviconColor(accent));
}

/* ============================================================
   Джерела курсу
   ============================================================ */

const SOURCES = {
  nbu:    'https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json',
  privat: 'https://api.privatbank.ua/p24api/pubinfo?exchange&json&coursid=11',
  mono:   'https://api.monobank.ua/bank/currency'
};

const ISO_NUMERIC = {
  BDT:50, IDR:360, IQD:368, IRR:364, LBP:422, PKR:586, SDG:938, VND:704, USD:840, EUR:978, GBP:826, PLN:985, CNY:156, CHF:756, JPY:392, CAD:124,
  AUD:36,  TRY:949, SEK:752, NOK:578, DKK:208, CZK:203, HUF:348, RON:946,
  ILS:376, KRW:410, SGD:702, HKD:344, NZD:554, MXN:484, INR:356,
  TND:788, EGP:818, DZD:12,  AED:784, SAR:682,
  AZN:944, GEL:981, KZT:398, MYR:458, THB:764,
  MDL:498, ZAR:710, RSD:941, XDR:960,
  XAU:959, XAG:961, XPT:962, XPD:964
};
const NUMERIC_TO_CC = Object.fromEntries(
  Object.entries(ISO_NUMERIC).map(([k, v]) => [v, k])
);

/* Помечаем 429 как «просто подожди» — не как ошибку */
function makeRateLimitError(status) {
  const e = new Error('HTTP ' + status);
  e.rateLimited = true;
  e.status = status;
  return e;
}

async function fetchFromSource(source, lang) {
  if (source === 'privat') return fetchPrivat(lang);
  if (source === 'mono')   return fetchMono(lang);
  return fetchNBU(lang);
}

async function fetchNBU(lang) {
  const res = await fetch(SOURCES.nbu, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
  if (res.status === 429) throw makeRateLimitError(429);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  return data.map(item => ({
    cc: item.cc,
    name: t(item.cc, lang) || item.txt,
    rate: item.rate,
    date: item.exchangedate,
    hasBuySell: false
  }));
}

async function fetchPrivat(lang) {
  const res = await fetch(SOURCES.privat, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
  if (res.status === 429) throw makeRateLimitError(429);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const data = await res.json();
  return data
    .filter(item => item.base_ccy === 'UAH' && item.ccy !== 'RUR')
    .map(item => ({
      cc: item.ccy,
      name: t(item.ccy, lang) || item.ccy,
      buy: parseFloat(item.buy),
      sell: parseFloat(item.sale),
      date: null,
      hasBuySell: true
    }));
}

async function fetchMono(lang) {
  const res = await fetch(SOURCES.mono, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
  if (res.status === 429) throw makeRateLimitError(429);
  if (!res.ok) throw new Error('HTTP ' + res.status);

  const data = await res.json();
  if (!Array.isArray(data)) {
    console.warn('[МоноБанк] Несподівана відповідь:', data);
    throw new Error('Invalid MonoBank response');
  }

  const UAH = 980;
  const USD = 840;
  const EUR = 978;
  const rows = [];

  for (const item of data) {
    if (!item) continue;
    const a = item.currencyCodeA;
    const b = item.currencyCodeB;

    let cc = null;
    let buy   = item.rateBuy;
    let sell  = item.rateSell;
    let cross = item.rateCross;

    // Основной случай: USD/EUR → UAH
    if (b === UAH && NUMERIC_TO_CC[a]) {
      cc = NUMERIC_TO_CC[a];
    }
    // Обратный (бывает): UAH → USD/EUR
    else if (a === UAH && NUMERIC_TO_CC[b]) {
      cc = NUMERIC_TO_CC[b];
      const originalBuy = buy;
      buy   = (sell != null && sell > 0) ? 1 / sell : null;
      sell  = (originalBuy != null && originalBuy > 0) ? 1 / originalBuy : null;
      cross = (cross != null && cross > 0) ? 1 / cross : null;
    }

    if (!cc) continue;

    const value = (cross != null && cross > 0)
      ? cross
      : (buy != null && sell != null
          ? (buy + sell) / 2
          : (buy ?? sell ?? null));

    if (value == null || isNaN(value)) continue;

    rows.push({
      cc,
      name: t(cc, lang) || cc,
      buy,
      sell,
      rate: value,
      date: item.date
        ? new Date(item.date * 1000).toLocaleDateString('uk-UA')
        : null,
      hasBuySell: buy != null || sell != null
    });
  }

  if (rows.length === 0) {
    console.warn(
      '[МоноБанк] Не знайдено пар USD/EUR до UAH. Отримано записів:',
      data.length,
      '— приклад першого:',
      data[0]
    );
  }

  return rows;
}
// One cache format for popup, tools and background; keep last successful time
// separate from retry timing (a 429 must not make stale quotes look fresh).
const RATE_CACHE_TTL = 30 * 60 * 1000;
const rateRequests = new Map();
function validRate(v) { return typeof v === 'number' && Number.isFinite(v) && v > 0; }
function normalizeRateCache(source, rows) {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap(item => {
    if (!item || typeof item !== 'object') return [];
    let cc = item.cc || item.ccy;
    let rate = item.rate, buy = item.buy, sell = item.sell, date = item.date || item.exchangedate || null;
    if (source === 'privat' && item.ccy) {
      if (item.base_ccy !== 'UAH') return [];
      buy = Number(item.buy); sell = Number(item.sale);
    }
    if (source === 'mono' && !cc) {
      const a = item.currencyCodeA, b = item.currencyCodeB;
      if (b === 980) { cc = NUMERIC_TO_CC[a]; buy = item.rateBuy; sell = item.rateSell; rate = item.rateCross; }
      else if (a === 980) { cc = NUMERIC_TO_CC[b]; buy = validRate(item.rateSell) ? 1/item.rateSell : null; sell = validRate(item.rateBuy) ? 1/item.rateBuy : null; rate = validRate(item.rateCross) ? 1/item.rateCross : null; }
      if (item.date) date = new Date(item.date * 1000).toLocaleDateString('uk-UA');
    }
    if (!/^[A-Z]{3}$/.test(cc || '') || cc === 'RUR' || cc === 'RUB' || cc === 'UAH') return [];
    const clean = x => x !== null && x !== undefined && x !== '' && validRate(Number(x)) ? Number(x) : null;
    rate = clean(rate); buy = clean(buy); sell = clean(sell);
    if (source === 'nbu') { buy = null; sell = null; }
    if (rate === null && buy === null && sell === null) return [];
    return [{cc, rate, buy, sell, date, hasBuySell: buy !== null || sell !== null}];
  });
}
async function rateSnapshot(source, lang = 'uk') {
  if (rateRequests.has(source)) return rateRequests.get(source);
  const pending = (async () => {
    const key = `cachedRates_${source}`, atKey = `cachedAt_${source}`, retryKey = `rateRetry_${source}`;
    const previousKey = `previousBankRates_${source}`;
    const saved = await chrome.storage.local.get([key, atKey, retryKey, previousKey]);
    let rates = normalizeRateCache(source, saved[key]), at = Number(saved[atKey]) || 0;
    let previous = saved[previousKey] || null;
    const snapshot = () => ({rates: rates.map(row => ({...row, name:t(row.cc,lang)})), at, previous, stale: !at || Date.now()-at >= RATE_CACHE_TTL});
    if ((rates.length && at && Date.now()-at < RATE_CACHE_TTL) || Date.now() < (saved[retryKey] || 0)) return snapshot();
    try {
      const fetched = normalizeRateCache(source, await fetchFromSource(source,lang));
      if (!fetched.length) throw new Error('Empty rates');
      // A popup and the background worker can refresh the same source concurrently.
      const latest = await chrome.storage.local.get([key, atKey, previousKey]);
      const latestAt = Number(latest[atKey]) || 0;
      const latestRates = normalizeRateCache(source, latest[key]);
      if (latestAt > at && latestRates.length && Date.now()-latestAt < RATE_CACHE_TTL) {
        rates = latestRates; at = latestAt; previous = latest[previousKey] || null;
        return snapshot();
      }
      const updates = {};
      if (source === 'privat' || source === 'mono') {
        previous = latestAt && latestRates.length ? {at:latestAt, rates:latestRates} : null;
        updates[previousKey] = previous;
      }
      rates = fetched; at = Date.now();
      await chrome.storage.local.set({...updates,[key]:rates,[atKey]:at,[retryKey]:0});
    } catch (err) {
      await chrome.storage.local.set({[retryKey]:Date.now()+(err.rateLimited ? RATE_CACHE_TTL : 2*60*1000)});
    }
    return snapshot();
  })();
  rateRequests.set(source,pending);
  try { return await pending; } finally { rateRequests.delete(source); }
}
