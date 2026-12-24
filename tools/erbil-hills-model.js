/* Erbil Hills for the world map, step 1: reads the ground picture, the houses and the trees out of the project's own 3D page (rasl/eh3d).
   Run from the top of the repository: node tools/erbil-hills-model.js DIR && python3 tools/erbil-hills-model.py DIR   (playwright; numpy, opencv) */
const { chromium } = require('playwright'), fs = require('fs'), D = process.argv[2];
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { throw e; });
  await p.setContent('<!doctype html>'); for (const f of ['models', 'site']) await p.addScriptTag({ path: `rasl/eh3d/${f}.js` });
  const m = await p.evaluate(() => {
    plant(); const M = { avignon, palmA, palmB, palmC, london, classic: genericClassic, modern: genericModern, club, gate }, T = {}, N = [];
    for (const k in M) T[k] = Array.from(M[k]().v, v => +v.toFixed(3));
    for (const q of plots) N.push([q.t, q.x, q.z, q.r, 1, 1, 1, 1]);
    for (const h of houses) N.push([h.mod ? 'modern' : 'classic', h.x, h.z, h.r, h.s, ...h.tint]);
    N.push(['london', palais.x, palais.z, palais.r, 1, 1, 1, 1]); const c = W(...z2([1475, 372])), g = W(...z3([1660, 880])); N.push(['club', ...c, 0, 1, 1, 1, 1], ['gate', ...g, 0, 1, 1, 1, 1]);
    return { T, N, trees, cyps, palms, S, pic: groundCanvas(4096).toDataURL('image/png') };
  });
  fs.writeFileSync(D + '/eh-ground.png', Buffer.from(m.pic.split(',')[1], 'base64')); delete m.pic; fs.writeFileSync(D + '/eh.json', JSON.stringify(m));
  for (const k in m.T) console.log(k, m.T[k].length / 30, 'triangles'); console.log(m.N.length, 'houses', m.trees.length, m.cyps.length, m.palms.length, 'trees'); await b.close();
})();
