/* Buyer identity on every sale (name, phone, national ID card or passport, photos of the document and the face)
   and the link to the online contract. Used by the team-sale sheet (rasl-bridge.js), the Sales and Accounts
   pages (any element <div class="bx-sale" data-sale="SALE_ID">) and contract.html.
   The details are private: only the member who recorded the sale and the company owner see them;
   a buyer's own identity file is shown in full to the owner only. */
(function () {
  'use strict';
  if (window.RBuyer) return;

  // ---------- one Back for every layer opened on top of the app (phone/browser Back and the on-screen back buttons) ----------
  // Each layer adds one history step; Back closes the top layer only. A layer's close(fromBack) may return true to stay open
  // (it went one step back inside itself) and then keeps its history step.
  if (!window.RBack) window.RBack = (function () {
    var stack = [], skip = 0, after = null;
    function idx(id) { for (var i = 0; i < stack.length; i++) if (stack[i].id === id) return i; return -1; }
    function push(id, close) { if (idx(id) >= 0) return; stack.push({ id: id, close: close }); try { history.pushState({ rov: id }, '', location.href); } catch (e) { } }
    function done(id) { var i = idx(id); if (i < 0) return; stack.splice(i, 1); skip++; try { history.back(); } catch (e) { skip--; } }
    function swap(oldId, id, close) { var i = idx(oldId); if (i < 0) return push(id, close); stack[i] = { id: id, close: close }; if (i === stack.length - 1) { try { history.replaceState({ rov: id }, '', location.href); } catch (e) { } } }
    function closeAll(then) {
      var n = stack.length, s = stack.splice(0); s.reverse().forEach(function (x) { try { x.close(true, true); } catch (e) { } });
      if (!n) { if (then) then(); return; }
      skip++; after = then || null;
      // a Back step can land inside a framed page and never report here: carry on without it
      setTimeout(function () { if (then && after === then) { after = null; if (skip > 0) skip--; then(); } }, 700);
      try { history.go(-n); } catch (e) { skip--; if (then) then(); }
    }
    window.addEventListener('popstate', function () {
      if (skip > 0) { skip--; if (!skip && after) { var f = after; after = null; setTimeout(f, 0); } return; }
      var top = stack[stack.length - 1]; if (!top) return;
      var stay = false; try { stay = top.close(true) === true; } catch (e) { }
      if (stay) { try { history.pushState({ rov: top.id }, '', location.href); } catch (e) { } } else stack.pop();
    });
    return { push: push, done: done, swap: swap, closeAll: closeAll, clear: function () { stack.splice(0).reverse().forEach(function (x) { try { x.close(true, true); } catch (e) { } }); }, has: function (id) { return idx(id) >= 0; }, size: function () { return stack.length; } };
  })();
  var BACK_SVG = '<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true"><path d="M8 4l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  window.RBackButton = function (attrs) { return '<button type="button" class="rb-back" aria-label="گەڕانەوە" ' + (attrs || '') + '>' + BACK_SVG + '<span>گەڕانەوە</span></button>'; };
  var SB_URL = 'https://wmdegnafpgzhnpplnxqo.supabase.co', SB_KEY = 'sb_publishable_dxpf26f9ouYPLBDryIahKQ_53ZWlSIa';
  var sb = null;
  function client() { if (!sb && window.supabase) { try { sb = window.supabase.createClient(SB_URL, SB_KEY); } catch (e) { } } return sb; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(root, id) { return root.querySelector('#' + id); }
  var DOC = { national_id: 'کارتی نیشتمانی', passport: 'پاسپۆرت' };
  function docLabel(t) { return DOC[t] || 'بەڵگەنامە'; }
  function errText(e) {
    var x = String((e && e.message) || e || '');
    return /buyer_name_required/.test(x) ? 'ناوی تەواوی کڕیار بنووسە.' : /buyer_doc_required/.test(x) ? 'ژمارەی کارتی نیشتمانی یان پاسپۆرت بنووسە.'
      : /contract_signed/.test(x) ? 'گرێبەستەکە واژۆ کراوە؛ تەنها خاوەن دەتوانێت بیگۆڕێت.' : /not allowed/.test(x) ? 'ڕێگەت پێ نەدراوە.'
      : /buyer_has_no_identity/.test(x) ? 'ئەم کڕیارە هێشتا ناسنامەی نەناردووە. زانیارییەکان بنووسە.' : /frozen/.test(x) ? 'هەژمارەکەت ڕاگیراوە.'
      : /Failed to fetch|NetworkError|network/i.test(x) ? 'ئینتەرنێت نییە، دووبارە هەوڵ بدەوە.' : 'نەکرا: ' + x.slice(0, 120);
  }
  function normPhone(p) { var d = String(p || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 0x6F0; }).replace(/\D/g, '').replace(/^00/, ''); if (d.charAt(0) === '0') d = '964' + d.slice(1); if (/^7\d{9}$/.test(d)) d = '964' + d; return d; }

  var css = document.createElement('style');
  css.textContent =
    '.bx [hidden],.bx[hidden],#bxs [hidden]{display:none!important}' +
    '.rb-hd{position:sticky;top:-16px;z-index:3;display:flex;align-items:center;gap:10px;margin:-16px -16px 8px;padding:10px 12px;background:#fff;border-bottom:1px solid #EEF2F6;border-radius:18px 18px 0 0}' +
    '.rb-hd b{font-size:16px;color:#102B46;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.rb-back{display:inline-flex;align-items:center;gap:6px;flex-shrink:0;min-height:42px;padding:0 14px 0 10px;border-radius:10px;border:1px solid #DFE7EF;background:#fff;color:#102B46;font:700 15px Inter,"Noto Sans Arabic",system-ui,sans-serif;cursor:pointer}' +
    '.rb-back svg{flex-shrink:0}' +
    '#bxs .bx{margin-top:4px}#bxs .bx .bx-h{display:none}' +
    '.bx{margin-top:12px;padding:12px;border:1px solid #DFE7EF;border-radius:12px;background:#FAFCFE;direction:rtl}' +
    '.bx .bx-h{font-weight:700;color:#102B46;font-size:15px;display:flex;align-items:center;gap:6px}.bx .bx-s{color:#718096;font-size:12px;line-height:1.6;margin-top:2px}' +
    '.bx label{display:block;margin:10px 0 4px;font-weight:600;font-size:13px;color:#172B3A}' +
    '.bx input[type=text],.bx input[type=tel],.bx input[type=date],.bx input:not([type]){width:100%;box-sizing:border-box;min-height:44px;border:1px solid #DFE7EF;border-radius:10px;padding:0 12px;font:inherit;font-size:16px;background:#fff;color:#172B3A}' +
    '.bx .bx-ch{display:flex;gap:6px}.bx .bx-ch button{flex:1;min-height:42px;border-radius:10px;border:1px solid #DFE7EF;background:#fff;font:600 13px inherit;cursor:pointer;color:#172B3A}.bx .bx-ch button.on{background:#173F63;color:#fff;border-color:#173F63}' +
    '.bx .bx-k{margin-top:8px;padding:10px;border-radius:10px;background:#EEF4FA;font-size:13px;line-height:1.7;color:#172B3A}.bx .bx-k.bad{background:#FDF1F0;color:#B42318}' +
    '.bx .bx-use{display:flex;align-items:flex-start;gap:8px;margin:6px 0 0;font-weight:600}.bx .bx-use input,#rbs .bx .bx-use input{width:20px!important;height:20px!important;min-height:0!important;padding:0!important;margin:2px 0 0;flex-shrink:0}' +
    '#rbs .bx .bx-tile input{position:absolute;inset:0;width:100%;height:100%;min-height:0;padding:0;border:0}' +
    '.bx .bx-ph{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    '.bx .bx-tile{position:relative;margin:0;aspect-ratio:4/3;border:1.5px dashed #C9D6E3;border-radius:10px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11.5px;font-weight:600;color:#3D5166;cursor:pointer;overflow:hidden;text-align:center}' +
    '.bx .bx-tile input{position:absolute;inset:0;opacity:0;cursor:pointer}.bx .bx-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.bx .bx-tile b{font-size:20px}.bx .bx-tile.has{border-style:solid;border-color:#1E7A4C}' +
    '.bx .bx-tile.has span{position:absolute;bottom:0;left:0;right:0;background:#102B46cc;color:#fff;padding:2px}' +
    '.bx small{display:block;color:#718096;font-size:12px;line-height:1.6;margin-top:6px}' +
    '.bx-line{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;font-size:12px;color:#3D5166}' +
    '.bx-line .bx-who{min-width:0;overflow-wrap:anywhere;flex-basis:100%}.bx-line .bx-doc{white-space:nowrap}.bx-line .bx-warn{color:#B54708;font-weight:600}' +
    '.bx-line button{height:32px;padding:0 10px;border-radius:8px;border:1px solid #C9D6E3;background:#fff;color:#173F63;font:600 12px Inter,"Noto Sans Arabic",system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
    '.bx-line button.go{background:#173F63;color:#fff;border-color:#173F63}.bx-line button.ok{border-color:#1E7A4C;color:#1E7A4C}' +
    '#bxs{position:fixed;inset:0;z-index:9200;display:none;align-items:flex-end;justify-content:center;background:rgba(16,43,70,.45)}#bxs.on{display:flex}' +
    '#bxs .p{width:100%;max-width:560px;max-height:88vh;max-height:calc(100dvh - env(safe-area-inset-top) - 24px);overflow:auto;background:#fff;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));font:14px Inter,"Noto Sans Arabic",system-ui,sans-serif;color:#172B3A;direction:rtl;box-sizing:border-box}' +
    '#bxs h3{margin:0 0 4px;color:#102B46;font-size:17px}#bxs .kv{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;font-size:14px;margin-top:10px}#bxs .kv span{color:#718096}#bxs .kv b{font-weight:600;overflow-wrap:anywhere}' +
    '#bxs .ph{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}#bxs .ph a{display:flex;flex-direction:column;gap:4px;font-size:11px;color:#718096;text-decoration:none;text-align:center}#bxs .ph img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;border:1px solid #DFE7EF;background:#F5F8FB}' +
    '#bxs .row{display:flex;gap:8px;margin-top:14px}#bxs .row button{flex:1;min-height:46px;border-radius:12px;border:1px solid #DFE7EF;background:#fff;font:600 15px inherit;cursor:pointer;color:#172B3A}#bxs .row .go{background:#173F63;color:#fff;border-color:#173F63}' +
    '#bxs .m{min-height:18px;margin-top:8px;font-size:13px;color:#B42318}#bxs .m.ok{color:#1E7A4C}#bxs .note{font-size:12px;color:#718096;line-height:1.6;margin-top:8px}' +
    '#bxc{position:fixed;inset:0;z-index:9300;display:none;flex-direction:column;background:#F5F8FB}#bxc.on{display:flex}#bxc iframe{flex:1;width:100%;border:0;background:#fff}';
  document.head.appendChild(css);

  // ---------- photos: resized on the phone before upload ----------
  function shrink(file, max) {
    return new Promise(function (ok, no) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, (max || 1600) / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok(b) : no(new Error('image')); }, 'image/jpeg', 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('image')); };
      img.src = url;
    });
  }
  async function upload(c, uid, saleId, kind, blob) {
    var path = uid + '/buyer-' + String(saleId).slice(0, 8) + '-' + kind + '-' + Date.now().toString(36) + '.jpg';
    var r = await c.storage.from('kyc').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    if (r.error) throw r.error; return path;
  }
  async function signed(paths) {
    var c = client(), out = {}; paths = paths.filter(Boolean); if (!c || !paths.length) return out;
    try { var r = await c.storage.from('kyc').createSignedUrls(paths, 3600); (r.data || []).forEach(function (x) { if (x.signedUrl) out[x.path] = x.signedUrl; }); } catch (e) { }
    return out;
  }

  // ---------- the buyer form ----------
  function section(o) {
    o = o || {}; var v = o.value || {}, t = v.doc_type === 'passport' ? 'passport' : 'national_id';
    return '<div class="bx" data-bx-form="1"><div class="bx-h">🪪 زانیاری کڕیار</div><div class="bx-s">بۆ گرێبەست پێویستە. تەنها تۆ و خاوەنی کۆمپانیا دەیبینن.</div>' +
      '<div class="bx-k" data-bx="k" hidden></div>' +
      '<div data-bx="f">' +
      '<label for="bx_n">ناوی تەواوی کڕیار (وەک ناو بەڵگەنامە)</label><input id="bx_n" type="text" autocomplete="off" value="' + esc(v.name) + '">' +
      '<label for="bx_p">مۆبایلی کڕیار</label><input id="bx_p" type="tel" inputmode="tel" dir="ltr" autocomplete="off" placeholder="0750 123 4567" value="' + esc(v.phone) + '">' +
      '<label>جۆری بەڵگەنامە</label><div class="bx-ch" data-bx="t"><button type="button" data-bt="national_id" class="' + (t === 'national_id' ? 'on' : '') + '">🪪 کارتی نیشتمانی</button><button type="button" data-bt="passport" class="' + (t === 'passport' ? 'on' : '') + '">🛂 پاسپۆرت</button></div>' +
      '<label for="bx_d" data-bx="dl">ژمارەی ' + docLabel(t) + '</label><input id="bx_d" type="text" dir="ltr" autocomplete="off" autocapitalize="characters" value="' + esc(v.doc_number) + '">' +
      '<label for="bx_a">ناونیشان (بە ئارەزوو)</label><input id="bx_a" type="text" autocomplete="off" value="' + esc(v.address) + '">' +
      '<label>وێنەکان</label><div class="bx-ph">' +
      tile('front', 'ڕووی پێشەوە', '🪪') + tile('back', 'ڕووی پشتەوە', '🔄', t === 'passport') + tile('face', 'ڕووخسار', '🙂') +
      '</div><small>پاسپۆرت: لاپەڕەی وێنەکە بەسە. کارتی نیشتمانی: پێشەوە و پشتەوە. ڕووخسار: وێنەیەکی ڕوون بە ڕووناکی باش.' + (o.edit ? ' ئەگەر وێنەی نوێ دانەنێیت، وێنەکانی پێشوو دەمێننەوە.' : '') + '</small>' +
      '</div></div>';
  }
  function tile(k, label, icon, hide) {
    return '<label class="bx-tile" data-tile="' + k + '"' + (hide ? ' hidden' : '') + '><input type="file" accept="image/*"' + (k === 'face' ? ' capture="user"' : '') + ' data-ph="' + k + '" aria-label="' + esc(label) + '"><b>' + icon + '</b><span>' + esc(label) + '</span></label>';
  }

  // Wires a form made by section(). codeInput: the buyer member code field (optional) for the identity on file.
  function bind(root, codeInput) {
    var on0 = root.querySelector('[data-bt].on'), blobs = {}, type = on0 ? on0.getAttribute('data-bt') : 'national_id';
    var kyc = null, useKyc = false, timer = 0, seq = 0;
    var box = root.querySelector('[data-bx="k"]'), form = root.querySelector('[data-bx="f"]');
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bt]'); if (!b || !root.contains(b)) return;
      type = b.getAttribute('data-bt');
      [].forEach.call(root.querySelectorAll('[data-bt]'), function (x) { x.classList.toggle('on', x === b); });
      root.querySelector('[data-bx="dl"]').textContent = 'ژمارەی ' + docLabel(type);
      root.querySelector('[data-tile="back"]').hidden = type === 'passport';
      if (type === 'passport') { delete blobs.back; resetTile('back'); }
    });
    root.addEventListener('change', async function (e) {
      var inp = e.target.closest('[data-ph]'); if (!inp) { if (e.target.id === 'bx_use') { useKyc = e.target.checked; form.hidden = useKyc; } return; }
      var k = inp.getAttribute('data-ph'), f = inp.files && inp.files[0]; if (!f) return;
      var t = root.querySelector('[data-tile="' + k + '"]');
      try {
        var b = await shrink(f, 1600); blobs[k] = b;
        var old = t.querySelector('img'); if (old) { URL.revokeObjectURL(old.src); old.remove(); }
        var im = document.createElement('img'); im.alt = ''; im.src = URL.createObjectURL(b); t.insertBefore(im, t.firstChild); t.classList.add('has');
      } catch (x) { alert('ئەم وێنەیە نەکرایەوە. وێنەیەکی تر هەڵبژێرە.'); }
    });
    function resetTile(k) { var t = root.querySelector('[data-tile="' + k + '"]'); if (!t) return; var im = t.querySelector('img'); if (im) { URL.revokeObjectURL(im.src); im.remove(); } t.classList.remove('has'); var i = t.querySelector('input'); if (i) i.value = ''; }
    async function lookup() {
      var code = String(codeInput.value || '').trim(), my = ++seq;
      if (code.length < 3) { box.hidden = true; kyc = null; useKyc = false; form.hidden = false; return; }
      var c = client(); if (!c) return;
      try {
        var r = await c.rpc('buyer_lookup', { p_code: code }); if (my !== seq) return;
        var x = (r.data || [])[0];
        if (!x) { kyc = null; useKyc = false; form.hidden = false; box.className = 'bx-k bad'; box.hidden = false; box.textContent = 'هیچ ئەندامێک ئەم کۆدەی نییە.'; return; }
        kyc = x; box.className = 'bx-k'; box.hidden = false;
        var has = x.kyc_status === 'approved' || x.kyc_status === 'pending';
        var st = x.kyc_status === 'approved' ? '✓ ناسنامەی پەسەندکراوە' : x.kyc_status === 'pending' ? '⏳ ناسنامەی چاوەڕێی پشکنینە' : x.kyc_status === 'rejected' ? 'ناسنامەکەی پەسەند نەکرا' : 'هێشتا ناسنامەی نەناردووە';
        box.innerHTML = '👤 <b dir="ltr">' + esc(x.code) + '</b> · ' + esc(x.legal_name || x.name) + '<br><span style="color:#3D5166">' + esc(st) + (x.doc_tail ? ' · ' + esc(docLabel(x.doc_type)) + ' <span dir="ltr">••••' + esc(x.doc_tail) + '</span>' : '') + '</span>' +
          (has ? '<label class="bx-use"><input type="checkbox" id="bx_use"' + (x.kyc_status === 'approved' ? ' checked' : '') + '> ناسنامەکەی خۆی بەکاربهێنە (پێویست بە نووسین ناکات)</label>' : '');
        useKyc = has && x.kyc_status === 'approved'; form.hidden = useKyc;
        var n = $(root, 'bx_n'); if (n && !n.value && (x.legal_name || x.name)) n.value = x.legal_name || x.name;
      } catch (e) { }
    }
    if (codeInput) { codeInput.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(lookup, 450); }); if (codeInput.value) lookup(); }
    return {
      // returns {err} or {useKyc, name, phone, doc_type, doc_number, address, blobs}
      collect: function () {
        if (useKyc) return { useKyc: true };
        var v = function (id) { var el = $(root, id); return el ? String(el.value || '').trim() : ''; };
        var d = { useKyc: false, name: v('bx_n'), phone: v('bx_p'), doc_type: type, doc_number: v('bx_d').toUpperCase(), address: v('bx_a'), blobs: blobs };
        if (d.name.length < 3) return { err: 'ناوی تەواوی کڕیار بنووسە (وەک ناو بەڵگەنامە).' };
        if (d.doc_number.length < 3) return { err: 'ژمارەی ' + docLabel(type) + 'ی کڕیار بنووسە.' };
        if (d.phone && normPhone(d.phone).length < 9) return { err: 'ژمارەی مۆبایلی کڕیار دروست نییە.' };
        return d;
      },
      save: function (saleId, d) { return save(saleId, d); }
    };
  }

  async function save(saleId, d) {
    var c = client(); if (!c) throw new Error('Failed to fetch');
    var s = await c.auth.getSession(); var uid = s.data && s.data.session && s.data.session.user.id; if (!uid) throw new Error('not allowed');
    if (d.useKyc) { var k = await c.rpc('sale_buyer_use_kyc', { p_sale: saleId }); if (k.error) throw k.error; delete cache[saleId]; return; }
    var b = d.blobs || {}, p = {};
    for (var key of ['front', 'back', 'face']) if (b[key]) p[key] = await upload(c, uid, saleId, key, b[key]);
    var r = await c.rpc('sale_buyer_save', {
      p_sale: saleId, p_name: d.name, p_phone: d.phone || '', p_doc_type: d.doc_type, p_doc_number: d.doc_number,
      p_birth: null, p_address: d.address || '', p_front: p.front || null, p_back: d.doc_type === 'passport' ? '' : (p.back || null), p_face: p.face || null
    });
    if (r.error) throw r.error;
    delete cache[saleId];
  }

  // ---------- sale rows: "<div class="bx-sale" data-sale="ID">" gets the buyer line and buttons ----------
  var cache = {}, pend = {}, busy = false, owner = null;
  async function fetchRows(ids) {
    var c = client(); if (!c || !ids.length) return;
    try {
      var r = await c.rpc('sale_buyer_list', { p_ids: ids });
      ids.forEach(function (id) { cache[id] = { none: true, t: Date.now() }; });
      (r.data || []).forEach(function (x) { cache[x.sale_id] = { b: x.buyer || {}, cs: x.contract_status, has: x.has_form, mine: x.mine, t: Date.now() }; });
    } catch (e) { }
  }
  function lineHtml(id, x) {
    if (!x || x.none) return '';
    var b = x.b || {}, named = (b.source === 'form' || b.source === 'kyc') && !!b.name, signed = x.cs === 'signed';
    var who = named ? '👤 <b>' + esc(b.name) + '</b>' + (b.doc_number ? ' <span class="bx-doc">· ' + esc(docLabel(b.doc_type)) + ' <span dir="ltr">' + esc(b.doc_number) + '</span></span>' : '') : '<span class="bx-warn">⚠ زانیاری کڕیار نییە' + (b.code ? ' (' + esc(b.code) + ')' : '') + '</span>';
    var can = x.mine || owner;
    var btns = (named ? '<button type="button" data-bx-info="' + esc(id) + '">🪪 کڕیار</button>' : (can ? '<button type="button" class="go" data-bx-edit="' + esc(id) + '">＋ زانیاری کڕیار</button>' : '')) +
      (can ? '<button type="button" class="' + (signed ? 'ok' : '') + '" data-bx-ct="' + esc(id) + '">📄 گرێبەست' + (signed ? ' ✓' : '') + '</button>' : '');
    return '<span class="bx-who">' + who + '</span>' + btns;
  }
  function paint(el) {
    var id = el.getAttribute('data-sale'), x = cache[id]; if (!x) return false;
    var h = lineHtml(id, x); if (el.getAttribute('data-h') === h) return true;
    el.className = 'bx-sale bx-line'; el.innerHTML = h; el.setAttribute('data-h', h); return true;
  }
  async function scan() {
    var els = document.querySelectorAll('.bx-sale[data-sale]'); if (!els.length) return;
    var need = [];
    [].forEach.call(els, function (el) { var id = el.getAttribute('data-sale'); var x = cache[id]; if (!x || Date.now() - x.t > 60000) { if (!pend[id]) need.push(id); } if (x) paint(el); });
    if (!need.length || busy) return;
    busy = true; need.forEach(function (id) { pend[id] = 1; });
    if (owner === null) owner = await isOwner();
    await fetchRows(need);
    need.forEach(function (id) { delete pend[id]; }); busy = false;
    [].forEach.call(document.querySelectorAll('.bx-sale[data-sale]'), paint);
  }
  async function isOwner() {
    var c = client(); if (!c) return false;
    try { var s = await c.auth.getSession(); var uid = s.data && s.data.session && s.data.session.user.id; if (!uid) return false; var r = await c.from('profiles').select('role').eq('id', uid).maybeSingle(); return !!(r.data && r.data.role === 'owner'); } catch (e) { return false; }
  }
  var mt = 0;
  new MutationObserver(function () { clearTimeout(mt); mt = setTimeout(scan, 30); [].forEach.call(document.querySelectorAll('.bx-sale[data-sale]:not(.bx-line)'), paint); })
    .observe(document.documentElement, { childList: true, subtree: true });

  // ---------- sheets ----------
  var sheet = null;
  function openSheet(html, title) {
    if (!sheet) { sheet = document.createElement('div'); sheet.id = 'bxs'; sheet.addEventListener('click', function (e) { if (e.target === sheet || e.target.closest('[data-bx-x]')) close(); }); document.body.appendChild(sheet); }
    sheet.innerHTML = '<div class="p" role="dialog" aria-modal="true" aria-label="' + esc(title || 'زانیاری کڕیار') + '"><div class="rb-hd">' + window.RBackButton('data-bx-x="1"') + '<b>' + esc(title || '🪪 زانیاری کڕیار') + '</b></div>' + html + '</div>';
    sheet.classList.add('on'); window.RBack.push('bxs', function () { shut(); }); return sheet.firstChild;
  }
  function shut() { if (sheet) { sheet.classList.remove('on'); sheet.innerHTML = ''; } }
  function close() { if (sheet && sheet.classList.contains('on')) { shut(); window.RBack.done('bxs'); } }

  async function info(id) {
    var p = openSheet('<div class="note">چاوەڕێ بکە…</div>');
    var c = client(); await fetchRows([id]); var x = cache[id] || {}, b = x.b || {};
    if (owner === null) owner = await isOwner();
    var urls = await signed([b.front, b.back, b.face]);
    var im = function (k, l) { var u = urls[b[k]]; return b[k] ? '<a href="' + esc(u || '#') + '" target="_blank" rel="noopener">' + (u ? '<img src="' + esc(u) + '" alt="' + esc(l) + '">' : '<img alt="">') + esc(l) + '</a>' : ''; };
    var src = b.source === 'kyc' ? 'لە ناسنامەی خودی کڕیارەوە (ئەندام ' + esc(b.code) + ')' + (b.kyc_status === 'approved' ? ' · پەسەندکراوە' : b.kyc_status === 'pending' ? ' · چاوەڕێی پشکنین' : '') : b.source === 'form' ? 'فرۆشیار نووسیویەتی' : '';
    var can = (x.mine || owner) && (owner || x.cs !== 'signed');
    var hd = p.querySelector('.rb-hd'); p.innerHTML = ''; p.appendChild(hd); p.insertAdjacentHTML('beforeend', (src ? '<div class="note">' + src + '</div>' : '') +
      '<div class="kv"><span>ناو</span><b>' + esc(b.name || '—') + '</b>' +
      '<span>' + esc(docLabel(b.doc_type)) + '</span><b dir="ltr" style="text-align:right">' + esc(b.doc_number || '—') + '</b>' +
      (b.phone ? '<span>مۆبایل</span><b dir="ltr" style="text-align:right">' + esc(b.phone) + '</b>' : '') +
      (b.address ? '<span>ناونیشان</span><b>' + esc(b.address) + '</b>' : '') +
      (b.code ? '<span>کۆدی ئەندام</span><b dir="ltr" style="text-align:right">' + esc(b.code) + '</b>' : '') + '</div>' +
      ((b.front || b.back || b.face) ? '<div class="ph">' + im('front', 'ڕووی پێشەوە') + im('back', 'ڕووی پشتەوە') + im('face', 'ڕووخسار') + '</div>' : '') +
      (b.masked ? '<div class="note">ژمارە و وێنەکانی ناسنامەی ئەندام تەنها بۆ خاوەنی کۆمپانیا دەردەکەون.</div>' : '') +
      '<div class="row"><button type="button" data-bx-x="1">داخستن</button>' + (can ? '<button type="button" data-bx-edit="' + esc(id) + '">✏️ دەستکاری</button>' : '') + '<button type="button" class="go" data-bx-ct="' + esc(id) + '">📄 گرێبەست</button></div>');
  }

  async function edit(id, done) {
    await fetchRows([id]); var x = cache[id] || {}, b = x.b || {};
    var val = b.source === 'form' ? b : { name: b.name };
    var p = openSheet(section({ value: val, edit: b.source === 'form' }) + '<div class="m" data-bx="m"></div><div class="row"><button type="button" data-bx-x="1">داخستن</button><button type="button" class="go" data-bx-save="1">پاشەکەوتکردن</button></div>', '✏️ زانیاری کڕیار');
    var form = p.querySelector('.bx');
    // when the buyer member has an identity on file, offer it
    var fake = { value: b.code || '', addEventListener: function () { } };
    var ctl = bind(form, b.code ? fake : null);
    p.querySelector('[data-bx-save]').onclick = async function () {
      var m = p.querySelector('[data-bx="m"]'), d = ctl.collect(); m.className = 'm';
      if (d.err) { m.textContent = d.err; return; }
      this.disabled = true; m.textContent = 'چاوەڕێ بکە…';
      try { await save(id, d); m.className = 'm ok'; m.textContent = '✓ پاشەکەوت کرا.'; delete cache[id]; await fetchRows([id]); [].forEach.call(document.querySelectorAll('.bx-sale[data-sale="' + id + '"]'), paint); setTimeout(function () { close(); if (done) done(); }, 600); }
      catch (e) { this.disabled = false; m.textContent = errText(e); }
    };
  }

  // the contract opens over the app; contract.html runs on its own too
  var cbox = null;
  function ctShut(sale) { if (!cbox) return; cbox.classList.remove('on'); cbox.innerHTML = ''; document.body.style.overflow = ''; if (sale) { delete cache[sale]; scan(); } }
  function contract(id) {
    var url = new URL('contract.html', location.href.split('#')[0]); url.search = '?sale=' + encodeURIComponent(id) + '&embed=1';
    if (!cbox) { cbox = document.createElement('div'); cbox.id = 'bxc'; cbox.setAttribute('role', 'dialog'); cbox.setAttribute('aria-label', 'Contract'); document.body.appendChild(cbox); }
    cbox.innerHTML = '<iframe title="گرێبەست" src="' + esc(url.href) + '" allow="clipboard-write"></iframe>'; cbox.classList.add('on'); document.body.style.overflow = 'hidden';
    var onBack = function () { ctShut(id); };
    if (sheet && sheet.classList.contains('on')) { shut(); window.RBack.swap('bxs', 'bxc', onBack); } else window.RBack.push('bxc', onBack);
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return; var d = e.data || {};
    if (d.type === 'rbx-contract-close' && cbox && cbox.classList.contains('on')) { ctShut(d.sale); window.RBack.done('bxc'); }
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-bx-info],[data-bx-edit],[data-bx-ct]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.hasAttribute('data-bx-info')) info(t.getAttribute('data-bx-info'));
    else if (t.hasAttribute('data-bx-edit')) edit(t.getAttribute('data-bx-edit'));
    else contract(t.getAttribute('data-bx-ct'));
  }, true);

  window.RBuyer = { section: section, bind: bind, save: save, errText: errText, docLabel: docLabel, info: info, edit: edit, contract: contract, client: client, signed: signed, normPhone: normPhone, esc: esc, refresh: function (id) { if (id) delete cache[id]; else cache = {}; scan(); } };
})();
