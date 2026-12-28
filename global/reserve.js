/* Reservations (حجز): the amount and time of each project, the terms a buyer agrees to, the countdown, and the owner's
   desk to confirm money, give time, finish or cancel. The rules themselves are enforced by the database (supabase/reservations.sql). */
(function () {
  var L = { en: 0, ku: 1, ar: 2, tr: 3 ,de:4}, lang = function () { try { var l = localStorage.getItem('reg_lang'); return L[l] == null ? 1 : L[l]; } catch (e) { return 1; } };
  var W = {
    title: ['Reservation terms', 'مەرجەکانی حجز', 'شروط الحجز', 'Rezervasyon şartları', 'Reservierungsbedingungen'],
    amount: ['Reservation money', 'پارەی حجز', 'مبلغ الحجز', 'Rezervasyon bedeli', 'Reservierungsgeld'], time: ['Valid for', 'ماوەی حجز', 'مدة الحجز', 'Geçerlilik', 'Gültig für'],
    until: ['If the money is confirmed now, it ends', 'ئەگەر ئێستا پارەکە پشتڕاست بکرێتەوە، کۆتایی دێت لە', 'إذا تأكد المبلغ الآن ينتهي في', 'Ödeme şimdi onaylanırsa bitiş', 'Wird das Geld jetzt bestätigt, endet sie am'],
    r1: ['The unit is reserved only after Rasl confirms that the money was received.', 'یەکەکە تەنها دوای ئەوە حجز دەبێت کە ڕاسڵ وەرگرتنی پارەکە پشتڕاست بکاتەوە.', 'لا تُحجز الوحدة إلا بعد أن تؤكد راسل استلام المبلغ.', 'Birim, ancak Rasl ödemeyi onayladıktan sonra ayrılır.', 'Die Einheit ist erst reserviert, wenn Rasl den Geldeingang bestätigt hat.'],
    r2: ['If you complete the purchase in time, this money counts toward the price.', 'ئەگەر لە کاتی خۆیدا کڕینەکە تەواو بکەیت، ئەم پارەیە لە نرخی یەکەکە دادەشکێت.', 'إذا أكملت الشراء في الوقت، يُحسب المبلغ من السعر.', 'Alımı süresinde tamamlarsanız bu tutar fiyattan düşülür.', 'Wenn du den Kauf rechtzeitig abschließt, wird dieses Geld auf den Preis angerechnet.'],
    r3: ['If you do not come in time, the money is not returned and the unit goes back on sale.', 'ئەگەر لە کاتی خۆیدا نەیەیت، پارەکە ناگەڕێتەوە و یەکەکە دەگەڕێتەوە بۆ فرۆشتن.', 'إذا لم تأتِ في الوقت، لا يُسترد المبلغ وتعود الوحدة للبيع.', 'Süresinde gelmezseniz para iade edilmez ve birim yeniden satışa çıkar.', 'Wenn du nicht rechtzeitig kommst, wird das Geld nicht zurückgezahlt und die Einheit wird wieder verkauft.'],
    agree: ['I am sure: I will not ask for the reservation money ({a}) back.', 'دڵنیام: داوای پارەی حجز ({a}) ناکەمەوە.', 'أنا متأكد: لن أطالب باسترداد مبلغ الحجز ({a}).', 'Eminim: rezervasyon bedelini ({a}) geri istemeyeceğim.', 'Ich bin sicher: Ich werde das Reservierungsgeld ({a}) nicht zurückfordern.'],
    warn: ['Important: reservation money is never returned, whether it is little or much.', 'ئاگاداری: پارەی حجز، کەم بێت یان زۆر، ناگەڕێتەوە.', 'تنبيه: مبلغ الحجز، قليلاً كان أو كثيراً، لا يُسترد.', 'Dikkat: rezervasyon bedeli, az ya da çok, iade edilmez.', 'Wichtig: Reservierungsgeld wird nie zurückgezahlt, egal ob viel oder wenig.'],
    sure: ['Are you sure?', 'دڵنیایت؟', 'هل أنت متأكد؟', 'Emin misiniz?', 'Bist du sicher?'], sure2: ['You pay {a}. This money is not returned.', 'پارەی حجز {a} دەدەیت. ئەم پارەیە ناگەڕێتەوە.', 'تدفع {a}. هذا المبلغ لا يُسترد.', '{a} ödüyorsunuz. Bu para iade edilmez.', 'Du zahlst {a}. Dieses Geld wird nicht zurückgezahlt.'],
    yes: ['Yes, I am sure', 'بەڵێ، دڵنیام', 'نعم، متأكد', 'Evet, eminim', 'Ja, ich bin sicher'], no: ['No, go back', 'نەخێر، بگەڕێوە', 'لا، رجوع', 'Hayır, geri dön', 'Nein, zurück'],
    need: ['Tick the box first: the buyer must be sure that the money is not returned.', 'سەرەتا نیشانەی «دڵنیام» دابنێ: کڕیار دەبێت بزانێت پارەکە ناگەڕێتەوە.', 'ضع علامة «أنا متأكد» أولاً: يجب أن يعلم المشتري أن المبلغ لا يُسترد.', 'Önce «Eminim» kutusunu işaretleyin: alıcı paranın iade edilmediğini bilmeli.', 'Setze zuerst den Haken: Der Käufer muss wissen, dass das Geld nicht zurückgezahlt wird.'],
    sent: ['Request sent. The unit is NOT reserved yet: it is reserved when Rasl confirms the money.', 'داواکە نێردرا. هێشتا حجز نەبووە: کاتێک ڕاسڵ پارەکەی پشتڕاست کردەوە، حجز دەبێت.', 'أُرسل الطلب. لم تُحجز الوحدة بعد: تُحجز عند تأكيد المبلغ.', 'Talep gönderildi. Birim henüz ayrılmadı; ödeme onaylanınca ayrılır.', 'Anfrage gesendet. Die Einheit ist NOCH NICHT reserviert, sondern erst, wenn Rasl das Geld bestätigt.'],
    hour: ['{n} hours', '{n} کاتژمێر', '{n} ساعة', '{n} saat', '{n} Stunden'], day: ['{n} days', '{n} ڕۆژ', '{n} يوم', '{n} gün', '{n} Tage'],
    left: ['{t} left', '{t} ماوە', 'متبقي {t}', '{t} kaldı', 'noch {t}'], over: ['Time is over', 'کاتەکەی تەواو بوو', 'انتهى الوقت', 'Süre doldu', 'Die Zeit ist abgelaufen'], wait: ['Waiting for the money to be confirmed', 'چاوەڕێی پشتڕاستکردنەوەی پارەیە', 'بانتظار تأكيد المبلغ', 'Ödeme onayı bekleniyor', 'Wartet auf Bestätigung des Geldes'],
    expired: ['Ended. The money is not returned.', 'کۆتایی هات. پارەکە ناگەڕێتەوە.', 'انتهى. لا يُسترد المبلغ.', 'Sona erdi. Para iade edilmez.', 'Beendet. Das Geld wird nicht zurückgezahlt.'], code: ['Receipt', 'کۆدی وەسڵ', 'رقم الإيصال', 'Makbuz', 'Beleg'],
    taken: ['This unit has just been reserved or sold.', 'ئەم یەکەیە حجز کراوە یان فرۆشراوە.', 'هذه الوحدة محجوزة أو مباعة.', 'Bu birim ayrılmış veya satılmış.', 'Diese Einheit wurde gerade reserviert oder verkauft.'], unit: ['Write the unit number.', 'ژمارەی یەکەکە بنووسە.', 'اكتب رقم الوحدة.', 'Birim numarasını yazın.', 'Gib die Nummer der Einheit ein.'],
    terms: ['Refresh the app and agree to the reservation terms first.', 'ئەپەکە نوێ بکەرەوە و سەرەتا بە مەرجەکانی حجز ڕازی بە.', 'حدّث التطبيق ووافق على شروط الحجز أولاً.', 'Uygulamayı yenileyip önce şartları kabul edin.', 'Lade die App neu und stimme zuerst den Reservierungsbedingungen zu.']
  };
  var T = function (k, v) { return W[k][lang()].replace(/\{\w\}/, v == null ? '' : v); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var usd = function (n) { return '$' + Math.round(Number(n) || 0).toLocaleString('en-US'); };
  var when = function (d) { d = new Date(d); var p = function (n) { return ('0' + n).slice(-2); }; return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' · ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  var span = function (h) { return h >= 48 && h % 24 === 0 ? T('day', h / 24) : T('hour', h); };
  function left(t) { var m = Math.floor((new Date(t) - Date.now()) / 6e4); if (m < 0) return T('over'); var h = Math.floor(m / 60), d = Math.floor(h / 24); return T('left', '<bdi dir="ltr">' + (d ? d + 'd ' + h % 24 + 'h' : h + 'h ' + m % 60 + 'm') + '</bdi>'); }
  var cache = {}, css = document.createElement('style');
  css.textContent = '.rv-t{display:grid;gap:10px;padding:14px;border-radius:12px;background:#FFF9EC;border:1px solid #E3C583;color:#172B3A;font-size:14px;line-height:1.7;text-align:start}.rv-t .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rv-t .g span{display:block;font-size:12px;color:#6B5320}.rv-t .g b{font-size:18px}.rv-t ul{margin:0;padding-inline-start:18px;display:grid;gap:4px}.rv-t .wn{background:#FDE7E4;border:1px solid #E5A29A;color:#8F1D13;border-radius:10px;padding:10px 12px;font-weight:700}.rv-t .no{color:#B42318;font-weight:700}.rv-t label.ag{display:flex!important;gap:10px;align-items:center;min-height:44px;font-weight:700;margin:0;cursor:pointer}.rv-t label.ag input{width:24px!important;height:24px!important;min-height:0;flex:none;margin:0;accent-color:#173F63}' +
    '.rv-s{display:inline-flex;gap:6px;flex-wrap:wrap;font-size:12px;line-height:1.6;color:#6B5320}.rv-s.end{color:#B42318}' +
    '.rv-d{display:grid;gap:8px;padding:14px 0;border-top:1px solid #EAF1F7}.rv-d:first-child{border-top:0}.rv-d b{overflow-wrap:anywhere}.rv-d .m{font-size:13px;color:#5A6B7D;line-height:1.7}.rv-d .r{display:flex;gap:8px;flex-wrap:wrap}.rv-d .r>*{flex:1 1 110px;min-width:0;box-sizing:border-box;min-height:44px;border-radius:10px;font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif}.rv-d input{border:1px solid #C9D6E2;padding:0 12px;font-size:16px!important;font-weight:400!important;background:#fff;color:#172B3A}.rv-d button{border:1px solid #DFE7EF;background:#fff;color:#173F63;cursor:pointer}.rv-d .p{background:#173F63;color:#fff;border-color:#173F63}.rv-d .x{color:#B42318}.rv-d .e{color:#B42318;font-size:13px;font-weight:600}.rv-d .e:empty{display:none}';
  document.head.appendChild(css);
  // {amount,hours} of a project (Rasl id or listing id)
  async function rule(sb, pid, lid) {
    var k = pid || lid; if (cache[k] && Date.now() - cache[k].t < 6e4) return cache[k].r;
    var r = await sb.rpc('reserve_rule', { p_pid: pid || null, p_listing: lid || null }); if (r.error) throw r.error;
    if (!r.data || !(r.data.amount > 0)) throw new Error('no rule'); cache[k] = { t: Date.now(), r: r.data }; return r.data;
  }
  function terms(r) {
    return '<div class="rv-t"><b>📌 ' + T('title') + '</b><div class="wn" role="note">⚠️ ' + T('warn') + '</div><div class="g"><div><span>' + T('amount') + '</span><b dir="ltr">' + usd(r.amount) + '</b></div><div><span>' + T('time') + '</span><b>' + span(r.hours) + '</b></div></div>' +
      '<div>⏰ ' + T('until') + ': <b dir="ltr">' + when(Date.now() + r.hours * 36e5) + '</b></div><ul><li>' + T('r1') + '</li><li>' + T('r2') + '</li><li class="no">' + T('r3') + '</li></ul><label class="ag"><input type="checkbox" data-rv-ok><span>' + T('agree', '<bdi dir="ltr">' + usd(r.amount) + '</bdi>') + '</span></label></div>';
  }
  // last question before anything is sent: true only for "yes, I am sure"
  function sure(r) {
    return new Promise(function (done) {
      var o = document.createElement('div'); o.setAttribute('role', 'alertdialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('dir', lang() === 0 || lang() > 2 ? 'ltr' : 'rtl');
      o.style.cssText = 'position:fixed;inset:0;z-index:9900;background:rgba(16,43,70,.65);display:grid;place-items:center;padding:16px;font-family:Inter,"Noto Sans Arabic",system-ui,sans-serif';
      o.innerHTML = '<div style="width:100%;max-width:400px;box-sizing:border-box;background:#fff;color:#172B3A;border-radius:18px;padding:20px;text-align:center"><div style="font-size:34px;line-height:1">⚠️</div><h3 style="margin:8px 0;font-size:20px">' + T('sure') + '</h3><p style="margin:0 0 16px;font-size:16px;line-height:1.8;color:#8F1D13;font-weight:700">' + T('sure2', '<bdi dir="ltr">' + usd(r.amount) + '</bdi>') + '</p><div class="rv-d" style="padding:0;border:0"><div class="r"><button class="p" data-sy type="button">' + T('yes') + '</button><button data-sn type="button">' + T('no') + '</button></div></div></div>';
      o.addEventListener('click', function (e) { e.stopPropagation(); var y = e.target.closest('[data-sy]'); if (y || e.target === o || e.target.closest('[data-sn]')) { o.remove(); done(!!y); } });
      document.body.appendChild(o); o.querySelector('[data-sn]').focus();
    });
  }
  // the terms open over the page; resolves with the rule when the buyer agrees, null when closed
  function ask(sb, pid, lid) {
    return rule(sb, pid, lid).then(function (r) {
      return new Promise(function (done) {
        var o = document.createElement('div'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('dir', lang() === 0 || lang() > 2 ? 'ltr' : 'rtl');
        o.style.cssText = 'position:fixed;inset:0;z-index:9800;background:rgba(16,43,70,.55);display:grid;place-items:end center;font-family:Inter,"Noto Sans Arabic",system-ui,sans-serif';
        o.innerHTML = '<div style="width:100%;max-width:560px;box-sizing:border-box;max-height:94vh;overflow:auto;background:#fff;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))">' + terms(r) + '<p role="alert" style="margin:8px 0;min-height:20px;color:#B42318;font-size:13px;font-weight:600"></p><div class="rv-d" style="padding:0;border:0"><div class="r"><button data-n type="button">✕</button><button class="p" data-y type="button" style="flex:3 1 200px">📌 ' + ['Reserve', 'حجز بکە', 'احجز', 'Ayır', 'Reservieren'][lang()] + '</button></div></div></div>';
        var end = function (v) { o.remove(); done(v); };
        o.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === o || e.target.closest('[data-n]')) end(null); else if (e.target.closest('[data-y]')) { if (o.querySelector('[data-rv-ok]').checked) sure(r).then(function (y) { if (y) end(r); }); else o.querySelector('p').textContent = T('need'); } });
        document.body.appendChild(o);
      });
    });
  }
  // one line under a reservation in any list
  function status(s) {
    if (s.deal !== 'reserve') return '';
    if (s.status === 'pending') return '<span class="rv-s">⏳ ' + T('wait') + ' · <bdi dir="ltr">' + usd(s.deposit) + '</bdi></span>';
    if (s.status === 'expired') return '<span class="rv-s end">⌛ ' + T('expired') + '</span>';
    if (s.status !== 'approved' || !s.hold_until) return '';
    return '<span class="rv-s' + (new Date(s.hold_until) < Date.now() ? ' end' : '') + '">📌 <b>' + left(s.hold_until) + '</b> · <bdi dir="ltr">' + when(s.hold_until) + '</bdi> · ' + T('code') + ' <bdi dir="ltr">' + esc(s.pay_code) + '</bdi></span>';
  }
  function err(e) {
    var x = String((e && e.message) || e || ''), M = { receipt_required: 'کۆدی وەسڵی پارەکە بنووسە (لانیکەم 3 پیت).', deposit_short: 'پارەکە لە بڕی حجزی ئەم پڕۆژەیە کەمترە.', deposit_too_big: 'پارەکە لە نرخی یەکەکە زیاترە.', code_used: 'ئەم کۆدە پێشتر بۆ حجزێکی تر بەکارهاتووە.', unit_taken: T('taken'), hold_expired: 'کاتی حجزەکە تەواو بووە. ئەگەر کڕیارەکە لە کاتی خۆیدا هاتبوو، سەرەتا کاتی بۆ زیاد بکە.', terms_required: T('terms'), unit_required: T('unit'), not_pending: 'ئەم داوایە پێشتر بڕیاری لەسەر دراوە.', owner_only: 'تەنها خاوەنی ئەپ دەتوانێت.' };
    for (var k in M) if (x.indexOf(k) >= 0) return M[k]; return window.RActive ? RActive.err(e) : '';
  }
  // the owner's desk: requests waiting for money, running reservations, ended ones
  function split(s) { var d = Number(s.deposit) || 0; var r = Math.round(d * (s.forfeit_pct == null ? 50 : s.forfeit_pct)) / 100; return '<span class="m">بەپێی ڕێککەوتن: ڕاسڵ <bdi dir="ltr">' + usd(r) + '</bdi> · خاوەن پڕۆژە <bdi dir="ltr">' + usd(d - r) + '</bdi></span>'; }
  function desk(list, who) {
    var pd = list.filter(function (s) { return s.status === 'pending'; }), on = list.filter(function (s) { return s.status === 'approved'; }), ex = list.filter(function (s) { return s.status === 'expired'; });
    var head = function (s) { return '<b>' + esc(s.title) + '</b><span class="m">' + esc(who(s.member_id) || '') + ' · <bdi dir="ltr">' + usd(s.amount) + '</bdi>' + (s.pay_ref ? ' · ' + T('code') + ' <bdi dir="ltr">' + esc(s.pay_ref) + '</bdi>' : '') + '</span>' + status(s) + '<div class="bx-sale" data-sale="' + esc(s.id) + '"></div>'; };
    var row = function (s, h) { return '<div class="rv-d" data-rv="' + esc(s.id) + '">' + head(s) + h + '<span class="e" role="alert"></span></div>'; };
    var box = function (t, a, f) { return a.length ? '<div style="background:#fff;border:1px solid #DFE7EF;border-radius:14px;padding:14px 16px 4px"><b style="font-size:15px">' + t + ' (' + a.length + ')</b>' + a.map(f).join('') + '</div>' : ''; };
    return box('⏳ حجز: پارەکە پشتڕاست بکەرەوە', pd, function (s) { return row(s, '<div class="r"><input data-c dir="ltr" aria-label="کۆدی وەسڵ / گواستنەوە" placeholder="کۆدی وەسڵ" value="' + esc(s.pay_ref) + '"><input data-a dir="ltr" inputmode="numeric" aria-label="پارەی وەرگیراو بە دۆلار" value="' + Math.round(s.deposit) + '"></div><div class="r"><button class="p" data-rv-do="ok">✓ پارەکەم وەرگرت</button><button class="x" data-rv-do="no">ڕەتکردنەوە</button></div>'); }) +
      box('📌 حجزە چالاکەکان', on, function (s) { return row(s, '<div class="r"><button class="p" data-rv-do="sale">بوو بە فرۆشتن</button><button data-rv-do="ext">+24 کاتژمێر</button><button class="x" data-rv-do="cancel">هەڵوەشاندنەوە</button></div>'); }) +
      box('⌛ کاتیان تەواو بوو · پارەکە نەگەڕاوەتەوە: ' + usd(ex.reduce(function (n, s) { return n + Number(s.deposit || 0); }, 0)), ex, function (s) { return row(s, split(s) + '<div class="r"><button data-rv-do="ext">کردنەوە بۆ 24 کاتژمێر</button></div>'); });
  }
  async function act(sb, b, done) {
    var o = b.closest('[data-rv]'), id = o.dataset.rv, k = b.dataset.rvDo, e = o.querySelector('.e'), r, sure = { no: 'دڵنیایت؟ ڕەتی بکەرەوە', sale: 'دڵنیایت؟ بیکە فرۆشتن', cancel: 'دڵنیایت؟ یەکەکە ئازاد دەبێت' }[k];
    if (sure && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = sure; return; }
    b.disabled = true; e.textContent = '';
    try {
      if (k === 'ok') r = await sb.rpc('confirm_reservation', { p_id: id, p_code: o.querySelector('[data-c]').value.trim(), p_paid: Number(o.querySelector('[data-a]').value.replace(/[^0-9.]/g, '')) || 0 });
      else if (k === 'ext') r = await sb.rpc('extend_reservation', { p_id: id, p_hours: 24 });
      else if (k === 'cancel') r = await sb.rpc('cancel_sale', { p_id: id, p_reason: 'reservation' });
      else r = await sb.from('sales').update(k === 'sale' ? { deal: 'sale', decided_at: new Date().toISOString() } : { status: 'rejected', decided_at: new Date().toISOString() }).eq('id', id);
      if (r.error) throw r.error; await done();
    } catch (x) { b.disabled = false; e.textContent = err(x) || 'نەکرا. ئینتەرنێت ببینە و دووبارە هەوڵ بدەرەوە.'; }
  }
  window.RReserve = { rule: rule, terms: terms, ask: ask, sure: sure, status: status, err: err, desk: desk, act: act, T: T, clear: function () { cache = {}; } };
})();
