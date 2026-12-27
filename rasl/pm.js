/* Reads one tile out of a PMTiles v3 file on a plain web store, by byte ranges: no server of our own is needed. */
(() => {
  const gun = async (b, c) => c === 2 ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : new Uint8Array(b);
  const u64 = (v, o) => v.getUint32(o, true) + v.getUint32(o + 4, true) * 4294967296;
  const dir = u => { let p = 0; const vi = () => { let r = 0, m = 1, b; do { b = u[p++]; r += (b & 127) * m; m *= 128; } while (b > 127); return r; }, n = vi(), E = []; let t = 0; for (let i = 0; i < n; i++) { t += vi(); E.push({ t, r: 0, l: 0, o: 0 }); } for (const e of E) e.r = vi(); for (const e of E) e.l = vi(); for (let i = 0; i < n; i++) { const v = vi(); E[i].o = v === 0 && i ? E[i - 1].o + E[i - 1].l : v - 1; } return E; };
  const seek = (E, t) => { let a = 0, b = E.length - 1; while (a <= b) { const m = (a + b) >> 1; if (E[m].t <= t) a = m + 1; else b = m - 1; } const e = E[b]; return e && (e.r === 0 || t - e.t < e.r) ? e : null; };
  const id = (z, x, y) => { let a = 0; for (let i = 0; i < z; i++) a += 4 ** i; let d = 0; for (let s = 2 ** (z - 1); s >= 1; s /= 2) { const rx = (x & s) > 0 ? 1 : 0, ry = (y & s) > 0 ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { x = s - 1 - (x & (s - 1)); y = s - 1 - (y & (s - 1)); } [x, y] = [y, x]; } } return a + d; };
  window.PMT = class {
    constructor(url) { this.u = url; this.c = new Map(); }
    async rg(o, l, signal) { const r = await fetch(this.u, { headers: { Range: `bytes=${o}-${o + l - 1}` }, signal }); if (r.status !== 206) throw Error('range ' + r.status); return r.arrayBuffer(); }
    head() { return this.h ||= (async () => { const b = await this.rg(0, 16384), v = new DataView(b); if (new TextDecoder().decode(b.slice(0, 7)) !== 'PMTiles') throw Error('not PMTiles'); const h = { ro: u64(v, 8), rl: u64(v, 16), mo: u64(v, 24), ml: u64(v, 32), lo: u64(v, 40), do: u64(v, 56), ic: v.getUint8(97), tc: v.getUint8(98), z0: v.getUint8(100), z1: v.getUint8(101) }; h.root = dir(await gun(h.ro + h.rl <= 16384 ? b.slice(h.ro, h.ro + h.rl) : await this.rg(h.ro, h.rl), h.ic)); return h; })().catch(e => { this.h = null; throw e; }); }
    async meta() { const h = await this.head(); return JSON.parse(new TextDecoder().decode(await gun(await this.rg(h.mo, h.ml), h.ic))); }
    leaf(o, l, ic) { const k = o; let p = this.c.get(k); if (!p) { p = this.rg(o, l).then(b => gun(b, ic)).then(dir); p.catch(() => this.c.delete(k)); this.c.set(k, p); if (this.c.size > 40) this.c.delete(this.c.keys().next().value); } return p; }
    async tile(z, x, y, signal) { const h = await this.head(), t = id(z, x, y); let E = h.root; for (let i = 0; i < 4; i++) { const e = seek(E, t); if (!e) return null; if (e.r) return gun(await this.rg(h.do + e.o, e.l, signal), h.tc); E = await this.leaf(h.lo + e.o, e.l, h.ic); } return null; }
  };
})();
