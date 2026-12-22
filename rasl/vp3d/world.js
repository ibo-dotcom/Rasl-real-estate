// The site (eight towers on the catalogue's own aerial plan) and the six apartments (walls traced from the catalogue plans).
const FH=3.2,BASE=9,F0=3,F1=35,TOP=BASE+(F1-F0+1)*FH,CROWN=TOP+5;
const fy=f=>BASE+(f-F0)*FH;
const ALONG_X={A:1,B:1,C:1,F:1};
function rng(s){return()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296}}
const CON=[.60,.585,.555],WHT=[.87,.855,.82],PLA=[.76,.735,.69],DRK=[.47,.44,.40],LED=[1,.62,.30,1];

function tower(g,b,k,r,ix){
 const ax=ALONG_X[k],cx=(r[0]+r[2])/2,cz=(r[1]+r[3])/2,w=ax?r[2]-r[0]:r[3]-r[1],d=ax?r[3]-r[1]:r[2]-r[0];
 for(const G of[g,b]){G.o=[cx,0,cz];G.swap=!ax}
 const X=w/2,Z=d/2,R=2.5,sd=d*.27,R_=rng(ix*977+31);
 g.box(-X+.9,BASE,-Z+R,X-.9,TOP,Z-R,PLA,1,'zZ');                        // recessed balcony wall
 g.box(-X+.9,BASE,-sd,X-.9,TOP,sd,WHT,2,'xX');                          // window columns on the ends
 for(const sx of[-1,1])for(const sz of[-1,1])g.box(sx*X,BASE,sz*sd,sx*(X-1.7),CROWN,sz*Z,CON,3);   // concrete piers
 for(const sz of[-1,1])g.box(-X,TOP+2.9,sz*(Z-3.4),X,CROWN,sz*Z,CON,3);
 for(const sx of[-1,1]){g.box(sx*(X-.2),CROWN-1,-sd,sx*(X-1.3),CROWN-.1,sd,WHT);g.box(sx*(X-.2),TOP+.2,-.4,sx*(X-1.1),CROWN-1,.4,WHT);
  g.box(sx*(X-1.2),TOP,-sd,sx*(X-1.3),TOP+2.6,sd,[.42,.40,.37],11)}
 g.box(-X+1.7,TOP-.1,-Z+R,X-1.7,TOP+.35,Z-R,[.82,.81,.78]);g.box(-w*.2,TOP+.3,-1.9,w*.2,TOP+3.4,1.9,[.75,.74,.7]);
 const pw=w*.315,pt=1.75;                                               // the lit portal
 for(const s of[-1,1]){
  const zf=s*Z,zi=s*(Z-R);
  g.box(-X+1.7,TOP-.6,zi*1.02,X-1.7,TOP+2.9,zi*1.02+s*.1,[.36,.33,.30],11,s>0?'Z':'z');
  for(const x of[-1,1]){g.box(x*pw,BASE,s*(Z-1.5),x*(pw+pt),TOP+.6,s*(Z+.25),CON,0);
   g.box(x*(pw-.02),BASE,s*(Z+.02),x*(pw-.16),TOP-1.15,s*(Z+.2),LED);g.box(x*(pw+pt),BASE,s*(Z+.02),x*(pw+pt+.12),TOP+.6,s*(Z+.18),LED);
   const zg=s*(Z+.32),q=(a,c)=>b.quad([a,BASE,zg],[c,BASE,zg],[c,TOP,zg],[a,TOP,zg],[0,0,s],[[-1,0],[1,0],[1,1],[-1,1]],[1,1,1,1],13);q(x*(pw-1.5),x*(pw+1.3));q(x*(pw+pt-1.2),x*(pw+pt+1.4))}
  g.box(-pw-pt,TOP-1.1,s*(Z-1.5),pw+pt,TOP+.6,s*(Z+.25),CON,0);g.box(-pw,TOP-1.12,s*(Z+.02),pw,TOP-1.28,s*(Z+.2),LED);g.box(-pw-pt,TOP+.6,s*(Z+.02),pw+pt,TOP+.72,s*(Z+.18),LED);
  g.box(-.14,BASE,s*(Z-R),.14,TOP-1,s*(Z-.7),WHT,0,'xXzZ');
  for(let f=F0;f<=F1;f++){const y=fy(f);
   g.box(-X+1.7,y-.16,zi,X-1.7,y+.16,s*(Z-.55),WHT,0,s>0?'yYZ':'yYz');
   const a=-pw+R_()*pw*1.2,l=pw*(.55+R_()*.75);g.box(a,y-.42,s*(Z-.5),Math.min(a+l,pw),y+.34,s*(Z-.28),DRK);
   b.quad([-X+1.7,y+.16,s*(Z-.6)],[X-1.7,y+.16,s*(Z-.6)],[X-1.7,y+1.15,s*(Z-.6)],[-X+1.7,y+1.15,s*(Z-.6)],[0,0,s],[[0,0],[1,0],[1,1],[0,1]],[.42,.52,.6,.26],9)}
  // tower letter
  const u=ix/8;b.quad([-2.2,TOP+.9,s*(Z+.06)],[2.2,TOP+.9,s*(Z+.06)],[2.2,TOP+4.9,s*(Z+.06)],[-2.2,TOP+4.9,s*(Z+.06)],[0,0,s],(s>0)!=!ax?[[u,1],[u+.125,1],[u+.125,0],[u,0]]:[[u+.125,1],[u,1],[u,0],[u+.125,0]],[1,1,1,1],15);
 }
 for(const sx of[-1,1])for(let f=F0;f<=F1;f++){const y=fy(f);g.box(sx*(X-.9),y-.14,-sd*.36,sx*(X-.1),y+.14,sd*.36,WHT);g.box(sx*(X-.2),y+.14,-sd*.36,sx*(X-.1),y+1.0,sd*.36,[.78,.8,.82])}
 // two commercial levels
 g.box(-X-1.2,0,-Z-1.2,X+1.2,BASE-.9,Z+1.2,[.55,.52,.47],16,'xXzZ');g.box(-X-2.6,BASE-.9,-Z-2.6,X+2.6,BASE,Z+2.6,WHT);
 for(let i=0;i<=6;i++)for(const s of[-1,1])g.box(-X-1+i*(w+2)/6-.35,0,s*(Z+1.3),-X-1+i*(w+2)/6+.35,BASE-.9,s*(Z+2),CON,0,'xXzZ');
 for(const G of[g,b]){G.o=[0,0,0];G.swap=false}
}

function site(gl,M,tGround){
 const g=new Geo,b=new Geo,q=M.ground,ms=[];
 const ks=Object.keys(M.towers);ks.forEach((k,i)=>tower(g,b,k,M.towers[k],i));
 g.box(-73,0,82.5,67,5.6,90,[.6,.57,.5],16,'xXZ');g.box(-74,5.6,81,68,6.3,92,WHT);                       // front arcade
 g.box(18,0,-113,42,11,-92,[.77,.72,.63],1);g.box(16,0,-93,48,6,-84,[.8,.75,.66],1);                       // school
 for(let i=0;i<9;i++){const t=i/9;g.cyl(-24.3,.2+i*.62,-12.5,.6+i*.62,5.6*(1-t*t*.55),5.6*(1-t*t*.6),i%2?[.80,.64,.36,.10]:[.46,.36,.22],0,22,1.75)}
 ms.push(gl.mesh(g));
 const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');x.font='700 116px Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';ks.forEach((k,i)=>x.fillText(k,64+i*128,68));
 // ground
 const p=new Geo;p.quad([q[0],.02,q[1]],[q[2],.02,q[1]],[q[2],.02,q[3]],[q[0],.02,q[3]],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[1,1,1],4);
 const land=gl.mesh(p,{t:tGround,cast:false});
 const s=new Geo;const S=2600;s.quad([-S,-.12,-S],[S,-.12,-S],[S,-.12,S],[-S,-.12,S],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[1,1,1],10);
 const zr=150;s.quad([-S,.04,zr-14],[S,.04,zr-14],[S,.04,zr+14],[-S,.04,zr+14],[0,1,0],[[-S,-14],[S,-14],[S,14],[-S,14]],[.33,.33,.34],12);
 s.quad([-S,.05,zr-1.3],[S,.05,zr-1.3],[S,.05,zr+1.3],[-S,.05,zr+1.3],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.35,.45,.2],5);
 const r=rng(77);
 for(let i=0;i<950;i++){const a=r()*6.283,d=290+Math.pow(r(),.8)*1100,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(z-zr)<34||(z>120&&d<620))continue;const w=9+r()*16,l=9+r()*16,h=r()<.06?28+r()*40:5+r()*9,t=.62+r()*.2;s.box(x,0,z,x+w,h,z+l,[t,t*.95,t*.86],1,'xXzZY')}
 const near=gl.mesh(s,{cast:false});
 // trees
 const pm=new Geo;for(let i=0;i<5;i++)pm.cyl(Math.sin(i*.25)*.5,i*1.5,0,(i+1)*1.5,.24-.018*i,.22-.018*i,[.36,.29,.21],0,6);
 for(let i=0;i<13;i++){const a=i/13*6.283+.3*(i%2),up=i%3,L=2.9+.5*(i%2);let pr=null;for(let j=0;j<=5;j++){const t=j/5,rr=L*t,y=7.6+(up*.55+.5)*Math.sin(t*2.1)*1.1-t*t*(2.4-up*.75),wd=.62*Math.sin(Math.min(t*3+.35,3.1))*(1-t*.35)+.03,cx=.42+Math.cos(a)*rr,cz=Math.sin(a)*rr,nx=-Math.sin(a)*wd,nz=Math.cos(a)*wd,n=V.norm([Math.cos(a)*.3,1,Math.sin(a)*.3]),C=[.30,.42,.17];
   const q=[pm.vert([cx+nx,y-wd*.35,cz+nz],n,[-1,t],C,17),pm.vert([cx,y,cz],n,[0,t],C,17),pm.vert([cx-nx,y-wd*.35,cz-nz],n,[1,t],C,17)];if(pr)pm.i.push(pr[0],pr[1],q[1],pr[0],q[1],q[0],pr[1],pr[2],q[2],pr[1],q[2],q[1]);pr=q}}
 const rt=new Geo;rt.cyl(0,0,0,2.4,.2,.14,[.33,.26,.19],0,5);rt.blob(0,3.9,0,1.9,1.9,[.24,.36,.13],5,1);rt.blob(1,3.1,.5,1.25,1.1,[.27,.40,.15],5,4);rt.blob(-.9,3.2,-.6,1.2,1.2,[.21,.33,.12],5,7);
 const ip=[],ir=[];M.trees.forEach(([x,z],i)=>{(i%3?ir:ip).push(x,0,z,(i%3?.75:.95)+r()*.55,r()*6.28)});
 for(let i=0;i<46;i++){for(const s of[-1,1])ip.push(-330+i*15+r()*3,0,zr+s*(s<0?18.5:18),1.05+r()*.35,r()*6.28)}
 for(let i=0;i<1500;i++){const a=r()*6.283,d=125+Math.pow(r(),1.4)*330,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(z-zr)<26||(Math.abs(x)<92&&Math.abs(z)<134))continue;(r()<.35?ip:ir).push(x,0,z,.8+r()*.7,r()*6.28)}
 const palms=gl.mesh(pm,{inst:ip}),trees=gl.mesh(rt,{inst:ir});
 const glass=gl.mesh(b,{blend:true,t2:gl.tex(c)});
 return{all:[ms[0],palms,trees,land,near,glass],out:[palms,trees,land,near],tris:g.i.length/3}
}

// Apartment
const FAB=[.36,.37,.36],GRN=[.24,.30,.24],WOO=[.56,.44,.31],CAB=[.26,.265,.27],STO=[.86,.85,.83],CER=[.95,.95,.94];
function flat(gl,A,tex){
 const g=new Geo,ce=new Geo,b=new Geo,H=2.8,W=[.88,.87,.845];
 for(const[x0,z0,x1,z1,low]of A.walls){if(low){g.box(x0,0,z0,x1,.12,z1,[.8,.79,.76]);b.box(x0,.12,z0,x1,1.08,z1,[.5,.6,.66,.22],9,'xXzZ');g.box(x0,1.08,z0,x1,1.12,z1,[.16,.16,.17])}
  else{g.box(x0,0,z0,x1,H,z1,W,19,'xXzZ');g.box(x0,H-.01,z0,x1,H,z1,[.17,.19,.24],0,'Y')}}
 for(const[x0,z0,x1,z1]of A.win){const hz=Math.abs(x1-x0)>Math.abs(z1-z0),t=.05,K=[.13,.13,.14];const B=(a,y0,c,y1,k=K,m=0,G=g)=>hz?G.box(a,y0,z0-t,c,y1,z0+t,k,m):G.box(x0-t,y0,a,x0+t,y1,c,k,m);
  const s=hz?x0:z0,e=hz?x1:z1;B(s,H-.32,e,H,W,19);B(s,H-.4,e,H-.32);B(s,0,e,.05);for(let i=0;i<=2;i++){const p=s+(e-s)*i/2;B(p-.03,0,p+.03,H-.32)}
  b[0];const gz=[.55,.65,.7,.07];hz?b.quad([x0,0,z0],[x1,0,z0],[x1,H-.4,z0],[x0,H-.4,z0],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],gz,9):b.quad([x0,0,z0],[x0,0,z1],[x0,H-.4,z1],[x0,H-.4,z0],[1,0,0],[[0,0],[1,0],[1,1],[0,1]],gz,9);
  // curtains
  for(const u of[0,1])for(let i=0;i<5;i++){const a=u?e-.09*(i+1):s+.09*i,o=.13+(i%2)*.05,sg=hz?(z0<0?1:-1):(x0<0?1:-1);hz?g.box(a,.03,z0+sg*o,a+.09,H-.34,z0+sg*(o+.05),[.42,.40,.38],7):g.box(x0+sg*o,.03,a,x0+sg*(o+.05),H-.34,a+.09,[.42,.40,.38],7)}}
 for(const[t,q,dir]of A.items){
  if(q.length==2){const[x,z]=q;if(t=='btab'){g.cyl(x,0,z,.42,.05,.05,[.2,.2,.2],0,8);g.cyl(x,.42,z,.46,.32,.32,STO,18,20)}
   else{const s=.27,D={N:[0,-1],S:[0,1],E:[-1,0],W:[1,0]}[dir]||[0,-1];g.box(x-s,.3,z-s,x+s,.42,z+s,[.55,.50,.43],7);const[a,c]=D;a?g.box(x+a*s,.3,z-s,x+a*(s-.08),.85,z+s,[.35,.27,.2],8):g.box(x-s,.3,z+c*s,x+s,.85,z+c*(s-.08),[.35,.27,.2],8);for(const i of[-1,1])for(const j of[-1,1])g.box(x+i*s,0,z+j*s,x+i*(s-.04),.3,z+j*(s-.04),[.2,.17,.14])}continue}
  const[x0,z0,x1,z1]=q,ns=dir=='N'||dir=='S'||!dir,w=ns?x1-x0:z1-z0,d=ns?z1-z0:x1-x0;
  const P=dir=='S'?(a,c)=>[x1-a,z1-c]:dir=='W'?(a,c)=>[x0+c,z0+a]:dir=='E'?(a,c)=>[x1-c,z1-a]:(a,c)=>[x0+a,z0+c];
  const L=(a0,y0,c0,a1,y1,c1,k,m=0,f)=>{const u=P(a0,c0),v=P(a1,c1);g.box(Math.min(u[0],v[0]),y0,Math.min(u[1],v[1]),Math.max(u[0],v[0]),y1,Math.max(u[1],v[1]),k,m,f)};
  const C=(a,c)=>P(a,c);
  switch(t){
  case'sofa':L(.02,.12,.05,w-.02,.40,d-.03,FAB,7);L(0,.12,0,w,.78,.2,FAB,7);L(0,.12,0,.14,.58,d-.02,FAB,7);L(w-.14,.12,0,w,.58,d-.02,FAB,7);{const n=Math.max(1,Math.round((w-.28)/.62)),s=(w-.28)/n;for(let i=0;i<n;i++){L(.15+i*s,.40,.2,.13+(i+1)*s,.50,d-.05,[.42,.43,.42],7);if(i%2==0)L(.2+i*s,.5,.21,.2+i*s+Math.min(.4,s-.1),.82,.33,i?[.52,.24,.17]:[.26,.33,.26],7)}}for(const a of[.08,w-.12])for(const c of[.08,d-.12])L(a,0,c,a+.04,.12,c+.04,[.1,.1,.1]);break;
  case'bed':L(0,0,0,w,.26,d,[.33,.22,.15],8);L(.03,.26,.08,w-.03,.48,d-.03,CER,7);L(-.03,0,-.0,w+.03,1.12,.08,[.52,.47,.40],7);L(-.01,.24,d*.36,w+.01,.55,d+.01,[.30,.31,.33],7);L(0,.5,d*.33,w,.575,d*.44,[.62,.62,.62],7);{const n=w>1.3?2:1,s=w/n;for(let i=0;i<n;i++){L(i*s+.08,.48,.12,(i+1)*s-.08,.64,.5,CER,7);L(i*s+.17,.52,.4,(i+1)*s-.17,.72,.54,[.45,.48,.40],7)}}break;
  case'night':L(.02,.08,.02,w-.02,.45,d-.02,CAB,0);L(0,.45,0,w,.48,d,WOO,8);{const c=C(w/2,d/2);g.cyl(c[0],.48,c[1],.66,.03,.03,[.7,.55,.3],0,8);g.cyl(c[0],.66,c[1],.86,.12,.09,[1,.86,.62,.22],0,12)}break;
  case'coffee':{const c=[(x0+x1)/2,(z0+z1)/2],r=Math.min(x1-x0,z1-z0)/2;g.cyl(c[0],0,c[1],.34,r*.5,r*.5,[.18,.17,.16],0,16);g.cyl(c[0],.34,c[1],.39,r*1.15,r*1.15,STO,18,28);g.cyl(c[0]+.08,.39,c[1],.55,.05,.07,[.3,.35,.3],0,10);g.blob(c[0]+.08,.66,c[1],.13,.13,[.35,.45,.2],5,2)}break;
  case'rug':g.box(x0,.004,z0,x1,.016,z1,[.56,.54,.50],7);g.box(x0+.12,.016,z0+.12,x1-.12,.02,z1-.12,[.47,.46,.44],7,'Y');break;
  case'tv':{const n=dir=='N'||dir=='S';const m0=w*.14;L(m0,1.0,.0,w-m0,1.78,.05,[.02,.02,.025],0);L(0,.3,-.02,w,.52,.34,WOO,8);L(0,.52,-.02,w,.54,.36,[.12,.12,.12])}break;
  case'desk':L(0,.72,0,w,.76,d,WOO,8);L(0,0,.02,.04,.72,d-.02,CAB);L(w-.04,0,.02,w,.72,d-.02,CAB);L(w*.55,.45,.02,w-.04,.72,d-.05,CAB);{const c=C(w*.42,d+.28);g.cyl(c[0],0,c[1],.42,.03,.03,[.15,.15,.15],0,8);g.cyl(c[0],.42,c[1],.5,.22,.22,[.55,.45,.36],7,16);L(w*.42-.2,.5,d+.44,w*.42+.2,.86,d+.5,[.55,.45,.36],7);const k=C(w*.4,.02);g.cyl(k[0],0,k[1],0,0,0,CAB)}L(w*.2,1.05,-.01,w*.7,1.75,.015,[.62,.68,.72],0);break;
  case'ward':L(0,0,0,w,2.35,d,[.20,.205,.215],0);{const n=Math.max(1,Math.round(w/.55));for(let i=0;i<n;i++){L(i*w/n+.01,.06,d,(i+1)*w/n-.01,2.3,d+.018,i%3==1?WOO:[.29,.295,.30],i%3==1?8:0);L((i+1)*w/n-.06,1,d+.018,(i+1)*w/n-.045,1.3,d+.04,[.72,.6,.36])}}break;
  case'counter':{const h=x1-x0<z1-z0;g.box(x0,.08,z0,x1,.86,z1,CAB);g.box(x0-.01,.86,z0-.01,x1+.01,.9,z1+.01,[.80,.79,.77],18);
   const xm=(x0+x1)/2,zm=(z0+z1)/2,D=.34;const wl=(p,ax)=>A.walls.some(r=>ax?(r[0]<=p&&r[2]>=p&&r[1]<zm&&r[3]>zm):(r[1]<=p&&r[3]>=p&&r[0]<xm&&r[2]>xm));let U;
   if(h)U=wl(x0-.06,1)?[x0,z0,x0+D,z1]:[x1-D,z0,x1,z1];else U=wl(z0-.06,0)?[x0,z0,x1,z0+D]:[x0,z1-D,x1,z1];
   g.box(U[0],1.5,U[1],U[2],2.3,U[3],[.54,.43,.31],8);g.box(U[0]+.02,1.485,U[1]+.02,U[2]-.02,1.5,U[3]-.02,[1,.85,.6,.25]);
   if(h){const s=U[0]==x0;g.box(s?x0:x1-.012,.9,z0,s?x0+.012:x1,1.5,z1,[.10,.10,.11],18)}else{const s=U[1]==z0;g.box(x0,.9,s?z0:z1-.012,x1,1.5,s?z0+.012:z1,[.10,.10,.11],18)}}break;
  case'hob':g.box(x0+.03,.9,z0+.03,x1-.03,.912,z1-.03,[.03,.03,.03]);for(const i of[.3,.7])for(const j of[.3,.7])g.cyl(x0+(x1-x0)*i,.912,z0+(z1-z0)*j,.925,.055,.055,[.2,.2,.2],0,12);break;
  case'sink':g.box(x0+.03,.9,z0+.03,x1-.03,.906,z1-.03,[.55,.57,.58]);g.cyl((x0+x1)/2,.9,(z0+z1)/2,1.18,.014,.014,[.75,.75,.76],0,8);break;
  case'fridge':case'washer':L(0,0,0,w,t=='washer'?.86:1.9,d,t=='washer'?CER:[.52,.53,.54]);if(t=='washer'){const c=C(w/2,d/2);g.cyl(c[0],.86,c[1],.87,.16,.16,[.2,.22,.25],0,18)}else L(w*.1,.9,d,w*.14,1.5,d+.03,[.2,.2,.2]);break;
  case'shaft':g.box(x0,0,z0,x1,H,z1,W,19);break;
  case'door':g.box(x0,0,z0,x1,2.2,z1,[.50,.39,.28],8);g.box(x0,2.2,z0,x1,H,z1,W,19);break;
  case'ac':L(0,2.3,0,w,2.56,.2,CER);break;
  case'dining':{const cx=(x0+x1)/2,cz=(z0+z1)/2;g.box(x0,.72,z0,x1,.76,z1,WOO,8);g.box(cx-.09,0,cz-.09,cx+.09,.72,cz+.09,[.14,.14,.14]);g.box(cx-.28,0,cz-.28,cx+.28,.03,cz+.28,[.14,.14,.14]);
   const ch=(x,z,a,c)=>{g.box(x-.21,.40,z-.21,x+.21,.48,z+.21,[.50,.50,.49],7);a?g.box(x+a*.21,.4,z-.21,x+a*.16,.86,z+.21,[.50,.50,.49],7):g.box(x-.21,.4,z+c*.21,x+.21,.86,z+c*.16,[.50,.50,.49],7);for(const i of[-1,1])for(const j of[-1,1])g.box(x+i*.2,0,z+j*.2,x+i*.17,.4,z+j*.17,[.12,.12,.12])};
   if(dir=='X1'){ch(x0-.12,cz,-1,0);ch(x1+.12,cz,1,0);ch(cx,z0-.12,0,-1);ch(cx,z1+.12,0,1)}else{const n=+dir[2],we=dir[0]=='W';for(let i=0;i<n;i++){const t=(i+.5)/n;we?(ch(x0-.12,z0+(z1-z0)*t,-1,0),ch(x1+.12,z0+(z1-z0)*t,1,0)):(ch(x0+(x1-x0)*t,z0-.12,0,-1),ch(x0+(x1-x0)*t,z1+.12,0,1))}}
   g.cyl(cx,.76,cz,.94,.05,.07,[.75,.75,.73],0,12);g.blob(cx,1.05,cz,.15,.15,[.40,.50,.24],5,3);
   ce.cyl(cx,1.95,cz,H,.008,.008,[.1,.1,.1],0,6);ce.blob(cx,1.9,cz,.13,.13,[1,.9,.7,.35],0,0)}break;
  case'basin':L(0,.55,0,w,.82,d,WOO,8);L(-.01,.82,0,w+.01,.88,d,CER,18);L(.04,1.15,-.0,w-.04,1.85,.02,[.66,.72,.76],0);break;
  case'wc':L(w*.15,0,.0,w*.85,.42,d,CER);L(.02,.42,0,w-.02,.82,.16,CER);break;
  case'shower':g.box(x0,.0,z0,x1,.05,z1,CER);b.box(x0+.02,.05,z0+.02,x1-.02,2.05,z1-.02,[.62,.72,.76,.14],9,'xXzZ');break;
  }}
 const e=A.ext,uv=[[0,0],[1,0],[1,1],[0,1]];const fl=new Geo;fl.quad([e[0],0,e[1]],[e[2],0,e[1]],[e[2],0,e[3]],[e[0],0,e[3]],[0,1,0],uv,[1,1,1],6);
 ce.box(e[0],H,e[1],e[2],H+.25,e[3],[.95,.945,.93]);for(const[,x,z]of A.rooms)for(const o of[-.55,.55])ce.cyl(x+o,H-.012,z,H,.06,.06,[1,.93,.8,.5],0,12);
 const st=new Geo;st.cyl(0,-.5,0,-.02,14,14,[.80,.79,.75],0,40);
 return{body:[gl.mesh(g),gl.mesh(fl,{t:tex[0],t2:tex[1],cast:false})],ceil:gl.mesh(ce),stage:gl.mesh(st,{cast:false}),glass:gl.mesh(b,{blend:true})}
}
