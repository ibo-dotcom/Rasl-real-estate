/* The country box on the sign-up and profile pages becomes a list of every country, in the app's language.
   The value saved stays the English name, as before ("Iraq"). */
(function () {
  var CC = 'IQ TR IR SY AE SA KW QA BH OM JO LB EG YE PS LY TN DZ MA SD MR SO DJ KM AF PK IN BD LK NP BT MV CN JP KR KP TW HK MO MN VN TH MY SG ID PH KH LA MM BN TL KZ UZ TM KG TJ AZ AM GE RU UA BY MD GB IE DE FR NL BE LU CH AT IT ES PT SE NO DK FI IS PL CZ SK HU RO BG GR CY MT SI HR BA RS ME MK AL XK EE LV LT MC SM VA LI AD US CA MX GT BZ SV HN NI CR PA CU DO HT JM TT BB BS LC VC GD AG DM KN PR CO VE EC PE BO CL AR UY PY BR GY SR AU NZ FJ PG SB VU WS TO KI TV NR PW FM MH ZA NG GH KE ET ER TZ UG RW BI CD CG CM GA GQ CF TD NE ML BF SN GM GN GW SL LR CI TG BJ CV ST AO ZM ZW MW MZ MG MU SC NA BW LS SZ SS'.split(' ');
  function names(l) { try { return new Intl.DisplayNames([l], { type: 'region' }); } catch (e) { return null; } }
  var en = names('en');
  function lang() { var l = document.documentElement.lang || ''; try { l = localStorage.getItem('reg_lang') || l; } catch (e) { } return { ku: 'ckb', ar: 'ar', tr: 'tr' }[l] || 'en'; }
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
