/* The world map opens on a turning satellite globe. It then turns to where the visitor is and flies down to that place.
   The position comes from the visitor's own device after they allow it; this page does not store it or send it to us. */
(() => {
  const Q = new URLSearchParams(location.search);
  if (!window.NX0 || Q.has('p') || !window.NXA) return;
  const { map, WD, st, locate, ui, lit, goCity, cn_ } = window.NXA;
  const W = {
    ckb: { h: 'نەخشەی جیهان', p: 'لێرەوە ڕاستەوخۆ بچۆ شوێنی خۆت.', go: 'بچۆ شوێنی من', all: 'هەموو جیهان', wait: 'شوێنەکەت دەدۆزرێتەوە…', no: 'مۆبایلەکەت ڕێگەی بە شوێن نەداوە. ئەمە بکە:', steps: ['Settings بکەرەوە', 'Privacy & Security ‹ Location Services بکەرەوە', 'لە لیستەکە Safari Websites هەڵبژێرە', '«While Using the App» و Precise Location دابگیرسێنە', 'بگەڕێوە ئێرە و «دووبارە هەوڵ بدە» دابگرە'], stepsA: ['لە Chrome نیشانەی تەنیشت ناونیشانی ماڵپەڕەکە دابگرە', 'Permissions ‹ Location بکە بە Allow', '«دووبارە هەوڵ بدە» دابگرە'], again: 'دووبارە هەوڵ بدە', city: 'یان شارەکەت هەڵبژێرە:', off: 'شوێنەکەت نەدۆزرایەوە. GPS بکەرەوە و دووبارە هەوڵ بدە.', you: 'تۆ لێرەیت', priv: 'شوێنەکەت لای ئێمە پاشەکەوت ناکرێت.' },
    ar: { h: 'خريطة العالم', p: 'من هنا اذهب مباشرة إلى مكانك.', go: 'اذهب إلى موقعي', all: 'العالم كله', wait: 'جارٍ تحديد موقعك…', no: 'هاتفك لم يسمح بالموقع. افعل هذا:', steps: ['افتح Settings', 'Privacy & Security ‹ Location Services وشغّله', 'اختر Safari Websites من القائمة', 'اختر «While Using the App» وشغّل Precise Location', 'ارجع إلى هنا واضغط «حاول مرة أخرى»'], stepsA: ['في Chrome اضغط الرمز بجانب عنوان الموقع', 'Permissions ‹ Location ثم Allow', 'اضغط «حاول مرة أخرى»'], again: 'حاول مرة أخرى', city: 'أو اختر مدينتك:', off: 'تعذّر تحديد موقعك. شغّل GPS وحاول مرة أخرى.', you: 'أنت هنا', priv: 'لا نحفظ موقعك لدينا.' },
    en: { h: 'World map', p: 'Go straight to where you are.', go: 'Go to my location', all: 'Whole world', wait: 'Finding your location…', no: 'Your phone has not allowed location. Do this:', steps: ['Open Settings', 'Privacy & Security › Location Services, turn it on', 'Choose Safari Websites in the list', 'Choose “While Using the App” and turn on Precise Location', 'Come back here and press “Try again”'], stepsA: ['In Chrome, tap the icon beside the site address', 'Permissions › Location, then Allow', 'Press “Try again”'], again: 'Try again', city: 'Or choose your city:', off: 'Your location was not found. Turn on GPS and try again.', you: 'You are here', priv: 'We do not store your location.' },
    de: { h: 'Weltkarte', p: 'Geh direkt dorthin, wo du bist.', go: 'Zu meinem Standort', all: 'Ganze Welt', wait: 'Dein Standort wird gesucht …', no: 'Dein Handy hat den Standort nicht erlaubt. So geht es:', steps: ['Öffne die Einstellungen', '„Datenschutz & Sicherheit“ › „Ortungsdienste“ einschalten', 'Wähle in der Liste „Safari-Websites“', 'Wähle „Beim Verwenden der App“ und schalte „Genauer Standort“ ein', 'Komm hierher zurück und tippe auf „Noch einmal“'], stepsA: ['Tippe in Chrome auf das Symbol neben der Adresse', '„Berechtigungen“ › „Standort“ erlauben', 'Tippe auf „Noch einmal“'], again: 'Noch einmal', city: 'Oder wähle deine Stadt:', off: 'Dein Standort wurde nicht gefunden. Schalte GPS ein und versuch es noch einmal.', you: 'Du bist hier', priv: 'Wir speichern deinen Standort nicht.' }
  }, t = () => W[document.documentElement.lang] || W.ckb, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const css = document.createElement('style');
  css.textContent = `#intro{position:fixed;inset:0;z-index:50;background:#03060f;color:#fff;overflow:hidden;display:grid;grid-template-rows:minmax(0,1fr) auto;transition:background-color .9s ease-out}
#intro .gw{min-height:0;container-type:size;display:grid;place-items:center}#intro canvas{width:min(92cqw,96cqh);height:min(92cqw,96cqh);transition:transform 1s cubic-bezier(.5,0,.75,0),opacity .45s ease-in .55s}
#intro .ib{max-height:72vh;overflow-y:auto;padding:8px 20px calc(24px + env(safe-area-inset-bottom));display:grid;gap:10px;justify-items:center;text-align:center;transition:opacity .25s}
#intro h1{margin:0;font-size:28px;line-height:1.3;font-weight:800}#intro p{margin:0;max-width:34ch;color:#d3dbec}#intro .pr{font-size:14px;color:#aab5cc}
#intro .bs{display:flex;gap:10px;margin-top:4px}#intro button{min-height:52px;font-size:17px;padding:6px 20px;border-radius:14px}#intro .all{background:#ffffff1f;color:#fff}#intro button:disabled{opacity:.65}
#intro .cr{position:absolute;top:calc(8px + env(safe-area-inset-top));inset-inline-end:12px;font-size:12px;color:#8492ad}
#intro.fly{background:transparent;pointer-events:none}#intro.fly .ib,#intro.fly .cr{opacity:0}#intro.fly canvas{transform:scale(4.5);opacity:0}
#intro ol{margin:0;padding:0;list-style-position:inside;text-align:start;display:grid;gap:4px;font-size:15px;line-height:1.5;color:#fff}#intro .ct{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#intro .ct button{min-height:44px;font-size:15px;padding:4px 14px;background:#ffffff1f;color:#fff}#intro [hidden]{display:none}#intro.help h1,#intro.help .pr{display:none}
@media(max-height:560px){#intro .pr{display:none}}
.youm{display:grid;justify-items:center;gap:4px;pointer-events:none}.youm b{background:#0d2149;color:#fff;border-radius:8px;padding:2px 10px;font-size:14px;white-space:nowrap}.youm i{width:20px;height:20px;border-radius:50%;background:#2f7cf6;border:3px solid #fff;box-shadow:0 0 0 7px #2f7cf64d}`;
  document.head.append(css);
  const el = document.createElement('div'); el.id = 'intro';
  el.innerHTML = `<div class="gw"><canvas aria-hidden="true"></canvas></div><span class="cr" dir="ltr">Imagery © Esri</span><div class="ib"><h1></h1><p class="tx" role="status"></p><ol hidden></ol><div class="bs"><button type="button" class="gold go"></button><button type="button" class="all"></button></div><p class="cq" hidden></p><div class="ct" hidden></div><p class="pr"></p></div>`;
  document.body.append(el);
  const $$ = s => el.querySelector(s), go = $$('.go'), all = $$('.all'), tx = $$('.tx');
  $$('h1').textContent = t().h; tx.textContent = t().p; go.textContent = t().go; all.textContent = t().all; $$('.pr').textContent = t().priv;

  /* ---- globe: one picture of the world on a ball ---- */
  const cv = $$('canvas'), px = Math.round(Math.min(cv.clientWidth * Math.min(devicePixelRatio || 1, 2), 1000)) || 600; cv.width = cv.height = px;
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  const S = 2048, tex = document.createElement('canvas'); tex.width = tex.height = S; const c2 = tex.getContext('2d');
  let dirty = true, lon = 40, lat = 24, aim = null, dead = false, tiles = 0;
  const mx = lo => (lo + 180) / 360 * S, my = la => { const r = Math.max(-85, Math.min(85, la)) * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * S; };
  c2.fillStyle = '#12406f'; c2.fillRect(0, 0, S, S);
  const land = () => { if (tiles) return; c2.fillStyle = '#6f8a4f'; c2.beginPath(); for (const w of WD.C) for (const r of w[6] || []) r.forEach((p, i) => c2[i ? 'lineTo' : 'moveTo'](mx(p[0]), my(p[1]))); c2.fill(); dirty = true; };
  let n0 = 0; (function wt() { if (WD.C.length) land(); else if (n0++ < 60) setTimeout(wt, 150); })();
  const Z = 3, N = 1 << Z, D = S / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { if (dead) return; tiles++; c2.drawImage(im, x * D, y * D, D, D); dirty = true; }; im.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Z}/${y}/${x}`; }
  let uC, uL; if (gl) {
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*1.1;gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(P, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 c;uniform float w;
void main(){float r=length(v);if(r>1.){float g=pow(max(0.,1.-(r-1.)/.1),2.5)*.75;gl_FragColor=vec4(vec3(.32,.62,1.)*g,g);return;}
float z=sqrt(1.-r*r);vec3 p=vec3(v,z);float s=sin(c.y),k=cos(c.y);float la=asin(clamp(p.y*k+p.z*s,-1.,1.)),lo=c.x+atan(p.x,p.z*k-p.y*s);la=clamp(la,-1.48,1.48);
vec2 u=vec2(fract(lo/6.2831853+.5),.5-log(tan(.7853982+la*.5))/6.2831853);vec3 q=texture2D(t,u).rgb*1.12;
float d=.42+.68*max(0.,dot(p,normalize(vec3(-.45,.4,.8))));float e=pow(1.-z,3.);q=q*d+vec3(.25,.5,1.)*e*.7;float a=smoothstep(1.,1.-w,r);gl_FragColor=vec4(mix(vec3(.32,.62,1.)*.75,q,a),mix(.75,1.,a));}`));
    gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'a'); const al = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    uC = gl.getUniformLocation(P, 'c'); uL = gl.getUniformLocation(P, 'w'); gl.uniform1f(uL, 3 / px); gl.viewport(0, 0, px, px);
  }
  let last = 0, up = 0; const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  function draw(now) {
    if (dead) return; requestAnimationFrame(draw); if (!gl || document.hidden) return; const dt = Math.min(60, now - last); last = now;
    if (aim) { aim.t0 = aim.t0 || now; const k = Math.min(1, (now - aim.t0) / aim.ms), e = ease(k); lon = aim.lo0 + aim.dl * e; lat = aim.la0 + (aim.la - aim.la0) * e; if (k === 1) { const f = aim.done; aim = null; f(); } } else if (!calm && !el.classList.contains('fly')) lon += dt * .008;
    if (dirty && now - up > 250) { up = now; dirty = false; try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tex); } catch (e) { } }
    gl.uniform2f(uC, lon * Math.PI / 180, lat * Math.PI / 180); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(draw);
  const turn = (lo, la) => new Promise(done => { if (calm || !gl) return done(); let dl = ((lo - lon) % 360 + 540) % 360 - 180; aim = { lo0: lon, la0: lat, la, dl, ms: 900 + Math.abs(dl) * 5, done }; setTimeout(done, 2600); });
  const close = () => { dead = true; gl?.getExtension('WEBGL_lose_context')?.loseContext(); tex.width = 1; el.remove(); };
  const leave = () => { el.classList.add('fly'); setTimeout(close, calm ? 0 : 1050); };

  let me = null, busy = false, gone = false;
  /* the phone said no: show how to allow it, and let the visitor pick a city instead */
  function help() {
    el.classList.add('help'); tx.textContent = t().no; const a = /Android/i.test(navigator.userAgent), o = $$('ol'); o.replaceChildren(...(a ? t().stepsA : t().steps).map(x => { const l = document.createElement('li'); l.textContent = x; return l; })); o.hidden = false;
    go.textContent = t().again; $$('.cq').textContent = t().city; $$('.cq').hidden = false; const c = $$('.ct'); c.hidden = false;
    c.replaceChildren(...['erbil', 'suli', 'duhok', 'kirkuk', 'halabja', 'baghdad'].map(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = cn_(k); b.onclick = () => { gone = true; leave(); st.cc = 'IQ'; goCity(k); }; return b; }));
  }
  let denied = false;
  async function find() {
    if (busy || gone) return; if (denied) { /* the browser asks again only on a fresh page */ location.replace(location.pathname + '?go=1&lang=' + encodeURIComponent(document.documentElement.lang)); return; } busy = true; go.disabled = true; tx.textContent = t().wait;
    let p; try { p = await new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(ok, no, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }) : no({ code: 2 })); }
    catch (e) { busy = false; go.disabled = false; if (gone) return; if (e && e.code === 1) { denied = true; help(); } else tx.textContent = t().off; return; }
    if (gone) return; gone = true; const la = p.coords.latitude, lo = p.coords.longitude, far = p.coords.accuracy > 3000;
    await turn(lo, la);
    map.jumpTo({ center: [lo, la], zoom: 3.4, pitch: 0, bearing: 0 }); leave();
    const q = locate({ la, lo }); if (q.cc) { st.cc = q.cc; st.ct = q.c ?? null; ui(); lit(); }
    const m = document.createElement('div'); m.className = 'youm'; m.innerHTML = '<b></b><i></i>'; m.firstChild.textContent = t().you; me?.remove(); me = new maplibregl.Marker({ element: m, anchor: 'bottom', offset: [0, 10] }).setLngLat([lo, la]).addTo(map);
    const end = { center: [lo, la], zoom: far ? 11 : 16.4, pitch: far ? 30 : 58, bearing: 0 };
    calm ? map.jumpTo(end) : setTimeout(() => map.flyTo({ ...end, duration: 5200, essential: true }), 450);
  }
  go.addEventListener('click', find);
  all.addEventListener('click', () => { gone = true; leave(); });
  /* opened from the globe on the home page, or already allowed before: go without another tap */
  if (parent !== self || Q.has('go')) setTimeout(find, 1100);
  else navigator.permissions?.query({ name: 'geolocation' }).then(s => { if (s.state === 'granted') setTimeout(find, 1100); }).catch(() => { });
})();
