/* «چۆن دەیکڕیت؟»: every project offers the same two ways to buy or sell.
   Direct: WhatsApp with Rasl Real Estate Global, no code. Through the team: a member signs in, a new person joins with their sponsor's code.
   On a project's own page the WhatsApp links open this sheet; inside the app raslWays({...}) is called. */
(function () {
  if (window.raslWays) return;
  var ME = document.currentScript, PID = ME && ME.dataset.pid || '', NAME = ME && ME.dataset.name || '', SITE = ME ? new URL('../global/index.html', ME.src).href : '../global/index.html';
  var WA = 'https://wa.me/9647501500505', RATE = 1500;
  var X = {
    ku: { t: 'چۆن دەیکڕیت؟', d: 'ڕاستەوخۆ', ds: 'بێ کۆد، بە واتسئاپ لەگەڵ Rasl Real Estate Global', m: 'لە ڕێگەی تیم', ms: 'بە کۆد. کۆمیشن و خاڵ بۆ تیم دابەش دەبێت', p: 'هەر 1,000$ = 1 خاڵ', u: 'ئەم یەکەیە', pt: 'خاڵ', i: 'ئەندامم · بەردەوام بە', n: 'ئەندام نیت؟ بە کۆدی سپۆنسەرەکەت بەشدار بە', c: 'کۆدی سپۆنسەر', j: 'بەشداربوون بە کۆد', e: 'کۆدی سپۆنسەرەکەت بنووسە. نموونە: IBO-05', f: 'خاڵ و کۆمیشن دوای وەرگرتنی پارە و پەسەندکردنی خاوەن تۆمار دەبن.', x: 'داخستن' },
    ar: { t: 'كيف تريد الشراء؟', d: 'مباشرة', ds: 'بدون رمز، عبر واتساب مع Rasl Real Estate Global', m: 'عن طريق الفريق', ms: 'برمز. تتوزع العمولة والنقاط على الفريق', p: 'كل 1,000$ = نقطة واحدة', u: 'هذه الوحدة', pt: 'نقطة', i: 'أنا عضو · متابعة', n: 'لست عضواً؟ انضم برمز راعيك', c: 'رمز الراعي', j: 'الانضمام بالرمز', e: 'اكتب رمز الراعي. مثال: IBO-05', f: 'تُسجَّل النقاط والعمولة بعد استلام الدفعة وموافقة المالك.', x: 'إغلاق' },
    en: { t: 'How would you like to buy?', d: 'Directly', ds: 'No code, on WhatsApp with Rasl Real Estate Global', m: 'Through the team', ms: 'With a code. Commission and points are shared in the team', p: 'Every $1,000 = 1 point', u: 'This unit', pt: 'points', i: 'I am a member · Continue', n: "Not a member? Join with your sponsor's code", c: 'Sponsor code', j: 'Join with the code', e: "Enter your sponsor's code. Example: IBO-05", f: 'Points and commission count once the payment is received and the owner approves.', x: 'Close' },
    de: { t: 'Wie möchtest du kaufen?', d: 'Direkt', ds: 'Ohne Code, über WhatsApp mit Rasl Real Estate Global', m: 'Über das Team', ms: 'Mit Code. Provision und Punkte werden im Team geteilt', p: 'Je 1.000 $ = 1 Punkt', u: 'Diese Einheit', pt: 'Punkte', i: 'Ich bin Mitglied · Weiter', n: 'Noch kein Mitglied? Tritt mit dem Code deines Sponsors bei', c: 'Sponsorcode', j: 'Mit dem Code beitreten', e: 'Gib den Code deines Sponsors ein. Beispiel: IBO-05', f: 'Punkte und Provision zählen, sobald die Zahlung eingegangen ist und der Inhaber bestätigt.', x: 'Schließen' }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lang() { try { if (localStorage.getItem('nh-lang') === 'de') return 'de'; } catch (e) { } var l = String(window.LANG || document.documentElement.lang || 'ckb').toLowerCase(); return l.indexOf('ar') === 0 ? 'ar' : l.indexOf('en') === 0 ? 'en' : 'ku'; }
  window.raslPoints = function (amount, cur) { var usd = cur === 'IQD' ? amount / RATE : amount; return Math.round(usd / 10) / 100; };
  var el, back;
  function css() {
    if (document.getElementById('rw-css')) return; var s = document.createElement('style'); s.id = 'rw-css';
    s.textContent = '#rw{position:fixed;inset:0;z-index:2147483000;background:rgba(10,20,32,.62);display:flex;align-items:flex-end;justify-content:center;font-family:inherit}#rw *{box-sizing:border-box}' +
      '#rw .p{background:#fff;color:#14283c;width:100%;max-width:480px;max-height:92vh;max-height:calc(100dvh - 20px);overflow:auto;border-radius:20px 20px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));line-height:1.55}@media(min-width:560px){#rw{align-items:center}#rw .p{border-radius:20px}}' +
      '#rw .h{display:flex;align-items:center;justify-content:space-between;gap:10px}#rw h3{margin:0;font-size:19px;color:#102b46}#rw .x{width:44px;height:44px;border:0;border-radius:50%;background:#eef2f6;color:#14283c;font-size:17px;cursor:pointer}#rw .s{margin:2px 0 0;font-size:14px;color:#4d6074;overflow-wrap:anywhere}' +
      '#rw .o{display:block;width:100%;text-align:start;text-decoration:none;border:1.5px solid #d5dfe9;border-radius:14px;background:#fff;color:#14283c;padding:13px 14px;margin-top:12px;font:inherit;cursor:pointer}#rw .o b{display:block;font-size:17px}#rw .o span{font-size:13.5px;color:#4d6074}#rw .o.g{border-color:#1e7a4c;background:#f1faf5}#rw .tm{border:1.5px solid #c79a3c;border-radius:14px;background:#fffaf0;padding:13px 14px;margin-top:12px}#rw .tm b{font-size:17px}#rw .tm small{display:block;font-size:13.5px;color:#5b5138}' +
      '#rw .pt{display:inline-block;margin-top:8px;background:#f3e3bd;color:#4b3706;border-radius:9px;padding:4px 10px;font-size:14px;font-weight:700}#rw .b{display:block;width:100%;min-height:48px;margin-top:10px;border:0;border-radius:12px;background:#173f63;color:#fff;font:inherit;font-weight:700;font-size:16px;cursor:pointer}#rw .b.w{background:#fff;color:#173f63;border:1.5px solid #173f63}#rw label{display:block;margin-top:14px;font-size:14px;font-weight:600}#rw input{width:100%;min-height:48px;margin-top:6px;border:1.5px solid #c6d2de;border-radius:12px;padding:0 12px;font:inherit;font-size:16px;direction:ltr;text-align:start;text-transform:uppercase;background:#fff;color:#14283c}#rw .er{min-height:20px;font-size:13.5px;color:#b42318}#rw .f{margin:10px 0 0;font-size:13px;color:#4d6074}#rw :focus-visible{outline:3px solid #4a90d9;outline-offset:2px}';
    document.head.appendChild(s);
  }
  function close() { if (!el) return; el.remove(); el = null; document.removeEventListener('keydown', key, true); if (back && back.focus) try { back.focus(); } catch (e) { } }
  function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
  window.raslWays = function (o) {
    o = o || {}; close(); css(); back = document.activeElement;
    var t = X[lang()], pts = o.amount > 0 ? window.raslPoints(o.amount, o.cur) : 0, hash = o.hash || (PID ? 'p-' + PID : 'projects'), code = '';
    try { code = localStorage.getItem('nh_ref') || ''; } catch (e) { }
    el = document.createElement('div'); el.id = 'rw'; el.dir = /^(en|de)$/.test(lang()) ? 'ltr' : 'rtl'; el.setAttribute('translate', 'no'); el.dataset.noI18n = '1';
    el.innerHTML = '<div class="p" role="dialog" aria-modal="true" aria-label="' + t.t + '"><div class="h"><h3>' + t.t + '</h3><button type="button" class="x" aria-label="' + t.x + '">✕</button></div>' + (o.title || NAME ? '<p class="s">' + esc(o.title || NAME) + '</p>' : '') +
      '<a class="o g" href="' + esc(o.wa || WA) + '" target="_blank" rel="noopener"><b>🤝 ' + t.d + '</b><span>' + t.ds + '</span></a>' +
      '<div class="tm"><b>👥 ' + t.m + '</b><small>' + t.ms + '</small><span class="pt">' + (pts ? t.u + ': <bdi>' + pts.toLocaleString('en-US') + '</bdi> ' + t.pt + ' · ' : '') + t.p + '</span>' +
      '<button type="button" class="b" data-in>' + t.i + '</button><label for="rw-c">' + t.n + '</label><input id="rw-c" autocomplete="off" placeholder="IBO-05" aria-label="' + t.c + '" value="' + esc(code) + '"><div class="er" role="alert"></div><button type="button" class="b w" data-join>' + t.j + '</button></div><p class="f">' + t.f + '</p></div>';
    document.body.appendChild(el); document.addEventListener('keydown', key, true); el.querySelector('.x').focus();
    function go(q, h) {
      try { if (o.title) sessionStorage.setItem('rasl_sale', JSON.stringify({ title: o.title, amount: o.amount || 0, cur: o.cur === 'IQD' ? 'IQD' : 'USD', needUnit: !!o.needUnit, h: hash, ts: Date.now() })); else sessionStorage.removeItem('rasl_sale'); } catch (e) { }
      location.href = SITE + '?rasl=' + encodeURIComponent(hash) + q + h;
    }
    el.addEventListener('click', function (e) {
      e.stopPropagation(); if (e.target === el || e.target.closest('.x')) return close();
      if (e.target.closest('.o')) return setTimeout(close, 60);
      if (e.target.closest('[data-in]')) return go('', '#Main');
      if (e.target.closest('[data-join]')) { var i = el.querySelector('#rw-c'), v = i.value.trim().toUpperCase().replace(/\s+/g, ''); if (!/^[A-Z0-9][A-Z0-9-]{2,40}$/.test(v)) { el.querySelector('.er').textContent = t.e; i.focus(); return; } go('&ref=' + encodeURIComponent(v), '#Register'); }
    });
  };
  // a project's own page, opened by itself: its WhatsApp buttons offer both ways (inside the app the app's own buttons do)
  if (ME && ME.hasAttribute('data-page') && window.parent === window) document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/9647501500505"]'); if (!a || a.closest('#rw')) return;
    e.preventDefault(); e.stopPropagation(); window.raslWays({ wa: a.href });
  }, true);
  // pages without a WhatsApp button of their own get one small buy button (data-buy = where it sits)
  if (ME && ME.dataset.buy && window.parent === window) {
    var B = document.createElement('button'); B.type = 'button'; B.id = 'rw-buy'; B.textContent = { ku: '🛒 کڕین', ar: '🛒 شراء', en: '🛒 Buy', de: '🛒 Kaufen' }[lang()];
    B.style.cssText = 'position:fixed;z-index:900;min-height:46px;padding:0 18px;border:0;border-radius:23px;background:#1e7a4c;color:#fff;font:700 16px/1 inherit;font-family:inherit;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;' + ME.dataset.buy;
    B.onclick = function () { window.raslWays({}); }; document.body.appendChild(B);
  }
})();
