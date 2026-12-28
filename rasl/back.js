/* One back button for every 3D page and the world map. It first closes what is open
   (a room, an apartment, a floor, a panel), then goes to the previous page or to the map.
   Inside the app's own window the app already shows a back button, so there it steps aside. */
(() => {
  const me = document.currentScript, MAP = /naxsha\.html$/.test(location.pathname), framed = window.top !== window.self;
  if (framed && !MAP) return;
  const home = new URL(MAP ? './' : 'naxsha.html#1.1/26/38', me.src).href;
  const STEPS = MAP ? ['#sx', '[data-up]', '#card [data-x]'] : ['#lbx', '#lbc', '#lbClose', '#lbX', '#ox', '#cx', '#vsX', '#vClose', '#iClose', '#bOut', '#shBack', '#shX', '.shx', '#ucX', 'button[data-close]', '#drawerX', '[data-go="exit"]', '#iback', '#fback', '#backBtn', '#back', '#tofloor', '#vback', '#toplan', '#bBack'];
  const onTop = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.disabled) return false; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false; const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
  const first = list => { for (const s of list) for (const e of document.querySelectorAll(s)) if (onTop(e)) return e; return null; };
  const inner = () => first(STEPS) || (MAP ? [...document.querySelectorAll('#crumb button')].slice(-2, -1)[0] : null);
  const b = document.createElement('button'); b.type = 'button'; b.id = 'raslBack';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
  b.style.cssText = 'all:unset;box-sizing:border-box;position:fixed;right:0;top:' + (me.dataset.top || 'max(160px,22%)') + ';z-index:2147483000;width:48px;height:52px;display:grid;place-items:center;cursor:pointer;background:#0d2149;color:#fff;border:1px solid #ffffff59;border-right:0;border-radius:14px 0 0 14px;box-shadow:0 2px 12px #0006;-webkit-tap-highlight-color:transparent';
  const css = document.createElement('style'); css.textContent = '#raslBack[hidden]{display:none!important}#raslBack:focus-visible{outline:3px solid #dcc48e!important;outline-offset:2px}@media print{#raslBack{display:none!important}}';
  const text = () => { const l = document.documentElement.lang; const t = l === 'en' ? 'Back' : l === 'de' ? 'Zurück' : l === 'ar' ? 'رجوع' : 'گەڕانەوە'; if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); } };
  b.addEventListener('click', () => { const e = inner(); if (e) { e.click(); return; } let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (x) { } if (same && history.length > 1) history.back(); else location.href = home; });
  const sync = () => { text(); const ins = MAP && document.getElementById('ins'); b.hidden = !!first(['#vrx', '#vrexit']) || !!ins && !ins.hidden || framed && !inner(); };
  const start = () => { document.head.append(css); document.body.append(b); sync(); setInterval(() => { if (!document.hidden) sync(); }, 500); };
  document.body ? start() : addEventListener('DOMContentLoaded', start);
})();
