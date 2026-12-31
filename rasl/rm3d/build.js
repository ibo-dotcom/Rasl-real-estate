// Villas (from the catalogue floor plans), furniture, plants, cars and the project site.
'use strict';
const C={white:0xE9E4DB,trav:0xCDBFAB,travL:0xDDD3C5,beige:0xCFC4B4,taupe:0x9A8F84,grey:0x8C8781,dark:0x2E2C2C,black:0x1B1A1B,bronze:0x5A4231,wood:0x8C6647,woodD:0x6B4730,marble:0x3A3230,plaster:0xD6C8B5,ceil:0xE9E1D5,floor:0xD0C3B2,lawn:0x5F7F34,pave:0xB9AC9A,cream:0xE6DCCB,rust:0xA8502C,wine:0x6E1F33,gold:0xC9A063,char:0x3B3937,linen:0xF2ECE2,water:0x3FB4C4};
const V0={h:[.6,4.2,7.6],clad:[0xE9E1D3,M.PLAIN],band:[0xF1ECE2,M.PLAIN],bh:[-.42,.12],street:14.7,side:8.3,cur:C.linen,acc:C.woodD,sofa:0x8D908E,pil:0x2F5B4C,plot:[16.7,30]};
const AY=46,AP={h:[AY,AY+3.3],clad:[0xE4E2DE,M.PLAIN],band:[C.white,M.PLAIN],bh:[-.4,.1],street:0,side:0,cur:C.linen,acc:0x7A5138,sofa:0x6F7376,pil:0xC9C4BC,plot:[0,0]};
const TY={A:V0,B:{...V0,sofa:0xE3DACB,pil:0x9A7350,clad:[0xECE8E0,M.PLAIN]},P:{...V0,h:[.6,3.9]},T:{h:[0,45,100],plot:[36,32]}};
for(const k of['S1','S3','S4','S5','S7','S8'])TY[k]={...AP};
TY.S7.pil=0xA9785F;TY.S8.pil=0x7C8F6A;TY.S1.pil=0xB99A6B;TY.S5.sofa=0x595D60;
const HK=t=>t;const isApt=t=>t[0]==='S';
// ---------------------------------------------------------------- furniture; w = along local x, d = depth, front = +z
const FU={
 sofa(m,w,d,T){const c=T.sofa;m.cb(0,.06,0,w,.3,d,c,M.FABRIC);m.cb(0,.36,.08,w-.36,.13,d-.3,c,M.FABRIC);m.cb(0,.36,-d/2+.12,w,.42,.24,c,M.FABRIC);for(const s of[-1,1])m.cb(s*(w/2-.1),.36,0,.2,.24,d,c,M.FABRIC);
  const n=Math.max(2,Math.round(w/.8));for(let i=0;i<n;i++){const x=-w/2+.3+(w-.6)*(i+.5)/n;m.cb(x,.48,-d/2+.3,(w-.6)/n-.06,.34,.16,i%2?c:T.pil,M.FABRIC)}m.cb(0,0,0,w-.1,.07,d-.1,C.gold,M.METAL)},
 arm(m,w,d,T){const c=T.pil;m.cb(0,.1,.02,w*.92,.3,d*.86,c,M.FABRIC);m.cb(0,.4,-d/2+.14,w*.92,.42,.2,c,M.FABRIC);for(const s of[-1,1])m.cb(s*(w*.46-.08),.4,.02,.16,.2,d*.8,c,M.FABRIC);m.cyl(0,0,0,.24,.2,.1,C.gold,M.METAL,10)},
 chair(m,w,d,T){m.cyl(0,.38,0,.25,.27,.1,T.pil,M.FABRIC,10);m.box(-.24,.46,-.27,.24,.86,-.2,T.pil,M.FABRIC);for(const[x,z]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])m.cb(x,0,z,.035,.4,.035,C.gold,M.METAL)},
 coffee(m,w,d){m.cb(0,.3,0,w,.09,d,C.marble,M.MARBLE);m.cb(0,0,0,w*.7,.3,d*.6,C.gold,M.METAL);m.cyl(w*.2,.39,0,.07,.1,.2,C.gold,M.METAL,8);m.ball(-w*.2,.45,0,.12,.07,.12,C.linen,0,8,4)},
 side(m){m.cyl(0,.5,0,.22,.22,.03,C.marble,M.MARBLE,14);m.cyl(0,0,0,.05,.05,.5,C.gold,M.METAL,8);m.cyl(0,.53,0,.02,.02,.2,C.gold,M.METAL,6);m.cyl(0,.72,0,.15,.1,.2,0xFFE2B0,M.GLOW,12)},
 dining(m,w,d){const tw=w-1.1,td=Math.max(.8,d-.95);m.cb(0,.72,0,tw,.06,td,0xE9E6E0,M.PLAIN);for(const s of[-1,1])m.cb(s*tw*.3,0,0,.35,.72,td*.5,C.gold,M.METAL);const n=Math.max(2,Math.round(tw/.65));
  const ch=(x,z,a)=>{const t=m.t.slice(),[co,si,tx,tz,ty]=t,X=x*co+z*si+tx,Z=-x*si+z*co+tz;m.at(X,Z,Math.atan2(si,co)+a,ty);m.cb(0,.42,0,.46,.08,.46,C.cream,M.FABRIC);m.box(-.23,.48,-.25,.23,.95,-.18,C.cream,M.FABRIC);for(const q of[-.18,.18]){m.cb(q,0,-.18,.03,.42,.03,C.black,M.METAL);m.cb(q,0,.18,.03,.42,.03,C.black,M.METAL)}m.t=t};
  for(let i=0;i<n;i++){const x=-tw/2+tw*(i+.5)/n;ch(x,td/2+.18,3.1416);ch(x,-td/2-.18,0)}ch(tw/2+.2,0,-1.5708);ch(-tw/2-.2,0,1.5708);
  for(const x of[-tw*.22,0,tw*.22]){m.cyl(x,.78,0,.03,.09,.22,C.linen,0,8);m.ball(x,1.08,0,.16,.14,.16,x?0xD9D2C2:0x7C8F5A,M.FABRIC,8,4,.2)}},
 tv(m,w,d){m.cb(0,.12,0,w,.36,Math.min(d,.45),C.woodD,M.WOOD);m.cb(0,.48,0,w,.03,Math.min(d,.45),C.marble,M.MARBLE);const L=Math.min(w*.75,2.1);m.cb(0,1.0,-d/2+.06,L,L*.56,.05,C.black,M.TV)},
 desk(m,w,d,T){m.cb(0,.7,0,w,.05,d,T.acc,M.WOOD);for(const s of[-1,1])m.cb(s*(w/2-.04),0,0,.05,.7,d*.9,C.gold,M.METAL);m.cb(0,.78,-d/2+.05,Math.min(1.1,w*.7),.62,.04,C.black,M.TV)},
 bed(m,w,d,T){m.cb(0,.08,.05,w-.15,.26,d-.12,T.acc,M.WOOD);m.cb(0,.34,.08,w-.22,.24,d-.3,C.linen,M.FABRIC);m.cb(0,.5,.42,w-.16,.12,d*.55,T.pil,M.FABRIC);m.cb(0,.56,d*.18,w-.12,.08,.5,C.cream,M.FABRIC);m.cb(0,.1,-d/2+.06,w+1.1,1.35,.12,T.sofa===0x4A4644?C.taupe:T.sofa,M.FABRIC);for(const s of[-1,1]){m.cb(s*w*.23,.58,-d/2+.38,w*.4,.16,.4,C.linen,M.FABRIC);m.cb(s*w*.2,.66,-d/2+.62,w*.28,.14,.26,T.pil,M.FABRIC)}},
 sbed(m,w,d,T){m.cb(0,.05,0,w,.3,d,T.acc,M.WOOD);m.cb(0,.35,0,w-.06,.18,d-.06,C.linen,M.FABRIC);m.cb(0,.53,-d/2+.25,w*.7,.1,.3,C.cream,M.FABRIC)},
 night(m,w,d,T){m.cb(0,.1,0,.44,.4,.4,T.acc,M.WOOD);m.cb(0,.5,0,.46,.03,.42,C.marble,M.MARBLE);m.cyl(0,.53,0,.03,.03,.2,C.gold,M.METAL,6);m.cyl(0,.7,0,.14,.1,.22,0xFFE0AC,M.GLOW,10)},
 counter(m,w,d){m.cb(0,0,0,w,.86,d,C.taupe,M.PLAIN);m.cb(0,.86,.01,w+.02,.04,d+.03,C.marble,M.MARBLE);m.cb(0,.9,-d/2+.02,w,.58,.03,C.marble,M.MARBLE);if(w>1.3){m.cb(0,1.5,-d/2+.18,w,.8,.36,C.taupe,M.PLAIN);m.cb(0,1.475,-d/2+.2,w,.02,.05,0xFFDDA6,M.GLOW);const n=Math.round(w/.6);for(let i=1;i<n;i++){m.cb(-w/2+w*i/n,.05,d/2+.002,.012,.78,.006,C.dark);m.cb(-w/2+w*i/n,1.52,-d/2+.362,.012,.76,.006,C.dark)}m.cb(w*.2,.905,.02,.62,.01,.42,C.black,M.METAL);m.cyl(-w*.22,.9,-.1,.015,.015,.3,C.gold,M.METAL,6)}},
 island(m,w,d,T){m.cb(0,0,0,w-.1,.88,d*.7,0x9A9792,M.PLAIN);m.cb(0,.88,0,w,.06,d*.85,C.marble,M.MARBLE);for(let i=0;i<3;i++){const x=-w/2+w*(i+.5)/3;m.cyl(x,.62,d/2+.02,.17,.17,.06,T.pil,M.FABRIC,10);m.cyl(x,0,d/2+.02,.02,.02,.62,C.gold,M.METAL,6);m.cyl(x,1.95,0,.09,.05,.2,0xFFDFA8,M.GLOW,8);m.cyl(x,2.15,0,.006,.006,.9,C.black,M.METAL,4,false)}},
 vanity(m,w,d,T){m.cb(0,.35,0,w,.42,d,T.acc,M.WOOD);m.cb(0,.77,0,w,.05,d,C.marble,M.MARBLE);const n=w>1.5?2:1;for(let i=0;i<n;i++){const x=w*((i+.5)/n-.5);m.cyl(x,.82,0,.14,.19,.1,C.linen,0,14);m.cyl(x,.82,-d/2+.1,.012,.012,.25,C.gold,M.METAL,6)}m.cb(0,1.1,-d/2+.03,w*.92,.9,.02,0xCBD3D4,M.METAL);m.cb(0,2.03,-d/2+.05,w*.92,.025,.04,0xFFE8C6,M.GLOW)},
 wc(m){m.cb(0,.0,.05,.34,.38,.44,C.linen);m.cb(0,.38,.05,.37,.04,.46,C.linen);m.cb(0,.0,-.2,.38,.95,.1,C.marble,M.MARBLE)},
 shower(m,w,d){m.cb(0,.0,0,w,.05,d,0xCFC6BA,M.STONE);m.cyl(0,2.15,0,.16,.16,.03,C.gold,M.METAL,12);m.cb(0,2.18,0,.03,.4,.03,C.gold,M.METAL)},
 gym(m,w,d){m.cb(0,.0,0,w,.14,d*.7,C.black,M.PLAIN);m.cb(-w*.4,.14,0,.06,1.15,d*.6,C.char,M.METAL);m.cb(-w*.4,1.25,0,.1,.3,d*.5,C.black,M.TV);for(const s of[-1,1])m.cb(-w*.2,.95,s*d*.32,w*.4,.05,.05,C.char,M.METAL)},
 ward(m,w,d,T){m.cb(0,0,0,w,2.35,d,0xEFEBE4,M.PLAIN);const n=Math.max(1,Math.round(w/.55));for(let i=1;i<n;i++)m.cb(-w/2+w*i/n,.05,d/2+.002,.014,2.25,.008,0x8E8981);for(let i=0;i<n;i++)m.cb(-w/2+w*(i+.82)/n,1,d/2+.012,.015,.35,.02,C.char,M.METAL);m.cb(0,2.35,d/2-.03,w,.02,.03,0xFFDCA8,M.GLOW)},
 lift(m,w,d){m.cb(0,0,0,w,2.7,d,0x9FA4A8,M.METAL)},
 rug(m,w,d){m.cb(0,0,0,w,.025,d,0xF1EDE2,M.FABRIC);const c=[0xE88F5A,0x7FB3A4,0xE7B94F,0x9A6E8F,0x6C98C6];for(let i=0;i<9;i++){const a=i*2.4,r=.36*Math.sqrt(i);m.cyl(Math.cos(a)*r*w*.36,.025,Math.sin(a)*r*d*.36,.24,.24,.012,c[i%5],M.FABRIC,14)}},
 pool(m,w,d){m.cb(0,0,0,w,.09,d,0x34363A,M.STONE);m.cb(0,.09,0,w-.3,.02,d-.3,C.water,M.WATER)},
 bench(m,w,d){m.cb(0,0,0,w,.45,d,C.wood,M.WOOD);m.cb(0,.45,-d/2+.15,w,.4,.3,C.wood,M.WOOD)},
 door(m,w,d){m.cb(0,0,0,w,2.25,.07,0x7A4E33,M.WOOD);m.cb(w*.36,1,.06,.04,.3,.06,C.char,M.METAL)},
 mirror(m,w,d){m.cb(0,.3,0,w,2,.02,0xCBD3D4,M.METAL)},
 poolt(m,w,d){m.cb(0,.72,0,w,.14,d,C.woodD,M.WOOD);m.cb(0,.8,0,w-.24,.065,d-.24,0x1F6B52,M.FABRIC);for(const x of[-1,1])for(const z of[-1,1])m.cb(x*(w/2-.15),0,z*(d/2-.15),.14,.72,.14,C.woodD,M.WOOD);m.cb(0,1.9,0,w*.5,.08,.2,0xFFE0A8,M.GLOW)}
};
// ---------------------------------------------------------------- apartment finishes, after the catalogue interiors and the show-flat films
const K={char:0x5C5955,charD:0x47443F,cog:0x8F5236,blk:0x1D1C1D,wall:0xE9E3DC,grey:0x66666A,greyL:0x8B8A8B,slat:0x87705F,slatD:0x54423A,oak:0xA28F7D,wm:0xF1EFEC,hound:0xC9C5BF,gold:0xB78B52,white:0xF4F2EE,sage:0x93A39F};
function disc(m,x,y,z,r,c,mt,sy=1){const k=m.v(x,y,z,0,0,1,c,mt),n=36;let p=null;for(let i=0;i<=n;i++){const a=i/n*6.28319,q=m.v(x+Math.cos(a)*r,y+Math.sin(a)*r*sy,z,0,0,1,c,mt);if(p!==null)m.tri(k,p,q);p=q}}
function slats(m,x0,x1,y0,y1,z,c){m.box(x0,y0,z,x1,y1,z+.015,0x3A2F29,0);const n=Math.round((x1-x0)/.075);for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n;m.box(x-.024,y0,z+.01,x+.024,y1,z+.04,c,0,'zyY')}}
function picture(m,x,y,z,w,h,s){m.box(x-w/2,y,z,x+w/2,y+h,z+.03,K.blk,0);m.box(x-w/2+.025,y+.025,z+.025,x+w/2-.025,y+h-.025,z+.034,0xF0ECE5,0,'z');const P=[[0xC9A98A,0x7D5A3C,0x23262B],[0x5F87A0,0x2C4A63,0xC79A58],[0xB9B2A7,0x3B3836,0xA9744A]][s%3];
  const q=(a)=>m.quad(a.map(e=>[x+e[0]*w/2,y+h*e[1],z+.037]),[0,0,1],P[a.c],0);const t=(p,c)=>{const v=p.map(e=>m.v(x+e[0]*w/2,y+h*e[1],z+.038+c*.001,0,0,1,P[c],0));m.tri(v[0],v[1],v[2])};
  t([[-.8,.07],[.1,.07],[-.4,.52]],0);t([[-.3,.07],[.8,.07],[.3,.62]],1);t([[-.8,.07],[-.1,.07],[-.6,.36]],2);disc(m,x,y+h*.72,z+.039,Math.min(w,h)*.17,P[0],0);disc(m,x,y+h*.76,z+.04,Math.min(w,h)*.09,P[2],0)}
function ring(m,y,r,n,col=K.gold){const N=30;for(let i=0;i<N;i++){const a=i/N*6.28319,b=(i+1)/N*6.28319;const o=m.t.slice();const x=Math.cos((a+b)/2)*r,z=Math.sin((a+b)/2)*r;m.at(o[2]+x,o[3]+z,-(a+b)/2,o[4]);m.cb(0,y,0,.025,.03,r*.215,col,0);m.t=o}for(let i=0;i<n;i++){const a=i/n*6.28319;m.ball(Math.cos(a)*r,y+.02,Math.sin(a)*r,.065,.065,.065,0xFFEBCB,M.GLOW,8,6)}for(let i=0;i<3;i++){const a=i*2.0944;m.cyl(Math.cos(a)*r*.98,y,Math.sin(a)*r*.98,.005,.005,Y_-y,K.blk,0,3,false)}m.cyl(0,Y_-.04,0,.1,.1,.04,col,0,14)}
let Y_=2.9;
function lamp(m,yc,kind,s){Y_=yc;if(kind==='bed'){m.cyl(0,yc-.5,0,.015,.015,.5,K.gold,0,6);m.cyl(0,yc-.03,0,.08,.08,.03,K.gold,0,12);for(let i=0;i<9;i++){const a=i*2.4,e=.18+.12*(i%3),x=Math.cos(a)*(.16+.03*(i%4)*2),z=Math.sin(a)*(.16+.03*(i%4)*2),y=yc-.42-e*(i%2?.5:-.15);limb(m,[0,yc-.45,0],[x,y,z],.008,.006,K.gold,4);m.ball(x,y,z,.05,.05,.05,0xFFE9C8,M.GLOW,7,5)}}else if(kind==='dining'){for(const[r,h,n]of[[.42,.75,10],[.26,.98,7]])ring(m,yc-h,r,n)}else ring(m,yc-.62,.55,12,s%2?K.blk:K.gold)}
const tufts=(m,x0,x1,y0,y1,z0,z1,c)=>{const n=Math.max(1,Math.round((x1-x0)/.24));for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n;m.box(a+.008,y0,z0,b-.008,y1,z1,c,M.FABRIC,'y')}m.box(x0,y0,z0+.01,x1,y1-.012,z1-.01,c,M.FABRIC,'y')};
const AF={...FU,
 sofa(m,w,d,T){const c=T.sofa,D=d+.05,s=T.L;m.cb(0,0,0,w-.12,.08,d-.12,K.blk);tufts(m,-w/2,w/2,.08,.42,-d/2+.2,D/2,c);tufts(m,-w/2+.02,w/2-.02,.36,.76,-d/2,-d/2+.24,c);m.box(-s*w/2-(s>0?0:.2),.08,-d/2,-s*w/2+(s>0?.2:0),.6,D/2,c,M.FABRIC);
  if(w>2){const x0=s>0?w/2-.85:-w/2;tufts(m,x0,x0+.85,.08,.43,D/2-.02,D/2+.62,T.cog);tufts(m,x0,x0+.85,.415,.435,-d/2+.24,D/2,T.cog)}
  const p=(x,y,z,k,a)=>{m.cb(x,y,z,.46,.4,.13,k,M.FABRIC);m.cb(x,y+.05,z+.05,.36,.3,.1,k,M.FABRIC)};p(-w*.33,.43,-d/2+.32,K.hound);p(-w*.12,.43,-d/2+.33,K.blk);p(w*.2,.43,-d/2+.32,0xA59F96);p(w*.36,.43,-d/2+.33,T.cog)},
 arm(m,w,d,T){const r=.4;m.cyl(0,.24,.02,.35,.36,.2,K.hound,M.FABRIC,20);for(let i=0;i<13;i++){const a=3.6+i*.175-.05,o=m.t.slice(),x=Math.cos(a)*r,z=Math.sin(a)*r;const[co,si,tx,tz,ty]=o;m.at(x*co+z*si+tx,-x*si+z*co+tz,Math.atan2(si,co)-a+1.5708,ty);m.cb(0,.22,0,.09,i<2||i>10?.36:.56,.07,T.pil,M.FABRIC);m.cb(0,.3,.05,.085,i<2||i>10?.24:.42,.04,K.hound,M.FABRIC);m.t=o}m.cyl(0,.2,0,.39,.39,.04,K.gold,0,20);for(const[x,z]of[[-.24,-.2],[.24,-.2],[-.24,.24],[.24,.24]])m.cyl(x,0,z,.014,.02,.22,K.gold,0,6)},
 coffee(m,w,d){const L=w>d;for(const s of[-1,1]){const x=L?s*w*.25:0,z=L?0:s*d*.25,a=L?w/2-.02:w,b=L?d*(s>0?1:.86):d/2-.02;m.cb(x,.05,z,a,s>0?.33:.28,b,K.blk);m.cb(x,s>0?.38:.33,z,a+.02,.025,b+.02,0x2A2829)}m.cyl(w*.05,.38,-d*.22,.045,.055,.2,0xD8DDDC,0,10);for(let i=0;i<9;i++){const a=i*2.4;limb(m,[w*.05,.5,-d*.22],[w*.05+Math.cos(a)*.12,.84+(i%3)*.05,-d*.22+Math.sin(a)*.12],.004,.02,0xE8D8B8,4)}m.cb(-w*.12,.41,d*.22,.26,.04,.19,0xE9E4DB);m.cb(-w*.11,.45,d*.22,.22,.03,.16,K.cog);m.cyl(w*.2,.41,d*.28,.05,.05,.08,K.gold,0,12)},
 side(m){m.cyl(0,.0,0,.2,.2,.02,K.gold,0,18);m.cyl(0,.02,0,.13,.13,.42,K.gold,0,18);m.cyl(0,.44,0,.22,.22,.025,K.wm,M.MARBLE,20);m.cyl(0,.465,0,.05,.06,.16,K.blk,0,10)},
 dining(m,w,d,T){const tw=w-1.05,td=Math.max(.85,d-.95);m.box(-tw/2,.72,-td/2,tw/2,.76,td/2,K.wm,M.MARBLE);for(const s of[-1,1]){m.cb(s*tw*.3,0,0,.07,.72,td*.72,K.blk);m.cb(s*tw*.3+s*.09,0,0,.07,.72,td*.5,K.blk)}m.cb(0,.0,0,tw*.66,.05,.3,K.blk);
  const n=Math.max(2,Math.round(tw/.68)),ch=(x,z,a)=>{const t=m.t.slice(),[co,si,tx,tz,ty]=t,X=x*co+z*si+tx,Z=-x*si+z*co+tz,A=Math.atan2(si,co)+a;m.at(X,Z,A,ty);m.cyl(0,.42,0,.24,.25,.09,0xA9A8A5,M.FABRIC,16);for(let i=0;i<9;i++){const q=3.5+i*.31,px=Math.cos(q)*.26,pz=Math.sin(q)*.26,c2=Math.cos(A),s2=Math.sin(A);m.at(X+px*c2+pz*s2,Z-px*s2+pz*c2,A-q+1.5708,ty);m.cb(0,.44,0,.09,i<1||i>7?.18:i<2||i>6?.3:.42,.045,0x9C9B98,M.FABRIC)}m.at(X,Z,A,ty);for(const[a1,b1]of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])m.cyl(a1,0,b1,.012,.016,.42,K.gold,0,5);m.t=t};
  for(let i=0;i<n;i++){const x=-tw/2+tw*(i+.5)/n;ch(x,td/2+.12,3.1416);ch(x,-td/2-.12,0)}m.cyl(0,.76,0,.05,.06,.2,0xDDE2E1,0,10);for(let i=0;i<8;i++){const a=i*2.4;limb(m,[0,.9,0],[Math.cos(a)*.14,1.22+(i%3)*.05,Math.sin(a)*.14],.004,.022,0xEBDDC2,4)}},
 tv(m,w,d,T){const H=T.hh,P=Math.max(w,1.9),z=-d/2;if(P>1.7){m.box(-P/2,0,z,P/2,H,z+.03,0xD5D3D0,M.MARBLE);for(const s of[-1,1]){slats(m,s>0?P/2:-P/2-.42,s>0?P/2+.42:-P/2,0,H,z,K.slat);m.cb(s*P/2,0,z+.02,.02,H,.04,0xFFE3B8,M.GLOW)}}
  m.cb(0,.24,z+.2,P*.98,.26,.36,K.slatD,M.WOOD);m.cb(0,.5,z+.2,P,.03,.38,K.wm,M.MARBLE);for(let i=1;i<4;i++)m.cb(-P/2+P*i/4,.25,z+.383,.01,.24,.004,K.blk);m.cb(0,.225,z+.22,P*.94,.012,.03,0xFFE0B0,M.GLOW);const L=Math.min(P*.72,1.7);m.cb(0,.86,z+.06,L,L*.57,.04,K.blk,M.TV);m.cb(P*.38,.53,z+.2,.1,.24,.1,K.gold);m.ball(-P*.4,.62,z+.2,.09,.1,.09,K.blk,0,12,8)},
 desk(m,w,d,T){m.cb(0,.68,-.02,w,.16,d*.8,K.white);m.cb(0,.84,-.02,w+.02,.02,d*.82,K.gold);m.cb(0,.66,-.02,w+.02,.02,d*.82,K.gold);m.cb(0,.7,d*.4-.015,.008,.12,.01,K.gold);if(T.wall)disc(m,-w*.12,1.55,-d/2+.05,.47,K.gold,0),disc(m,-w*.12,1.55,-d/2+.06,.445,0xC9D2D4,M.METAL);m.cyl(0,0,d/2+.12,.19,.21,.44,T.pil,M.FABRIC,18);m.cyl(w*.36,.86,0,.012,.012,.26,K.gold,0,6);m.ball(w*.36,1.16,0,.065,.065,.065,0xFFE9C8,M.GLOW,10,7)},
 bed(m,w,d,T){const H=T.hh,z=-d/2,W=w+1.5;if(T.wall){slats(m,-W/2,W/2,0,1.32,z,K.slatD);m.box(-W/2,1.32,z,W/2,1.345,z+.06,K.slatD);m.box(-W/2,1.35,z,W/2,1.362,z+.035,0xFFE3B4,M.GLOW);slats(m,-W/2,-W/2+W*.36,1.37,H,z,K.slat);for(let i=0;i<4;i++)m.box(-W*.14+i*W*.16+.01,1.4,z,-W*.14+(i+1)*W*.16-.01,H,z+.025,0xD9CFC6,M.FABRIC)}
  m.cb(0,.06,.06,w-.06,.24,d-.14,K.greyL,M.FABRIC);m.cb(0,.3,.08,w-.1,.24,d-.2,K.white,M.FABRIC);m.cb(0,.36,d*.12,w,.22,d*.74,T.bed,M.FABRIC);m.cb(0,.36,d*.12+.02,w+.03,.12,d*.72,T.bed,M.FABRIC);m.cb(w*.08,.575,d*.27,w*.86,.03,.5,0xB18A6B,M.FABRIC);m.cb(w*.5+.01,.3,d*.27,.03,.29,.46,0xB18A6B,M.FABRIC);
  m.cb(0,.1,z+.12,w+.1,1.0,.13,0xD6D2CD,M.FABRIC);for(const s of[-1,1]){m.cb(s*(w/2+.03),.1,z+.2,.07,.86,.24,0xD6D2CD,M.FABRIC);m.cb(s*w*.24,.55,z+.3,w*.42,.34,.13,0x565660,M.FABRIC);m.cb(s*w*.24,.55,z+.43,w*.38,.26,.12,0x7A4034,M.FABRIC)}m.cb(0,.56,z+.56,w*.28,.2,.1,K.white,M.FABRIC)},
 sbed(m,w,d,T){const z=-d/2;m.cb(0,.05,0,w,.26,d,K.greyL,M.FABRIC);m.cb(0,.31,0,w-.05,.18,d-.06,K.white,M.FABRIC);m.cb(0,.36,d*.12,w+.02,.17,d*.72,T.bed,M.FABRIC);m.cb(0,.05,z+.05,w+.04,.95,.1,0xCFC9C3,M.FABRIC);m.cb(0,.5,z+.24,w*.66,.26,.13,T.pil,M.FABRIC);m.cb(0,.5,z+.36,w*.42,.2,.1,K.white,M.FABRIC);if(T.wall)picture(m,0,1.4,z+.01,.95,.62,T.n+1)},
 night(m,w,d){m.cb(0,.12,0,.44,.36,.38,K.white);for(let i=0;i<8;i++)m.cb(-.19+i*.054,.13,.192,.02,.34,.01,0xDCD8D2);m.cb(0,.48,0,.46,.025,.4,K.wm,M.MARBLE);m.cb(0,.22,.2,.02,.14,.015,K.gold);m.cyl(0,.5,0,.025,.05,.2,K.white,0,10);m.cyl(0,.68,0,.13,.13,.15,0xF1C88F,M.GLOW,16);m.cyl(0,.83,0,.132,.132,.02,0x4A4E55,0,16)},
 counter(m,w,d,T){const z=-d/2,H=T.hh;let x0=-w/2,x1=w/2;
  if(w>2.8&&!T.tall){T.tall=1;const s=T.L>0?1:-1,a=s>0?x1-.72:x0,e=s>0?a-.62:a+.72;m.box(a,0,z,a+.72,2.3,z+.66,0x26262A,0);m.cb(a+.36,.02,z+.665,.008,2.26,.006,0x55555A);m.cb(a+.18,.95,z+.67,.2,.34,.006,0x0E0E10,M.TV);for(const k of[-.04,.04])m.cb(a+.36+k,.7,z+.68,.018,1.1,.03,0x77777B,M.METAL);
   m.box(e,0,z,e+.62,2.3,z+.6,K.greyL,0);for(const y of[.82,1.36]){m.cb(e+.31,y,z+.605,.56,.46,.02,0xB9B9BA,M.METAL);m.cb(e+.31,y+.05,z+.62,.46,.26,.008,0x101012,M.TV)}m.box(Math.min(a,e),2.3,z,Math.max(a+.72,e+.62),H,z+.6,K.slat,M.WOOD);if(s>0)x1=e;else x0=e+.62}
  const c=(x0+x1)/2,q=x1-x0;m.box(x0,.08,z,x1,.86,z+d-.02,K.greyL);m.box(x0,0,z,x1,.08,z+d-.08,K.blk);m.box(x0-.005,.86,z,x1+.005,.9,z+d+.015,K.wm,M.MARBLE);m.box(x0,.9,z,x1,1.46,z+.02,K.wm,M.MARBLE);m.box(x0,1.46,z,x1,2.3,z+.36,K.grey);m.box(x0,2.3,z,x1,H,z+.35,K.slat,M.WOOD);m.box(x0+.03,1.445,z+.05,x1-.03,1.46,z+.08,0xFFE2B2,M.GLOW);
  const n=Math.max(2,Math.round(q/.45));for(let i=1;i<n;i++){const x=x0+q*i/n;m.cb(x,1.47,z+.362,.008,.82,.005,0x3E3E42);if(i%2)m.cb(x,.1,z+d-.018,.008,.75,.005,0x55555A)}for(const y of[.36,.62])m.box(x0,y,z+d-.02,c,y+.01,z+d-.014,0x55555A);
  if(q>1.2){m.cb(c+q*.24,.905,z+.32,.58,.008,.46,K.blk);m.cb(c+q*.24,1.36,z+.2,.6,.09,.4,K.blk);m.cb(c-q*.2,.9,z+.32,.5,.006,.36,0x8B8E90,M.METAL);m.cyl(c-q*.2,.9,z+.09,.012,.012,.3,K.blk,0,6);m.cb(c-q*.2,1.18,z+.16,.02,.02,.16,K.blk);m.cb(c,.905,z+.2,.2,.3,.24,K.blk);m.cyl(c+q*.03,.9,z+.3,.05,.05,.02,0xE8E4DC,0,10)}},
 island(m,w,d,T){m.cb(0,0,-.05,w-.1,.88,d*.62,K.grey);m.cb(0,.88,0,w,.05,d*.95,K.wm,M.MARBLE);for(const s of[-1,1])m.cb(s*(w/2-.03),0,0,.05,.88,d*.95,K.wm,M.MARBLE);for(let i=0;i<3;i++){const x=-w/2+w*(i+.5)/3;m.cyl(x,.62,d/2+.12,.18,.19,.08,0xA9A8A5,M.FABRIC,16);m.cb(x,.68,d/2+.29,.32,.2,.04,0x9C9B98,M.FABRIC);m.cyl(x,.02,d/2+.12,.02,.02,.6,K.gold,0,8);m.cyl(x,0,d/2+.12,.17,.17,.02,K.gold,0,16);m.cyl(x,1.85,0,.035,.035,.3,K.gold,0,10);m.cyl(x,1.83,0,.028,.028,.02,0xFFE6BE,M.GLOW,10);m.cyl(x,2.15,0,.004,.004,T.hh-2.15,K.blk,0,4,false)}},
 vanity(m,w,d,T){const z=-d/2;m.box(-w/2-.1,0,z,w/2+.1,T.hh,z+.025,0x2B2A2C,M.MARBLE);m.cb(0,.62,0,w,.2,d,K.wm,M.MARBLE);m.cb(0,.26,-.03,w*.9,.36,d*.86,K.blk);m.cyl(0,.82,.02,.12,.2,.13,K.white,0,22);m.cyl(0,.935,.02,.175,.175,.002,0xD5DBDB,0,20);m.cyl(-.0,.82,z+.08,.012,.012,.3,K.blk,0,6);m.cb(0,1.1,z+.14,.018,.018,.13,K.blk);disc(m,0,1.62,z+.035,.34,K.gold,0,1.25);disc(m,0,1.62,z+.042,.32,0xCDD5D6,M.METAL,1.25);for(const s of[-1,1]){m.cyl(s*Math.min(.52,w*.45),1.52,z+.18,.004,.004,T.hh-1.52,K.blk,0,4,false);m.ball(s*Math.min(.52,w*.45),1.46,z+.18,.075,.075,.075,0xFFF0D8,M.GLOW,10,8)}m.cb(w*.3,.82,.05,.2,.06,.14,K.white,M.FABRIC)},
 wc(m,w,d,T){m.cb(0,0,-d/2+.06,.7,1.15,.1,K.wm,M.MARBLE);m.cb(0,.12,.05,.34,.26,.46,K.white);m.cb(0,.38,.05,.36,.035,.48,K.white);m.cb(0,.95,-d/2+.115,.22,.14,.01,K.blk)},
 shower(m,w,d,T){m.cb(0,0,0,w,.03,d,0x4A4745,M.STONE);const H=T.hh;m.box(-w/2,0,-d/2,w/2,H,-d/2+.02,0x4E4A48,M.STONE);m.box(-w/2,1.05,-d/2+.02,-w/2+Math.min(.7,w*.6),1.38,-d/2+.03,K.wm,M.MARBLE);m.box(-w/2,1.38,-d/2+.02,-w/2+Math.min(.7,w*.6),1.392,-d/2+.05,0xFFE3B6,M.GLOW);m.cyl(w*.2,.9,-d/2+.08,.012,.012,1.3,0xB5B6B8,M.METAL,8);m.cb(w*.2,2.18,-d/2+.22,.02,.02,.3,0xB5B6B8,M.METAL);m.cyl(w*.2,2.15,-d/2+.36,.13,.13,.02,0xB5B6B8,M.METAL,18);m.cb(-w*.1,2.05,d/2-.02,w*.98,.03,.03,K.blk);m.cb(-w*.1,1.0,d/2,.4,.03,.05,K.gold);m.cb(-w*.1,.5,d/2+.01,.3,.52,.03,K.white,M.FABRIC)},
 ward(m,w,d,T){const z=-d/2,H=2.5;m.box(-w/2,0,z,w/2,H,z+.02,0x9B8777,M.WOOD);m.box(-w/2,H,z,w/2,H+.03,d/2,0x3B3632);m.box(-w/2,0,z,w/2,.06,d/2,0x3B3632);const n=Math.max(1,Math.round(w/.75));for(let i=0;i<=n;i++)m.cb(-w/2+w*i/n,0,0,.025,H,d,0x5A534D);
  for(let i=0;i<n;i++){const a=-w/2+w*i/n+.03,b=-w/2+w*(i+1)/n-.03;m.box(a,H-.02,z+.05,b,H-.005,z+.08,0xFFDDA8,M.GLOW);if(i%2===0){m.box(a,1.95,z+.04,b,1.97,d/2-.04,0xC4B6A8);m.cb((a+b)/2,1.85,0,b-a,.02,.02,K.blk);const k=Math.floor((b-a)/.075);for(let j=0;j<k;j++){const cc=[0x8D98A0,0xD9D2C8,0x2F3540,0xB9937A,0x5E6B62,0xC9C5BF,0x7A4A44][(j*5+i)%7];m.cb(a+.04+j*.075,.95-(j%3)*.08,0,.045,.88+(j%3)*.08,d*.62,cc,M.FABRIC)}m.box(a,.06,z+.04,b,.46,d/2-.03,0xD8D1C8);m.cb((a+b)/2,.26,d/2-.02,.16,.015,.02,K.gold)}else for(let s=0;s<5;s++){const y=.45+s*.42;m.box(a,y,z+.03,b,y+.02,d/2-.04,0xC4B6A8);m.cb((a+b)/2,y+.02,0,(b-a)*.66,.12+.06*(s%2),d*.5,[0xE4DCD0,0x9A7D67,0xB6BDC0,0x4B4A4E,0xD0B8A8][s],M.FABRIC)}}},
 door(m,w,d){m.cb(0,0,0,w+.16,2.35,.06,0x2A2523);m.cb(0,0,.02,w,2.25,.07,0x8A5636,M.WOOD);m.cb(w*.36,.75,.07,.075,.62,.04,K.blk);m.ball(w*.36,.9,.1,.03,.03,.03,0x2E2E30,0,8,6)}
};
const AFIX=[[0x8F5236,0x9A6A4C,0x93A39F],[0x24405E,0x2B4A6A,0x7E8E9C],[0x8F5236,0x6E4A35,0xA7A9A4],[0x6B6F73,0x3B5B5E,0x93A39F],[0x24405E,0x26476B,0x6F7F92],[0x7A3F45,0x6A3340,0xB7A6A8]];
['S1','S3','S4','S5','S7','S8'].forEach((k,i)=>Object.assign(TY[k],{cog:AFIX[i][0],pil:AFIX[i][1],bed:AFIX[i][2],sofa:i===3?0x86827C:K.char,n:i,L:k==='S3'||k==='S5'?-1:1,cur:i>3?0x4A4E60:0x7D6E63}));

const LOWM={living:1,reception:1,hall:1,bed:1,entry:1,kitchen:1,cinema:1,gaming:1,gym:1};
function plant(m,h=1.3){m.cyl(0,0,0,.17,.22,.42,C.char,M.PLAIN,10);for(let i=0;i<9;i++){const a=i*2.4,r=.22+.1*(i%3),y=.6+h*.5*((i*7%9)/9);m.ball(Math.cos(a)*r,y,Math.sin(a)*r,.2,.09,.14,0x52763A,M.LEAF,6,3)}}
function chandelier(m,y,r,n,q0=1){m.cyl(0,y-.06,0,r*.9,r*.9,.05,C.gold,M.METAL,18);for(let i=0;i<n;i++){const a=i*2.39996,q=r*.85*Math.sqrt((i+.5)/n),h=(.35+.5*((i*37%17)/17))*q0;m.cyl(Math.cos(a)*q,y-.1-h*1.7,Math.sin(a)*q,.018,.022,h,i%3?0xFFE6BC:0xFFF4DE,M.GLOW,5);m.cyl(Math.cos(a)*q,y-.1-h*.7,Math.sin(a)*q,.003,.003,h*.7,C.gold,M.METAL,3,false)}}
// ---- vegetation: crowns are leaf cards cut out in the shader, lit with soft crown normals
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function leafCard(m,x,y,z,n,w,h,roll,c,mt,ao,sn){const a=Math.abs(n[1])>.9?[1,0,0]:[0,1,0];let t=V3.norm(V3.cross(a,n)),b=V3.cross(n,t);const co=Math.cos(roll),si=Math.sin(roll);const T=V3.add(V3.mul(t,co),V3.mul(b,si)),B=V3.add(V3.mul(b,co),V3.mul(t,-si)),N=sn||n,k=[];
  for(const[u,q]of[[0,0],[1,0],[1,1],[0,1]]){m.uv=[u,q,ao];k.push(m.v(x+T[0]*(u-.5)*w+B[0]*(q-.5)*h,y+T[1]*(u-.5)*w+B[1]*(q-.5)*h,z+T[2]*(u-.5)*w+B[2]*(q-.5)*h,N[0],N[1],N[2],c,mt))}m.uv=[0,0,1];m.tri(k[0],k[1],k[2]);m.tri(k[0],k[2],k[3])}
function crown(m,cx,cy,cz,rx,ry,rz,n,s,c,mt,R){for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+R()*.5,q=i%4===3?.5+R()*.2:.78+R()*.24,d=[Math.cos(a)*r,y,Math.sin(a)*r],nn=V3.norm([d[0]+R()*.9-.45,d[1]*.7+R()*.9-.25,d[2]+R()*.9-.45]);const S=s*(.8+R()*.45);
  leafCard(m,cx+d[0]*rx*q,cy+d[1]*ry*q,cz+d[2]*rz*q,nn,S,S,R()*6.28,c,mt,Math.max(.1,Math.min(1,(q-.35)*1.2+.12+d[1]*.28)),V3.norm([d[0],d[1]*.8+.35,d[2]]))}}
function limb(m,a,b,r0,r1,c,n=6){const d=V3.norm(V3.sub(b,a)),t=V3.norm(V3.cross(Math.abs(d[1])>.95?[1,0,0]:[0,1,0],d)),u=V3.cross(d,t),s=[];m.uv=[0,0,.4];for(let i=0;i<=n;i++){const q=i/n*6.28319,k=V3.add(V3.mul(t,Math.cos(q)),V3.mul(u,Math.sin(q)));s.push([m.v(a[0]+k[0]*r0,a[1]+k[1]*r0,a[2]+k[2]*r0,...k,c,M.BARK),m.v(b[0]+k[0]*r1,b[1]+k[1]*r1,b[2]+k[2]*r1,...k,c,M.BARK)])}m.uv=[0,0,1];for(let i=0;i<n;i++){m.tri(s[i][0],s[i][1],s[i+1][1]);m.tri(s[i][0],s[i+1][1],s[i+1][0])}}
function tree(m){const R=rnd(77),K=0x6A5746;limb(m,[0,-.1,0],[.06,1.5,.03],.2,.14,K,7);const br=[[1.1,2.9,.5],[-1,3,.35],[.15,3.4,-1.05],[-.2,3.7,.7]];for(const e of br)limb(m,[.06,1.45,.03],e,.11,.04,K,5);
  crown(m,.05,3.75,0,1.75,1.35,1.65,34,1.75,0x5E7C34,M.LEAFC,R);crown(m,1.15,3.05,.55,1,.8,1,12,1.35,0x587631,M.LEAFC,R);crown(m,-1.1,3.15,.35,1,.85,1,12,1.35,0x668338,M.LEAFC,R);crown(m,.15,3.3,-1.15,.95,.8,.95,11,1.3,0x5A7831,M.LEAFC,R)}
function bloom(m){const R=rnd(31),K=0x7A6553;for(const e of[[.5,2.1,.25],[-.45,2.2,.2],[.05,2.4,-.5]])limb(m,[0,-.1,0],e,.1,.045,K,5);crown(m,0,2.75,0,1.45,1.1,1.4,30,1.35,0x5C7A38,M.BLOOM,R);crown(m,.75,2.3,.4,.8,.6,.8,9,1.05,0x5C7A38,M.BLOOM,R);crown(m,-.75,2.35,-.2,.8,.6,.8,9,1.05,0x5C7A38,M.BLOOM,R)}
function cypress(m){const R=rnd(9);limb(m,[0,-.1,0],[0,1,0],.1,.08,0x6A5746,5);for(let i=0;i<30;i++){const t=i/29,y=.45+t*4.7,r=.52*Math.sin(Math.PI*Math.min(1,.2+.8*(1-t)))*(t>.85?.55:1),a=i*2.4;const d=[Math.cos(a),.25,Math.sin(a)];leafCard(m,d[0]*r*.6,y,d[2]*r*.6,V3.norm([d[0]+R()*.4-.2,.05,d[2]+R()*.4-.2]),1.05*(1.12-t*.55),1.55*(1.1-t*.4),R()*.5-.25,0x3E5A2E,M.LEAFC,.45+.5*R(),V3.norm(d))}}
function bush(m){const R=rnd(5);crown(m,0,.55,0,.8,.55,.75,15,.95,0x5A7A34,M.BLOOM,R);crown(m,.7,.4,.25,.5,.4,.5,7,.75,0x5A7A34,M.BLOOM,R);crown(m,-.65,.42,-.2,.5,.4,.5,7,.75,0x628238,M.BLOOM,R)}
function shrub(m){const R=rnd(9);crown(m,0,.55,0,.85,.55,.8,16,.95,0x55742F,M.LEAFC,R);crown(m,.35,.45,.3,.5,.4,.5,8,.7,0x6C8A3C,M.LEAFC,R)}
function palm(m){const R=rnd(13),K=0x8A7258;let p=[0,-.1,0];for(let i=0;i<6;i++){const q=[.035*i*i*.5,1.1*(i+1),.02*i];m.uv=[0,0,1];limb(m,p,q,.25-.016*i,.232-.016*i,K,8);p=q}
  const top=[p[0],p[1]+.1,p[2]];m.uv=[0,0,.3];m.ball(top[0],top[1]-.15,top[2],.34,.42,.34,0x7F7A44,M.BARK,7,4);m.uv=[0,0,1];
  const n=26;for(let i=0;i<n;i++){const a=i*2.39996+R()*.3,ring=i/n,up=1.25-ring*1.75,L=2.6+R()*.55,co=Math.cos(a),si=Math.sin(a),S=4;let x=.1,y=0,g=up,pr=null;
    for(let j=0;j<=S;j++){const t=j/S,w=.62,dr=.3+.2*ring;const X=top[0]+co*x,Y=top[1]+y,Z=top[2]+si*x,ro=[];for(const[e,v]of[[-1,0],[0,.5],[1,1]]){m.uv=[t,v,.3+.7*Math.min(1,(1-ring)*.8+t*.5)];ro.push(m.v(X-si*e*w,Y-Math.abs(e)*w*dr,Z+co*e*w,-si*e*.45,.85,co*e*.45,ring>.82?0x857F48:0x5F7A3A,M.FROND))}
      if(pr)for(const q of[0,1]){m.tri(pr[q],pr[q+1],ro[q+1]);m.tri(pr[q],ro[q+1],ro[q])}pr=ro;x+=Math.cos(g)*L/S;y+=Math.sin(g)*L/S;g-=.38+.12*ring}}m.uv=[0,0,1]}
function hedge(m,x0,z0,x1,z1,h,R,c=0x4F6E2E,mt=M.LEAFC){m.box(x0+.08,0,z0+.08,x1-.08,h-.12,z1-.08,0x2F4420,M.LEAF);const L=Math.max(x1-x0,z1-z0),n=Math.round(L*7);for(let i=0;i<n;i++){const s=i%3,x=x0+(x1-x0)*R(),z=z0+(z1-z0)*R(),hz=x1-x0>z1-z0;if(s===0)leafCard(m,x,h-.05+R()*.06,z,V3.norm([R()-.5,1.4,R()-.5]),.62,.62,R()*6,c,mt,.85+R()*.15);else{const d=s===1?1:-1,y=h*(.15+.75*R());hz?leafCard(m,x,y,d>0?z1:z0,V3.norm([R()-.5,R()*.5,d*1.3]),.62,.62,R()*6,c,mt,.35+.6*y/h):leafCard(m,d>0?x1:x0,y,z,V3.norm([d*1.3,R()*.5,R()-.5]),.62,.62,R()*6,c,mt,.35+.6*y/h)}}}
function tuft(m,x,z,R,h=.17){for(let k=0;k<5;k++){const a=R()*6.28,co=Math.cos(a),si=Math.sin(a),w=.016+R()*.012,H=h*(.6+R()*.7),l=H*(.2+R()*.5),X=x+(R()-.5)*.2,Z=z+(R()-.5)*.2,c=0x6F8F3A;m.uv=[0,0,1];const p=m.v(X-si*w,0,Z+co*w,0,1,0,c,M.BLADE),q=m.v(X+si*w,0,Z-co*w,0,1,0,c,M.BLADE);m.uv=[0,1,1];const t=m.v(X+co*l,H,Z+si*l,0,1,0,c,M.BLADE);m.tri(p,q,t)}m.uv=[0,0,1]}
// ---- cars: lofted body with rounded sections, separate glasshouse, wheels, lamps. front = +z
const spl=(P,t)=>{let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],k=(t-b[0])/(c[0]-b[0]);const h=(x0,x1,x2,x3)=>{const m1=(x2-x0)*.5,m2=(x3-x1)*.5,k2=k*k,k3=k2*k;return(2*k3-3*k2+1)*x1+(k3-2*k2+k)*m1+(-2*k3+3*k2)*x2+(k3-k2)*m2};return b.slice(1).map((_,j)=>h(a[j+1],b[j+1],c[j+1],d[j+1]))};
function loft(m,rows,c,mt){const nr=rows.length,ns=rows[0].length,N=rows.map(()=>[]);for(let i=0;i<nr;i++)for(let j=0;j<ns;j++){const a=rows[Math.max(0,i-1)][j],b=rows[Math.min(nr-1,i+1)][j],d=rows[i][Math.max(0,j-1)],e=rows[i][Math.min(ns-1,j+1)];let n=V3.norm(V3.cross(V3.sub(e,d),V3.sub(b,a)));const p=rows[i][j];if(n[0]*p[0]+n[1]*(p[1]-.62)<-.05)n=V3.mul(n,-1);N[i][j]=n}
  const id=rows.map((r,i)=>r.map((p,j)=>m.v(p[0],p[1],p[2],...N[i][j],typeof c==='function'?c(i,j):c,mt)));for(let i=0;i<nr-1;i++)for(let j=0;j<ns-1;j++){m.tri(id[i][j],id[i+1][j],id[i+1][j+1]);m.tri(id[i][j],id[i+1][j+1],id[i][j+1])}}
function car(m,c,hi=false,suv=true){
  const L=suv?4.75:4.7,W=suv?.96:.9,H=suv?1.72:1.44,nz=hi?26:11,wr=suv?.39:.34,wz=[-1.42,1.45];
  // z, half width, shoulder height, deck height, sill height
  const B=suv?[[-2.38,.70,.78,.92,.5],[-2.28,.86,.92,1.02,.36],[-1.7,.95,.98,1.06,.27],[0,.96,.96,1.02,.25],[1.1,.95,.94,1.02,.26],[1.75,.93,.86,.95,.28],[2.2,.86,.76,.84,.32],[2.38,.68,.66,.72,.44]]:[[-2.35,.66,.72,.84,.46],[-2.22,.82,.84,.94,.34],[-1.6,.89,.88,.95,.22],[0,.9,.84,.9,.2],[1,.9,.82,.89,.2],[1.7,.87,.74,.81,.22],[2.18,.8,.62,.7,.26],[2.35,.62,.52,.58,.36]];
  const rows=[];for(let i=0;i<=nz;i++){const z=B[0][0]+(B[7][0]-B[0][0])*(.5-.5*Math.cos(Math.PI*i/nz)),[w,s,d,b]=spl(B,z);const S=hi?[[w*.86,b],[w*.965,b+.05],[w*1.0,b+(s-b)*.35],[w*.985,b+(s-b)*.68],[w*.99,s-.05],[w*.95,s+.0],[w*.8,d-.02],[w*.4,d+.015],[0,d+.02]]:[[w*.9,b],[w,b+(s-b)*.4],[w*.97,s-.02],[w*.8,d],[0,d+.02]];const r=S.map(p=>[p[0],p[1],z]);rows.push([...r,...r.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]])])}
  loft(m,rows,c,M.CAR);
  for(const e of[0,nz]){const r=rows[e],z=r[0][2],k=r.map(p=>m.v(p[0],p[1],z,0,.1,e?1:-1,c,M.CAR));for(let i=1;i<k.length-1;i++)m.tri(k[0],k[i],k[i+1])}
  // glasshouse
  const G=suv?[[-2.16,.74,1.0,1.04],[-1.98,.78,1.0,1.5],[-1.55,.78,1.0,H-.02],[-.5,.78,.98,H],[.25,.76,.98,H-.05],[.62,.75,.98,1.42],[1.2,.74,.98,1.0]]:[[-1.75,.7,.9,.94],[-1.2,.72,.9,1.26],[-.75,.72,.9,H-.01],[-.1,.71,.88,H],[.45,.7,.88,1.28],[1.15,.68,.86,.88]];
  const ng=hi?16:7,gr=[];for(let i=0;i<=ng;i++){const z=G[0][0]+(G[G.length-1][0]-G[0][0])*i/ng,[w,y0,y1]=spl(G,z),h=Math.max(.01,y1-y0),r=[[w*1.13,y0-.03],[w*1.07,y0+h*.5],[w*.98,y0+h*.86],[w*.8,y1-.0],[0,y1+.02]].map(p=>[p[0],p[1],z]);gr.push([...r,...r.slice(0,-1).reverse().map(p=>[-p[0],p[1],p[2]])])}
  loft(m,gr,0x0D1013,M.CAR);
  // roof skin and pillars
  const rf=gr.filter((r,i)=>r[4][1]>H-.09).map(r=>r.slice(2,7).map(p=>[p[0]*1.005,p[1]+.012,p[2]]));if(rf.length>1)loft(m,rf,suv&&hi?0x101214:c,M.CAR);
  if(hi)for(const s of[1,-1])for(const z of suv?[-1.3,-.28]:[-.62]){const q=spl(G,z);m.box(s*(q[0]*1.09)-.02,q[1],z-.045,s*(q[0]*1.0)+.02,q[2]-.1,z+.045,0x08090A,M.CAR)}
  const n=hi?20:9;for(const s of[1,-1])for(const z of wz){const x=s*(W-.02);
    // arch shadow, tyre, rim, spokes
    const disc=(r,X,col,mt,sq=1)=>{const o=m.v(X,wr,z,s,0,0,col,mt),k=[];for(let i=0;i<=n;i++){const a=i/n*6.28319;k.push(m.v(X,wr+Math.sin(a)*r,z+Math.cos(a)*r,s,0,0,col,mt))}for(let i=0;i<n;i++)m.tri(o,k[i],k[i+1])};
    disc(wr+.075,x+s*.012,0x0B0B0C,M.PLAIN);const t=[];for(let i=0;i<=n;i++){const a=i/n*6.28319,Y=Math.sin(a),Z=Math.cos(a);t.push([m.v(x-s*.2,wr+Y*wr,z+Z*wr,0,Y,Z,0x1A1B1C,M.TYRE),m.v(x+s*.03,wr+Y*wr,z+Z*wr,0,Y,Z,0x1A1B1C,M.TYRE)])}for(let i=0;i<n;i++){m.tri(t[i][0],t[i][1],t[i+1][1]);m.tri(t[i][0],t[i+1][1],t[i+1][0])}
    disc(wr,x+s*.03,0x1C1D1E,M.PLAIN);disc(wr*.7,x+s*.034,hi?0x2A2C2F:0xA9ADB2,M.METAL);
    if(hi)for(let i=0;i<10;i++){const a=i/10*6.28319+.1,co=Math.cos(a),si=Math.sin(a),w=.026,R1=wr*.68,X=x+s*.045,k=[[.05,-w],[R1,-w*.8],[R1,w*.8],[.05,w]].map(([r,q])=>m.v(X,wr+si*r+co*q,z+co*r-si*q,s,0,0,0xC7CBD0,M.METAL));m.tri(k[0],k[1],k[2]);m.tri(k[0],k[2],k[3])}
    if(hi)disc(.06,x+s*.05,0x8D9297,M.METAL)}
  const f=B[7][0],r=B[0][0],hy=suv?.8:.63,ty=suv?.92:.8;
  for(const s of[1,-1]){m.box(s>0?.42:-.84,hy-.05,f-.27,s>0?.84:-.42,hy+.045,f-.1,0x15181B,M.CAR);m.box(s>0?.46:-.82,hy+.005,f-.1,s>0?.82:-.46,hy+.03,f-.085,0xFFF6E2,M.GLOW);m.box(s>0?.4:-.82,ty-.05,r+.06,s>0?.82:-.4,ty+.03,r+.12,0xA5120D,M.GLOW);
    if(hi){m.ball(s*(W+.1),1.04-(suv?0:.12),.72,.12,.085,.07,c,M.CAR,8,5);m.box(s*W-.012,suv?.66:.58,-1.0,s*W+.012,suv?.675:.595,.95,0x0A0A0B,M.PLAIN);for(const z of[-.72,.3])m.box(s*(W-.005)-.018,suv?.84:.75,z,s*(W-.005)+.018,suv?.865:.775,z+.2,0xB8BCC1,M.METAL);m.box(s*W-.02,B[3][4]-.02,-1.0,s*W+.02,B[3][4]+.07,1.0,0x141516,M.PLAIN)}}
  m.box(-.4,hy-.2,f-.03,.4,hy+.02,f+.012,0x0C0D0E,M.CAR);if(hi){for(let i=0;i<5;i++)m.box(-.38,hy-.18+i*.04,f+.012,.38,hy-.168+i*.04,f+.022,0xB9BDC2,M.METAL);m.box(-.82,.3,f-.22,.82,.4,f-.02,0x111213,M.PLAIN);m.box(-.26,.45,f+.01,.26,.56,f+.03,0xF1F1EC,M.PLAIN);m.box(-.26,ty-.24,r-.02,.26,ty-.13,r+.0,0xF1F1EC,M.PLAIN);m.box(-.4,ty-.012,r+.02,.4,ty+.008,r+.05,0xA5120D,M.GLOW)}
}
const wrap=(o,f)=>{const m=new MB();f(m);return m};

// ---------------------------------------------------------------- façade features taken from the catalogue renders
function facade(T,m,g,lod){
  const Y=TY[T].h,b=Y[1],r=Y[2],K=M.METAL,W=0xF3EEE4,S=TY[T].clad[0],D=C.black;
  const rail=(f,x0,z0,x1,z1)=>{const al=Math.abs(x1-x0)>Math.abs(z1-z0);m[f].box(Math.min(x0,x1)-.03,b+.98,Math.min(z0,z1)-.03,Math.max(x0,x1)+.03,b+1.05,Math.max(z0,z1)+.03,D,K);const L=al?x1-x0:z1-z0,n=lod?Math.max(2,Math.round(Math.abs(L)/.6)):Math.round(Math.abs(L)/.16);for(let i=0;i<=n;i++){const x=al?x0+L*i/n:x0,z=al?z0:z0+L*i/n;m[f].box(x-.018,b+.55,z-.018,x+.018,b+.98,z+.018,D,K)}};
  // entrance portico with a tall arch
  for(const s of[-1,1]){m[1].box(s*1.65-.36,0,8.95,s*1.65+.36,r+.5,10.35,W);m[1].box(s*1.65-.46,0,8.95,s*1.65+.46,.55,10.45,S);m[1].box(s*1.65-.45,5.1,8.95,s*1.65+.45,5.35,10.45,W);m[1].box(s*1.95-.1,b-.4,7.8,s*1.95+.1,r,9.1,S)}
  const n=lod?10:22,R=1.3,cy=5.35;for(let i=0;i<n;i++){const x0=-R+2*R*i/n,x1=-R+2*R*(i+1)/n,xm=(x0+x1)/2,y=cy+Math.sqrt(R*R-xm*xm);m[1].box(x0,y,8.95,x1,r+.5,10.35,W,0,'xX');
    const a=Math.PI*(1-i/n),a2=Math.PI*(1-(i+1)/n);m[1].quad([[Math.cos(a)*R,cy+Math.sin(a)*R,10.38],[Math.cos(a2)*R,cy+Math.sin(a2)*R,10.38],[Math.cos(a2)*(R+.2),cy+Math.sin(a2)*(R+.2),10.42],[Math.cos(a)*(R+.2),cy+Math.sin(a)*(R+.2),10.42]],[0,0,1],0xFBF8F1,0)}
  m[1].box(-1.32,b-.5,9.0,1.32,6.75,9.06,0x202428,M.GLASS);for(const x of[-.66,0,.66])m[1].box(x-.035,b-.5,9.05,x+.035,6.6,9.12,D,K);for(const y of[4.6,5.6])m[1].box(-1.3,y,9.05,1.3,y+.06,9.12,D,K);
  m[1].taper(-2.35,r+.45,8.6,2.35,r+1.25,10.75,.3,W,0);m[1].taper(-2.1,r+.1,8.8,2.1,r+.5,10.55,.12,W,0);
  // front balconies
  for(const s of[-1,1]){const x0=Math.min(s*2.1,s*6.15),x1=Math.max(s*2.1,s*6.15);m[1].box(x0,b-.38,7.9,x1,b,9.3,W);m[1].box(x0,b,9.12,x1,b+.55,9.3,W);m[1].box(s*6.05-.09,b,7.9,s*6.05+.09,b+.55,9.3,W);rail(1,x0,9.2,x1,9.2);rail(1,s*6.05,7.95,s*6.05,9.2);
    m[1].box(s*6.2-.3,0,8.75,s*6.2+.3,b+1.15,9.5,W);m[1].box(s*6.2-.38,b+1.15,8.67,s*6.2+.38,b+1.28,9.58,W);m[1].box(x0+.3,b-.42,8,x1-.3,b-.38,9.1,0xFFD9A0,M.GLOW)
    m[1].box(s*4.1-.95,b+2.75,7.95,s*4.1+.95,b+2.95,8.12,W);m[1].box(s*4.1-1.35,b-.9,9.05,s*4.1+1.35,b-.7,9.25,W)}
  // rear balcony
  m[1].box(-5.9,b-.38,-9.25,5.85,b,-7.9,W);m[1].box(-5.9,b,-9.25,5.85,b+.55,-9.1,W);rail(1,-5.9,-9.17,5.85,-9.17);for(const x of[-5.6,0,5.5])m[1].box(x-.18,0,-9.2,x+.18,b-.38,-8.85,W);
  // plinth and string course
  for(const x of[-6.75,6.75])m[1].box(x-.08,b-.3,-7.9,x+.08,b-.12,7.9,W);
  if(T==='A'){const X=7.75,Z=8.75,x=3.1,z=3.7,y0=r+.12,y1=r+2.75,c=0x2C3957,q=(a,n)=>m[2].quad(a,V3.norm(n),c,M.TILE);
    q([[-X,y0,Z],[X,y0,Z],[x,y1,z],[-x,y1,z]],[0,.9,.5]);q([[X,y0,-Z],[-X,y0,-Z],[-x,y1,-z],[x,y1,-z]],[0,.9,-.5]);q([[X,y0,Z],[X,y0,-Z],[x,y1,-z],[x,y1,z]],[.5,.9,0]);q([[-X,y0,-Z],[-X,y0,Z],[-x,y1,z],[-x,y1,-z]],[-.5,.9,0]);
    m[2].box(-X-.12,r-.1,-Z-.12,X+.12,r+.13,Z+.12,W);
    for(const s of[-1,1]){m[2].box(s*x-.14,y1-.5,-z,s*x+.14,y1+.5,z,W);m[2].box(-x,y1-.5,s*z-.14,x,y1+.5,s*z+.14,W)}m[2].box(-x,y1-.45,-z,x,y1-.35,z,0xCFC6B8);m[2].box(-1.4,y1-.4,-2.2,1.6,y1+1.7,1.6,0xF4F1EA);
    for(const[a,d]of[[X,Z],[-X,Z],[X,-Z],[-X,-Z]]){const ex=Math.sign(a)*x,ez=Math.sign(d)*z,l=Math.hypot(ex-a,ez-d),nx=-(ez-d)/l*.13,nz=(ex-a)/l*.13;m[2].quad([[a+nx,y0+.12,d+nz],[a-nx,y0+.12,d-nz],[ex-nx,y1+.12,ez-nz],[ex+nx,y1+.12,ez+nz]],[0,1,0],0x243049,0)}
  }else{const X=7.5,Z=8.55;for(const s of[-1,1]){m[2].box(s*X-.16,r-.1,-Z,s*X+.16,r+1,Z,W);m[2].box(-X,r-.1,s*Z-.16,X,r+1,s*Z+.16,W);m[2].box(-X-.1,r+.95,s*Z-.24,X+.1,r+1.08,s*Z+.24,0xFBF9F4);m[2].box(s*X-.24,r+.95,-Z,s*X+.24,r+1.08,Z,0xFBF9F4)}
    m[2].box(-X,r+.02,-Z,X,r+.14,Z,0xC9C5BD,M.PAVE);m[2].box(1.2,r+.1,-2,4.2,r+2.7,1.4,0xF1EEE8);m[2].cyl(-1.6,r+.1,-.4,1.9,1.9,.5,0xD8D5CE,0,22);m[2].cyl(-1.6,r+.55,-.4,1.5,1.5,.14,0x202428,M.GLASS,22);
    for(let i=0;i<8;i++)m[2].box(-6.6+i*.36,r+2.5,3.6,-6.5+i*.36,r+2.65,7.6,C.wood,M.WOOD);for(const x of[-6.6,-3.9])for(const z of[3.7,7.5])m[2].box(x-.07,r,z-.07,x+.07,r+2.5,z+.07,C.wood,M.WOOD)}
}
function yard(T,m,g,det){ // garden, drive, walls; y=0 is street level
  const t=TY[T],zf=H[T].bb[3],zs=t.street,Y0=t.h[0],dx=H[T].arrow[0],P=M.PAVE;
  const hw=t.plot[0]/2-.25,gz=zs-.45;
  {const gy=-14.6,q=[[-hw,gy],[hw,gz]];m.quad([[q[0][0],.035,q[1][1]],[q[1][0],.035,q[1][1]],[q[1][0],.035,q[0][1]],[q[0][0],.035,q[0][1]]],[0,1,0],0x5E7B38,M.GRASS)}
  m.box(H[T].bb[0]-.9,0,H[T].bb[1]-.9,H[T].bb[2]+.9,.13,zf+.7,C.pave,P,'y');
  m.box(dx-1.7,0,zf-1,dx+1.7,.09,zs,C.pave,P,'y');
  for(let i=0;i<4;i++)m.box(dx-1.5,0,zf-1.4+(i*.38),dx+1.5,Y0-.02-i*.135,zf+.05+i*.38,C.travL,M.STONE,'y');
  const cs=1,cx=5.2;m.box(2.2,0,zf+.4,hw,.08,zs,0xA79F93,P,'y');
  const wall=(x0,x1)=>{if(x1-x0>.4){m.box(x0,0,gz-.12,x1,.55,gz+.12,C.travL,M.STONE,'y');if(det){for(let x=x0+.1;x<x1;x+=.16)m.box(x,.55,gz-.02,x+.035,1.35,gz+.02,C.black,M.METAL,'y');m.box(x0,1.32,gz-.03,x1,1.38,gz+.03,C.black,M.METAL)}else m.box(x0,.55,gz-.03,x1,1.2,gz+.03,C.char,M.SCREEN,'y')}};
  wall(-hw,Math.min(dx-1.8,cs<0?1e9:1e9));wall(dx+1.8,hw);
  const nx=dx+(cs>0?1.8:-2.9);m.box(nx,0,gz-.2,nx+1.15,1.45,gz+.2,C.travL,M.STONE,'y');m.box(nx+.2,.75,gz+.2,nx+.95,1.2,gz+.215,C.dark);m.box(nx,1.42,gz+.2,nx+1.15,1.46,gz+.24,0xFFD49C,M.GLOW);
  for(const s of[-1,1])m.box(s*hw-.09,0,-14.7,s*hw+.09,1.9,gz,0xC9BEAE,0,'y');
  if(0){const x0=cx-2.75,x1=cx+2.75,z0=gz+.6,z1=zs-.6;m.box(x0,2.6,z0,x1,2.78,z1,C.char,M.METAL);for(const x of[x0+.1,x1-.1])for(const z of[z0+.1,z1-.1])m.box(x-.07,0,z-.07,x+.07,2.6,z+.07,C.char,M.METAL)}
  m.box(-7.6,.03,-14.2,-3.6,.18,-10.6,C.wood,M.WOOD,'y');m.box(-3.2,.03,-13.2,2.6,.1,-11.9,C.pave,P,'y');m.cyl(5.2,.03,-12.2,1.5,1.5,.22,C.travL,M.STONE,24);m.cyl(5.2,.2,-12.2,1.2,1.2,.08,C.water,M.WATER,24);
  if(det){const o=m.t.slice(),[co,si,tx,tz,ty]=o;m.at(-5.6*co-13.6*si+tx,5.6*si-13.6*co+tz,Math.atan2(si,co),ty+.18);FU.sofa(m,2.6,.85,TY.B);m.t=o}
  if(det){const R=rnd(H[T].fl.length*991+T.charCodeAt(0)),bb=H[T].bb,cz=(zf+gz)/2+.1;
    const pv=(x,z)=>(x>bb[0]-1.1&&x<bb[2]+1.1&&z>bb[1]-1.1&&z<zf+.9)||(Math.abs(x-dx)<1.85)||(Math.abs(x-cx)<2.85&&z>gz)||(x<-3.4&&z<-10.4)||(x<2.8&&x>-3.4&&z<-11.7&&z>-13.4)||Math.hypot(x-5.2,z+12.2)<1.7||(x>2.1&&z>zf)||Math.abs(z-gz)<.2;
    const y0=-14.5;for(let i=0;i<3000;i++){const x=(R()*2-1)*(hw-.15),z=y0+(gz-.2-y0)*R();if(!pv(x,z))tuft(m,x,z,R)}
    for(const s of[-1,1]){const x=s*(hw-.45);if(Math.abs(x)-.4>Math.max(-bb[0],bb[2])+.6)hedge(m,x-.32,-13.5,x+.32,s>0?bb[3]:gz-.9,1.2,R)}
    const seg=[[-hw+.3,Math.min(dx,cx-1e9<0?dx:dx)-2.1],[dx+2.1,hw-.3]];for(const[a,b2]of seg.slice(0,1))if(b2-a>1)hedge(m,a,gz-.95,b2,gz-.3,.72,R,0x5A7A34,M.BLOOM);
    for(const x of[dx-1.75,dx+1.55])for(let z=zf+1.2;z<gz-1.2;z+=1.5){m.cyl(x+.1,0,z,.2,.26,.42,C.char,M.PLAIN,12);crown(m,x+.1,.72,z,.3,.3,.3,9,.5,0x55752F,M.LEAFC,R)}
    const put=(x,c,suv,f)=>{const o=m.t.slice();m.at(x,cz,f?Math.PI:0,.085);car(m,c,true,suv);m.t=o};put(cx-1.3,0xEDEBE7,true,false);put(cx+1.3,T==='A'?0x1D2A44:0x23272C,T==='B',false)}
  return{cx,cz:(zf+gz)/2+.1,gz,hw,zs}
}
const YD={};
// ---------------------------------------------------------------- low detail villa for the masterplan
function lodVilla(T){
  const m=new MB(),h=H[T],t=TY[T],n=h.fl.length;const q=[m,m,m,m];
  for(let f=0;f<n;f++){const F=h.fl[f],y0=f?t.h[f]:0,y1=t.h[f+1]||t.h[f]+3.4,[c,mt]=f===2&&T==='A'?[C.wood,M.WOOD]:t.clad;
    for(const r of F.k)m.box(r[0],y0-(f?.4:0),r[1],r[2],y1-.4,r[3],c,mt,'yY');
    for(const r of F.g){const w=r[2]-r[0]>r[3]-r[1],b=Math.max(r[2]-r[0],r[3]-r[1])<1.2?1.3:0;m.box(r[0]-(w?.12:0),t.h[f]+b,r[1]-(w?0:.12),r[2]+(w?.12:0),y1-.4,r[3]+(w?0:.12),0x202428,M.GLASS,'yY')}
    const ys=y1;for(const r of F.co)m.quad([[r[0],ys,r[3]],[r[2],ys,r[3]],[r[2],ys,r[1]],[r[0],ys,r[1]]],[0,1,0],f===n-1?0xB9B1A5:0xC2B8A8,M.PAVE);
    for(const r of F.e)m.box(r[0],ys+t.bh[0],r[1],r[2],ys+Math.max(.12,T==='A'?.1:t.bh[1]),r[3],t.band[0],t.band[1])}
  facade(T,q,null,true);YD[T]=yard(T,m,null,false);return m}
// ---------------------------------------------------------------- full villa
function flatDoor(I,F,r,y0,yc){const w=r[2]-r[0]>r[3]-r[1],L=w?r[2]-r[0]:r[3]-r[1],mid=w?(r[1]+r[3])/2:(r[0]+r[2])/2,a0=w?r[0]:r[1],bx=(a,b,ya,yb,th,c,mt)=>w?I.box(a,ya,mid-th,b,yb,mid+th,c,mt):I.box(mid-th,ya,a,mid+th,yb,b,c,mt);
  bx(a0-.02,a0+L+.02,y0+2.3,yc,.068,K.wall,M.PLASTER);bx(a0-.07,a0+L+.07,y0+2.25,y0+2.33,.085,K.white,0);for(const e of[a0,a0+L])bx(e-.07,e+.01+(e===a0?0:.06),y0,y0+2.3,.085,K.white,0);
  if(L>.95)return;const out=F.c.concat(F.op||[]);let best=null;for(const s of[-1,1])for(const e of[0,1]){const p=e?a0+L-.03:a0+.03,q=w?[p-.03,Math.min(mid,mid+s*(L+.05)),p+.03,Math.max(mid,mid+s*(L+.05))]:[Math.min(mid,mid+s*(L+.05)),p-.03,Math.max(mid,mid+s*(L+.05)),p+.03];const cx=(q[0]+q[2])/2,cz=(q[1]+q[3])/2;if(!out.some(o=>cx>o[0]&&cx<o[2]&&cz>o[1]&&cz<o[3]))continue;let k=0;for(const f of F.f)if(q[0]<f[3]&&q[2]>f[1]&&q[1]<f[4]&&q[3]>f[2])k+=3;for(const f of F.w)if(q[0]+.05<f[2]&&q[2]-.05>f[0]&&q[1]+.05<f[3]&&q[3]-.05>f[1])k+=.5;for(const f of F.d)if(f!==r&&q[0]<f[2]+.1&&q[2]>f[0]-.1&&q[1]<f[3]+.1&&q[3]>f[1]-.1)k+=2;if(!best||k<best.k)best={k,q,s,e}}
  if(!best||best.k>=3)return;const q=best.q;(F.leaf||(F.leaf=[])).push(q);I.box(q[0],y0+.01,q[1],q[2],y0+2.24,q[3],K.white,0);const z=w?[(q[0]+q[2])/2,best.s>0?q[3]-.09:q[1]+.09]:[best.s>0?q[2]-.09:q[0]+.09,(q[1]+q[3])/2];for(const s of[-1,1])w?I.cb(z[0]+s*.055,y0+1.02,z[1]-best.s*.03,.025,.025,.14,K.blk):I.cb(z[0]-best.s*.03,y0+1.02,z[1]+s*.055,.14,.025,.025,K.blk)}
function villa(T,E){
  const h=H[T],t=TY[T],n=h.fl.length,apt=!!h.apt,ext=[],glass=[],inn=[];for(let f=0;f<=n;f++){ext.push(new MB());glass.push(new MB());inn.push(new MB())}
  while(ext.length<4){ext.push(ext[ext.length-1]);glass.push(glass[glass.length-1])}
  for(let f=0;f<n;f++){
    const F=h.fl[f],y0=t.h[f],top=t.h[f+1]||t.h[f]+3.4,yc=top-.4,I=inn[f],X=ext[f],G=glass[f],[c,mt]=f===2&&T==='A'?[C.wood,M.WOOD]:t.clad;
    const ar=h.arrow,door=f||apt?null:F.g.slice().sort((a,b)=>Math.hypot((a[0]+a[2])/2-ar[0],(a[1]+a[3])/2-ar[1]+.3)-Math.hypot((b[0]+b[2])/2-ar[0],(b[1]+b[3])/2-ar[1]+.3))[0];
    for(const r of F.w){const wx=(r[0]+r[2])/2,wz=(r[1]+r[3])/2;if(!F.c.concat(F.ci,F.v).some(q=>wx>q[0]-.3&&wx<q[2]+.3&&wz>q[1]-.3&&wz<q[3]+.3)){X.box(r[0],y0,r[1],r[2],yc,r[3],C.marble,M.MARBLE);continue}I.box(r[0],y0,r[1],r[2],yc,r[3],apt&&T!=='P'?K.wall:C.plaster,M.PLASTER,'yY');I.quad([[r[0],yc-.002,r[3]],[r[2],yc-.002,r[3]],[r[2],yc-.002,r[1]],[r[0],yc-.002,r[1]]],[0,1,0],isApt(T)?0xF4F2EF:C.marble,0);
      I.box(r[0]-.012,y0,r[1]-.012,r[2]+.012,y0+(isApt(T)?.12:.1),r[3]+.012,isApt(T)?K.white:C.woodD,M.PLAIN,'yY')}
    for(const r of F.d){if(isApt(T)){flatDoor(I,F,r,y0,yc);continue}I.box(r[0]-.03,y0+2.35,r[1]-.03,r[2]+.03,yc,r[3]+.03,C.plaster,M.PLASTER);I.box(r[0]-.05,y0+2.3,r[1]-.05,r[2]+.05,y0+2.36,r[3]+.05,C.woodD,M.WOOD)}
    for(const r of F.k)X.box(r[0],apt?y0-.3:f?y0-.4:0,r[1],r[2],yc,r[3],c,mt,'y');
    for(const r of F.wd||[])I.quad([[r[0],y0+.004,r[3]],[r[2],y0+.004,r[3]],[r[2],y0+.004,r[1]],[r[0],y0+.004,r[1]]],[0,1,0],isApt(T)?0xAD9A87:0x8E6749,M.WOOD);
    for(const r of F.g){const w=r[2]-r[0]>r[3]-r[1],L=w?r[2]-r[0]:r[3]-r[1],a0=w?r[0]:r[1],mid=w?(r[1]+r[3])/2:(r[0]+r[2])/2;
      const bx=(m,a,b,ya,yb,th,cc,mm)=>w?m.box(a,ya,mid-th,b,yb,mid+th,cc,mm):m.box(mid-th,ya,a,mid+th,yb,b,cc,mm);
      if(r===door){bx(X,a0,a0+L,y0,yc,.06,C.bronze,M.WOOD);bx(X,a0+L/2-.012,a0+L/2+.012,y0,yc,.075,C.black,M.METAL);for(const s of[-.16,.16])bx(X,a0+L/2+s-.025,a0+L/2+s+.025,y0+.5,y0+2.4,.13,C.gold,M.METAL);continue}
      const sm=L<1.3&&!isApt(T),b=sm?1.45:.04,hd=sm?2.6:yc-y0;if(sm){bx(I,a0,a0+L,y0,y0+b,.1,C.plaster,M.PLASTER);bx(X,a0-.05,a0+L+.05,y0-.4,y0+b,.16,c,mt);bx(X,a0-.05,a0+L+.05,y0+hd,yc,.16,c,mt)}
      bx(G,a0,a0+L,y0+b,y0+hd,.012,0xBFD2D4,M.PANE);const k=Math.max(1,Math.round(L/1.5));for(let i=0;i<=k;i++){const a=a0+(L-.05)*i/k;bx(X,a,a+.05,y0+b,y0+hd,.05,isApt(T)?0x26272A:C.black,isApt(T)?0:M.METAL)}for(const e of[-1,1]){const a=e<0?a0:a0+L;bx(X,Math.min(a,a+e*.17),Math.max(a,a+e*.17),y0+b-.04,y0+hd,.17,isApt(T)?0x26272A:C.black,isApt(T)?0:M.METAL)}bx(X,a0,a0+L,y0+b-.04,y0+b+.02,.055,isApt(T)?0x26272A:C.black,isApt(T)?0:M.METAL);bx(X,a0,a0+L,y0+hd-.05,y0+hd,.055,isApt(T)?0x26272A:C.black,isApt(T)?0:M.METAL);
      if(!sm){const s=w?Math.sign(-mid)||1:Math.sign(-mid)||1,o=mid+s*.2;for(const e of[0,1]){const a=e?a0+L-.45:a0;for(let i=0;i<6;i++){const p=a+i*.075,zz=o+(i%2)*.05;w?I.box(p,y0+.02,zz,p+.07,yc-.02,zz+.02,t.cur,M.FABRIC,'yY'):I.box(zz,y0+.02,p,zz+.02,yc-.02,p+.07,t.cur,M.FABRIC,'yY')}if(isApt(T)&&L>1.9)for(let i=0;i<5;i++){const p=e?a0+L-.45-(i+1)*.07:a0+.45+i*.07,zz=mid+s*.13+(i%2)*.03;w?I.box(p,y0+.02,zz,p+.066,yc-.02,zz+.01,K.white,M.FABRIC,'yY'):I.box(zz,y0+.02,p,zz+.01,yc-.02,p+.066,K.white,M.FABRIC,'yY')}}}}
    // floor of this level + ceiling
    const fl=f?h.fl[f-1].ci:F.ci.concat(F.co);const fr=f?h.fl[f-1].ci:F.c;for(const r of fr)I.quad([[r[0],y0,r[3]],[r[2],y0,r[3]],[r[2],y0,r[1]],[r[0],y0,r[1]]],[0,1,0],isApt(T)?0xE4E0DA:C.floor,M.FLOOR);
    if(apt){for(const r of F.co)X.box(r[0],y0-.32,r[1],r[2],y0-.02,r[3],0xD8D5CF,0,'Y')}
    if(!f&&!apt){const bb=h.bb;X.box(bb[0]+.1,0,bb[1]+.3,bb[2]-.1,y0-.02,bb[3]-3.2,C.trav,M.STONE);const s=h.st[0][2];I.quad([[Math.min(...s.map(p=>p[0]))-.8,y0-.004,Math.max(...s.map(p=>p[1]))+.8],[Math.max(...s.map(p=>p[0]))+.8,y0-.004,Math.max(...s.map(p=>p[1]))+.8],[Math.max(...s.map(p=>p[0]))+.8,y0-.004,Math.min(...s.map(p=>p[1]))-.8],[Math.min(...s.map(p=>p[0]))-.8,y0-.004,Math.min(...s.map(p=>p[1]))-.8]],[0,1,0],C.floor,M.FLOOR)}
    // ceiling belongs to its own mesh so the doll-house view can lift it
    F._c=new MB();for(const r of F.c)F._c.quad([[r[0],yc,r[1]],[r[2],yc,r[1]],[r[2],yc,r[3]],[r[0],yc,r[3]]],[0,-1,0],C.ceil,M.CEIL);
    F._s=new MB();for(const r of apt?F.c:F.co)F._s.quad([[r[0],top,r[3]],[r[2],top,r[3]],[r[2],top,r[1]],[r[0],top,r[1]]],[0,1,0],f===n-1?0xB9B1A5:0xC2B8A8,M.PAVE);
    for(const r of F.e)F._s.box(r[0],top+t.bh[0],r[1],r[2],top+Math.max(.1,T==='A'?.1:t.bh[1]),r[3],t.band[0],t.band[1]);
    for(const r of F.b)glass[f].box((r[0]+r[2])/2-Math.max(.012,(r[2]-r[0])/2-.04),y0,(r[1]+r[3])/2-Math.max(.012,(r[3]-r[1])/2-.04),(r[0]+r[2])/2+Math.max(.012,(r[2]-r[0])/2-.04),y0+1.05,(r[1]+r[3])/2+Math.max(.012,(r[3]-r[1])/2-.04),0xBFD2D4,M.PANE);
    for(const q of F.f){const w=q[3]-q[1],d=q[4]-q[2],R=q[5],s=R%2;I.at((q[1]+q[3])/2,(q[2]+q[4])/2,R*Math.PI/2,y0);const lw=s?d:w,ld=s?w:d;if(isApt(T)){const a=R*Math.PI/2,bx=(q[1]+q[3])/2-Math.sin(a)*(ld/2+.12),bz=(q[2]+q[4])/2-Math.cos(a)*(ld/2+.12);t.hh=yc-y0;t.wall=F.w.some(r=>bx>r[0]-.06&&bx<r[2]+.06&&bz>r[1]-.06&&bz<r[3]+.06);if(q===F.f[0])t.tall=0;const out=(F.op||[]).some(r=>bx>r[0]&&bx<r[2]&&bz>r[1]&&bz<r[3]);const wr=F.w.find(r=>bx>r[0]-.06&&bx<r[2]+.06&&bz>r[1]-.06&&bz<r[3]+.06);let sh=0;if(wr){const fx=Math.sin(a),fz=Math.cos(a),cx=(q[1]+q[3])/2,cz=(q[2]+q[4])/2,face=Math.max(wr[0]*fx,wr[2]*fx)+Math.max(wr[1]*fz,wr[3]*fz);sh=Math.max(-.15,Math.min(.2,face+.004-(cx*fx+cz*fz-ld/2)));I.at(cx+fx*sh,cz+fz*sh,a,y0)}(AF[q[0]]||AF.side)(I,lw,ld,t);if(q[0]==='sofa'&&t.wall)picture(I,0,1.15,-ld/2+.01,1.15,1.35,t.n);if(q[0]==='shower'){glass[f].at((q[1]+q[3])/2,(q[2]+q[4])/2,a,y0);glass[f].cb(-lw*.1,.03,ld/2-.02,lw*.8,2.02,.012,0xBFD2D4,M.PANE);glass[f].at(0,0)}I.at(0,0);continue}(FU[q[0]]||FU.side)(I,lw,ld,t);
      const top2=(h.fl[f+1]?.v||[]).some(v=>{const x=(q[1]+q[3])/2,z=(q[2]+q[4])/2;return x>v[0]-.6&&x<v[2]+.6&&z>v[1]-.6&&z<v[3]+.6})&&t.h[f+2]&&f+2<n?t.h[f+2]-.45-y0:yc-y0;
      if(q[0]==='tv'&&lw>1.3){const pw=Math.min(lw,2.6),wl=(()=>{const a=R*Math.PI/2,bx=(q[1]+q[3])/2-Math.sin(a)*(ld/2+.12),bz=(q[2]+q[4])/2-Math.cos(a)*(ld/2+.12);return F.w.some(r=>bx>r[0]-.05&&bx<r[2]+.05&&bz>r[1]-.05&&bz<r[3]+.05)})();if(wl){I.cb(0,0,-ld/2+.02,pw,top2,.05,C.marble,M.MARBLE);for(const e of[-1,1]){I.cb(e*(pw/2+.03),0,-ld/2+.03,.05,top2,.06,C.gold,M.METAL);for(let i=0;i<6;i++)I.cb(e*(pw/2+.12+i*.075),0,-ld/2+.02,.04,top2,.05,t.acc,M.WOOD)}}}
      if(q[0]==='bed'){for(let i=0;i<Math.round((lw+1.2)/.09);i++)I.cb(-(lw+1.2)/2+i*.09,1.42,-ld/2+.02,.05,yc-y0-1.44,.035,t.acc,M.WOOD)}
      I.at(0,0)}
    // rugs, chandeliers, art, plants
    const seat=F.f.filter(q=>q[0]==='coffee');for(const q of seat){const x=(q[1]+q[3])/2,z=(q[2]+q[4])/2;I.box(x-1.7,y0,z-1.9,x+1.7,y0+.02,z+1.9,isApt(T)?0xD9D5CF:0xCFC4B6,M.FABRIC,'y');}
    const inV=(x,z)=>(h.fl[f+1]?.v||[]).some(v=>x>v[0]&&x<v[2]&&z>v[1]&&z<v[3]);
    const done=[];for(const q of F.f){if(!['coffee','dining','bed'].includes(q[0]))continue;const x=(q[1]+q[3])/2,z=(q[2]+q[4])/2;if(done.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.4))continue;done.push([x,z]);const V=inV(x,z)&&q[0]==='coffee';F._c.at(x,z,0,0);if(isApt(T)){if((F.op||[]).some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])){F._c.at(0,0);continue}lamp(F._c,yc,q[0],t.n);F._c.at(0,0);continue}chandelier(F._c,V&&n>f+2?(t.h[f+2]||0)-.45:yc,V?1.15:q[0]==='bed'?.42:.62,V?72:q[0]==='bed'?14:26,V?1.9:.5);F._c.at(0,0)}
    for(const l of F.l){if(['bath','wc','wash','hall','kitchen','entry','dress','gym'].includes(l[0])){for(const o of[-.9,.9]){F._c.at(l[1]+o,l[2],0,0);F._c.cyl(0,yc-.02,0,.07,.07,.015,0xFFEBC8,M.GLOW,10);F._c.at(0,0)}}}
    for(const v of F.v){for(const r of F.w){}}
  }
  // balconies of the flats: slate floor, dark handrail, two chairs and a planter
  if(isApt(T)){const F=h.fl[0],I=inn[0],X=ext[0],y=t.h[0];for(const r of F.bal||[]){I.quad([[r[0],y+.006,r[3]],[r[2],y+.006,r[3]],[r[2],y+.006,r[1]],[r[0],y+.006,r[1]]],[0,1,0],0x6E7476,M.PAVE);
    const ez=r[0]+.75,mz=(r[1]+r[3])/2+.08;for(const q of[0,1]){I.at(ez+q*1.35,mz,q?-1.9:1.9,y);AF.arm(I,.8,.8,t)}I.at(ez+.68,mz-.1,0,y);AF.side(I);I.at(0,0);I.at(r[2]-.35,mz-.2,0,y);I.cb(0,0,0,.4,.5,.4,0x3A3A3C);for(let i=0;i<26;i++){const a=i*2.4,e=.25+.3*((i*7)%5)/5;limb(I,[0,.48,0],[Math.cos(a)*e*.7,.75+e*1.3,Math.sin(a)*e*.7],.012,.03,i%3?0x4F6E36:0x6B8A48,3)}I.at(0,0)}
    for(const r of F.b)X.box(r[0]-.03,y+1.05,r[1]-.03,r[2]+.03,y+1.1,r[3]+.03,0x26272A,0)}
  // stairs
  for(const[f,w,p]of h.st){const y0=t.h[f],y1=t.h[f+1];let L=0;const sg=[];for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);sg.push(l);L+=l}
    const N=22,I=inn[f];let k=0;for(let i=0;i<N;i++){const s=(i+.5)/N*L;let a=0,j=0;while(j<sg.length-1&&s>a+sg[j]){a+=sg[j];j++}const u=(s-a)/sg[j],x=p[j][0]+(p[j+1][0]-p[j][0])*u,z=p[j][1]+(p[j+1][1]-p[j][1])*u,hz=Math.abs(p[j+1][0]-p[j][0])>Math.abs(p[j+1][1]-p[j][1]),y=y0+(y1-y0)*(i+1)/N,tr=L/N*.62;
      I.box(x-(hz?tr:w/2),y-.075,z-(hz?w/2:tr),x+(hz?tr:w/2),y,z+(hz?w/2:tr),C.travL,M.MARBLE===8?M.STONE:0);I.box(x-(hz?.02:w/2),y-.1,z-(hz?w/2:.02),x+(hz?.02:w/2),y-.08,z+(hz?w/2:.02),0xFFD59B,M.GLOW)}}
  const yd=new MB(),yg=new MB();if(T[0]==='S'){yd.cyl(0,AY-1.2,0,46,46,.5,0xE4EAF1,0,48)}if(!apt){facade(T,ext,glass,false);YD[T]=yard(T,yd,yg,true)}
  return{T,n,ext:ext.slice(0,Math.max(n+1,4)),glass,inn,ceil:h.fl.map(F=>F._c),slab:h.fl.map(F=>F._s),yd,yg}
}
// distance fields for soft interior light: walls and furniture, one channel per level
function fields(T){const N=256,S=40,A=new Uint8Array(N*N*4).fill(255),B=new Uint8Array(N*N*4).fill(255);
  H[T].fl.forEach((F,f)=>{const go=(rs,out)=>{const d=new Float32Array(N*N).fill(99);for(const r of rs){const a=Math.max(0,Math.floor((r[0]/S+.5)*N)),b=Math.min(N-1,Math.ceil((r[2]/S+.5)*N)-1),c=Math.max(0,Math.floor((r[1]/S+.5)*N)),e=Math.min(N-1,Math.ceil((r[3]/S+.5)*N)-1);for(let z=c;z<=Math.max(c,e);z++)for(let x=a;x<=Math.max(a,b);x++)d[z*N+x]=0}
      const q=1.4142;for(let z=1;z<N;z++)for(let x=1;x<N-1;x++){const i=z*N+x;d[i]=Math.min(d[i],d[i-1]+1,d[i-N]+1,d[i-N-1]+q,d[i-N+1]+q)}for(let z=N-2;z>=0;z--)for(let x=N-2;x>0;x--){const i=z*N+x;d[i]=Math.min(d[i],d[i+1]+1,d[i+N]+1,d[i+N+1]+q,d[i+N-1]+q)}
      for(let i=0;i<N*N;i++)out[i*4+f]=Math.min(255,d[i]*S/N*255)};
    go(F.w.concat(F.g),A);go(F.f.map(q=>[q[1],q[2],q[3],q[4]]),B)});return[A,B]}

// ---------------------------------------------------------------- residential tower, proportions and floor count read off the catalogue renders
const FLH=3.3,TOP=n=>6.2+n*FLH;
function tower(m,N){const FH=FLH,y0=6.2,H=TOP(N),W=0xECE8E1,WS=0xD9D2C7,RL=0xA9CDD0,ST=0x77675C,GL=0x2A333B,DK=0x4F4742,NW=N-4,Hw=y0+NW*FH;
  m.box(-11.2,0,-13.4,11.2,H,13.4,GL,M.CURT,'yY');
  for(const s of[-1,1]){
    // white flanks of the core, a dark louvre slot beside the frame
    m.box(Math.min(s*11.2,s*12),0,-12.6,Math.max(s*11.2,s*12),H,12.6,W,0,'y');for(const z of[-1,1]){m.box(s*11.75-.55,0,z*13.7-1.3,s*11.75+.55,H+.1,z*13.7+1.3,W,0,'y');m.box(s*10.7-.35,y0,z*13.5-.25,s*10.7+.35,H,z*13.5+.25,0x2B2D2F)}
    // pale shoulder with balconies on its outer face, one floor below the crown
    const Hs=H-FH*.6;m.box(Math.min(s*12,s*16.2),0,-6.2,Math.max(s*12,s*16.2),Hs,6.2,WS,M.BRICK,'y');for(const z of[-1,1])m.box(s*16.3-.5,0,z*6-.3,s*16.3+.95,Hs+.4,z*6+.3,W,0,'y');
    for(let i=0;i<N;i++){const y=y0+i*FH;m.box(s*16.25-.06,y+.35,-5.4,s*16.25+.06,y+2.75,5.4,GL,M.CURT,'yYzZ');if(i){m.box(Math.min(s*16.2,s*17.5),y-.18,-5.7,Math.max(s*16.2,s*17.5),y+.12,5.7,W);m.box(s*17.44-.05,y+.12,-5.7,s*17.44+.05,y+1.12,5.7,RL,M.RAIL,'yY')}}
    // dark stone wings, four floors lower, with a column of windows and small ledges
    for(const z of[-1,1]){const x0=Math.min(s*12,s*15.6),x1=Math.max(s*12,s*15.6),a=Math.min(z*6.2,z*12.2),c=Math.max(z*6.2,z*12.2);m.box(x0,0,a,x1,Hw,c,ST,M.BRICK,'y');m.box(x0,Hw,z*12.15-.05,x1,Hw+1.1,z*12.15+.05,RL,M.RAIL);m.box(s*15.55-.05,Hw,a,s*15.55+.05,Hw+1.1,c,RL,M.RAIL);
      for(let i=0;i<NW;i++){const y=y0+i*FH;m.box(s*13.6-.75,y+.35,z*12.2-.05,s*13.6+.75,y+2.65,z*12.2+.05,GL,M.CURT,'yYxX');m.box(s*13.6-.95,y+.12,z*12.2-.4,s*13.6+.95,y+.3,z*12.2+.4,W)}}}
  // full-width floor slabs, balconies left and right whose length shifts from floor to floor
  for(const z of[-1,1]){for(let i=0;i<=N;i++){const y=y0+i*FH-(i===N?.5:0);m.box(-11.2,y-.17,Math.min(z*13.3,z*14),11.2,y+.13,Math.max(z*13.3,z*14),W);if(i===N)break;if(!i)continue;const t=i/N,a=-11.1+8+7*Math.max(0,(t-.45)/.55),b=11.1-(6.6+(t>.72?1.4:0));
      for(const[x0,x1]of[[-11.1,a],[Math.max(b,a+.6),11.1]]){m.box(x0,y-.17,Math.min(z*14,z*15.3),x1,y+.13,Math.max(z*14,z*15.3),W);m.box(x0,y+.13,z*15.25-.05,x1,y+1.1,z*15.25+.05,RL,M.RAIL,'yY');m.box(x0,y+1.1,z*15.25-.06,x1,y+1.16,z*15.25+.06,0xDDE4E3,0,'xXy');const e=x0<-11?x1:x0;m.box(e-.05,y+.13,Math.min(z*14,z*15.25),e+.05,y+1.13,Math.max(z*14,z*15.25),RL,M.RAIL,'yY')}}}
  // dark crown and its sloping louvre screen
  m.box(-12.5,H-.4,-15,12.5,H+4.6,15,DK,0,'Y');for(const z of[-1,1])for(let i=1;i<10;i++)m.box(-12.5+i*2.5-.03,H-.35,z*15.01-.02,-12.5+i*2.5+.03,H+4.55,z*15.01+.02,0x3A322E,0,'yY');for(const z of[-1,1])m.box(-12.55,H-.55,z*15-.1,12.55,H-.35,z*15+.1,0xEDE8DF);m.box(-12.3,H+4.1,-14.8,12.3,H+4.2,14.8,0xC6C0B7,M.PAVE);
  for(const z of[-1,1]){m.box(-12.5,H+4.6,z*14.7-.25,12.5,H+4.75,z*14.7+.25,DK)}
  m.box(-6.2,H+4.2,-7,6.2,H+6.6,7,DK);m.box(3.4,H+6.6,-6,6.2,H+8.6,6,0x4B443F);for(const z of[-1,1])for(let i=0;i<40;i++){const x=-10.5+i*.42;m.box(x,H+4.6,z*12.4-.1,x+.14,H+5+i*.105,z*12.4+.1,0x4A403B,0,'y')}}
