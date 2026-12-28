// Flats come from the printed brochure (numbers of storeys 9-20; the same places on 1-8 with the numbers corrected by hand on the sheet).
import { UN } from './plan.js?v=3';
export const PID = 'mxrasan01', WA = '9647501500505', NF = 20;
// usual monthly rent in dollars by printed area, as the owner gave it on 27 December 2026: e = empty, f = furnished; [from] or [from, to]. An area left out says "ask".
// There is no fixed list: the storey, the side, the furniture and the finish change it. Flats are also for sale, price on request.
export const RENT = { 74: { e: [200], f: [300] }, 75: { e: [200], f: [300] }, 110: { e: [300], f: [350, 400] }, 135: { e: [325, 350], f: [400, 450] }, 150: { e: [400, 500], f: [500] } };
export const count = () => UN.length;
export function unit(t, f, i) { const u = UN[i], two = n => String(n).padStart(2, '0'); return { t, f, i, n: u[0], ty: u[1], a: u[2], rent: RENT[u[2]] || null, code: `${t}-${two(f)}-${two(u[0])}` }; }
export const TYPES = ['1+1', '2+1', '3+1'].flatMap(ty => [...new Set(UN.filter(u => u[1] == ty).map(u => u[2]))].sort((a, b) => a - b).map(a => ({ ty, a, n: UN.filter(u => u[1] == ty && u[2] == a).map(u => u[0]) })));
// the colours of the printed plan
const BL = '#2f86d8', LB = '#5fb0ee', RD = '#b5304f', GR = '#86cc7c', CR = '#f1d6ac', OR = '#f3a04a', WH = '#ffffff';
export const HUE = { 1: BL, 2: BL, 3: GR, 4: CR, 5: OR, 6: BL, 7: LB, 8: CR, 9: GR, 10: LB, 11: LB, 12: WH, 13: RD, 14: RD, 15: RD };
export const GROUPS = ['1+1', '2+1', '3+1'].map(ty => ({ ty, a: [...new Set(UN.filter(u => u[1] == ty).map(u => u[2]))].sort((a, b) => a - b), n: UN.filter(u => u[1] == ty).map(u => u[0]) }));
