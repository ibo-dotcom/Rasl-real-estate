// Sign in with Face ID / fingerprint (passkey). The phone keeps the secret key; the edge function "passkey" checks its signature.
(function () {
  var IX = { en: 0, ku: 1, ar: 2, tr: 3, de: 4 }, W = {
    btn: ['Sign in with Face ID / fingerprint', 'چوونەژوورەوە بە Face ID / پەنجەمۆر', 'الدخول بالوجه / البصمة', 'Face ID / parmak iziyle gir', 'Mit Face ID / Fingerabdruck anmelden'],
    wait: ['One moment…', 'چاوەڕێ بکە…', 'لحظة…', 'Bir saniye…', 'Einen Moment…'],
    t: ['Enter with your face', 'بە ڕووخسارت بچۆ ژوورەوە', 'ادخل بوجهك', 'Yüzünle gir', 'Mit dem Gesicht anmelden'],
    d: ['Turn it on once on this phone. After that you sign in with Face ID or fingerprint, without e-mail and password.', 'یەک جار لەسەر ئەم مۆبایلە چالاکی بکە. دوای ئەوە بەبێ ئیمەیڵ و وشەی نهێنی، تەنها بە ڕووخسار یان پەنجەمۆر دەچیتە ژوورەوە.', 'فعّله مرة واحدة على هذا الهاتف. بعدها تدخل بالوجه أو البصمة بدون بريد وكلمة مرور.', 'Bu telefonda bir kez aç. Sonra e-posta ve şifre olmadan yüzünle veya parmak izinle girersin.', 'Schalte es auf diesem Handy einmal ein. Danach meldest du dich mit Gesicht oder Fingerabdruck an, ohne E-Mail und Passwort.'],
    on: ['Turn on', 'چالاککردن', 'تفعيل', 'Aç', 'Einschalten'],
    is: ['On for this phone', 'لەسەر ئەم مۆبایلە چالاکە', 'مفعّل على هذا الهاتف', 'Bu telefonda açık', 'Auf diesem Handy an'],
    off: ['Turn off on all my phones', 'ناچالاککردن لە هەموو مۆبایلەکانم', 'إيقاف على كل هواتفي', 'Tüm telefonlarımda kapat', 'Auf allen meinen Handys ausschalten'],
    none: ['Face ID did not finish, or it is not turned on yet. The first time, sign in with your password, then turn it on.', 'Face ID تەواو نەبوو، یان هێشتا چالاک نەکراوە. یەکەم جار بە وشەی نهێنی بچۆ ژوورەوە، پاشان چالاکی بکە.', 'لم يكتمل الدخول بالوجه أو أنه غير مفعّل بعد. ادخل أول مرة بكلمة المرور ثم فعّله.', 'Face ID tamamlanmadı veya henüz açılmadı. İlk kez şifrenle gir, sonra aç.', 'Face ID wurde nicht beendet oder ist noch nicht eingeschaltet. Melde dich beim ersten Mal mit dem Passwort an und schalte es dann ein.'],
    first: ['Face ID is not turned on on this phone yet. Sign in once with your password, then press “Turn on”. After that your face is enough. If you turned it on before, press the button again.', 'Face ID هێشتا لەسەر ئەم مۆبایلە چالاک نەکراوە. یەک جار بە وشەی نهێنی بچۆ ژوورەوە، پاشان «چالاککردن» دابگرە. دوای ئەوە تەنها ڕووخسارت بەسە. ئەگەر پێشتر چالاکت کردووە، دووبارە دوگمەکە دابگرە.', 'لم يُفعّل Face ID على هذا الهاتف بعد. ادخل مرة واحدة بكلمة المرور ثم اضغط «تفعيل». بعدها يكفي وجهك. إن كنت فعّلته من قبل، اضغط الزر مرة أخرى.', 'Face ID bu telefonda henüz açık değil. Bir kez şifrenle gir, sonra “Aç”a bas. Ondan sonra yüzün yeter. Daha önce açtıysan düğmeye tekrar bas.', 'Face ID ist auf diesem Handy noch nicht eingeschaltet. Melde dich einmal mit dem Passwort an und tippe dann auf „Einschalten“. Danach reicht dein Gesicht. Wenn du es schon eingeschaltet hast, tippe noch einmal auf den Knopf.'],
    cant: ['Face ID cannot be used here. Open this page in Safari or Chrome.', 'لێرە Face ID کار ناکات. ئەم پەڕەیە لە Safari یان Chrome بکەرەوە.', 'لا يعمل هنا. افتح هذه الصفحة في Safari أو Chrome.', 'Burada kullanılamaz. Bu sayfayı Safari veya Chrome’da aç.', 'Face ID geht hier nicht. Öffne diese Seite in Safari oder Chrome.'],
    fail: ['It did not work. Try again.', 'سەرکەوتوو نەبوو. دووبارە هەوڵ بدەرەوە.', 'لم ينجح الأمر. حاول مرة أخرى.', 'Olmadı. Tekrar dene.', 'Es hat nicht geklappt. Versuche es noch einmal.'],
    busy: ['Too many tries. Wait 10 minutes.', 'زۆر هەوڵ درا. ١٠ خولەک چاوەڕێ بکە.', 'محاولات كثيرة. انتظر 10 دقائق.', 'Çok fazla deneme. 10 dakika bekle.', 'Zu viele Versuche. Warte 10 Minuten.']
  };
  var get = function (k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, put = function (k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { } };
  function t(k, l) { return W[k][IX[l] == null ? 0 : IX[l]]; }
  function enc(b) { return btoa(String.fromCharCode.apply(null, new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function can() { return !!(window.PublicKeyCredential && navigator.credentials); }
  var call = function (SB, b) { return window.RJoin.call(SB, 'passkey', b); }, bad = function (r) { return r.error === 'busy' ? 'busy' : r.error === 'unknown' ? 'none' : 'fail'; };
  var on = function () { return !!(get('rasl_pk') || get('rasl_pk_on')); }, told = false;
  // gives '' when signed in, or the key of the message to show
  async function login(SB) {
    if (!can()) return 'cant';
    // no key known on this phone: explain first, because the phone would only show a QR code for another device
    if (!on() && !told) { told = true; return 'first'; }
    var o = await call(SB, { action: 'auth_options' }); if (!o.ok) return bad(o);
    var p = o.options, mine = get('rasl_pk'), c; p.challenge = dec(p.challenge);
    if (mine) p.allowCredentials = [{ type: 'public-key', id: dec(mine), transports: ['internal'] }]; else delete p.allowCredentials;
    p.hints = ['client-device'];
    try { c = await navigator.credentials.get({ publicKey: p }); } catch (e) { c = null; }
    // the key may be gone from this phone: forget it, so turning on is offered again after the password
    if (!c) { put('rasl_pk', ''); put('rasl_pk_on', ''); told = true; return 'none'; }
    var a = c.response, r = await call(SB, { action: 'auth_verify', id: o.id, response: { id: c.id, rawId: enc(c.rawId), type: c.type, clientExtensionResults: {}, response: { clientDataJSON: enc(a.clientDataJSON), authenticatorData: enc(a.authenticatorData), signature: enc(a.signature), userHandle: a.userHandle ? enc(a.userHandle) : undefined } } });
    if (!r.ok) { if (r.error === 'unknown') { put('rasl_pk', ''); put('rasl_pk_on', ''); } return bad(r); }
    var s = await SB.auth.setSession(r.session); if (s.error) return 'fail';
    put('rasl_pk', c.id); return '';
  }
  async function turnOn(SB) {
    if (!can()) return 'cant';
    var o = await call(SB, { action: 'reg_options' }); if (!o.ok) return bad(o);
    var p = o.options, c; p.challenge = dec(p.challenge); p.user.id = dec(p.user.id);
    p.excludeCredentials = (p.excludeCredentials || []).map(function (x) { return { type: 'public-key', id: dec(x.id), transports: x.transports }; });
    // only this phone's own Face ID / fingerprint, never a QR code for another device
    p.authenticatorSelection = Object.assign({}, p.authenticatorSelection, { authenticatorAttachment: 'platform' }); p.hints = ['client-device'];
    try { c = await navigator.credentials.create({ publicKey: p }); } catch (e) { if (e && e.name === 'InvalidStateError') { put('rasl_pk_on', '1'); return ''; } return 'fail'; }
    var a = c.response, r = await call(SB, { action: 'reg_verify', id: o.id, response: { id: c.id, rawId: enc(c.rawId), type: c.type, clientExtensionResults: {}, response: { clientDataJSON: enc(a.clientDataJSON), attestationObject: enc(a.attestationObject), transports: a.getTransports ? a.getTransports() : undefined } } });
    if (!r.ok) return bad(r);
    put('rasl_pk', c.id); put('rasl_pk_on', '1');
    // the app lock on this phone uses the same key from now on (the phone may have replaced its old one)
    if (get('rasl_bio')) put('rasl_bio', c.id);
    return '';
  }
  async function turnOff(SB) { var r = await call(SB, { action: 'off' }); if (!r.ok) return 'fail'; put('rasl_pk', ''); put('rasl_pk_on', ''); return ''; }
  window.RPass = { t: t, can: can, login: login, turnOn: turnOn, turnOff: turnOff, isOn: on, id: function () { return get('rasl_pk'); } };
})();
