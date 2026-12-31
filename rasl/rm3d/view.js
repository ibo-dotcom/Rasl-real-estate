// Scene assembly, cameras, picking, walking, VR.
'use strict';
const V={lv:13,mode:'site',sel:null,floor:0,type:null,filter:'',auto:true,vr:false,time:1,ready:false};
const $=i=>document.getElementById(i);
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const HD=t=>HK(t);
let E,Smap={groups:[]},units=[],byId={},lod={},cur=null,cache={},labels=[];
const cam={t:[20,0,10],r:900,az:.3,el:.5,T:[20,0,10],R:900,A:.4,L:.45,fov:.75};
const walk={p:[0,2,0],yaw:0,pitch:0,to:null,key:{},fwd:0};
const world=(v,x,z)=>{const c=Math.cos(v.a),s=Math.sin(v.a);return[v.x+x*c+z*s,v.z-x*s+z*c]};
const local=(v,X,Z)=>{const c=Math.cos(v.a),s=Math.sin(v.a),dx=X-v.x,dz=Z-v.z;return[dx*c-dz*s,dx*s+dz*c]};

function buildSite(S,X){
  const g=(m,o={})=>{const q={m:m?[E.mesh(m)]:[],on:true,...o};Smap.groups.push(q);return q};
  E.ext=S.ext;let q=7;const rn=()=>(q=(q*16807)%2147483647)/2147483647;
  const land=new MB();land.quad([[-9000,0,9000],[9000,0,9000],[9000,0,-9000],[-9000,0,-9000]],[0,1,0],0x808060,M.LAND);
  // hills towards Pirmam and Safin
  const RN=120,ring=[4300,4900,5600,6500];const hh=(a,k)=>{const n=.5+.5*Math.cos(a-.5),e=Math.abs(Math.sin(a*7.3+k*1.7))*.45+Math.abs(Math.sin(a*17.1+k*3.1))*.3+Math.abs(Math.sin(a*3.1+1))*.5;return(40+n*n*430*e)*[0,.35,.8,1][k]};
  const G=[];for(let k=0;k<4;k++){const r=[];for(let i=0;i<=RN;i++){const a=i/RN*6.28319,y=hh(a,k),X0=Math.sin(a),Z0=Math.cos(a);r.push(land.v(X0*ring[k],y-6,Z0*ring[k],-X0*.55,.8,-Z0*.55,0,M.LAND))}G.push(r)}for(let k=0;k<3;k++)for(let i=0;i<RN;i++){land.tri(G[k][i],G[k][i+1],G[k+1][i+1]);land.tri(G[k][i],G[k+1][i+1],G[k+1][i])}
  for(const[w,p]of X.r)for(let i=0;i<p.length-2;i+=2){const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],l=Math.hypot(dx,dz),nx=-dz/l*w/2,nz=dx/l*w/2;land.quad([[p[i]+nx,.05,p[i+1]+nz],[p[i+2]+nx,.05,p[i+3]+nz],[p[i+2]-nx,.05,p[i+3]-nz],[p[i]-nx,.05,p[i+1]-nz]],[0,1,0],0x4A4A4C,M.ASPH);
    for(let s=0;s<Math.min(l,1500);s+=14)for(const o of[-.17,.17]){const ux=dx/l,uz=dz/l,cx=p[i]+ux*s-uz*w*o,cz=p[i+1]+uz*s+ux*w*o;land.quad([[cx-uz*.12,.08,cz+ux*.12],[cx+ux*5-uz*.12,.08,cz+uz*5+ux*.12],[cx+ux*5+uz*.12,.08,cz+uz*5-ux*.12],[cx+uz*.12,.08,cz-ux*.12]],[0,1,0],0xD8D4CA,M.PLAIN)}}
  g(land);
  const town=new MB(),TC=[0xAFA899,0xA39A8B,0xBDB7AB,0x94897B,0xA0917E];for(let bx=-14;bx<26;bx++)for(let bz=0;bz<17;bz++){if(rn()<.2+.012*bz)continue;const X0=bx*118+(bz%3)*22,Z0=-640-bz*104;if(X0<-560&&bz<9)continue;for(let i=0;i<5;i++)for(let j=0;j<2;j++){if(rn()<.12)continue;const w=13+rn()*6,d=15+rn()*8,h=rn()<.03?16+rn()*18:5.5+rn()*4.5,x=X0+i*20,z=Z0-j*30;town.box(x,0,z,x+w,h,z+d,TC[Math.floor(rn()*5)],h>12?M.TOWER:0,'y');if(rn()<.5)town.box(x+2,h,z+3,x+6,h+2.4,z+7,0xD5CFC4,0,'y')}}
  for(let i=0;i<34;i++){const x=-300+rn()*3000,z=-1500-rn()*900,h=38+rn()*34;town.box(x,0,z,x+20,h,z+18,TC[i%5],M.TOWER,'y')}g(town);
  const s=new MB(),K=[[],[],[],[],[],[]],put=(k,x,z,sc,y=0)=>K[k].push(x,y,z,rn()*6.28,sc,.85+rn()*.3,rn(),0);
  const pts=p=>{const o=[];for(let i=0;i<p.length;i+=2)o.push([p[i],p[i+1]]);return o};
  // shop podiums under the towers
  for(const f of S.pod){const p=pts(f);let A=0;p.forEach((a,i)=>{const b=p[(i+1)%p.length];A+=a[0]*b[1]-b[0]*a[1]});s.prism(p,0,4.1,0x23272B,M.SHOP,0xCBBFAE,M.PAVE);s.prism(p,4.05,6.2,0x5A5049,M.BRICK,0x3F3A37,0);s.prism(p.map(a=>a),5.55,5.62,0xCBBFAE,M.PAVE,0xCBBFAE,M.PAVE);
    const cx=p.reduce((t,a)=>t+a[0],0)/p.length,cz=p.reduce((t,a)=>t+a[1],0)/p.length;
    const inp=(x,z)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
    s.prism(p.map(a=>[a[0]+(cx-a[0])*.012,a[1]+(cz-a[1])*.012]),6.1,6.24,0xC4B8A6,M.PAVE);
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/7),an=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;s.at(x,z,an);s.box(-.55,0,-.45,.55,6.2,.45,0x37322F);if(k<n){s.box(.55,4.02,-.42,6.6,4.2,.42,0x2C2927);if(k%2===0)s.box(1.9,4.85,-.42,4.7,5.4,.42,[0xFFE9C4,0xF6F4EE,0xFFD79A][k%3],M.GLOW,'yY')}s.at(0,0)}}
    for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let q=1.2;q<l;q+=1.9){const w=q/l,ix=(cx-a[0])*.0,X=a[0]+(b[0]-a[0])*w,Z=a[1]+(b[1]-a[1])*w,ux=-(b[1]-a[1])/l,uz=(b[0]-a[0])/l,sg=inp(X+ux*1.4,Z+uz*1.4)?1:-1;put(5,X+ux*1.4*sg,Z+uz*1.4*sg,.7+rn()*.3,6.1);if(rn()<.13)put(rn()<.5?0:1,X+ux*3.4*sg,Z+uz*3.4*sg,.72+rn()*.2,6.1)}}
    const x0=Math.min(...p.map(a=>a[0])),x1=Math.max(...p.map(a=>a[0])),z0=Math.min(...p.map(a=>a[1])),z1=Math.max(...p.map(a=>a[1]));
    for(let i=0;i<(x1-x0)*(z1-z0)/95;i++){const x=x0+rn()*(x1-x0),z=z0+rn()*(z1-z0);if(!inp(x,z)||S.tw.some(t=>Math.hypot(t[1]-x,t[2]-z)<23))continue;const k=rn();if(k<.55)put(5,x,z,.9,6.2);else if(k<.8)put(1,x,z,.5,6.2);else if(k<.88)put(0,x,z,.6,6.2);else{s.at(x,z,rn()*3);for(const a of[-2,2])for(const b of[-1.6,1.6])s.cb(a,6.2,b,.16,2.6,.16,C.woodD,M.WOOD);for(let e=0;e<9;e++)s.box(-2.2+e*.53,8.8,-1.9,-2.05+e*.53,8.95,1.9,C.wood,M.WOOD);s.cb(0,6.2,0,1.6,.45,.8,C.linen,M.FABRIC);s.at(0,0)}}}
  // service buildings
  S.bld.forEach((b,i)=>{const x0=Math.min(b[0],b[2]),x1=Math.max(b[0],b[2]),z0=b[1],z1=b[3],h=b[4],c=[0xEDEAE4,0xF1EFEA,0xE6E2DA,0xB9AEA6,0xD2C8BE][i%5];s.box(x0,0,z0,x1,h,z1,c,M.TOWER,'yY');s.box(x0-.3,h-.7,z0-.3,x1+.3,h+.9,z1+.3,0xF4F1EB,0,'yY');s.box(x0,h,z0,x1,h+.1,z1,0xCFCBC4,M.PAVE,'y');s.box(x0+3,h,z0+3,x0+7,h+2.4,z0+7,0xDAD6CF);s.box(x0-.15,0,z1-.1,x1+.15,3.6,z1+.15,0x23272B,M.GLASS)});
  // gates
  for(const[x,z,v,w]of S.gate){s.at(x,z,v?0:Math.PI/2);s.box(-w/2,6,-4,w/2,7.2,4,0xC9A878,0);s.box(-w/2+.4,5.94,-3.6,w/2-.4,6,3.6,C.wood,M.WOOD);const n=Math.max(1,Math.round(w/14));for(let i=0;i<=n;i++)s.cb(-w/2+1+(w-2)*i/n,0,0,1.4,6,2.6,C.travL,M.STONE);for(let i=0;i<n;i++)if(i%2===0)s.cb(-w/2+1+(w-2)*(i+.5)/n,0,0,2,2.8,2.4,0x23272B,M.GLASS);s.at(0,0)}
  for(const[x,z]of S.bgate){for(const a of[-9,9])for(const b of[-3,3])s.cb(x+a,0,z+b,1,5,1,0xF1ECE2);s.box(x-10.4,5,z-4.2,x+10.4,5.5,z+4.2,0xF1ECE2);for(const k of[-1,1]){s.quad([[x-10.8,5.5,z+k*4.6],[x+10.8,5.5,z+k*4.6],[x+7,7.6,z],[x-7,7.6,z]],V3.norm([0,.9,k*.45]),0x2C3957,M.TILE);s.quad([[x+k*10.8,5.5,z-4.6],[x+k*10.8,5.5,z+4.6],[x+k*7,7.6,z],[x+k*7,7.6,z]],V3.norm([k*.45,.9,0]),0x2C3957,M.TILE)}}
  // water
  const wat=(x,z,r)=>s.cyl(x,.1,z,r,r,.25,C.water,M.WATER,30);for(const f of S.w)s.prism(pts(f),0,.13,C.water,M.WATER);
  const P=(x,y)=>[(x-2000)*.35,(y-1180)*.35];
  for(const[a,b]of[[1483,1352],[2506,1362],[3150,1757]]){const[x,z]=P(a,b);s.cyl(x,0,z,9.4,9.4,.55,C.travL,M.STONE,40);wat(x,z,8.6);s.cyl(x,.3,z,8.6,8.6,.35,C.water,M.WATER,36);s.cyl(x,.4,z,4.2,4.2,.8,C.travL,M.STONE,30);s.cyl(x,1.1,z,3.8,3.8,.2,C.water,M.WATER,28);
    for(let i=0;i<14;i++){const t=i*.4488;s.cyl(x+Math.cos(t)*6.4,.6,z+Math.sin(t)*6.4,.09,.02,2.6,0xF2FAFF,0,5,false)}
    for(let k=0;k<7;k++){const a0=k*.8976,n=9;let pv=null;for(let j=0;j<=n;j++){const t=j/n,rr=.5+1.6*Math.sin(t*2.4),y=1.2+t*7.5,w=.5*Math.sin(Math.PI*(t*.9+.08))+.03,cx=x+Math.cos(a0+t*.7)*rr,cz=z+Math.sin(a0+t*.7)*rr,tx=-Math.sin(a0),tz=Math.cos(a0),Q=[s.v(cx-tx*w,y,cz-tz*w,Math.cos(a0),.3,Math.sin(a0),0xC9CED2,M.METAL),s.v(cx+tx*w,y+.3,cz+tz*w,Math.cos(a0),.3,Math.sin(a0),0xC9CED2,M.METAL)];if(pv){s.tri(pv[0],pv[1],Q[1]);s.tri(pv[0],Q[1],Q[0])}pv=Q}}}
  const tent=(a,b,r,h)=>{const[x,z]=P(a,b);s.cyl(x,h*.42,z,r,.4,h*.72,0xF6F2EA,0,14,false);s.cyl(x,0,z,.14,.14,h*1.2,C.char,M.METAL,6);for(let i=0;i<5;i++){const t=i*1.2566;s.cyl(x+Math.cos(t)*r*.95,0,z+Math.sin(t)*r*.95,.08,.08,h*.44,C.char,M.METAL,5)}};
  for(const[a,b]of[[2885,1285],[2947,1282],[3362,1285],[3427,1285],[3746,912],[3750,985],[1010,925]])tent(a,b,8.5,8);tent(3247,1255,7,6);tent(2935,1425,5,5);tent(3243,1503,5.5,5);
  // parasols round the pools
  for(const[a,b]of[[3392,1420],[3378,1440],[3368,1462],[3545,1420],[3560,1435],[3568,1455],[3540,1510],[3530,1530],[3515,1545],[3610,1498],[3635,1503],[3660,1512],[3530,1612],[3555,1606],[3580,1602],[3510,1620],[3260,1560],[3420,1590]]){const[x,z]=P(a,b);s.cyl(x,2.1,z,1.7,.08,.8,0xF7F3EB,M.FABRIC,8,false);s.cyl(x,0,z,.05,.05,2.8,C.woodD,M.WOOD,5);for(const e of[-1.1,1.1]){s.cb(x+e,.0,z+.9,.75,.35,1.9,C.linen,M.FABRIC)}}
  // water slides
  const slide=(a,b,c,turn)=>{const[x,z]=P(a,b);s.cb(x,8.6,z,4,.3,4,0xE8E4DC);for(const e of[-1.7,1.7])for(const f of[-1.7,1.7])s.cb(x+e,0,z+f,.3,9.4,.3,0xE8E4DC);s.cyl(x,11.2,z,2.9,.1,1.6,c,0,8,false);let pv=null;const n=46;for(let i=0;i<=n;i++){const t=i/n,A=t*turn*6.283,R=3.4+t*3.5,X1=x+Math.cos(A)*R,Z1=z+Math.sin(A)*R,y=8.7*(1-t)+.4,row=[];for(let k=0;k<=6;k++){const u=-Math.PI+k*Math.PI/6*1,dr=Math.cos(u)*.75,dy=Math.sin(u)*.75+.75;row.push(s.v(X1+Math.cos(A)*dr,y+dy,Z1+Math.sin(A)*dr,Math.cos(A)*Math.cos(u),-Math.sin(u)*-1,Math.sin(A)*Math.cos(u),c,M.CAR))}if(pv)for(let k=0;k<6;k++){s.tri(pv[k],pv[k+1],row[k+1]);s.tri(pv[k],row[k+1],row[k])}pv=row;if(i%9===4)s.cyl(X1,0,Z1,.12,.12,y,0xD8D4CC,0,6,false)}};
  slide(3362,1700,0x1F72D0,1.6);slide(3462,1690,0x2FB3D9,2.1);slide(3440,1700,0xF0A52C,1.3);
  // golf flags, pitch goals and basketball
  for(const[a,b]of[[3035,1480],[2990,1620],[3080,1600],[3010,1530]]){const[x,z]=P(a,b);s.cyl(x,0,z,.03,.03,2.4,0xF5F5F0,0,5,false);s.box(x,1.9,z-.01,x+.7,2.35,z+.01,0xD8322A)}
  for(const[a,b,c]of[[2913,1694,1.57],[2994,1694,1.57],[2933,1794,0],[2933,1870,0],[3617,952,1.57],[3700,952,1.57]]){const[x,z]=P(a,b);s.at(x,z,c);for(const e of[-2.2,2.2])s.cyl(e,0,0,.06,.06,2.1,0xF5F5F0,0,6,false);s.box(-2.2,2.05,-.05,2.2,2.16,.05,0xF5F5F0);s.box(-2.2,0,-.9,2.2,2.05,-.86,0xF5F5F0,M.SCREEN);s.at(0,0)}
  // boundary wall on the south edge
  const wl=pts([].concat(...[[340,1850],[900,1893],[1480,1995],[2140,2080],[2650,2110],[3560,2160]].map(a=>P(...a))));for(let i=0;i<wl.length-1;i++){const a=wl[i],b=wl[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);s.at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(-(b[1]-a[1]),b[0]-a[0]));s.box(-l/2,0,-.12,l/2,2,.12,0xE8E0D2,0,'y');s.at(0,0)}
  g(s);
  // buildings that can be chosen
  units=S.v.map(v=>({id:'V'+v[0],T:v[0][0],x:v[1],z:v[2],a:v[3],i:0}));const cnt={};S.tw.forEach((t,i)=>{const n=t[0];cnt[n]=(cnt[n]||0)+1;units.push({id:n.length>1?n:n+'·'+cnt[n],nm:n,T:'T',x:t[1],z:t[2],a:t[3],i:0,n:t[4]})});units.forEach(u=>byId[u.id]=u);
  H.T={fl:[],bb:[-17.5,-15.2,17.5,15.2]};
  for(const T of['A','B',...new Set(S.tw.map(t=>'T'+t[4]))]){const L=units.filter(u=>u.T==='T'?T==='T'+u.n:u.T===T);L.forEach((u,i)=>u.i=i);let mesh;if(T[0]==='T'){mesh=new MB();tower(mesh,+T.slice(1))}else mesh=lodVilla(T);const d=new Float32Array(L.length*8);L.forEach((u,i)=>d.set([u.x,.02,u.z,u.a,1,1,((i*37)%100)/100,0],i*8));lod[T]={L,d,m:E.mesh(mesh,d)};Smap.groups.push(lod[T].g={m:[lod[T].m],on:true})}
  // trees: positions read from the render, kept small so façades stay visible
  for(let i=0;i<S.t.length;i+=4){const x=S.t[i],z=S.t[i+1];put(S.t[i+2],x,z,S.t[i+3]*.86)}
  for(const u of units)if(u.T!=='T'){const w=(x,z,k,sc)=>{const[a,b]=world(u,x,z);put(k,a,b,sc)};w(-6.9,11.2,0,.5);w(1.0,13.4,3,.6);w(-3,13.6,2,.42);if(u.i%2)w(-7.4,-12,4,.55);w(7.2,-13.4,1,.5)}
  for(const[x0,y0,x1,y1,n,k,sc]of[[530,768,1650,768,0],[330,1200,340,1200,0]].filter(a=>a[4]))for(let i=0;i<n;i++)put(k,...P(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n),sc);
  for(let i=0;i<26;i++)put(0,...P(3205+rn()*20+(i%2)*(550+rn()*10),1420+i*12),.8+rn()*.2);
  V.trees=[palm,tree,cypress,bush,bloom,shrub].map((f,i)=>{const m=new MB();f(m);return E.mesh(m,new Float32Array(K[i]))});Smap.groups.push({m:V.trees,on:true});
  const lm=new MB();lm.cyl(0,0,0,.07,.05,4.8,C.dark,M.METAL,5,false);lm.ball(0,4.95,0,.2,.26,.2,0xFFDFAE,M.GLOW,6,4);const ld=[];for(let i=0;i<S.l.length;i+=2)ld.push(S.l[i],0,S.l[i+1],0,1,1,0,0);Smap.groups.push({m:[E.mesh(lm,new Float32Array(ld))],on:true});
  const cols=[0x17181A,0xE8E6E1,0x6E7276,0x2A3140,0x5A1420];const cs=cols.map(()=>[]);V.carU=cols.map(()=>[]);units.forEach((u,i)=>{if(u.T==='T')return;const y=YD[u.T];for(const[k,o]of[[0,-1.3],[1,1.3]]){if((i*7+k*3)%5>2)continue;const[a,b]=world(u,y.cx+o,y.cz);V.carU[(i+k*2)%5].push(u);cs[(i+k*2)%5].push(a,.1,b,u.a,1,1,0,0)}});
  V.carD=cs.map(a=>new Float32Array(a));V.cars=cols.map((c,i)=>{const m=new MB();car(m,c,false,i%3!==2);return E.mesh(m,V.carD[i])});Smap.groups.push({m:V.cars,on:true});
  V.routes=X.t.map(p=>{const a=[0];for(let i=2;i<p.length;i+=2)a.push(a[a.length-1]+Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]));return{p,a,L:a[a.length-1]}});
  V.traf=[];for(const r of V.routes){const n=Math.max(3,Math.min(16,Math.round(r.L/130)));for(let i=0;i<n;i++)V.traf.push({r,s:r.L*(i+rn()*.6)/n,v:r.L>2000?17+rn()*8:7+rn()*3,o:(Math.floor(rn()*2)*2-1)*2.4,c:i%2})}
  V.tm=[0x1B1C1E,0xEDEBE6].map(c=>{const m=new MB();car(m,c,false,c<0x800000);return E.mesh(m,new Float32Array(8))});Smap.groups.push({m:V.tm,on:true});
  units.forEach(u=>{if(u.T==='T')labels.push({n:u.nm,p:[u.x,TOP(u.n)+13,u.z],k:'own'})});
  for(const[n,a,b,h]of X.l)labels.push({n,p:[P(a,b)[0],h,P(a,b)[1]],k:'ctx'});
  const box=$('labels');for(const l of labels){const d=document.createElement('span');d.textContent=l.n;d.className=l.k;box.append(d);l.e=d}
  V.north=[0,1];
}
function traffic(dt){const A=[[],[]];for(const t of V.traf){t.s=(t.s+t.v*dt)%t.r.L;const a=t.r.a;let i=1;while(a[i]<t.s)i++;const p=t.r.p,k=(t.s-a[i-1])/(a[i]-a[i-1]),dx=p[i*2]-p[i*2-2],dz=p[i*2+1]-p[i*2-1],l=Math.hypot(dx,dz)||1;A[t.c].push(p[i*2-2]+dx*k-dz/l*t.o,.18,p[i*2-1]+dz*k+dx/l*t.o,Math.atan2(dx,dz),1,1,0,0)}V.tm.forEach((m,i)=>E.setInst(m,new Float32Array(A[i])))}
const STC={reserved:3,sold:2,hold:3,free:4};
const hid=u=>{if(!cur||V.mode==='site')return false;const c=cur.u;if(isApt(c.T))return V.mode!=='ext'&&c.tw===u;return c===u||c.par===u&&V.mode!=='ext'};
function paint(){for(const T in lod){const{L,d,m}=lod[T];L.forEach((u,i)=>{d[i*8+4]=hid(u)?0:1;const s=V.status?.[u.id]?.s;d[i*8+7]=V.sel===u&&V.mode==='site'?1:V.showStatus&&s?STC[s]||0:V.filter&&V.filter===u.T?1:0});E.setInst(m,d)}V.cars.forEach((m,k)=>{const d=V.carD[k];V.carU[k].forEach((u,i)=>d[i*8+4]=hid(u)?0:1);E.setInst(m,d)});E.dirty=true}

function openVilla(u){
  if(cur&&cur.u===u)return;const T=HD(u.T);
  if(cur){for(const g of cur.gs)Smap.groups.splice(Smap.groups.indexOf(g),1)}
  if(!cache[T]){const v=villa(T),f=fields(T);cache[T]={v,ao:E.tex(256,256,f[0]),af:E.tex(256,256,f[1]),me:{ext:[...new Set(v.ext)].map(m=>m.n?E.mesh(m):null),glass:v.glass.slice(0,v.ext.length).map(m=>m.n?E.mesh(m):null),inn:v.inn.map(m=>m.n?E.mesh(m):null),ceil:v.ceil.map(m=>E.mesh(m)),slab:v.slab.map(m=>E.mesh(m)),yd:v.yd.n?E.mesh(v.yd):null,yg:v.yg.n?E.mesh(v.yg):null}}}
  const c=cache[T],m=c.me,all=[...m.ext,...m.glass,...m.inn,...m.ceil,...m.slab,m.yd,m.yg].filter(Boolean);for(const q of all)E.place(q,u.x,.02,u.z,u.a);
  const gs=[],t=TY[T].h;cur={u,T,v:c.v,gs,n:c.v.n,lv:[]};
  for(let f=0;f<=c.v.n;f++){const a={m:[m.ext[f]].filter(Boolean),t:m.glass[f]?[m.glass[f]]:null,on:true,kind:'ext',f};gs.push(a);
    if(f<c.v.n){const top=t[f+1]||t[f]+3.4,o={in:1,fl:f,floor:t[f]+.02,ceil:top-.4+.02,on:true,f};gs.push({m:[m.inn[f]].filter(Boolean),...o,kind:'inn'},{m:[m.ceil[f]],...o,kind:'ceil'},{m:[m.slab[f]],on:true,kind:'slab',f})}}
  gs.push({m:[m.yd].filter(Boolean),t:m.yg?[m.yg]:null,on:true,kind:'yard',f:0});Smap.groups.push(...gs);
  E.ao=c.ao;E.af=c.af;E.house=[u.x,u.z,u.a,isApt(T)?1:0];cur.all=all;
}
// the chosen storey: 1 is the first floor above the shops
const lvY=()=>cur&&isApt(cur.T)?6.26+(V.lv-1)*FLH-AY:0;
// outside view: the flat slides out of its tower
function slide(on){if(!cur||!isApt(cur.T))return;V.lv=clamp(V.lv,1,cur.u.tw.n);const u=cur.u,dy=lvY(),p=on?world(u,0,29):[u.x,u.z];cur.pos=p;for(const q of cur.all)E.place(q,p[0],.02+dy,p[1],u.a);for(const g of cur.gs)if(g.in){g.f0??=[g.floor,g.ceil];g.floor=g.f0[0]+dy;g.ceil=g.f0[1]+dy}E.house=[p[0],p[1],u.a,1];if(!V.band){const m=new MB(),y=AY-.4,h=3.5;for(const s of[-1,1]){m.box(-18.6,y,s*16.2-.25,18.6,y+.35,s*16.2+.25,0xA6D85C,M.GLOW);m.box(-18.6,y+h,s*16.2-.25,18.6,y+h+.35,s*16.2+.25,0xA6D85C,M.GLOW);m.box(s*18.6-.25,y,-16.2,s*18.6+.25,y+.35,16.2,0xA6D85C,M.GLOW);m.box(s*18.6-.25,y+h,-16.2,s*18.6+.25,y+h+.35,16.2,0xA6D85C,M.GLOW)}for(const s of[-1,1])m.box(s*5-.1,y,16.2,s*5+.1,y+.2,24,0xA6D85C,M.GLOW);V.bandM=E.mesh(m);V.band={m:[V.bandM],on:false};Smap.groups.push(V.band)}E.place(V.bandM,u.x,.02+dy,u.z,u.a)}
function goLevel(n){if(!cur||!isApt(cur.T))return;const run=()=>{V.lv=n;slide(V.mode==='ext');const y=FH();if(V.mode==='walk')walk.p[1]=y+1.58;else cam.T[1]=V.mode==='ext'?Math.max(12,y-2):y;V.shK='';E.dirty=true;V.onmode&&V.onmode()};V.mode==='walk'?fade(run):run()}
function layers(){if(!cur)return;const cut=V.mode==='doll';for(const g of cur.gs){const xa=V.mode==='ext'&&isApt(cur.T);g.on=V.mode!=='site';if(xa)g.on=g.kind==='inn'||g.kind==='ext'&&g.f<=V.floor;else if(g.kind==='yard'&&isApt(cur.T))g.on=cut;else if(cut&&g.on){g.on=g.f<V.floor||(g.f===V.floor&&(g.kind==='inn'||g.kind==='ext'))||g.kind==='yard';}
  }if(V.band)V.band.on=V.mode==='ext'&&isApt(cur.T);E.dirty=true}
const FH=()=>TY[cur.T].h[V.floor]+.02+lvY();
function setMode(m,o={}){
  const was=V.mode,pv=cur&&cur.u;V.mode=m;V.auto=m==='site'?false:m==='ext';
  if(m==='site'){if(o.city){go([0,60,0],2100,.25,.13)}else if(V.sel&&!o.home){go([V.sel.x,V.sel.T==='T'||isApt(V.sel.T)?35:0,V.sel.z],V.sel.T==='T'||isApt(V.sel.T)?330:170,undefined,.5)}else go(V.asp<1?[-60,0,-10]:[20,0,10],V.asp<1?980:880,V.asp<1?-.92:.42,V.asp<1?.56:.44)}
  else{const u=V.sel;if(u.T==='T'){V.floor=0;go([u.x,42,u.z],V.asp<1?210:165,u.a+.55,.16)}else{openVilla(u);if(isApt(u.T))slide(m==='ext');
    if(m==='ext'&&isApt(u.T)){V.floor=0;const c=world(u,0,24);go([c[0],Math.max(12,FH()-2)-(V.low?11:0),c[1]],V.asp<1?58:46,u.a+.5,.5)}else if(m==='ext'){V.floor=0;const c=world(u,0,2);go([c[0],4.2,c[1]],V.asp<1?34:32,u.a+.42,.15)}
    if(m==='doll'){const c=world(u,0,0);const ap=!!H[u.T].apt;go([c[0],FH(),c[1]],V.asp<1?(ap?33:46):(ap?23:32),u.a+(ap?Math.PI-.35:.25),1.02)}
    if(m==='walk'&&(was!=='walk'||pv!==V.sel)){const r=o.room||startRoom();enter(r)}}}
  if(m==='site'&&V.band)V.band.on=false;layers();paint();V.shK='';V.onmode&&V.onmode();
}
function go(t,r,az,el){cam.T=t;cam.R=r;if(az!==undefined){let d=(az-cam.az)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;cam.A=cam.az+d}if(el!==undefined)cam.L=el}
const startRoom=()=>{const F=H[cur.T].fl[V.floor];return F.l.find(l=>l[0]==='pool'&&cur.T==='P')||F.l.find(l=>l[0]==='living')||F.l.find(l=>l[0]==='hall')||F.l.find(l=>l[0]==='gym')||F.l[0]};
function blocked(F,x,z,r=.24){for(const w of F.w)if(x>w[0]-r&&x<w[2]+r&&z>w[1]-r&&z<w[3]+r)return true;for(const w of F.g)if(x>w[0]-r&&x<w[2]+r&&z>w[1]-r&&z<w[3]+r)return true;for(const w of F.nb||[])if(x>w[0]-.1&&x<w[2]+.1&&z>w[1]-.1&&z<w[3]+.1)return true;return false}
const inBB=(x,z)=>{const b=H[cur.T].bb;return x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]};
const onFloor=(f,x,z)=>{const h=H[cur.T];const R=f?h.fl[f-1].ci.concat(h.fl[f-1].co):h.fl[0].c.concat(h.fl[0].op||[]);return R.some(r=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3])};
function furn(F,x,z,r=.18){return F.f.some(q=>q[0]!=='shower'&&x>q[1]-r&&x<q[3]+r&&z>q[2]-r&&z<q[4]+r)}
// stand in the emptiest, longest-view corner of a room and look across it
// in the flats: stand back from the main piece of each room, a little to one side
const FOCUS={living:[['sofa'],3.9],dining:[['dining'],3.4],kitchen:[['counter','island'],3.1],master:[['bed'],3.3],bed:[['sbed'],2.9],bath:[['vanity'],1.75],wc:[['vanity'],1.5],entry:[['door'],2.3],laundry:[['ward'],1.3],dress:[['ward'],1.6]};
function aptSpot(l,F){if(l[0]==='balcony'){const r=(F.bal||[])[0];if(r)return{x:Math.min(r[2]-1.2,Math.max(r[0]+2.9,(r[0]+r[2])/2)),z:r[3]-.42,a:0,p:-.2}}
  if(l[0]==='terrace'){const r=F.op[0];return{x:r[0]+.9,z:r[1]+1.0,a:-2.2,p:-.16}}
  const f=FOCUS[l[0]];if(!f)return null;let q=null,bd=9;for(const k of F.f)if(f[0].includes(k[0])){const D=Math.hypot((k[1]+k[3])/2-l[1],(k[2]+k[4])/2-l[2])+(k[0]==='island'?1:0)-(k[0]==='counter'?.4*Math.max(k[3]-k[1],k[4]-k[2]):0);if(D<bd){bd=D;q=k}}if(!q)return null;
  const X=(q[1]+q[3])/2,Z=(q[2]+q[4])/2,fa=q[5]*Math.PI/2,free=q[0]==='dining';let best=null;const see=(x,z)=>{for(let k=1;k<26;k++){const u=x+(X-x)*k/26,w=z+(Z-z)*k/26;if(F.w.concat(F.leaf||[]).some(b=>u>b[0]-.03&&u<b[2]+.03&&w>b[1]-.03&&w<b[3]+.03))return false}return true},near=(x,z)=>{const a0=Math.atan2(X-x,Z-z);for(const e of[-.3,.3])for(let k=1;k<9;k++){const u=x+Math.sin(a0+e)*k*.18,w=z+Math.cos(a0+e)*k*.18;if(F.w.concat(F.leaf||[]).some(b=>u>b[0]&&u<b[2]&&w>b[1]&&w<b[3]))return 1.8}return 0};
  for(let i=0;i<900;i++){const a=i*2.39996,r=.19*Math.sqrt(i),x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r,D=Math.hypot(x-X,z-Z);if(D<.9||blocked(F,x,z,.26)||furn(F,x,z,.1)||!onFloor(V.floor,x,z)||!see(x,z))continue;const c=Math.cos(Math.atan2(x-X,z-Z)-fa);if(!free&&c<.3)continue;
    const lat=q[0]==='counter'&&Math.max(q[3]-q[1],q[4]-q[2])>2.8?((x-X)*Math.cos(fa)-(z-Z)*Math.sin(fa))*(TY[cur.T].L>0?1:-1):0;const s=-Math.max(0,lat+.5)*2.2-Math.abs(D-f[1])*1.6-(free?0:Math.abs(c-.86)*3)-(F.f.some(k=>k!==q&&!['night','side','coffee','rug'].includes(k[0])&&(()=>{for(let n=1;n<14;n++){const u=x+(X-x)*n/16,w=z+(Z-z)*n/16;if(u>k[1]&&u<k[3]&&w>k[2]&&w<k[4])return true}return false})())?1.6:0);const s2=s-near(x,z);if(!best||s2>best.s)best={s:s2,x,z,a:Math.atan2(X-x,Z-z)}}
  return best}
function spot(l){const F=H[cur.T].fl[V.floor];if(isApt(cur.T)){const s=aptSpot(l,F);if(s)return s}
  if(l[0]==='balcony'&&V.floor){const r=H[cur.T].fl[V.floor-1].co.find(r=>l[1]>r[0]&&l[1]<r[2]&&Math.abs((r[1]+r[3])/2-l[2])<.8);if(r){const o=l[2]>0;return{x:l[1],z:o?r[3]-.35:r[1]+.35,a:o?0:Math.PI,p:-.12}}}let best=null;const far=(x,z,a)=>{let d=0;while(d<11){d+=.25;const X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(blocked(F,X,Z,.02))break}return d};
  const sm=['bath','wc','wash','sauna','turkish','laundry','dress'].includes(l[0]);for(const q of F.f)if(q._l===undefined){const X=(q[1]+q[3])/2,Z=(q[2]+q[4])/2;q._l=F.l.reduce((a,b)=>Math.hypot(a[1]-X,a[2]-Z)<=Math.hypot(b[1]-X,b[2]-Z)?a:b)}
  const hid=(x,z,X,Z)=>{for(let k=1;k<24;k++){const u=x+(X-x)*k/24,w=z+(Z-z)*k/24;if(F.w.some(q=>u>q[0]&&u<q[2]&&w>q[1]&&w<q[3]))return true}return false};
  for(let i=0;i<230;i++){const a=i*2.39996,r=.4*Math.sqrt(i),x=l[1]+Math.cos(a)*r,z=l[2]+Math.sin(a)*r;if(blocked(F,x,z,.34)||furn(F,x,z,.12)||!onFloor(V.floor,x,z))continue;
    let ok=true;for(let k=1;k<48;k++)if(blocked(F,l[1]+(x-l[1])*k/48,l[2]+(z-l[2])*k/48,.02)){ok=false;break}if(!ok)continue;const nr=F.l.reduce((a,b)=>Math.hypot(a[1]-x,a[2]-z)<=Math.hypot(b[1]-x,b[2]-z)?a:b);const pen=nr===l?0:sm?6:2;
    for(let k=0;k<16;k++){const b=k*.3927,d=far(x,z,b),toC=Math.cos(b-Math.atan2(l[1]-x,l[2]-z));let w=0;for(const q of F.f){if(q[0]==='night'||q[0]==='side'||q[0]==='shower')continue;const X=(q[1]+q[3])/2-x,Z=(q[2]+q[4])/2-z,D=Math.hypot(X,Z);if(q[0]==='pool'&&l[0]==='pool'&&Math.cos(b-Math.atan2(X,Z))>.85)w+=4;if(D>(sm?.6:1.3)&&D<7&&Math.cos(b-Math.atan2(X,Z))>.8&&!hid(x,z,x+X*.86,z+Z*.86))w+=q._l===l?(sm?2.5:1):sm?0:.3}for(const q of F.g){const X=(q[0]+q[2])/2-x,Z=(q[1]+q[3])/2-z,D=Math.hypot(X,Z);if(D>2&&D<9&&Math.cos(b-Math.atan2(X,Z))>.82&&!hid(x,z,x+X*.9,z+Z*.9))w+=.45*Math.max(q[2]-q[0],q[3]-q[1])}const s=Math.min(d,7)*.7+Math.min(w,5)+(r>.8?toC*1.6:0)-Math.abs(r-(sm?.8:2.6))*(sm?.8:.35)-pen;if(!best||s>best.s)best={s,x,z,a:b}}}
  return best||{x:l[1],z:l[2],a:0}}
function enter(l){const s=spot(l),p=world(cur.u,s.x,s.z);fade(()=>{walk.p=[p[0],FH()+1.58,p[1]];walk.yaw=cur.u.a+s.a;walk.pitch=s.p||(isApt(cur.T)?-.13:-.05);walk.to=null;V.room=l;V.lookOut=isOut(l);V.onroom&&V.onroom()})}
// turn to the outside (nearest window, or over the balcony rail) or back to the room
function windowSpot(l){const F=H[cur.T].fl[V.floor],W=F.g.concat(F.d.filter(d=>(F.bal||[]).some(b=>d[0]<b[2]&&d[2]>b[0]&&Math.abs((d[1]+d[3])/2-b[1])<.2)));let best=null;
  for(const w of W){const hz=w[2]-w[0]>w[3]-w[1],L=hz?w[2]-w[0]:w[3]-w[1],X=(w[0]+w[2])/2,Z=(w[1]+w[3])/2,sg=hz?Math.sign(l[2]-Z):Math.sign(l[1]-X);if(L<.8&&V.room===l&&l[0]!=='bath')continue;
    for(const d of[.75,1,1.3,1.6,2,2.5]){const x=hz?X:X+sg*d,z=hz?Z+sg*d:Z;if(blocked(F,x,z,.2)||furn(F,x,z,.05)||!onFloor(V.floor,x,z))continue;let ok=true;for(let k=1;k<30;k++)if(blocked(F,l[1]+(x-l[1])*k/30,l[2]+(z-l[2])*k/30,.02)){ok=false;break}if(!ok)continue;const s=Math.hypot(X-l[1],Z-l[2])-L*.8+d*.4;if(!best||s<best.s)best={s,x,z,a:hz?(sg>0?Math.PI:0):(sg>0?-Math.PI/2:Math.PI/2),p:-.12};break}}
  return best}
const isOut=l=>l&&(l[0]==='balcony'||l[0]==='terrace');
function look(out){const l=V.room||startRoom();let s;if(isOut(l)){s=spot(l);if(!out){const F=H[cur.T].fl[V.floor],c=F.l.filter(q=>!isOut(q)).sort((a,b)=>Math.hypot(a[1]-s.x,a[2]-s.z)-Math.hypot(b[1]-s.x,b[2]-s.z))[0];s={...s,a:Math.atan2(c[1]-s.x,c[2]-s.z),p:-.06}}}else s=out?windowSpot(l):spot(l);
  if(!s)return;const p=world(cur.u,s.x,s.z);fade(()=>{walk.p=[p[0],FH()+1.58,p[1]];walk.yaw=cur.u.a+s.a;walk.pitch=s.p||-.1;walk.to=null;V.room=l;V.lookOut=out;V.onroom&&V.onroom()})}
function fade(f){const d=$('fade');d.style.opacity=1;setTimeout(()=>{f();E.dirty=true;d.style.opacity=0},190)}
function setFloor(f){V.floor=f;if(V.mode==='walk')enter(startRoom());else{if(V.mode==='doll'){cam.T=[cam.T[0],TY[cur.T].h[f],cam.T[2]]}layers()}V.onmode&&V.onmode()}

function matrices(as){
  if(V.mode==='walk'){const d=[Math.sin(walk.yaw)*Math.cos(walk.pitch),Math.sin(walk.pitch),Math.cos(walk.yaw)*Math.cos(walk.pitch)];const f=as<1?1.45:1.12;return{eye:walk.p,view:M4.look(walk.p,V3.add(walk.p,d)),proj:M4.persp(f,as,.06,12000)}}
  const c=cam,e=[c.t[0]+Math.sin(c.az)*Math.cos(c.el)*c.r,c.t[1]+Math.sin(c.el)*c.r,c.t[2]+Math.cos(c.az)*Math.cos(c.el)*c.r];e[1]=Math.max(e[1],1.2);return{eye:e,view:M4.look(e,c.t),proj:M4.persp(as<1?.95:.72,as,Math.max(.12,c.r*.03),c.r*4+9000)}}
function ray(x,y){const r=E.cv.getBoundingClientRect(),m=matrices(r.width/r.height),i=M4.inv(M4.mul(m.proj,m.view)),X=(x-r.left)/r.width*2-1,Y=1-(y-r.top)/r.height*2;const u=z=>{const w=i[3]*X+i[7]*Y+i[11]*z+i[15];return[(i[0]*X+i[4]*Y+i[8]*z+i[12])/w,(i[1]*X+i[5]*Y+i[9]*z+i[13])/w,(i[2]*X+i[6]*Y+i[10]*z+i[14])/w]};const a=u(-1),b=u(1);return{o:m.eye,d:V3.norm(V3.sub(b,a))}}
function tap(x,y){const{o,d}=ray(x,y);
  if(V.mode==='site'){let best=null;for(const u of units){const b=H[u.T].bb,h=u.T==='T'?[0,1,2,TOP(u.n)+6]:TY[u.T].h,L=local(u,o[0],o[2]),c=Math.cos(u.a),s=Math.sin(u.a),D=[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c],mn=[b[0]-1,0,b[1]-1],mx=[b[2]+1,h[h.length-1]+(h.length<4?3.4:0),b[3]+1],O=[L[0],o[1],L[1]];let t0=0,t1=1e9;for(let i=0;i<3;i++){const a=(mn[i]-O[i])/D[i],e=(mx[i]-O[i])/D[i];t0=Math.max(t0,Math.min(a,e));t1=Math.min(t1,Math.max(a,e))}if(t0<=t1&&(!best||t0<best.t))best={t:t0,u}}
    select(best?best.u:null)}
  else if(V.mode==='walk'){const y0=FH();if(d[1]<-.03){const t=(y0-o[1])/d[1],P=[o[0]+d[0]*t,o[2]+d[2]*t];walkTo(P)}else walkTo([o[0]+d[0]*2.5,o[2]+d[2]*2.5])}
  else if(V.mode==='doll'){const y0=FH(),t=(y0-o[1])/d[1],L=local(cur.u,o[0]+d[0]*t,o[2]+d[2]*t),F=H[cur.T].fl[V.floor];if(!inBB(...L))return;const l=F.l.filter(q=>!['roof','balcony'].includes(q[0])).sort((a,b)=>Math.hypot(a[1]-L[0],a[2]-L[1])-Math.hypot(b[1]-L[0],b[2]-L[1]))[0];V.mode='doll';setMode('walk',{room:l})}}
function walkTo(P){const F=H[cur.T].fl[V.floor],a=local(cur.u,walk.p[0],walk.p[2]),b=local(cur.u,...P),n=60;let e=a;for(let i=1;i<=n;i++){const q=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];if(blocked(F,...q)||!onFloor(V.floor,...q))break;e=q}
  if(Math.hypot(e[0]-b[0],e[1]-b[1])<.5||Math.hypot(e[0]-a[0],e[1]-a[1])>1){const w=world(cur.u,...e);walk.to=[w[0],w[1]]}
  else if(inBB(...b)&&!blocked(F,...b)&&onFloor(V.floor,...b))fade(()=>{const w=world(cur.u,...b);walk.p=[w[0],walk.p[1],w[1]];walk.to=null})}
function stepWalk(dt){const F=H[cur.T].fl[V.floor];let mx=0,mz=0;const k=walk.key,f=(k.f?1:0)-(k.b?1:0)+walk.fwd,s=(k.r?1:0)-(k.l?1:0);if(f||s){walk.to=null;mx=Math.sin(walk.yaw)*f-Math.cos(walk.yaw)*s;mz=Math.cos(walk.yaw)*f+Math.sin(walk.yaw)*s}
  if(walk.to){const dx=walk.to[0]-walk.p[0],dz=walk.to[1]-walk.p[2],l=Math.hypot(dx,dz);if(l<.06)walk.to=null;else{const v=Math.min(1,l*1.1);mx=dx/l*v;mz=dz/l*v}}
  if(mx||mz){const v=2.6*dt,try_=(x,z)=>{const L=local(cur.u,x,z);if(!blocked(F,L[0],L[1])&&onFloor(V.floor,...L)){walk.p=[x,walk.p[1],z];return true}};try_(walk.p[0]+mx*v,walk.p[2]+mz*v)||try_(walk.p[0]+mx*v,walk.p[2])||try_(walk.p[0],walk.p[2]+mz*v)||(walk.to=null);near()}}
function near(){const L=local(cur.u,walk.p[0],walk.p[2]),l=H[cur.T].fl[V.floor].l.slice().sort((a,b)=>Math.hypot(a[1]-L[0],a[2]-L[1])-Math.hypot(b[1]-L[0],b[2]-L[1]))[0];if(l!==V.room){V.room=l;V.lookOut=isOut(l);V.onroom&&V.onroom()}}
function select(u){V.sel=u;paint();if(u&&u.T==='T')go([u.x,38,u.z],Math.min(cam.R,V.asp<1?430:340),undefined,.3);else if(u&&cam.R>330)go([u.x,0,u.z],200,undefined,.6);else if(u)go([u.x,0,u.z],cam.R);V.onsel&&V.onsel()}

// ---------- frame
let last=0,dpr=1,slow=0,fps=60;
function size(){const c=E.cv,r=c.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);V.asp=r.width/r.height;if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
function sun(){const k=V.mode==='site'?`s${Math.round(cam.r/60)}|${Math.round(cam.t[0]/40)}|${Math.round(cam.t[2]/40)}`:`${V.sel.id}${V.mode}${V.floor}|${V.lv}`;if(!E.dirty&&k===V.shK)return;V.shK=k;const L=[];
  for(const g of Smap.groups){if(g.on){L.push(...g.m)}}if(V.mode==='site')E.shadow(L,[cam.t[0],0,cam.t[2]],clamp(cam.r*.62,110,720));else if(V.mode==='ext'&&(V.sel.T==='T'||isApt(V.sel.T)))E.shadow(L,[V.sel.x,isApt(V.sel.T)?FH():40,V.sel.z],95);else E.shadow(L,[V.sel.x,isApt(V.sel.T)?FH()+2:4,V.sel.z],27)}
function render(){const gl=E.gl,w=E.cv.width,h=E.cv.height;
  if(V.vr){const hf=w>>1;const v=eyes();for(const i of[0,1]){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.SCISSOR_TEST);gl.viewport(i*hf,0,hf,h);gl.scissor(i*hf,0,hf,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const e=V3.add(v.eye,V3.mul(v.right,(i?1:-1)*.032*(V.mode==='walk'?1:cam.r*.06)));const vw=M4.look(e,V3.add(e,v.dir),v.up);E.pass(Smap,M4.mul(M4.persp(1.45,hf/h,V.mode==='walk'?.06:Math.max(.12,cam.r*.03),6000),vw),e,{})}gl.disable(gl.SCISSOR_TEST);return}
  const m=matrices(w/h);let refl=false;if(V.mode==='walk'&&!V.lite){E.reflect(Smap,m.view,m.proj,m.eye,FH()+.01,w>>1,h>>1);refl=true}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const vp=M4.mul(m.proj,m.view);E.pass(Smap,vp,m.eye,{refl});tags(vp,m.eye)}
function tags(vp,eye){const r=E.cv.getBoundingClientRect(),show=V.mode==='site',put=[];for(const l of labels){const p=l.p,w=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];const d=Math.hypot(p[0]-eye[0],p[2]-eye[2]);let on=show&&w>0&&(l.k==='own'?cam.r<1700:d<6500&&cam.r<1700);if(on){const x=(vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12])/w,y=(vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13])/w;if(Math.abs(x)>.95||Math.abs(y)>.8)on=false;else{const X=(x*.5+.5)*r.width,Y=(.5-y*.5)*r.height;if(put.some(q=>Math.abs(q[0]-X)<(l.k==='own'?26:70)&&Math.abs(q[1]-Y)<26))on=false;else put.push([X,Y])}if(on)l.e.style.transform=`translate(-50%,-100%) translate(${(x*.5+.5)*r.width}px,${(.5-y*.5)*r.height}px)`}l.e.style.opacity=on?1:0}
  const c=$('north');if(c&&V.north){const a=V.mode==='walk'?walk.yaw+Math.PI:cam.az,n=V.north;const ang=Math.atan2(n[0]*Math.cos(a)-n[1]*Math.sin(a),-(n[0]*Math.sin(a)+n[1]*Math.cos(a)));c.style.transform=`rotate(${ang}rad)`}}
function frame(ts){requestAnimationFrame(frame);if(!V.ready||V.pause||!V.visible||V.xr)return;const dt=Math.min(.05,(ts-last)/1000);const raw=ts-last;last=ts;
  if(raw<200){fps=lerp(fps,1000/raw,.05);slow=fps<24?slow+1:0;if(slow>45&&dpr>.8){dpr=Math.max(.8,dpr*.8);slow=0;V.lite=dpr<1.05&&fps<20}}
  E.time+=dt;const k=1-Math.exp(-dt*4.2);if(V.auto&&V.mode!=='walk')cam.A+=dt*.16;for(let i=0;i<3;i++)cam.t[i]=lerp(cam.t[i],cam.T[i],k);cam.r=lerp(cam.r,cam.R,k);cam.az=lerp(cam.az,cam.A,k);cam.el=lerp(cam.el,cam.L,k);
  if(V.mode==='walk'){if(V.auto)walk.yaw+=dt*.22;stepWalk(dt)}
  size();traffic(dt);sun();render()}
// ---------- VR helpers
const ori={on:false,m:null,off:null};
function eyes(){if(ori.on&&ori.m){let{right,up,dir}=ori.m;if(ori.off===null){const y=Math.atan2(dir[0],dir[2]);ori.off=(V.mode==='walk'?walk.yaw:cam.az+Math.PI)-y}const c=Math.cos(ori.off),s=Math.sin(ori.off),R=a=>[a[0]*c+a[2]*s,a[1],-a[0]*s+a[2]*c];right=R(right);up=R(up);dir=R(dir);if(V.mode==='walk')walk.yaw=Math.atan2(dir[0],dir[2]);return{eye:V.mode==='walk'?walk.p:matrices(1).eye,right,up,dir}}
  const m=matrices(1),v=m.view;return{eye:m.eye,right:[v[0],v[4],v[8]],up:[v[1],v[5],v[9]],dir:[-v[2],-v[6],-v[10]]}}
function onOri(e){if(e.alpha===null)return;const D=Math.PI/180,a=e.alpha*D,b=e.beta*D,g=e.gamma*D,cA=Math.cos(a),sA=Math.sin(a),cB=Math.cos(b),sB=Math.sin(b),cG=Math.cos(g),sG=Math.sin(g);
  const X=[cA*cG-sA*sB*sG,sA*cG+cA*sB*sG,-cB*sG],Y=[-sA*cB,cA*cB,sB],Z=[cA*sG+sA*sB*cG,sA*sG-cA*sB*cG,cB*cG];const o=(screen.orientation?.angle??window.orientation??0)*D,co=Math.cos(o),so=Math.sin(o),w=v=>[v[0],v[2],-v[1]];
  ori.m={right:w(X.map((x,i)=>x*co-Y[i]*so)),up:w(X.map((x,i)=>x*so+Y[i]*co)),dir:w(Z.map(z=>-z))};ori.on=true}
async function startXR(){const gl=E.gl;await gl.makeXRCompatible();const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});V.xr=s;s.updateRenderState({baseLayer:new XRWebGLLayer(s,gl)});const rs=await s.requestReferenceSpace('local-floor').catch(()=>s.requestReferenceSpace('local'));let lt=0;s.addEventListener('end',()=>{V.xr=null;V.onmode&&V.onmode()});
  const fr=(t,f)=>{s.requestAnimationFrame(fr);const dt=Math.min(.05,(t-lt)/1000);lt=t;E.time+=dt;const p=f.getViewerPose(rs);if(!p)return;sun();const L=s.renderState.baseLayer;let mv=0,tn=0;for(const i of s.inputSources){const a=i.gamepad?.axes;if(a&&a.length>=4){if(i.handedness==='left')mv-=a[3];else{mv-=a[3]*.6;tn-=Math.abs(a[2])>.5?a[2]:0}}}walk.yaw+=tn*dt*1.6;walk.fwd=mv;const keep=walk.yaw;if(V.mode==='walk')stepWalk(dt);walk.yaw=keep;
    const base=V.mode==='walk'?[walk.p[0],FH(),walk.p[2]]:[cam.t[0]+Math.sin(cam.az)*cam.r*.6,0,cam.t[2]+Math.cos(cam.az)*cam.r*.6],y=(V.mode==='walk'?walk.yaw+Math.PI:cam.az),c=Math.cos(y),q=Math.sin(y),B=new Float32Array([c,0,-q,0,0,1,0,0,q,0,c,0,base[0],base[1],base[2],1]),iB=M4.inv(B);
    gl.bindFramebuffer(gl.FRAMEBUFFER,L.framebuffer);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);for(const v of p.views){const w=L.getViewport(v);gl.viewport(w.x,w.y,w.width,w.height);const vw=M4.mul(v.transform.inverse.matrix,iB),e=v.transform.position,E3=[B[0]*e.x+B[8]*e.z+B[12],e.y+B[13],B[2]*e.x+B[10]*e.z+B[14]];E.pass(Smap,M4.mul(v.projectionMatrix,vw),E3,{})}};s.requestAnimationFrame(fr)}
// ---------- input
function input(cv){const P=new Map();let mv=0,pd=0,mid=null,t0=0,hold=null;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);mv=0;t0=performance.now();V.auto=false;V.onauto&&V.onauto();if(P.size===2){const[a,b]=[...P.values()];pd=Math.hypot(a[0]-b[0],a[1]-b[1]);mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]}if(V.vr){walk.fwd=1}});
  const pan=(dx,dy)=>{const k=cam.R*.0016,c=Math.cos(cam.az),s=Math.sin(cam.az);cam.T=[cam.T[0]-dx*k*c-dy*k*s,cam.T[1],cam.T[2]+dx*k*s-dy*k*c];const L=V.mode==='site'?1100:22,o=V.mode==='site'?[0,0]:[V.sel.x,V.sel.z];cam.T[0]=clamp(cam.T[0],o[0]-L,o[0]+L);cam.T[2]=clamp(cam.T[2],o[1]-L,o[1]+L)};
  const zoom=f=>{const[a,b]=V.mode==='site'?[45,2600]:V.mode==='doll'?[8,70]:V.mode==='ext'&&(V.sel.T==='T'||isApt(V.sel.T))?[V.sel.T==='T'?45:26,420]:[11,90];cam.R=clamp(cam.R*f,a,b)};V.zoom=zoom;
  cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(dx)+Math.abs(dy);
    if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(V.mode!=='walk'){zoom(pd/d);pan(m[0]-mid[0],m[1]-mid[1])}pd=d;mid=m;return}
    if(V.mode==='walk'){walk.yaw+=dx*.0052;walk.pitch=clamp(walk.pitch+dy*.0042,-1.2,1.2)}else if(e.buttons===2||e.shiftKey)pan(dx,dy);else{cam.A-=dx*.0062;cam.L=clamp(cam.L+dy*.005,V.mode==='site'?.16:.03,1.5)}});
  const up=e=>{if(!P.has(e.pointerId))return;const n=P.size;P.delete(e.pointerId);if(V.vr){walk.fwd=0;return}if(e.type==='pointerup'&&n===1&&mv<9&&performance.now()-t0<450)tap(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{if(!V.full&&!e.ctrlKey&&V.mode==='walk')return;e.preventDefault();zoom(Math.exp(e.deltaY*.0011));V.auto=false},{passive:false});
  const K={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'tl',KeyA:'l',ArrowRight:'tr',KeyD:'r'};
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||V.pause)return;const k=K[e.code];if(k&&V.mode==='walk'&&V.visible){if(k==='tl')walk.yaw+=.12;else if(k==='tr')walk.yaw-=.12;else walk.key[k]=1;V.auto=false;e.preventDefault()}});addEventListener('keyup',e=>{const k=K[e.code];if(k)walk.key[k]=0})}
