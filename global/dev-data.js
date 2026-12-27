/* Project owners (developers): what their page (dev.html) and the app owner's list (devs.js) share.
   Projects, floors and units are read exactly as the projects app reads them (rasl/index.html, bldPlans / bldFloor). */
(function () {
  var SEED = [{ id: 'mxbeverly01', name: 'بێڤەرلی هیلز · Beverly Hills', ext: 'bh3d/project.json' }, { id: 'manhattan', name: 'مانهاتن تاوەرز · Manhattan Towers', manh: true }];
  var split = function (s) { return String(s || '').split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean); };
  function plans(p) {
    return String(p.bld && p.bld.plan || '').split(/\n/).map(function (l) {
      var m = l.match(/^\s*(\d+)\s*(?:-\s*(\d+))?\s*(?:@\s*([^:]+))?:\s*(.+)$/); if (!m) return null;
      return { from: +m[1], to: m[2] != null ? +m[2] : +m[1], tw: m[3] ? split(m[3]) : null, units: split(m[4]).map(parseFloat).filter(function (x) { return x > 0; }) };
    }).filter(Boolean);
  }
  function floorUnits(p, tw, f) {
    var pl = plans(p).filter(function (x) { return f >= x.from && f <= x.to && (!x.tw || x.tw.indexOf(tw) >= 0); })[0];
    return pl ? pl.units.map(function (a, i) { return { k: f + '-' + (i + 1), n: i + 1, a: a }; }) : [];
  }
  window.RDevData = {
    esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    phone: function (v) {
      var d = String(v || '').replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 0x6F0; }).replace(/\D/g, '').replace(/^00/, '');
      return /^07\d{9}$/.test(d) ? '964' + d.slice(1) : /^7\d{9}$/.test(d) ? '964' + d : d;
    },
    // id + name of every project
    names: function (sb) {
      return sb.from('rasl_docs').select('id,name:data->>name').eq('col', 'projects').then(function (r) {
        if (r.error) throw r.error; var l = r.data || []; SEED.forEach(function (s) { if (!l.some(function (x) { return x.id === s.id; })) l.push({ id: s.id, name: s.name }); });
        return l.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
      });
    },
    // one project with its towers: [{tw, rows:[{f, units:[{k,n,a}]}]}]; tower "V" holds the villas
    project: async function (sb, id) {
      var r = await sb.from('rasl_docs').select('id,data').eq('col', 'projects').eq('id', id).maybeSingle(); if (r.error) throw r.error;
      if (id === 'manhattan') { var g = await sb.from('rasl_docs').select('data').eq('col', 'settings').eq('id', 'main').maybeSingle(), tc = (g.data && g.data.data && g.data.data.towers) || {}, cl = {}; Object.keys(tc).forEach(function (t) { if (/^(hold|soon|out)$/.test(tc[t].st)) cl[t] = 1; }); }
      if (id === 'manhattan') return { id: id, name: SEED[1].name, closed: cl, towers: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (t) { var rows = []; for (var f = 22; f > 0; f--) { var u = []; for (var i = 1; i <= (t === 3 ? 10 : 9); i++) u.push({ k: f + '-' + i, n: i, a: 0 }); rows.push({ f: f, units: u }); } return { tw: 'M' + t, rows: rows }; }) };
      var p = r.data ? r.data.data : SEED.filter(function (s) { return s.id === id; })[0]; if (!p) return null;
      if (p.ext && /^[\w/.-]+\.json$/.test(p.ext)) { var j = await fetch('../rasl/' + p.ext); if (!j.ok) throw new Error('network'); p = Object.assign({}, await j.json(), p); }
      var o = { id: id, name: p.name, towers: [] };
      if (p.villas && (p.villas.list || []).length) o.towers.push({ tw: 'V', rows: [{ f: null, units: p.villas.list.map(function (v) { return { k: String(v.c), n: String(v.c), a: +v.m || 0 }; }) }] });
      split(p.bld && p.bld.towers).forEach(function (tw) { var rows = []; for (var f = (+p.bld.floors || 0) - 1; f >= 0; f--) { var u = floorUnits(p, tw, f); if (u.length) rows.push({ f: f, units: u }); } if (rows.length) o.towers.push({ tw: tw, rows: rows }); });
      return o;
    },
    states: async function (sb, id) {
      var mh = id === 'manhattan', r = await sb.from('rasl_docs').select('id,data').eq('col', 'units').like('id', mh ? 'M_' : id.replace(/_/g, '') + '\\_%'); if (r.error) throw r.error;
      var o = {}; (r.data || []).forEach(function (d) { o[mh ? d.id : d.id.slice(id.length + 1)] = (d.data && d.data.m) || {}; }); return o;
    }
  };
})();
