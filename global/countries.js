/* The country box on the sign-up and profile pages becomes a list of every country, in the app's language.
   The value saved stays the English name, as before ("Iraq"). */
(function () {
  var CC = window.RCountries; // the list is in cross.js
  function names(l) { try { return new Intl.DisplayNames([l], { type: 'region' }); } catch (e) { return null; } }
  var en = names('en');
  function lang() { var l = document.documentElement.lang || ''; try { l = localStorage.getItem('reg_lang') || l; } catch (e) { } return { ku: 'ckb', ar: 'ar', tr: 'tr', de: 'de' }[l] || 'en'; }
  function make(el) {
    if (!el || el.tagName !== 'INPUT' || !en) return;
    var l = lang(), nm = names(l) || en; if (l === 'ckb' && nm.resolvedOptions().locale.indexOf('ckb') !== 0) nm = names('ar') || en; // phones without Kurdish names
    var s = document.createElement('select'), cur = el.value.trim(), hit = false;
    s.id = el.id; s.style.cssText = el.style.cssText; s.setAttribute('autocomplete', 'country-name');
    var row = function (v, t) { var o = document.createElement('option'); o.value = v; o.textContent = t; if (v.toLowerCase() === cur.toLowerCase()) { o.selected = true; hit = true; } s.appendChild(o); };
    var list = CC.map(function (c) { var t = nm.of(c); return { v: en.of(c), t: t && t !== c ? t : en.of(c), top: c === 'IQ' }; });
    list.sort(function (a, b) { return a.top ? -1 : b.top ? 1 : a.t.localeCompare(b.t, l); });
    if (!cur) row('', '—');
    list.forEach(function (x) { row(x.v, x.t); });
    if (cur && !hit) { var o = document.createElement('option'); o.value = o.textContent = cur; o.selected = true; s.insertBefore(o, s.firstChild); }
    el.replaceWith(s);
  }
  var run = function () { make(document.getElementById('country')); make(document.getElementById('pf_country')); };
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); run();
})();
