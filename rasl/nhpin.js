/* The sign of Nashville House at Rasan Towers: a lit bubble with an arrow that points at the office. Used by the world map and by the 3D page.
   NHPin({lang, base, see}) gives the element; its bottom centre is the office. Tap: the sign, both numbers and, with see(), a way to the door. */
(() => {
  const css = `.nhp{position:absolute;left:0;top:0;display:block;width:0;height:0;font-weight:600;font-size:14px;line-height:1.35;z-index:4}
.nhp *{box-sizing:border-box}.nhp .bx{position:absolute;bottom:44px;left:0;transform:translateX(calc(-50% + var(--sx,0px)));width:max-content;max-width:250px;pointer-events:auto;border-radius:16px;overflow:hidden;background:#0f86f5;color:#fff;border:2px solid #f2fcff;box-shadow:0 0 0 3px #38b4ff66,0 0 22px 4px #38b4ff,0 6px 18px #0007}
.nhp .hd{display:flex;align-items:center;gap:9px;width:100%;min-height:46px;margin:0;padding:5px 11px 5px 9px;border:0;border-radius:0;background:linear-gradient(#34b2ff,#0074f6);color:#fff;font:inherit;text-align:start;cursor:pointer;box-shadow:none}
.nhp .hd img{width:46px;height:25px;display:block;flex:none}.nhp .hd b{display:block;font-size:15px;font-weight:800;white-space:nowrap}.nhp .hd small{display:flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;white-space:nowrap}.nhp .hd svg{width:15px;height:15px;flex:none}
.nhp .pn{display:none;gap:7px;padding:8px;background:#fff;color:#0d2149}.nhp.open .pn{display:grid}.nhp .pn img{display:block;width:100%;border-radius:8px}
.nhp .pn a,.nhp .pn button{display:flex;align-items:center;justify-content:center;min-height:44px;margin:0;padding:0 12px;border:0;border-radius:10px;background:#1faa59;color:#fff;font:inherit;font-size:15px;text-decoration:none;cursor:pointer;box-shadow:none}.nhp .pn button{background:#0d2149}
.nhp .ar{position:absolute;left:-13px;bottom:8px;width:26px;height:32px;filter:drop-shadow(0 0 5px #38b4ff);animation:nhb 1.1s ease-in-out infinite;pointer-events:none}
.nhp .rg{position:absolute;left:-15px;bottom:-8px;width:30px;height:16px;border-radius:50%;border:3px solid #5cc6ff;animation:nhr 1.7s ease-out infinite;pointer-events:none}
.nhp.dn:not(.open) .bx{bottom:auto;top:40px}.nhp.dn:not(.open) .ar{bottom:auto;top:6px;rotate:180deg}
@keyframes nhb{50%{transform:translateY(-7px)}}@keyframes nhr{from{transform:scale(.3);opacity:1}to{transform:scale(1.9);opacity:0}}
@media(prefers-reduced-motion:reduce){.nhp *{animation:none!important}}`;
  const TX = {
    ku: ['ناشڤیل هاوس', 'هەڵبژاردەی باش', 'بیبینە', 'سڵاو، لە نەخشەی ڕەسەن تاوەرزەوە نامە دەنێرم.'],
    ar: ['ناشفيل هاوس', 'خيار جيد', 'شاهد المكتب', 'مرحباً، أراسلكم من خريطة رسن تاورز.'],
    en: ['Nashville House', 'A good choice', 'See the office', 'Hello, I am writing from the Rasan Towers map.'],
    de: ['Nashville House', 'Eine gute Wahl', 'Büro ansehen', 'Hallo, ich schreibe von der Karte der Rasan Towers.'] };
  window.NHPin = ({ lang = 'ku', base = '', see } = {}) => {
    if (!document.getElementById('nhcss')) { const s = document.createElement('style'); s.id = 'nhcss'; s.textContent = css; document.head.append(s); }
    const el = document.createElement('div'), link = ([n, w], t) => `<a target="_blank" rel="noopener" href="https://wa.me/${w}?text=${encodeURIComponent(t)}">WhatsApp&nbsp; <bdi dir="ltr">${n}</bdi></a>`;
    el.className = 'nhp';
    el.say = l => { const t = TX[l] || TX.ku; el.dir = l === 'en' || l === 'de' ? 'ltr' : 'rtl';
      el.innerHTML = `<i class="rg"></i><svg class="ar" viewBox="0 0 26 32"><path d="M9 2h8v14h7L13 30 2 16h7z" fill="#0f86f5" stroke="#f2fcff" stroke-width="2.4" stroke-linejoin="round"/></svg><div class="bx"><button type="button" class="hd" aria-expanded="${el.classList.contains('open')}"><img alt="" src="${base}rs/nhm.webp?v=1"><span><b>${t[0]}</b><small><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M6.5 12.5l3.7 3.7 7.3-8" fill="none" stroke="#0a7cf0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>${t[1]}</small></span></button><div class="pn"><img alt="Nashville House" src="${base}rs/nh2.webp?v=1">${see ? `<button type="button" class="se">${t[2]}</button>` : ''}${link(['0750 150 0505', '9647501500505'], t[3])}${link(['0750 730 3010', '9647507303010'], t[3])}</div></div>`; };
    el.say(lang);
    el.fit = x => { const w = el.querySelector('.bx').offsetWidth / 2 + 8, s = Math.max(0, w - x) - Math.max(0, x + w - innerWidth); el.style.setProperty('--sx', (Math.abs(s) < 170 ? s : 0) + 'px'); };
    el.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.se')) { el.classList.remove('open'); see(); } else if (e.target.closest('.hd')) { const o = el.classList.toggle('open'); el.querySelector('.hd').setAttribute('aria-expanded', o); el.dispatchEvent(new Event('nhopen')); } });
    for (const y of ['pointerdown', 'mousedown', 'touchstart', 'touchend', 'dblclick']) el.addEventListener(y, e => e.stopPropagation(), { passive: true });
    return el;
  };
})();
