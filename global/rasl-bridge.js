/* One app: the Rasl projects app (projects, 3D, 360°, floors, units, payment plans, contracts, market)
   runs inside Rasl Estate Global, with the same login, the same top ads and the team sales system. */
(function () {
  'use strict';
  var SB_URL = 'https://wmdegnafpgzhnpplnxqo.supabase.co', SB_KEY = 'sb_publishable_dxpf26f9ouYPLBDryIahKQ_53ZWlSIa';
  var RASL = '../rasl/index.html?shell=1';
  try { if (!localStorage.getItem('nh-lang')) localStorage.setItem('nh-lang', 'ku'); } catch (e) { }
  var sb = null; function client() { if (!sb && window.supabase) { try { sb = window.supabase.createClient(SB_URL, SB_KEY); } catch (e) { } } return sb; }
  function lang() { try { var l = (document.documentElement.lang || '').slice(0, 2); var s = JSON.parse(localStorage.getItem('rasl_st') || 'null'); return l || (s && s.lang) || 'ku'; } catch (e) { return 'ku'; } }
  var L = { proj: { ku: 'پڕۆژەکان', ckb: 'پڕۆژەکان', ar: 'المشاريع', en: 'Projects', tr: 'Projeler' } };
  function t(k) { var o = L[k], l = lang(); return o[l] || o.ku; }
  var css = document.createElement('style');
  css.textContent = '#rbx{position:fixed;inset:0;z-index:9000;display:none;flex-direction:column;background:#F5F8FB}#rbx.on{display:flex}' +
    '#rbx .rb-top{display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top) + 6px) 8px 6px;background:#102B46;color:#fff;font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif}' +
    '#rbx .rb-top button{border:0;border-radius:10px;background:#ffffff1f;color:#fff;font:inherit;min-height:38px;padding:0 12px;cursor:pointer;white-space:nowrap}' +
    '#rbx .rb-top button.on{background:#fff;color:#102B46}#rbx .rb-tabs{display:flex;gap:6px;overflow-x:auto;flex:1;scrollbar-width:none}#rbx .rb-tabs::-webkit-scrollbar{display:none}' +
    '#rbx iframe{flex:1;width:100%;border:0;background:#0b1220}' +
    '#rbs{position:fixed;inset:0;z-index:9100;display:none;align-items:flex-end;justify-content:center;background:rgba(16,43,70,.45)}#rbs.on{display:flex}' +
    '#rbs .p{width:100%;max-width:560px;background:#fff;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));font:14px Inter,"Noto Sans Arabic",system-ui,sans-serif;color:#172B3A;direction:rtl}' +
    '#rbs h3{margin:0 0 4px;color:#102B46;font-size:17px}#rbs label{display:block;margin:10px 0 4px;font-weight:600;font-size:13px}#rbs input{width:100%;box-sizing:border-box;min-height:44px;border:1px solid #DFE7EF;border-radius:10px;padding:0 12px;font:inherit}' +
    '#rbs .row{display:flex;gap:8px;margin-top:14px}#rbs .row button{flex:1;min-height:46px;border-radius:12px;border:1px solid #DFE7EF;background:#fff;font:600 15px inherit;cursor:pointer}#rbs .row .go{background:#173F63;color:#fff;border-color:#173F63}#rbs .m{min-height:18px;margin-top:8px;font-size:13px;color:#B42318}#rbs .m.ok{color:#1E7A4C}#rbs small{color:#718096}' +
    'nav[aria-label="Main"] a.rb-proj{cursor:pointer}';
  document.head.appendChild(css);

  // ---------- the projects screen ----------
  var box = document.createElement('div'); box.id = 'rbx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Projects');
  var TABS = [['projects', 'پڕۆژەکان'], ['market', 'بازاڕ · کڕین و فرۆشتن'], ['accounts', 'گرێبەست و حیسابات'], ['contact', 'پەیوەندی']];
  box.innerHTML = '<div class="rb-top"><button type="button" data-rb="x" aria-label="Back">‹ گەڕانەوە</button><div class="rb-tabs">' + TABS.map(function (x) { return '<button type="button" data-rb="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div>';
  var frame = null, pushed = false;
  function go(hash) {
    if (!frame) { frame = document.createElement('iframe'); frame.title = 'Rasl projects'; frame.allow = 'fullscreen; xr-spatial-tracking; gyroscope; accelerometer; clipboard-write'; frame.src = RASL + '#' + hash; box.appendChild(frame); }
    else { try { frame.contentWindow.location.hash = hash; } catch (e) { frame.src = RASL + '#' + hash; } }
    [].forEach.call(box.querySelectorAll('[data-rb]'), function (b) { b.classList.toggle('on', b.getAttribute('data-rb') === hash); });
  }
  function open(hash) {
    if (!document.body.contains(box)) document.body.appendChild(box);
    box.classList.add('on'); document.body.style.overflow = 'hidden'; go(hash || 'projects');
    if (!pushed) { try { history.pushState({ rbx: 1 }, '', location.href); pushed = true; } catch (e) { } }
  }
  window.closeRasl = function () { close(); };
  function close(fromPop) { box.classList.remove('on'); document.body.style.overflow = ''; if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) { } } pushed = false; }
  window.addEventListener('popstate', function () { if (box.classList.contains('on')) close(true); });
  box.addEventListener('click', function (e) { var b = e.target.closest('[data-rb]'); if (!b) return; var k = b.getAttribute('data-rb'); if (k === 'x') close(); else go(k); });
  window.openRasl = open;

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

  // ---------- Rasl project ads: open the project here instead of a new tab ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="rasl:"]'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var av = document.getElementById('adView'); if (av) { var c = av.querySelector('[data-av="close"]'); if (c) c.click(); }
    open('p-' + a.getAttribute('href').slice(5));
  }, true);

  // ---------- team sale: a unit sold through the team counts for the seller and their upline ----------
  var sheet = document.createElement('div'); sheet.id = 'rbs';
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return; var d = e.data || {}; if (d.type !== 'rasl-team-sale') return;
    var iqd = d.cur === 'IQD';
    if (!document.body.contains(sheet)) document.body.appendChild(sheet);
    sheet.innerHTML = '<div class="p" role="dialog" aria-label="Team sale"><h3>فرۆشتن لە ڕێگەی تیم</h3><small>فرۆشتنەکە بە ناوی تۆوە تۆمار دەبێت. دوای پەسەندکردنی خاوەن، کۆمیشن بۆ تۆ و تیمەکەت دابەش دەبێت.</small>' +
      '<label for="rb_t">شوقە</label><input id="rb_t" value="' + String(d.title || '').replace(/"/g, '&quot;') + '">' +
      (iqd ? '<label for="rb_q">نرخ بە دینار</label><input id="rb_q" inputmode="numeric" value="' + fmt(d.amount || 0) + '"><label for="rb_r">نرخی 1 دۆلار بە دینار (دەستکاری بکە)</label><input id="rb_r" inputmode="numeric" value="1,310">' : '') +
      '<label for="rb_a">بڕی فرۆشتن بە دۆلار</label><input id="rb_a" inputmode="numeric" value="' + (iqd ? fmt((d.amount || 0) / 1310) : fmt(d.amount || 0)) + '">' +
      '<label for="rb_b">کۆدی ئەندامی کڕیار</label><input id="rb_b" dir="ltr" autocomplete="off" placeholder="IBO-1-…" style="text-transform:uppercase">' +
      '<div class="m" id="rb_m"></div><div class="row"><button type="button" data-s="x">داخستن</button><button type="button" class="go" data-s="go">تۆمارکردن</button></div></div>';
    sheet.classList.add('on');
    var num = function (id) { var el = document.getElementById(id); return el ? Number(String(el.value).replace(/[^0-9.]/g, '')) || 0 : 0; };
    var recalc = function () { if (iqd) document.getElementById('rb_a').value = fmt(num('rb_q') / Math.max(1, num('rb_r'))); };
    if (iqd) { document.getElementById('rb_q').oninput = recalc; document.getElementById('rb_r').oninput = recalc; }
  });
  sheet.addEventListener('click', async function (e) {
    if (e.target === sheet) { sheet.classList.remove('on'); return; }
    var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); sheet.classList.remove('on'); if (window.closeRasl) window.closeRasl(); setTimeout(function () { location.hash = '#Sales'; }, 60); return; }
    var b = e.target.closest('[data-s]'); if (!b) return; if (b.getAttribute('data-s') === 'x') { sheet.classList.remove('on'); return; }
    var m = document.getElementById('rb_m'); m.className = 'm';
    var title = document.getElementById('rb_t').value.trim(), amount = Number(String(document.getElementById('rb_a').value).replace(/[^0-9.]/g, '')) || 0, buyer = document.getElementById('rb_b').value.trim().toUpperCase();
    if (!title || amount <= 0) { m.textContent = 'ناوی شوقە و بڕ بنووسە.'; return; }
    if (!buyer) { m.textContent = 'کۆدی ئەندامی کڕیار بنووسە.'; return; }
    var c = client(); if (!c) { m.textContent = 'پەیوەندی نییە، دووبارە هەوڵ بدەوە.'; return; }
    var s = await c.auth.getSession(); if (!s.data || !s.data.session) { m.textContent = 'سەرەتا بچۆ ژوورەوە.'; return; }
    b.disabled = true; m.textContent = 'چاوەڕێ بکە…';
    var uid = s.data.session.user.id;
    var dup = await c.from('sales').select('id').eq('member_id', uid).eq('title', title).in('status', ['pending', 'approved']).limit(1);
    if (dup.data && dup.data.length) { m.innerHTML = 'ئەم شوقەیە پێشتر تۆمار کراوە. <a href="#Sales" data-go="1" style="color:#173F63;font-weight:700;text-decoration:underline">بینینی فرۆشتنەکان ›</a>'; return; }
    var r = await c.from('sales').insert({ title: title, amount: amount, buyer_code: buyer });
    if (r.error) { b.disabled = false; var x = String(r.error.message || ''); m.textContent = /buyer_code_bad/.test(x) ? 'ئەم کۆدە هی هیچ ئەندامێک نییە. نموونە: RASL-02 یان IBO-1' : /frozen/.test(x) ? 'هەژمارەکەت ڕاگیراوە.' : 'تۆمار نەکرا: ' + x.slice(0, 120); return; }
    m.className = 'm ok'; m.innerHTML = '✓ تۆمار کرا. چاوەڕێی پەسەندکردنی خاوەنە. <a href="#Sales" data-go="1" style="color:#173F63;font-weight:700;text-decoration:underline">بینینی فرۆشتنەکان ›</a>';
  });
})();
