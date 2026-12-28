/* Joining at once: the account is open the moment the form is sent (edge function `join`), with no confirmation e-mail.
   In its place the member gets a recovery code, shown once, to set a new password when the old one is forgotten. */
(function () {
  'use strict';
  var IX = { en: 0, ku: 1, ar: 2, tr: 3 ,de:4};
  function lang() { try { var l = localStorage.getItem('reg_lang'); return IX[l] == null ? 'ku' : l; } catch (e) { return 'ku'; } }
  var W = {
    hi: ['Welcome! You are a member now.', 'بەخێربێیت! ئێستا ئەندامیت.', 'أهلاً بك! أصبحت عضواً الآن.', 'Hoş geldin! Artık üyesin.', 'Willkommen! Du bist jetzt Mitglied.'],
    mine: ['Your member code', 'کۆدی ئەندامیی تۆ', 'رمز عضويتك', 'Üye kodun', 'Dein Mitgliedscode'],
    rc: ['Your recovery code', 'کۆدی گەڕاندنەوەی تۆ', 'رمز الاستعادة الخاص بك', 'Kurtarma kodun', 'Dein Wiederherstellungscode'],
    why: ['Keep it in a safe place. If you forget your password, only this code opens your account. It is shown once. Give it to nobody.', 'لە شوێنێکی پارێزراو هەڵیبگرە. ئەگەر وشەی نهێنیت لەبیر چوو، بەم کۆدە دەگەڕێیتەوە. تەنها یەک جار پیشان دەدرێت. بە کەسی مەدە.', 'احفظه في مكان آمن. إذا نسيت كلمة المرور فستعود إلى حسابك بهذا الرمز. يظهر مرة واحدة فقط. لا تعطه لأحد.', 'Güvenli bir yerde sakla. Şifreni unutursan hesabına bu kodla dönersin. Yalnızca bir kez gösterilir. Kimseye verme.', 'Bewahre ihn sicher auf. Wenn du dein Passwort vergisst, öffnet nur dieser Code dein Konto. Er wird einmal angezeigt. Gib ihn niemandem.'],
    mail: ['You sign in with this email:', 'بەم ئیمەیڵە دەچیتە ژوورەوە:', 'تدخل بهذا البريد:', 'Bu e-posta ile giriş yaparsın:', 'Du meldest dich mit dieser E-Mail an:'],
    copy: ['Copy the code', 'کۆدەکە کۆپی بکە', 'انسخ الرمز', 'Kodu kopyala', 'Code kopieren'], copied: ['Copied', 'کۆپی کرا', 'تم النسخ', 'Kopyalandı', 'Kopiert'],
    go: ['I have saved it, continue', 'هەڵمگرت، بەردەوام بە', 'حفظته، تابع', 'Kaydettim, devam et', 'Gespeichert, weiter'],
    ft: ['New password', 'وشەی نهێنیی نوێ', 'كلمة مرور جديدة', 'Yeni şifre', 'Neues Passwort'],
    fd: ['Write the recovery code you got when you joined and choose a new password.', 'ئەو کۆدی گەڕاندنەوەیە بنووسە کە لە کاتی بەشداریکردن وەرتگرت، و وشەیەکی نهێنیی نوێ هەڵبژێرە.', 'اكتب رمز الاستعادة الذي حصلت عليه عند التسجيل واختر كلمة مرور جديدة.', 'Katılırken aldığın kurtarma kodunu yaz ve yeni bir şifre seç.', 'Gib den Wiederherstellungscode ein, den du beim Beitritt bekommen hast, und wähle ein neues Passwort.'],
    id: ['Email or phone number', 'ئیمەیڵ یان ژمارەی مۆبایل', 'البريد أو رقم الهاتف', 'E-posta veya telefon', 'E-Mail oder Telefonnummer'], pw: ['New password (8 or more)', 'وشەی نهێنیی نوێ (8 پیت یان زیاتر)', 'كلمة المرور الجديدة (8 أو أكثر)', 'Yeni şifre (8 veya daha fazla)', 'Neues Passwort (mindestens 8 Zeichen)'],
    save: ['Save the new password', 'وشەی نوێ پاشەکەوت بکە', 'احفظ كلمة المرور الجديدة', 'Yeni şifreyi kaydet', 'Neues Passwort speichern'], close: ['Close', 'داخستن', 'إغلاق', 'Kapat', 'Schließen'],
    nocode: ['I have no code: send a link to my email', 'کۆدم نییە: لینک بۆ ئیمەیڵەکەم بنێرە', 'ليس لدي رمز: أرسل رابطاً إلى بريدي', 'Kodum yok: e-postama bağlantı gönder', 'Ich habe keinen Code: Link an meine E-Mail senden'],
    ask: ['If that does not work either, ask the person who invited you or Rasl.', 'ئەگەر ئەوەش کاری نەکرد، داوا لەو کەسە بکە کە بانگی کردیت یان لە ڕاسڵ.', 'إن لم ينجح ذلك أيضاً فاسأل من دعاك أو راسل.', 'O da olmazsa seni davet edene veya Rasl\'a sor.', 'Wenn auch das nicht klappt, frag die Person, die dich eingeladen hat, oder Rasl.'],
    saved: ['Your password is new. Sign in with it now.', 'وشەی نهێنیت نوێ کرایەوە.', 'تم تجديد كلمة المرور.', 'Şifren yenilendi.', 'Dein Passwort ist neu. Melde dich jetzt damit an.'],
    wait: ['Please wait…', 'تکایە چاوەڕێ بکە…', 'يرجى الانتظار…', 'Lütfen bekle…', 'Bitte warten …'],
    get: ['Get a new recovery code', 'کۆدێکی نوێی گەڕاندنەوە وەربگرە', 'احصل على رمز استعادة جديد', 'Yeni kurtarma kodu al', 'Neuen Wiederherstellungscode holen'],
    g_or: ['or', 'یان', 'أو', 'veya', 'oder'],
    g_with: ['Joining with Google:', 'بە Google بەشدار دەبیت:', 'الانضمام عبر Google:', 'Google ile katılıyorsun:', 'Beitritt mit Google:'], g_no: ['Use an email and password instead', 'بە ئیمەیڵ و وشەی نهێنی بەشدار بە', 'استخدم البريد وكلمة المرور', 'E-posta ve şifre kullan', 'Lieber E-Mail und Passwort benutzen'],
    g_new: ['Google knows you. Now write your sponsor code and phone number.', 'Google ناسیتییەوە. ئێستا کۆدی سپۆنسەر و ژمارەی مۆبایلت بنووسە.', 'تعرّف عليك Google. الآن اكتب رمز الراعي ورقم هاتفك.', 'Google seni tanıdı. Şimdi sponsor kodunu ve telefon numaranı yaz.', 'Google kennt dich. Gib jetzt deinen Sponsorcode und deine Telefonnummer ein.'],
    g_lt: ['Connect Google to your account', 'Google ببەستەوە بە هەژمارەکەتەوە', 'اربط Google بحسابك', 'Google\'ı hesabına bağla', 'Google mit deinem Konto verbinden'], g_ld: ['This email already has an account. Write its password once; after that Google alone is enough.', 'ئەم ئیمەیڵە پێشتر هەژماری هەیە. تەنها یەک جار وشەی نهێنییەکەی بنووسە، دواتر Google بەسە.', 'لهذا البريد حساب. اكتب كلمة مروره مرة واحدة، وبعدها يكفي Google.', 'Bu e-postanın hesabı var. Şifresini bir kez yaz; sonra Google yeter.', 'Mit dieser E-Mail gibt es schon ein Konto. Gib einmal das Passwort ein, danach genügt Google allein.'],
    g_lp: ['Password', 'وشەی نهێنی', 'كلمة المرور', 'Şifre', 'Passwort'], g_lb: ['Connect and enter', 'ببەستەوە و بچۆ ژوورەوە', 'اربط وادخل', 'Bağla ve gir', 'Verbinden und öffnen'],
    e_google: ['Google did not confirm you. Press the Google button again.', 'Google پشتڕاستی نەکردەوە. دووبارە پەنجە لە دوگمەی Google بدە.', 'لم يؤكد Google هويتك. اضغط زر Google مرة أخرى.', 'Google onaylamadı. Google düğmesine tekrar bas.', 'Google hat dich nicht bestätigt. Tippe noch einmal auf den Google-Knopf.'], e_bad_pass: ['The password is not right.', 'وشەی نهێنییەکە ڕاست نییە.', 'كلمة المرور غير صحيحة.', 'Şifre doğru değil.', 'Das Passwort stimmt nicht.'],
    e_name: ['Write your full name.', 'ناوی تەواوت بنووسە.', 'اكتب اسمك الكامل.', 'Adını soyadını yaz.', 'Gib deinen vollständigen Namen ein.'], e_phone: ['Write your phone number.', 'ژمارەی مۆبایلت بنووسە.', 'اكتب رقم هاتفك.', 'Telefon numaranı yaz.', 'Gib deine Telefonnummer ein.'],
    e_email: ['This email is not written correctly.', 'ئیمەیڵەکە بە دروستی نەنووسراوە.', 'البريد غير مكتوب بشكل صحيح.', 'E-posta doğru yazılmamış.', 'Diese E-Mail ist nicht richtig geschrieben.'], e_password: ['The password needs 8 letters or more.', 'وشەی نهێنی دەبێت 8 پیت یان زیاتر بێت.', 'كلمة المرور 8 أحرف أو أكثر.', 'Şifre en az 8 karakter olmalı.', 'Das Passwort braucht mindestens 8 Zeichen.'],
    e_busy: ['Too many tries. Wait a little and try again.', 'هەوڵدان زۆر بوو. کەمێک چاوەڕێ بکە و دووبارە هەوڵ بدەوە.', 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.', 'Çok fazla deneme. Biraz bekleyip tekrar dene.', 'Zu viele Versuche. Warte etwas und versuch es noch einmal.'],
    e_bad_code: ['The email or the code is not right.', 'ئیمەیڵەکە یان کۆدەکە ڕاست نییە.', 'البريد أو الرمز غير صحيح.', 'E-posta veya kod doğru değil.', 'Die E-Mail oder der Code stimmt nicht.'],
    sn: ['You are in. Set a new password', 'چوویتە ژوورەوە. وشەیەکی نهێنیی نوێ دابنێ', 'لقد دخلت. عيّن كلمة مرور جديدة', 'Giriş yaptın. Yeni şifre belirle', 'Du bist angemeldet. Lege ein neues Passwort fest'],
    snd: ['Do it now, before you close this page: the link in the email works only once.', 'ئێستا دایبنێ، پێش داخستنی ئەم پەڕەیە: لینکی ناو ئیمەیڵەکە تەنها یەک جار کار دەکات.', 'افعل ذلك الآن قبل إغلاق الصفحة: رابط البريد يعمل مرة واحدة فقط.', 'Bu sayfayı kapatmadan şimdi yap: e-postadaki bağlantı yalnızca bir kez çalışır.', 'Mach das jetzt, bevor du die Seite schließt: Der Link in der E-Mail funktioniert nur einmal.'],
    see: ['Show the password', 'وشەی نهێنی پیشان بدە', 'أظهر كلمة المرور', 'Şifreyi göster', 'Passwort anzeigen'], c6: ['6-digit code from the Passwords or Authenticator app', 'کۆدی 6 ژمارەیی لە ئەپی Passwords یان Authenticator', 'رمز من 6 أرقام من تطبيق Passwords أو Authenticator', 'Passwords veya Authenticator uygulamasındaki 6 haneli kod', '6-stelliger Code aus Passwords oder Authenticator'],
    later: ['Not now, open the app', 'ئێستا نا، ئەپەکە بکەرەوە', 'ليس الآن، افتح التطبيق', 'Şimdi değil, uygulamayı aç', 'Nicht jetzt, App öffnen'],
    e_code6: ['Write the 6-digit code. If it was wrong, wait for the next one.', 'کۆدە 6 ژمارەییەکە بنووسە. ئەگەر هەڵە بوو، چاوەڕێی کۆدی دواتر بکە.', 'اكتب الرمز من 6 أرقام. إن كان خاطئاً فانتظر التالي.', '6 haneli kodu yaz. Yanlışsa sonrakini bekle.', 'Gib den 6-stelligen Code ein. War er falsch, warte auf den nächsten.'],
    e_same: ['This is your old password. Choose another one.', 'ئەمە وشە کۆنەکەتە. یەکێکی تر هەڵبژێرە.', 'هذه كلمة مرورك القديمة. اختر أخرى.', 'Bu eski şifren. Başka bir tane seç.', 'Das ist dein altes Passwort. Wähle ein anderes.'],
    old: ['This link was already used or is too old. A link works only once. Ask for a new one below and open the newest email.', 'ئەم لینکە پێشتر بەکارهاتووە یان کۆن بووە. هەر لینکێک تەنها یەک جار کار دەکات. لە خوارەوە لینکێکی نوێ داوا بکە و نوێترین ئیمەیڵ بکەرەوە.', 'هذا الرابط استُعمل من قبل أو انتهت مدته. كل رابط يعمل مرة واحدة. اطلب رابطاً جديداً أدناه وافتح أحدث رسالة.', 'Bu bağlantı kullanılmış veya eskimiş. Her bağlantı bir kez çalışır. Aşağıdan yenisini iste ve en yeni e-postayı aç.', 'Dieser Link wurde schon benutzt oder ist zu alt. Jeder Link funktioniert nur einmal. Fordere unten einen neuen an und öffne die neueste E-Mail.'],
    e_mail1: ['Only a few emails can be sent in an hour. Wait one hour, then press once.', 'لە کاتژمێرێکدا تەنها چەند ئیمەیڵێک دەنێردرێت. یەک کاتژمێر چاوەڕێ بکە، پاشان تەنها یەک جار دایبگرە.', 'لا يمكن إرسال سوى رسائل قليلة في الساعة. انتظر ساعة ثم اضغط مرة واحدة.', 'Bir saatte yalnızca birkaç e-posta gönderilebilir. Bir saat bekle, sonra bir kez bas.', 'Pro Stunde können nur wenige E-Mails gesendet werden. Warte eine Stunde und tippe dann einmal.'],
    e_failed: ['It did not work. Check the internet and try again.', 'نەکرا. ئینتەرنێت بپشکنە و دووبارە هەوڵ بدەوە.', 'لم ينجح. تحقق من الإنترنت وحاول مجدداً.', 'Olmadı. İnterneti kontrol edip tekrar dene.', 'Das hat nicht geklappt. Prüfe die Internetverbindung und versuch es noch einmal.']
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function t(k) { return W[k][IX[lang()]]; }
  function T(k) { return esc(t(k)); }
  function err(k) { return W['e_' + k] ? t('e_' + k) : t('e_failed'); }
  async function call(SB, name, body) {
    try { var r = await SB.functions.invoke(name, { body: body }); if (r.error) { var j = null; try { j = await r.error.context.json(); } catch (x) { } return j && j.error ? j : { error: 'failed' }; } return r.data || { error: 'failed' }; } catch (e) { return { error: 'failed' }; }
  }
  var F = "font-family: Inter, 'Noto Sans Arabic', system-ui, sans-serif", BT = 'width: 100%; min-height: 52px; border-radius: 10px; font: 600 15px Inter, \'Noto Sans Arabic\', system-ui, sans-serif; cursor: pointer; ', INP = 'width: 100%; height: 52px; box-sizing: border-box; padding: 0 14px; border: 1px solid #DFE7EF; border-radius: 10px; background: #fff; color: #172B3A; font: 400 16px Inter, \'Noto Sans Arabic\', system-ui, sans-serif';
  function sheet(html, name) {
    var o = document.createElement('div'), l = lang(), was = document.activeElement; o.id = 'rjSheet'; o.dir = l === 'ku' || l === 'ar' ? 'rtl' : 'ltr';
    o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', name);
    o.style.cssText = 'position: fixed; inset: 0; z-index: 100001; background: rgba(16,43,70,.55); display: flex; align-items: flex-end; justify-content: center; ' + F;
    o.innerHTML = '<div style="width: 100%; max-width: 480px; max-height: 94vh; overflow-y: auto; box-sizing: border-box; background: #F5F8FB; color: #172B3A; border-radius: 18px 18px 0 0; padding: 22px 20px calc(env(safe-area-inset-bottom) + 22px); display: flex; flex-direction: column; gap: 14px">' + html + '</div>';
    var x = document.getElementById('rjSheet'); if (x) x.remove(); document.body.appendChild(o);
    o.addEventListener('keydown', function (e) { if (e.key !== 'Tab') return; var a = o.querySelectorAll('button,input'), f = a[0], z = a[a.length - 1]; if (e.shiftKey && document.activeElement === f) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); f.focus(); } });
    o.shut = function () { o.remove(); if (was && was.isConnected) was.focus(); }; return o;
  }
  // d: { recovery, code, email, title } ; resolves when the member has saved the code
  function showCode(d) {
    return new Promise(function (ok) {
      var box = function (k, v, big) { return '<div style="padding: 14px; background: #fff; border: 1px solid ' + (big ? '#173F63' : '#DFE7EF') + '; border-radius: 12px; text-align: center"><div style="font-size: 13px; color: #5A6B7D">' + T(k) + '</div><div dir="ltr" style="margin-top: 4px; font: 700 ' + (big ? '28px' : '18px') + ' ui-monospace, Menlo, monospace; letter-spacing: .08em; color: #102B46; user-select: all">' + esc(v) + '</div></div>'; };
      var o = sheet('<h2 style="margin: 0; font-size: 22px; line-height: 1.4">' + esc(d.title || t('hi')) + '</h2>' + (d.code ? box('mine', d.code) : '') + (d.email ? '<div style="font-size: 14px; line-height: 1.6">' + T('mail') + ' <b dir="ltr" style="overflow-wrap: anywhere">' + esc(d.email) + '</b></div>' : '') + box('rc', d.recovery, true) + '<p style="margin: 0; font-size: 14px; line-height: 1.7; color: #3D5166">' + T('why') + '</p><button type="button" data-rj="copy" style="' + BT + 'border: 1px solid #173F63; background: #fff; color: #173F63">' + T('copy') + '</button><button type="button" data-rj="go" style="' + BT + 'border: 0; background: #173F63; color: #fff">' + T('go') + '</button>', t('rc'));
      var c = o.querySelector('[data-rj=copy]'); c.focus();
      c.onclick = function () { var done = function () { c.textContent = t('copied') + ' ✓'; }; try { navigator.clipboard.writeText('Rasl Real Estate Global\n' + (d.email ? d.email + '\n' : '') + d.recovery).then(done, function () { }); } catch (e) { } };
      o.querySelector('[data-rj=go]').onclick = function () { o.shut(); ok(); };
    });
  }
  // o: { SB, id, toLogin(text to email), sendLink(email), done(email, password) }
  function forgot(c) {
    var lab = function (id, k, a, v) { return '<div style="display: flex; flex-direction: column; gap: 6px"><label for="' + id + '" style="font-size: 13px; font-weight: 600; color: #3D5166">' + T(k) + '</label><input id="' + id + '" dir="ltr" ' + a + ' value="' + esc(v || '') + '" style="' + INP + '"></div>'; };
    var o = sheet('<h2 style="margin: 0; font-size: 22px">' + T('ft') + '</h2><p style="margin: 0; font-size: 14px; line-height: 1.7; color: ' + (c.old ? '#B42318' : '#3D5166') + '">' + T(c.old ? 'old' : 'fd') + '</p>' + lab('rj_id', 'id', 'type="text" autocomplete="username" autocapitalize="none"', c.id) + lab('rj_rc', 'rc', 'type="text" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX"') + lab('rj_pw', 'pw', 'type="password" autocomplete="new-password"') + '<div data-rj="msg" role="status" style="min-height: 20px; font-size: 14px; line-height: 1.6; color: #B42318; text-align: center"></div><button type="button" data-rj="save" style="' + BT + 'border: 0; background: #173F63; color: #fff">' + T('save') + '</button><button type="button" data-rj="link" style="' + BT + 'border: 1px solid #DFE7EF; background: #fff; color: #173F63">' + T('nocode') + '</button><p style="margin: 0; font-size: 13px; line-height: 1.6; color: #5A6B7D; text-align: center">' + T('ask') + '</p><button type="button" data-rj="x" style="' + BT + 'border: 0; background: transparent; color: #5A6B7D">' + T('close') + '</button>', t('ft'));
    var q = function (s) { return o.querySelector(s); }, say = function (x, good) { var m = q('[data-rj=msg]'); m.textContent = x; m.style.color = good ? '#173F63' : '#B42318'; };
    q(c.id ? '#rj_rc' : '#rj_id').focus(); q('[data-rj=x]').onclick = o.shut; o.onkeydown = function (e) { if (e.key === 'Escape') o.shut(); };
    q('[data-rj=link]').onclick = async function () { var em = c.toLogin(q('#rj_id').value); if (!/@/.test(em) || /@m\.rasl\.app$/.test(em)) { say(t('e_email')); return; } var b = this; b.disabled = true; say(t('wait'), true); var r = await c.sendLink(em); say(r.text, r.ok); setTimeout(function () { b.disabled = false; }, r.ok ? 60000 : 3000); };
    q('[data-rj=save]').onclick = async function () {
      var b = this, em = c.toLogin(q('#rj_id').value), rc = q('#rj_rc').value.trim(), pw = q('#rj_pw').value;
      if (!/@/.test(em)) { say(t('e_email')); return; } if (!rc) { say(t('fd')); return; } if (pw.length < 8) { say(t('e_password')); return; }
      b.disabled = true; say(t('wait'), true); var r = await call(c.SB, 'join', { action: 'recover', email: em, recovery: rc, password: pw }); b.disabled = false;
      if (!r.ok) { say(err(r.error)); return; }
      o.shut(); if (r.recovery) await showCode({ title: t('saved'), recovery: r.recovery }); c.done(em, pw);
    };
  }
  // after the link in the email: the new password at once, on one sheet. c: { SB, done() }
  function setNew(c) {
    var o = sheet('<h2 style="margin: 0; font-size: 22px; line-height: 1.4">' + T('sn') + '</h2><p style="margin: 0; font-size: 14px; line-height: 1.7; color: #3D5166">' + T('snd') + '</p><div style="display: flex; flex-direction: column; gap: 6px"><label for="rj_np" style="font-size: 13px; font-weight: 600; color: #3D5166">' + T('pw') + '</label><input id="rj_np" dir="ltr" type="password" autocomplete="new-password" style="' + INP + '"></div><label style="display: flex; align-items: center; gap: 10px; min-height: 44px; font-size: 14px"><input id="rj_see" type="checkbox" style="width: 22px; height: 22px">' + T('see') + '</label><div data-rj="c6" hidden style="flex-direction: column; gap: 6px"><label for="rj_c6" style="font-size: 13px; font-weight: 600; color: #3D5166">' + T('c6') + '</label><input id="rj_c6" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="' + INP + '"></div><div data-rj="msg" role="status" style="min-height: 20px; font-size: 14px; line-height: 1.6; color: #B42318; text-align: center"></div><button type="button" data-rj="save" style="' + BT + 'border: 0; background: #173F63; color: #fff">' + T('save') + '</button><button type="button" data-rj="x" style="' + BT + 'border: 0; background: transparent; color: #5A6B7D">' + T('later') + '</button>', t('sn'));
    var q = function (s) { return o.querySelector(s); }, say = function (x, good) { var m = q('[data-rj=msg]'); m.textContent = x; m.style.color = good ? '#173F63' : '#B42318'; }, c6 = q('[data-rj=c6]'), saved = false;
    q('#rj_np').focus(); q('#rj_see').onchange = function () { q('#rj_np').type = this.checked ? 'text' : 'password'; }; q('[data-rj=x]').onclick = function () { o.shut(); c.done(); };
    var ask = function (x) { c6.hidden = false; c6.style.display = 'flex'; say(x); q('#rj_c6').focus(); };
    q('[data-rj=save]').onclick = async function () {
      var b = this, pw = q('#rj_np').value, d = q('#rj_c6').value.replace(/[٠-٩]/g, function (x) { return x.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (x) { return x.charCodeAt(0) - 1776; }).replace(/\D/g, '');
      if (pw.length < 8) { say(t('e_password')); return; } if (!c6.hidden && d.length !== 6) { ask(t('e_code6')); return; }
      b.disabled = true; say(t('wait'), true);
      try {
        if (!c6.hidden) { var l = await c.SB.auth.mfa.listFactors(), f = ((l.data && l.data.totp) || []).filter(function (x) { return x.status === 'verified'; })[0]; if (f) { var v = await c.SB.auth.mfa.challengeAndVerify({ factorId: f.id, code: d }); if (v.error) { q('#rj_c6').value = ''; ask(t('e_code6')); return; } } }
        var r = await c.SB.auth.updateUser({ password: pw });
        if (r.error) { if (r.error.code === 'insufficient_aal') ask(t('c6')); else say(r.error.code === 'same_password' ? t('e_same') : r.error.code === 'weak_password' ? t('e_password') : t('e_failed')); return; }
        saved = true;
      } catch (e) { say(t('e_failed')); return; } finally { b.disabled = false; }
      if (saved) { var n = await call(c.SB, 'rasl-auth', { action: 'newcode' }); o.shut(); if (n.ok && n.code) await showCode({ title: t('saved'), recovery: n.code }); c.done(); }
    };
  }
  // "Continue with Google": the public client id of the site; while it is empty the button is not shown.
  var GID = '', gLoad = null, gCb = null;
  function gsi() {
    return gLoad || (gLoad = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onerror = function () { gLoad = null; s.remove(); no(); };
      s.onload = function () { try { window.google.accounts.id.initialize({ client_id: api.gid(), callback: function (r) { if (r && r.credential && gCb) gCb(r.credential); }, auto_select: false }); ok(); } catch (e) { gLoad = null; no(e); } }; document.head.appendChild(s);
    }));
  }
  // puts the button in front of `before`; nothing appears when Google cannot be reached
  function google(before, cb) {
    if (!api.gid() || !before || document.getElementById('rjGoogle')) return; gCb = cb;
    var d = document.createElement('div'); d.id = 'rjGoogle'; d.hidden = true; d.style.cssText = 'flex-shrink: 0'; before.parentNode.insertBefore(d, before);
    gsi().then(function () {
      if (!d.isConnected) return; d.hidden = false; var w = Math.max(200, Math.min(400, d.parentNode.clientWidth - 40));
      d.innerHTML = '<div data-g style="min-height: 44px; display: flex; justify-content: center; color-scheme: light"></div><div style="margin-top: 12px; display: flex; align-items: center; gap: 12px; font-size: 13px; color: #5A6B7D"><i style="flex: 1; height: 1px; background: #DFE7EF"></i>' + T('g_or') + '<i style="flex: 1; height: 1px; background: #DFE7EF"></i></div>';
      window.google.accounts.id.renderButton(d.firstChild, { type: 'standard', theme: 'outline', size: 'large', shape: 'rectangular', text: 'continue_with', logo_alignment: 'center', width: w, locale: lang() === 'ku' ? 'en' : lang() });
    }, function () { d.remove(); });
  }
  // the account exists already: its password, once ; gives the session or null
  function linkSheet(SB, cred, email) {
    return new Promise(function (ok) {
      var o = sheet('<h2 style="margin: 0; font-size: 22px; line-height: 1.4">' + T('g_lt') + '</h2><p style="margin: 0; font-size: 14px; line-height: 1.7; color: #3D5166">' + T('g_ld') + '</p><b dir="ltr" style="overflow-wrap: anywhere; text-align: center">' + esc(email) + '</b><div style="display: flex; flex-direction: column; gap: 6px"><label for="rj_lp" style="font-size: 13px; font-weight: 600; color: #3D5166">' + T('g_lp') + '</label><input id="rj_lp" dir="ltr" type="password" autocomplete="current-password" style="' + INP + '"></div><div data-rj="msg" role="status" style="min-height: 20px; font-size: 14px; color: #B42318; text-align: center"></div><button type="button" data-rj="go" style="' + BT + 'border: 0; background: #173F63; color: #fff">' + T('g_lb') + '</button><button type="button" data-rj="x" style="' + BT + 'border: 0; background: transparent; color: #5A6B7D">' + T('close') + '</button>', t('g_lt'));
      var q = function (s) { return o.querySelector(s); }, m = q('[data-rj=msg]'); q('#rj_lp').focus(); q('[data-rj=x]').onclick = function () { o.shut(); ok(null); };
      q('[data-rj=go]').onclick = async function () { var b = this, pw = q('#rj_lp').value; if (!pw) { m.textContent = t('e_bad_pass'); return; } b.disabled = true; m.textContent = t('wait'); var r = await call(SB, 'join', { action: 'google', credential: cred, password: pw }); b.disabled = false; if (r.ok) { o.shut(); ok(r.session); } else m.textContent = err(r.error); };
    });
  }
  var api = window.RJoin = { gid: function () { return window.RASL_GID || GID; }, google: google, linkSheet: linkSheet, t: t, err: err, call: call, showCode: showCode, forgot: forgot, setNew: setNew };
})();
