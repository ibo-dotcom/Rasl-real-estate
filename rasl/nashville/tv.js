/* Television: opens by itself on a TV browser, or on any screen with ?tv in the address.
   The remote's arrows move between the buttons, OK presses, Back goes back. Left alone, the page shows the project by itself.
   A television that cannot draw 3D gets the pictures instead. */
(function () {
  var TV = /[?&]tv\b/.test(location.search) || /SMART-?TV|SmartTV|Tizen.*TV|Web0S|webOS|BRAVIA|Android TV|GoogleTV|Google TV|\bAFT[A-Z0-9]+|HbbTV|NetCast|VIDAA|Viera|Roku|CrKey|AppleTV/i.test(navigator.userAgent);
  if (!TV) return;
  var B = document.body, H = document.documentElement, IDLE = 60000, idle = 0, timer = 0, at = 0, on = false, pics = false;
  B.classList.add('tv');
  function size() { H.style.setProperty('--z', Math.max(1, Math.min(3, innerWidth / 1280)).toFixed(3)); } size(); addEventListener('resize', size);
  var QT = { ckb: 'بۆ واتسئاپ ئەم کۆدە سکان بکە', ar: 'امسح الرمز لواتساب', en: 'Scan for WhatsApp' };
  function say() { var s = document.querySelector('#tvq span'); s.textContent = QT[H.lang] || QT.ckb; s.dir = H.lang == 'en' ? 'ltr' : 'rtl'; } say(); new MutationObserver(say).observe(H, { attributes: true, attributeFilter: ['lang'] });

  /* ---------- the show ---------- */
  function shut() { if (!RS.S.min) RS.act.menu(); }
  function vids() { return window.NHV ? NHV.flats() : []; }
  function vopen() { return window.NHV && !NHV.box.hidden; }
  function menu(tab) { RS.set('site'); RS.S.tab = tab; RS.S.min = true; RS.act.menu(); }
  var vn = 0, SHOW = [
    [22, function () { RS.set('site'); shut(); }, 1],
    [14, function () { menu('pr'); }, 1],
    [12, function () { RS.set('tower', { t: 'A', f: 10 }); shut(); }, 1],
    [12, function () { RS.set('floor', { t: 'B', f: 8 }); shut(); }],
    [10, function () { RS.set('unit', { t: 'B', f: 8, u: 3 }); shut(); }],
    [12, function () { RS.set('in', { room: 'L' }); }, 2],
    [12, function () { RS.set('site'); RS.act.nash(); }],
    [7, function () { RS.act.ph('m8'); }], [7, function () { RS.act.ph('m9'); }], [7, function () { RS.act.ph('m5'); }],
    [45, function () { var v = vids(); NHV.play(v[vn++ % v.length], 0, true); }, 0, function () { return vids().length; }]
  ];
  function next() {
    if (!on) return; var s = SHOW[at++ % SHOW.length]; if (s[3] && !s[3]()) return next(); RS.oc.autoRotate = false; RS.act.lbx(); if (vopen()) NHV.close(); s[1]();
    clearInterval(next.t); if (s[2] == 1) next.t = setTimeout(function () { if (on) { RS.oc.autoRotateSpeed = .7; RS.oc.autoRotate = true; } }, 1400);
    if (s[2] == 2) next.t = setInterval(function () { RS.look.yaw += .004; RS.R.dirty(); }, 33);
    timer = setTimeout(next, s[0] * 1000);
  }
  function start() { if (on || pics || !window.RS) return; if (vopen()) { idle = setTimeout(start, IDLE); return; } on = true; at = 0; B.classList.add('show'); next(); }
  function stop() { clearTimeout(timer); clearInterval(next.t); clearTimeout(idle); idle = setTimeout(start, IDLE); if (!on) return false; on = false; RS.oc.autoRotate = false; RS.act.lbx(); if (vopen()) NHV.close(); B.classList.remove('show'); if (RS.S.mode == 'site') shut(); setTimeout(grab, 80); return true; }

  /* ---------- the remote ---------- */
  function list() { return [].filter.call(document.querySelectorAll(vopen() ? '#nhv button,#nhv a,#nhv input,#nhv select' : '#nhbar .vi,#lbx:not([hidden]) button,#back,#tools button,#sheet button,#sheet a,.nhp button'), function (e) { var r = e.getBoundingClientRect(), v = getComputedStyle(e); return r.width && r.height && v.visibility != 'hidden'; }); }
  function grab(k) { var e = k && document.querySelector('#sheet [data-a="' + k + '"]') || document.querySelector('#dock .dc .o,#dock .dc button,#dock button'); if (e) e.focus(); }
  function move(x, y) {
    var c = document.activeElement; if (!c || c == B || !c.getBoundingClientRect().width) return grab(); var a = c.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bd = 1e9;
    list().forEach(function (e) { if (e == c) return; var r = e.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay, f = dx * x + dy * y, s = Math.abs(x ? dy : dx); if (f < 6 || s > f * 2.5 + 40) return; var d = f + s * 2.2; if (d < bd) { bd = d; best = e; } });
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }
  function back() { if (vopen()) { if (!NHV.busy()) NHV.close(); return true; } var l = document.querySelector('#lbx'); if (!l.hidden) RS.act.lbx(); else if (!RS.S.min) RS.act.menu(); else if (RS.S.mode != 'site') document.querySelector('#back').click(); else return false; setTimeout(grab, 80); return true; }
  addEventListener('keydown', function (e) {
    if (pics || !window.RS) return; if (vopen() && /INPUT|SELECT/.test(e.target.tagName) && e.key != 'ArrowDown' && e.key != 'ArrowUp' && e.key != 'Escape') return; var k = e.key, c = e.keyCode, dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k] || { 37: [-1, 0], 39: [1, 0], 38: [0, -1], 40: [0, 1] }[c], bk = c == 10009 || c == 461 || k == 'GoBack' || k == 'BrowserBack' || k == 'Escape' || k == 'Backspace', ok = k == 'Enter' || c == 13;
    if (!dir && !bk && !ok) return; full(); if (stop()) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (bk) { if (back()) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    if (ok) { var a = document.activeElement, id = a && a.dataset && a.dataset.a; if (!a || a == B) { e.preventDefault(); return grab(); } setTimeout(function () { if (document.activeElement == B && !vopen()) grab(id); }, 120); return; }
    // inside a flat: left and right look around, up and down change the room
    if (RS.S.mode == 'in' && RS.S.min && !vopen()) { if (dir[0]) return; var l = RS.S && [].slice.call(document.querySelectorAll('.rm button')), i = l.findIndex(function (b) { return b.getAttribute('aria-pressed') == 'true'; }); l[(i + dir[1] + l.length) % l.length].click(); }
    else move(dir[0], dir[1]);
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  function full() { if (full.d) return; full.d = 1; try { var p = H.requestFullscreen && H.requestFullscreen(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  ['pointerdown', 'wheel'].forEach(function (n) { addEventListener(n, function () { if (window.RS && !pics) stop(); if (n == 'pointerdown') full(); }, { capture: true, passive: true }); });

  /* ---------- without 3D ---------- */
  function pictures() {
    if (pics || window.RS) return; pics = true; var l = document.querySelector('#load'), b = document.createElement('div'), i = 0; if (l) l.style.display = 'none'; document.querySelector('#sheet').style.display = 'none'; b.id = 'tvs';
    ['m8', 'm9', 'm5', 'm6', 'm4', 'm7', 'm1', 'm3', 'b2', 'b1'].forEach(function (p) { var g = document.createElement('img'); g.alt = ''; g.src = '../rs/' + p + '.webp?v=1'; b.appendChild(g); }); B.appendChild(b); b.children[0].className = 'on';
    setInterval(function () { b.children[i].className = ''; i = (i + 1) % b.children.length; b.children[i].className = 'on'; }, 7000);
  }
  var gl = false; try { gl = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { }
  if (!gl || !(window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('importmap'))) pictures();
  else { var w = 0, t = setInterval(function () { if (window.RS) { clearInterval(t); setTimeout(start, 2500); } else if (++w > 45) { clearInterval(t); pictures(); } }, 1000); }
})();
