/* Activation: the member's card (active until when, pay a small fee for 3, 6 or 12 months) and the owner's desk (confirm the money,
   set the fees). Any empty <div data-ra="me"> or <div data-ra="desk"> is filled in. The rules are enforced by supabase/activation.sql. */
(function () {
  'use strict';
  var L = { en: 0, ku: 1, ar: 2, tr: 3 ,de:4}, lang = function () { try { var l = L[localStorage.getItem('reg_lang')]; return l == null ? 1 : l; } catch (e) { return 1; } };
  var W = {
    title: ['Activation', 'ئەکتیڤبوون', 'التفعيل', 'Aktivasyon', 'Aktivierung'],
    on: ['Active until {d}', 'ئەکتیڤی تا {d}', 'نشط حتى {d}', '{d} tarihine kadar aktif', 'Aktiv bis {d}'], off: ['Not active', 'ئەکتیڤ نیت', 'غير نشط', 'Aktif değil', 'Nicht aktiv'],
    left: ['{d} days left', '{d} ڕۆژ ماوە', 'بقي {d} يوم', '{d} gün kaldı', 'Noch {d} Tage'],
    trial: ['Free first month', 'مانگی یەکەمی خۆڕایی', 'الشهر الأول مجاني', 'Ücretsiz ilk ay', 'Erster Monat kostenlos'], deal: ['By a confirmed sale or purchase', 'بە فرۆشتن یان کڕینێکی پەسەندکراو', 'ببيع أو شراء مؤكد', 'Onaylı satış veya alımla', 'Durch einen bestätigten Verkauf oder Kauf'], paid: ['By payment', 'بە پارەدان', 'بالدفع', 'Ödemeyle', 'Durch Zahlung'],
    offt: ['Money from your team is not paid to you while you are not active. Your points and rank wait for you. Your own cashback and your own sales are always paid.', 'تا ئەکتیڤ نەبیت، پارەی تیمت بۆ نایەت. خاڵ و پلەکەت چاوەڕێت دەکەن. کاشباکی خۆت و بەشی فرۆشتنی خۆت هەمیشە دەدرێن.', 'لا تُدفع لك أموال الفريق ما دمت غير نشط. نقاطك ورتبتك محفوظة. أما استردادك وحصة بيعك فتُدفع دائماً.', 'Aktif değilken ekip kazancı ödenmez. Puanların ve rütben korunur. Kendi iaden ve kendi satış payın her zaman ödenir.', 'Solange du nicht aktiv bist, wird dir kein Geld aus deinem Team ausgezahlt. Deine Punkte und dein Rang bleiben erhalten. Dein eigenes Cashback und deine eigenen Verkäufe werden immer ausgezahlt.'],
    how: ['Two ways to stay active', 'دوو ڕێگا بۆ مانەوە بە ئەکتیڤی', 'طريقتان للبقاء نشطاً', 'Aktif kalmanın iki yolu', 'Zwei Wege, aktiv zu bleiben'],
    w1: ['Free: a confirmed sale or purchase of yours, or a purchase by someone you brought, gives {d} days.', 'بێ پارە: فرۆشتن یان کڕینێکی پەسەندکراوی خۆت، یان کڕینی کەسێک کە تۆ هێناوتە، {d} ڕۆژت بۆ دادەنێت.', 'مجاناً: بيع أو شراء مؤكد لك، أو شراء من شخص أحضرته، يمنحك {d} يوماً.', 'Ücretsiz: onaylı satışın veya alımın ya da getirdiğin birinin alımı {d} gün verir.', 'Kostenlos: Ein bestätigter Verkauf oder Kauf von dir oder ein Kauf durch jemanden, den du gebracht hast, gibt {d} Tage.'],
    w2: ['With a small payment. It pays nobody else: your sponsor gets no money and no points from it.', 'بە پارەیەکی کەم. ئەم پارەیە بۆ کەسی تر ناچێت: سپۆنسەرەکەت نە پارە و نە خاڵی لێ وەرناگرێت.', 'بمبلغ بسيط. لا يذهب لأحد: لا يحصل راعيك منه على مال ولا نقاط.', 'Küçük bir ödemeyle. Kimseye pay vermez: sponsorun bundan para veya puan almaz.', 'Mit einer kleinen Zahlung. Daran verdient sonst niemand: Dein Sponsor bekommt davon weder Geld noch Punkte.'],
    m: ['{d} months', '{d} مانگ', '{d} أشهر', '{d} ay', '{d} Monate'], y: ['1 year', '1 ساڵ', 'سنة', '1 yıl', '1 Jahr'],
    pay: ['How did you pay?', 'چۆن پارەت دا؟', 'كيف دفعت؟', 'Nasıl ödedin?', 'Wie hast du bezahlt?'], bank: ['Bank', 'بانک', 'مصرف', 'Banka', 'Bank'], wallet: ['E-wallet', 'جزدانی ئەلیکترۆنی', 'محفظة إلكترونية', 'E-cüzdan', 'E-Wallet'], card: ['Card', 'کارت', 'بطاقة', 'Kart', 'Karte'], cash: ['Cash', 'کاش', 'نقداً', 'Nakit', 'Bar'],
    ref: ['Transfer or receipt number', 'ژمارەی گواستنەوە یان وەسڵ', 'رقم التحويل أو الإيصال', 'Transfer veya makbuz no', 'Überweisungs- oder Belegnummer'],
    send: ['Send for confirmation', 'بینێرە بۆ پشتڕاستکردنەوە', 'أرسل للتأكيد', 'Onaya gönder', 'Zur Bestätigung senden'], choose: ['Choose a period', 'ماوەیەک هەڵبژێرە', 'اختر المدة', 'Süre seç', 'Zeitraum wählen'],
    wait: ['Your payment of {d} is waiting for confirmation.', 'پارەدانەکەت ({d}) چاوەڕێی پشتڕاستکردنەوەیە.', 'دفعتك ({d}) بانتظار التأكيد.', '{d} ödemen onay bekliyor.', 'Deine Zahlung von {d} wartet auf Bestätigung.'],
    rej: ['Your last payment was not confirmed.', 'پارەدانی پێشووت پشتڕاست نەکرایەوە.', 'لم تُؤكد دفعتك السابقة.', 'Son ödemen onaylanmadı.', 'Deine letzte Zahlung wurde nicht bestätigt.'], load: ['Loading…', 'چاوەڕێبە…', 'جارٍ التحميل…', 'Yükleniyor…', 'Wird geladen …'],
    e_ref: ['Write the transfer or receipt number.', 'ژمارەی گواستنەوە یان وەسڵ بنووسە.', 'اكتب رقم التحويل أو الإيصال.', 'Transfer veya makbuz numarasını yaz.', 'Gib die Überweisungs- oder Belegnummer ein.'],
    e: ['It did not work. Check the internet and try again.', 'نەکرا. ئینتەرنێت بپشکنە و دووبارە هەوڵ بدەوە.', 'لم ينجح. تحقق من الإنترنت وحاول مجدداً.', 'Olmadı. İnterneti kontrol edip tekrar dene.', 'Das hat nicht geklappt. Prüfe die Internetverbindung und versuch es noch einmal.'],
    fix: ['To withdraw, your identity must be confirmed first. One person, one account.', 'بۆ ڕاکێشانی پارە، سەرەتا دەبێت ناسنامەکەت پشتڕاست بکرێتەوە. هەر کەسێک، یەک هەژمار.', 'للسحب يجب تأكيد هويتك أولاً. شخص واحد، حساب واحد.', 'Çekim için önce kimliğin onaylanmalı. Bir kişi, bir hesap.', 'Vor einer Auszahlung muss deine Identität bestätigt sein. Eine Person, ein Konto.'], fixw: ['Your identity is being checked.', 'ناسنامەکەت لە پشکنیندایە.', 'هويتك قيد المراجعة.', 'Kimliğin inceleniyor.', 'Deine Identität wird geprüft.'], fixb: ['Send my identity', 'ناسنامەکەم بنێرە', 'أرسل هويتي', 'Kimliğimi gönder', 'Meine Identität senden'],
    i_req: ['Fill in the buyer\'s identity first: the name and number on the ID card or passport.', 'سەرەتا ناسنامەی کڕیار پڕ بکەرەوە: ناو و ژمارەی کارتی نیشتمانی یان پاسپۆرت.', 'املأ هوية المشتري أولاً: الاسم ورقم البطاقة أو الجواز.', 'Önce alıcının kimliğini doldurun: ad ve kimlik/pasaport numarası.', 'Trag zuerst die Angaben des Käufers ein: Name und Nummer aus Ausweis oder Reisepass.'],
    i_oth: ['This identity belongs to another account. One person, one account.', 'ئەم ناسنامەیە هی هەژمارێکی ترە. هەر کەسێک، یەک هەژمار.', 'هذه الهوية تعود لحساب آخر. شخص واحد، حساب واحد.', 'Bu kimlik başka bir hesaba ait. Bir kişi, bir hesap.', 'Diese Identität gehört zu einem anderen Konto. Eine Person, ein Konto.'],
    i_mis: ['This identity is not the one of the buyer\'s account.', 'ئەم ناسنامەیە لەگەڵ هەژماری کڕیارەکە یەک ناگرێتەوە.', 'هذه الهوية لا تطابق حساب المشتري.', 'Bu kimlik alıcının hesabıyla uyuşmuyor.', 'Diese Identität gehört nicht zum Konto des Käufers.'],
    i_nam: ['The name on the contract is not the name of the buyer\'s account. If it is the same person, correct the account name as on the ID.', 'ناوی گرێبەستەکە لەگەڵ ناوی هەژماری کڕیار یەک ناگرێتەوە. ئەگەر هەمان کەسە، ناوی هەژمارەکە وەک ناسنامەکە ڕاست بکەرەوە.', 'اسم العقد لا يطابق اسم حساب المشتري. إن كان الشخص نفسه فصحح اسم الحساب كما في الهوية.', 'Sözleşmedeki ad alıcı hesabıyla uyuşmuyor. Aynı kişiyse hesap adını kimlikteki gibi düzeltin.', 'Der Name im Vertrag ist nicht der Name im Konto des Käufers. Wenn es dieselbe Person ist, passe den Kontonamen an den Ausweis an.'],
    i_spo: ['The sponsor can\'t be changed after a confirmed reservation or purchase.', 'دوای حجز یان کڕینی پەسەندکراو، سپۆنسەر ناگۆڕدرێت.', 'لا يمكن تغيير الراعي بعد حجز أو شراء مؤكد.', 'Onaylı rezervasyon veya alımdan sonra sponsor değişmez.', 'Nach einer bestätigten Reservierung oder einem Kauf kann der Sponsor nicht mehr geändert werden.'],
    o_t: ['Activation payments', 'پارەی ئەکتیڤبوون', 'مدفوعات التفعيل', 'Aktivasyon ödemeleri', 'Aktivierungszahlungen'], o_none: ['No payment is waiting.', 'هیچ پارەدانێک چاوەڕێ نییە.', 'لا توجد دفعة منتظرة.', 'Bekleyen ödeme yok.', 'Keine Zahlung wartet.'], o_sum: ['Received so far', 'کۆی وەرگیراو', 'المستلم حتى الآن', 'Şimdiye dek alınan', 'Bisher erhalten'],
    o_ok: ['Money received', 'پارەکەم وەرگرت', 'استلمت المبلغ', 'Para alındı', 'Geld erhalten'], o_no: ['Reject', 'ڕەتکردنەوە', 'رفض', 'Reddet', 'Ablehnen'], o_rec: ['Receipt code', 'کۆدی وەسڵ', 'رقم الإيصال', 'Makbuz kodu', 'Belegcode'],
    o_rec_e: ['Write the receipt code (at least 3 characters).', 'کۆدی وەسڵ بنووسە (لانیکەم 3 پیت).', 'اكتب رقم الإيصال (3 أحرف على الأقل).', 'Makbuz kodunu yazın (en az 3 karakter).', 'Gib den Belegcode ein (mindestens 3 Zeichen).'], o_used: ['This receipt code was used before.', 'ئەم کۆدە پێشتر بەکارهاتووە.', 'استُخدم هذا الرقم من قبل.', 'Bu kod daha önce kullanıldı.', 'Dieser Belegcode wurde schon benutzt.'],
    o_set: ['Fees and days', 'نرخ و ڕۆژەکان', 'الأسعار والأيام', 'Ücretler ve günler', 'Gebühren und Tage'], o_trial: ['Free days after joining', 'ڕۆژی خۆڕایی دوای بەشداربوون', 'أيام مجانية بعد الانضمام', 'Katılınca ücretsiz gün', 'Kostenlose Tage nach dem Beitritt'], o_days: ['Days for a sale or purchase', 'ڕۆژ بۆ هەر فرۆشتن یان کڕین', 'أيام لكل بيع أو شراء', 'Satış/alım başına gün', 'Tage für einen Verkauf oder Kauf'], save: ['Save', 'پاشەکەوت', 'حفظ', 'Kaydet', 'Speichern'], saved: ['Saved', 'پاشەکەوت کرا', 'تم الحفظ', 'Kaydedildi', 'Gespeichert'], bad: ['Check the numbers.', 'ژمارەکان بپشکنە.', 'تحقق من الأرقام.', 'Sayıları kontrol edin.', 'Prüfe die Zahlen.']
  };
  function T(k, v) { return W[k][lang()].replace('{d}', v == null ? '' : v); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function usd(n) { return '$' + (Number(n) || 0).toLocaleString('en-US'); }
  function bd(s) { return '<bdi dir="ltr">' + esc(s) + '</bdi>'; }
  function per(m) { return +m === 12 ? T('y') : T('m', m); }
  var sb = null, uid = null, info = function () { return ''; }, D = { me: null, desk: null }, busy = {}, at = {}, S = { m: 6, k: 'bank', ref: '', open: false, msg: '' };
  var css = document.createElement('style');
  css.textContent = '.ra{background:#fff;border:1px solid #DFE7EF;border-radius:12px;padding:16px;display:grid;gap:12px;font-size:14px;line-height:1.7;color:#172B3A;text-align:start}.ra>*{min-width:0}.ra .h{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.ra .h b{font-size:16px}.ra .tag{font-size:13px;font-weight:600;padding:3px 12px;border-radius:20px;background:#E7F5EC;color:#17683F}.ra .tag.no{background:#FBEDEB;color:#A32A1E}.ra .tag.soon{background:#FDF4E1;color:#8A5A00}' +
    '.ra p,.ra ol{margin:0}.ra ol{padding-inline-start:20px;display:grid;gap:6px}.ra .s{font-size:13px;color:#52606F}.ra .g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.ra .g4{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ra button{min-height:46px;border-radius:10px;border:1px solid #C9D6E2;background:#fff;color:#173F63;font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif;cursor:pointer;padding:6px 10px}.ra button[aria-pressed=true]{border:2px solid #173F63;background:#EAF1F7}.ra button.p{background:#173F63;color:#fff;border-color:#173F63}.ra button.x{color:#B42318}.ra button:disabled{opacity:.6}.ra .g3 b{display:block;font-size:18px}' +
    '.ra label{display:grid;gap:4px;font-size:13px;font-weight:600}.ra input{width:100%;box-sizing:border-box;min-height:46px;border:1px solid #C9D6E2;border-radius:10px;padding:0 12px;font:400 16px Inter,"Noto Sans Arabic",system-ui,sans-serif;background:#fff;color:#172B3A}.ra .e{color:#B42318;font-size:13px;min-height:0}.ra .e.ok{color:#17683F}.ra .rw{display:grid;gap:8px;padding-top:12px;border-top:1px solid #EAF1F7}.ra .rr{display:flex;gap:8px}.ra .rr .p{flex:2}.ra .rr .x{flex:1}.ra summary{cursor:pointer;font-weight:600;color:#173F63;min-height:32px}.ra details>div{display:grid;gap:10px;padding-top:8px}';
  document.head.appendChild(css);

  function meHtml() {
    var d = D.me; if (!d) return '<div class="ra s">' + T('load') + '</div>'; if (d.owner) return '';
    var n = Math.max(0, Math.ceil((new Date(d.until) - Date.now()) / 864e5)), date = String(d.until || '').slice(0, 10), wait = d.last && d.last.status === 'pending';
    var h = '<section class="ra" data-notr><div class="h"><b>⚡ ' + T('title') + '</b><span class="tag' + (d.active ? n <= 7 ? ' soon' : '' : ' no') + '">' + (d.active ? T('on', bd(date)) : T('off')) + '</span></div>';
    h += d.active ? '<p class="s">' + esc(T(W[d.why] ? d.why : 'trial')) + ' · ' + T('left', bd(n)) + '</p>' : '<p>' + T('offt') + '</p>';
    if (wait) return h + '<p>⏳ ' + T('wait', bd(usd(d.last.amount)) + ' · ' + per(d.last.months)) + '</p></section>';
    if (d.last && d.last.status === 'rejected') h += '<p class="e">' + T('rej') + (d.last.note ? ' ' + esc(d.last.note) : '') + '</p>';
    h += '<details' + (S.open || !d.active || n <= 7 ? ' open' : '') + '><summary>' + T('how') + '</summary><div><ol><li>' + T('w1', bd(d.days)) + '</li><li>' + T('w2') + '</li></ol>';
    h += '<b>' + T('choose') + '</b><div class="g3">' + [3, 6, 12].map(function (m) { return '<button type="button" data-ram="' + m + '" aria-pressed="' + (S.m === m) + '">' + per(m) + '<b dir="ltr">' + usd((d.prices || {})[m]) + '</b></button>'; }).join('') + '</div>';
    h += '<b>' + T('pay') + '</b><div class="g4">' + ['bank', 'wallet', 'card', 'cash'].map(function (k) { return '<button type="button" data-rak="' + k + '" aria-pressed="' + (S.k === k) + '">' + T(k) + '</button>'; }).join('') + '</div>' + (info(S.k) || '');
    h += (S.k === 'cash' ? '' : '<label>' + T('ref') + '<input data-raf dir="ltr" value="' + esc(S.ref) + '"></label>') + '<p class="e" role="alert">' + esc(S.msg) + '</p><button type="button" class="p" data-ras>' + T('send') + '</button></div></details>';
    return h + '</section>';
  }
  function deskHtml() {
    var d = D.desk; if (!d) return '<div class="ra s">' + T('load') + '</div>'; var P = d.prices || {}, f = function (k, l, v) { return '<label>' + l + '<input data-rav="' + k + '" inputmode="decimal" dir="ltr" value="' + esc(v) + '"></label>'; };
    var h = '<section class="ra" data-notr><div class="h"><b>⚡ ' + T('o_t') + (d.pending.length ? ' (' + d.pending.length + ')' : '') + '</b><span class="s">' + T('o_sum') + ': <b dir="ltr">' + usd(d.total) + '</b></span></div>';
    h += d.pending.length ? d.pending.map(function (a) { return '<div class="rw" data-rid="' + esc(a.id) + '"><span><b>' + esc(a.name) + '</b> ' + bd(a.code) + '<br><span class="s">' + per(a.months) + ' · ' + bd(usd(a.amount)) + ' · ' + (W[a.method] ? T(a.method) : '') + '</span></span><label>' + T('o_rec') + '<input data-rar dir="ltr" value="' + esc(a.ref) + '"></label><p class="e" role="alert"></p><div class="rr"><button type="button" class="p" data-rad="1">✓ ' + T('o_ok') + '</button><button type="button" class="x" data-rad="0">' + T('o_no') + '</button></div></div>'; }).join('') : '<p class="s">' + T('o_none') + '</p>';
    h += '<details><summary>' + T('o_set') + '</summary><div data-raset><div class="g3">' + f('p3', per(3) + ' $', P[3]) + f('p6', per(6) + ' $', P[6]) + f('p12', per(12) + ' $', P[12]) + '</div><div class="g4">' + f('trial', T('o_trial'), d.trial) + f('days', T('o_days'), d.days) + '</div><p class="e" role="status"></p><button type="button" class="p" data-rasave>' + T('save') + '</button></div></details>';
    return h + '</section>';
  }
  function paint(k) { var h = k === 'me' ? meHtml() : deskHtml(); [].forEach.call(document.querySelectorAll('[data-ra="' + k + '"]'), function (e) { e.innerHTML = h; e.setAttribute('data-l', lang()); }); }
  async function load(k, force) {
    if (!sb || busy[k] || (!force && Date.now() - (at[k] || 0) < 3e4)) return; busy[k] = 1; at[k] = Date.now();
    try { var r = await sb.rpc(k === 'me' ? 'my_activation' : 'activation_desk'); if (!r.error && r.data) { if (k === 'desk') r.data.pending = r.data.pending || []; D[k] = r.data; if (force || !document.querySelector('[data-ra="' + k + '"] :focus')) paint(k); } } catch (e) { }
    busy[k] = 0;
  }
  function scan() { ['me', 'desk'].forEach(function (k) { var e = document.querySelectorAll('[data-ra="' + k + '"]:empty'); if (!e.length) return; if (D[k] && k === 'me' && D[k].owner) return; [].forEach.call(e, function (x) { x.innerHTML = k === 'me' ? meHtml() : deskHtml(); }); load(k); }); }
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });

  function err(e) {
    var x = String((e && e.message) || e || ''), M = { identity_required: 'i_req', identity_other: 'i_oth', kyc_doc_one: 'i_oth', identity_mismatch: 'i_mis', identity_name: 'i_nam', sponsor_locked: 'i_spo', kyc_needed: 'fix' };
    for (var k in M) if (x.indexOf(k) >= 0) return T(M[k]); return '';
  }
  document.addEventListener('input', function (e) { if (e.target.matches && e.target.matches('[data-raf]')) S.ref = e.target.value; });
  document.addEventListener('click', async function (e) {
    var b = e.target.closest && e.target.closest('.ra button'); if (!b || !sb || !/^data-ra/m.test(b.getAttributeNames().join('\n'))) return; e.stopPropagation();
    if (b.dataset.ram) { S.m = +b.dataset.ram; S.open = true; S.msg = ''; return paint('me'); }
    if (b.dataset.rak) { S.k = b.dataset.rak; S.open = true; S.msg = ''; return paint('me'); }
    if (b.hasAttribute('data-ras')) {
      S.open = true; if (S.k !== 'cash' && S.ref.trim().length < 3) { S.msg = T('e_ref'); return paint('me'); }
      b.disabled = true; var r = await Promise.resolve(sb.rpc('ask_activation', { p_months: S.m, p_method: S.k, p_ref: S.k === 'cash' ? '' : S.ref })).catch(function (x) { return { error: x }; });
      S.msg = r.error && !/act_pending/.test(r.error.message) ? T('e') : ''; if (!S.msg) { S.ref = ''; S.open = false; } paint('me'); return load('me', true);
    }
    var box = b.closest('[data-rid]'), m;
    if (box) {
      var ok = b.dataset.rad === '1', c = box.querySelector('[data-rar]').value.trim(); m = box.querySelector('.e');
      if (ok && c.length < 3) { m.textContent = T('o_rec_e'); return; }
      b.disabled = true; var q = await Promise.resolve(sb.rpc('decide_activation', { p_id: box.dataset.rid, p_ok: ok, p_ref: c, p_note: '' })).catch(function (x) { return { error: x }; });
      if (q.error) { b.disabled = false; m.textContent = /code_used/.test(q.error.message) ? T('o_used') : T('e'); return; } return load('desk', true);
    }
    if (b.hasAttribute('data-rasave')) {
      var st = b.closest('[data-raset]'), v = function (k) { var x = st.querySelector('[data-rav=' + k + ']').value.trim(); return x === '' ? NaN : Number(x); }; m = st.querySelector('.e'); m.className = 'e';
      var a = { p_trial: v('trial'), p_days: v('days'), p3: v('p3'), p6: v('p6'), p12: v('p12') };
      if (Object.keys(a).some(function (k) { return !(a[k] >= 0) || a[k] > 1000; }) || a.p_trial % 1 || a.p_days % 1 || a.p_trial > 365 || a.p_days < 1 || a.p_days > 730) { m.textContent = T('bad'); return; }
      b.disabled = true; var z = await Promise.resolve(sb.rpc('set_activation_rules', a)).catch(function (x) { return { error: x }; }); b.disabled = false; m.textContent = z.error ? T('e') : T('saved'); if (!z.error) { m.className = 'e ok'; D.desk.prices = { 3: a.p3, 6: a.p6, 12: a.p12 }; D.desk.trial = a.p_trial; D.desk.days = a.p_days; }
    }
  }, true);
  window.RActive = { init: function (c, f, id, own) { var nw = id !== uid; sb = c; info = f; uid = id; if (nw) { at = {}; D = { me: null, desk: null }; } scan(); load('me', nw); if (own) load('desk', nw); }, err: err, T: T, kyc: function () { return D.me && !D.me.owner ? D.me.kyc : 'approved'; } };
})();
