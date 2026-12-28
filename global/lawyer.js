/* The owner's lawyer papers: pick a country, send its link or its PDF. Only the owner's account gets the keys (supabase/lawyer_papers.sql). */
(function () {
  var R = window.RLaw, sb, lang = 'ku', keys = null, box = null, cur = null, ml = '', pdf = null, run = 0;
  var I = { en: 0, ku: 1, ar: 2, tr: 3, de: 4 };
  var X = {
    title: ['Lawyer papers', 'پرسیاری پارێزەر', 'أسئلة المحامي', 'Avukat soruları', 'Fragen an Anwälte'],
    intro: ['Choose a country, then send its link or its PDF. Only you see this place. A person you send a link to sees only that one country.', 'وڵاتێک هەڵبژێرە، پاشان لینک یان PDF ـەکەی بنێرە. ئەم شوێنە تەنها خۆت دەیبینیت. ئەو کەسەی لینکی بۆ دەنێریت، تەنها ئەو یەک وڵاتە دەبینێت.', 'اختر بلداً ثم أرسل رابطه أو ملف PDF. أنت فقط ترى هذا المكان. ومن ترسل له رابطاً يرى ذلك البلد فقط.', 'Bir ülke seçin, sonra bağlantısını veya PDF’sini gönderin. Burayı yalnızca siz görürsünüz. Bağlantı gönderdiğiniz kişi yalnızca o ülkeyi görür.', 'Wähle ein Land und sende den Link oder das PDF. Nur du siehst diesen Bereich. Wer einen Link bekommt, sieht nur dieses eine Land.'],
    close: ['Close', 'داخستن', 'إغلاق', 'Kapat', 'Schließen'], back: ['Back', 'گەڕانەوە', 'رجوع', 'Geri', 'Zurück'],
    msg: ['Message language', 'زمانی نامەکە', 'لغة الرسالة', 'Mesaj dili', 'Sprache der Nachricht'],
    link: ['Send link', 'لینکەکە بنێرە', 'إرسال الرابط', 'Bağlantıyı gönder', 'Link senden'], copy: ['Copy message and link', 'کۆپیی نامە و لینک', 'نسخ الرسالة والرابط', 'Mesajı ve bağlantıyı kopyala', 'Nachricht und Link kopieren'], done: ['Copied ✓', 'کۆپی کرا ✓', 'تم النسخ ✓', 'Kopyalandı ✓', 'Kopiert ✓'],
    pdf: ['Send PDF', 'PDF ـەکە بنێرە', 'إرسال ملف PDF', 'PDF’yi gönder', 'PDF senden'], open: ['Open PDF', 'PDF ـەکە ببینە', 'فتح ملف PDF', 'PDF’yi aç', 'PDF öffnen'], save: ['Save PDF', 'PDF دابگرە', 'حفظ ملف PDF', 'PDF’yi kaydet', 'PDF speichern'],
    fill: ['The first question has an empty line. Ask the person to write the state, province, canton or emirate there.', 'لە پرسیاری یەکەمدا هێڵێکی بەتاڵ هەیە. با ئەو کەسە ناوی ویلایەت، پارێزگا، کانتۆن یان ئیمارەتەکە لەوێ بنووسێت.', 'في السؤال الأول سطر فارغ. اطلب من الشخص كتابة اسم الولاية أو المقاطعة أو الكانتون أو الإمارة فيه.', 'İlk soruda boş bir satır var. Kişi oraya eyaleti, kantonu veya emirliği yazsın.', 'In der ersten Frage ist eine leere Zeile. Dort soll der Bundesstaat, die Provinz, der Kanton oder das Emirat stehen.'],
    wait: ['Please wait…', 'چاوەڕێ بکە…', 'يرجى الانتظار…', 'Lütfen bekleyin…', 'Bitte warten…'],
    err: ['That did not work. Check the internet and try again.', 'نەکرا. ئینتەرنێت ببینە و دووبارە هەوڵ بدەرەوە.', 'لم ينجح ذلك. تحقق من الإنترنت وحاول مرة أخرى.', 'Olmadı. İnternetinizi kontrol edip yeniden deneyin.', 'Das hat nicht geklappt. Prüfe das Internet und versuche es noch einmal.'], retry: ['Try again', 'دووبارە هەوڵ بدەرەوە', 'حاول مرة أخرى', 'Yeniden dene', 'Noch einmal versuchen'],
    owner: ['Only for the owner of the app.', 'تەنها بۆ خاوەنی ئەپە.', 'لمالك التطبيق فقط.', 'Yalnızca uygulama sahibi için.', 'Nur für den Inhaber der App.']
  };
  var T = function (k) { return X[k][I[lang] === undefined ? 0 : I[lang]]; }, nm = function (c) { return R.C[c].n[I[lang] === undefined ? 0 : I[lang]]; };
  var css = document.createElement('style');
  css.textContent = '#rlaw{position:fixed;inset:0;z-index:9500;background:#F5F8FB;color:#172B3A;overflow:auto;font:15px/1.7 Inter,"Noto Sans Arabic",system-ui,sans-serif;text-align:start}#rlaw .in{max-width:640px;margin:0 auto;padding:0 14px 40px;display:grid;gap:12px}#rlaw .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;background:#102B46;color:#fff;margin:0 -14px;padding:calc(8px + env(safe-area-inset-top)) 14px 8px}#rlaw .hd b{flex:1;font-size:16px;min-width:0}#rlaw .hd img{border-radius:9px}' +
    '#rlaw button,#rlaw a.b{font:600 15px Inter,"Noto Sans Arabic",system-ui,sans-serif;min-height:46px;border-radius:10px;border:1px solid #DFE7EF;background:#fff;color:#173F63;padding:6px 14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px}#rlaw .p{background:#173F63;color:#fff;border-color:#173F63}#rlaw :focus-visible{outline:3px solid #7FA8CC;outline-offset:2px}#rlaw .c{background:#fff;border:1px solid #DFE7EF;border-radius:14px;padding:14px;display:grid;gap:10px;min-width:0}#rlaw p,#rlaw h3{margin:0;overflow-wrap:anywhere}#rlaw h3{font-size:18px}#rlaw .m{color:#52606F;font-size:14px}' +
    '#rlaw .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}#rlaw .g button{flex-direction:column;align-items:flex-start;gap:0;padding:10px 12px;text-align:start}#rlaw .g i{font-style:normal;font-size:22px;line-height:1.4}#rlaw .g small{font-weight:400;font-size:12.5px;color:#52606F}#rlaw .row{display:flex;gap:8px;flex-wrap:wrap}#rlaw .row>*{flex:1 1 150px}#rlaw .ch button{flex:0 1 auto}#rlaw .ch [aria-pressed=true]{background:#E7EFF7;border-color:#173F63}#rlaw .tx{background:#F5F8FB;border-radius:10px;padding:12px;white-space:pre-wrap;overflow-wrap:anywhere}#rlaw .err{color:#B42318;font-weight:600}';
  document.head.appendChild(css);
  function page(t, body, back) {
    if (!box) { box = document.createElement('div'); box.id = 'rlaw'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box); box.addEventListener('click', click); if (window.RBack) window.RBack.push('lawyer', function () { close(true); }); }
    box.dir = lang === 'ku' || lang === 'ar' ? 'rtl' : 'ltr'; box.setAttribute('aria-label', T('title'));
    box.innerHTML = '<div class="in"><div class="hd"><img src="logo-mark.png" alt="" width="36" height="36"><b>' + t + '</b><button data-w="' + (back ? 'list' : 'x') + '">' + T(back ? 'back' : 'close') + '</button></div>' + body + '</div>'; box.scrollTop = 0;
  }
  function close(b) { run++; free(); keys = null; if (box) { box.remove(); box = null; } if (!b && window.RBack) window.RBack.done('lawyer'); }
  function free() { if (pdf) URL.revokeObjectURL(pdf.u); pdf = null; }
  var link = function () { return new URL('ask.html', location.href).href.split(/[?#]/)[0] + '#' + cur + '.' + keys[cur]; }, text = function () { return R.L[ml].m.join('\n') + '\n\n' + link(); };
  function list() { run++; free(); cur = null; page('⚖️ ' + T('title'), '<p class="m">' + T('intro') + '</p><div class="g">' + Object.keys(R.C).map(function (c) { return '<button data-w="c" data-c="' + c + '"><i aria-hidden="true">' + R.flag(c) + '</i><span>' + nm(c) + '</span><small>' + R.C[c].l.map(function (l) { return '<bdi>' + R.L[l].n + '</bdi>'; }).join(' · ') + '</small></button>'; }).join('') + '</div>'); }
  async function start() { var n = ++run; page('⚖️ ' + T('title'), '<p>' + T('wait') + '</p>'); try { var r = await sb.rpc('lawyer_keys'); if (r.error) throw r.error; if (n !== run) return; keys = r.data; list(); } catch (e) { if (n !== run) return; var own = /owner_only/.test((e && e.message) || ''); page('⚖️ ' + T('title'), '<p class="err" role="alert">' + T(own ? 'owner' : 'err') + '</p>' + (own ? '' : '<button class="p" data-w="again">' + T('retry') + '</button>')); } }
  function show() {
    var q = R.C[cur], can = pdf && navigator.canShare && navigator.canShare({ files: [pdf.f] });
    page(R.flag(cur) + ' ' + nm(cur), '<div class="c"><h3>' + T('msg') + '</h3><div class="row ch">' + q.l.map(function (l) { return '<button data-w="l" data-l="' + l + '" aria-pressed="' + (l === ml) + '">' + R.L[l].n + '</button>'; }).join('') + '</div><div class="tx" lang="' + ml + '" dir="' + (R.rtl(ml) ? 'rtl' : 'ltr') + '">' + R.L[ml].m.join('\n') + '</div><div class="row"><button class="p" data-w="link">' + T('link') + '</button><button data-w="copy">' + T('copy') + '</button></div></div>' +
      '<div class="c"><h3>PDF</h3>' + (/^(US|CA|CH|AE|AU)$/.test(cur) ? '<p class="m">' + T('fill') + '</p>' : '') + (pdf ? pdf.bad ? '<p class="err" role="alert">' + T('err') + '</p><button data-w="c" data-c="' + cur + '">' + T('retry') + '</button>' : '<div class="row">' + (can ? '<button class="p" data-w="pdf">' + T('pdf') + '</button>' : '') + '<a class="b" target="_blank" href="' + pdf.u + '">' + T('open') + '</a><a class="b" download="' + pdf.f.name + '" href="' + pdf.u + '">' + T('save') + '</a></div>' : '<p>' + T('wait') + '</p>') + '</div>', true);
  }
  function pick(c) { var n = ++run; free(); cur = c; ml = R.C[c].l[0]; show(); R.file(c, keys[c]).then(function (f) { if (n !== run) return; pdf = { f: f, u: URL.createObjectURL(f) }; show(); }, function () { if (n !== run) return; pdf = { bad: 1 }; show(); }); }
  async function click(e) {
    var b = e.target.closest('[data-w]'); if (!b) return; var w = b.dataset.w;
    if (w === 'x') return close(); if (w === 'list') return list(); if (w === 'again') return start(); if (w === 'c') return pick(b.dataset.c); if (w === 'l') { ml = b.dataset.l; return show(); }
    try {
      if (w === 'copy') { await navigator.clipboard.writeText(text()); b.textContent = T('done'); }
      else if (w === 'link') { if (navigator.share) await navigator.share({ text: text() }); else window.open('https://wa.me/?text=' + encodeURIComponent(text()), '_blank', 'noopener'); }
      else if (w === 'pdf') await navigator.share({ files: [pdf.f] });
    } catch (x) { if (x && x.name === 'AbortError') return; var o = box && box.querySelector('.in'); if (o && !box.querySelector('#lw-e')) o.insertAdjacentHTML('beforeend', '<p class="err" id="lw-e" role="alert">' + T('err') + '</p>'); }
  }
  window.RLawyer = { open: function (c, l) { sb = c; lang = l; start(); }, title: function (l) { return X.title[I[l] === undefined ? 0 : I[l]]; } };
})();
