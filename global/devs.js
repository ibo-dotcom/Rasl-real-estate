/* The app owner's list of project owners (developers): make an account, choose its projects, say yes or no to requests. */
(function () {
  var D = window.RDevData, esc = D.esc, sb = null, box = null, st = {}, LINK = new URL('dev.html', location.href).href.split('#')[0];
  var ok = function (r) { if (r.error) throw r.error; return r.data; }, $ = function (s) { return box.querySelector(s); };
  var ST = { av: 'بەردەست', res: 'حجز', sold: 'فرۆشراو' }, ERR = { name: 'ناوەکە بنووسە.', phone: 'ژمارەی مۆبایل دروست نییە.', exists: 'ئەم ژمارەیە پێشتر هەژماری هەیە.', owner_only: 'تەنها خاوەنی ئەپ دەتوانێت.', not_signed_in: 'دووبارە بچۆ ژوورەوە.' };
  var css = document.createElement('style');
  css.textContent = '#rdevs{position:fixed;inset:0;z-index:9500;background:#F5F8FB;color:#172B3A;overflow:auto;direction:rtl;font:15px/1.7 Inter,"Noto Sans Arabic",system-ui,sans-serif}#rdevs .in{max-width:640px;margin:0 auto;padding:0 14px 40px;display:grid;gap:12px}' +
    '#rdevs .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;background:#102B46;color:#fff;margin:0 -14px;padding:calc(8px + env(safe-area-inset-top)) 14px 8px}#rdevs .hd b{flex:1}#rdevs .hd img{border-radius:9px}' +
    '#rdevs button,#rdevs a.b{font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif;min-height:44px;border-radius:10px;border:1px solid #DFE7EF;background:#fff;color:#173F63;padding:0 14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}#rdevs .p,#rdevs a.b.p{background:#173F63;color:#fff;border-color:#173F63}#rdevs .r{color:#B42318}#rdevs button:disabled{opacity:.55}' +
    '#rdevs .c{background:#fff;border:1px solid #DFE7EF;border-radius:14px;padding:14px;display:grid;gap:10px;min-width:0}#rdevs h3,#rdevs p{margin:0;overflow-wrap:anywhere}#rdevs h3{font-size:16px}#rdevs .m{color:#5A6B7D;font-size:13px}#rdevs .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#rdevs label.f{display:grid;gap:4px;font-weight:600;font-size:13px}' +
    '#rdevs input:not([type=checkbox]){width:100%;box-sizing:border-box;font:16px Inter,"Noto Sans Arabic",system-ui,sans-serif;border:1px solid #C9D6E2;border-radius:10px;padding:10px 12px;min-height:46px;background:#fff;color:#172B3A}#rdevs .ck{display:flex;align-items:center;gap:10px;min-height:44px;border-top:1px solid #EEF2F6}#rdevs .ck input{width:22px;height:22px;flex:none}#rdevs pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#EAF1F7;border-radius:10px;padding:12px;margin:0;font:inherit}#rdevs .err{color:#B42318;font-weight:600}#rdevs .err:empty{display:none}';
  document.head.appendChild(css);
  function page(title, body, back) {
    if (!box) { box = document.createElement('div'); box.id = 'rdevs'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box); box.addEventListener('click', click); if (window.RBack) window.RBack.push('devs', function () { close(true); }); }
    box.innerHTML = '<div class="in"><div class="hd"><img src="logo-mark.png" alt="" width="36" height="36"><b>' + title + '</b>' + (back ? '<button data-v="list">گەڕانەوە</button>' : '<button data-v="x">داخستن</button>') + '</div>' + body + '<p class="err" id="dv-e" role="alert"></p></div>'; box.scrollTop = 0;
  }
  function close(b) { if (box) { box.remove(); box = null; } if (!b && window.RBack) window.RBack.done('devs'); }
  function err(e) { var o = box && $('#dv-e'); if (o) { o.textContent = (e && e.kurd) || 'نەکرا. ئینتەرنێت ببینە و دووبارە هەوڵ بدەرەوە.'; o.scrollIntoView({ block: 'nearest' }); } }
  var nm = function (id) { return (st.names.filter(function (p) { return p.id === id; })[0] || {}).name || id; }, dev = function (id) { return st.devs.filter(function (d) { return d.uid === id; })[0] || { name: '—' }; }, mine = function (u) { return st.links.filter(function (l) { return l.uid === u; }).map(function (l) { return l.pid; }); };
  var unitTx = function (r) { return nm(r.pid) + ' · ' + (r.tower === 'V' ? 'ڤێلا ' : 'تاوەری ' + r.tower + ' · ') + r.keys.map(function (k) { var m = r.tower !== 'V' && k.match(/^(\d+)-(\d+)$/); return m ? 'نهۆم ' + m[1] + ' ژمارە ' + m[2] : k; }).join('، '); };
  // each project's reservation money and time, and the link its owner opens
  async function rules() {
    page('حجز و لینکی پڕۆژەکان', '<p class="m">چاوەڕێ بکە…</p>', true);
    try {
      var r = await Promise.all([D.names(sb), sb.rpc('reserve_rules_owner').then(ok)]); st.names = r[0]; st.links = st.links || []; st.devs = st.devs || [];
      page('حجز و لینکی پڕۆژەکان', '<div class="c"><p>بۆ هەر پڕۆژەیەک بڕی پارەی حجز و ماوەکەی دیاری بکە. کڕیار پێش حجزکردن هەردووکی دەبینێت.</p><p class="m">لینکەکە بۆ خاوەن پڕۆژەکە بنێرە: دەبینێت کام یەکە فرۆشراوە، حجزە یان بەردەستە. ناو و ژمارەی کڕیار و ئەندامەکان نابینێت.</p></div>' +
        r[0].map(function (p) { var x = r[1].filter(function (q) { return q.pid === p.id; })[0] || { amount: 1000, hours: 24 }; return '<div class="c" data-p="' + esc(p.id) + '"><h3>' + esc(p.name) + '</h3><div class="row" style="flex-wrap:nowrap;align-items:end"><label class="f" style="flex:1;min-width:0">پارەی حجز ($)<input data-am dir="ltr" inputmode="numeric" value="' + (+x.amount) + '"></label><label class="f" style="flex:1;min-width:0">ماوە (کاتژمێر)<input data-hr dir="ltr" inputmode="numeric" value="' + (+x.hours) + '"></label></div><label class="f">ڕێککەوتن: ئەگەر کڕیار نەهات، بەشی ڕاسڵ لە پارەکە (%)<input data-rp dir="ltr" inputmode="numeric" placeholder="هێشتا ڕێکنەکەوتووین" value="' + (x.rasl_pct == null ? '' : +x.rasl_pct) + '"></label><p class="m" data-rs>' + share(x.rasl_pct) + '</p><div class="row"><button class="p" data-v="rsave">پاشەکەوت</button><button data-v="rlink">لینکی خاوەن پڕۆژە</button></div><div data-lk></div></div>'; }).join(''), true);
    } catch (e) { err(e); }
  }
  function share(v) { return v == null || v === '' ? 'بەتاڵ = هێشتا ڕێکنەکەوتوون. پارەکە لای ڕاسڵ دەمێنێتەوە تا ڕێککەوتن.' : 'ڕاسڵ ' + (+v) + '% · خاوەن پڕۆژە ' + Math.round((100 - v) * 100) / 100 + '%'; }
  function linkBox(c, t) {
    var u = LINK + '?k=' + t, n = nm(c.dataset.p), tx = 'سڵاو،\nلێرە دەبینیت کام یەکەی «' + n + '» فرۆشراوە، حجزە یان بەردەستە:\n' + u; c._tx = u;
    c.querySelector('[data-lk]').innerHTML = '<div style="display:grid;gap:8px"><pre dir="ltr" style="font-size:12px">' + esc(u) + '</pre><div class="row"><a class="b p" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(tx) + '">ناردن بە واتسئاپ</a><button data-v="rcopy">کۆپی</button><a class="b" target="_blank" rel="noopener" href="' + esc(u) + '">بینین</a><button class="r" data-v="rnew">لینکی نوێ</button></div></div>';
  }
  async function show() {
    page('خاوەن پڕۆژەکان', '<p class="m">چاوەڕێ بکە…</p>');
    try {
      var r = await Promise.all([sb.from('project_devs').select('*').order('created_at').then(ok), sb.from('project_dev_links').select('uid,pid').then(ok), sb.from('dev_requests').select('*').eq('status', 'pending').order('created_at').then(ok), sb.from('dev_log').select('*').order('at', { ascending: false }).limit(20).then(ok), D.names(sb)]);
      st = { devs: r[0], links: r[1], reqs: r[2], log: r[3], names: r[4] };
      page('خاوەن پڕۆژەکان', '<button class="p" data-v="rules">📌 حجز و لینکی پڕۆژەکان</button><button data-v="new">+ هەژمار بۆ خاوەن پڕۆژە</button>' +
        (st.reqs.length ? '<div class="c"><h3>چاوەڕێی ڕەزامەندی تۆ (' + st.reqs.length + ')</h3>' + st.reqs.map(function (q) { return '<div class="c"><p><b>' + esc(dev(q.uid).name) + '</b></p><p>' + (q.kind === 'open' ? esc(unitTx(q)) + '<br><b>دەیەوێت بیکات بە: ' + (q.info === 'res' ? 'حجز' : 'بەردەست بۆ فرۆشتن') + '</b>' : 'پڕۆژە یان موڵکی نوێ:<br>' + esc(q.info)) + '</p><div class="row"><button class="p" data-v="yes" data-id="' + esc(q.id) + '">ڕازیم</button><button class="r" data-v="no" data-id="' + esc(q.id) + '">نەخێر</button></div></div>'; }).join('') + '</div>' : '') +
        (st.devs.length ? '' : '<div class="c"><p>هێشتا هیچ خاوەن پڕۆژەیەک هەژماری نییە.</p></div>') + st.devs.map(function (d) { return '<div class="c"><h3>' + esc(d.name) + (d.blocked ? ' <span class="r">(ڕاگیراو)</span>' : '') + '</h3><p class="m">' + (d.company ? esc(d.company) + ' · ' : '') + '<bdi dir="ltr">+' + esc(d.phone) + '</bdi></p><p>' + (mine(d.uid).map(function (p) { return esc(nm(p)); }).join('، ') || 'هیچ پڕۆژەیەک') + '</p><div class="row"><button data-v="pids" data-id="' + esc(d.uid) + '">پڕۆژەکانی</button><button data-v="pw" data-id="' + esc(d.uid) + '">وشەی نهێنی نوێ</button><button class="' + (d.blocked ? '' : 'r') + '" data-v="block" data-id="' + esc(d.uid) + '">' + (d.blocked ? 'کردنەوە' : 'ڕاگرتن') + '</button></div></div>'; }).join('') +
        (st.log.length ? '<div class="c"><h3>دوایین گۆڕانکارییەکان</h3>' + st.log.map(function (l) { return '<p class="m">' + esc(new Date(l.at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })) + ' · ' + esc(dev(l.uid).name) + ' · ' + esc(unitTx(l)) + ' ← <b>' + ST[l.state] + '</b></p>'; }).join('') + '</div>' : ''));
    } catch (e) { err(e); }
  }
  var checks = function (on) { return '<div>' + st.names.map(function (p) { return '<label class="ck"><input type="checkbox" value="' + esc(p.id) + '"' + (on.indexOf(p.id) >= 0 ? ' checked' : '') + '><span>' + esc(p.name) + '</span></label>'; }).join('') + '</div>'; };
  var picked = function () { return [].map.call(box.querySelectorAll('.ck input:checked'), function (i) { return i.value; }); };
  async function fn(body) {
    var r = await sb.functions.invoke('add-developer', { body: body }), e = r.error; if (!e && r.data && r.data.ok) return r.data;
    var c = ''; try { c = (await e.context.json()).error; } catch (x) { } throw { kurd: ERR[c] };
  }
  function creds(name, d) {
    var tx = 'سڵاو ' + name + '،\nئەمە هەژماری تۆیە لە Rasl Estate Global بۆ بەڕێوەبردنی یەکەکانی پڕۆژەکەت.\n\nلینک: ' + LINK + '\nژمارە: +' + d.phone + '\nوشەی نهێنی: ' + d.password + '\n\nدوای چوونەژوورەوە وشەی نهێنییەکە بگۆڕە و بە کەسی مەدە.'; st.tx = tx;
    page('هەژمار ئامادەیە ✓', '<div class="c"><p>ئەم نامەیە بۆ <b>' + esc(name) + '</b> بنێرە. وشەی نهێنییەکە دووبارە پیشان نادرێتەوە.</p><pre>' + esc(tx) + '</pre><a class="b p" target="_blank" rel="noopener" href="https://wa.me/' + esc(d.phone) + '?text=' + encodeURIComponent(tx) + '">ناردن بە واتسئاپ</a><button data-v="copy">کۆپی نامە</button></div>', true);
  }
  async function click(e) {
    var b = e.target.closest('[data-v]'); if (!b || b.disabled) return; var k = b.dataset.v, id = b.dataset.id; if (k === 'x') return close(); if (k === 'list') return show();
    b.disabled = true; $('#dv-e').textContent = '';
    try {
      if (k === 'new') page('هەژماری نوێ', '<div class="c"><label class="f">ناوی خاوەن پڕۆژە<input id="dv-n" maxlength="120"></label><label class="f">کۆمپانیا (ئارەزوومەندانە)<input id="dv-c" maxlength="120"></label><label class="f">ژمارەی مۆبایل<input id="dv-p" type="tel" dir="ltr" placeholder="0750 000 0000"></label></div><div class="c"><h3>کام پڕۆژە هی ئەوە؟</h3>' + checks([]) + '</div><button class="p" data-v="make">دروستی بکە</button>', true);
      else if (k === 'make') { var n = $('#dv-n').value.trim(), d = await fn({ name: n, company: $('#dv-c').value.trim(), phone: $('#dv-p').value, pids: picked() }); creds(n, d); }
      else if (k === 'pids') page(esc(dev(id).name), '<div class="c"><h3>کام پڕۆژە هی ئەوە؟</h3>' + checks(mine(id)) + '</div><button class="p" data-v="setp" data-id="' + esc(id) + '">پاشەکەوت</button>', true);
      else if (k === 'setp') { ok(await sb.rpc('dev_manage', { p_uid: id, p_pids: picked(), p_blocked: null })); await show(); }
      else if (k === 'block') { ok(await sb.rpc('dev_manage', { p_uid: id, p_pids: null, p_blocked: !dev(id).blocked })); await show(); }
      else if (k === 'pw') { if (b.dataset.sure) creds(dev(id).name, await fn({ action: 'password', uid: id })); else { b.dataset.sure = 1; b.textContent = 'دڵنیایت؟ کۆنەکە کار ناکات'; } }
      else if (k === 'yes' || k === 'no') { ok(await sb.rpc('dev_decide', { p_id: id, p_ok: k === 'yes', p_note: '' })); await show(); }
      else if (k === 'rules') return rules();
      else if (k[0] === 'r' && k !== 'r') {
        var c = b.closest('[data-p]'), pid = c.dataset.p, nu = function (q) { return Number(c.querySelector(q).value.replace(/[^0-9.]/g, '')) || 0; };
        if (k === 'rsave') { var am = nu('[data-am]'), hr = Math.round(nu('[data-hr]')), rt = c.querySelector('[data-rp]').value.trim(), rp = rt === '' ? null : nu('[data-rp]'); if (rp > 100 || (rt !== '' && !/\d/.test(rt))) throw { kurd: 'بەشی ڕاسڵ دەبێت لە 0 تا 100 بێت.' }; if (!(am > 0 && am <= 1e6) || !(hr >= 1 && hr <= 720)) throw { kurd: 'پارە دەبێت لە 0 زیاتر بێت، و ماوە لە 1 تا 720 کاتژمێر.' }; ok(await sb.rpc('set_reserve_rule', { p_pid: pid, p_amount: am, p_hours: hr, p_rasl: rp })); c.querySelector('[data-rs]').textContent = share(rp); if (window.RReserve) window.RReserve.clear(); b.textContent = 'پاشەکەوت کرا ✓'; }
        else if (k === 'rlink') linkBox(c, ok(await sb.rpc('project_link', { p_pid: pid, p_new: false })));
        else if (k === 'rnew') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'دڵنیایت؟ لینکە کۆنەکە کار ناکات'; } else linkBox(c, ok(await sb.rpc('project_link', { p_pid: pid, p_new: true }))); }
        else if (k === 'rcopy') { await navigator.clipboard.writeText(c._tx); b.textContent = 'کۆپی کرا ✓'; }
      }
      else if (k === 'copy') { await navigator.clipboard.writeText(st.tx); b.textContent = 'کۆپی کرا ✓'; }
    } catch (x) { err(x); }
    b.disabled = false;
  }
  window.RDevs = { open: function (c) { sb = c; show(); } };
  // a way in for project owners on the first screen and the sign-in screen
  var T = { ku: 'خاوەن پڕۆژەیت؟ لێرە بچۆ ژوورەوە', ar: 'مالك مشروع؟ سجّل الدخول هنا', en: 'Project owner? Sign in here', tr: 'Proje sahibi misiniz? Buradan girin' };
  function door() {
    var at = document.querySelector('#app a[href="#Register"]') || document.querySelector('a[href="#Register"]'); if (!at || document.getElementById('dv-door') || !/^#?(Welcome|Login)?$/.test(location.hash)) return;
    var l = 'ku'; try { l = localStorage.getItem('reg_lang') || 'ku'; } catch (e) { } var a = document.createElement('a'); a.id = 'dv-door'; a.href = 'dev.html'; a.textContent = T[l] || T.ku; a.style.cssText = 'display:flex;align-items:center;justify-content:center;min-height:44px;color:#173F63;font-weight:600;font-size:14px;text-decoration:underline'; at.parentNode.appendChild(a);
  }
  new MutationObserver(door).observe(document.body, { childList: true, subtree: true }); door();
})();
