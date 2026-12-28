/* A WhatsApp button for the 3D pages that only had the developers' own numbers.
   The message names the project, the tower / floor / apartment on screen and the page, so the buyer reaches Rasl Real Estate Global directly.
   Inside the Rasl app the app's own contact buttons are used, so there it stays away. */
(() => {
  if (window.top !== window.self) return;
  const me = document.currentScript, name = me.dataset.name || document.title;
  const unit = () => { const s = window.raslSt; if (!s) return ''; const t = s.tw ? s.tw.id : s.id, f = s.fl || s.f || s.floor, u = s.u ? s.u.no || s.u.n : s.unit; if (!t || !/^[A-K]/.test(t)) return ''; return '\nتاوەری ' + t + (f ? '، نهۆمی ' + f : '') + (/^[\w+-]+$/.test(u || '') ? '، شوقەی ' + u : ''); };
  const a = document.createElement('a'); a.id = 'raslWa'; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', 'پرسیاری نرخ لە واتسئاپ');
  a.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.200c0 1.300.9 2.500 1.100 2.700s1.900 2.900 4.500 4c1.700.7 2.300.8 3.100.7.5-.1 1.500-.6 1.700-1.200s.2-1.100.2-1.200-.300-.200-.500-.300Z"/></svg><span>نرخ بپرسە</span>';
  a.style.cssText = 'all:unset;box-sizing:border-box;position:fixed;left:0;top:' + (me.dataset.top || 'max(232px,36%)') + ';z-index:30;min-height:48px;display:flex;align-items:center;gap:8px;padding:0 14px 0 12px;cursor:pointer;background:#0b7a4b;color:#fff;border-radius:0 14px 14px 0;box-shadow:0 2px 12px #0006;font:700 14px/1.2 Vazirmatn,"Noto Sans Arabic",Tahoma,sans-serif;direction:ltr;-webkit-tap-highlight-color:transparent';
  const css = document.createElement('style'); css.textContent = '#raslWa:focus-visible{outline:3px solid #fff!important;outline-offset:-5px}@media print{#raslWa{display:none!important}}';
  const link = () => { a.href = 'https://wa.me/9647501500505?text=' + encodeURIComponent('سڵاو، نرخ و زانیاریم دەوێت دەربارەی ' + name + unit() + '\n' + location.href.split('?')[0]); };
  link(); for (const e of ['pointerdown', 'focus', 'click']) a.addEventListener(e, link);
  document.head.append(css); document.body.append(a);
})();
