/* Members' places. A member may save a city, or an approximate point (rounded to about 100 m by the database),
   only by ticking the consent box and pressing the button. It is saved once, never followed.
   The database shows a place to that member and to the owners only. */
(() => {
  if (!window.RASL_HOSTED || !window.raslAuth || !window.raslAuth.places) return;
  const api = window.raslAuth.places, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const day = t => { const d = new Date(t); return isNaN(d) ? '' : d.toISOString().slice(0, 10); };
  const css = document.createElement('style');
  css.textContent = `.pl-ok{display:flex!important;gap:10px;align-items:flex-start;margin:14px 0;line-height:1.7;cursor:pointer}.pl-ok input{width:24px!important;min-width:24px;height:24px;min-height:0!important;margin:2px 0 0;padding:0}
.pl-m{min-height:24px;margin:8px 0 0}#pl-map{height:min(56vh,460px);border-radius:14px;overflow:hidden;margin:12px 0;direction:ltr}.pl-dot{width:22px;height:22px;border-radius:50%;background:#d9533b;border:3px solid #fff;box-shadow:0 1px 6px #0008;cursor:pointer;padding:0}
.pl-li{display:flex;gap:8px 12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:12px 0;border-top:1px solid #8883}.pl-li b{display:block}.pl-li .row{margin:0}.maplibregl-popup-content{color:#0e1626;font:600 15px inherit;direction:rtl}`;
  document.head.append(css);

  /* ---- the member's own page ---- */
  const mine = document.createElement('div'); let row, loaded = false;
  const say = (t, bad) => { const m = mine.querySelector('.pl-m'); if (m) { m.textContent = t; m.style.color = bad ? '#e0705c' : ''; } };
  function drawMine() {
    mine.innerHTML = `<div class="card" style="max-width:640px"><h3>شوێنی من</h3>
<p class="mut">${row ? (row.lat != null ? 'شوێنەکەت تۆمار کراوە.' : 'شارەکەت تۆمار کراوە.') : 'ئەگەر پێت خۆشە، شارەکەت یان شوێنەکەت تۆمار بکە. ئارەزوومەندانەیە.'}</p>
${row ? `<p>${row.city ? `<b data-notr>${esc(row.city)}</b> · ` : ''}<span class="num">${day(row.updated_at)}</span></p>` : ''}
<label>شار / ناوچە<input class="pl-c" maxlength="60" value="${esc(row ? row.city : '')}"></label>
<button type="button" class="btn pl-city" style="margin-top:10px">تەنها شارەکەم تۆمار بکە</button>
<label class="pl-ok"><input type="checkbox" class="pl-y"><span>ڕازیم شوێنی ئێستام پاشەکەوت بکرێت و بەڕێوەبەرانی ڕاسڵ بیبینن.</span></label>
<button type="button" class="btn gold pl-gps" disabled>شوێنی ئێستام تۆمار بکە</button>
${row ? '<button type="button" class="btn pl-del" style="margin-inline-start:8px">سڕینەوەی شوێنەکەم</button>' : ''}
<p class="pl-m" role="status"></p>
<p class="small mut">یەک جار پاشەکەوت دەکرێت و بەدواتدا ناچین. نزیکەی 100 مەتر نزیک دەکرێتەوە. ئەندامانی تر نایبینن، و هەر کاتێک بتەوێت دەتوانیت بیسڕیتەوە.</p></div>`;
    const q = s => mine.querySelector(s), city = () => q('.pl-c').value.trim();
    const run = async (f, done) => { mine.querySelectorAll('button').forEach(b => b.disabled = true); say('چاوەڕێ بکە…'); try { await f(); row = await api.mine(); drawMine(); say(done); } catch (e) { const t = e && e.place ? e.place : 'نەکرا. دووبارە هەوڵ بدەرەوە.', c = city(), y = q('.pl-y').checked; mine.querySelectorAll('button').forEach(b => b.disabled = false); q('.pl-gps').disabled = !y; say(t, true); } };
    q('.pl-y').onchange = e => { q('.pl-gps').disabled = !e.target.checked; };
    q('.pl-city').onclick = () => { if (!city()) return say('ناوی شارەکەت بنووسە.', true); run(() => api.save({ city: city(), lat: null, lng: null, consent_at: null }), 'شارەکەت تۆمار کرا ✓'); };
    q('.pl-gps').onclick = () => { if (!q('.pl-y').checked) return; const c = city(); run(async () => {
      const p = await new Promise((ok, no) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(ok, e => no({ place: e.code === 1 ? 'مۆبایلەکەت ڕێگەی بە شوێن نەداوە. دەتوانیت تەنها شارەکەت تۆمار بکەیت.' : 'شوێنەکەت نەدۆزرایەوە. GPS بکەرەوە و دووبارە هەوڵ بدە.' }), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }) : no({ place: 'شوێنەکەت نەدۆزرایەوە. GPS بکەرەوە و دووبارە هەوڵ بدە.' }));
      await api.save({ city: c, lat: p.coords.latitude, lng: p.coords.longitude, consent_at: new Date().toISOString() }); }, 'شوێنەکەت تۆمار کرا ✓'); };
    const d = q('.pl-del'); if (d) d.onclick = () => run(() => api.remove(), 'شوێنەکەت سڕایەوە ✓');
  }

  /* ---- the owners' page: map and list ---- */
  const all = document.createElement('div'); let people = {}, map = null, libs = null, fetched = false, marks = [];
  const lib = () => libs || (libs = new Promise((ok, no) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '../vendor/maplibre-gl.css'; document.head.append(l); const s = document.createElement('script'); s.src = '../vendor/maplibre-gl.js'; s.onload = ok; s.onerror = no; document.head.append(s); }));
  async function drawAll() {
    all.innerHTML = '<div class="card"><p class="mut">چاوەڕێ بکە…</p></div>'; let L; try { L = await api.all(); } catch (e) { all.innerHTML = '<div class="card"><p class="mut">نەکرا. دووبارە هەوڵ بدەرەوە.</p></div>'; return; }
    if (map) { map.remove(); map = null; } const who = r => people[r.member_id] || {}, G = L.filter(r => r.lat != null);
    all.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">شوێنی ئەندامان</h3><button type="button" class="btn sm pl-re">نوێکردنەوە</button></div>
<p class="small mut">تەنها ئەو ئەندامانە دەردەکەون کە خۆیان ڕازی بوون. ئەمە نهێنی بپارێزە و لای کەسی تر بڵاوی مەکەرەوە.</p>
${G.length ? '<div id="pl-map"></div>' : ''}${L.length ? L.map((r, i) => { const p = who(r), t = String(p.phone || ''); return `<div class="pl-li"><div><b data-notr>${esc(p.name || p.code || '—')}</b><span class="small mut" data-notr>${[esc(p.code), t && `<bdi dir="ltr">${esc(t)}</bdi>`, esc(r.city), day(r.updated_at)].filter(Boolean).join(' · ')}</span></div>${r.lat != null ? `<div class="row"><button type="button" class="btn sm" data-pl="${i}">لەسەر نەخشە</button><a class="btn sm" style="text-decoration:none" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${r.lat},${r.lng}">Google Maps</a></div>` : '<span class="small mut">تەنها شار</span>'}</div>`; }).join('') : '<p class="mut">هێشتا هیچ ئەندامێک شوێنی خۆی تۆمار نەکردووە.</p>'}</div>`;
    all.querySelector('.pl-re').onclick = drawAll; if (!G.length) return;
    try { await lib(); } catch (e) { return; } const el = all.querySelector('#pl-map'); if (!el) return;
    map = new maplibregl.Map({ container: el, attributionControl: { compact: true }, center: [G[0].lng, G[0].lat], zoom: 9, style: { version: 8, sources: { s: { type: 'raster', tileSize: 256, maxzoom: 19, attribution: '© Esri', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}'] } }, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#dfe5ea' } }, { id: 's', type: 'raster', source: 's' }] } });
    map.addControl(new maplibregl.NavigationControl({ showCompass: false })); const pop = {};
    L.forEach((r, i) => { if (r.lat == null) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'pl-dot'; const n = who(r).name || who(r).code || '—'; b.setAttribute('aria-label', n); pop[i] = new maplibregl.Marker({ element: b }).setLngLat([r.lng, r.lat]).setPopup(new maplibregl.Popup({ offset: 14 }).setText(n)).addTo(map); });
    if (G.length > 1) { const B = new maplibregl.LngLatBounds(); G.forEach(r => B.extend([r.lng, r.lat])); map.fitBounds(B, { padding: 50, maxZoom: 13, duration: 0 }); }
    all.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { const r = L[b.dataset.pl], m = pop[b.dataset.pl]; map.jumpTo({ center: [r.lng, r.lat], zoom: 14 }); if (!m.getPopup().isOpen()) m.togglePopup(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  }
  window.raslPlace = {
    /* renderTeam rebuilds its page often, so these two parts are kept and put back */
    mount(root, dir) { people = dir || {}; const a = root.querySelector('[data-tsec="place"]'), b = root.querySelector('[data-tsec="where"]'); if (a) a.append(mine); if (b) { b.append(all); if (map) requestAnimationFrame(() => map && map.resize()); } },
    show(tab) { if (tab === 'place' && !loaded) { loaded = true; mine.innerHTML = '<div class="card"><p class="mut">چاوەڕێ بکە…</p></div>'; api.mine().then(r => { row = r; drawMine(); }, () => { loaded = false; mine.innerHTML = '<div class="card"><p class="mut">نەکرا. دووبارە هەوڵ بدەرەوە.</p></div>'; }); } if (tab === 'where') { if (!fetched) { fetched = true; drawAll(); } else if (map) requestAnimationFrame(() => map && map.resize()); } }
  };
})();
