/* The company bar of Nashville House: name and both numbers; on a phone the numbers open from one button. Follows the page's language. */
(() => {
  const $ = s => document.querySelector(s), bar = $('#nhbar'), m = $('#nhm'), btn = bar.querySelector('.ca'), NUM = [['0750 150 0505', '9647501500505'], ['0750 730 3010', '9647507303010']];
  const TX = {
    ckb: ['ناشڤیل هاوس', 'کۆمپانیای عقارات · ڕەسەن تاوەرز', 'پەیوەندی', 'پەیوەندی تەلەفۆنی', 'سڵاو ناشڤیل هاوس، زانیاریم دەوێت لەسەر شوقەکانی ڕەسەن تاوەرز.'],
    ar: ['ناشفيل هاوس', 'شركة عقارات · رسن تاورز', 'اتصل بنا', 'اتصال هاتفي', 'مرحباً ناشفيل هاوس، أريد معلومات عن شقق رسن تاورز.'],
    en: ['Nashville House', 'Real estate · Rasan Towers', 'Contact', 'Call', 'Hello Nashville House, I would like information about the flats in Rasan Towers.'] };
  const wa = (n, t, l) => `<a class="w" target="_blank" rel="noopener" href="https://wa.me/${n[1]}?text=${encodeURIComponent(t)}">${l}<bdi dir="ltr">${n[0]}</bdi></a>`;
  const show = o => { m.hidden = !o; btn.setAttribute('aria-expanded', o); };
  const say = () => { const t = TX[document.documentElement.lang] || TX.ckb; bar.querySelector('b').textContent = t[0]; bar.querySelector('small').textContent = t[1]; btn.textContent = t[2]; bar.querySelector('.ct').innerHTML = NUM.map(n => wa(n, t[4], 'WhatsApp ')).join(''); m.innerHTML = NUM.map(n => `<div>${wa(n, t[4], 'WhatsApp ')}<a class="c" href="tel:+${n[1]}" aria-label="${t[3]} ${n[0]}"><svg viewBox="0 0 24 24"><path d="M6 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/></svg></a></div>`).join(''); };
  btn.addEventListener('click', () => show(m.hidden)); document.addEventListener('pointerdown', e => { if (!m.hidden && !m.contains(e.target) && !btn.contains(e.target)) show(false); }); addEventListener('keydown', e => { if (e.key == 'Escape') show(false); });
  new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); say();
})();
