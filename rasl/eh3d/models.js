// Erbil Hills 3D: geometry. Units are metres. Villa lots use brochure plan coordinates:
// x 0..17.53 left to right seen from the street, z 0 (garden end) .. 38.22 (street end).
const MAT={plain:0,slat:1,glass:2,stone:3,brick:4,shingle:5,water:6,leaf:7,pave:8,lawn:9,sash:10,light:11,marble:12,plank:13,rail:14,car:15,ground:20,plan:21};
const C={white:[.86,.84,.80],cream:[.93,.89,.80],lime:[.70,.66,.60],grey:[.48,.46,.44],dark:[.10,.09,.09],brown:[.23,.17,.13],marble:[.27,.23,.21],wood:[.42,.21,.12],plank:[.50,.27,.15],glass:[.30,.36,.38],roof:[.16,.15,.17],slate:[.20,.24,.31],brick:[.45,.20,.15],pave:[.66,.64,.61],lawn:[.29,.42,.17],hedge:[.17,.36,.11],water:[.10,.62,.72],asphalt:[.30,.31,.33],light:[1,.80,.45]};
class Mesh{
  constructor(){this.v=[]}
  tri(a,b,c,col,m,n){
    if(!n){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l)}
    const N=Array.isArray(n[0])?n:[n,n,n];[a,b,c].forEach((p,i)=>this.v.push(p[0],p[1],p[2],...N[i],...col,m));
  }
  quad(a,b,c,d,col,m){this.tri(a,b,c,col,m);this.tri(a,c,d,col,m)}
  box(x0,x1,y0,y1,z0,z1,col,m=0){
    const p=(x,y,z)=>[x,y,z];
    this.quad(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),col,m);this.quad(p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0),col,m);
    this.quad(p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),col,m);this.quad(p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0),col,m);
    this.quad(p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0),col,m);if(y0>.3)this.quad(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),col,m);
  }
  cyl(x,z,r,y0,y1,col,m=0,s=10,r1=r){for(let i=0;i<s;i++){const a=i/s*6.2832,b=(i+1)/s*6.2832,A=[Math.cos(a),Math.sin(a)],B=[Math.cos(b),Math.sin(b)];
    this.quad([x+B[0]*r,y0,z+B[1]*r],[x+A[0]*r,y0,z+A[1]*r],[x+A[0]*r1,y1,z+A[1]*r1],[x+B[0]*r1,y1,z+B[1]*r1],col,m);this.tri([x,y1,z],[x+B[0]*r1,y1,z+B[1]*r1],[x+A[0]*r1,y1,z+A[1]*r1],col,m)}}
  ball(x,y,z,rx,ry,rz,col,m=MAT.leaf,s=7,t=5){const P=(i,j)=>{const a=i/s*6.2832,b=j/t*3.1416;return[Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)]},Q=p=>[x+p[0]*rx,y+p[1]*ry,z+p[2]*rz];
    for(let i=0;i<s;i++)for(let j=0;j<t;j++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);if(j)this.tri(Q(a),Q(b),Q(c),col,m,[a,b,c]);if(j<t-1)this.tri(Q(a),Q(c),Q(d),col,m,[a,c,d])}}
  hip(x0,x1,z0,z1,y,h,col=C.roof,m=MAT.shingle){const w=x1-x0,d=z1-z0,k=Math.min(w,d)/2,a=w>d?[x0+k,y+h,(z0+z1)/2]:[(x0+x1)/2,y+h,z0+k],b=w>d?[x1-k,y+h,(z0+z1)/2]:[(x0+x1)/2,y+h,z1-k],p=[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]];
    if(w>d){this.quad(p[0],p[1],b,a,col,m);this.quad(p[2],p[3],a,b,col,m);this.tri(p[1],p[2],b,col,m);this.tri(p[3],p[0],a,col,m)}
    else{this.quad(p[1],p[2],a,b,col,m);this.quad(p[3],p[0],b,a,col,m);this.tri(p[0],p[1],b,col,m);this.tri(p[2],p[3],a,col,m)}}
  // truncated pyramid (mansard)
  mans(x0,x1,z0,z1,y,h,k,col,m=MAT.shingle){const a=[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],b=[[x0+k,y+h,z1-k],[x1-k,y+h,z1-k],[x1-k,y+h,z0+k],[x0+k,y+h,z0+k]];for(let i=0;i<4;i++)this.quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],col,m);this.quad(b[0],b[1],b[2],b[3],col,0)}
  // gable wall + roof running back from z (front) to zb
  gable(x0,x1,y,h,z,zb,wall,wm,roof,rm,o=.4){const c=(x0+x1)/2,s=Math.sign(z-zb),F=(a,b,q)=>s>0?this.tri(a,b,q,wall,wm):this.tri(b,a,q,wall,wm);F([x0,y,z],[x1,y,z],[c,y+h,z]);
    const zf=z+s*o,k=o*h/(c-x0),L=[[x0-o,y-k,zf],[c,y+h+.12,zf],[c,y+h+.12,zb],[x0-o,y-k,zb]],R=[[x1+o,y-k,zb],[c,y+h+.12,zb],[c,y+h+.12,zf],[x1+o,y-k,zf]];
    for(const q of[L,R])s>0?this.quad(q[0],q[3],q[2],q[1],roof,rm):this.quad(...q,roof,rm)}
  // arched opening on a facade at z facing s (+1 street, -1 garden)
  arch(cx,w,y0,y1,z,s,col,m,d=.06,n=10){const r=w/2,sp=y1-r*.75,zf=z+s*d,p=[[cx-r,y0],[cx+r,y0]];for(let i=0;i<=n;i++){const a=i/n*Math.PI;p.push([cx+Math.cos(a)*r,sp+Math.sin(a)*r*.75])}
    for(let i=1;i<p.length-1;i++){const a=[...p[0],zf],b=[...p[i],zf],c=[...p[i+1],zf];s>0?this.tri(a,b,c,col,m):this.tri(b,a,c,col,m)}}
  archWin(cx,w,y0,y1,z,s){this.arch(cx,w+.5,y0,y1+.25,z,s,C.white,0,.07);this.arch(cx,w,y0,y1,z,s,C.glass,MAT.sash,.1)}
  shift(dx,dz){for(let i=0;i<this.v.length;i+=10){this.v[i]+=dx;this.v[i+2]+=dz}return this}
}
function car(m,x,z,col){m.box(x-.95,x+.95,.35,.85,z-2.4,z+2.4,col,MAT.car);m.box(x-.8,x+.8,.85,1.35,z-1.2,z+.9,C.dark,MAT.glass);for(const a of[-.85,.85])for(const b of[-1.5,1.5])m.box(x+a-.12,x+a+.12,0,.66,z+b-.33,z+b+.33,C.dark)}
function lot(m,o={}){
  const wall=o.wall||C.lime;
  m.box(0,17.53,0,.08,0,38.22,C.lawn,MAT.lawn);m.box(.2,17.33,.08,.13,.9,12.6,C.pave,MAT.pave);m.box(12,17.33,.08,.12,12.6,31,C.lawn,MAT.lawn);
  m.box(1.55,12.0,.13,.24,1.5,6.35,C.white,MAT.pave);m.box(1.85,11.7,.2,.27,1.8,6.05,C.water,MAT.water);m.box(12,13.6,.13,.5,1.8,6.0,C.pave,MAT.pave);m.box(12.25,13.35,.5,.62,2.1,5.7,C.white);
  for(const x of[[0,.2],[17.33,17.53]]){m.box(x[0],x[1],0,2,0,38.22,wall,MAT.stone)}m.box(0,17.53,0,.9,0,.2,wall,MAT.stone);m.box(0,3.4,0,1.3,38,38.22,wall,MAT.stone);m.box(7.4,10.6,0,.7,38,38.22,wall,MAT.stone);
  m.box(10.6,17.3,.08,.13,31.2,38.22,C.pave,MAT.pave);for(let i=0;i<7;i++)m.box(4.3,6.9,.08,.14,31.6+i*.95,32.35+i*.95,C.pave,MAT.pave);
  for(let i=0;i<16;i++)m.box(1,2.3,.08,.13,13+i*1.05,13.7+i*1.05,C.pave,MAT.pave);
  car(m,15.4,34.8,o.car||[.35,.35,.36]);
  for(const x of[3.6,6.2,9.2]){m.box(x-.38,x+.38,.3,.42,7.1,9.0,C.white);m.box(x-.38,x+.38,.42,.95,8.7,9.0,C.white)}
  m.box(16.2,17.2,.13,1.05,1.6,6.2,C.grey,MAT.stone);m.box(14.1,15.5,.75,.85,3,5,C.wood,MAT.plank);
  m.box(9.6,12.6,.13,.55,11.0,11.9,C.white);m.box(10.4,11.8,.13,.42,9.6,10.3,C.wood,MAT.plank);
  for(let i=0;i<9;i++)m.ball(.75+(i%2)*.15,.55,13.5+i*2,.5,.6,.55,C.hedge);for(let i=0;i<10;i++)m.ball(16.75,.55,13+i*1.85,.5,.62,.55,C.hedge);
  for(let i=0;i<11;i++)m.ball(1+i*1.55,.35,.55,.75,.45,.35,C.hedge);
  const fl=[[.80,.35,.52],[.85,.7,.2],[.7,.3,.45]];for(let i=0;i<9;i++)m.ball(1+(i%3)*1.0,.3,33+Math.floor(i/3)*1.6,.45,.35,.45,i%4==1?fl[i%3]:C.hedge);for(let i=0;i<7;i++)m.ball(7.7+(i%4)*.75,.3,32.6+(i>3?3.8:0),.45,.38,.45,i%3==1?fl[i%3]:C.hedge);
  m.ball(9.1,2.1,35,1.15,1.2,1.15,o.bloom||C.hedge);m.cyl(9.1,35,.09,0,1.4,C.wood,0,5);
}
const H1=3.9,H2=7.8;
function core(m,col,mat,sideWin=true){
  for(const[a,b]of[[0,H1],[H1,H2]]){m.box(3.1,7.8,a,b,11.8,30.4,col,mat);m.box(7.8,14.2,a,b,14.1,30.4,col,mat)}
  if(sideWin)for(const y of[1,H1+1])for(const z of[16,19.5,23,26.5]){m.box(3.04,3.12,y,y+1.9,z,z+(z==19.5?1.8:.7),C.glass,MAT.glass);m.box(14.18,14.26,y,y+1.9,z+1.2,z+1.9,C.glass,MAT.glass)}
}
function lounge(m,tone=C.white){const x0=3.3,x1=10.7,z0=15.2,z1=24.8,y=H2;m.box(x0,x1,y,y+3.3,z0,z1,tone);m.box(x0-.25,x1+.25,y+3,y+3.55,z0-1.2,z1+1.1,tone);for(const z of[[z0-1.2,z0],[z1,z1+1.1]]){m.box(x0-.25,x0+.25,y,y+3,...z,tone);m.box(x1-.25,x1+.25,y,y+3,...z,tone)}
  m.box(x0+.25,x1-.25,y+.1,y+3,z1,z1+.12,C.wood,MAT.slat);m.box(7,9.6,y+.1,y+2.5,z1+.1,z1+.2,C.glass,MAT.glass);m.box(x0+.25,x1-.25,y+.1,y+3,z0-.12,z0,C.wood,MAT.slat);m.box(4.6,9.4,y+.1,y+2.6,z0-.2,z0-.1,C.glass,MAT.glass);
  for(let i=0;i<13;i++)m.box(x0+.4+i*.56,x0+.46+i*.56,y+3.55,y+4.2,z1-.3,z1-.24,C.dark);m.box(x0+.4,x1-.4,y+4.16,y+4.24,z1-.32,z1-.22,C.dark);m.box(4.5,6.6,y+3.55,y+4.3,18,21,C.grey)}
function rail(m,x0,x1,y,z0,z1){m.box(x0,x1,y,y+1,z0,z1,[.75,.85,.88],MAT.rail);m.box(x0,x1,y+1,y+1.05,z0-.02,z1+.02,C.dark)}
function palmA(){const m=new Mesh();lot(m,{car:[.62,.63,.66]});core(m,C.grey,MAT.stone);
  // big overhanging roof, stepped at the garden side
  for(const[x0,x1,z0,z1]of[[1.5,8.4,8.3,32.6],[1.5,16,11,32.6]]){m.box(x0+.35,x1-.35,7.7,7.86,z0+.35,z1-.35,C.plank,MAT.plank);m.box(x0+.12,x1-.12,7.86,8.08,z0+.12,z1-.12,C.plank,MAT.plank);m.box(x0,x1,8.08,8.32,z0,z1,C.dark)}
  m.box(1.95,15.6,7.62,7.7,32.1,32.18,C.light,MAT.light);m.box(1.95,8,7.62,7.7,8.7,8.78,C.light,MAT.light);lounge(m);rail(m,2,15.5,8.32,31.8,31.84);
  for(const x of[2.95,14.05])m.box(x,x+.35,0,7.7,30.4,31.7,C.dark);
  m.box(3.3,7,4.15,7.5,30.4,30.5,C.glass,MAT.glass);m.box(2.7,7.3,3.65,3.85,30.4,32.1,C.plank,MAT.plank);m.box(2.6,7.4,3.85,4.1,30.4,32.2,C.dark);m.box(4.1,6.1,.1,3.6,30.4,30.62,C.wood,MAT.slat);m.box(3.3,4.1,.1,3.6,30.4,30.5,C.glass,MAT.glass);m.box(6.1,7,.1,3.6,30.4,30.5,C.glass,MAT.glass);
  m.box(7,8.7,0,7.7,30.4,30.8,C.lime,MAT.stone);for(const y of[.1,4.15])m.box(8.7,11.4,y,y+3.4,30.4,30.5,C.glass,MAT.glass);m.box(11.4,14.05,0,7.7,30.4,30.7,C.wood,MAT.slat);m.box(12,12.05,1,7.4,30.7,30.76,C.light,MAT.light);m.box(13.1,13.15,1,7.4,30.7,30.76,C.light,MAT.light);
  m.box(9.6,17.4,3.3,3.5,31.1,38,C.plank,MAT.plank);m.box(9.5,17.45,3.5,3.8,31,38.1,C.dark);for(const p of[[9.9,37.4],[12.3,33],[17,37.4]])m.box(p[0],p[0]+.3,0,3.4,p[1],p[1]+.35,C.dark);
  for(const p of[[2.9,8.9],[7.6,8.9],[14,11.6]])m.box(p[0],p[0]+.45,0,7.7,p[1],p[1]+.45,C.dark);
  m.box(2.7,8.2,3.6,4.05,8.9,11.8,C.dark);m.box(8.2,14.5,3.6,4.05,11.5,14.1,C.dark);m.box(2.8,8.1,3.5,3.6,9,11.8,C.plank,MAT.plank);
  for(const y of[.1,4.15]){m.box(3.3,6.4,y,y+3.3,11.7,11.8,C.glass,MAT.glass);m.box(6.4,7.8,y,y+3.3,11.6,11.8,C.wood,MAT.slat);m.box(9.4,14,y,y+3.3,14,14.1,C.glass,MAT.glass);m.box(7.9,9.4,y,y+3.3,13.9,14.1,C.wood,MAT.slat)}
  rail(m,2.9,8,4.05,8.95,9);rail(m,8.2,14.3,4.05,11.55,11.6);
  m.box(11.6,17.4,3.2,3.5,8.6,9,C.dark);m.box(11.6,17.4,3.2,3.5,1.4,1.8,C.dark);for(let i=0;i<9;i++)m.box(11.8+i*.65,11.95+i*.65,3.25,3.45,1.8,8.6,C.wood);m.box(12,12.35,0,3.3,8.6,9,C.dark);m.box(12,12.35,0,3.3,1.4,1.8,C.dark);
  return m.shift(-8.765,-19.11)}
function palmB(){const m=new Mesh();lot(m,{car:C.dark,bloom:[.86,.50,.60]});core(m,C.white,MAT.plain);m.box(3,14.4,7.8,8,11.7,30.5,C.lime,MAT.pave);lounge(m);
  m.box(2.6,3.15,0,8.5,28.6,32,C.brown);m.box(2.6,9.8,7.95,8.5,27.6,32,C.brown);m.box(3.2,9.7,7.85,7.95,28,31.8,C.plank,MAT.plank);
  m.box(3.15,6,.1,7.9,30.4,30.7,C.wood,MAT.slat);for(const p of[[3.9,4.4,7.2],[4.6,2.6,5.4],[5.3,4.2,7]])m.box(p[0],p[0]+.05,p[1],p[2],30.7,30.76,C.light,MAT.light);m.box(6,7.8,.1,7.9,30.4,30.52,C.glass,MAT.glass);
  m.box(7.7,15,3.65,4.15,30.4,32.6,C.white);m.box(7.7,16.6,7.4,7.95,28.4,32.8,C.white);m.box(7.7,8.15,4.15,7.4,30.4,32.6,C.white);m.box(13.9,14.25,4.15,7.4,30.4,32.2,C.lime,MAT.stone);m.box(8.15,13.9,4.15,7.4,30.4,30.5,C.glass,MAT.glass);rail(m,8.15,15,4.15,32.5,32.54);m.box(8.2,16.2,7.32,7.4,32.45,32.52,C.light,MAT.light);
  m.ball(8.7,4.9,31.7,.4,.6,.4,C.hedge);m.ball(14.5,4.9,31.7,.35,.6,.35,C.hedge);
  m.box(7.8,12.1,.1,3.6,30.4,30.5,C.glass,MAT.glass);m.box(12.1,14.2,.1,3.6,30.4,30.65,C.wood,MAT.slat);
  m.box(10.9,17.45,3,3.55,32.7,38,C.brown);m.box(10.9,11.4,0,3,35.8,38,C.brown);m.box(17.05,17.45,0,3,32.7,38,C.wood,MAT.slat);m.box(11.4,17,2.94,3,37.8,37.9,C.light,MAT.light);
  m.box(2.3,8.4,3.55,4.1,8.6,11.8,C.brown);m.box(2.3,8.4,7.75,8.3,8.6,14,C.brown);m.box(2.3,2.75,4.1,7.75,8.6,11.8,C.brown);m.box(7.9,8.4,4.1,7.75,8.6,11.8,C.brown);m.box(2.75,7.9,7.65,7.75,8.8,11.8,C.plank,MAT.plank);
  m.box(4.6,7.8,4.1,7.6,11.7,11.8,C.glass,MAT.glass);m.box(3.1,4.6,4.1,7.6,11.6,11.8,C.wood,MAT.slat);rail(m,2.75,7.9,4.1,8.65,8.69);m.box(2.6,3.4,0,3.55,8.8,9.7,C.wood,MAT.slat);m.box(7.5,8.3,0,3.55,8.8,9.7,C.wood,MAT.slat);m.box(3.4,7.6,.1,3.5,11.7,11.8,C.glass,MAT.glass);
  m.box(8.4,15,3.65,4.1,11.4,14.1,C.white);m.box(8.4,15,7.4,7.95,11.4,14.1,C.white);m.box(14.55,15,4.1,7.4,11.4,14.1,C.white);m.box(8.5,14.2,4.1,7.4,14,14.1,C.glass,MAT.glass);rail(m,8.4,14.6,4.1,11.45,11.49);m.box(8.4,14,.1,3.6,14,14.1,C.glass,MAT.glass);
  m.box(8.4,17.4,3.3,3.8,8.6,9.6,C.brown);m.box(16.9,17.4,0,3.8,8.6,9.6,C.brown);m.box(13.4,13.7,3.3,3.6,1.4,9,C.brown);m.box(17,17.3,3.3,3.6,1.4,9,C.brown);for(let i=0;i<16;i++)m.box(13.5,17.2,3.35,3.5,1.6+i*.45,1.72+i*.45,C.wood);for(let i=0;i<9;i++)m.box(13.5,13.62,0,3.3,1.5+i*.5,1.62+i*.5,C.wood);
  rail(m,10.9,14.3,8,30.3,30.34);m.box(14.2,14.24,8,9,12,30.3,[.75,.85,.88],MAT.rail);return m.shift(-8.765,-19.11)}
function palmC(){const m=new Mesh();lot(m,{car:[.62,.52,.36]});core(m,C.lime,MAT.stone);m.box(2.9,14.6,7.8,8.35,11.6,30.6,C.lime,MAT.stone);lounge(m);rail(m,8.3,14.5,8.35,30.4,30.44);m.box(14.4,14.44,8.35,9.35,12,30.4,[.75,.85,.88],MAT.rail);
  const portal=(z0,z1)=>{m.box(2.5,3.55,0,8.7,z0,z1,C.marble,MAT.marble);m.box(7.35,8.4,0,8.7,z0,z1,C.marble,MAT.marble);m.box(3.55,7.35,7.5,8.7,z0,z1,C.marble,MAT.marble)};
  portal(30.2,31.9);m.box(3.55,3.62,.2,7.5,31.8,31.9,C.light,MAT.light);m.box(7.28,7.35,.2,7.5,31.8,31.9,C.light,MAT.light);m.box(3.6,7.3,7.43,7.5,31.8,31.9,C.light,MAT.light);
  m.box(4.1,6.6,.1,7.5,30.4,30.72,C.wood,MAT.slat);m.box(3.55,4.1,.1,7.5,30.4,30.5,C.glass,MAT.glass);m.box(6.6,7.35,.1,7.5,30.4,30.5,C.glass,MAT.glass);m.box(3.9,6.9,3.8,4.02,30.4,32,C.grey);
  m.box(9,12.1,4.2,7.2,30.4,30.52,C.glass,MAT.glass);m.box(8.5,12.6,7.2,7.42,30.4,32,C.grey);m.box(8.4,15.2,3.55,4,30.4,32.3,C.lime,MAT.stone);rail(m,8.4,15.2,4,32.22,32.26);m.box(9,11.2,.1,3.4,30.4,30.5,C.glass,MAT.glass);
  m.box(10.4,17.4,3.0,3.15,32.2,38,C.dark);for(let i=0;i<11;i++)m.box(10.5,17.3,2.85,3,32.5+i*.5,32.62+i*.5,C.wood);for(const p of[[10.6,37.2],[11.6,37.2],[17,37.2],[10.6,33]])m.box(p[0],p[0]+.32,0,3,p[1],p[1]+.35,C.marble,MAT.marble);
  portal(8.8,10.6);m.box(3.55,7.35,3.6,4.05,8.9,11.8,C.wood,MAT.plank);m.box(2.7,8.2,7.5,8.35,10.6,11.8,C.lime,MAT.stone);for(const y of[.1,4.1]){m.box(3.3,6,y,y+3.3,11.7,11.8,C.glass,MAT.glass);m.box(6,7.6,y,y+3.3,11.6,11.8,C.wood,MAT.slat);m.box(8.8,13.6,y,y+3.3,14,14.1,C.glass,MAT.glass)}rail(m,3.55,7.35,4.05,8.95,9);
  m.box(8.4,15,3.6,4.1,11.4,14.1,C.lime,MAT.stone);m.box(8.4,15,7.4,8.35,11.4,14.1,C.lime,MAT.stone);m.box(14.5,15,4.1,7.4,11.4,14.1,C.lime,MAT.stone);for(let i=0;i<4;i++)m.box(13.2+i*.33,13.35+i*.33,4.1,7.4,11.5,11.7,C.brown);m.box(8.5,14.5,7.3,7.4,11.6,14,C.plank,MAT.plank);rail(m,8.4,13.2,4.1,11.45,11.49);
  m.box(11.8,17.4,3.1,3.4,1.4,8.8,C.wood,MAT.plank);for(const p of[[12,8.2],[16.9,8.2],[12,1.6]])m.box(p[0],p[0]+.4,0,3.1,p[1],p[1]+.4,C.wood);return m.shift(-8.765,-19.11)}
function avignon(){const m=new Mesh(),W=C.cream;lot(m,{wall:C.white,car:C.dark,bloom:[.80,.38,.60]});core(m,W,MAT.plain,false);
  for(const x of[[3.02,-1],[14.2,1]])for(const y of[1,H1+.9])for(const z of[16.5,20.5,24.5,28])m.box(x[0],x[0]+.08,y,y+2,z,z+1.1,C.glass,MAT.sash);
  m.box(2.7,7.9,0,8.3,30.4,31.4,W);for(const x of[2.7,7.15])m.box(x,x+.75,0,8.1,31.4,31.65,C.white);
  const corn=(x0,x1,z0,z1,y)=>{m.box(x0-.15,x1+.15,y,y+.35,z0-.15,z1+.15,C.white);m.box(x0-.35,x1+.35,y+.35,y+.6,z0-.35,z1+.35,C.white);m.box(x0-.6,x1+.6,y+.6,y+.85,z0-.6,z1+.6,C.white)};
  corn(2.7,7.9,8.9,31.6,8.1);corn(7.9,14.4,11.6,30.6,7.9);m.box(2.9,14.4,H2,8.2,11.8,30.4,W);m.hip(2.1,8.5,8.3,32.2,8.95,1.35);m.hip(7.3,15,11,31.2,8.75,1.5);m.box(2.6,14.4,3.75,4.05,30.35,31.72,C.white);
  m.archWin(5.3,3.1,.1,7.3,31.4,1);m.box(4.4,6.2,.1,3.1,31.45,31.6,C.white);m.box(3.7,6.9,3.5,3.85,31.4,31.62,C.white);m.box(5.27,5.33,.1,3.1,31.6,31.63,C.grey);m.box(3.9,6.7,.08,.3,31.4,32.6,C.pave,MAT.pave);
  m.archWin(11.2,3.4,4.4,7.3,30.4,1);m.box(8.8,13.6,3.7,4.05,30.4,32,C.white);for(let i=0;i<=22;i++)m.box(8.9+i*.21,8.93+i*.21,4.05,5,31.9,31.93,C.dark);m.box(8.85,13.6,5,5.07,31.87,31.96,C.dark);m.box(9.3,13.1,.8,3.2,30.4,30.52,C.glass,MAT.sash);
  for(const p of[[8.4,2.2],[8.4,5.6],[13.9,5.6]])m.box(p[0],p[0]+.14,p[1],p[1]+.5,30.5,30.75,C.light,MAT.light);
  const col=(x,z,h,y=0)=>{m.box(x-.32,x+.32,y,y+.35,z-.32,z+.32,C.white);m.cyl(x,z,.2,y+.35,y+h-.3,C.white,0,10,.17);m.box(x-.32,x+.32,y+h-.3,y+h,z-.32,z+.32,C.white)};
  m.box(9.4,17.5,3,3.4,31.3,38.1,C.white);m.box(9.2,17.53,3.4,3.55,31.1,38.2,C.white);m.hip(9.6,17.4,31.5,38,3.55,.7);for(const p of[[9.9,37.5],[12.9,37.5],[17,37.5],[9.9,32.6]])col(p[0],p[1],3);
  for(const y of[0,4.05])for(const p of[[3,9.3],[7.6,9.3],[14.1,12]])col(p[0],p[1],y?4.05:3.7,y);m.box(2.6,8,3.7,4.05,8.9,11.8,C.white);m.box(8,14.5,3.7,4.05,11.6,14.1,C.white);
  for(const y of[.1,4.1]){m.archWin(5.4,1.9,y,y+3,11.8,-1);for(const x of[3.5,6.6])m.box(x,x+.8,y,y+2.6,11.68,11.8,C.glass,MAT.sash);m.box(9,13.6,y,y+2.7,13.95,14.1,C.glass,MAT.sash)}
  for(let i=0;i<22;i++)m.box(3.3+i*.2,3.33+i*.2,4.05,5,9.1,9.13,C.dark);m.box(3.2,7.5,5,5.06,9.08,9.15,C.dark);for(let i=0;i<29;i++)m.box(8.2+i*.2,8.23+i*.2,4.05,5,11.75,11.78,C.dark);m.box(8.1,14,5,5.06,11.73,11.8,C.dark);
  m.box(12,17.4,3,3.4,1.3,8.8,C.white);m.box(11.8,17.5,3.4,3.55,1.1,9,C.white);for(const p of[[12.4,1.7],[17,1.7],[12.4,8.4],[17,8.4]])col(p[0],p[1],3);
  for(const x of[.1,17.43])for(let i=0;i<10;i++){m.box(x-.22,x+.22,0,2.2,i*4.15+.1,i*4.15+.55,C.white);m.ball(x,2.4,i*4.15+.32,.2,.2,.2,C.white,0,6,4)}
  return m.shift(-8.765,-19.11)}
function london(){const m=new Mesh(),K=C.brick,X=17.5,Y0=1,Y1=4.9,Y2=8.6,F=8.5;
  m.box(-26,26,0,.08,-24,27,C.lawn,MAT.lawn);m.box(-19,19,.08,.12,F,24,C.pave,MAT.pave);m.box(-15,-3.5,.1,1,-14.5,-F,C.pave,MAT.pave);m.box(3.5,15,.1,1,-14.5,-F,C.pave,MAT.pave);
  m.box(-X,X,0,Y2,-F,F,K,MAT.brick);for(const y of[Y0-.15,Y1-.25,Y2-.2])m.box(-X-.15,X+.15,y,y+.35,-F-.15,F+.15,C.white);
  // pitched slate roof with white gable ends
  const r=4.6,z=F+.4,y=Y2+.15;m.quad([-X,y,z],[X,y,z],[X,y+r,3],[-X,y+r,3],C.slate,MAT.shingle);m.quad([X,y,-z],[-X,y,-z],[-X,y+r,-3],[X,y+r,-3],C.slate,MAT.shingle);m.quad([-X,y+r,3],[X,y+r,3],[X,y+r,-3],[-X,y+r,-3],C.slate,MAT.shingle);
  for(const s of[-1,1]){const a=s*X,p=[[a,y,z],[a,y,-z],[a,y+r,-3],[a,y+r,3]];s>0?m.quad(...p,K,MAT.brick):m.quad(p[1],p[0],p[3],p[2],K,MAT.brick);const e=s>0?[a-.2,a+.3]:[a-.3,a+.2];for(const t of[1,-1])for(let i=0;i<12;i++){const q=i/12,w=t*(z-q*(z-3));m.box(e[0],e[1],y+q*r-.1,y+(i+1)/12*r+.4,Math.min(w,w-t*.5),Math.max(w,w-t*.5),C.white)}m.box(e[0],e[1],y+r,y+r+.4,-3,3,C.white)}
  const win=(x,y,w,h,z,s,sh=1)=>{const d=(a,b)=>s>0?[z+a,z+b]:[z-b,z-a];m.box(x-w/2-.15,x+w/2+.15,y-.15,y+h+.2,...d(0,.1),C.white);m.box(x-w/2,x+w/2,y,y+h,...d(.08,.14),C.glass,MAT.sash);if(sh)for(const t of[-1,1])m.box(x+t*(w/2+.42)-.26,x+t*(w/2+.42)+.26,y-.05,y+h+.05,...d(0,.14),C.white)};
  for(const x of[-14.8,-10.8,-7.4,7.4,10.8,14.8]){win(x,1.9,1.2,2.1,F,1);win(x,5.7,1.2,2.1,F,1)}
  // central gable
  const G=5.6;m.box(-G,G,0,Y2,F,F+1.2,K,MAT.brick);m.box(-G-.05,G+.05,0,Y1+.1,F+1.1,F+1.32,C.white);m.gable(-G,G,Y2,6.4,F+1.2,0,K,MAT.brick,C.slate,MAT.shingle,.35);m.box(-G-.1,G+.1,Y2-.2,Y2+.1,F+1.1,F+1.4,C.white);
  for(const s of[-1,1]){const a=[s*(G+.3),Y2-.35,F+1.6],b=[0,Y2+6.5,F+1.6],c=[0,Y2+7.05,F+1.6],d=[s*(G+.85),Y2-.35,F+1.6];s>0?m.quad(a,d,c,b,C.white,0):m.quad(d,a,b,c,C.white,0)}
  win(-3.8,5.8,1.3,1.9,F+1.2,1,0);win(3.8,5.8,1.3,1.9,F+1.2,1,0);win(0,5.6,1.3,2.3,F+1.2,1,0);for(const x of[-1.15,1.15])m.archWin(x,1.5,9.7,12,F+1.2,1);
  for(const x of[-3.7,3.7])win(x,1.8,1.6,2.1,F+1.32,1,0);m.box(-2.1,2.1,4.4,4.75,F+1.2,F+3.6,C.white);m.box(-2.1,2.1,4.75,5.5,F+3.4,F+3.6,C.white);for(const x of[-1.9,1.9])m.box(x-.15,x+.15,1,4.4,F+3.2,F+3.5,C.white);m.box(-.9,.9,1,3.7,F+1.3,F+1.42,C.white);m.box(-1.6,-1,1,3.6,F+1.3,F+1.4,C.glass,MAT.sash);m.box(1,1.6,1,3.6,F+1.3,F+1.4,C.glass,MAT.sash);
  for(let i=0;i<6;i++)m.box(-2.3,2.3,0,1-i*.17,F+1.2+2.4*(i>0)+i*.42-(i>0?.42:0),F+3.6+i*.42,C.white);for(const s of[-1,1]){m.box(s<0?-9:3,s<0?-3:9,.08,1.5,F+3.7,F+3.95,C.white);for(let i=0;i<5;i++)m.ball(s*(3.8+i*1.15),.8,F+4.8,.7,.8,.6,i%3==1?[.72,.4,.6]:C.hedge)}
  // front dormers
  for(const s of[-1,1]){m.box(s*12.6-2.2,s*12.6+2.2,9.2,11.8,3.5,F-.4,K,MAT.brick);m.box(s*12.6-2.4,s*12.6+2.4,11.8,12.05,3.2,F-.1,C.white);m.box(s*12.6-2.4,s*12.6+2.4,9,9.5,F-.5,F+.1,C.white);win(s*12.6,9.9,2.6,1.3,F-.4,1,0);m.box(s*7.9-.7,s*7.9+.7,9.6,11.4,3.5,F-1,C.white);win(s*7.9,9.9,.9,1.2,F-1,1,0)}
  // garden side: two gables with balconies
  for(const s of[-1,1]){const c=s*9.6;m.box(c-5,c+5,0,Y2,-F-1,-F,[.50,.32,.14],MAT.brick);m.gable(c-5,c+5,Y2,5,-F-1,0,C.dark,0,C.slate,MAT.shingle,.6);for(const y of[4.6,Y2-.1]){const w=y<6?5.4:3.4;m.box(c-w,c+w,y,y+.25,-F-2.9,-F-1,C.white);m.box(c-w,c+w,y+.25,y+1,-F-2.9,-F-2.7,C.white)}win(c,9.6,2.6,1.4,-F-1,-1,0);for(const y of[1.3,5])for(const x of[-3.4,0,2.9])win(c+x,y+(x+3.4?.6:0),1.1,x+3.4?2:2.7,-F-1,-1,x+3.4?1:0);
    for(const t of[-1.8,1.8]){m.box(c+t-1.1,c+t+1.1,1,1.45,-13.4,-12.5,C.white);m.box(c+t-1.1,c+t+1.1,1.45,1.9,-12.7,-12.5,C.white)}}
  for(const x of[-2.2,2.2])for(const y of[1.9,5.7])win(x,y,2,2,-F,-1,0);for(const x of[-1.6,1.6]){m.box(x-.6,x+.6,9.6,11.2,-F+1,-3.5,C.white);win(x,9.8,.8,1.1,-F+1,-1,0)}for(const x of[-16.1,16.1])for(const y of[1.9,5.7])win(x,y,.9,2,-F,-1);
  m.box(-3,3,.08,.5,-15,-10.2,C.white);m.box(-2.7,2.7,.3,.54,-14.7,-10.5,C.water,MAT.water);m.box(-.2,.2,.3,3.6,-12.8,-12.4,C.white);
  for(const x of[-7,7]){m.box(x-.6,x+.6,12,14.6,-3,-2,K,MAT.brick);m.box(x-.7,x+.7,14.6,14.8,-3.1,-1.9,C.white)}
  for(const s of[-1,1]){for(const z of[-5,0,5])for(const y of[1.9,5.7]){const a=s*X;m.box(Math.min(a,a+s*.1),Math.max(a,a+s*.1),y,y+2,z-.6,z+.6,C.glass,MAT.sash)}}
  car(m,-13,17,[.45,.42,.38]);car(m,13.5,17,C.dark);for(let i=0;i<18;i++){m.ball(-24.5,.8,-20+i*2.4,1.1,1,1.2,C.hedge);m.ball(24.5,.8,-20+i*2.4,1.1,1,1.2,C.hedge)}
  return m}
function genericClassic(){const m=new Mesh(),W=C.white;m.box(-13,13,0,.07,-15,15,C.lawn,MAT.lawn);m.box(-4,9,.07,.11,9,15,C.pave,MAT.pave);m.box(-9,8,.07,.11,-13,-7,C.pave,MAT.pave);m.box(-6,5,.1,.2,-12.4,-8.6,C.water,MAT.water);
  m.box(-9,9,0,7.6,-7,7,W);m.box(-9.3,9.3,7.4,8,-7.3,7.3,C.white);m.box(-9.1,9.1,3.6,3.9,-7.1,7.1,C.white);m.mans(-9.2,9.2,-7.2,7.2,8,2.6,1.7,C.roof);
  for(const s of[1,-1])for(const x of[-6.8,-3.6,3.6,6.8])for(const y of[.6,4.4]){const z=s*7;m.box(x-.65,x+.65,y,y+2.3,Math.min(z,z+s*.08),Math.max(z,z+s*.08),C.glass,MAT.sash);if(y>4){const q=s*7.2;m.box(x-.6,x+.6,8.2,10,Math.min(q,q-s*1.4),Math.max(q,q-s*1.4),C.white);m.box(x-.4,x+.4,8.5,9.7,Math.min(q,q+s*.05),Math.max(q,q+s*.05),C.glass,MAT.sash)}}
  m.box(-2.2,2.2,0,8,7,7.6,W);m.archWin(0,2.6,4.2,7.1,7.6,1);m.box(-2.6,2.6,3.5,3.9,7,10,C.white);for(const x of[-2.2,2.2])m.cyl(x,9.6,.22,0,3.5,C.white,0,6);m.box(-1,1,0,2.8,7.6,7.7,C.wood);
  for(const s of[-1,1])for(const z of[-4,0,4])for(const y of[.6,4.4])m.box(Math.min(s*9,s*9.08),Math.max(s*9,s*9.08),y,y+2.2,z-.6,z+.6,C.glass,MAT.sash);
  for(const x of[-12.6,12.6])for(let i=0;i<9;i++)m.ball(x,.7,-14+i*3.4,.7,1,1.7,C.hedge,MAT.leaf,5,4);return m}
function genericModern(){const m=new Mesh();m.box(-13,13,0,.07,-15,15,C.lawn,MAT.lawn);m.box(1,10,.07,.11,8,15,C.pave,MAT.pave);m.box(-9,9,.07,.11,-13,-6,C.pave,MAT.pave);m.box(-7,4,.1,.2,-12.2,-8.6,C.water,MAT.water);
  m.box(-8,9,0,3.6,-6,7,C.lime,MAT.stone);m.box(-9,6,3.6,7.2,-7,8,C.white);m.box(-9.3,6.3,7.1,7.6,-7.6,8.6,C.white);m.box(-5,3,7.6,10.2,-3,4,C.white);m.box(-5.4,3.4,10.2,10.5,-3.6,4.6,C.dark);
  for(const s of[1,-1]){const z=s>0?8:-7,w=s>0?7:-6,d=(a,h)=>[Math.min(a,a+s*h),Math.max(a,a+s*h)];m.box(-8,-2,4,6.9,...d(z,.08),C.glass,MAT.glass);m.box(-2,1,3.7,7,...d(z,.15),C.wood,MAT.slat);m.box(1,5.4,4,6.9,...d(z,.08),C.glass,MAT.glass);m.box(-6.5,1,.1,3.3,...d(w,.08),C.glass,MAT.glass);m.box(3,8,.1,3.3,...d(w,.08),C.glass,MAT.glass);m.box(-4.4,2.4,7.8,9.9,...d(s>0?4:-3,.08),C.glass,MAT.glass)}
  m.box(1,10,3.2,3.6,7,14,C.dark);m.box(9.4,9.8,0,3.2,13.4,13.8,C.dark);m.box(1.2,1.6,0,3.2,13.4,13.8,C.dark);
  for(const x of[-12.6,12.6])for(let i=0;i<9;i++)m.ball(x,.7,-14+i*3.4,.7,1,1.7,C.hedge,MAT.leaf,5,4);return m}
function tree(){const m=new Mesh();m.cyl(0,0,.16,0,2.2,[.42,.31,.22],MAT.slat,5);m.ball(0,3.6,0,1.9,1.9,1.9,C.hedge,MAT.leaf,7,5);m.ball(.9,4.5,.5,1.2,1.2,1.2,C.hedge,MAT.leaf,6,4);m.ball(-.8,4.2,-.6,1.2,1.1,1.2,C.hedge,MAT.leaf,6,4);return m}
function cypress(){const m=new Mesh();m.ball(0,3.6,0,.85,3.6,.85,[.12,.27,.10],MAT.leaf,7,6);return m}
function palm(){const m=new Mesh();for(let i=0;i<4;i++)m.cyl(0,0,.3-i*.035,i*1.6,(i+1)*1.6,[.42,.33,.22],0,6,.24-i*.03);const g=[.29,.50,.18];
  for(let i=0;i<15;i++){const a=i/15*6.2832+(i%2)*.1,u=i%3==0?1:i%3==1?.55:.1,c=Math.cos(a),s=Math.sin(a);let p=[0,6.3,0],w=.12;for(let k=1;k<=4;k++){const t=k/4,r=t*3.5,y=6.3+u*1.7*Math.sin(t*2.2)-t*t*(2.4-u),q=[c*r,y,s*r],w2=[.55,.62,.45,.04][k-1],e=(p,w,d)=>[p[0]-s*w*d,p[1]-.28*w/.6,p[2]+c*w*d];
    m.quad(p,q,e(q,w2,1),e(p,w,1),g,MAT.leaf);m.quad(e(p,w,-1),e(q,w2,-1),q,p,g,MAT.leaf);p=q;w=w2}}return m}
function club(){const m=new Mesh();m.box(-30,30,0,.3,-15,20,C.pave,MAT.pave);m.box(-24,24,.3,6,-9,9,C.lime,MAT.stone);for(const s of[1,-1])m.box(-23,23,.5,5.6,s>0?9:-9.1,s>0?9.1:-9,C.glass,MAT.glass);for(const s of[-1,1])m.box(Math.min(s*24,s*24.1),Math.max(s*24,s*24.1),.5,5.6,-8,8,C.glass,MAT.glass);m.box(-30,30,6,6.8,-14,14,C.dark);m.box(-29.8,29.8,5.9,6,-13.8,13.8,C.plank,MAT.plank);for(let i=0;i<9;i++)for(const z of[-12.8,12.8])m.box(-28+i*7-.2,-28+i*7+.2,.3,6,z-.2,z+.2,C.white);return m}
function gate(){const m=new Mesh();for(const s of[-1,1]){m.box(s*22-6,s*22+6,0,5.5,-5,5,C.white);m.box(s*22-7,s*22+7,5.5,6.1,-6,6,C.white);m.hip(s*22-6.5,s*22+6.5,-5.5,5.5,6.1,2);for(const x of[-3,0,3])for(const z of[[5,5.1],[-5.1,-5]])m.box(s*22+x-.7,s*22+x+.7,.8,4.2,...z,C.glass,MAT.sash);m.box(s*36-8,s*36+8,.1,.5,2,12,C.water,MAT.water)}m.box(-3,3,0,4.5,-2,2,C.white);m.box(-3.5,3.5,4.5,5,-2.5,2.5,C.white);return m}
function block(){const m=new Mesh();m.box(-.5,.5,0,1,-.5,.5,C.white,MAT.plain);return m}
