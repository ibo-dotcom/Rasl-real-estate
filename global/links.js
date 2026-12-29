/* The room of invitation links: one link for every country, always built from the live data, so nothing here has to be edited by hand:
   the countries come from RCountries (cross.js), the owner's code from the account, the words of the other languages from join-lang/, and the link itself opens join.html, which is always the newest page. */
(function () {
  'use strict';
  var IX = { en: 0, ku: 1, ar: 2, tr: 3, de: 4 }, LC = ['en', 'ckb', 'ar', 'tr', 'de'], ORDER = ['en', 'ku', 'ar', 'tr', 'de'];
  var LOCAL = {}; 'ku:IQ|ar:SY AE SA KW QA BH OM JO LB EG YE PS LY TN DZ MA SD MR|fa:IR AF|tr:TR|de:DE AT CH LI|fr:FR LU MC SN ML BF NE CI TG BJ GA CG CD CM GN TD CF MG BI|nl:NL BE SR|sv:SE|nb:NO|da:DK|fi:FI|es:ES MX AR CO PE CL VE EC BO PY UY GT HN SV NI CR PA CU DO GQ|it:IT SM VA|pt:PT BR AO MZ CV GW ST TL|ru:RU BY KZ KG|zh:CN TW HK MO SG|hi:IN|ur:PK'.split('|').forEach(function (x) { var p = x.split(':'); p[1].split(' ').forEach(function (c) { LOCAL[c] = p[0]; }); });
  var LAWS = 'IQ DE AT CH SE NO DK FI NL BE FR GB TR AE US CA AU'.split(' ');
  var W = {
    t: ['Links for every country', 'لینکی هەموو وڵاتان', 'روابط كل البلدان', 'Tüm ülkelerin bağlantıları', 'Links für jedes Land'], back: ['Back', 'گەڕانەوە', 'رجوع', 'Geri', 'Zurück'],
    s: ['Whoever joins with these links is registered under your code {c}. Every change to the app is in the links at once; a link never expires.', 'هەر کەسێک بەم لینکانە بەشدار بێت، لەژێر کۆدی تۆدا {c} تۆمار دەبێت. هەر گۆڕانکارییەک لە ئەپەکەدا یەکسەر لە لینکەکانیشدایە، و لینکەکان کۆن نابن.', 'كل من ينضم بهذه الروابط يُسجَّل تحت رمزك {c}. كل تغيير في التطبيق يظهر في الروابط فوراً، والروابط لا تنتهي.', 'Bu bağlantılarla katılan herkes senin kodunla {c} kaydedilir. Uygulamadaki her değişiklik bağlantılarda hemen geçerlidir; bağlantılar eskimez.', 'Wer mit diesen Links beitritt, wird unter deinem Code {c} eingetragen. Jede Änderung der App gilt sofort auch in den Links; sie laufen nie ab.'],
    lg: ['Language of the link', 'زمانی لینکەکە', 'لغة الرابط', 'Bağlantının dili', 'Sprache des Links'], m0: ['Their phone\'s', 'زمانی مۆبایلی خۆیان', 'لغة هاتفهم', 'Telefonun dili', 'Wie ihr Handy'], m1: ['Kurdish', 'کوردی', 'الكردية', 'Kürtçe', 'Kurdisch'], m2: ['The country\'s', 'زمانی وڵاتەکە', 'لغة البلد', 'Ülkenin dili', 'Landessprache'],
    q: ['Search for a country', 'گەڕان بەدوای وڵات', 'ابحث عن بلد', 'Ülke ara', 'Land suchen'], none: ['No country with this name.', 'وڵاتێک بەم ناوە نییە.', 'لا يوجد بلد بهذا الاسم.', 'Bu adda ülke yok.', 'Kein Land mit diesem Namen.'],
    all: ['One link for everyone', 'یەک لینک بۆ هەموو کەسێک', 'رابط واحد للجميع', 'Herkes için tek bağlantı', 'Ein Link für alle'], alls: ['The country is chosen by itself', 'وڵاتەکە خۆی هەڵدەبژێردرێت', 'يُختار البلد تلقائياً', 'Ülke kendiliğinden seçilir', 'Das Land wird automatisch gewählt'],
    cp: ['Copy', 'کۆپی', 'نسخ', 'Kopyala', 'Kopieren'], ok: ['Copied', 'کۆپی کرا', 'تم النسخ', 'Kopyalandı', 'Kopiert'], sd: ['Send', 'ناردن', 'إرسال', 'Gönder', 'Senden'], law: ['Broker law', 'یاسای دەڵاڵی', 'قانون الوساطة', 'Emlakçı yasası', 'Maklerrecht'], tr: ['Rules for members', 'یاساکان بۆ ئەندام', 'قواعد للأعضاء', 'Üyeler için kurallar', 'Regeln für Mitglieder'],
    note: ['“Copy” takes only the link. “Send” opens WhatsApp and other apps with the link and the steps for joining.', '«کۆپی» تەنها لینکەکە هەڵدەگرێت. «ناردن» واتسئەپ و ئەپەکانی تر دەکاتەوە، بە لینک و هەنگاوەکانی بەشداربوونەوە.', '«نسخ» يأخذ الرابط فقط. «إرسال» يفتح واتساب وغيره مع الرابط وخطوات الانضمام.', '“Kopyala” yalnızca bağlantıyı alır. “Gönder” WhatsApp ve diğer uygulamaları bağlantı ve katılım adımlarıyla açar.', '„Kopieren“ nimmt nur den Link. „Senden“ öffnet WhatsApp und andere Apps mit dem Link und den Schritten zum Beitritt.']
  };
  /* the words of the message in the app's own five languages; the others are read from join-lang/ */
  var M = {
    en: { title: 'Become a member', sub: 'Joining is free.', name: 'Write your full name', country: 'Country', phone: 'Mobile number', mail: 'Email', pass: 'Password', passh: 'at least 8 characters', terms: 'Read the terms of use and tick the box', go: 'Press “Become a member”', rc: 'Recovery code', why: 'Keep it safe. It is shown only once. Give it to nobody.' },
    ku: { title: 'ببە بە ئەندام', sub: 'بەشداریکردن بەخۆڕاییە.', name: 'ناوی تەواوت بنووسە', country: 'وڵات', phone: 'ژمارەی مۆبایل', mail: 'ئیمەیڵ', pass: 'وشەی نهێنی', passh: 'لانیکەم 8 پیت', terms: 'مەرجەکان بخوێنەرەوە و خانەکە نیشانە بکە', go: 'دەست لە «ببە بە ئەندام» بدە', rc: 'کۆدی گەڕاندنەوە', why: 'هەڵیبگرە. تەنها یەک جار پیشان دەدرێت. بە کەسی مەدە.' },
    ar: { title: 'انضم كعضو', sub: 'الانضمام مجاني.', name: 'اكتب اسمك الكامل', country: 'البلد', phone: 'رقم الهاتف', mail: 'البريد الإلكتروني', pass: 'كلمة المرور', passh: '8 أحرف على الأقل', terms: 'اقرأ شروط الاستخدام وضع علامة في المربع', go: 'اضغط «انضم كعضو»', rc: 'رمز الاستعادة', why: 'احفظه. يظهر مرة واحدة فقط. لا تعطه لأحد.' },
    tr: { title: 'Üye ol', sub: 'Üyelik ücretsizdir.', name: 'Adını ve soyadını yaz', country: 'Ülke', phone: 'Cep telefonu', mail: 'E-posta', pass: 'Şifre', passh: 'en az 8 karakter', terms: 'Kullanım koşullarını oku ve kutuyu işaretle', go: '“Üye ol” düğmesine bas', rc: 'Kurtarma kodu', why: 'Sakla. Yalnızca bir kez gösterilir. Kimseye verme.' },
    de: { title: 'Mitglied werden', sub: 'Der Beitritt ist kostenlos.', name: 'Gib deinen vollständigen Namen ein', country: 'Land', phone: 'Handynummer', mail: 'E-Mail', pass: 'Passwort', passh: 'mindestens 8 Zeichen', terms: 'Lies die Nutzungsbedingungen und setze das Häkchen', go: 'Tippe auf „Mitglied werden“', rc: 'Wiederherstellungscode', why: 'Bewahre ihn auf. Er wird nur einmal gezeigt. Gib ihn niemandem.' }
  };
  var box = null, code = '', q = '', mode = 0, busy = {};
  function li() { try { var l = localStorage.getItem('reg_lang'); return IX[l] == null ? 1 : IX[l]; } catch (e) { return 1; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T(k) { return esc(W[k][li()]); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; }
  function dn(l, c) { try { return new Intl.DisplayNames([l], { type: 'region' }).of(c) || c; } catch (e) { return c; } }
  function name(c) { var i = li(); return window.RMoney && window.RMoney.cname ? window.RMoney.cname(c) : dn(i === 1 ? 'ar' : LC[i], c); }
  function norm(s) { return String(s).toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[ةھ]/g, 'ە').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function lng(c) { return mode === 1 ? 'ku' : mode === 2 && c ? LOCAL[c] || 'en' : ''; }
  function link(c) { var l = lng(c), u = new URL('join.html', location.href); u.search = '?ref=' + encodeURIComponent(code) + (c ? '&c=' + c : '') + (l ? '&l=' + l : ''); u.hash = ''; return u.href; }
  function words(l) {
    if (M[l]) return Promise.resolve(M[l]); if (busy[l]) return busy[l];
    return busy[l] = new Promise(function (ok) { var s = document.createElement('script'), was = window.RJoinLang; window.RJoinLang = function (k, w) { M[k] = w; if (was) was.apply(null, arguments); }; s.src = 'join-lang/' + l + '.js'; s.onload = function () { ok(M[l] || M.en); }; s.onerror = function () { busy[l] = null; ok(M.en); }; document.head.appendChild(s); });
  }
  function text(c, w, l) {
    return w.title + ' · Rasl Real Estate Global\n' + w.sub + '\n\n1. ' + link(c) + '\n' + [w.name, w.country + (c ? ': ' + (l === ORDER[li()] ? name(c) : l === 'ku' && window.RMoney && li() === 1 ? name(c) : dn(l === 'ku' || l === 'kmr' ? 'en' : l, c)) : ''), w.phone, w.mail, w.pass + ' (' + w.passh + ')', w.terms, w.go, w.rc + ': ' + w.why].map(function (x, i) { return (i + 2) + '. ' + x; }).join('\n');
  }
  function used(c) { if (!c) return; var a = (store('reg_lk') || []).filter(function (x) { return x !== c; }); a.unshift(c); store('reg_lk', a.slice(0, 6)); }
  function row(c) {
    var a = c === 'TR' ? '<a href="../turkiye/yasalar/" target="_blank" rel="noopener">' + T('tr') + '</a>' : LAWS.indexOf(c) >= 0 ? '<a href="laws.html?lang=' + ORDER[li()] + '#' + c + '" target="_blank" rel="noopener">' + T('law') + '</a>' : '', n = c ? esc(name(c)) : T('all');
    return '<div class="r" data-c="' + c + '"><span class="n"><b>' + n + '</b>' + (c ? a : '<small>' + T('alls') + '</small>') + '</span><button type="button" data-k="cp" aria-label="' + T('cp') + ': ' + n + '">' + T('cp') + '</button><button type="button" class="p" data-k="sd" aria-label="' + T('sd') + ': ' + n + '">' + T('sd') + '</button></div>';
  }
  function rows() {
    if (!box) return; var k = norm(q.trim()), top = store('reg_lk') || [], first = ['IQ', 'TR', 'DE', 'FI', 'SE', 'NL', 'GB', 'AE'], loc = ['en', 'ckb', 'ar', 'tr', 'de'][li()];
    first = top.concat(first.filter(function (c) { return top.indexOf(c) < 0; })).filter(function (c) { return window.RCountries.indexOf(c) >= 0; });
    var rest = window.RCountries.filter(function (c) { return first.indexOf(c) < 0; }).sort(function (a, b) { return name(a).localeCompare(name(b), loc); });
    var l = first.concat(rest).filter(function (c) { return !k || norm([name(c), dn('en', c), dn('ar', c), dn(LOCAL[c] && LOCAL[c] !== 'ku' ? LOCAL[c] : 'en', c), c].join(' ')).indexOf(k) >= 0; });
    box.querySelector('.ls').innerHTML = (k ? '' : row('')) + l.map(row).join('') || '<p class="e">' + T('none') + '</p>';
    [].forEach.call(box.querySelectorAll('[data-m]'), function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-m') === mode)); });
  }
  function warm() { if (mode === 2) Object.keys(LOCAL).map(function (c) { return LOCAL[c]; }).filter(function (l, i, a) { return a.indexOf(l) === i; }).forEach(words); }
  function copy(s) { var f = function () { var t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;opacity:0'; box.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { } t.remove(); }; try { return navigator.clipboard.writeText(s).catch(f); } catch (e) { f(); return Promise.resolve(); } }
  function close(b) { if (!box) return; box.remove(); box = null; document.documentElement.style.overflow = ''; if (!b && window.RBack && window.RBack.done) window.RBack.done('links'); }
  var css = document.createElement('style');
  css.textContent = '#rlinks{position:fixed;inset:0;z-index:9410;background:#F5F8FB;color:#172B3A;overflow:auto;font:15px/1.6 Inter,"Noto Sans Arabic",system-ui,sans-serif;text-align:start}#rlinks *{box-sizing:border-box}#rlinks .in{max-width:640px;margin:0 auto;padding:0 14px calc(48px + env(safe-area-inset-bottom));display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}#rlinks .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;background:#102B46;color:#fff;margin:0 -14px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px}#rlinks h1{flex:1;margin:0;font-size:18px;line-height:1.4;color:#fff}#rlinks .hd button{min-height:44px;padding:0 16px;border-radius:10px;border:1px solid #7E95AC;background:none;color:#fff;font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif;cursor:pointer}#rlinks p{margin:0;color:#3D5166}#rlinks .x{font-size:13px;font-weight:600;color:#102B46;margin-bottom:6px}#rlinks .sg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#rlinks .sg button{min-height:48px;padding:4px 6px;border-radius:10px;border:1px solid #C9D6E2;background:#fff;color:#173F63;font:600 13px/1.35 Inter,"Noto Sans Arabic",system-ui,sans-serif;cursor:pointer}#rlinks .sg button[aria-pressed=true]{background:#173F63;border-color:#173F63;color:#fff}#rlinks input{width:100%;min-height:48px;border:1px solid #C9D6E2;border-radius:10px;padding:0 12px;font:400 16px Inter,"Noto Sans Arabic",system-ui,sans-serif;background:#fff;color:#172B3A}#rlinks .ls{background:#fff;border:1px solid #DFE7EF;border-radius:12px;overflow:hidden}#rlinks .r{display:flex;align-items:center;gap:8px;padding:9px 12px;border-bottom:1px solid #EAF1F7}#rlinks .r:last-child{border:0}#rlinks .n{flex:1;min-width:0;display:flex;flex-direction:column}#rlinks .n b{font-size:15px;line-height:1.4;color:#102B46;overflow-wrap:anywhere}#rlinks .n small{font-size:12px;color:#52606F}#rlinks .n a{font-size:13px;color:#173F63;padding:3px 0;align-self:flex-start}#rlinks .r button{flex-shrink:0;min-width:60px;min-height:44px;padding:0 10px;border-radius:10px;border:1px solid #173F63;background:#fff;color:#173F63;font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif;cursor:pointer}#rlinks .r button.p{background:#173F63;color:#fff}#rlinks .e{padding:16px}#rlinks :focus-visible{outline:3px solid #7FB0D8;outline-offset:1px}';
  document.head.appendChild(css);
  window.RLinks = {
    title: function () { return W.t[li()]; }, text: text, link: link,
    open: function (me) {
      if (box || !me || !me.code) return; code = me.code; q = ''; mode = +store('reg_lkm') || 0; var i = li();
      box = document.createElement('div'); box.id = 'rlinks'; box.dir = i === 1 || i === 2 ? 'rtl' : 'ltr'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', W.t[i]);
      box.innerHTML = '<div class="in"><div class="hd"><h1>' + T('t') + '</h1><button type="button" data-exit>' + T('back') + '</button></div><p>' + T('s').replace('{c}', '<bdi dir="ltr" style="white-space:nowrap"><b>' + esc(code) + '</b></bdi>') + '</p><div><div class="x" id="rlk-l">' + T('lg') + '</div><div class="sg" role="group" aria-labelledby="rlk-l">' + [0, 1, 2].map(function (n) { return '<button type="button" data-m="' + n + '">' + T('m' + n) + '</button>'; }).join('') + '</div></div><input data-q type="search" autocomplete="off" aria-label="' + T('q') + '" placeholder="' + T('q') + '"><div class="ls"></div><p>' + T('note') + '</p></div>';
      document.body.appendChild(box); document.documentElement.style.overflow = 'hidden'; rows(); warm();
      box.addEventListener('input', function (e) { if (e.target.hasAttribute('data-q')) { q = e.target.value; rows(); } });
      box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      box.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-exit')) return close(); if (b.hasAttribute('data-m')) { mode = +b.getAttribute('data-m'); store('reg_lkm', mode); rows(); warm(); return; }
        var c = b.closest('[data-c]').getAttribute('data-c'); used(c);
        if (b.getAttribute('data-k') === 'cp') { copy(link(c)).then(function () { b.textContent = W.ok[li()]; setTimeout(function () { b.textContent = W.cp[li()]; }, 1800); }); return; }
        var l = lng(c) || ORDER[li()], go = function (w) { var s = text(c, w, l); if (navigator.share) navigator.share({ text: s }).catch(function () { }); else window.open('https://wa.me/?text=' + encodeURIComponent(s), '_blank', 'noopener'); };
        if (M[l]) go(M[l]); else words(l).then(go);
      });
      if (window.RBack) window.RBack.push('links', function () { close(true); }); box.querySelector('[data-exit]').focus();
    }
  };
})();
