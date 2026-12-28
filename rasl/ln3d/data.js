// Facts from the catalogue (types, areas, rooms) and the two London Towers price lists sent on 28 Dec 2026.
export const PID = 'mxlondon01', WA = '9647501500505';
// typical floors 1–48, flats 1–10 of towers A and C
const TY = ['3+1', '3+1', '2+1 / 3+1', '3+1', '1+1', '3+1', '3+1', '1+1', '3+1', '1+1'], AR = [266, 245, 171, 194, 118, 216, 259, 128, 223, 118];
const PA = [980, 980, 920, 920, 1050, 990, 990, 1050, 990, 1090], PC = [880, 980, 920, 920, 1050, 990, 920, 890, 840, 890]; // PC: tower C, floors 1–17
const B1 = [293, 293, 315, 315], B2 = [320, 320, 340, 340], PB = [940, 940, 970, 970];
// duplexes on floors 49 and 50, all at 1,100 a metre
const DT = ['2+1', '1+1', '2+1', '1+1', '3+1', '1+1', '2+1', '1+1', '2+1', '3+1', '3+1', '1+1', '3+1', '2+1', '3+1', '3+1', '2+1', '3+1'], DA = [220, 125, 195, 135, 270, 135, 155, 115, 195, 240, 245, 135, 215, 235, 225, 215, 175, 270];
const BT = ['3+1', '3+1', '3+1', '3+1', '3+1', '4+1', '4+1', '3+1'], BA = [290, 235, 235, 290, 300, 295, 295, 300], PD = 1100;
export const count = (t, d) => d ? (t == 'B' ? 8 : 18) : t == 'B' ? 4 : 10;
export function unit(t, f, i, d) { // d: duplex; f: lower storey
  const two = n => String(n).padStart(2, '0'), o = { t, f, i, d, code: `${t}-${two(f)}-${two(i + 1)}` }, a = d ? (t == 'B' ? BA : DA)[i] : t == 'B' ? B1[i] : AR[i], p = d ? PD : t == 'B' ? PB[i] : (t == 'C' && f <= 17 ? PC : PA)[i];
  o.ty = d ? (t == 'B' ? BT : DT)[i] : t == 'B' ? '4+1' : TY[i]; o.a = [a, a]; o.p = [p, p]; o.lo = o.hi = a * p;
  if (!d) { o.rk = (t == 'B' ? 'B' : 'A') + (i + 1); o.img = 'pl_' + o.rk.toLowerCase(); if (t == 'B') { o.a[1] = B2[i]; o.hi = B2[i] * p; o.v = [['B1', a, a * p], ['B2', B2[i], o.hi]]; } }
  return o;
}
const row = (n, ty, a, p) => [n, ty, a, p], ord = [4, 7, 9, 2, 3, 5, 8, 1, 6, 0];
export const PRICES = {
  FROM: { A: 123900, B: 258500, C: 105020 }, SIZE: { A: '115–270 m²', B: '235–340 m²', C: '115–270 m²' },
  LIST: [{ k: 'c', r: ord.map(i => row(i + 1, TY[i], AR[i], PC[i])) }, { k: 'ac', r: ord.map(i => row(i + 1, TY[i], AR[i], PA[i])) },
    { k: 'b', r: [row('B1 · 1–2', '4+1', 293, 940), row('B1 · 3–4', '4+1', 315, 970), row('B2 · 1–2', '4+1', 320, 940), row('B2 · 3–4', '4+1', 340, 970)] },
    { k: 'da', r: DA.map((a, i) => [i + 1, DT[i], a, PD]).sort((x, y) => x[2] - y[2]) }, { k: 'db', r: BA.map((a, i) => [i + 1, BT[i], a, PD]).sort((x, y) => x[2] - y[2]) }] };
export const HUE = { '4': '#6fc7bd', '3': '#a99be0', '2': '#8fb8e6', '1': '#e8c48c' };
// net room sizes printed in the catalogue
export const ROOMS = {
  A1: 'en 7.60,li 34.35,ki 13.75,hk 4.80,ma 27.07,be 19.95,be 15.40,bt 5.15,bt 5.50,la 3.75,wc 5.45,co 15.90,ba 44.30',
  A2: 'en 6.76,li 34.32,ki 13.70,hk 4.91,ma 22.10,be 24.37,bt 11.91,bt 5.74,la 2.76,md 11.08,wc 4.05,co 12.20,ba 33.21',
  A3: 'en 2.65,li 17.30,ki 17.65,ma 25.88,be 19.32,bt 7.60,bt 6.23,la 1.45,md 9.05,wc 3.41,co 6.54,ba 13.40',
  A4: 'en 8.34,li 24.95,ki 17.60,ma 25.30,be 18.15,bt 6.55,bt 7.25,la 1.70,md 8.00,wc 2.90,co 12.11,ba 17.65',
  A5: 'en 6.69,li 27.55,ki 9.98,ma 21.30,bt 8.32,la 2.14,wc 4.95,ba 17.31',
  A6: 'en 7.05,li 32.08,ki 10.24,ma 24.01,be 14.71,be 17.39,bt 5.18,bt 5.14,la 0.68,wc 4.63,co 7.05,ba 30.91',
  A7: 'en 7.47,li 26.45,ki 17.01,ma 25.18,be 15.95,be 29.60,bt 5.80,bt 5.28,la 2.96,wc 2.76,co 7.79,ba 38.41',
  A8: 'en 6.50,li 21.87,ki 22.69,ma 25.57,bt 9.57,wc 5.01,ba 18.49',
  A9: 'en 7.96,li 30.42,ki 20.41,ma 24.76,be 16.30,bt 5.54,bt 6.91,md 10.47,wc 4.54,co 12.87,ba 30.64',
  A10: 'en 2.70,li 20.90,ki 20.15,ma 22.47,bt 5.73,wc 5.15,ba 19.90',
  B1: 'en 5.07,li 40.95,ki 14.22,ma 20.86,dr 4.92,ma 27.37,ma 19.10,bt 6.70,bt 8.20,bt 4.55,bt 3.65,la 1.15,md 9.80,wc 3.50,co 16.20,ba 37.16–57.95',
  B2: 'en 5.07,li 40.95,ki 14.22,ma 20.86,dr 4.92,ma 27.37,ma 19.10,bt 6.70,bt 8.20,bt 4.55,bt 3.65,la 1.15,md 9.80,wc 3.50,co 16.20,ba 37.16–57.95',
  B3: 'en 8.26,li 50.07,ki 13.30,ma 30.04,dr 6.60,ma 22.16,ma 15.65,bt 6.92,bt 5.05,bt 7.77,bt 4.15,la 1.63,md 9.55,wc 3.80,co 16.80,ba 38.90–58.05',
  B4: 'en 8.26,li 50.07,ki 13.30,ma 30.04,dr 6.60,ma 22.16,ma 15.65,bt 6.92,bt 5.05,bt 7.77,bt 4.15,la 1.63,md 9.55,wc 3.80,co 16.80,ba 38.90–58.05' };
// drone videos of the site, November 2026: still, Google Drive id, caption (text.js dc)
export const DRONE = [[6, '17V46Jzyoiv3ilp57o5I24V-kEEesjN65', 2], [5, '1Tb6LqbLq7PDUOm8ZcSbM4FmHgUlquSH8', 2], [13, '1NRPcA3X1UDKrjiWKsRBVnITOj-_QD-ho', 3], [7, '1fstnNqJCrWGT7Pb9MrjAv4HRlVeengDE', 3], [12, '1fh9kQJJW-CNNjHKBTt4plEhpWvTdewgB', 6], [10, '1RhXtSemHLB9LI7Ugyeps5ChuQ3_CCA1X', 5], [8, '1T-ip3owgM0gcVu_vgWOemZeV6QUvD-2m', 4], [9, '1XF9dH1h7pUKwX_Y8hrszK8Wv3h_Et9F4', 1], [11, '16gvaFJ6tqgT_IW67Jk3OftCkrfWb_Fwu', 4], [4, '1uWJlGWcMksk77-ToDn2mRR5m7bBfjPSS', 1], [3, '1DFM_b6m0umXUwY4bbvc979R_mTf2W2FN', 1], [2, '10tDTOOCg73ZCaEo0SJxnQdlGCULL0Kc0', 1], [1, '1hkD4OB2AzNtDyJhcaFj4u8c_kM_LDcDh', 0]];
