(() => {
  'use strict';
  if (location.origin !== 'https://nbu-rate.info' && location.origin !== 'https://www.nbu-rate.info') return;
  const endpoint = '/api/nbu-status';
  const key = 'nbu_presence_id_v1';
  const opt = 'nbu_presence_optout';
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  let last = 0, pending = null;

  function enabled() {
    try { return navigator.globalPrivacyControl !== true && localStorage.getItem(opt) !== '1'; }
    catch { return false; }
  }
  function stored() {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  }
  function dailyId() {
    const day = new Date().toISOString().slice(0, 10);
    const saved = stored();
    if (saved?.day === day && uuid.test(saved.id)) return saved.id;
    const id = crypto.randomUUID();
    localStorage.setItem(key, JSON.stringify({day, id}));
    return id;
  }
  async function send(method, id) {
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), 9000);
    try {
      const response = await fetch(endpoint, {
        method, body: JSON.stringify({id}), credentials: 'omit', cache: 'no-store',
        headers: {'Content-Type':'application/json'}, signal: control.signal
      });
      return response.ok && (await response.json()).ok === true;
    } catch { return false; }
    finally { clearTimeout(timer); }
  }
  function pulse() {
    if (pending) return pending;
    if (!enabled() || document.hidden || Date.now() - last < 90000) return Promise.resolve();
    let id;
    try { id = dailyId(); } catch { return Promise.resolve(); }
    pending = send('POST', id).then(ok => {
      if (ok && enabled()) last = Date.now();
    }).finally(() => { pending = null; });
    return pending;
  }
  async function setEnabled(yes) {
    last = 0;
    if (yes) return pulse();
    const id = stored()?.id;
    try { localStorage.removeItem(key); } catch {}
    if (!uuid.test(id)) return;
    if (pending) await pending;
    await send('DELETE', id);
  }
  window.NbuPresence = {setEnabled, pulse};
  document.addEventListener('visibilitychange', pulse);
  window.addEventListener('online', pulse);
  window.addEventListener('pageshow', pulse);
  window.addEventListener('storage', e => {
    if (e.key === opt) { last = 0; if (enabled()) pulse(); }
  });
  setInterval(pulse, 120000);
  pulse();
})();
