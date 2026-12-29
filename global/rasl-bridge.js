/* One app: the Rasl projects app (projects, 3D, 360°, floors, units, payment plans, contracts, market)
   runs inside Rasl Real Estate Global, with the same login, the same top ads and the team sales system. */
(function () {
  'use strict';
  var SB_URL = 'https://wmdegnafpgzhnpplnxqo.supabase.co', SB_KEY = 'sb_publishable_dxpf26f9ouYPLBDryIahKQ_53ZWlSIa';
  var RASL = '../rasl/index.html?shell=1&v=162';
  try { if (!localStorage.getItem('nh-lang')) localStorage.setItem('nh-lang', 'ku'); } catch (e) { }
  var sb = null; function client() { if (!sb && window.supabase) { try { sb = window.supabase.createClient(SB_URL, SB_KEY); } catch (e) { } } return sb; }
  function lang() { try { var l = (document.documentElement.lang || '').slice(0, 2); var s = JSON.parse(localStorage.getItem('rasl_st') || 'null'); return l || (s && s.lang) || 'ku'; } catch (e) { return 'ku'; } }
  var L = { proj: { ku: 'پڕۆژەکان', ckb: 'پڕۆژەکان', ar: 'المشاريع', en: 'Projects', tr: 'Projeler',de:'Projekte' } };
  function t(k) { var o = L[k], l = lang(); return o[l] || o.ku; }
  var css = document.createElement('style');
  css.textContent = '#rbx{position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;background:#F5F8FB}#rbx.on{display:flex}' +
    '#rbx .rb-top{display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top) + 8px) 12px 8px;background:#F5F8FB;color:#102B46;border-bottom:1px solid #DFE7EF;font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif}' +
    '#rbx .rb-top button{border:1px solid #DFE7EF;border-radius:10px;background:#fff;color:#102B46;font:inherit;min-height:44px;padding:0 12px;cursor:pointer;white-space:nowrap}' +
    '#rbx .rb-top .rb-x{display:inline-flex;align-items:center;gap:4px;font-weight:700;flex-shrink:0}#rbx .rb-top button.on{background:#173F63;border-color:#173F63;color:#fff}#rbx .rb-tabs{display:flex;gap:6px;overflow-x:auto;flex:1;scrollbar-width:none}#rbx .rb-tabs::-webkit-scrollbar{display:none}' +
    '#rbx .rb-top .rb-lg{padding:0;border:0;background:none;flex-shrink:0;line-height:0}#rbx .rb-lg img{border-radius:10px;display:block}#rbx [hidden]{display:none!important}#rbx iframe{flex:1;width:100%;border:0;background:#F5F8FB}' +
    '#rbs{position:fixed;inset:0;z-index:9100;display:none;align-items:flex-end;justify-content:center;background:rgba(16,43,70,.45)}#rbs.on{display:flex}' +
    '#rbs .p{width:100%;max-width:560px;background:#fff;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));font:14px Inter,"Noto Sans Arabic",system-ui,sans-serif;color:#172B3A;direction:rtl}' +
    '#rbs h3{margin:0 0 4px;color:#102B46;font-size:17px}#rbs label{display:block;margin:10px 0 4px;font-weight:600;font-size:13px}#rbs input{width:100%;box-sizing:border-box;min-height:44px;border:1px solid #DFE7EF;border-radius:10px;padding:0 12px;font:inherit}' +
    '#rbs .row{display:flex;gap:8px;margin-top:14px}#rbs .row button{flex:1;min-height:46px;border-radius:12px;border:1px solid #DFE7EF;background:#fff;font:600 15px inherit;cursor:pointer}#rbs .row .go{background:#173F63;color:#fff;border-color:#173F63}#rbs .m{min-height:18px;margin-top:8px;font-size:13px;color:#B42318}#rbs .m.ok{color:#1E7A4C}#rbs small{color:#5A6B7D}#rbs .pts{margin-top:10px;background:#FBF1DA;color:#5A430B;border-radius:10px;padding:8px 12px;font-size:14px}#rbs .p{max-height:88vh;max-height:calc(100dvh - env(safe-area-inset-top) - 24px);overflow:auto}#rbs .ch{display:flex;gap:6px;flex-wrap:wrap}#rbs .ch button{flex:1;min-width:70px;min-height:42px;border-radius:10px;border:1px solid #DFE7EF;background:#fff;font:600 13px inherit;cursor:pointer;color:#172B3A}#rbs .ch button.on{background:#173F63;color:#fff;border-color:#173F63}#rbs .pi{margin-top:6px;padding:8px 10px;border-radius:8px;background:#F5F8FB;font-size:12px;line-height:1.6;white-space:pre-line}' +
    'nav[aria-label="Main"] a.rb-proj{cursor:pointer}body.rb-open nav[aria-label="Main"] a{color:#5A6B7D!important;font-weight:500!important}body.rb-open nav[aria-label="Main"] a.rb-proj{color:#173F63!important;font-weight:700!important}';
  document.head.appendChild(css);

  // ---------- the projects screen ----------
  var box = document.createElement('div'); box.id = 'rbx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Projects');
  var TABS = [['projects', 'پڕۆژەکان'], ['world', 'نەخشەی جیهان'], ['lands', 'زەوییەکانی هەولێر'], ['map', 'ڕێگا'], ['market', 'بازاڕ · کڕین و فرۆشتن'], ['accounts', 'گرێبەست و حیسابات'], ['contact', 'پەیوەندی']];
  box.innerHTML = '<div class="rb-top"><button type="button" data-rb="home" class="rb-lg" aria-label="Rasl Real Estate Global"><img src="logo-mark.png" alt="" width="38" height="38"></button><button type="button" data-rb="x" aria-label="گەڕانەوە" class="rb-x"><svg width="18" height="18" viewBox="0 0 22 22" aria-hidden="true"><path d="M8 4l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>گەڕانەوە</button><div class="rb-tabs">' + TABS.map(function (x) { return '<button type="button" data-rb="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  var frame = null, pushed = false;
  // German chosen in the app is German in the projects too; leaving German there goes back to the app's language
  function sameLang() { try { var a = localStorage.getItem('reg_lang') || 'ku', n = localStorage.getItem('nh-lang'); if ((a === 'de') === (n === 'de')) return; n = a === 'tr' ? 'en' : a; localStorage.setItem('nh-lang', n); if (frame && frame.contentWindow && frame.contentWindow.setLang) frame.contentWindow.setLang(n); } catch (e) { } }
  function go(hash) {
    sameLang();
    if (!frame) { frame = document.createElement('iframe'); frame.title = 'Rasl projects'; frame.allow = 'geolocation; web-share; fullscreen; xr-spatial-tracking; gyroscope; accelerometer; clipboard-write'; frame.src = RASL + '#' + hash; box.appendChild(frame); }
    else { try { var fl = frame.contentWindow.location; fl.replace(fl.href.split('#')[0] + '#' + hash); } catch (e) { frame.src = RASL + '#' + hash; } }
    [].forEach.call(box.querySelectorAll('[data-rb]'), function (b) { b.classList.toggle('on', b.getAttribute('data-rb') === hash); });
  }
  // Back: one step inside the projects app (card, photo, page…); only at its first page does it close the projects screen
  function stepBack() { try { return !!(frame && frame.contentWindow && frame.contentWindow.raslBack && frame.contentWindow.raslBack()); } catch (e) { return false; } }
  function shut() { box.classList.remove('on'); document.body.style.overflow = ''; }
  function onBack(fromBack, all) { if (!all && stepBack()) return true; shut(); return false; }
  function open(hash) {
    if (!document.body.contains(box)) document.body.appendChild(box);
    [].forEach.call(box.querySelectorAll('[data-rb=market],[data-rb=accounts]'), function (b) { b.hidden = guest(); });
    box.classList.add('on'); document.body.style.overflow = 'hidden'; go(hash || 'projects');
    if (window.RBack) window.RBack.push('rbx', onBack);
    else if (!pushed) { try { history.pushState({ rbx: 1 }, '', location.href); pushed = true; } catch (e) { } }
  }
  // a visitor without a code sees the projects first; the market and the accounts are for members
  var guest = function () { return !(window.raslSignedIn && window.raslSignedIn()); };
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-act="browse"]'); if (!b) return; e.preventDefault(); e.stopPropagation(); if (!b.getAttribute('data-open') && /^#?(Welcome)?$/.test(location.hash)) { location.hash = '#Main'; return; } open(b.getAttribute('data-open') || 'projects'); }, true);
  window.closeRasl = function () { close(); };
  function close(fromPop) {
    if (!box.classList.contains('on')) return; shut();
    if (window.RBack) { if (!fromPop) window.RBack.done('rbx'); return; }
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) { } } pushed = false;
  }
  window.addEventListener('popstate', function () { if (!window.RBack && box.classList.contains('on')) close(true); });
  box.addEventListener('click', function (e) { var b = e.target.closest('[data-rb]'); if (!b) return; var k = b.getAttribute('data-rb'); if (k === 'home') { if (window.RBack && window.RBack.clear) window.RBack.clear(); shut(); location.hash = '#Main'; return; } if (k === 'x') { if (!stepBack()) close(); } else go(k); });
  window.openRasl = open;
  // the app's own bottom bar stays under the projects, so every part is one tap away
  function fit() {
    var on = box.classList.contains('on'), nav = document.querySelector('nav[aria-label="Main"]'), r = nav && nav.getBoundingClientRect();
    var ok = on && !guest() && r && r.height > 0 && r.height < 120 && Math.abs(r.bottom - window.innerHeight) < 3;
    box.style.bottom = ok ? Math.round(r.height) + 'px' : ''; document.body.classList.toggle('rb-open', on);
    if (on) [].forEach.call(box.querySelectorAll('[data-rb=market],[data-rb=accounts]'), function (b) { b.hidden = guest(); });
  }
  new MutationObserver(fit).observe(box, { attributes: true, attributeFilter: ['class'] }); window.addEventListener('resize', fit); setInterval(function () { if (box.classList.contains('on')) fit(); }, 1000);
  document.addEventListener('click', function (e) {
    if (!box.classList.contains('on')) return; var a = e.target.closest && e.target.closest('nav[aria-label="Main"] a[href^="#"]'); if (!a) return;
    e.preventDefault(); e.stopPropagation(); var h = a.getAttribute('href'); if (window.RBack && window.RBack.clear) window.RBack.clear(); shut(); if (location.hash !== h) location.hash = h;
  }, true);
  // ?open=p-ID: a shared project (or the map, the market...) opens at once, with or without an account
  try {
    var oq = new URLSearchParams(location.search).get('open');
    if (oq) { sessionStorage.setItem('rasl_now', oq); } else { oq = sessionStorage.getItem('rasl_now'); }
    if (oq && /^[A-Za-z0-9-]{1,60}$/.test(oq)) { history.replaceState(null, '', location.pathname + location.hash); var go1 = function () { setTimeout(function () { try { sessionStorage.removeItem('rasl_now'); } catch (e) { } open(oq); }, 350); }; if (document.readyState === 'complete') go1(); else window.addEventListener('load', go1); }
  } catch (e) { }
  // a plot or home tapped on the world map opens on its own page of this site
  window.raslOpenLot = function (id) { var f = function () { if (window.raslLotPage) window.raslLotPage(id); }; shut(); if (window.RBack) window.RBack.closeAll(f); else { close(); f(); } };

  // ---------- bottom bar: a Projects tab next to Home ----------
  var ICON = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4 21V8l6-4v17M10 21V10l10 4v7M2 21h20M7 10h.01M7 14h.01M7 18h.01M14 16h2M14 19h2"/></svg>';
  function addTab(nav) {
    if (nav.querySelector('.rb-proj')) return; var first = nav.querySelector('a'); if (!first) return;
    var a = first.cloneNode(true); a.className = 'rb-proj'; a.removeAttribute('href'); a.setAttribute('role', 'button'); a.setAttribute('tabindex', '0');
    a.style.fontWeight = '500'; a.style.color = ''; a.innerHTML = ICON + '<span>' + t('proj') + '</span>';
    a.addEventListener('click', function (e) { e.preventDefault(); open('projects'); });
    first.insertAdjacentElement('afterend', a);
  }
  function scan() { [].forEach.call(document.querySelectorAll('nav[aria-label="Main"]'), addTab); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true }); scan();

  // ---------- ?rasl=p-ID (or a unit code): the public projects page sends a seller here; it opens once the member is signed in ----------
  try { var want = new URLSearchParams(location.search).get('rasl'); if (want && /^[A-Za-z0-9-]{1,60}$/.test(want)) sessionStorage.setItem('rasl_open', want); } catch (e) { }
  var tries = 0, wait = setInterval(function () {
    var h; try { h = sessionStorage.getItem('rasl_open'); } catch (e) { } if (!h) { clearInterval(wait); return; }
    if (++tries > 1200) { clearInterval(wait); return; }
    if (location.hash !== '#Main' || !window.raslSignedIn || !window.raslSignedIn()) return;
    clearInterval(wait); try { sessionStorage.removeItem('rasl_open'); } catch (e) { } open(h);
    // the unit chosen on the public page: its sale form opens ready, with the name and price
    var pre = null; try { pre = JSON.parse(sessionStorage.getItem('rasl_sale') || 'null'); sessionStorage.removeItem('rasl_sale'); } catch (e) { }
    if (pre && pre.title && pre.h === h && Date.now() - pre.ts < 36e5) setTimeout(function () { sale({ title: String(pre.title).slice(0, 160), amount: +pre.amount || 0, cur: pre.cur, needUnit: !!pre.needUnit, project: /^p-/.test(h) ? h.slice(2) : /^(manhattan|M\d-)/.test(h) ? 'manhattan' : '' }); }, 900);
  }, 500);

  // ---------- Rasl project ads: open the project here instead of a new tab ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="rasl:"]'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var av = document.getElementById('adView'); if (av) { var c = av.querySelector('[data-av="close"]'); if (c) c.click(); }
    open('p-' + a.getAttribute('href').slice(5));
  }, true);

  // ---------- team sale: a unit sold through the team counts for the seller and their upline ----------
  var sheet = document.createElement('div'); sheet.id = 'rbs';
  function amt(n) { return n > 0 ? fmt(n) : ''; }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return; var d = e.data || {}; if (d.type === 'rasl-money') { if (window.RMoney) window.RMoney.open(client(), typeof me === 'undefined' ? null : me); return; } if (d.type === 'rasl-team-sale') { if (guest()) { try { sessionStorage.setItem('rasl_open', 'p-' + d.project); sessionStorage.setItem('rasl_sale', JSON.stringify({ title: d.title, amount: d.amount || 0, cur: d.cur, needUnit: !!d.needUnit, h: 'p-' + d.project, ts: Date.now() })); } catch (x) { } var f = function () { location.hash = '#Register'; }; shut(); if (window.RBack && window.RBack.closeAll) window.RBack.closeAll(f); else { close(); f(); } return; } sale(d); }
  });
  window.raslSale = sale; // the home screen's «فرۆشتن» button uses the same sheet
  // the unit's number: sent by the projects app, or the last part of the title ("Project · A-10-03")
  function unitOf(d) { if (d.unit) return String(d.unit); var p = String(d.title || '').split(' · '), l = p[p.length - 1].trim(); return !d.needUnit && p.length > 1 && /^[A-Za-z]*\d*(-\d{1,3}){1,2}[A-Za-z]?$/.test(l) ? l : ''; }
  function terms() {
    var el = document.getElementById('rb_rv'), c = client(); if (!el) return; el.hidden = sheet._deal !== 'reserve'; if (el.hidden || !c) return;
    el.textContent = 'چاوەڕێ بکە…'; sheet._rule = null; var pid = sheet._pid;
    window.RReserve.rule(c, pid || 'none').then(function (r) { if (sheet._pid !== pid || !document.getElementById('rb_rv')) return; sheet._rule = r; el.innerHTML = window.RReserve.terms(r); var p = document.getElementById('rb_p'); if (sheet._deal === 'reserve') { p.value = fmt(r.amount); p.readOnly = true; } }, function () { el.textContent = 'مەرجەکانی حجز نەهاتن. ئینتەرنێت ببینە و دووبارە «حجز» دابگرە.'; });
  }
  function sale(d) {
    var iqd = d.cur === 'IQD'; sheet._pid = String(d.project || '').replace(/[^A-Za-z0-9-]/g, ''); sheet._unit = unitOf(d);
    if (!document.body.contains(sheet)) document.body.appendChild(sheet);
    sheet.innerHTML = '<div class="p" role="dialog" aria-label="فرۆشتن لە ڕێگەی تیم"><div class="rb-hd">' + (window.RBackButton ? window.RBackButton('data-s="x"') : '<button type="button" class="rb-back" data-s="x" aria-label="گەڕانەوە">› گەڕانەوە</button>') + '<b>فرۆشتن لە ڕێگەی تیم</b></div><small>فرۆشتنەکە بە ناوی تۆوە تۆمار دەبێت. دوای پەسەندکردنی خاوەن، کۆمیشن بۆ تۆ و تیمەکەت دابەش دەبێت.</small>' +
      '<label for="rb_t">شوقە</label><input id="rb_t" value="' + String(d.title || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '">' +
      (d.needUnit ? '<label for="rb_u">ژمارەی شوقە / ڤێلا</label><input id="rb_u" dir="ltr" autocomplete="off" placeholder="A-10-03">' : '') +
      (iqd ? '<label for="rb_q">نرخ بە دینار</label><input id="rb_q" inputmode="numeric" value="' + amt(d.amount) + '"><label for="rb_r">نرخی 1 دۆلار بە دینار (دەستکاری بکە)</label><input id="rb_r" inputmode="numeric" value="1,500">' : '') +
      '<label for="rb_a">بڕی فرۆشتن بە دۆلار</label><input id="rb_a" inputmode="numeric" value="' + (iqd ? amt(d.amount / 1500) : amt(d.amount)) + '">' +
      '<div class="pts" id="rb_pts"></div>' +
      '<label>جۆری مامەڵە</label><div class="ch" id="rb_d"><button type="button" class="on" data-d="sale">🏷 فرۆشتن</button><button type="button" data-d="reserve">📌 حجز</button></div>' +
      '<div id="rb_rv" hidden style="margin:10px 0"></div>' +
      '<label>شێوازی پارەدان</label><div class="ch" id="rb_pm"><button type="button" class="on" data-pm="cash">💵 کاش</button><button type="button" data-pm="bank">🏦 بانک</button><button type="button" data-pm="wallet">👛 جزدان</button><button type="button" data-pm="card">💳 کارت</button></div><div class="pi" id="rb_pi" hidden></div>' +
      '<div id="rb_refw" hidden><label for="rb_ref">ژمارەی گواستنەوە / وەسڵ</label><input id="rb_ref" dir="ltr" autocomplete="off" placeholder="#"></div>' +
      '<label for="rb_p" id="rb_pl">بڕی پارەی دراو بە دۆلار</label><input id="rb_p" inputmode="numeric" value="' + (iqd ? amt(d.amount / 1500) : amt(d.amount)) + '"><small id="rb_ph">بێ پارەدان تۆمار ناکرێت. کۆمیشن دوای پەسەندکردنی خاوەن (وەرگرتنی پارەکە) دابەش دەبێت.</small>' +
      '<label for="rb_b">کۆدی ئەندامی کڕیار</label><input id="rb_b" dir="ltr" autocomplete="off" placeholder="IBO-1-…" style="text-transform:uppercase">' + joinHint() +
      (window.RBuyer ? window.RBuyer.section() : '') +
      '<div class="m" id="rb_m"></div><div class="row"><button type="button" data-s="x">داخستن</button><button type="button" class="go" data-s="go">تۆمارکردن</button></div></div>';
    sheet.classList.add('on'); sheet.firstChild.scrollTop = 0;
    if (window.RBack) window.RBack.push('rbs', function () { sheet.classList.remove('on'); });
    var num = function (id) { var el = document.getElementById(id); return el ? Number(String(el.value).replace(/[^0-9.]/g, '')) || 0 : 0; };
    // every $1,000 of the sale is 1 point, the same rule the database applies
    var pts = function () { var a = num('rb_a'); document.getElementById('rb_pts').innerHTML = '⭐ خاڵ: <b>' + (Math.round(a / 10) / 100).toLocaleString('en-US') + '</b> · هەر $1,000 = 1 خاڵ'; };
    document.getElementById('rb_a').addEventListener('input', pts);
    var recalc = function () { if (iqd) document.getElementById('rb_a').value = fmt(num('rb_q') / Math.max(1, num('rb_r'))); pts(); };
    pts();
    if (iqd) { document.getElementById('rb_q').oninput = recalc; document.getElementById('rb_r').oninput = recalc; }
    sheet._deal = 'sale'; sheet._pm = 'cash';
    var bxf = sheet.querySelector('[data-bx-form]'); sheet._buyer = (window.RBuyer && bxf) ? window.RBuyer.bind(bxf, document.getElementById('rb_b')) : null;
    var c0 = client(); if (c0 && !sheet._cfg) c0.from('settings').select('pay_methods').eq('id', 1).maybeSingle().then(function (r) { sheet._cfg = (r.data && r.data.pay_methods) || {}; payInfo(); });
    payInfo();
  }
  // a buyer without a code joins under the seller: their own link carries the seller's code
  function joinHint() {
    var c = window.raslMyCode && window.raslMyCode(); if (!c) return ''; c = String(c).replace(/[^A-Za-z0-9-]/g, '');
    return '<small>کڕیارەکە کۆدی نییە؟ با سەرەتا بە کۆدی تۆ <b dir="ltr">' + c + '</b> بەشدار بێت. <a target="_blank" rel="noopener" style="color:#173F63;font-weight:700" href="https://wa.me/?text=' + encodeURIComponent('بە کۆدی ' + c + ' بەشدار بە: ' + location.origin + location.pathname + '?ref=' + c) + '">ناردنی لینک ›</a></small>';
  }
  function closeSheet() { if (!sheet.classList.contains('on')) return; sheet.classList.remove('on'); if (window.RBack) window.RBack.done('rbs'); }
  function payInfo() {
    var pm = sheet._pm || 'cash', c = (sheet._cfg || {})[pm] || {}, el = document.getElementById('rb_pi'); if (!el) return;
    var t = pm === 'bank' ? [c.bank && 'بانک: ' + c.bank, c.holder && 'ناوی خاوەن: ' + c.holder, c.account && 'ژمارەی حساب: ' + c.account, c.iban && 'IBAN: ' + c.iban].filter(Boolean).join('\n')
      : pm === 'wallet' ? (c.list || '') : pm === 'card' ? (c.link || '') : (c.note || 'پارەکە بە دەست بدە بە ئۆفیسی کۆمپانیا و وەسڵ وەربگرە.');
    el.textContent = t || 'زانیاری ئەم شێوازە هێشتا لە ڕێکخستنەکان دانەنراوە.'; el.hidden = false;
    document.getElementById('rb_refw').hidden = pm === 'cash';
  }
  sheet.addEventListener('click', async function (e) {
    var ch = e.target.closest('[data-d],[data-pm]');
    if (ch) {
      [].forEach.call(ch.parentNode.children, function (x) { x.classList.toggle('on', x === ch); });
      if (ch.hasAttribute('data-d')) {
        sheet._deal = ch.getAttribute('data-d'); var pi = document.getElementById('rb_p');
        document.getElementById('rb_pl').textContent = sheet._deal === 'reserve' ? 'بڕی پێشەکی (عەربوون) بە دۆلار' : 'بڕی پارەی دراو بە دۆلار';
        pi.readOnly = false; if (sheet._deal === 'reserve') pi.value = ''; else pi.value = document.getElementById('rb_a').value; terms();
      } else { sheet._pm = ch.getAttribute('data-pm'); payInfo(); }
      return;
    }
    if (e.target === sheet) { closeSheet(); return; }
    var g = e.target.closest('[data-go]'); if (g) {
      e.preventDefault(); sheet.classList.remove('on');
      if (window.RBack) { box.classList.remove('on'); document.body.style.overflow = ''; window.RBack.closeAll(function () { location.hash = '#Sales'; }); }
      else { if (window.closeRasl) window.closeRasl(); setTimeout(function () { location.hash = '#Sales'; }, 60); }
      return;
    }
    var b = e.target.closest('[data-s]'); if (!b) return; if (b.getAttribute('data-s') === 'x') { closeSheet(); return; }
    var m = document.getElementById('rb_m'); m.className = 'm';
    var title = document.getElementById('rb_t').value.trim(), amount = Number(String(document.getElementById('rb_a').value).replace(/[^0-9.]/g, '')) || 0, buyer = document.getElementById('rb_b').value.trim().toUpperCase();
    var un = document.getElementById('rb_u');
    if (un) sheet._unit = un.value.trim(); if (un) { if (!un.value.trim()) { m.textContent = 'ژمارەی شوقە یان ڤێلاکە بنووسە.'; un.focus(); return; } title += ' · ' + un.value.trim().toUpperCase(); }
    if (!title || amount <= 0) { m.textContent = 'ناوی شوقە و بڕ بنووسە.'; return; }
    if (!buyer) { m.textContent = 'کۆدی ئەندامی کڕیار بنووسە.'; return; }
    var paid = Number(String(document.getElementById('rb_p').value).replace(/[^0-9.]/g, '')) || 0, pm = sheet._pm || 'cash', ref = (document.getElementById('rb_ref') || {}).value || '';
    var rv = sheet._deal === 'reserve';
    if (rv && !sheet._rule) { m.textContent = 'مەرجەکانی حجز هێشتا نەهاتوون. دووبارە «حجز» دابگرە.'; terms(); return; }
    if (rv && !(sheet.querySelector('[data-rv-ok]') || {}).checked) { m.textContent = window.RReserve.T('need'); return; }
    if (rv && !sheet._unit) { m.textContent = window.RReserve.T('unit'); return; }
    if (paid <= 0) { m.textContent = sheet._deal === 'reserve' ? 'حجز بێ پارەی پێشەکی قبوڵ ناکرێت. بڕی پێشەکی بنووسە.' : 'بڕی پارەی دراو بنووسە. بێ پارەدان فرۆشتن تۆمار ناکرێت.'; return; }
    if (paid > amount) { m.textContent = 'پارەی دراو لە نرخی شوقەکە زیاترە.'; return; }
    if (pm !== 'cash' && ref.trim().length < 3) { m.textContent = 'ژمارەی گواستنەوە یان وەسڵ بنووسە.'; return; }
    var bd = sheet._buyer ? sheet._buyer.collect() : null; if (bd && bd.err) { m.textContent = bd.err; return; }
    var c = client(); if (!c) { m.textContent = 'پەیوەندی نییە، دووبارە هەوڵ بدەوە.'; return; }
    var s = await c.auth.getSession(); if (!s.data || !s.data.session) { m.textContent = 'سەرەتا بچۆ ژوورەوە.'; return; }
    if (rv && !await window.RReserve.sure(sheet._rule)) return;
    if (b.disabled) return; b.disabled = true; m.textContent = 'چاوەڕێ بکە…';
    var uid = s.data.session.user.id;
    var dup = await c.from('sales').select('id').eq('member_id', uid).eq('title', title).in('status', ['pending', 'approved']).limit(1);
    if (dup.data && dup.data.length) { m.innerHTML = 'ئەم شوقەیە پێشتر تۆمار کراوە. <a href="#Sales" data-go="1" style="color:#173F63;font-weight:700;text-decoration:underline">بینینی فرۆشتنەکان ›</a>'; return; }
    var r = await c.from('sales').insert({ title: title, amount: amount, pid: sheet._pid || null, unit: (sheet._unit || '').slice(0, 60), terms_ok: rv, buyer_code: buyer, deal: sheet._deal || 'sale', pay_method: pm, pay_ref: pm === 'cash' ? null : ref.trim().slice(0, 120), deposit: paid, pay_way: (sheet._deal === 'sale' && paid < amount) ? 'installment' : 'cash' }).select('id').single();
    if (r.error) { b.disabled = false; var x = String(r.error.message || ''); m.textContent = window.RReserve.err(x) ? window.RReserve.err(x) : /buyer_code_bad/.test(x) ? 'ئەم کۆدە هی هیچ ئەندامێک نییە. نموونە: IBO-05' : /frozen/.test(x) ? 'هەژمارەکەت ڕاگیراوە.' : /payment_required|deposit_required|deposit_payment_required/.test(x) ? 'بێ پارەدان تۆمار ناکرێت.' : /pay_ref_required/.test(x) ? 'ژمارەی گواستنەوە یان وەسڵ بنووسە.' : /deposit_too_big/.test(x) ? 'پارەی دراو لە نرخەکە زیاترە.' : 'تۆمار نەکرا: ' + x.slice(0, 120); return; }
    var sid = r.data && r.data.id, bnote = '';
    if (bd && sid) { m.textContent = 'زانیاری کڕیار پاشەکەوت دەکرێت…'; try { await window.RBuyer.save(sid, bd); } catch (be) { bnote = '<br><span style="color:#B54708">⚠ فرۆشتنەکە تۆمار کرا، بەڵام زانیاری کڕیار نا (' + window.RBuyer.esc(window.RBuyer.errText(be)) + '). لە «فرۆشتنەکان» زیادی بکە.</span>'; } }
    m.className = 'm ok'; m.innerHTML = (rv ? '✓ ' + window.RReserve.T('sent') : '✓ تۆمار کرا. کاتێک خاوەن پارەکە وەردەگرێت و پەسەندی دەکات، کۆمیشن بۆ تیم دابەش دەبێت.') + bnote + '<br><a href="#Sales" data-go="1" style="color:#173F63;font-weight:700;text-decoration:underline">بینینی فرۆشتنەکان ›</a>' + (sid && window.RBuyer ? ' · <a href="#" data-bx-ct="' + sid + '" style="color:#173F63;font-weight:700;text-decoration:underline">📄 گرێبەست ›</a>' : '');
    if (sheet._buyer) { var bxe = sheet.querySelector('[data-bx-form]'); if (bxe) bxe.hidden = true; }
  });
})();
