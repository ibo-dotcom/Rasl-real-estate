// Scene assembly, cameras, picking, walking, VR.
'use strict';
const V={mode:'site',sel:null,floor:0,type:null,filter:'',auto:true,vr:false,time:1,ready:false};
const $=i=>document.getElementById(i);
const lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const HD=t=>HK(t);
let E,Smap={groups:[]},units=[],byId={},lod={},cur=null,cache={},labels=[];
const cam={t:[40,0,-20],r:760,az:2.9,el:.5,T:[40,0,-20],R:760,A:2.75,L:.5,fov:.75};
const walk={p:[0,2,0],yaw:0,pitch:0,to:null,key:{},fwd:0};
const world=(v,x,z)=>{const c=Math.cos(v.a),s=Math.sin(v.a);return[v.x+x*c+z*s,v.z-x*s+z*c]};
const local=(v,X,Z)=>{const c=Math.cos(v.a),s=Math.sin(v.a),dx=X-v.x,dz=Z-v.z;return[dx*c-dz*s,dx*s+dz*c]};

function buildSite(S,X){
  const g=(m,o={})=>{const q={m:m?[E.mesh(m)]:[],on:true,...o};Smap.groups.push(q);return q};
  const e=S.ext;E.ext=e;
  // land, roads, neighbourhood
  const land=new MB();land.quad([[-7000,0,7000],[7000,0,7000],[7000,0,-7000],[-7000,0,-7000]],[0,1,0],0x808060,M.LAND);
  const W=[17,11,8.5,6.5],COL=[0x47474A,0x4C4B4C,0x525050,0x5A5753];
  for(const[k,p]of X.r){const n=p.length/2,w=W[k]/2,y=.05+.03*(3-k);let pv=null;for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1),dx=p[b*2]-p[a*2],dz=p[b*2+1]-p[a*2+1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;const q=[land.v(p[i*2]+nx,y,p[i*2+1]+nz,0,1,0,COL[k],M.ASPH),land.v(p[i*2]-nx,y,p[i*2+1]-nz,0,1,0,COL[k],M.ASPH)];if(pv){land.tri(pv[0],pv[1],q[1]);land.tri(pv[0],q[1],q[0])}pv=q}
    if(k===0){pv=null;for(const o of[-.17,.17])for(let i=0;i<n-1;i++){const dx=p[i*2+2]-p[i*2],dz=p[i*2+3]-p[i*2+1],l=Math.hypot(dx,dz);if(Math.hypot(p[i*2],p[i*2+1])>1500)continue;for(let s=0;s<l;s+=14){const ux=dx/l,uz=dz/l,cx=p[i*2]+ux*s-uz*W[0]*o,cz=p[i*2+1]+uz*s+ux*W[0]*o;land.quad([[cx-uz*.12,y+.03,cz+ux*.12],[cx+ux*5-uz*.12,y+.03,cz+uz*5+ux*.12],[cx+ux*5+uz*.12,y+.03,cz+uz*5-ux*.12],[cx+uz*.12,y+.03,cz-ux*.12]],[0,1,0],0xD8D4CA,M.PLAIN)}}}}
  for(const p of X.p){const q=[];for(let i=0;i<p.length;i+=2)q.push([p[i],p[i+1]]);if(q.length>2)land.prism(q,0,.04,0x56703A,M.GRASS)}
  g(land);
  const bl=new MB(),PC=[0xB9B2A8,0xA8A5A2,0xC8BFB2,0x8E9396,0xBDB6AC];X.b.forEach((b,i)=>{const p=[];for(let j=2;j<b.length;j+=2)p.push([b[j],b[j+1]]);if(p.length<3)return;const h=b[0]?b[0]*3.4:b[1]>3000?13.6:b[1]>900?10.2:6.8;bl.prism(p,0,h,PC[i%5],M.TOWER,0x8F8A83,M.PLAIN);
    if(b[0]>9){const mx=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);bl.cb(mx[0],h,mx[1],7,3.2,7,0x8F8A83,M.PLAIN)}});g(bl);
  // project furniture
  const s=new MB();
  const bd=S.border;for(let i=0;i<bd.length;i+=2){const a=[bd[i],bd[i+1]],b=[bd[(i+2)%bd.length],bd[(i+3)%bd.length]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(i/2===5||i/2===6||i/2===20||i/2===21||i/2===22||i/2===19)continue;const cut=i/2===7;s.at((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(-(b[1]-a[1]),b[0]-a[0]));if(cut)s.box(-l/2,0,-.12,l/2-95,2.3,.12,C.travL,M.STONE);else s.box(-l/2,0,-.12,l/2,2.3,.12,C.travL,M.STONE);for(let x=-l/2;x<(cut?l/2-95:l/2);x+=8)s.cb(x,0,0,.5,2.6,.5,0xBFB3A2,M.STONE)}
  s.at(0,0);
  // central roundabout: emblem planting and winged sculpture
  const rb=[-161.2,-325.9];s.cyl(rb[0],.02,rb[1],15,15,.32,C.travL,M.STONE,40);s.cyl(rb[0],.1,rb[1],13.4,13.4,.42,0x54702F,M.GRASS,40);for(let i=0;i<3;i++){const a=i*2.094+.5;s.cyl(rb[0]+Math.sin(a)*6.2,.3,rb[1]+Math.cos(a)*6.2,4.3,4.3,.32,C.travL,M.STONE,24);s.cyl(rb[0]+Math.sin(a)*6.2,.5,rb[1]+Math.cos(a)*6.2,3.9,3.9,.16,C.water,M.WATER,24)}s.cyl(rb[0],.4,rb[1],2.4,1.9,1.4,C.travL,M.STONE,20);
  const wing=(x,z,a,h)=>{for(let i=0;i<5;i++){s.at(x,z,a+i*.2-.4);const n=9;let p=null;for(let j=0;j<=n;j++){const t=j/n,y=h*Math.sin(t*1.5)*(1-.1*i),o=(1.2+i*.9)+h*.42*t*t,w=h*.17*Math.sin(Math.PI*Math.min(1,t*.86+.14))+.03;const q=[s.v(o-w,y+.4,0,0,.3,1,0xF6F1E8,0),s.v(o+w*.8,y+.4-w*.3,.1,0,.3,1,0xF6F1E8,0)];if(p){s.tri(p[0],p[1],q[1]);s.tri(p[0],q[1],q[0])}p=q}}s.at(0,0)};
  wing(rb[0],rb[1],.3,7);wing(rb[0],rb[1],3.44,7);wing(-173,-349,2.7,8);wing(-149,-349,.35,8);
  // lagoon between the A villas
  const lg=[];for(let i=0;i<S.lag.length;i+=2)lg.push([S.lag[i],S.lag[i+1]]);s.prism(lg,0,.16,C.water,M.WATER);
  // club house and leisure strip on the south edge
  s.at(168,392);s.box(-13,0,-38,13,4.6,36,C.white,M.PLAIN,'y');s.box(-13.3,.4,-36,-13,4,34,0x202428,M.GLASS);s.box(13,.4,-36,13.3,4,34,0x202428,M.GLASS);s.taper(-16,4.6,-41,16,5.5,39,1.4,C.white,0,C.wood,M.WOOD);s.box(-8,5.5,-30,9,9.2,14,0x202428,M.GLASS,'y');s.taper(-12,9.2,-34,12,9.9,18,1.2,C.white,0,C.wood,M.WOOD);
  const tent=(x,z,r,h)=>{s.cyl(x,h*.45,z,r,.5,h*.7,0xF4EFE6,0,16,false);s.cyl(x,0,z,.16,.16,h*1.2,C.char,M.METAL,8);for(let i=0;i<6;i++){const a=i*1.047;s.cyl(x+Math.cos(a)*r*.96,0,z+Math.sin(a)*r*.96,.09,.09,h*.47,C.char,M.METAL,6)}};tent(0,31,10,9);s.at(0,0);
  const lz=[];for(let i=0;i<=16;i++){const t=i/16;lz.push([245+t*118,397+Math.sin(t*5.4)*9-6-3*Math.sin(t*3.14)])}for(let i=16;i>=0;i--){const t=i/16;lz.push([245+t*118,397+Math.sin(t*5.4)*9+6+5*Math.sin(t*3.14)])}
  s.prism(lz.map(p=>[p[0]*1.0+(p[0]-304)*.05,p[1]+(p[1]-397)*.18]),0,.12,0xE2D6C2,M.PAVE);s.prism(lz,0,.2,C.water,M.WATER);
  const court=(x,z,w,d,c,c2)=>{s.box(x-w/2,0,z-d/2,x+w/2,.09,z+d/2,c2,0,'y');s.box(x-w*.36,.09,z-d*.36,x+w*.36,.11,z+d*.36,c,0,'y');for(const q of[-.36,.36]){s.box(x-w*.36,.11,z+d*q-.06,x+w*.36,.13,z+d*q+.06,0xffffff);s.box(x+w*q-.06,.11,z-d*.36,x+w*q+.06,.13,z+d*.36,0xffffff)}s.box(x-.03,.11,z-d*.42,x+.03,1.1,z+d*.42,0xE8E8E8,M.SCREEN);for(const a of[-1,1]){s.box(x-w/2,0,z+a*d/2-.03,x+w/2,3.2,z+a*d/2+.03,0x7F8C8A,M.SCREEN)}};
  court(398,384,24,14,0x2D6DA8,0x3E8E63);court(398,402,24,14,0x2D6DA8,0x3E8E63);court(428,384,24,14,0xA8402F,0x2F7D5A);court(428,402,24,14,0xA8402F,0x2F7D5A);
  s.cyl(222,0,392,17,17,6.5,C.white,0,36);s.cyl(222,1,392,17.15,17.15,4.3,0x202428,M.GLASS,36,false);s.cyl(222,6.5,392,18.6,3,4.6,0xF4EFE6,0,28);tent(466,392,11,9);tent(376,412,7,6.5);
  s.at(478,372);s.box(-9,0,-8,9,5.4,8,C.white,0,'y');s.box(-9.2,.6,-7,-9,4.8,7,0x202428,M.GLASS);s.at(0,0);
  // playground
  for(const[x,z,r,c]of[[376,384,7,0xD8A53A],[366,404,5,0xC8653A],[383,396,4.5,0x3B8DB5]])s.cyl(x,.02,z,r,r,.08,c,0,24);
  // gates
  const gate=(x,z,a,w)=>{s.at(x,z,a);s.box(-w/2,5,-2.4,w/2,5.9,2.4,C.white,0);s.box(-w/2+.3,4.95,-2.2,w/2-.3,5,2.2,C.wood,M.WOOD);for(const q of[-1,1])s.box(q*w/2-1,0,-1.6,q*w/2+1,5,1.6,C.travL,M.STONE);s.box(-1.8,0,-1.5,1.8,3.1,1.5,0x202428,M.GLASS);s.at(0,0)};
  gate(512,428,0,22);gate(-618,-252,.75,20);gate(131,107,1.5708,17);
  g(s);
  // villas
  units=S.v.map(v=>({id:v[0],T:v[0][0],x:v[1],z:v[2],a:v[3],i:0}));units.forEach(u=>byId[u.id]=u);
  for(const T of'ABCDEFG'){const L=units.filter(u=>u.T===T);L.forEach((u,i)=>u.i=i);const m=T==='F'?null:T==='G'?null:new MB();const mesh=lodVilla(HD(T));const d=new Float32Array(L.length*8);L.forEach((u,i)=>d.set([u.x,.02,u.z,u.a,1,1,((i*37)%100)/100,0],i*8));lod[T]={L,d,m:E.mesh(mesh,d)};Smap.groups.push(lod[T].g={m:[lod[T].m],on:true})}
  // trees
  const K=[[],[],[],[],[]];for(let i=0;i<S.t.length;i+=4)K[S.t[i+2]===3&&i%12===0?4:S.t[i+2]===2&&i%16===0?4:S.t[i+2]].push(S.t[i],0,S.t[i+1],(i*1.7)%6.28,S.t[i+3],.85+((i*31)%40)/100,((i*53)%100)/100,0);
  const PL=(T,x,z,k,sc)=>{for(const u of units)if(u.T===T){const[a,b]=world(u,x,z);K[k].push(a,0,b,(u.i*2.1)%6.28,sc*(.9+((u.i*13)%20)/100),1,((u.i*17)%100)/100,0)}};
  PL('D',-4.9,10.2,3,.9);PL('D',-6.3,11.2,4,.8);PL('E',5.4,9.2,4,.8);PL('C',-8.6,11.5,4,.95);PL('B',-8.6,15.5,4,1);PL('F',-8.6,15.5,4,1);PL('D',6.6,9.6,2,.8);PL('D',-6.6,14.2,0,.72);PL('E',-4.6,9.9,3,.7);PL('E',4.6,9.4,1,.62);PL('E',5.6,14.6,0,.7);PL('C',-7.4,14.2,0,.85);PL('C',-9,3,1,.7);PL('C',-5,10.6,3,1);PL('C',1.9,11,2,.75);
  for(const T of'BF'){PL(T,-10,13.5,0,.95);PL(T,-9.9,-3,1,.8);PL(T,-5.6,12.6,3,1);PL(T,-9.8,6,2,.95);PL(T,9.8,17.5,1,.62)}for(const T of'AG'){PL(T,-14.4,12,0,1);PL(T,15,-13.5,0,1.05);PL(T,10,-14.6,1,.85);PL(T,-14.2,-6,2,1);PL(T,-7,12.4,3,1.2);PL(T,14.6,12.6,1,.8)}
  // street trees in the neighbourhood
  let q=7;const rn=()=>(q=(q*16807)%2147483647)/2147483647;for(const[k,p]of X.r)if(k<3)for(let i=0;i<p.length-2;i+=2){const dx=p[i+2]-p[i],dz=p[i+3]-p[i+1],l=Math.hypot(dx,dz);if(Math.hypot(p[i],p[i+1])>1100)continue;for(let a=rn()*20;a<l;a+=22){const o=W[k]/2+5+rn()*4;K[rn()<.5?0:1].push(p[i]+dx/l*a-dz/l*o,0,p[i+1]+dz/l*a+dx/l*o,rn()*6,.75+rn()*.4,1,rn(),0)}}
  V.trees=[palm,tree,cypress,bush,bloom].map((f,i)=>{const m=new MB();f(m);return E.mesh(m,new Float32Array(K[i]))});Smap.groups.push({m:V.trees,on:true});
  const lm=new MB();lm.cyl(0,0,0,.07,.05,4.4,C.dark,M.METAL,5,false);lm.ball(0,4.55,0,.2,.26,.2,0xFFDFAE,M.GLOW,6,4);const ld=[];for(let i=0;i<S.l.length;i+=2)ld.push(S.l[i],0,S.l[i+1],0,1,1,0,0);Smap.groups.push({m:[E.mesh(lm,new Float32Array(ld))],on:true});
  // parked cars and moving traffic
  const cols=[0x17181A,0xE8E6E1,0x6E7276,0x2A3140,0x5A1420];const cs=cols.map(()=>[]);V.carU=cols.map(()=>[]);units.forEach((u,i)=>{const y=YD[HD(u.T)];for(const[k,s]of[[0,-1.25],[1,1.25]]){if((i*7+k*3)%5>2)continue;const[a,b]=world(u,y.cx+s,y.cz);V.carU[(i+k*2)%5].push(u);cs[(i+k*2)%5].push(a,.08,b,u.a+(i%2?Math.PI:0),1,1,0,0)}});
  V.carD=cs.map(a=>new Float32Array(a));V.cars=cols.map((c,i)=>{const m=new MB();car(m,c,false,i%3!==2);return E.mesh(m,V.carD[i])});Smap.groups.push({m:V.cars,on:true});
  V.routes=X.r.filter(r=>r[0]===0&&r[1].length>4).map(r=>r[1]).filter(p=>{let m=1e9;for(let i=0;i<p.length;i+=2)m=Math.min(m,Math.hypot(p[i],p[i+1]));return m<1300}).map(p=>{const a=[0];for(let i=2;i<p.length;i+=2)a.push(a[a.length-1]+Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]));return{p,a,L:a[a.length-1]}});
  const tot=V.routes.reduce((s,r)=>s+r.L,0);V.traf=[];for(const r of V.routes){const n=Math.min(40,Math.round(r.L/tot*110));for(let i=0;i<n;i++)V.traf.push({r,s:r.L*(i+rn()*.6)/n,v:17+rn()*9,o:(Math.floor(rn()*3)-1)*4.6,c:i%2})}
  V.tm=[0x1B1C1E,0xEDEBE6].map(c=>{const m=new MB();car(m,c,false,c<0x800000);return E.mesh(m,new Float32Array(8))});Smap.groups.push({m:V.tm,on:true});
  // labels
  for(const[n,x,z,h]of X.l)labels.push({n,p:[x,h,z],k:'ctx'});labels.push({n:'شەقامی 120 مەتری',p:[-120,8,-470],k:'ctx'});labels.push({n:'شەقامی 60 مەتری',p:[-150,8,87],k:'ctx'},{n:'دەروازەی 1',p:[-618,10,-252],k:'own'},{n:'دەروازەی 2',p:[512,10,428],k:'own'},{n:'یانە و بازاڕ',p:[168,16,392],k:'own'},{n:'دەریاچە و وەرزش',p:[320,10,395],k:'own'},{n:'فوارە و باخی ناوەند',p:[-161,14,-300],k:'own'});
  const box=$('labels');for(const l of labels){const d=document.createElement('span');d.textContent=l.n;d.className=l.k;box.append(d);l.e=d}
  V.north=X.n;
}
function traffic(dt){const A=[[],[]];for(const t of V.traf){t.s=(t.s+t.v*dt)%t.r.L;const a=t.r.a;let i=1;while(a[i]<t.s)i++;const p=t.r.p,k=(t.s-a[i-1])/(a[i]-a[i-1]),dx=p[i*2]-p[i*2-2],dz=p[i*2+1]-p[i*2-1],l=Math.hypot(dx,dz)||1;A[t.c].push(p[i*2-2]+dx*k-dz/l*t.o,.18,p[i*2-1]+dz*k+dx/l*t.o,Math.atan2(dx,dz),1,1,0,0)}V.tm.forEach((m,i)=>E.setInst(m,new Float32Array(A[i])))}
const STC={reserved:3,sold:2,hold:3,free:4};
function paint(){for(const T in lod){const{L,d,m}=lod[T];L.forEach((u,i)=>{d[i*8+4]=cur&&cur.u===u&&V.mode!=='site'?0:1;const s=V.status?.[u.id]?.s;d[i*8+7]=V.sel===u&&V.mode==='site'?1:V.showStatus&&s?STC[s]||0:V.filter&&V.filter===T?1:0});E.setInst(m,d)}V.cars.forEach((m,k)=>{const d=V.carD[k];V.carU[k].forEach((u,i)=>d[i*8+4]=cur&&cur.u===u&&V.mode!=='site'?0:1);E.setInst(m,d)});E.dirty=true}

function openVilla(u){
  if(cur&&cur.u===u)return;const T=HD(u.T);
  if(cur){for(const g of cur.gs)Smap.groups.splice(Smap.groups.indexOf(g),1)}
  if(!cache[T]){const v=villa(T),f=fields(T);cache[T]={v,ao:E.tex(256,256,f[0]),af:E.tex(256,256,f[1]),me:{ext:[...new Set(v.ext)].map(m=>E.mesh(m)),glass:v.glass.slice(0,v.ext.length).map(m=>m.n?E.mesh(m):null),inn:v.inn.map(m=>m.n?E.mesh(m):null),ceil:v.ceil.map(m=>E.mesh(m)),slab:v.slab.map(m=>E.mesh(m)),yd:E.mesh(v.yd),yg:v.yg.n?E.mesh(v.yg):null}}}
  const c=cache[T],m=c.me,all=[...m.ext,...m.glass,...m.inn,...m.ceil,...m.slab,m.yd,m.yg].filter(Boolean);for(const q of all)E.place(q,u.x,.02,u.z,u.a);
  const gs=[],t=TY[T].h;cur={u,T,v:c.v,gs,n:c.v.n,lv:[]};
  for(let f=0;f<=c.v.n;f++){const a={m:[m.ext[f]].filter(Boolean),t:m.glass[f]?[m.glass[f]]:null,on:true,kind:'ext',f};gs.push(a);
    if(f<c.v.n){const top=t[f+1]||t[f]+3.4,o={in:1,fl:f,floor:t[f]+.02,ceil:top-.4+.02,on:true,f};gs.push({m:[m.inn[f]].filter(Boolean),...o,kind:'inn'},{m:[m.ceil[f]],...o,kind:'ceil'},{m:[m.slab[f]],on:true,kind:'slab',f})}}
  gs.push({m:[m.yd],t:m.yg?[m.yg]:null,on:true,kind:'yard',f:0});Smap.groups.push(...gs);
  E.ao=c.ao;E.af=c.af;E.house=[u.x,u.z,u.a,0];
}
function layers(){if(!cur)return;const cut=V.mode==='doll';for(const g of cur.gs){g.on=V.mode!=='site';if(cut&&g.on){g.on=g.f<V.floor||(g.f===V.floor&&(g.kind==='inn'||g.kind==='ext'))||g.kind==='yard';}
  }E.dirty=true}
const FH=()=>TY[cur.T].h[V.floor]+.02;
function setMode(m,o={}){
  const was=V.mode,pv=cur&&cur.u;V.mode=m;V.auto=m==='site'?false:m==='ext';
  if(m==='site'){if(o.city){go([-100,0,300],2900,.35,.62)}else if(V.sel&&!o.home){go([V.sel.x,0,V.sel.z],170,undefined,.7)}else go([-20,0,-60],V.asp<1?1150:760,2.75,.5)}
  else{openVilla(V.sel);const u=V.sel;
    if(m==='ext'){V.floor=0;const c=world(u,0,2);go([c[0],4.2,c[1]],V.asp<1?40:33,u.a+(u.T==='A'?2.6:.5),.2)}
    if(m==='doll'){const c=world(u,0,0);go([c[0],TY[cur.T].h[V.floor],c[1]],V.asp<1?44:32,u.a+.25,1.02)}
    if(m==='walk'&&(was!=='walk'||pv!==V.sel)){const r=o.room||startRoom();enter(r)}}
  layers();paint();V.shK='';V.onmode&&V.onmode();
}
function go(t,r,az,el){cam.T=t;cam.R=r;if(az!==undefined){let d=(az-cam.az)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;cam.A=cam.az+d}if(el!==undefined)cam.L=el}
const startRoom=()=>{const F=H[cur.T].fl[V.floor];return F.l.find(l=>l[0]==='living')||F.l.find(l=>l[0]==='hall')||F.l.find(l=>l[0]==='gym')||F.l[0]};
function blocked(F,x,z,r=.24){for(const w of F.w)if(x>w[0]-r&&x<w[2]+r&&z>w[1]-r&&z<w[3]+r)return true;for(const w of F.g)if(x>w[0]-r&&x<w[2]+r&&z>w[1]-r&&z<w[3]+r)return true;return false}
const inBB=(x,z)=>{const b=H[cur.T].bb;return x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]};
const onFloor=(f,x,z)=>{const h=H[cur.T];const R=f?h.fl[f-1].ci:h.fl[0].c;return R.some(r=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3])};
function furn(F,x,z,r=.18){return F.f.some(q=>q[0]!=='shower'&&x>q[1]-r&&x<q[3]+r&&z>q[2]-r&&z<q[4]+r)}
// stand in the emptiest, longest-view corner of a room and look across it
function spot(l){const F=H[cur.T].fl[V.floor];let best=null;const far=(x,z,a)=>{let d=0;while(d<11){d+=.25;const X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(blocked(F,X,Z,.02))break}return d};
  const sm=['bath','wc','wash','sauna','turkish','laundry','dress'].includes(l[0]);for(const q of F.f)if(q._l===undefined){const X=(q[1]+q[3])/2,Z=(q[2]+q[4])/2;q._l=F.l.reduce((a,b)=>Math.hypot(a[1]-X,a[2]-Z)<=Math.hypot(b[1]-X,b[2]-Z)?a:b)}
  const hid=(x,z,X,Z)=>{for(let k=1;k<24;k++){const u=x+(X-x)*k/24,w=z+(Z-z)*k/24;if(F.w.some(q=>u>q[0]&&u<q[2]&&w>q[1]&&w<q[3]))return true}return false};
  for(let i=0;i<230;i++){const a=i*2.39996,r=.4*Math.sqrt(i),x=l[1]+Math.cos(a)*r,z=l[2]+Math.sin(a)*r;if(blocked(F,x,z,.34)||furn(F,x,z,.12)||!onFloor(V.floor,x,z))continue;
    let ok=true;for(let k=1;k<48;k++)if(blocked(F,l[1]+(x-l[1])*k/48,l[2]+(z-l[2])*k/48,.02)){ok=false;break}if(!ok)continue;const nr=F.l.reduce((a,b)=>Math.hypot(a[1]-x,a[2]-z)<=Math.hypot(b[1]-x,b[2]-z)?a:b);const pen=nr===l?0:sm?6:2;
    for(let k=0;k<16;k++){const b=k*.3927,d=far(x,z,b),toC=Math.cos(b-Math.atan2(l[1]-x,l[2]-z));let w=0;for(const q of F.f){if(q[0]==='night'||q[0]==='side'||q[0]==='shower')continue;const X=(q[1]+q[3])/2-x,Z=(q[2]+q[4])/2-z,D=Math.hypot(X,Z);if(D>(sm?.6:1.3)&&D<7&&Math.cos(b-Math.atan2(X,Z))>.8&&!hid(x,z,x+X*.86,z+Z*.86))w+=q._l===l?(sm?2.5:1):sm?0:.3}for(const q of F.g){const X=(q[0]+q[2])/2-x,Z=(q[1]+q[3])/2-z,D=Math.hypot(X,Z);if(D>2&&D<9&&Math.cos(b-Math.atan2(X,Z))>.82&&!hid(x,z,x+X*.9,z+Z*.9))w+=.45*Math.max(q[2]-q[0],q[3]-q[1])}const s=Math.min(d,7)*.7+Math.min(w,5)+(r>.8?toC*1.6:0)-Math.abs(r-(sm?.8:2.6))*(sm?.8:.35)-pen;if(!best||s>best.s)best={s,x,z,a:b}}}
  return best||{x:l[1],z:l[2],a:0}}
function enter(l){const s=spot(l),p=world(cur.u,s.x,s.z);fade(()=>{walk.p=[p[0],FH()+1.58,p[1]];walk.yaw=cur.u.a+s.a;walk.pitch=-.05;walk.to=null;V.room=l;V.onroom&&V.onroom()})}
function fade(f){const d=$('fade');d.style.opacity=1;setTimeout(()=>{f();E.dirty=true;d.style.opacity=0},190)}
function setFloor(f){V.floor=f;if(V.mode==='walk')enter(startRoom());else{if(V.mode==='doll'){cam.T=[cam.T[0],TY[cur.T].h[f],cam.T[2]]}layers()}V.onmode&&V.onmode()}

function matrices(as){
  if(V.mode==='walk'){const d=[Math.sin(walk.yaw)*Math.cos(walk.pitch),Math.sin(walk.pitch),Math.cos(walk.yaw)*Math.cos(walk.pitch)];const f=as<1?1.45:1.12;return{eye:walk.p,view:M4.look(walk.p,V3.add(walk.p,d)),proj:M4.persp(f,as,.06,2600)}}
  const c=cam,e=[c.t[0]+Math.sin(c.az)*Math.cos(c.el)*c.r,c.t[1]+Math.sin(c.el)*c.r,c.t[2]+Math.cos(c.az)*Math.cos(c.el)*c.r];e[1]=Math.max(e[1],1.2);return{eye:e,view:M4.look(e,c.t),proj:M4.persp(as<1?.95:.72,as,Math.max(.12,c.r*.03),c.r*4+9000)}}
function ray(x,y){const r=E.cv.getBoundingClientRect(),m=matrices(r.width/r.height),i=M4.inv(M4.mul(m.proj,m.view)),X=(x-r.left)/r.width*2-1,Y=1-(y-r.top)/r.height*2;const u=z=>{const w=i[3]*X+i[7]*Y+i[11]*z+i[15];return[(i[0]*X+i[4]*Y+i[8]*z+i[12])/w,(i[1]*X+i[5]*Y+i[9]*z+i[13])/w,(i[2]*X+i[6]*Y+i[10]*z+i[14])/w]};const a=u(-1),b=u(1);return{o:m.eye,d:V3.norm(V3.sub(b,a))}}
function tap(x,y){const{o,d}=ray(x,y);
  if(V.mode==='site'){let best=null;for(const u of units){const b=H[HD(u.T)].bb,h=TY[HD(u.T)].h,L=local(u,o[0],o[2]),c=Math.cos(u.a),s=Math.sin(u.a),D=[d[0]*c-d[2]*s,d[1],d[0]*s+d[2]*c],mn=[b[0]-1,0,b[1]-1],mx=[b[2]+1,h[h.length-1]+(h.length<4?3.4:0),b[3]+1],O=[L[0],o[1],L[1]];let t0=0,t1=1e9;for(let i=0;i<3;i++){const a=(mn[i]-O[i])/D[i],e=(mx[i]-O[i])/D[i];t0=Math.max(t0,Math.min(a,e));t1=Math.min(t1,Math.max(a,e))}if(t0<=t1&&(!best||t0<best.t))best={t:t0,u}}
    select(best?best.u:null)}
  else if(V.mode==='walk'){const y0=FH();if(d[1]<-.03){const t=(y0-o[1])/d[1],P=[o[0]+d[0]*t,o[2]+d[2]*t];walkTo(P)}else walkTo([o[0]+d[0]*2.5,o[2]+d[2]*2.5])}
  else if(V.mode==='doll'){const y0=FH(),t=(y0-o[1])/d[1],L=local(cur.u,o[0]+d[0]*t,o[2]+d[2]*t),F=H[cur.T].fl[V.floor];if(!inBB(...L))return;const l=F.l.filter(q=>!['roof','pool','balcony'].includes(q[0])).sort((a,b)=>Math.hypot(a[1]-L[0],a[2]-L[1])-Math.hypot(b[1]-L[0],b[2]-L[1]))[0];V.mode='doll';setMode('walk',{room:l})}}
function walkTo(P){const F=H[cur.T].fl[V.floor],a=local(cur.u,walk.p[0],walk.p[2]),b=local(cur.u,...P),n=60;let e=a;for(let i=1;i<=n;i++){const q=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];if(blocked(F,...q)||!onFloor(V.floor,...q))break;e=q}
  if(Math.hypot(e[0]-b[0],e[1]-b[1])<.5||Math.hypot(e[0]-a[0],e[1]-a[1])>1){const w=world(cur.u,...e);walk.to=[w[0],w[1]]}
  else if(inBB(...b)&&!blocked(F,...b)&&onFloor(V.floor,...b))fade(()=>{const w=world(cur.u,...b);walk.p=[w[0],walk.p[1],w[1]];walk.to=null})}
function stepWalk(dt){const F=H[cur.T].fl[V.floor];let mx=0,mz=0;const k=walk.key,f=(k.f?1:0)-(k.b?1:0)+walk.fwd,s=(k.r?1:0)-(k.l?1:0);if(f||s){walk.to=null;mx=Math.sin(walk.yaw)*f-Math.cos(walk.yaw)*s;mz=Math.cos(walk.yaw)*f+Math.sin(walk.yaw)*s}
  if(walk.to){const dx=walk.to[0]-walk.p[0],dz=walk.to[1]-walk.p[2],l=Math.hypot(dx,dz);if(l<.06)walk.to=null;else{const v=Math.min(1,l*1.1);mx=dx/l*v;mz=dz/l*v}}
  if(mx||mz){const v=2.6*dt,try_=(x,z)=>{const L=local(cur.u,x,z);if(!blocked(F,L[0],L[1])&&onFloor(V.floor,...L)){walk.p=[x,walk.p[1],z];return true}};try_(walk.p[0]+mx*v,walk.p[2]+mz*v)||try_(walk.p[0]+mx*v,walk.p[2])||try_(walk.p[0],walk.p[2]+mz*v)||(walk.to=null);near()}}
function near(){const L=local(cur.u,walk.p[0],walk.p[2]),l=H[cur.T].fl[V.floor].l.slice().sort((a,b)=>Math.hypot(a[1]-L[0],a[2]-L[1])-Math.hypot(b[1]-L[0],b[2]-L[1]))[0];if(l!==V.room){V.room=l;V.onroom&&V.onroom()}}
function select(u){V.sel=u;paint();if(u&&cam.R>330)go([u.x,0,u.z],240,undefined,.72);else if(u)go([u.x,0,u.z],cam.R);V.onsel&&V.onsel()}

// ---------- frame
let last=0,dpr=1,slow=0,fps=60;
function size(){const c=E.cv,r=c.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);V.asp=r.width/r.height;if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
function sun(){const k=V.mode==='site'?`s${Math.round(cam.r/60)}|${Math.round(cam.t[0]/40)}|${Math.round(cam.t[2]/40)}`:`${V.sel.id}${V.mode}${V.floor}`;if(!E.dirty&&k===V.shK)return;V.shK=k;const L=[];
  for(const g of Smap.groups){if(g.on){L.push(...g.m)}}if(V.mode==='site')E.shadow(L,[cam.t[0],0,cam.t[2]],clamp(cam.r*.62,90,720));else E.shadow(L,[V.sel.x,4,V.sel.z],27)}
function render(){const gl=E.gl,w=E.cv.width,h=E.cv.height;
  if(V.vr){const hf=w>>1;const v=eyes();for(const i of[0,1]){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.SCISSOR_TEST);gl.viewport(i*hf,0,hf,h);gl.scissor(i*hf,0,hf,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const e=V3.add(v.eye,V3.mul(v.right,(i?1:-1)*.032*(V.mode==='walk'?1:cam.r*.06)));const vw=M4.look(e,V3.add(e,v.dir),v.up);E.pass(Smap,M4.mul(M4.persp(1.45,hf/h,V.mode==='walk'?.06:Math.max(.12,cam.r*.03),6000),vw),e,{})}gl.disable(gl.SCISSOR_TEST);return}
  const m=matrices(w/h);let refl=false;if(V.mode==='walk'&&!V.lite){E.reflect(Smap,m.view,m.proj,m.eye,FH()+.01,w>>1,h>>1);refl=true}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const vp=M4.mul(m.proj,m.view);E.pass(Smap,vp,m.eye,{refl});tags(vp,m.eye)}
function tags(vp,eye){const r=E.cv.getBoundingClientRect(),show=V.mode==='site';for(const l of labels){const p=l.p,w=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];const d=Math.hypot(p[0]-eye[0],p[2]-eye[2]);let on=show&&w>0&&(l.k==='own'?cam.r<1500&&cam.r>120:d<6500);if(on){const x=(vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12])/w,y=(vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13])/w;if(Math.abs(x)>.95||Math.abs(y)>.8)on=false;else l.e.style.transform=`translate(-50%,-100%) translate(${(x*.5+.5)*r.width}px,${(.5-y*.5)*r.height}px)`}l.e.style.opacity=on?1:0}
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
  const pan=(dx,dy)=>{const k=cam.R*.0016,c=Math.cos(cam.az),s=Math.sin(cam.az);cam.T=[cam.T[0]-dx*k*c-dy*k*s,cam.T[1],cam.T[2]+dx*k*s-dy*k*c];const L=V.mode==='site'?1800:22,o=V.mode==='site'?[0,0]:[V.sel.x,V.sel.z];cam.T[0]=clamp(cam.T[0],o[0]-L,o[0]+L);cam.T[2]=clamp(cam.T[2],o[1]-L,o[1]+L)};
  const zoom=f=>{const[a,b]=V.mode==='site'?[45,3600]:V.mode==='doll'?[8,70]:[11,90];cam.R=clamp(cam.R*f,a,b)};V.zoom=zoom;
  cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(dx)+Math.abs(dy);
    if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(V.mode!=='walk'){zoom(pd/d);pan(m[0]-mid[0],m[1]-mid[1])}pd=d;mid=m;return}
    if(V.mode==='walk'){walk.yaw+=dx*.0052;walk.pitch=clamp(walk.pitch+dy*.0042,-1.2,1.2)}else if(e.buttons===2||e.shiftKey)pan(dx,dy);else{cam.A-=dx*.0062;cam.L=clamp(cam.L+dy*.005,V.mode==='site'?.16:.03,1.5)}});
  const up=e=>{if(!P.has(e.pointerId))return;const n=P.size;P.delete(e.pointerId);if(V.vr){walk.fwd=0;return}if(e.type==='pointerup'&&n===1&&mv<9&&performance.now()-t0<450)tap(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{if(!V.full&&!e.ctrlKey&&V.mode==='walk')return;e.preventDefault();zoom(Math.exp(e.deltaY*.0011));V.auto=false},{passive:false});
  const K={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'tl',KeyA:'l',ArrowRight:'tr',KeyD:'r'};
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||V.pause)return;const k=K[e.code];if(k&&V.mode==='walk'&&V.visible){if(k==='tl')walk.yaw+=.12;else if(k==='tr')walk.yaw-=.12;else walk.key[k]=1;V.auto=false;e.preventDefault()}});addEventListener('keyup',e=>{const k=K[e.code];if(k)walk.key[k]=0})}
