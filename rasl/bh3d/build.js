// Villas (from the catalogue floor plans), furniture, plants, cars and the project site.
'use strict';
const C={white:0xE9E4DB,trav:0xCDBFAB,travL:0xDDD3C5,beige:0xCFC4B4,taupe:0x9A8F84,grey:0x8C8781,dark:0x2E2C2C,black:0x1B1A1B,bronze:0x5A4231,wood:0x8C6647,woodD:0x6B4730,marble:0x3A3230,plaster:0xD6C8B5,ceil:0xE9E1D5,floor:0xD0C3B2,lawn:0x5F7F34,pave:0xB9AC9A,cream:0xE6DCCB,rust:0xA8502C,wine:0x6E1F33,gold:0xC9A063,char:0x3B3937,linen:0xF2ECE2,water:0x3FB4C4};
const TY={
 A:{h:[.6,4.3,7.7,11],clad:[C.trav,M.STONE],band:[C.white,M.PLAIN],bh:[-.5,.62],street:17.5,side:18,cur:C.linen,acc:C.wood,sofa:C.linen,pil:C.gold,plot:[33,33]},
 B:{h:[.6,4.2,7.6,10.8],clad:[0xAFA598,M.STONE],band:[C.dark,M.METAL],bh:[-.42,.1],street:19.5,side:10.7,cur:C.cream,acc:C.woodD,sofa:0xD9CDBB,pil:C.bronze,plot:[21.8,30]},
 C:{h:[.6,4.2,7.6,10.8],clad:[C.travL,M.STONE],band:[0xD8D0C4,M.PLAIN],bh:[-.45,.12],street:17.5,side:9.6,cur:C.linen,acc:C.wood,sofa:0xE3D8C8,pil:C.rust,plot:[19.6,25]},
 D:{h:[.55,4.1,7.5],clad:[0xA79E94,M.STONE],band:[C.white,M.PLAIN],bh:[-.5,.16],street:16,side:7.6,cur:C.cream,acc:C.woodD,sofa:0x4A4644,pil:C.linen,plot:[15.4,20.1]},
 E:{h:[.55,4.1,7.5],clad:[C.travL,M.STONE],band:[C.char,M.METAL],bh:[-.4,.1],street:15.5,side:6.3,cur:C.linen,acc:C.wood,sofa:0xEDE3D6,pil:C.wine,plot:[12.8,21]}
};
TY.F=TY.B;TY.G=TY.A;
const HK=t=>t==='F'?'B':t==='G'?'A':t;
// ---------------------------------------------------------------- furniture; w = along local x, d = depth, front = +z
const FU={
 sofa(m,w,d,T){const c=T.sofa;m.cb(0,.06,0,w,.3,d,c,M.FABRIC);m.cb(0,.36,.08,w-.36,.13,d-.3,c,M.FABRIC);m.cb(0,.36,-d/2+.12,w,.42,.24,c,M.FABRIC);for(const s of[-1,1])m.cb(s*(w/2-.1),.36,0,.2,.24,d,c,M.FABRIC);
  const n=Math.max(2,Math.round(w/.8));for(let i=0;i<n;i++){const x=-w/2+.3+(w-.6)*(i+.5)/n;m.cb(x,.48,-d/2+.3,(w-.6)/n-.06,.34,.16,i%2?c:T.pil,M.FABRIC)}m.cb(0,0,0,w-.1,.07,d-.1,C.gold,M.METAL)},
 arm(m,w,d,T){const c=T.pil;m.cb(0,.1,.02,w*.92,.3,d*.86,c,M.FABRIC);m.cb(0,.4,-d/2+.14,w*.92,.42,.2,c,M.FABRIC);for(const s of[-1,1])m.cb(s*(w*.46-.08),.4,.02,.16,.2,d*.8,c,M.FABRIC);m.cyl(0,0,0,.24,.2,.1,C.gold,M.METAL,10)},
 chair(m,w,d,T){m.cyl(0,.38,0,.25,.27,.1,T.pil,M.FABRIC,10);m.box(-.24,.46,-.27,.24,.86,-.2,T.pil,M.FABRIC);for(const[x,z]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])m.cb(x,0,z,.035,.4,.035,C.gold,M.METAL)},
 coffee(m,w,d){m.cb(0,.3,0,w,.09,d,C.marble,M.MARBLE);m.cb(0,0,0,w*.7,.3,d*.6,C.gold,M.METAL);m.cyl(w*.2,.39,0,.07,.1,.2,C.gold,M.METAL,8);m.ball(-w*.2,.45,0,.12,.07,.12,C.linen,0,8,4)},
 side(m){m.cyl(0,.5,0,.22,.22,.03,C.marble,M.MARBLE,14);m.cyl(0,0,0,.05,.05,.5,C.gold,M.METAL,8);m.cyl(0,.53,0,.02,.02,.2,C.gold,M.METAL,6);m.cyl(0,.72,0,.15,.1,.2,0xFFE2B0,M.GLOW,12)},
 dining(m,w,d){const tw=w-1.1,td=Math.max(.8,d-.95);m.cb(0,.72,0,tw,.06,td,C.marble,M.MARBLE);for(const s of[-1,1])m.cb(s*tw*.3,0,0,.35,.72,td*.5,C.gold,M.METAL);const n=Math.max(2,Math.round(tw/.65));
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
 poolt(m,w,d){m.cb(0,.72,0,w,.14,d,C.woodD,M.WOOD);m.cb(0,.8,0,w-.24,.065,d-.24,0x1F6B52,M.FABRIC);for(const x of[-1,1])for(const z of[-1,1])m.cb(x*(w/2-.15),0,z*(d/2-.15),.14,.72,.14,C.woodD,M.WOOD);m.cb(0,1.9,0,w*.5,.08,.2,0xFFE0A8,M.GLOW)}
};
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
function facade(T,m,g,lod){ // m[f]: opaque exterior per level (0,1,2,3=roof), g[f]: glass
  const Y=TY[T].h,[S,MA]=[M.STONE,M.MARBLE],W=M.WOOD,K=M.METAL;
  const can=(f,x0,z0,x1,z1,y,c=C.woodD,t=.28)=>{m[f].box(x0,y,z0,x1,y+t,z1,c,K,'yY');m[f].quad([[x0,y+t,z1],[x1,y+t,z1],[x1,y+t,z0],[x0,y+t,z0]],[0,1,0],T==='A'?0x8A7564:0x55504C,T==='A'?W:0);m[f].quad([[x0+.12,y-.004,z0+.12],[x1-.12,y-.004,z0+.12],[x1-.12,y-.004,z1-.12],[x0+.12,y-.004,z1-.12]],[0,-1,0],C.wood,W);
    for(const[a,b,c2,d]of[[x0+.2,z1-.3,x1-.2,z1-.24],[x0+.2,z0+.24,x1-.2,z0+.3]])m[f].box(a,y-.03,b,c2,y-.005,d,0xFFD9A0,M.GLOW)};
  const pan=(f,x0,y0,z0,x1,y1,z1)=>{(g?g[f]:m[f]).box(x0,y0,z0,x1,y1,z1,0xBFD2D4,g?M.PANE:M.GLASS);m[f].box(x0,y1,z0-.01,x1,y1+.04,z1+.01,C.dark,K)};
  const pergola=(f,x0,z0,x1,z1,y,n,al='x')=>{m[f].box(x0,y,z0,x1,y+.22,z0+.14,C.dark,K);m[f].box(x0,y,z1-.14,x1,y+.22,z1,C.dark,K);m[f].box(x0,y,z0,x0+.14,y+.22,z1,C.dark,K);m[f].box(x1-.14,y,z0,x1,y+.22,z1,C.dark,K);for(let i=1;i<n;i++){if(al==='x'){const x=x0+(x1-x0)*i/n;m[f].box(x-.04,y+.04,z0,x+.04,y+.2,z1,C.dark,K)}else{const z=z0+(z1-z0)*i/n;m[f].box(x0,y+.04,z-.04,x1,y+.2,z+.04,C.dark,K)}}};
  const up=(f,x0,z0,x1,y,z1)=>m[f].box(x0,y,z0,x1,y+.05,z1,0xFFC98A,M.GLOW);
  if(T==='E'){
    const x0=-5.75,x1=-1.55,z0=7.7,z1=9.35,a=Y[1]-.42,b=Y[2]-.05,t=.34; // framed box
    m[1].box(x0,a,z0,x1,a+t,z1,C.char,K);m[1].box(x0,b-t,z0,x1,b,z1,C.char,K);m[1].box(x0,a,z0,x0+t,b,z1,C.char,K);m[1].box(x1-t,a,z0,x1,b,z1,C.char,K);
    m[1].box(x0+t,b-t-.02,z0,x1-t,b-t,z1-.05,C.wood,W);m[1].box(x0+t,a+t,z0,x0+t+.03,b-t,z1-.06,C.wood,W);m[1].box(x1-t-.03,a+t,z0,x1-t,b-t,z1-.06,C.wood,W);up(1,x0+t,z0+.1,x1-t,b-t-.07,z0+.16);
    pan(1,x0+t,a+t,z1-.14,x1-t,a+t+.95,z1-.11);
    m[1].box(-1.5,0,7.25,1.95,Y[2]+.55,7.55,C.travL,S);m[1].box(-1.5,0,7.25,-.75,Y[2]+.55,8.6,C.travL,S);m[1].box(1.15,0,7.0,1.95,Y[2]+.55,8.6,C.travL,S);
    m[1].box(-.75,Y[0]+2.95,7.3,1.15,Y[2]+.55,8.35,0x4B423A,W);
    m[1].box(1.95,Y[1]-.35,4.5,5.75,Y[1]+.02,6.1,C.char,K);pan(1,2.0,Y[1]+.02,6.02,5.7,Y[1]+1,6.05);
    pergola(2,-5.2,-1.6,1.9,7.2,Y[2]+1.75,34);for(const[x,z]of[[-5,-1.4],[1.7,-1.4],[-5,6.9],[1.7,6.9]])m[2].box(x-.07,Y[2],z-.07,x+.07,Y[2]+1.75,z+.07,C.dark,K);
    m[2].box(-5.66,Y[2],-4.2,-2.2,Y[2]+2.2,-1.2,C.travL,S);
  }
  if(T==='D'){
    const b=Y[1],r=Y[2];
    const band=(y,x0,z0,x1,z1,h=.62)=>{m[1].taper(x0,y-.45,z0,x1,y-.45+h,z1,.42,C.white,0,C.wood,W);m[1].box(x0+.7,y-.48,z1-.75,x1-.7,y-.455,z1-.7,0xFFD29A,M.GLOW)};
    band(b,-6.2,7.35,5.9,9.35);band(b,1.0,4.3,6.4,9.3);band(r+.02,-6.2,7.2,2.4,9.15,.7);band(r+.02,1.6,4.2,6.6,8.4,.7);
    pan(1,-6.1,b+.17,9.2,5.8,b+1.05,9.23);pan(1,5.78,b+.17,4.8,5.81,b+1.05,9.2);pan(2,-6.05,r+.27,8.95,2.3,r+1.1,8.98);pan(2,2.3,r+.27,8.2,6.4,r+1.1,8.23);
    m[0].box(-7.1,0,5.9,-6.15,Y[2]+1.15,8.5,C.marble,MA);m[1].box(-7.1,b-.4,6,-6.15,r+1.15,8.5,C.marble,MA,'y');
    m[0].box(-2.45,0,7.5,-1.15,b-.45,8.3,C.marble,MA);m[0].box(.95,0,7.5,1.75,b-.45,8.6,C.marble,MA);
    m[1].box(-2.45,b+.15,7.5,1.3,r-.45,8.55,C.marble,MA);m[1].box(-.7,b+.5,8.5,.5,r-1.1,8.58,C.woodD,W);
    m[2].box(-2.2,r,-5.7,2.6,r+2.9,.6,0x5C5149,W);can(2,-2.9,-6.3,3.3,3.2,r+2.9,C.char);pergola(2,-6.4,-7.4,-2.4,2.2,r+2.55,26);
    for(const[x,z]of[[-6.25,2.05],[-6.25,-7.25]])m[2].box(x-.07,r,z-.07,x+.07,r+2.6,z+.07,C.dark,K);
  }
  if(T==='C'){
    const b=Y[1],r=Y[2];
    m[1].box(-8.0,0,7.4,-7.0,r+.5,9.0,0xD8D0C4,0);m[1].box(-8.0,r-.55,7.4,-2.4,r+.5,9.0,0xD8D0C4,0);m[1].box(-3.3,0,7.4,-2.4,r+.5,9.0,0xD8D0C4,0);m[1].box(-2.4,0,7.35,-1.45,r+.15,8.4,C.dark,W);m[1].box(-7.0,r-.62,7.5,-3.3,r-.56,8.9,C.wood,W);
    can(1,-1.4,4.4,7.95,9.95,r+.02,C.char,.3);
    m[0].box(2.1,b-.75,9.6,7.95,b+.1,10.6,C.trav,S);m[0].box(2.1,0,9.6,2.9,b-.7,10.6,C.trav,S);m[0].box(7.1,0,9.6,7.95,b-.7,10.6,C.trav,S);pan(1,2.2,b+.1,10.45,7.9,b+1.05,10.48);
    m[1].box(7.7,b,7.8,7.95,r,10.4,C.trav,S);m[1].box(2.05,b,7.7,2.3,r,8.6,C.wood,W);
    can(2,-4.6,-5.6,5.6,4.6,Y[3]-.1,C.char,.34);m[2].box(-3.7,r,4.0,3.0,Y[3]-.1,4.25,C.taupe,W);
    pergola(0,3.0,11.4,8.3,16.9,2.75,9,'z');for(const[x,z]of[[3.1,16.8],[8.2,16.8],[8.2,11.5]])m[0].box(x-.08,0,z-.08,x+.08,2.75,z+.08,C.dark,K);
  }
  if(T==='B'){
    const b=Y[1],r=Y[2];
    can(1,-10.2,8.0,-1.2,11.6,b-.25,C.dark,.35);can(1,-10.2,4.0,-8.1,11.6,b-.25,C.dark,.35);
    m[1].box(-8.5,b,9.5,-8.0,r+.2,11.0,C.dark,K);m[1].box(-8.5,r-.25,9.4,-3.1,r+.3,11.0,C.dark,K,'');m[1].quad([[-8,r-.26,9.6],[-3.2,r-.26,9.6],[-3.2,r-.26,10.9],[-8,r-.26,10.9]],[0,-1,0],C.wood,W);
    m[1].box(-3.1,0,9.45,-1.0,r+.75,10.6,0xCFC7BD,S);m[1].box(-2.75,.8,10.6,-2.69,r+.4,10.63,C.dark,K);m[1].box(-2.45,.8,10.6,-2.39,r+.4,10.63,C.dark,K);
    m[0].box(-1.0,0,7.9,-.85,Y[0],8.0,C.marble,MA);m[1].box(-1.0,b-1.1,7.55,2.3,r+.1,8.0,C.marble,MA);m[2].box(-1.6,r,3.9,3.4,Y[3],4.35,C.marble,MA);
    m[1].box(2.2,b-.4,9.4,8.35,b+.08,12.2,C.dark,K);pan(1,2.4,b+.08,12.05,8.2,b+1.02,12.08);m[1].box(7.95,b,9.4,8.35,r+.1,12.0,0xCFC7BD,S);
    pergola(1,2.1,9.3,8.4,12.3,r+.02,30);m[1].box(2.2,r-.02,9.4,8.3,r+.02,9.8,0xFFCB90,M.GLOW);
    m[0].box(8.0,0,10.8,8.35,b-.4,12,0xCFC7BD,S);
    can(2,-5.4,-7.2,6.2,8.4,Y[3]-.05,C.char,.4);
  }
  if(T==='A'){
    const b=Y[1],r=Y[2];
    // wings: white sloped balcony bands on the pool side and street side
    const band=(f,y,x0,z0,x1,z1,h=1.12)=>{m[f].taper(x0,y-.5,z0,x1,y-.5+h,z1,.5,C.white,0,C.wood,W);m[f].box(x0+.4,y-.5+h,z0+.02,x1-.4,y-.44+h,z0+.12,C.wood,W);m[f].box(x0+.9,y-.53,z0+.8,x1-.9,y-.505,z0+.86,0xFFD29A,M.GLOW)};
    for(const[f,y]of[[1,b],[2,r]]){band(f,y,-11.6,-10.4,-2.5,-8.0);band(f,y,-2.6,-9.2,5.2,-8.0);band(f,y,5.1,-10.8,15.0,-8.0);band(f,y,5,8.0,15.6,10.2);band(f,y,-15.6,8.0,-6.2,9.0);band(f,y,14.9,-8.4,16.0,8.6);band(f,y,-16,1.3,-15.1,8.6)}
    m[1].box(10.6,b+.6,-10.35,14.6,r-.5,-10.2,C.white,M.SCREEN);m[1].box(14.6,b+.6,-10.35,14.75,r-.5,-3.2,C.white,M.SCREEN);m[1].box(-11.4,b+.6,-10.0,-8.4,r-.5,-9.86,0xB08A66,M.SCREEN);
    m[1].box(9.4,b+.6,9.6,13.4,r-.5,9.75,C.white,M.SCREEN);
    can(3,5.6,-10.6,16.2,9.4,Y[3],C.woodD,.34);can(3,-16.0,-2.6,6.2,9.2,Y[3],C.woodD,.34);can(3,-11.8,-10.0,-4.0,-2.2,Y[3],C.woodD,.3);for(const[x,z]of[[-11.4,-9.6],[-4.4,-9.6]])m[2].box(x-.08,r,z-.08,x+.08,Y[3],z+.08,C.dark,K);
    m[0].box(5.2,0,-9.4,5.6,b-.5,-8.1,C.trav,S);m[0].box(-5.9,0,7.9,-5.5,b-.5,9.2,C.trav,S);m[0].box(3.7,0,7.9,4.1,b-.5,9.2,C.trav,S);
    can(0,-1.0,7.8,4.3,10.6,Y[0]+2.95,C.woodD,.25);
  }
}
function yard(T,m,g,det){ // garden, drive, walls; y=0 is street level
  const t=TY[T],zf=H[T].bb[3],zs=t.street,Y0=t.h[0],dx=H[T].arrow[0],P=M.PAVE;
  const hw=t.plot[0]/2-.25,gz=T==='A'?13:zf+(zs-zf)*.42;
  {const gy=T==='A'?H[T].bb[1]-10.5:H[T].bb[1]-2,q=[[-hw,gy],[hw,gz]];m.quad([[q[0][0],.035,q[1][1]],[q[1][0],.035,q[1][1]],[q[1][0],.035,q[0][1]],[q[0][0],.035,q[0][1]]],[0,1,0],0x5E7B38,M.GRASS)}
  m.box(H[T].bb[0]-.9,0,H[T].bb[1]-.9,H[T].bb[2]+.9,.13,zf+.7,C.pave,P,'y');
  m.box(dx-1.7,0,zf-1,dx+1.7,.09,zs,C.pave,P,'y');
  for(let i=0;i<4;i++)m.box(dx-1.5,0,zf-1.4+(i*.38),dx+1.5,Y0-.02-i*.135,zf+.05+i*.38,C.travL,M.STONE,'y');
  const cs=T==='E'?-1:1,cx=T==='E'?-3.6:T==='A'?9:T==='B'?5.4:T==='C'?5.6:4.6;
  m.box(cx-2.7,0,gz+.3,cx+2.7,.08,zs,0x8E867C,P,'y');
  const wall=(x0,x1)=>{if(x1-x0>.4){m.box(x0,0,gz-.12,x1,.55,gz+.12,C.travL,M.STONE,'y');if(det){for(let x=x0+.1;x<x1;x+=.19)m.box(x,.55,gz-.03,x+.09,1.25,gz+.03,C.wood,M.WOOD,'y')}else m.box(x0,.55,gz-.03,x1,1.2,gz+.03,C.wood,M.WOOD,'y')}};
  wall(-hw,Math.min(dx-1.8,cs<0?1e9:1e9));wall(dx+1.8,hw);
  const nx=dx+(cs>0?1.8:-2.9);m.box(nx,0,gz-.2,nx+1.15,1.45,gz+.2,C.travL,M.STONE,'y');m.box(nx+.2,.75,gz+.2,nx+.95,1.2,gz+.215,C.dark);m.box(nx,1.42,gz+.2,nx+1.15,1.46,gz+.24,0xFFD49C,M.GLOW);
  for(const s of[-1,1])m.box(s*hw-.09,0,H[T].bb[1]-(T==='A'?11:2.2),s*hw+.09,1.9,gz,0xC9BEAE,0,'y');
  if(T==='D'||T==='E'){const x0=cx-2.75,x1=cx+2.75,z0=gz+.6,z1=zs-.6;m.box(x0,2.6,z0,x1,2.78,z1,C.char,M.METAL);for(const x of[x0+.1,x1-.1])for(const z of[z0+.1,z1-.1])m.box(x-.07,0,z-.07,x+.07,2.6,z+.07,C.char,M.METAL)}
  if(T==='A'){m.box(-10.7,0,-17.2,3.3,.12,-9,C.pave,P,'y');m.box(-3.6,.1,-16.6,3.6+.2,.16,-10.6,C.travL,M.STONE,'y');(g||m).box(-3.2,.12,-16.2,3.4,.2,-11,C.water,M.WATER,'yxXzZ')
    m.box(-9.6,.12,-15.6,-5.4,.16,-11.4,C.pave,P,'y');const s=[[-7.5,-14.9,3.2,.8,0],[-7.5,-12.1,3.2,.8,Math.PI]];if(det)for(const q of s){const k=m.t.slice(),[co,si,tx,tz,ty]=k;m.at(q[0]*co+q[1]*si+tx,-q[0]*si+q[1]*co+tz,Math.atan2(si,co)+q[4],ty+.16);FU.sofa(m,q[2],q[3],TY.A);m.t=k}}
  if(det){const R=rnd(H[T].fl.length*991+T.charCodeAt(0)),bb=H[T].bb,cz=(gz+zs)/2+.2;
    const pv=(x,z)=>(x>bb[0]-1.1&&x<bb[2]+1.1&&z>bb[1]-1.1&&z<zf+.9)||(Math.abs(x-dx)<1.85)||(Math.abs(x-cx)<2.85&&z>gz)||(T==='A'&&x>-10.9&&x<4.2&&z<-8.8)||Math.abs(z-gz)<.2;
    const y0=T==='A'?bb[1]-10:bb[1]-2;for(let i=0;i<(T==='A'?5200:3600);i++){const x=(R()*2-1)*(hw-.15),z=y0+(gz-.2-y0)*R();if(!pv(x,z))tuft(m,x,z,R)}
    for(const s of[-1,1]){const x=s*(hw-.45);if(Math.abs(x)-.4>Math.max(-bb[0],bb[2])+.6)hedge(m,x-.32,bb[1]-1,x+.32,gz-.4,1.35,R)}
    const seg=[[-hw+.3,Math.min(dx,cx-1e9<0?dx:dx)-2.1],[dx+2.1,hw-.3]];for(const[a,b2]of seg)if(b2-a>1)hedge(m,a,gz-.95,b2,gz-.3,.72,R,0x5A7A34,M.BLOOM);
    for(const x of[dx-1.75,dx+1.55])for(let z=zf+1.2;z<gz-1.2;z+=1.5){m.cyl(x+.1,0,z,.2,.26,.42,C.char,M.PLAIN,12);crown(m,x+.1,.72,z,.3,.3,.3,9,.5,0x55752F,M.LEAFC,R)}
    const put=(x,c,suv,f)=>{const o=m.t.slice();m.at(x,cz,f?Math.PI:0,.085);car(m,c,true,suv);m.t=o};put(cx-1.28,T==='E'?0x16181B:0xEDEBE7,true,false);if(T!=='A')put(cx+1.3,T==='D'?0x5A1420:0x23272C,T!=='D'&&T!=='C',false);else put(cx+1.4,0x2A3140,false,false)}
  return{cx,cz:(gz+zs)/2+.2,gz,hw,zs}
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
function villa(T,E){
  const h=H[T],t=TY[T],n=h.fl.length,ext=[],glass=[],inn=[];for(let f=0;f<=n;f++){ext.push(new MB());glass.push(new MB());inn.push(new MB())}
  while(ext.length<4){ext.push(ext[ext.length-1]);glass.push(glass[glass.length-1])}
  for(let f=0;f<n;f++){
    const F=h.fl[f],y0=t.h[f],top=t.h[f+1]||t.h[f]+3.4,yc=top-.4,I=inn[f],X=ext[f],G=glass[f],[c,mt]=f===2&&T==='A'?[C.wood,M.WOOD]:t.clad;
    const ar=h.arrow,door=f?null:F.g.slice().sort((a,b)=>Math.hypot((a[0]+a[2])/2-ar[0],(a[1]+a[3])/2-ar[1]+.3)-Math.hypot((b[0]+b[2])/2-ar[0],(b[1]+b[3])/2-ar[1]+.3))[0];
    for(const r of F.w){const wx=(r[0]+r[2])/2,wz=(r[1]+r[3])/2;if(!F.c.concat(F.ci,F.v).some(q=>wx>q[0]-.3&&wx<q[2]+.3&&wz>q[1]-.3&&wz<q[3]+.3)){X.box(r[0],y0,r[1],r[2],yc,r[3],C.marble,M.MARBLE);continue}I.box(r[0],y0,r[1],r[2],yc,r[3],C.plaster,M.PLASTER,'yY');I.quad([[r[0],yc-.002,r[3]],[r[2],yc-.002,r[3]],[r[2],yc-.002,r[1]],[r[0],yc-.002,r[1]]],[0,1,0],C.marble,0);
      I.box(r[0]-.012,y0,r[1]-.012,r[2]+.012,y0+.1,r[3]+.012,C.woodD,M.PLAIN,'yY')}
    for(const r of F.d){I.box(r[0]-.03,y0+2.35,r[1]-.03,r[2]+.03,yc,r[3]+.03,C.plaster,M.PLASTER);I.box(r[0]-.05,y0+2.3,r[1]-.05,r[2]+.05,y0+2.36,r[3]+.05,C.woodD,M.WOOD)}
    for(const r of F.k)X.box(r[0],f?y0-.4:0,r[1],r[2],yc,r[3],c,mt,'yY');
    for(const r of F.g){const w=r[2]-r[0]>r[3]-r[1],L=w?r[2]-r[0]:r[3]-r[1],a0=w?r[0]:r[1],mid=w?(r[1]+r[3])/2:(r[0]+r[2])/2;
      const bx=(m,a,b,ya,yb,th,cc,mm)=>w?m.box(a,ya,mid-th,b,yb,mid+th,cc,mm):m.box(mid-th,ya,a,mid+th,yb,b,cc,mm);
      if(r===door){bx(X,a0,a0+L,y0,yc,.06,C.bronze,M.WOOD);bx(X,a0+L/2-.012,a0+L/2+.012,y0,yc,.075,C.black,M.METAL);for(const s of[-.16,.16])bx(X,a0+L/2+s-.025,a0+L/2+s+.025,y0+.5,y0+2.4,.13,C.gold,M.METAL);continue}
      const sm=L<1.3,b=sm?1.45:.04,hd=sm?2.6:yc-y0;if(sm){bx(I,a0,a0+L,y0,y0+b,.1,C.plaster,M.PLASTER);bx(X,a0-.05,a0+L+.05,y0-.4,y0+b,.16,c,mt);bx(X,a0-.05,a0+L+.05,y0+hd,yc,.16,c,mt)}
      bx(G,a0,a0+L,y0+b,y0+hd,.012,0xBFD2D4,M.PANE);const k=Math.max(1,Math.round(L/1.5));for(let i=0;i<=k;i++){const a=a0+(L-.05)*i/k;bx(X,a,a+.05,y0+b,y0+hd,.05,C.black,M.METAL)}for(const e of[-1,1]){const a=e<0?a0:a0+L;bx(X,Math.min(a,a+e*.17),Math.max(a,a+e*.17),y0+b-.04,y0+hd,.17,C.black,M.METAL)}bx(X,a0,a0+L,y0+b-.04,y0+b+.02,.055,C.black,M.METAL);bx(X,a0,a0+L,y0+hd-.05,y0+hd,.055,C.black,M.METAL);
      if(!sm){const s=w?Math.sign(-mid)||1:Math.sign(-mid)||1,o=mid+s*.2;for(const e of[0,1]){const a=e?a0+L-.45:a0;for(let i=0;i<6;i++){const p=a+i*.075,zz=o+(i%2)*.05;w?I.box(p,y0+.02,zz,p+.07,yc-.02,zz+.02,t.cur,M.FABRIC,'yY'):I.box(zz,y0+.02,p,zz+.02,yc-.02,p+.07,t.cur,M.FABRIC,'yY')}}}}
    // floor of this level + ceiling
    const fl=f?h.fl[f-1].ci:F.ci.concat(F.co);const fr=f?h.fl[f-1].ci:F.c;for(const r of fr)I.quad([[r[0],y0,r[3]],[r[2],y0,r[3]],[r[2],y0,r[1]],[r[0],y0,r[1]]],[0,1,0],C.floor,M.FLOOR);
    if(!f){const bb=h.bb;X.box(bb[0]+.1,0,bb[1]+.3,bb[2]-.1,y0-.02,bb[3]-3.2,C.trav,M.STONE);const s=h.st[0][2];I.quad([[Math.min(...s.map(p=>p[0]))-.8,y0-.004,Math.max(...s.map(p=>p[1]))+.8],[Math.max(...s.map(p=>p[0]))+.8,y0-.004,Math.max(...s.map(p=>p[1]))+.8],[Math.max(...s.map(p=>p[0]))+.8,y0-.004,Math.min(...s.map(p=>p[1]))-.8],[Math.min(...s.map(p=>p[0]))-.8,y0-.004,Math.min(...s.map(p=>p[1]))-.8]],[0,1,0],C.floor,M.FLOOR)}
    // ceiling belongs to its own mesh so the doll-house view can lift it
    F._c=new MB();for(const r of F.c)F._c.quad([[r[0],yc,r[1]],[r[2],yc,r[1]],[r[2],yc,r[3]],[r[0],yc,r[3]]],[0,-1,0],C.ceil,M.CEIL);
    F._s=new MB();for(const r of F.co)F._s.quad([[r[0],top,r[3]],[r[2],top,r[3]],[r[2],top,r[1]],[r[0],top,r[1]]],[0,1,0],f===n-1?0xB9B1A5:0xC2B8A8,M.PAVE);
    for(const r of F.e)F._s.box(r[0],top+t.bh[0],r[1],r[2],top+Math.max(.1,T==='A'?.1:t.bh[1]),r[3],t.band[0],t.band[1]);
    for(const r of F.b)glass[f].box((r[0]+r[2])/2-Math.max(.012,(r[2]-r[0])/2-.04),y0,(r[1]+r[3])/2-Math.max(.012,(r[3]-r[1])/2-.04),(r[0]+r[2])/2+Math.max(.012,(r[2]-r[0])/2-.04),y0+1.05,(r[1]+r[3])/2+Math.max(.012,(r[3]-r[1])/2-.04),0xBFD2D4,M.PANE);
    for(const q of F.f){const w=q[3]-q[1],d=q[4]-q[2],R=q[5],s=R%2;I.at((q[1]+q[3])/2,(q[2]+q[4])/2,R*Math.PI/2,y0);const lw=s?d:w,ld=s?w:d;(FU[q[0]]||FU.side)(I,lw,ld,t);
      const top2=(h.fl[f+1]?.v||[]).some(v=>{const x=(q[1]+q[3])/2,z=(q[2]+q[4])/2;return x>v[0]-.6&&x<v[2]+.6&&z>v[1]-.6&&z<v[3]+.6})?t.h[f+2]-.45-y0:yc-y0;
      if(q[0]==='tv'&&lw>1.3){const pw=Math.min(lw,2.6),wl=(()=>{const a=R*Math.PI/2,bx=(q[1]+q[3])/2-Math.sin(a)*(ld/2+.12),bz=(q[2]+q[4])/2-Math.cos(a)*(ld/2+.12);return F.w.some(r=>bx>r[0]-.05&&bx<r[2]+.05&&bz>r[1]-.05&&bz<r[3]+.05)})();if(wl){I.cb(0,0,-ld/2+.02,pw,top2,.05,C.marble,M.MARBLE);for(const e of[-1,1]){I.cb(e*(pw/2+.03),0,-ld/2+.03,.05,top2,.06,C.gold,M.METAL);for(let i=0;i<6;i++)I.cb(e*(pw/2+.12+i*.075),0,-ld/2+.02,.04,top2,.05,t.acc,M.WOOD)}}}
      if(q[0]==='bed'){for(let i=0;i<Math.round((lw+1.2)/.09);i++)I.cb(-(lw+1.2)/2+i*.09,1.42,-ld/2+.02,.05,yc-y0-1.44,.035,t.acc,M.WOOD)}
      I.at(0,0)}
    // rugs, chandeliers, art, plants
    const seat=F.f.filter(q=>q[0]==='coffee');for(const q of seat){const x=(q[1]+q[3])/2,z=(q[2]+q[4])/2;I.box(x-1.7,y0,z-1.9,x+1.7,y0+.02,z+1.9,T==='E'?0xD9C9BE:T==='C'?0xDDC9B3:0xCFC4B6,M.FABRIC,'y');}
    const inV=(x,z)=>(h.fl[f+1]?.v||[]).some(v=>x>v[0]&&x<v[2]&&z>v[1]&&z<v[3]);
    const done=[];for(const q of F.f){if(!['coffee','dining','bed'].includes(q[0]))continue;const x=(q[1]+q[3])/2,z=(q[2]+q[4])/2;if(done.some(p=>Math.hypot(p[0]-x,p[1]-z)<2.4))continue;done.push([x,z]);const V=inV(x,z)&&q[0]==='coffee';F._c.at(x,z,0,0);chandelier(F._c,V?(t.h[f+2]||0)-.45:yc,V?1.15:q[0]==='bed'?.42:.62,V?72:q[0]==='bed'?14:26,V?1.9:.5);F._c.at(0,0)}
    for(const l of F.l){if(['bath','wc','wash','hall','kitchen','entry','dress','gym'].includes(l[0])){for(const o of[-.9,.9]){F._c.at(l[1]+o,l[2],0,0);F._c.cyl(0,yc-.02,0,.07,.07,.015,0xFFEBC8,M.GLOW,10);F._c.at(0,0)}}}
    for(const v of F.v){for(const r of F.w){}}
  }
  // stairs
  for(const[f,w,p]of h.st){const y0=t.h[f],y1=t.h[f+1];let L=0;const sg=[];for(let i=0;i<p.length-1;i++){const l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);sg.push(l);L+=l}
    const N=22,I=inn[f];let k=0;for(let i=0;i<N;i++){const s=(i+.5)/N*L;let a=0,j=0;while(j<sg.length-1&&s>a+sg[j]){a+=sg[j];j++}const u=(s-a)/sg[j],x=p[j][0]+(p[j+1][0]-p[j][0])*u,z=p[j][1]+(p[j+1][1]-p[j][1])*u,hz=Math.abs(p[j+1][0]-p[j][0])>Math.abs(p[j+1][1]-p[j][1]),y=y0+(y1-y0)*(i+1)/N,tr=L/N*.62;
      I.box(x-(hz?tr:w/2),y-.075,z-(hz?w/2:tr),x+(hz?tr:w/2),y,z+(hz?w/2:tr),C.travL,M.MARBLE===8?M.STONE:0);I.box(x-(hz?.02:w/2),y-.1,z-(hz?w/2:.02),x+(hz?.02:w/2),y-.08,z+(hz?w/2:.02),0xFFD59B,M.GLOW)}}
  facade(T,ext,glass,false);
  const yd=new MB(),yg=new MB();YD[T]=yard(T,yd,yg,true);
  return{T,n,ext:ext.slice(0,Math.max(n+1,4)),glass,inn,ceil:h.fl.map(F=>F._c),slab:h.fl.map(F=>F._s),yd,yg}
}
// distance fields for soft interior light: walls and furniture, one channel per level
function fields(T){const N=256,S=40,A=new Uint8Array(N*N*4).fill(255),B=new Uint8Array(N*N*4).fill(255);
  H[T].fl.forEach((F,f)=>{const go=(rs,out)=>{const d=new Float32Array(N*N).fill(99);for(const r of rs){const a=Math.max(0,Math.floor((r[0]/S+.5)*N)),b=Math.min(N-1,Math.ceil((r[2]/S+.5)*N)-1),c=Math.max(0,Math.floor((r[1]/S+.5)*N)),e=Math.min(N-1,Math.ceil((r[3]/S+.5)*N)-1);for(let z=c;z<=Math.max(c,e);z++)for(let x=a;x<=Math.max(a,b);x++)d[z*N+x]=0}
      const q=1.4142;for(let z=1;z<N;z++)for(let x=1;x<N-1;x++){const i=z*N+x;d[i]=Math.min(d[i],d[i-1]+1,d[i-N]+1,d[i-N-1]+q,d[i-N+1]+q)}for(let z=N-2;z>=0;z--)for(let x=N-2;x>0;x--){const i=z*N+x;d[i]=Math.min(d[i],d[i+1]+1,d[i+N]+1,d[i+N+1]+q,d[i+N-1]+q)}
      for(let i=0;i<N*N;i++)out[i*4+f]=Math.min(255,d[i]*S/N*255)};
    go(F.w.concat(F.g),A);go(F.f.map(q=>[q[1],q[2],q[3],q[4]]),B)});return[A,B]}
