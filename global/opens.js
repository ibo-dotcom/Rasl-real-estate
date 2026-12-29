/* Open countries: the owner opens or pauses a country with one tap. Members and guests see the projects of open countries only;
   the owner always sees all of them. Kurdistan / Iraq is the base and stays open. Kept in rasl_docs settings/countries {live: ['IQ', ...]},
   which everyone may read and only the owner may write. Also read by rasl/index.html and rasl/naxsha.html. */
(function () {
  'use strict';
  var IX = { en: 0, ku: 1, ar: 2, tr: 3, de: 4 }, lang = function () { try { var l = IX[localStorage.getItem('reg_lang')]; return l == null ? 1 : l; } catch (e) { return 1; } };
  var W = {
    t: ['Active countries', 'وڵاتە چالاکەکان', 'الدول المفعّلة', 'Aktif ülkeler', 'Aktive Länder'], back: ['Back', 'گەڕانەوە', 'رجوع', 'Geri', 'Zurück'],
    so: ['Turn a country on and every member sees its projects. Turn it off and only you see them.', 'وڵاتێک چالاک بکە، هەموو ئەندامەکان پڕۆژەکانی دەبینن. ڕایبگرە، تەنها خۆت دەیانبینیت.', 'فعّل دولة فيرى كل الأعضاء مشاريعها. أوقفها فتراها أنت فقط.', 'Bir ülkeyi aç, tüm üyeler projelerini görür. Kapat, yalnızca sen görürsün.', 'Schalte ein Land ein, dann sehen alle Mitglieder seine Projekte. Schalte es aus, dann siehst nur du sie.'],
    sm: ['Rasl works in these countries now.', 'ئێستا ڕاسڵ لەم وڵاتانە کار دەکات.', 'تعمل Rasl الآن في هذه الدول.', 'Rasl şu anda bu ülkelerde çalışıyor.', 'Rasl arbeitet jetzt in diesen Ländern.'],
    on: ['On', 'چالاکە', 'مفعّلة', 'Açık', 'Aktiv'], off: ['Off', 'ڕاگیراوە', 'متوقفة', 'Kapalı', 'Aus'], base: ['Always on', 'هەمیشە چالاکە', 'مفعّلة دائماً', 'Her zaman açık', 'Immer aktiv'],
    n: ['{n} projects', '{n} پڕۆژە', '{n} مشاريع', '{n} proje', '{n} Projekte'], n0: ['No projects yet', 'هێشتا پڕۆژەی نییە', 'لا مشاريع بعد', 'Henüz proje yok', 'Noch keine Projekte'],
    q: ['Search a country', 'گەڕان بەدوای وڵات', 'ابحث عن دولة', 'Ülke ara', 'Land suchen'], none: ['No country has this name.', 'هیچ وڵاتێک بەم ناوە نییە.', 'لا دولة بهذا الاسم.', 'Bu adda ülke yok.', 'Kein Land mit diesem Namen.'],
    yon: ['Turn on {c}? Every member will see its projects.', '{c} چالاک بکرێت؟ هەموو ئەندامەکان پڕۆژەکانی دەبینن.', 'تفعيل {c}؟ سيرى كل الأعضاء مشاريعها.', '{c} açılsın mı? Tüm üyeler projelerini görecek.', '{c} einschalten? Alle Mitglieder sehen dann die Projekte.'],
    yoff: ['Turn off {c}? Members will no longer see its projects.', '{c} ڕابگیرێت؟ ئەندامەکان چیتر پڕۆژەکانی نابینن.', 'إيقاف {c}؟ لن يرى الأعضاء مشاريعها.', '{c} kapatılsın mı? Üyeler projelerini artık görmeyecek.', '{c} ausschalten? Mitglieder sehen die Projekte dann nicht mehr.'],
    ok: ['Saved. Members see the change within about two minutes.', 'پاشەکەوت کرا. ئەندامەکان لە ماوەی نزیکەی دوو خولەکدا گۆڕانکارییەکە دەبینن.', 'تم الحفظ. يرى الأعضاء التغيير خلال دقيقتين تقريباً.', 'Kaydedildi. Üyeler değişikliği yaklaşık iki dakika içinde görür.', 'Gespeichert. Mitglieder sehen die Änderung in etwa zwei Minuten.'],
    tax: ['Before the first sale is approved there, confirm its tax rate in "Between countries".', 'پێش پەسەندکردنی یەکەم فرۆشتن لەوێ، ڕێژەی باجەکەی لە «کڕین لە نێوان وڵاتان» دڵنیا بکەوە.', 'قبل الموافقة على أول بيع هناك، أكّد نسبة الضريبة في «الشراء بين الدول».', 'Orada ilk satışı onaylamadan önce vergi oranını "Ülkeler arası alım" bölümünde onayla.', 'Bestätige den Steuersatz unter „Zwischen Ländern“, bevor du dort den ersten Verkauf genehmigst.'],
    e: ['It was not saved. Check the internet and try again.', 'پاشەکەوت نەکرا. ئینتەرنێت بپشکنە و دووبارە هەوڵ بدەوە.', 'لم يُحفظ. تحقق من الإنترنت وحاول مجدداً.', 'Kaydedilmedi. İnterneti kontrol edip tekrar dene.', 'Nicht gespeichert. Prüfe die Internetverbindung und versuch es noch einmal.'],
    closed: ['This country is not active yet.', 'ئەم وڵاتە هێشتا چالاک نەکراوە.', 'هذه الدولة غير مفعّلة بعد.', 'Bu ülke henüz aktif değil.', 'Dieses Land ist noch nicht aktiv.']
  };
  var T = function (k, o) { return W[k][lang()].replace(/\{(\w)\}/g, function (m, x) { return o && o[x] != null ? o[x] : m; }); }, esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var KEY = 'rasl_open', live = ['IQ'], box = null, sb = null, own = false, cnt = {}, q = '', busy = false, after = null;
  function clean(a) { a = (Array.isArray(a) ? a : []).filter(function (c, i) { return /^[A-Z]{2}$/.test(c) && a.indexOf(c) === i; }); return a.indexOf('IQ') < 0 ? ['IQ'].concat(a) : a; }
  function put(a) { live = clean(a); try { localStorage.setItem(KEY, JSON.stringify(live)); } catch (e) { } }
  try { live = clean(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { }
  async function read(c) { var r = await c.from('rasl_docs').select('data').eq('col', 'settings').eq('id', 'countries').maybeSingle(); if (r.error) throw r.error; return clean(r.data && r.data.data && r.data.data.live); }
  var name = function (c) { return window.RMoney ? window.RMoney.cname(c) : window.RCross.name(c); };
  function norm(s) { return String(s).toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ةھ]/g, 'ە').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  var css = document.createElement('style');
  css.textContent = '#ropen{position:fixed;inset:0;z-index:9410;background:#F5F8FB;color:#172B3A;overflow:auto;font:15px/1.6 Inter,"Noto Sans Arabic",system-ui,sans-serif;text-align:start}#ropen .in{max-width:640px;margin:0 auto;padding:0 14px 48px;display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}#ropen .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;background:#102B46;color:#fff;margin:0 -14px;padding:calc(8px + env(safe-area-inset-top)) 14px 8px}#ropen .hd h1{flex:1;margin:0;font-size:17px;font-weight:600}#ropen .hd button{font:inherit;font-weight:600;font-size:14px;min-height:44px;border-radius:10px;border:1px solid #ffffff66;background:transparent;color:#fff;cursor:pointer;padding:6px 14px}#ropen p{margin:0}' +
    '#ropen label{display:grid;gap:5px;font-size:13px;font-weight:600}#ropen input{font:16px Inter,"Noto Sans Arabic",system-ui,sans-serif;min-height:48px;box-sizing:border-box;width:100%;border:1px solid #C9D6E2;border-radius:10px;padding:0 12px;background:#fff;color:#172B3A}#ropen .m{font-size:14px;color:#B42318}#ropen .m.ok{color:#1E7A4C}#ropen .m:empty{display:none}#ropen ul{list-style:none;margin:0;padding:0;background:#fff;border:1px solid #DFE7EF;border-radius:12px;overflow:hidden}#ropen li{display:flex;align-items:center;gap:12px;padding:10px 14px;min-height:44px;border-bottom:1px solid #EDF2F7}#ropen li:last-child{border:0}#ropen li .f{font-size:24px;line-height:1}#ropen li .n{flex:1;min-width:0;overflow-wrap:anywhere}#ropen li .n b{display:block;font-weight:600}#ropen li .n span,#ropen li .st{font-size:13px;color:#52606F}' +
    '#ropen .sw{display:flex;align-items:center;gap:10px;min-height:44px;border:0;background:none;font:600 13px Inter,"Noto Sans Arabic",system-ui,sans-serif;color:#52606F;cursor:pointer;padding:0}#ropen .sw i{position:relative;width:48px;height:28px;border-radius:14px;background:#8595A5;flex:none;transition:background .15s}#ropen .sw i:after{content:"";position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:inset-inline-start .15s}#ropen .sw[aria-checked=true]{color:#1E7A4C}#ropen .sw[aria-checked=true] i{background:#1E7A4C}#ropen .sw[aria-checked=true] i:after{inset-inline-start:23px}#ropen .sw:disabled{opacity:.5}#ropen button:focus-visible,#ropen input:focus-visible{outline:3px solid #C9A23A;outline-offset:2px}@media (prefers-reduced-motion:reduce){#ropen .sw i,#ropen .sw i:after{transition:none}}';
  document.head.appendChild(css);

  function list() {
    if (!own) return live.slice();
    var en, k = norm(q.trim()), i = lang(); try { en = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { }
    var w = function (c) { return c === 'IQ' ? 0 : live.indexOf(c) >= 0 ? 1 : cnt[c] ? 2 : 3; };
    return window.RCountries.map(function (c) { return { c: c, n: name(c) }; }).filter(function (o) { return !k || norm(o.n + ' ' + (en ? en.of(o.c) : '') + ' ' + o.c).indexOf(k) >= 0; })
      .sort(function (a, b) { return w(a.c) - w(b.c) || a.n.localeCompare(b.n, ['en', 'ckb', 'ar', 'tr', 'de'][i]); }).map(function (o) { return o.c; });
  }
  function rows() {
    if (!box) return; var l = list();
    box.querySelector('ul').innerHTML = l.map(function (c) {
      var on = live.indexOf(c) >= 0, n = cnt[c] || 0;
      return '<li><span class="f" aria-hidden="true">' + window.RCross.flag(c) + '</span><span class="n"><b>' + esc(name(c)) + '</b><span>' + esc(n ? T('n', { n: n }) : T('n0')) + '</span></span>' +
        (!own ? '' : c === 'IQ' ? '<span class="st">' + T('base') + '</span>' : '<button type="button" class="sw" role="switch" data-c="' + c + '" aria-checked="' + on + '" aria-label="' + esc(name(c)) + '"' + (busy ? ' disabled' : '') + '><span>' + T(on ? 'on' : 'off') + '</span><i aria-hidden="true"></i></button>') + '</li>';
    }).join('') || '<li>' + T('none') + '</li>';
  }
  function say(t, ok) { var m = box && box.querySelector('.m'); if (m) { m.className = 'm' + (ok ? ' ok' : ''); m.textContent = t; } }
  async function flip(c) {
    if (busy) return; var on = live.indexOf(c) < 0; if (!confirm(T(on ? 'yon' : 'yoff', { c: name(c) }))) return;
    busy = true; say(''); rows();
    try {
      var now = (await read(sb)).filter(function (x) { return x !== c; }); if (on) now.push(c); // read again first: another device may have changed the list
      var r = await sb.from('rasl_docs').upsert({ col: 'settings', id: 'countries', data: { live: now }, updated_at: new Date().toISOString() }, { onConflict: 'col,id' }).select('id');
      if (r.error || !(r.data || []).length) throw r.error || 1;
      put(now); say(T('ok') + (on ? ' ' + T('tax') : ''), true); if (after) after();
    } catch (e) { say(T('e')); }
    busy = false; rows(); var b = box && box.querySelector('[data-c="' + c + '"]'); if (b) b.focus({ preventScroll: true });
  }
  function close(b) { if (!box) return; box.remove(); box = null; document.documentElement.style.overflow = ''; if (!b && window.RBack) window.RBack.done('open'); }

  window.ROpen = {
    title: function () { return T('t'); }, closed: function () { return T('closed'); },
    on: function (c) { return live.indexOf(c || 'IQ') >= 0; },
    load: async function (c) { try { put(await read(c)); } catch (e) { } return live; },
    open: function (c, me, listings, cb) {
      if (box) return; sb = c; own = !!(me && me.role === 'owner'); q = ''; after = cb; cnt = {}; (listings || []).forEach(function (l) { var k = l.country || 'IQ'; cnt[k] = (cnt[k] || 0) + 1; });
      box = document.createElement('div'); box.id = 'ropen'; box.dir = lang() === 1 || lang() === 2 ? 'rtl' : 'ltr'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', T('t')); box.setAttribute('data-notr', '');
      box.innerHTML = '<div class="in"><div class="hd"><h1>' + T('t') + '</h1><button type="button" data-exit>' + T('back') + '</button></div><p>' + T(own ? 'so' : 'sm') + '</p><p class="m" role="status"></p>' + (own ? '<label>' + T('q') + '<input data-q type="search"></label>' : '') + '<ul></ul></div>';
      document.body.appendChild(box); document.documentElement.style.overflow = 'hidden'; rows();
      box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-exit')) close(); else if (b.dataset.c) flip(b.dataset.c); });
      box.addEventListener('input', function (e) { q = e.target.value; rows(); });
      box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      if (window.RBack) window.RBack.push('open', function () { close(true); }); box.querySelector('[data-exit]').focus();
      this.load(c).then(rows);
    }
  };
})();
