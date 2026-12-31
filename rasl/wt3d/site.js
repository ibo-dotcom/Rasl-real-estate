// White Towers: the three towers, the raised garden and the streets round it. Read off the brochure renders and plans.
'use strict';
const P0=10.8,FLH=3.2,DK=3.7,TOP=n=>P0+n*FLH,NF=33,HX=13.4,HZ=22.7;
// flat number -> plan, place in the tower (tower frame: +z = Qasimlu side), turn
const NO={1:['S221',-6.75,15.05,0],2:['S221M',6.75,15.05,0],3:['S153',7.65,0,Math.PI/2],4:['S221',6.75,-15.05,Math.PI],5:['S221M',-6.75,-15.05,Math.PI],6:['S153',-7.65,0,-Math.PI/2]};
const WT={w:0xEFEDE8,st:0xE2D8CA,be:0xD6C4AE,gl:0x2A333B,rl:0xA9CDD8,dk:0x23262B,hang:0x55752F};
function tower(m,N){
  const H=TOP(N),Z=[-1,1],F=(x0,y0,z0,x1,y1,z1,c,mt,s)=>m.box(Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),c,mt,s);
  // shops, canopy with hanging green, glazed level below the first flats
  m.box(-HX+.4,DK,-HZ+.4,HX-.4,7.4,HZ-.4,WT.dk,M.SHOP,'yY');
  for(const s of Z){for(let i=-3;i<=3;i++)F(s*(HX-.5),DK,i*7.2-.5,s*(HX+.1),7.4,i*7.2+.5,WT.st,M.STONE,'yY');for(let i=-2;i<=2;i++)F(i*6-.5,DK,s*(HZ-.5),i*6+.5,7.4,s*(HZ+.1),WT.st,M.STONE,'yY')}
  m.box(-HX-1.7,7.4,-HZ-1.7,HX+1.7,8.25,HZ+1.7,WT.w,M.STONE);m.box(-HX-1.5,7.36,-HZ-1.5,HX+1.5,7.4,HZ+1.5,0xFFE1B4,M.GLOW);
  m.box(-HX+.9,8.25,-HZ+.9,HX-.9,P0-.35,HZ-.9,WT.gl,M.GLASS,'yY');m.box(-HX,P0-.4,-HZ,HX,P0,HZ,WT.w,0);
  // inner body: what you see at the back of the balconies
  m.box(-11.4,P0,-HZ+2.1,11.4,H,HZ-2.1,WT.gl,M.CURT,'yY');
  for(const s of Z){
    // narrow ends
    F(-.18,P0,s*(HZ-2.1),.18,H,s*HZ,WT.w,0,'yY');
    for(const e of Z){F(e*5.5,DK,s*(HZ-2.2),e*6.4,H,s*(HZ+.75),WT.w,0,'y');F(e*6.4,P0,s*(HZ-2.2),e*7.6,H,s*HZ,WT.st,M.STONE,'y');
      F(e*7.6,P0,s*(HZ-2.2),e*10.2,H,s*(HZ-.12),WT.gl,M.CURT,'yY');F(e*10.2,P0,s*(HZ-2.2),e*11.4,H,s*HZ,WT.st,M.STONE,'y');
      F(e*11.2,P0,s*(HZ-5),e*(HX-.05),H,s*(HZ-.38),WT.be,M.STONE,'y');
      // kitchen bay on the long side
      F(e*11.3,P0,s*7.4,e*(HX-.1),H,s*8.5,WT.w,0,'y');F(e*11.3,P0,s*10.1,e*(HX-.1),H,s*11.1,WT.w,0,'y');F(e*11.3,P0,s*8.5,e*(HX-.25),H,s*10.1,WT.gl,M.CURT,'yY')}}
  // the 153 m² flat between them: 03 on +x, 06 is the same turned round
  for(const e of Z){const q=(a,b,x0,x1,c,mt,sk)=>F(e*x0,P0,e*a,e*x1,H,e*b,c,mt,sk);
    q(-7.4,-6.77,11.3,HX-.1,WT.w,0,'y');q(-6.77,-5.24,11.3,HX-.25,WT.gl,M.CURT,'yY');q(-5.24,-3.62,11.3,HX-.1,WT.w,0,'y');q(7.15,7.4,11.3,HX-.1,WT.w,0,'y');q(-3.55,.25,11.3,12.35,WT.gl,M.CURT,'yY');q(-3.62,-3.3,11.3,12.45,WT.dk,0,'y')}
  for(let i=0;i<=N;i++){const y=P0+i*FLH;
    for(const s of Z){F(-5.5,y-.3,s*(HZ-2.1),5.5,y,s*(HZ+.02),WT.w,0);if(i<N){F(-5.5,y,s*(HZ-.07),5.5,y+1.05,s*(HZ+.02),WT.rl,M.RAIL,'yY');F(-5.5,y+1.05,s*(HZ-.1),5.5,y+1.1,s*(HZ+.05),0xDCE3E6,0,'xXy')}
      for(const e of Z){F(e*11.4,y-.3,s*11.1,e*(HX-.05),y,s*17.7,WT.w,0);if(i<N){F(e*(HX-.14),y,s*11.1,e*(HX-.05),y+1.05,s*17.7,WT.rl,M.RAIL,'yY');F(e*(HX-.17),y+1.05,s*11.1,e*(HX-.02),y+1.1,s*17.7,0xDCE3E6,0,'zZy')}}}
    for(const e of Z){F(e*11.4,y-.3,-e*3.55,e*(HX-.05),y,e*7.15,WT.w,0);if(i<N){F(e*(HX-.14),y,-e*3.55,e*(HX-.05),y+1.05,e*7.15,WT.rl,M.RAIL,'yY');F(e*(HX-.17),y+1.05,-e*3.55,e*(HX-.02),y+1.1,e*7.15,0xDCE3E6,0,'zZy')}}}
  // blue glazed crown level
  m.box(-HX+.2,H,-HZ+.2,HX-.2,H+3.3,HZ-.2,0x2A333B,M.CURT,'yY');for(const s of Z){for(let i=-10;i<=10;i++)F(i*1.28-.04,H,s*(HZ-.25),i*1.28+.04,H+3.3,s*(HZ-.12),0xE9EEF0,0,'yY');for(let i=-17;i<=17;i++)F(s*(HX-.25),H,i*1.28-.04,s*(HX-.12),H+3.3,i*1.28+.04,0xE9EEF0,0,'yY')}
  m.box(-HX,H+3.3,-HZ,HX,H+3.65,HZ,WT.w,0);m.box(-HX+.2,H+3.65,-HZ+.2,HX-.2,H+3.7,HZ-.2,0xA9ABA8,M.PAVE,'y');
  for(const s of Z){F(-HX,H+3.65,s*(HZ-.12),HX,H+4.7,s*(HZ-.04),WT.rl,M.RAIL,'y');F(s*(HX-.12),H+3.65,-HZ,s*(HX-.04),H+4.7,HZ,WT.rl,M.RAIL,'y')}
  // the two long wave walls: high at the ends, low in the middle
  const wv=z=>{const t=Math.max(0,Math.min(1,(Math.abs(z)-8)/9));return H+6.6+5.6*t*t*(3-2*t)},n=44;
  for(const e of Z)for(let i=0;i<n;i++){const z0=-HZ-.75+(2*HZ+1.5)*i/n,z1=-HZ-.75+(2*HZ+1.5)*(i+1)/n,a=wv(z0),b=wv(z1),x0=Math.min(e*5.5,e*6.4),x1=Math.max(e*5.5,e*6.4),y=H+3.6;
    m.quad([[x1,y,z1],[x1,y,z0],[x1,a,z0],[x1,b,z1]],[1,0,0],WT.w,0);m.quad([[x0,y,z0],[x0,y,z1],[x0,b,z1],[x0,a,z0]],[-1,0,0],WT.w,0);m.quad([[x0,b,z1],[x1,b,z1],[x1,a,z0],[x0,a,z0]],V3.norm([0,1,-(b-a)]),WT.w,0);
    if(i===0)m.quad([[x1,y,z0],[x0,y,z0],[x0,a,z0],[x1,a,z0]],[0,0,-1],WT.w,0);if(i===n-1)m.quad([[x0,y,z1],[x1,y,z1],[x1,b,z1],[x0,b,z1]],[0,0,1],WT.w,0)}
  m.box(-5.5,H+3.7,-7.5,5.5,H+6.9,7.5,0xE8E7E3,0);
  for(const s of Z){F(-5.5,H-.4,s*(HZ-1.6),5.5,H+4.6,s*(HZ+.3),WT.dk,0)}
  // night light lines along the fins
  for(const s of Z)for(const e of Z)F(e*5.45,P0,s*(HZ+.55),e*5.75,H-.5,s*(HZ+.86),0x62DDE0,M.GLOW,'yY');
}
// seven-segment lettering, upright (flat=0) or lying on the roof (flat=1)
function txt(m,str,h,flat,c,mt,y,d){const w=h*.56,t=h*.17,gap=h*.24,S={T:'at',0:'abcdef',1:'bc',2:'abged',3:'abgcd'};let x=-(str.length*w+(str.length-1)*gap)/2;
  const b=(x0,v0,x1,v1)=>flat?m.box(x0,y,h/2-v1,x1,y+.08,h/2-v0,c,mt):m.box(x0,y+v0,d,x1,y+v1,d+.1,c,mt);
  for(const q of str){for(const k of S[q]){k==='a'?b(x,h-t,x+w,h):k==='b'?b(x+w-t,h/2,x+w,h):k==='c'?b(x+w-t,0,x+w,h/2):k==='d'?b(x,0,x+w,t):k==='e'?b(x,0,x+t,h/2):k==='f'?b(x,h/2,x+t,h):k==='g'?b(x,h/2-t/2,x+w,h/2+t/2):b(x+w/2-t/2,0,x+w/2+t/2,h)}x+=w+gap}}
function ribbon(m,p,w,y,c,mt,closed){const n=p.length,L=[];for(let i=0;i<n;i++){const a=p[closed?(i+n-1)%n:Math.max(0,i-1)],b=p[closed?(i+1)%n:Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2;L.push([m.v(p[i][0]+nx,y,p[i][1]+nz,0,1,0,c,mt),m.v(p[i][0]-nx,y,p[i][1]-nz,0,1,0,c,mt)])}
  for(let i=0;i<(closed?n:n-1);i++){const a=L[i],b=L[(i+1)%n];m.tri(a[0],a[1],b[1]);m.tri(a[0],b[1],b[0])}}
// closed smooth curve through points
function smooth(P,k=8){const o=[],n=P.length;for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)))}}return o}
function parasol(m,x,z,y,c,r=1.6){m.cyl(x,y+2.2,z,r,.08,.6,c,M.FABRIC,8,false);m.cyl(x,y,z,.05,.05,2.7,0x3B3937,M.METAL,5,false);m.cyl(x,y+.68,z,.5,.5,.05,0xE8E2D8,0,10);for(const a of[0,1.57,3.14,4.71])m.cb(x+Math.cos(a)*.95,y,z+Math.sin(a)*.95,.55,.72,.55,0xE9DFD0,M.FABRIC)}

function buildSite(){
  const g=(m,o={})=>{const q={m:m?[E.mesh(m)]:[],on:true,...o};Smap.groups.push(q);return q};
  E.ext=[1e6,1e6,1e6+1,1e6+1];let q=11;const rn=()=>(q=(q*16807)%2147483647)/2147483647;
  const Y=DK,land=new MB();land.quad([[-9000,-7,9000],[9000,-7,9000],[9000,-7,-9000],[-9000,-7,-9000]],[0,1,0],0x808060,M.LAND);
  land.quad([[-1080,0,1000],[1080,0,1000],[1080,0,-1500],[-1080,0,-1500]],[0,1,0],0x57575A,M.ASPH);
  // the dry ridge behind the city
  const RN=150,ring=[2300,2900,3600,4600];const hh=(a,k)=>{const n=Math.max(0,.5-.5*Math.cos(a)),e=.55+Math.abs(Math.sin(a*6.1+k*1.7))*.28+Math.abs(Math.sin(a*17.1+k*3.1))*.17;return(20+Math.pow(n,1.4)*620*e)*[0,.42,.86,1][k]};
  const G=[];for(let k=0;k<4;k++){const r=[];for(let i=0;i<=RN;i++){const a=i/RN*6.28319,y=hh(a,k),X0=Math.sin(a),Z0=Math.cos(a),sl=(hh(a+.05,k)-hh(a-.05,k))/320;r.push(land.v(X0*ring[k],y-4,Z0*ring[k],-X0*.5-Z0*sl,.8,-Z0*.5+X0*sl,k?[0,0xA38C72,0xAE987E,0xA08B74][k]:0x9A8B70,0))}G.push(r)}for(let k=0;k<3;k++)for(let i=0;i<RN;i++){land.tri(G[k][i],G[k][i+1],G[k+1][i+1]);land.tri(G[k][i],G[k+1][i+1],G[k+1][i])}g(land);
  // city blocks: rows of two and three storey houses
  const TC=[0xBFB19C,0xAE9D86,0xCDC2B1,0x9F8D76,0xB8A68D,0xA99A86],B=[];
  const K=[[],[],[],[],[],[]],put=(k,x,z,sc,y=0)=>K[k].push(x,y,z,rn()*6.28,sc,.85+rn()*.3,rn(),0);
  for(let v=0;v<4;v++){const m=new MB();m.box(-51,0,-21,51,.16,21,0xA39C92,M.PAVE,'y');for(let i=0;i<7;i++)for(const s of[-1,1]){if(rn()<.05)continue;const x=-49+i*14.1,h=6.4+Math.floor(rn()*2.4)*3.1,w=13.4,d=14+rn()*3,z0=s>0?19.5-d:-19.5,c=TC[Math.floor(rn()*6)];m.box(x,.1,z0,x+w,h,z0+d,c,M.TOWER,'y');const e=x+1+rn()*7;m.box(e,h,z0+3,e+4,h+2.6,z0+8,0xBDB3A5,0,'y');m.box(x-.1,h,s>0?z0+d-.3:z0,x+w+.1,h+.9,s>0?z0+d:z0+.3,0xCFC6B7,0,'y');if(rn()<.5)m.cyl(x+10.6,h,z0+5,.8,.8,1.5,0xD8DADB,0,7)}B.push([m,[]])}
  const block=(x,z)=>{B[Math.floor(rn()*4)][1].push(x,0,z,rn()<.5?0:Math.PI,1,.9+rn()*.25,rn(),0);if(Math.hypot(x,z)<420)for(let i=0;i<9;i++)put(rn()<.7?1:0,x-48+rn()*96,z+(rn()<.5?-1:1)*(20.2+rn()),.75+rn()*.5)};
  for(let i=-9;i<9;i++){const x=(i+.5)*112;for(let k=0;k<13;k++)block(x,106+k*51);for(let k=0;k<22;k++)if(rn()>.02*k)block(x,-95-k*51)}
  for(const s of[-1,1])for(let i=0;i<9;i++){block(s*(121+i*112),19);block(s*(121+i*112),-37)}
  for(const[m,d]of B)Smap.groups.push({m:[E.mesh(m,new Float32Array(d))],on:true});
  const far=new MB();for(const[cx,cz,n]of[[-560,-1420,12],[-300,-1500,5],[330,-1540,6],[620,-1460,8],[-820,-900,6],[860,-820,4]])for(let i=0;i<n;i++){const x=cx+(i%4)*48+rn()*12,z=cz-Math.floor(i/4)*52,h=42+rn()*44;far.box(x,0,z,x+22,h,z+20,TC[i%3],M.TOWER,'y')}g(far);
  const s=new MB();
  // Qasimlu dual carriageway, side and back streets
  const road=(x0,z0,x1,z1)=>s.quad([[x0,.05,z1],[x1,.05,z1],[x1,.05,z0],[x0,.05,z0]],[0,1,0],0x47484B,M.ASPH),walk=(x0,z0,x1,z1)=>s.box(x0,0,z0,x1,.18,z1,0xB9B0A3,M.PAVE,'y');
  road(-1080,53,1080,62.5);road(-1080,67.5,1080,77);s.box(-1080,0,62.5,1080,.3,67.5,0x6B8440,M.GRASS,'y');walk(-1080,77,1080,82);walk(-55,44,55,53);for(const e of[-1,1]){walk(e>0?66:-1080,44,e>0?1080:-66,53);road(e*61-5,-70,e*61+5,53)}road(-1080,-70,1080,-62);
  for(let x=-600;x<600;x+=9)for(const z of[57.7,72.3])s.quad([[x,.09,z+.09],[x+4,.09,z+.09],[x+4,.09,z-.09],[x,.09,z-.09]],[0,1,0],0xE6E2D8,M.PLAIN);
  for(const e of[-1,1])for(let i=0;i<9;i++)s.quad([[e*61-4.6+i*1.1,.1,51.8],[e*61-4+i*1.1,.1,51.8],[e*61-4+i*1.1,.1,48.6],[e*61-4.6+i*1.1,.1,48.6]],[0,1,0],0xEDEAE2,M.PLAIN);
  // raised base with shops to the streets, garden on top
  s.box(-55,0,-56,55,Y-.02,44,WT.st,M.STONE,'yY');s.quad([[-55,Y,44],[55,Y,44],[55,Y,-56],[-55,Y,-56]],[0,1,0],0xC2BAAE,M.PAVE);
  for(const e of[-1,1]){const x0=Math.min(e*24,e*52),x1=Math.max(e*24,e*52);s.box(x0,.18,44,x1,3.3,44.12,WT.dk,M.SHOP,'yY');s.box(x0,3.25,43.8,x1,3.42,45.6,WT.dk,0);s.box(Math.min(e*55,e*55.12),.1,8,Math.max(e*55,e*55.12),3.3,41,WT.dk,M.SHOP,'yY');s.box(Math.min(e*54.8,e*56.6),3.25,8,Math.max(e*54.8,e*56.6),3.42,41,WT.dk,0);
    // car park entrance on the side street
    s.box(Math.min(e*54,e*56.4),0,-19,Math.max(e*54,e*56.4),4.9,-4,WT.st,M.STONE,'y');s.box(Math.min(e*56.4,e*56.46),.1,-17.4,Math.max(e*56.4,e*56.46),3.4,-5.6,0x17181A,0);s.box(Math.min(e*56.42,e*56.56),3.45,-17.4,Math.max(e*56.42,e*56.56),3.55,-5.6,0xFFE1B4,M.GLOW);
    s.quad([[e*56.4,.06,-6],[e*56.4,.06,-17],[e*61,.06,-17],[e*61,.06,-6]],[0,1,0],0x47484B,M.ASPH);
    // garden wall, planters
    s.box(Math.min(e*5,e*23),Y,43.2,Math.max(e*5,e*23),Y+1,44,WT.w,M.STONE,'y')}
  for(const[a,b,c,d]of[[-55,-56,55,-55.7],[-55,-56,-54.7,-10],[54.7,-56,55,-10]])s.box(a,Y,b,c,Y+1.05,d,WT.rl,M.RAIL,'y');
  const hang=(x,z,y)=>{put(5,x,z,.75+rn()*.35,y)};for(let x=6;x<23;x+=1.7)for(const e of[-1,1])hang(e*x,43.6,Y+.5);
  // hanging green on the canopies of the towers
  const T=[['T01',37.5,16.2,0],['T02',-37.5,16.2,0],['T03',0,-36.5,Math.PI/2]];
  for(const[,tx,tz,ta]of T){const c=Math.cos(ta),k=Math.sin(ta);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])for(let i=0;i<13;i++){if(rn()<.35)continue;const t=(i/12*2-1),x=a?a*(HX+1.3):t*HX,z=b?b*(HZ+1.3):t*HZ;hang(tx+x*c+z*k,tz-x*k+z*c,7.75)}}
  // gate: portal at the street, white frames and glass running back into the garden
  s.box(-4.6,0,43,-3.4,8.4,47,WT.w);s.box(3.4,0,43,4.6,8.4,47,WT.w);s.box(-4.6,7,43,4.6,8.4,47,WT.w);s.box(-3.4,.1,44.2,3.4,7,44.3,WT.gl,M.GLASS);s.box(-3.4,6.92,43.2,3.4,7,46.8,0xFFE1B4,M.GLOW);
  for(let i=0;i<7;i++)s.box(-3.4,0,44.4+i*.42,3.4,.18+(6-i)*.0,44.8+i*.42,0xD7CFC3,M.STONE,'y');
  for(let i=0;i<5;i++){const z=40-i*4;s.box(-4.4,Y,z,4.4,Y+4.4,z+1,WT.w,0,'y');if(i<4)s.box(-3.9,Y,z-3,3.9,Y+3.9,z,WT.gl,M.GLASS,'yzZ')}
  // running track and pools
  const tr=smooth([[-20,-11],[-12,-15.4],[-3,-15],[5,-18],[12,-17.4],[20,-13.5],[20.5,-7],[13,-4.6],[3,-4.6],[-4,-1.2],[-11,-2],[-20,-5]]);ribbon(s,tr,1.9,Y+.05,0xA83A34,M.FABRIC,1);ribbon(s,tr,2.15,Y+.035,0xF0ECE4,0,1);
  const lawn=(P)=>s.prism(P,Y,Y+.16,0x5C7638,M.GRASS),pool=P=>{s.prism(smooth(P,5),Y,Y+.42,0xEFEBE3,M.STONE);s.prism(smooth(P.map(p=>{const c=P.reduce((a,b)=>[a[0]+b[0]/P.length,a[1]+b[1]/P.length],[0,0]);return[p[0]+(c[0]-p[0])*.06,p[1]+(c[1]-p[1])*.09]}),5),Y+.3,Y+.44,C.water,M.WATER)};
  pool([[3,-14.6],[7.5,-15.9],[13,-14.6],[16,-12.4],[9,-11.4]]);pool([[-15,-5.8],[-8,-7],[1,-6.2],[-4,-4],[-10,-3.6]]);lawn([[-17,-9],[-16,-12.2],[-9,-12.8],[0,-12.6],[1,-10.6],[17,-10],[17.5,-8.4],[4,-8.2],[-2,-8.8]]);
  for(const[a,b]of[[7,-14],[10,-13.6],[12.5,-13],[-11,-5.6],[-7,-5.4],[-4,-5.4]])s.cyl(a,Y+.4,b,.11,.03,2.9,0xF2FAFF,0,6,false);
  // pergolas
  for(const[x0,n,z0]of[[-17,5,-17.5],[7,5,9.5]])for(let i=0;i<n;i++){const x=x0+i*2.6;s.box(x,Y,z0,x+.16,Y+3.1,z0+.16,WT.dk,M.METAL);s.box(x,Y+3,z0-1.2,x+1.7,Y+3.1,z0+3.6,0xF1EEE8,0)}
  // lawns, wavy timber path, café terrace
  lawn([[-22.5,8],[-6,8],[-6,16],[-10,17.5],[-15,14.6],[-22.5,14]]);lawn([[-22.5,20],[-15,20.4],[-10,23.5],[-6,22.6],[-6,41],[-22.5,41]]);lawn([[6,24],[22.5,24],[22.5,42],[6,42]]);lawn([[6,7.4],[22.5,7.4],[22.5,14],[6,14]]);
  ribbon(s,[[-22.6,17],[-18.5,17],[-15,17.6],[-12.4,19.2],[-10,20.4],[-7.6,20.2],[-5.6,19.2]],3.6,Y+.19,C.wood,M.WOOD);s.box(6,Y,15.4,22.6,Y+.2,22.4,C.wood,M.WOOD,'y');
  for(let i=0;i<5;i++)parasol(s,8+i*3.2,18.9,Y+.2,i%2?0xF3EFE7:0x3A3C40);for(let i=0;i<9;i++)parasol(s,8.5+(i%3)*5.6,27+Math.floor(i/3)*5.2,Y+.16,i%2?0x2F3135:0xF3EFE7,1.4);
  for(const[a,b]of[[-19,1],[-14,4.4],[-9,1.6],[8,1.4],[13.4,1.6],[18.6,1.4]]){s.cyl(a,Y,b,1.5,1.7,.6,0xF1EEE8,0,24);s.cyl(a,Y+.55,b,1.45,1.45,.08,0x5E7B38,M.GRASS,20);put(rn()<.4?4:1,a,b,.85,Y+.5)}
  // playground beside T03
  s.box(27.5,Y,-48,38,Y+.12,-24,0x7E2F2B,M.FABRIC,'y');for(const[a,b]of[[31,-44],[34,-36.5],[31.4,-29]]){for(const u of[-1,1])for(const v of[-1,1])s.cb(a+u,Y,b+v,.16,3,.16,C.wood,M.WOOD);s.box(a-1.2,Y+1.5,b-1.2,a+1.2,Y+1.62,b+1.2,C.wood,M.WOOD);s.cyl(a,Y+3,b,1.9,.05,1.6,0xB8352B,0,4,false);s.quad([[a+1.2,Y+1.6,b-.4],[a+1.2,Y+1.6,b+.4],[a+4,Y+.2,b+.4],[a+4,Y+.2,b-.4]],V3.norm([.5,.9,0]),0xF0B431,0)}
  // pavement cafés on Qasimlu
  for(let i=0;i<13;i++){const x=-50+i*8.2;if(Math.abs(x)<7)continue;parasol(s,x,48.6,.18,[0xB6322C,0x2F3135][i>7?1:0],1.5)}
  g(s);
  // trees
  for(let i=0;i<34;i++){const x=-21+rn()*42,z=[8.5+rn()*5,24+rn()*16][i%2];if(Math.abs(x)<6.5)continue;const c=rn();put(c<.3?2:c<.55?4:c<.8?5:1,x,z,.45+rn()*.3,Y+.14)}
  for(let i=0;i<22;i++){const t=i/22;put([2,5,3,4][i%4],-15+t*31,-9.6-(i%3)*.7+(t<.5?-1:.4),.42+rn()*.2,Y+.14)}
  for(let i=0;i<14;i++)put([1,4,2,1][i%4],-19+i*2.9,-20.6+rn(),.5+rn()*.25,Y);
  for(let x=-1000;x<1000;x+=11){if(rn()<.12)continue;put(rn()<.35?0:1,x+rn()*3,65,.8+rn()*.35,.25);if(Math.abs(x)>70&&rn()<.6)put(1,x,79.5,.8+rn()*.3,.1)}
  for(let x=-52;x<53;x+=8.2)if(Math.abs(x)>8)put([1,4,2][Math.floor(rn()*3)],x+3.6,51,.62,.15);
  for(const e of[-1,1])for(let z=-50;z<40;z+=9)if(z<-20||z>8)put(rn()<.5?1:2,e*(z<-20?53.2:57.6),z,.55,z<-20?Y:.1);
  for(let x=-50;x<52;x+=6)put(rn()<.6?1:4,x,-53.6,.6,Y);
  V.trees=[palm,tree,cypress,bush,bloom,shrub].map((f,i)=>{const m=new MB();f(m);return E.mesh(m,new Float32Array(K[i]))});Smap.groups.push({m:V.trees,on:true});
  // towers
  units=T.map(t=>({id:t[0],nm:t[0],T:'T',x:t[1],z:t[2],a:t[3],n:NF,i:0}));units.forEach(u=>byId[u.id]=u);H.T={fl:[],bb:[-HX,-HZ,HX,HZ]};
  {const L=units,mesh=new MB();tower(mesh,NF);const d=new Float32Array(24);L.forEach((u,i)=>d.set([u.x,0,u.z,u.a,1,1,(i*37%100)/100,0],i*8));lod.T={L,d,m:E.mesh(mesh,d)};Smap.groups.push(lod.T.g={m:[lod.T.m],on:true})}
  V.signs=units.map(u=>{const m=new MB(),Ht=TOP(NF);for(const a of[0,Math.PI]){m.at(0,0,a);txt(m,u.nm,2.6,0,0xF7F3EA,M.GLOW,Ht+.8,HZ+.3)}m.at(0,0,u.nm==='T03'?-Math.PI/2:0);txt(m,u.nm,3.6,1,0x7E8286,0,Ht+6.92);m.at(0,0);const q=E.mesh(m);E.place(q,u.x,0,u.z,u.a);const o={m:[q],on:true,u};Smap.groups.push(o);return o});
  // lamps, parked and moving cars
  const lm=new MB();lm.cyl(0,0,0,.07,.05,6.4,C.dark,M.METAL,5,false);lm.box(-.1,6.3,-.1,.1,6.42,1.5,C.dark,M.METAL);lm.box(-.12,6.24,.7,.12,6.3,1.5,0xFFDFAE,M.GLOW);const ld=[];for(let x=-594;x<600;x+=27)for(const a of[0,Math.PI])ld.push(x,.3,65,a,1,1,0,0);for(const e of[-1,1])for(let x=8;x<24;x+=7)for(const z of[-1.5,22.9,5.6])ld.push(e*x,Y,z,0,.55,1,0,0);Smap.groups.push({m:[E.mesh(lm,new Float32Array(ld))],on:true});
  const cols=[0x17181A,0xE8E6E1,0x6E7276,0x2A3140,0x8A1D22],cs=cols.map(()=>[]);for(const e of[-1,1])for(let i=0;i<7;i++)cs[(i*2+(e>0))%5].push(e*64.6,.08,-48+i*13+rn()*3,0,1,1,0,0);for(let i=0;i<26;i++){const x=-300+i*24+rn()*8;if(Math.abs(x)>70||i%3===0)cs[i%5].push(x,.08,54.4,Math.PI/2,1,1,0,0)}
  V.cars=cols.map((c,i)=>{const m=new MB();car(m,c,false,i%3!==2);return E.mesh(m,new Float32Array(cs[i]))});Smap.groups.push({m:V.cars,on:true});
  V.routes=[[-1000,59.5,1000,59.5],[1000,70,-1000,70],[-1000,56.2,1000,56.2],[1000,73.6,-1000,73.6],[-58.8,-66,-58.8,50],[63.2,50,63.2,-66],[-900,-64.5,900,-64.5]].map(p=>{const a=[0];for(let i=2;i<p.length;i+=2)a.push(a[a.length-1]+Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]));return{p,a,L:a[a.length-1]}});
  V.traf=[];for(const r of V.routes){const n=r.L>300?15:2;for(let i=0;i<n;i++)V.traf.push({r,s:r.L*(i+rn()*.7)/n,v:r.L>300?11+rn()*5:5+rn()*2,o:0,c:i%2})}
  V.tm=[0x1B1C1E,0xEDEBE6].map(c=>{const m=new MB();car(m,c,false,c<0x800000);return E.mesh(m,new Float32Array(8))});Smap.groups.push({m:V.tm,on:true});
  units.forEach(u=>labels.push({n:u.nm,p:[u.x,TOP(NF)+16,u.z],k:'own'}));
  for(const[n,...p]of[['شەقامی دووسایدی قاسملو',-95,6,65],['دەروازە',0,13,45],['باخچە و مەلەوانگەی دیمەن',0,8,-10],['یاریگای منداڵان',33,10,-36],['کافێ و ڕێستۆرانت',15,9,20],['پارکینگ',57,7,-11]])labels.push({n,p,k:'ctx'});
  const box=$('labels');for(const l of labels){const d=document.createElement('span');d.textContent=l.n;d.className=l.k;box.append(d);l.e=d}
}
