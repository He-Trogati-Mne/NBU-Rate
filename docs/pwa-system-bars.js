/* Shared PWA system bars for internal NBU Rate pages. */
(function () {
  'use strict';
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const apple = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  const media = matchMedia('(prefers-color-scheme: dark)');
  const get = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const valid = value => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
  function initialColor() {
    const mode = get('nbu_site_theme_v2');
    if (mode === 'custom') {
      try { const value = JSON.parse(get('nbu_site_custom_colors_v2') || '{}').bg; if (valid(value)) return value; } catch (_) {}
      return '#1a1a1a';
    }
    return mode === 'light' || (mode !== 'dark' && !media.matches) ? '#f5f6f8' : '#0e1012';
  }
  function setColor(value) {
    if (!valid(value)) return;
    if (meta && meta.content !== value) meta.content = value;
    const n = parseInt(value.slice(1), 16);
    const dark = ((n >> 16 & 255) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) < 128;
    if (apple) apple.content = dark ? 'black-translucent' : 'default';
  }
  setColor(initialColor());
  const manifest = document.createElement('link');
  manifest.rel = 'manifest';
  manifest.href = /Android/i.test(navigator.userAgent || '') ? '/manifest-android.webmanifest?v=23' : '/manifest.webmanifest?v=23';
  document.head.appendChild(manifest);
  function update() {
    const color = getComputedStyle(root).getPropertyValue('--bg').trim();
    setColor(valid(color) ? color : initialColor());
  }
  document.addEventListener('DOMContentLoaded', update, {once:true});
  window.addEventListener('load', update, {once:true});
  window.addEventListener('nbu-theme-change', update);
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  if (media.addEventListener) media.addEventListener('change', update); else media.addListener(update);
  new MutationObserver(update).observe(root, {attributes:true, attributeFilter:['style','class','data-theme','data-page-theme','data-scheme']});
})();
