/* The owner's private place (supabase/private_vault.sql). The page only shows what the database hands over:
   the owner needs the changing 6-digit code, an invited person sees one item until their time ends. */
(function () {
  var sb, me, team = [], st = {}, timer = 0, box = null;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var digits = function (s) { return String(s || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 0x6F0; }).replace(/\D/g, ''); };
  var TIMES = [[15, '15 خولەک'], [60, '1 کاتژمێر'], [180, '3 کاتژمێر'], [1440, '1 ڕۆژ'], [4320, '3 ڕۆژ'], [10080, '7 ڕۆژ'], [43200, '30 ڕۆژ']];
  var WHAT = { setup: 'دانانی کۆد', grant: 'ڕێگا درا', revoke: 'ڕێگا بڕدرا', read: 'خوێندییەوە' };
  function msg(e) {
    var x = String((e && e.message) || e || '');
    return /vault_locked|not allowed/.test(x) ? 'قفڵ بووە. کۆدەکە دووبارە بنووسە.' : /no_member/.test(x) ? 'ئەم کۆدی ئەندامە نەدۆزرایەوە.' : /time_over/.test(x) ? 'کاتەکە تەواو بووە.'
      : /invalid.*code|Invalid TOTP|mfa_verification/i.test(x) ? 'کۆدەکە هەڵەیە یان کاتی بەسەرچووە. کۆدی نوێ بنووسە.' : /rate|too many/i.test(x) ? 'زۆر هەوڵ درا. چەند خولەکێک چاوەڕێ بکە.'
      : /one_authenticator_only/.test(x) ? 'تەنها یەک ئەپی کۆد دەبێت هەبێت.' : /Failed to fetch|network/i.test(x) ? 'ئینتەرنێت نییە. دووبارە هەوڵ بدەرەوە.' : 'نەکرا: ' + x.slice(0, 120);
  }
  function ok(r) { if (r.error) throw r.error; return r.data; }
  function rpc(n, a) { return sb.rpc(n, a).then(ok); }
  var css = document.createElement('style');
  css.textContent = '#rvault{position:fixed;inset:0;z-index:9500;background:#F5F8FB;color:#172B3A;overflow:auto;direction:rtl;font:15px/1.7 Inter,"Noto Sans Arabic",system-ui,sans-serif}#rvault .in{max-width:640px;margin:0 auto;padding:0 14px 40px;display:grid;gap:12px}' +
    '#rvault .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;background:#102B46;color:#fff;margin:0 -14px;padding:calc(8px + env(safe-area-inset-top)) 14px 8px}#rvault .hd b{flex:1;font-size:16px}#rvault .hd img{border-radius:9px;display:block}' +
    '#rvault button,#rvault a.b{font:600 14px Inter,"Noto Sans Arabic",system-ui,sans-serif;min-height:44px;border-radius:10px;border:1px solid #DFE7EF;background:#fff;color:#173F63;padding:0 14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}#rvault .p,#rvault a.b.p{background:#173F63;color:#fff;border-color:#173F63}#rvault .r{color:#B42318}' +
    '#rvault .c{background:#fff;border:1px solid #DFE7EF;border-radius:14px;padding:14px;display:grid;gap:10px;min-width:0}#rvault .c h3{margin:0;font-size:16px;overflow-wrap:anywhere}#rvault p{margin:0}#rvault .m{color:#5A6B7D;font-size:13px}#rvault .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
    '#rvault input,#rvault textarea,#rvault select{width:100%;box-sizing:border-box;font:16px Inter,"Noto Sans Arabic",system-ui,sans-serif;border:1px solid #C9D6E2;border-radius:10px;padding:10px 12px;min-height:46px;background:#fff;color:#172B3A}#rvault .code{direction:ltr;text-align:center;letter-spacing:.4em;font-size:26px;font-weight:700}' +
    '#rvault .tx{white-space:pre-wrap;overflow-wrap:anywhere}#rvault .err{color:#B42318;font-weight:600}#rvault .err:empty{display:none}#rvault code{direction:ltr;overflow-wrap:anywhere;background:#EAF1F7;border-radius:8px;padding:8px 10px;font-size:14px}#rvault .g{border-top:1px solid #EEF2F6;padding-top:8px;display:flex;align-items:center;gap:8px;justify-content:space-between}#rvault ol{margin:0;padding-inline-start:20px;display:grid;gap:6px}';
  document.head.appendChild(css);
  function page(title, body) {
    if (!box) {
      box = document.createElement('div'); box.id = 'rvault'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); document.body.appendChild(box); box.addEventListener('click', click);
      box.addEventListener('submit', function (e) { e.preventDefault(); });
      // six digits are in: go on by itself, no button needed
      box.addEventListener('input', function (e) { if (e.target.id !== 'v-c' || digits(e.target.value).length !== 6) return; var b = box.querySelector('[data-v=pin],[data-v=unlock]'); if (b && !b.disabled) { e.target.blur(); b.click(); } }); if (window.RBack) window.RBack.push('vault', function () { close(true); });
    }
    box.innerHTML = '<div class="in"><div class="hd"><img src="logo-mark.png" alt="" width="36" height="36"><b>' + title + '</b><button data-v="x">داخستن</button></div>' + body + '<p class="err" id="v-e" role="alert"></p></div>';
  }
  function err(e) { var o = box && box.querySelector('#v-e'); if (o) { o.textContent = msg(e); o.scrollIntoView({ block: 'nearest' }); } }
  function close(back) { clearInterval(timer); st = { shared: st.shared }; if (box) { box.remove(); box = null; } if (!back && window.RBack) window.RBack.done('vault'); }
  function left(ms) { var s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + ' ڕۆژ ' + h + ' کاتژمێر' : h ? h + ' کاتژمێر ' + m + ' خولەک' : m + ':' + ('0' + s % 60).slice(-2); }
  function tick(end, over) { clearInterval(timer); var f = function () { if (!box) return clearInterval(timer); var ms = end - Date.now(), o = box.querySelector('#v-t'); if (ms <= 0) { clearInterval(timer); over(); } else if (o) o.textContent = left(ms); }; f(); timer = setInterval(f, 1000); }
  // server time decides, whatever the phone's clock says
  var until = function (end, now) { return Date.now() + (new Date(end) - new Date(now)); };
  var CODE = '<input id="v-c" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="کۆدی 6 ژمارەیی" placeholder="••••••">';
  async function show() {
    try {
      page('شوێنی تایبەت', '<p class="m">چاوەڕێ بکە…</p>'); var s = await rpc('vault_status'); st.s = s.state;
      if (s.state === 'open') return list(s);
      if (s.state === 'locked') { page('شوێنی تایبەت 🔒', '<div class="c"><h3>قفڵە</h3><p>کۆدی 6 ژمارەیی لە ئەپی Passwords (یان Authenticator) بنووسە. کۆدەکە هەموو 30 چرکە دەگۆڕێت.</p>' + CODE + '<button class="p" data-v="unlock">کردنەوە</button></div>'); return; }
      if (s.state === 'broken') { page('شوێنی تایبەت 🔒', '<div class="c"><h3>بە تەواوی قفڵ کراوە</h3><p>ئەپی کۆد گۆڕدراوە یان یەکێکی تر زیاد کراوە، بۆیە بۆ پاراستنت داخرا. تەنها لە ناو داتابەیسەوە دەکرێتەوە.</p></div>'); return; }
      // a key that is already in the phone but not confirmed yet: ask for its code, do not make a new key
      if (s.state === 'off') { var w = ((ok(await sb.auth.mfa.listFactors()) || {}).all || []).filter(function (x) { return x.status !== 'verified' && (x.factor_type || 'totp') === 'totp'; })[0];
        if (w) { st.fid = w.id; return page('دانانی کۆد', '<div class="c"><h3>کۆدی 6 ژمارەیی بنووسە</h3><p>ئەپی Passwords بکەرەوە، <b dir="ltr">Rasl</b> دابگرە و 6 ژمارەکە لێرە بنووسە.</p>' + CODE + '<button class="p" data-v="pin">تەواو</button></div><div class="c"><p class="m">ئەگەر کلیلەکەت هێشتا نەخستووەتە ناو Passwords:</p><button data-v="enroll">کلیلی نوێ دروست بکە</button></div>'); } }
      if (s.state === 'off') return page('شوێنی تایبەت', '<div class="c"><h3>یەکەم جار: کۆدی خۆت دابنێ</h3><ol><li>ئەم شوێنە بە کۆدێک دەکرێتەوە کە هەموو 30 چرکە خۆی دەگۆڕێت.</li><li>کۆدەکە تەنها لەسەر مۆبایلی خۆت دەردەکەوێت، لە ئەپی Passwords.</li><li>دوای 10 خولەک خۆی قفڵ دەبێتەوە.</li></ol><button class="p" data-v="enroll">دەستپێکردن</button></div>');
      page('شوێنی تایبەت', '<p>تەنها بۆ خاوەنی ئەپە.</p>');
    } catch (e) { err(e); }
  }
  async function enroll() {
    var f = ok(await sb.auth.mfa.listFactors()), all = f.all || [];
    for (var i = 0; i < all.length; i++) if (all[i].status !== 'verified') ok(await sb.auth.mfa.unenroll({ factorId: all[i].id }));
    var v = all.filter(function (x) { return x.status === 'verified'; })[0];
    if (v) { st.fid = v.id; return page('شوێنی تایبەت', '<div class="c"><p>کۆدی ئێستای ئەپی کۆدەکەت بنووسە.</p>' + CODE + '<button class="p" data-v="pin">تەواو</button></div>'); }
    var d = ok(await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Rasl Real Estate Global', issuer: 'Rasl Real Estate Global' })); st.fid = d.id;
st.key = d.totp.secret;
    page('دانانی کۆد', '<div class="c"><h3>1. شوێنێک لە Passwords دروست بکە</h3><ol><li>ئەپی Passwords بکەرەوە، <b dir="ltr">+</b> و <b dir="ltr">New Password</b> دابگرە.</li><li>ناو: <b dir="ltr">Rasl</b>، ‏<bdi>User Name</bdi>: <b dir="ltr">ibo</b>، ‏<bdi>Website</bdi>: <b dir="ltr">ibo-dotcom.github.io</b>، دوایی <b dir="ltr">Save</b>.</li></ol></div>' +
      '<div class="c"><h3>2. کلیلەکە کۆپی بکە</h3><button class="p" data-v="copy">کۆپی کلیل</button><p class="m">کلیلەکە شاراوەیە، بۆ پاراستنت. بە کەس مەدە.</p><ol><li>لە Passwords: ‏<b dir="ltr">Rasl</b>، دوایی <b dir="ltr">Edit</b>، دوایی <b dir="ltr">Set Up Code</b>.</li><li><b dir="ltr">Paste</b> بکە و <b dir="ltr">Use Setup Key</b> دابگرە.</li></ol><a class="b" href="' + esc(d.totp.uri) + '">یان ڕاستەوخۆ بیکەرەوە لە Passwords</a></div>' +
      '<div class="c"><h3>3. کۆدی 6 ژمارەیی بنووسە</h3>' + CODE + '<button class="p" data-v="pin">تەواو</button></div>');
  }
  async function verify() {
    var c = digits(box.querySelector('#v-c').value); if (c.length !== 6) throw 'invalid code';
    var id = st.fid; if (!id) { var f = ok(await sb.auth.mfa.listFactors()); id = ((f.totp || []).filter(function (x) { return x.status === 'verified'; })[0] || {}).id; }
    var ch = ok(await sb.auth.mfa.challenge({ factorId: id })); ok(await sb.auth.mfa.verify({ factorId: id, challengeId: ch.id, code: c }));
  }
  async function list(s) {
    var r = await Promise.all([sb.from('private_items').select('*').order('updated_at', { ascending: false }).then(ok), rpc('vault_grants'), sb.from('private_log').select('*').order('at', { ascending: false }).limit(20).then(ok)]);
    st.items = r[0] || []; st.grants = r[1] || []; st.log = r[2] || []; st.end = until(s.until, s.now);
    page('شوێنی تایبەت 🔓', '<div class="c"><div class="row" style="justify-content:space-between"><p>قفڵ دەبێتەوە دوای <b id="v-t" dir="ltr"></b></p><button data-v="lock">🔒 ئێستا قفڵی بکە</button></div></div><div class="row"><button class="p" data-v="new">+ نووسینی نوێ</button><button data-v="notes">دەفتەری تایبەت</button></div>' +
      (st.items.length ? '' : '<div class="c"><p>هێشتا هیچ نییە. «نووسینی نوێ» دابگرە.</p></div>') + st.items.map(function (i) {
        var g = st.grants.filter(function (x) { return x.item_id === i.id; });
        return '<div class="c"><h3>' + esc(i.title) + '</h3><div class="row"><button data-v="read" data-id="' + esc(i.id) + '">خوێندنەوە</button><button data-v="edit" data-id="' + esc(i.id) + '">دەستکاری</button><button class="p" data-v="share" data-id="' + esc(i.id) + '">ڕێگا بدە بە کەسێک</button></div>' +
          g.map(function (x) { return '<div class="g"><span><b>' + esc(x.name) + '</b> <span dir="ltr">' + esc(x.code) + '</span><br><span class="m">ماوە: ' + left(until(x.ends_at, s.now) - Date.now()) + '</span></span><button class="r" data-v="revoke" data-id="' + esc(x.id) + '">بڕینی ڕێگا</button></div>'; }).join('') + '</div>';
      }).join('') + (st.log.length ? '<div class="c"><h3>تۆمار</h3>' + st.log.map(function (l) { var w = team.filter(function (t) { return t.id === l.who; })[0]; return '<p class="m">' + esc(new Date(l.at).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })) + ' · ' + esc(WHAT[l.what] || l.what) + (l.item ? ' · ' + esc(l.item) : '') + (l.what === 'read' ? ' · ' + esc(w ? w.full_name + ' ' + w.code : 'ئەندام') : l.what === 'grant' ? ' · ' + esc(l.detail) : '') + '</p>'; }).join('') + '</div>' : ''));
    tick(st.end, show);
  }
  var item = function (id) { return (st.items || []).filter(function (x) { return x.id === id; })[0]; };
  function form(i) { page(i ? 'دەستکاری' : 'نووسینی نوێ', '<div class="c"><label>ناونیشان<input id="v-n" maxlength="200" value="' + esc(i ? i.title : '') + '"></label><label>نووسین<textarea id="v-b" rows="12" maxlength="60000">' + esc(i ? i.body : '') + '</textarea></label><div class="row"><button class="p" data-v="save" data-id="' + esc(i ? i.id : '') + '">پاشەکەوت</button><button data-v="back">گەڕانەوە</button>' + (i ? '<button class="r" data-v="del" data-id="' + esc(i.id) + '">سڕینەوە</button>' : '') + '</div></div>'); tick(st.end, show); }
  function share(i) {
    page('ڕێگای تایبەت', '<div class="c"><h3>' + esc(i.title) + '</h3><label>کێ؟ (کۆدی ئەندام)<input id="v-m" list="v-l" dir="ltr" autocapitalize="characters" autocomplete="off" placeholder="IBO-1-1"></label><datalist id="v-l">' + team.filter(function (t) { return t.id !== me.id; }).map(function (t) { return '<option value="' + esc(t.code) + '">' + esc([t.full_name, t.last_name].filter(Boolean).join(' ')) + '</option>'; }).join('') + '</datalist>' +
      '<label>بۆ چەند کات؟<select id="v-h">' + TIMES.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === 60 ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></label><p class="m">تەنها ئەم یەک نووسینە دەبینێت. کە کاتەکە تەواو بوو، یەکسەر لای ئەو قفڵ دەبێت.</p><div class="row"><button class="p" data-v="grant" data-id="' + esc(i.id) + '">ڕێگا بدە</button><button data-v="back">گەڕانەوە</button></div></div>'); tick(st.end, show);
  }
  async function guest(id) {
    if (!id) { var L = await rpc('vault_shared'); st.shared = L; page('ڕێگای تایبەت', L.length ? L.map(function (x) { return '<div class="c"><h3>' + esc(x.title) + '</h3><button class="p" data-v="gread" data-id="' + esc(x.item_id) + '">کردنەوە</button></div>'; }).join('') : '<div class="c"><p>🔒 ئێستا هیچ ڕێگایەکی کراوەت نییە.</p></div>'); return; }
    var d = await rpc('vault_read', { p_item: id }); page(esc(d.title), '<div class="c"><p class="m">ماوە: <b id="v-t" dir="ltr"></b></p><div class="tx">' + esc(d.body) + '</div></div>');
    var end = until(d.ends_at, d.now), over = function () { clearInterval(timer); page('🔒', '<div class="c"><h3>کاتەکەت تەواو بوو</h3><p>ئەم نووسینە قفڵ بووەتەوە.</p></div>'); };
    tick(end, over); clearInterval(st.poll); st.poll = setInterval(function () { if (!box || !box.querySelector('.tx')) return clearInterval(st.poll); rpc('vault_shared').then(function (L) { if (!L.some(function (x) { return x.item_id === id; })) { clearInterval(st.poll); over(); } }, function () { }); }, 15000);
  }
  async function click(e) {
    var b = e.target.closest('[data-v]'); if (!b || b.disabled) return; var k = b.dataset.v, id = b.dataset.id; if (k === 'x') return close();
    b.disabled = true; var o = box.querySelector('#v-e'); if (o) o.textContent = '';
    try {
      if (k === 'enroll') await enroll(); else if (k === 'copy') { await navigator.clipboard.writeText(st.key); b.textContent = 'کۆپی کرا ✓'; }
      else if (k === 'pin') { await verify(); await rpc('vault_pin'); await show(); } else if (k === 'unlock') { await verify(); await show(); }
      else if (k === 'lock') { await rpc('vault_lock'); await show(); } else if (k === 'back') await show(); else if (k === 'new') form(); else if (k === 'edit') form(item(id)); else if (k === 'share') share(item(id));
      else if (k === 'notes') { close(); setTimeout(function () { if (window.raslNotes) window.raslNotes(); }, 300); }
      else if (k === 'read') { var i = item(id); page(esc(i.title), '<div class="c"><div class="tx">' + esc(i.body) + '</div><button data-v="back">گەڕانەوە</button></div>'); tick(st.end, show); }
      else if (k === 'save') { var t = box.querySelector('#v-n').value.trim(), x = box.querySelector('#v-b').value; if (!t) { var w = box.querySelector('#v-e'); w.textContent = 'ناونیشانێک بنووسە.'; } else { var q = id ? sb.from('private_items').update({ title: t, body: x, updated_at: new Date().toISOString() }).eq('id', id) : sb.from('private_items').insert({ title: t, body: x }); ok(await q); await show(); } }
      else if (k === 'del') { if (b.dataset.sure) { ok(await sb.from('private_items').delete().eq('id', id)); await show(); } else { b.dataset.sure = 1; b.textContent = 'دڵنیایت؟ بۆ هەمیشە دەسڕێتەوە'; } }
      else if (k === 'grant') { await rpc('vault_grant', { p_item: id, p_code: box.querySelector('#v-m').value, p_minutes: +box.querySelector('#v-h').value }); await show(); }
      else if (k === 'revoke') { await rpc('vault_revoke', { p_grant: id }); await show(); } else if (k === 'gread') await guest(id);
    } catch (x) { err(x); }
    b.disabled = false;
  }
  window.RVault = {
    open: function (c, m, t) { sb = c; me = m; team = t || []; show(); },
    guest: function (c, m) { sb = c; me = m; guest().catch(err); },
    check: function (c, m, done) { if (!c || !m || m.role === 'owner') return; sb = c; me = m; c.rpc('vault_shared').then(function (r) { var n = (!r.error && Array.isArray(r.data)) ? r.data.length : 0; if (n !== window.RVault.n) { window.RVault.n = n; if (done) done(); } }, function () { }); },
    n: 0
  };
})();
