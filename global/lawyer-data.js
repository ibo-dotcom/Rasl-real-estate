/* The lawyer papers: one per country. The files in ask/ are locked; each country's key comes from the database
   (owner only) or from the link the owner sent. */
(function () {
  // name order: en, ku, ar, tr, de
  var C = {
    IQ: { f: 'Iraq', l: ['ar', 'ckb'], n: ['Iraq', 'عێراق', 'العراق', 'Irak', 'Irak'] },
    DE: { f: 'Germany', l: ['de', 'ckb'], n: ['Germany', 'ئەڵمانیا', 'ألمانيا', 'Almanya', 'Deutschland'] },
    SE: { f: 'Sweden', l: ['sv', 'ckb'], n: ['Sweden', 'سوید', 'السويد', 'İsveç', 'Schweden'] },
    US: { f: 'USA', l: ['en', 'ckb'], n: ['United States', 'ئەمریکا', 'الولايات المتحدة', 'ABD', 'USA'] },
    CA: { f: 'Canada', l: ['en', 'fr', 'ckb'], n: ['Canada', 'کەنەدا', 'كندا', 'Kanada', 'Kanada'] },
    GB: { f: 'UK', l: ['en', 'ckb'], n: ['United Kingdom', 'بەریتانیا', 'بريطانيا', 'Birleşik Krallık', 'Großbritannien'] },
    NL: { f: 'Netherlands', l: ['nl', 'ckb'], n: ['Netherlands', 'هۆڵەندا', 'هولندا', 'Hollanda', 'Niederlande'] },
    FI: { f: 'Finland', l: ['fi', 'ckb'], n: ['Finland', 'فینلەندا', 'فنلندا', 'Finlandiya', 'Finnland'] },
    NO: { f: 'Norway', l: ['nb', 'ckb'], n: ['Norway', 'نەرویج', 'النرويج', 'Norveç', 'Norwegen'] },
    DK: { f: 'Denmark', l: ['da', 'ckb'], n: ['Denmark', 'دانیمارک', 'الدنمارك', 'Danimarka', 'Dänemark'] },
    AT: { f: 'Austria', l: ['de', 'ckb'], n: ['Austria', 'نەمسا', 'النمسا', 'Avusturya', 'Österreich'] },
    CH: { f: 'Switzerland', l: ['de', 'fr', 'ckb'], n: ['Switzerland', 'سویسرا', 'سويسرا', 'İsviçre', 'Schweiz'] },
    BE: { f: 'Belgium', l: ['nl', 'fr', 'ckb'], n: ['Belgium', 'بەلجیکا', 'بلجيكا', 'Belçika', 'Belgien'] },
    FR: { f: 'France', l: ['fr', 'ckb'], n: ['France', 'فەرەنسا', 'فرنسا', 'Fransa', 'Frankreich'] },
    TR: { f: 'Turkey', l: ['tr', 'ckb'], n: ['Turkey', 'تورکیا', 'تركيا', 'Türkiye', 'Türkei'] },
    AE: { f: 'UAE', l: ['ar', 'en', 'ckb'], n: ['United Arab Emirates', 'ئیمارات', 'الإمارات', 'BAE', 'Vereinigte Arabische Emirate'] },
    AU: { f: 'Australia', l: ['en', 'ckb'], n: ['Australia', 'ئوسترالیا', 'أستراليا', 'Avustralya', 'Australien'] }
  };
  // n: language name, t: title, m: what to do, o: open, s: save, e: link does not work
  var L = {
    ckb: { n: 'کوردی', t: 'پرسیار بۆ پارێزەر', m: ['سڵاو! ئەمە لیستێکی پرسیارە بۆ پارێزەر.', 'تکایە پیشانی پارێزەرێکی نزیکت بدە کە شارەزای یاسای خانووبەرە و کۆمپانیا بێت.', 'سەرەتا تەنها بپرسە: پشکنینەکە چەندی تێدەچێت و چەند دەخایەنێت؟', 'هیچ واژۆ مەکە و هیچ پارەیەک مەدە. سەرەتا نرخەکەم بۆ بنێرە.', 'تا پارێزەرەکە وەڵام نەداتەوە، هیچ مەفرۆشە و پارە لە کەس وەرمەگرە.', 'سوپاس!'], o: 'PDF بکەرەوە', s: 'PDF دابگرە', e: 'لینکەکە کار ناکات. داوای لینکێکی نوێ بکە.' },
    de: { n: 'Deutsch', t: 'Fragen an den Rechtsanwalt', m: ['Hallo! Das ist eine Liste mit Fragen an einen Rechtsanwalt.', 'Zeig sie bitte einem Anwalt in deiner Nähe, der sich mit Immobilienrecht und Unternehmensrecht auskennt.', 'Frag zuerst nur: Was kostet die Prüfung und wie lange dauert sie?', 'Unterschreib nichts und bezahl nichts. Schick mir zuerst den Preis.', 'Verkauf nichts und nimm von niemandem Geld an, bis der Anwalt geantwortet hat.', 'Danke!'], o: 'PDF öffnen', s: 'PDF speichern', e: 'Der Link funktioniert nicht. Bitte frag nach einem neuen Link.' },
    sv: { n: 'Svenska', t: 'Frågor till advokaten', m: ['Hej! Det här är en lista med frågor till en advokat.', 'Visa den för en advokat nära dig som kan fastighetsrätt och företagsjuridik.', 'Fråga först bara: Vad kostar granskningen och hur lång tid tar den?', 'Skriv inte under något och betala inget. Skicka priset till mig först.', 'Sälj inget och ta inte emot pengar från någon förrän advokaten har svarat.', 'Tack!'], o: 'Öppna PDF', s: 'Spara PDF', e: 'Länken fungerar inte. Be om en ny länk.' },
    en: { n: 'English', t: 'Questions for the lawyer', m: ['Hello! This is a list of questions for a lawyer.', 'Please show it to a lawyer near you who knows property law and business law.', 'First ask only: What does the review cost, and how long does it take?', 'Please do not sign or pay anything. Send me the price first.', 'Until the lawyer has answered, please do not sell anything or take money from anyone.', 'Thank you!'], o: 'Open PDF', s: 'Save PDF', e: 'This link does not work. Please ask for a new one.' },
    nl: { n: 'Nederlands', t: 'Vragen aan de advocaat', m: ['Hallo! Dit is een lijst met vragen voor een advocaat.', 'Laat hem zien aan een advocaat bij jou in de buurt die vastgoedrecht en ondernemingsrecht kent.', 'Vraag eerst alleen: Wat kost de controle en hoelang duurt die?', 'Teken niets en betaal niets. Stuur eerst de prijs naar mij.', 'Verkoop niets en neem van niemand geld aan tot de advocaat heeft geantwoord.', 'Bedankt!'], o: 'PDF openen', s: 'PDF opslaan', e: 'Deze link werkt niet. Vraag om een nieuwe link.' },
    fi: { n: 'Suomi', t: 'Kysymyksiä asianajajalle', m: ['Hei! Tämä on lista kysymyksiä asianajajalle.', 'Näytä se lähelläsi olevalle asianajajalle, joka tuntee kiinteistöoikeuden ja yritysjuridiikan.', 'Kysy ensin vain: Paljonko tarkastus maksaa ja kauanko se kestää?', 'Älä allekirjoita tai maksa mitään. Lähetä hinta ensin minulle.', 'Älä myy mitään äläkä ota keneltäkään rahaa ennen kuin asianajaja on vastannut.', 'Kiitos!'], o: 'Avaa PDF', s: 'Tallenna PDF', e: 'Linkki ei toimi. Pyydä uusi linkki.' },
    fr: { n: 'Français', t: 'Questions pour l’avocat', m: ['Bonjour ! Voici une liste de questions pour un avocat.', 'Montrez-la à un avocat près de chez vous qui connaît le droit immobilier et le droit des affaires.', 'Demandez d’abord seulement : combien coûte l’examen et combien de temps faut-il ?', 'Ne signez rien et ne payez rien. Envoyez-moi d’abord le prix.', 'Ne vendez rien et n’acceptez d’argent de personne avant la réponse de l’avocat.', 'Merci !'], o: 'Ouvrir le PDF', s: 'Enregistrer le PDF', e: 'Ce lien ne fonctionne pas. Demandez un nouveau lien.' },
    nb: { n: 'Norsk', t: 'Spørsmål til advokaten', m: ['Hei! Dette er en liste med spørsmål til en advokat.', 'Vis den til en advokat i nærheten som kan eiendomsrett og forretningsjus.', 'Spør først bare: Hva koster gjennomgangen, og hvor lang tid tar den?', 'Ikke skriv under på noe, og ikke betal noe. Send meg prisen først.', 'Ikke selg noe eller ta imot penger fra noen før advokaten har svart.', 'Takk!'], o: 'Åpne PDF', s: 'Lagre PDF', e: 'Lenken virker ikke. Be om en ny lenke.' },
    da: { n: 'Dansk', t: 'Spørgsmål til advokaten', m: ['Hej! Dette er en liste med spørgsmål til en advokat.', 'Vis den til en advokat i nærheden, der kender til ejendomsret og erhvervsret.', 'Spørg først kun: Hvad koster gennemgangen, og hvor lang tid tager den?', 'Skriv ikke under på noget, og betal ikke noget. Send mig prisen først.', 'Sælg ikke noget, og tag ikke imod penge fra nogen, før advokaten har svaret.', 'Tak!'], o: 'Åbn PDF', s: 'Gem PDF', e: 'Linket virker ikke. Bed om et nyt link.' },
    tr: { n: 'Türkçe', t: 'Avukata sorular', m: ['Merhaba! Bu, bir avukata sorulacak soruların listesidir.', 'Lütfen yakınınızdaki, gayrimenkul ve şirketler hukukunu bilen bir avukata gösterin.', 'Önce yalnızca şunu sorun: İnceleme ne kadar tutar ve ne kadar sürer?', 'Hiçbir şey imzalamayın ve ödemeyin. Önce fiyatı bana gönderin.', 'Avukat yanıt verene kadar hiçbir şey satmayın ve kimseden para almayın.', 'Teşekkürler!'], o: 'PDF’yi aç', s: 'PDF’yi kaydet', e: 'Bu bağlantı çalışmıyor. Yeni bir bağlantı isteyin.' },
    ar: { n: 'العربية', t: 'أسئلة إلى المحامي', m: ['مرحباً! هذه قائمة أسئلة إلى محامٍ.', 'يرجى عرضها على محامٍ قريب منك يعرف قانون العقارات وقانون الشركات.', 'اسأل أولاً فقط: كم تكلفة المراجعة وكم تستغرق؟', 'لا توقّع أي شيء ولا تدفع أي مبلغ. أرسل لي السعر أولاً.', 'لا تبع شيئاً ولا تأخذ مالاً من أحد حتى يجيب المحامي.', 'شكراً!'], o: 'فتح ملف PDF', s: 'حفظ ملف PDF', e: 'هذا الرابط لا يعمل. اطلب رابطاً جديداً.' }
  };
  function file(code, key) {
    if (!C[code] || !/^[0-9a-f]{32}$/.test(key || '')) return Promise.reject(new Error('bad_link'));
    var k = new Uint8Array(key.match(/../g).map(function (x) { return parseInt(x, 16); }));
    return Promise.all([fetch(new URL('ask/' + code + '.bin?v=1', document.baseURI)).then(function (r) { if (!r.ok) throw new Error('net'); return r.arrayBuffer(); }), crypto.subtle.importKey('raw', k, 'AES-GCM', false, ['decrypt'])])
      .then(function (a) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: a[0].slice(0, 12) }, a[1], a[0].slice(12)); })
      .then(function (d) { return new File([d], 'Rasl-Lawyer-Questions-' + C[code].f + '.pdf', { type: 'application/pdf' }); });
  }
  window.RLaw = { C: C, L: L, file: file, flag: function (c) { return String.fromCodePoint(127397 + c.charCodeAt(0), 127397 + c.charCodeAt(1)); }, rtl: function (l) { return l === 'ar' || l === 'ckb'; }, tag: function (l) { return l; } };
})();
