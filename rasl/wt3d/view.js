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

function traffic(dt){const A=[[],[]];for(const t of V.traf){t.s=(t.s+t.v*dt)%t.r.L;const a=t.r.a;let i=1;while(a[i]<t.s)i++;const p=t.r.p,k=(t.s-a[i-1])/(a[i]-a[i-1]),dx=p[i*2]-p[i*2-2],dz=p[i*2+1]-p[i*2-1],l=Math.hypot(dx,dz)||1;A[t.c].push(p[i*2-2]+dx*k-dz/l*t.o,.18,p[i*2-1]+dz*k+dx/l*t.o,Math.atan2(dx,dz),1,1,0,0)}V.tm.forEach((m,i)=>E.setInst(m,new Float32Array(A[i])))}
const STC={reserved:3,sold:2,hold:3,free:4};
const hid=u=>{if(!cur||V.mode==='site')return false;const c=cur.u;if(isApt(c.T))return V.mode!=='ext'&&c.tw===u;return c===u||c.par===u&&V.mode!=='ext'};
function paint(){for(const T in lod){const{L,d,m}=lod[T];L.forEach((u,i)=>{d[i*8+4]=hid(u)?0:1;const s=V.status?.[u.id]?.s;d[i*8+7]=V.sel===u&&V.mode==='site'?1:V.showStatus&&s?STC[s]||0:V.filter&&V.filter===u.T?1:0});E.setInst(m,d)}for(const s of V.signs)s.on=!hid(s.u);E.dirty=true}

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
const lvY=()=>cur&&isApt(cur.T)?P0+.04+(V.lv-1)*FLH-AY:0;
// outside view: the flat slides out of its tower
function slide(on){if(!cur||!isApt(cur.T))return;V.lv=clamp(V.lv,1,cur.u.tw.n);const u=cur.u,dy=lvY(),p=on?world(u,0,21):[u.x,u.z];cur.pos=p;for(const q of cur.all)E.place(q,p[0],.02+dy,p[1],u.a);for(const g of cur.gs)if(g.in){g.f0??=[g.floor,g.ceil];g.floor=g.f0[0]+dy;g.ceil=g.f0[1]+dy}E.house=[p[0],p[1],u.a,1];if(!V.band){const m=new MB(),y=AY-.3,h=FLH,X=HX+.5,Z=HZ+.9,c=0xA6D85C;for(const q of[y,y+h]){for(const s of[-1,1]){m.box(-X,q,s*Z-.2,X,q+.28,s*Z+.2,c,M.GLOW);m.box(s*X-.2,q,-Z,s*X+.2,q+.28,Z,c,M.GLOW)}}V.bandM=E.mesh(m);V.band={m:[V.bandM],on:false};Smap.groups.push(V.band)}E.place(V.bandM,u.tw.x,.02+dy,u.tw.z,u.tw.a)}
function goLevel(n){if(!cur||!isApt(cur.T))return;const run=()=>{V.lv=n;slide(V.mode==='ext');const y=FH();if(V.mode==='walk')walk.p[1]=y+1.58;else cam.T[1]=V.mode==='ext'?Math.max(12,y-2):y;V.shK='';E.dirty=true;V.onmode&&V.onmode()};V.mode==='walk'?fade(run):run()}
function layers(){if(!cur)return;const cut=V.mode==='doll';for(const g of cur.gs){const xa=V.mode==='ext'&&isApt(cur.T);g.on=V.mode!=='site';if(xa)g.on=g.kind==='inn'||g.kind==='ext'&&g.f<=V.floor;else if(g.kind==='yard'&&isApt(cur.T))g.on=cut;else if(cut&&g.on){g.on=g.f<V.floor||(g.f===V.floor&&(g.kind==='inn'||g.kind==='ext'))||g.kind==='yard';}
  }if(V.band)V.band.on=V.mode==='ext'&&isApt(cur.T);E.dirty=true}
const FH=()=>TY[cur.T].h[V.floor]+.02+lvY();
function setMode(m,o={}){
  const was=V.mode,pv=cur&&cur.u;V.mode=m;V.auto=m==='site'?false:m==='ext';
  if(m==='site'){if(o.city){go([0,40,0],900,.2,.16)}else if(o.garden){go([0,6,2],V.asp<1?92:64,.12,.5)}else if(V.sel&&!o.home){go([V.sel.x,55,V.sel.z],V.asp<1?330:250,undefined,.5)}else go(V.asp<1?[0,42,0]:[0,52,0],V.asp<1?455:325,V.asp<1?.3:.42,V.asp<1?.27:.22)}
  else{const u=V.sel;if(u.T==='T'){V.floor=0;go([u.x,62,u.z],V.asp<1?300:215,(u.nm==='T03'?0:u.x>0?-.45:.45),.12)}else{openVilla(u);if(isApt(u.T))slide(m==='ext');
    if(m==='ext'&&isApt(u.T)){V.floor=0;const c=world(u,0,17);go([c[0],Math.max(12,FH()-(V.asp<1?5:4)),c[1]],V.asp<1?70:54,u.a+.5,.52)}else if(m==='ext'){V.floor=0;const c=world(u,0,2);go([c[0],4.2,c[1]],V.asp<1?34:32,u.a+.42,.15)}
    if(m==='doll'){const c=world(u,0,0);const ap=!!H[u.T].apt;go([c[0],FH(),c[1]],V.asp<1?(u.T==='S153'?35:41):(u.T==='S153'?22:25),u.a+(ap?Math.PI-.35:.25),1.02)}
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
function aptSpot(l,F){if(l[0]==='balcony'){const r=(F.bal||[]).find(r=>l[1]>r[0]&&l[1]<r[2]&&l[2]>r[1]&&l[2]<r[3]);if(r){const s=r[4]===1?1:-1;return r[4]?{x:s>0?r[2]-.42:r[0]+.42,z:(r[1]+r[3])/2-.4,a:s*Math.PI/2,p:-.16}:{x:Math.min(r[2]-1.2,Math.max(r[0]+2.9,(r[0]+r[2])/2)),z:r[3]-.42,a:0,p:-.16}}}
  if(l[0]==='terrace'){const r=F.op[0];return{x:r[0]+.9,z:r[1]+1.0,a:-2.2,p:-.16}}
  const f=FOCUS[l[0]];if(!f)return null;let q=null,bd=9;for(const k of F.f)if(f[0].includes(k[0])){const D=Math.hypot((k[1]+k[3])/2-l[1],(k[2]+k[4])/2-l[2])+(k[0]==='island'?1:0)-(k[0]==='counter'?.4*Math.max(k[3]-k[1],k[4]-k[2]):0);if(D<bd){bd=D;q=k}}if(!q)return null;
  const rm=F.c.find(r=>l[1]>r[0]&&l[1]<r[2]&&l[2]>r[1]&&l[2]<r[3]);const X=(q[1]+q[3])/2,Z=(q[2]+q[4])/2,fa=q[5]*Math.PI/2,free=q[0]==='dining';let best=null;const see=(x,z)=>{for(let k=1;k<26;k++){const u=x+(X-x)*k/26,w=z+(Z-z)*k/26;if(F.w.concat(F.leaf||[]).some(b=>u>b[0]-.03&&u<b[2]+.03&&w>b[1]-.03&&w<b[3]+.03))return false}return true},near=(x,z)=>{const a0=Math.atan2(X-x,Z-z);for(const e of[-.3,.3])for(let k=1;k<9;k++){const u=x+Math.sin(a0+e)*k*.18,w=z+Math.cos(a0+e)*k*.18;if(F.w.concat(F.leaf||[]).some(b=>u>b[0]&&u<b[2]&&w>b[1]&&w<b[3]))return 1.8}return 0};
  for(let i=0;i<900;i++){const a=i*2.39996,r=.19*Math.sqrt(i),x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r,D=Math.hypot(x-X,z-Z);if(rm&&(x<rm[0]+.2||x>rm[2]-.2||z<rm[1]+.2||z>rm[3]-.2))continue;if(D<.9||blocked(F,x,z,.26)||furn(F,x,z,.1)||!onFloor(V.floor,x,z)||!see(x,z))continue;const c=Math.cos(Math.atan2(x-X,z-Z)-fa);if(!free&&c<.3)continue;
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
function windowSpot(l){const F=H[cur.T].fl[V.floor],W=F.g.concat(F.d.filter(d=>(F.bal||[]).some(b=>d[0]<b[2]&&d[2]>b[0]&&Math.abs((d[1]+d[3])/2-b[1])<.25&&!b[4])));let best=null;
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
function select(u){V.sel=u;paint();if(u&&u.T==='T')go([u.x,50,u.z],Math.min(cam.R,V.asp<1?400:290),undefined,.28);else if(u&&cam.R>330)go([u.x,0,u.z],200,undefined,.6);else if(u)go([u.x,0,u.z],cam.R);V.onsel&&V.onsel()}

// ---------- frame
let last=0,dpr=1,slow=0,fps=60;
function size(){const c=E.cv,r=c.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);V.asp=r.width/r.height;if(c.width!==w||c.height!==h){c.width=w;c.height=h}}
function sun(){const k=V.mode==='site'?`s${Math.round(cam.r/60)}|${Math.round(cam.t[0]/40)}|${Math.round(cam.t[2]/40)}`:`${V.sel.id}${V.mode}${V.floor}|${V.lv}`;if(!E.dirty&&k===V.shK)return;V.shK=k;const L=[];
  for(const g of Smap.groups){if(g.on){L.push(...g.m)}}if(V.mode==='site')E.shadow(L,[cam.t[0],0,cam.t[2]],clamp(cam.r*.62,75,520));else if(V.mode==='ext'&&(V.sel.T==='T'||isApt(V.sel.T)))E.shadow(L,[V.sel.x,isApt(V.sel.T)?FH():60,V.sel.z],95);else E.shadow(L,[V.sel.x,isApt(V.sel.T)?FH()+2:4,V.sel.z],27)}
function render(){const gl=E.gl,w=E.cv.width,h=E.cv.height;
  if(V.vr){const hf=w>>1;const v=eyes();for(const i of[0,1]){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.enable(gl.SCISSOR_TEST);gl.viewport(i*hf,0,hf,h);gl.scissor(i*hf,0,hf,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const e=V3.add(v.eye,V3.mul(v.right,(i?1:-1)*.032*(V.mode==='walk'?1:cam.r*.06)));const vw=M4.look(e,V3.add(e,v.dir),v.up);E.pass(Smap,M4.mul(M4.persp(1.45,hf/h,V.mode==='walk'?.06:Math.max(.12,cam.r*.03),6000),vw),e,{})}gl.disable(gl.SCISSOR_TEST);return}
  const m=matrices(w/h);let refl=false;if(V.mode==='walk'&&!V.lite){E.reflect(Smap,m.view,m.proj,m.eye,FH()+.01,w>>1,h>>1);refl=true}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const vp=M4.mul(m.proj,m.view);E.pass(Smap,vp,m.eye,{refl});tags(vp,m.eye)}
function tags(vp,eye){const r=E.cv.getBoundingClientRect(),show=V.mode==='site',put=[];for(const l of labels){const p=l.p,w=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];const d=Math.hypot(p[0]-eye[0],p[2]-eye[2]);let on=show&&w>0&&(l.k==='own'?cam.r<1700:d<6500&&cam.r<1700);if(on){const x=(vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12])/w,y=(vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13])/w;if(Math.abs(x)>.95||Math.abs(y)>(l.k==='own'?.9:.78))on=false;else{const X=(x*.5+.5)*r.width,Y=(.5-y*.5)*r.height;if(put.some(q=>Math.abs(q[0]-X)<(l.k==='own'?26:90)&&Math.abs(q[1]-Y)<26))on=false;else put.push([X,Y])}if(on)l.e.style.transform=`translate(-50%,-100%) translate(${(x*.5+.5)*r.width}px,${(.5-y*.5)*r.height}px)`}l.e.style.opacity=on?1:0}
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
  const pan=(dx,dy)=>{const k=cam.R*.0016,c=Math.cos(cam.az),s=Math.sin(cam.az);cam.T=[cam.T[0]-dx*k*c-dy*k*s,cam.T[1],cam.T[2]+dx*k*s-dy*k*c];const L=V.mode==='site'?420:22,o=V.mode==='site'?[0,0]:[V.sel.x,V.sel.z];cam.T[0]=clamp(cam.T[0],o[0]-L,o[0]+L);cam.T[2]=clamp(cam.T[2],o[1]-L,o[1]+L)};
  const zoom=f=>{const[a,b]=V.mode==='site'?[28,1500]:V.mode==='doll'?[8,70]:V.mode==='ext'&&(V.sel.T==='T'||isApt(V.sel.T))?[V.sel.T==='T'?45:26,420]:[11,90];cam.R=clamp(cam.R*f,a,b)};V.zoom=zoom;
  cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];P.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(dx)+Math.abs(dy);
    if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(V.mode!=='walk'){zoom(pd/d);pan(m[0]-mid[0],m[1]-mid[1])}pd=d;mid=m;return}
    if(V.mode==='walk'){walk.yaw+=dx*.0052;walk.pitch=clamp(walk.pitch+dy*.0042,-1.2,1.2)}else if(e.buttons===2||e.shiftKey)pan(dx,dy);else{cam.A-=dx*.0062;cam.L=clamp(cam.L+dy*.005,V.mode==='site'?.16:.03,1.5)}});
  const up=e=>{if(!P.has(e.pointerId))return;const n=P.size;P.delete(e.pointerId);if(V.vr){walk.fwd=0;return}if(e.type==='pointerup'&&n===1&&mv<9&&performance.now()-t0<450)tap(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{if(!V.full&&!e.ctrlKey&&V.mode==='walk')return;e.preventDefault();zoom(Math.exp(e.deltaY*.0011));V.auto=false},{passive:false});
  const K={ArrowUp:'f',KeyW:'f',ArrowDown:'b',KeyS:'b',ArrowLeft:'tl',KeyA:'l',ArrowRight:'tr',KeyD:'r'};
  addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||V.pause)return;const k=K[e.code];if(k&&V.mode==='walk'&&V.visible){if(k==='tl')walk.yaw+=.12;else if(k==='tr')walk.yaw-=.12;else walk.key[k]=1;V.auto=false;e.preventDefault()}});addEventListener('keyup',e=>{const k=K[e.code];if(k)walk.key[k]=0})}
