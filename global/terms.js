/* Participation of the projects: when each one joined, when it ends, how many days are left (table project_terms).
   The app owner sees the count first thing on Home and in the menu, and writes the dates; a project's owner sees its own dates in dev.html. */
(function () {
  var D = window.RDevData, esc = D.esc, sb = null, box = null, st = { at: 0, list: null }, cur = null;
  var css = document.createElement('style');
  css.textContent = '.tmbar{display:flex;align-items:center;gap:10px;width:100%;text-align:start;background:#fff;border:1px solid #DFE7EF;border-radius:12px;padding:10px 12px;margin:0 0 8px;cursor:pointer;font:14px/1.6 Inter,"Noto Sans Arabic",system-ui,sans-serif;color:#172B3A}.tmbar b{font-size:20px;color:#173F63}.tmbar span{flex:1;min-width:0}.tmbar small{display:block;color:#5A6B7D;font-size:12px}.tmbar i{font-style:normal;color:#173F63;font-size:20px}' +
    '#rterms{position:fixed;inset:0;z-index:9500;background:#F5F8FB;color:#172B3A;overflow:auto;direction:rtl;font:15px/1.7 Inter,"Noto Sans Arabic",system-ui,sans-serif}#rterms .in{max-width:640px;margin:0 auto;padding:0 14px 40px;display:grid;gap:12px}#rterms .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;background:#102B46;color:#fff;margin:0 -14px;padding:calc(8px + env(safe-area-inset-top)) 14px 8px}#rterms .hd b{flex:1}#rterms .hd img{border-radius:9px}' +
    '#rterms button{font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif;min-height:44px;border-radius:10px;border:1px solid #DFE7EF;background:#fff;color:#173F63;padding:0 14px;cursor:pointer}#rterms .p{background:#173F63;color:#fff;border-color:#173F63}#rterms button:disabled{opacity:.55}#rterms .c{background:#fff;border:1px solid #DFE7EF;border-radius:14px;padding:14px;display:grid;gap:8px;min-width:0}#rterms h3,#rterms p{margin:0;overflow-wrap:anywhere}#rterms h3{font-size:16px}#rterms .m{color:#5A6B7D;font-size:13px}' +
    '#rterms .n{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#rterms .n div{background:#fff;border:1px solid #DFE7EF;border-radius:12px;padding:8px 4px;text-align:center;font-size:12px;color:#5A6B7D}#rterms .n b{display:block;font-size:22px;color:var(--c,#173F63)}#rterms .t{display:flex;justify-content:space-between;gap:8px;align-items:center}#rterms .s{font-size:12px;font-weight:700;border-radius:99px;padding:3px 10px;color:var(--c);background:var(--b);white-space:nowrap}#rterms .d{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:13px}#rterms .d b{display:block;direction:ltr;text-align:right;font-size:15px}' +
    '#rterms .ok{--c:#1E7A4C;--b:#E7F5EC}#rterms .soon{--c:#8A5A00;--b:#FFF3D6}#rterms .end{--c:#B42318;--b:#FDE7E4}#rterms .no{--c:#5A6B7D;--b:#E9EEF3}#rterms label{display:grid;gap:4px;font-weight:600;font-size:13px}#rterms input{width:100%;box-sizing:border-box;min-height:46px;border:1px solid #C9D6E2;border-radius:10px;padding:8px 12px;font:16px Inter,system-ui,sans-serif;background:#fff;color:#172B3A}#rterms .q{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#rterms .err{color:#B42318;font-weight:600}#rterms .err:empty{display:none}';
  document.head.appendChild(css);
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }, day = function (s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); };
  var left = function (e) { return Math.round((day(e) - day(iso(new Date()))) / 864e5); }, show = function (s) { return s.split('-').reverse().join('/'); };
  // same day n months later; 31 January + 1 month is the last day of February
  function plus(s, n) { var d = day(s), k = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(k, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return iso(d); }
  function kind(t) { if (!t.e) return 'no'; var n = left(t.e); return n < 0 ? 'end' : n <= 30 ? 'soon' : 'ok'; }
  function word(t) { if (!t.e) return 'بەروار نەنووسراوە'; var n = left(t.e); return n < 0 ? 'تەواو بووە، ' + -n + ' ڕۆژ لەمەوبەر' : n === 0 ? 'ئەمڕۆ تەواو دەبێت' : n + ' ڕۆژ ماوە'; }
  async function load() {
    var r = await Promise.all([sb.from('rasl_docs').select('id,name:data->>name,ts:data->>ts').eq('col', 'projects'), sb.from('project_terms').select('*')]); if (r[0].error || r[1].error) throw r[0].error || r[1].error;
    var L = (r[0].data || []).map(function (p) { return { id: p.id, name: p.name, add: +p.ts ? iso(new Date(+p.ts)) : '' }; });
    if (!L.some(function (p) { return p.id === 'mxbeverly01'; })) L.push({ id: 'mxbeverly01', name: 'بێڤەرلی هیلز · Beverly Hills', add: '2026-12-24' });
    L.push({ id: 'manhattan', name: 'مانهاتن تاوەرز · Manhattan Towers', add: '' });
    L.forEach(function (p) { var t = (r[1].data || []).filter(function (x) { return x.pid === p.id; })[0]; if (t) { p.s = t.starts_on; p.e = t.ends_on; } });
    // what needs the owner first: ended, then the nearest end, then the ones without dates
    L.sort(function (a, b) { return (a.e || '9999') < (b.e || '9999') ? -1 : (a.e || '9999') > (b.e || '9999') ? 1 : String(a.name).localeCompare(String(b.name)); });
    st.list = L; st.at = Date.now();
  }
  function count() { var c = { ok: 0, soon: 0, end: 0, no: 0 }; (st.list || []).forEach(function (t) { c[kind(t)]++; }); return c; }
  function strip() {
    var L = st.list; if (!L) return '<div class="tmbar-w"></div>'; var c = count(), on = c.ok + c.soon, pc = L.length ? Math.round(on * 100 / L.length) : 0, w = [];
    if (c.end) w.push('<span style="color:#B42318;font-weight:700">' + c.end + ' تەواو بووە</span>'); if (c.soon) w.push('<span style="color:#8A5A00;font-weight:700">' + c.soon + ' بەم زووانە تەواو دەبێت</span>'); if (c.no) w.push(c.no + ' بەرواریان نییە');
    return '<div class="tmbar-w"><button type="button" class="tmbar" data-terms="open"><b dir="ltr">' + L.length + '</b><span><strong>پڕۆژەی بەشداربوو</strong><small>' + (on ? on + ' چالاک (' + pc + '%)' + (w.length ? ' · ' : '') : '') + w.join(' · ').replace(/<span /g, '<em ').replace(/<\/span>/g, '</em>').replace(/<em style="/g, '<em style="font-style:normal;') + '</small></span><i aria-hidden="true">‹</i></button></div>';
  }
  // the small button on Home: red = ended, amber = 30 days or less
  function pill() {
    var c = count(), n = st.list ? st.list.length : '', ic = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 21V5l9-2v18M13 9h7v12M2 21h20M7 8h3M7 12h3M7 16h3M16 13h1M16 17h1"/></svg>';
    return '<span class="hb-w"><button type="button" class="hb-b" data-terms="open">' + ic + '<b>پڕۆژەکان</b>' + (c.end ? '<em style="background:#FDE7E4;color:#B42318" title="تەواو بووە">' + c.end + '</em>' : '') + (c.soon ? '<em style="background:#FFF3D6;color:#8A5A00" title="بەم زووانە تەواو دەبێت">' + c.soon + '</em>' : '') + '<i dir="ltr">' + n + '</i></button></span>';
  }
  function paint() { [].forEach.call(document.querySelectorAll('.hb-w'), function (w) { w.outerHTML = pill(); }); [].forEach.call(document.querySelectorAll('.tmbar-w'), function (w) { w.outerHTML = strip(); }); }
  function err(x) { var o = box && box.querySelector('.err'); if (o) o.textContent = x || 'نەکرا. ئینتەرنێت ببینە و دووبارە هەوڵ بدەرەوە.'; }
  function page(title, body, back) {
    if (!box) { box = document.createElement('div'); box.id = 'rterms'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box); box.addEventListener('click', click); box.addEventListener('input', function (e) { if (e.target.id === 'tm-d') days(); }); if (window.RBack) window.RBack.push('terms', function () { close(true); }); }
    box.innerHTML = '<div class="in"><div class="hd"><img src="logo-mark.png" alt="" width="36" height="36"><b>' + title + '</b><button data-v="' + (back ? 'list' : 'x') + '">' + (back ? 'گەڕانەوە' : 'داخستن') + '</button></div>' + body + '<p class="err" role="alert"></p></div>'; box.scrollTop = 0;
  }
  function close(b) { if (box) { box.remove(); box = null; } if (!b && window.RBack) window.RBack.done('terms'); }
  function list() {
    var c = count(), free = st.list.filter(function (t) { return !t.e && t.add; }).length;
    page('بەشداریی پڕۆژەکان', '<div class="n"><div><b>' + st.list.length + '</b>هەموو</div><div class="ok"><b>' + (c.ok + c.soon) + '</b>چالاک</div><div class="soon"><b>' + c.soon + '</b>30 ڕۆژ یان کەمتر</div><div class="end"><b>' + c.end + '</b>تەواو بووە</div></div>' +
      (free ? '<div class="c"><p>' + free + ' پڕۆژە بەرواریان بۆ نەنووسراوە. دەتوانیت یەک یەک بیاننووسیت، یان هەموویان پێکەوە:</p><button data-v="all">بۆ هەموویان 1 ساڵ، لە ڕۆژی زیادکردنیانەوە</button></div>' : '') +
      st.list.map(function (t) { var k = kind(t); return '<div class="c"><div class="t"><h3>' + esc(t.name) + '</h3><span class="s ' + k + '">' + word(t) + '</span></div>' + (t.e ? '<div class="d"><span>دەستپێک<b>' + show(t.s) + '</b></span><span>کۆتایی<b>' + show(t.e) + '</b></span></div>' : t.add ? '<p class="m">لە ئەپ زیاد کراوە: <bdi dir="ltr">' + show(t.add) + '</bdi></p>' : '') + '<button data-v="edit" data-id="' + esc(t.id) + '">' + (t.e ? 'درێژکردنەوە یان گۆڕین' : 'بەروار بنووسە') + '</button></div>'; }).join(''));
  }
  // a few more days: from the end date, or from today when it has already ended
  function days() {
    var n = parseInt(String(box.querySelector('#tm-d').value).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }), 10), ok = n > 0 && n <= 365, to = box.querySelector('#tm-to'), d = '';
    if (ok) { d = day(left(cur.e) < 0 ? iso(new Date()) : cur.e); d.setDate(d.getDate() + n); d = iso(d); }
    to.innerHTML = ok ? 'کۆتایی نوێ: <b dir="ltr">' + show(d) + '</b>' : ''; box.querySelector('[data-v=ext]').disabled = !ok; return d;
  }
  async function click(e) {
    var b = e.target.closest('[data-v]'); if (!b || b.disabled) return; var k = b.dataset.v; if (k === 'x') return close(); if (k === 'list') return list();
    if (k === 'edit') { cur = st.list.filter(function (t) { return t.id === b.dataset.id; })[0]; var s = cur.s || cur.add || iso(new Date()); return page(esc(cur.name), (cur.e ? '<div class="c"><h3>درێژکردنەوە بەپێی ڕێککەوتن</h3><p class="m">کۆتایی ئێستا: <bdi dir="ltr">' + show(cur.e) + '</bdi> · ' + word(cur) + '</p><div class="q"><button data-v="d" data-n="3">+3 ڕۆژ</button><button data-v="d" data-n="7">+7 ڕۆژ</button><button data-v="d" data-n="15">+15 ڕۆژ</button></div><label>یان چەند ڕۆژ؟<input id="tm-d" type="number" inputmode="numeric" min="1" max="365" dir="ltr"></label><p id="tm-to"></p><button class="p" data-v="ext" disabled>درێژی بکەرەوە</button></div>' : '') + '<div class="c">' + (cur.e ? '<h3>گۆڕینی بەروار</h3>' : '') + '<label>ڕۆژی بەشداربوون<input id="tm-s" type="date" value="' + s + '"></label><label>ڕۆژی تەواوبوون<input id="tm-e" type="date" value="' + (cur.e || '') + '"></label><p class="m">یان ماوەکە هەڵبژێرە:</p><div class="q"><button data-v="m" data-n="3">3 مانگ</button><button data-v="m" data-n="6">6 مانگ</button><button data-v="m" data-n="12">1 ساڵ</button></div><button class="p" data-v="save">پاشەکەوت</button></div>', true); }
    if (k === 'd') { box.querySelector('#tm-d').value = b.dataset.n; return days(); }
    // a renewal runs from the old end, a first period from the start
    if (k === 'm') { var a = box.querySelector('#tm-s').value; if (!a) return err('سەرەتا ڕۆژی بەشداربوون بنووسە.'); err(' '); box.querySelector('#tm-e').value = plus(cur.e && kind(cur) !== 'ok' && a === cur.s ? cur.e : a, +b.dataset.n); return; }
    if (k === 'all' && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'دڵنیایت؟ دووبارە دایبگرە'; return; }
    b.disabled = true; err(' ');
    try {
      var rows = k === 'all' ? st.list.filter(function (t) { return !t.e && t.add; }).map(function (t) { return { pid: t.id, starts_on: t.add, ends_on: plus(t.add, 12) }; }) : k === 'ext' ? [{ pid: cur.id, starts_on: cur.s, ends_on: days() }] : [{ pid: cur.id, starts_on: box.querySelector('#tm-s').value, ends_on: box.querySelector('#tm-e').value }];
      if (rows.some(function (r) { return !r.starts_on || !r.ends_on || r.ends_on <= r.starts_on; })) { b.disabled = false; return err('هەردوو بەروار بنووسە. کۆتایی دەبێت دوای دەستپێک بێت.'); }
      rows.forEach(function (r) { r.updated_at = new Date().toISOString(); });
      var q = await sb.from('project_terms').upsert(rows, { onConflict: 'pid' }); if (q.error) throw q.error; await load(); paint(); list();
    } catch (x) { b.disabled = false; err(); }
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-terms]'); if (!b) return; e.preventDefault(); e.stopPropagation(); window.RTerms.open(); }, true);
  function fresh(c) { sb = c || sb; if (sb && Date.now() - st.at > 60000) { st.at = Date.now(); load().then(paint, function () { st.at = 0; }); } }
  window.RTerms = {
    strip: function (c) { fresh(c); return strip(); }, pill: function (c) { fresh(c); return pill(); },
    open: function () { if (st.list) list(); else { page('بەشداریی پڕۆژەکان', '<p class="m">چاوەڕێ بکە…</p>'); load().then(function () { if (box) list(); }, function () { err(); }); } }
  };
})();
