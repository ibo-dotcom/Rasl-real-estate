// Flats come from the printed brochure (numbers of storeys 9-20; the same places on 1-8 with the numbers corrected by hand on the sheet).
import { UN } from './plan.js?v=2';
export const PID = 'mxrasan01', WA = '9647501500505', NF = 20;
// monthly rent in dollars by printed area; 0 = not given yet, the page says "ask"
export const RENT = { 74: 0, 75: 0, 80: 0, 110: 0, 115: 0, 135: 0, 150: 0 };
export const count = () => UN.length;
export function unit(t, f, i) { const u = UN[i], two = n => String(n).padStart(2, '0'); return { t, f, i, n: u[0], ty: u[1], a: u[2], rent: RENT[u[2]] || 0, code: `${t}-${two(f)}-${two(u[0])}` }; }
export const TYPES = ['1+1', '2+1', '3+1'].flatMap(ty => [...new Set(UN.filter(u => u[1] == ty).map(u => u[2]))].sort((a, b) => a - b).map(a => ({ ty, a, n: UN.filter(u => u[1] == ty && u[2] == a).map(u => u[0]) })));
export const HUE = { '3': '#a99be0', '2': '#8fb8e6', '1': '#e8c48c' };
