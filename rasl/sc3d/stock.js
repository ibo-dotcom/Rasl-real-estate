// Sold / reserved / free and prices, kept in the page's shared store. Everyone who may read sees them; only the owner writes.
// stock/B4      -> { flats: { "5-4": { s: "sold", p: 120000 } } }   (floor-flat)
// stock/floors  -> { prices: { "A-5": 160000 } }                     (type-floor, for every block)
export const STATES = { free: 'بەردەست', held: 'حجزکراو', sold: 'فرۆشراو' };
export const stock = { ready: false, failed: false, owner: false };
let db, docs = {}, known = new Set(), line = Promise.resolve();

const price = v => typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0;
export const cell = (block, floor, no) => { const c = docs['B' + block]?.flats?.[`${floor}-${no}`] || {}; return { s: STATES[c.s] ? c.s : '', p: price(c.p) }; };
// this flat's own price, else the price for its type on that floor, else 0 (use the brochure)
export const priceOf = (block, floor, no, type) => cell(block, floor, no).p || price(docs.floors?.prices?.[`${type}-${floor}`]);
export const tally = (block, floor) => {
  const n = { free: 0, held: 0, sold: 0 };
  for (let f = floor || 1; f <= (floor || 6); f++) for (let k = 1; k <= 10; k++) { const s = cell(block, f, k).s; if (s) n[s]++; }
  return n;
};
// one write at a time; each merges only the fields it changes
const write = (id, data) => (line = line.catch(() => {}).then(async () => {
  if (!stock.ready) throw new Error('not loaded');
  const d = db.doc('stock/' + id); if (known.has(id)) await d.update(data); else { await d.set(data); known.add(id); }
}));
export const saveFlats = (block, list) => write('B' + block, { flats: Object.fromEntries(list.map(([floor, no, v]) => [`${floor}-${no}`, v])) });
export const saveFloor = (type, floor, p) => write('floors', { prices: { [`${type}-${floor}`]: p } });

export async function openStock(changed) {
  const use = async n => { try { return await window.claude?.use(n) ?? null; } catch { return null; } };
  use('user').then(async u => { try { stock.owner = !!(await u?.isOwner()); } catch { /* stays a visitor */ } changed(); });
  db = await use('db');
  if (!db) { stock.failed = true; return changed(); }
  const slow = setTimeout(() => { stock.failed = !stock.ready; changed(); }, 10000);
  db.collection('stock').onSnapshot(q => {
    docs = Object.fromEntries(q.docs.map(d => [d.id, d.data()]));
    if (!q.metadata.fromCache) { clearTimeout(slow); q.docs.forEach(d => known.add(d.id)); stock.ready = true; stock.failed = false; }
    changed();
  }, () => { clearTimeout(slow); stock.ready = false; stock.failed = true; changed(); });
}
