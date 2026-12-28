// Mesh builder shared by the page and the light baker. Every surface gets its own patch in a light map.
const MAT={paint:0,plank:1,tile:2,wood:3,fabric:4,emi:5,glass:6,trav:7,rib:8,brick:9,grass:10,asph:11,water:12,roof:13,ctx:14,leaf:15,panel:16,metal:17,mirror:18,pave:19,clear:20,calac:21,dark:22,cloud:23,rug:25,car:26,quilt:27,slat:28,pic:29,gloss:30,shop:31};
function Rng(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function Mesh(dens,atlas){
 const V=[],I=[],P=[],T=[];let fr={x:0,y:0,z:0,c:1,s:0},tag=0,D=dens;
 const pt=p=>[p[0]*fr.c+p[2]*fr.s+fr.x,p[1]+fr.y,-p[0]*fr.s+p[2]*fr.c+fr.z],nr=n=>[n[0]*fr.c+n[2]*fr.s,n[1],-n[0]*fr.s+n[2]*fr.c];
 const me={V,I,P,T,atlas,
  at(x,z,a,f,y=0){const o=fr,p=pt([x,y,z]),A=Math.atan2(o.s,o.c)+a;fr={x:p[0],y:p[1],z:p[2],c:Math.cos(A),s:Math.sin(A)};f();fr=o},
  floor(n,f){const o=tag;tag=n;f();tag=o},dens(d,f){const o=D;D=d;f();D=o},
  // grid of (w+1)x(h+1) points
  grid(w,h,fn,mat,col,par=0,lm=true){const base=V.length,p=lm?{w:w+1,h:h+1}:null;if(p){p.id=P.length;P.push(p)}
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const[q,n]=fn(i,j);V.push([...pt(q),...nr(n),col,mat,tag,par,p,i,j])}
   const I2=mat==20?T:I;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=base+j*(w+1)+i;I2.push(a,a+1,a+w+2,a,a+w+2,a+w+1)}},
  quad(a,b,c,d,n,mat,col,par=0,o={}){const l1=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l2=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);if(l1<1e-4||l2<1e-4)return;
   const lm=!(mat==6||mat==20||mat==15||mat==18||mat==5||mat==31||o.nolm),p=lm?{w:Math.min(700,Math.max(2,Math.ceil(l1*D)+1)),h:Math.min(700,Math.max(2,Math.ceil(l2*D)+1))}:null,B=V.length;if(p){p.id=P.length;P.push(p)}
   const q=[[a,0,0],[b,1,0],[c,1,1],[d,0,1]],N=nr(n);for(const[k,u,v]of q)V.push([...pt(k),...N,col,mat,tag,par,p,p?u*(p.w-1):u,p?v*(p.h-1):v]);(mat==20?T:I).push(B,B+1,B+2,B,B+2,B+3)},
  tri(a,b,c,mat,col){const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);if(n[1]<0)n=n.map(x=>-x);
   const p={w:3,h:3};p.id=P.length;P.push(p);const B=V.length,N=nr(n);for(const[k,i,j]of[[a,0,0],[b,2,0],[c,0,2]])V.push([...pt(k),...N,col,mat,tag,0,p,i,j]);I.push(B,B+1,B+2)},
  // x,z centre; y bottom. skip: string of faces to leave out (f b l r t d)
  box(x,y,z,sx,sy,sz,mat,col,o={}){const a=x-sx/2,b=x+sx/2,c=z-sz/2,d=z+sz/2,Y=y+sy,s=o.skip||'',q=o.par||0;
   if(!s.includes('f'))me.quad([a,y,d],[b,y,d],[b,Y,d],[a,Y,d],[0,0,1],mat,col,q);if(!s.includes('b'))me.quad([b,y,c],[a,y,c],[a,Y,c],[b,Y,c],[0,0,-1],mat,col,q);
   if(!s.includes('r'))me.quad([b,y,d],[b,y,c],[b,Y,c],[b,Y,d],[1,0,0],mat,col,q);if(!s.includes('l'))me.quad([a,y,c],[a,y,d],[a,Y,d],[a,Y,c],[-1,0,0],mat,col,q);
   if(!s.includes('t'))me.quad([a,Y,d],[b,Y,d],[b,Y,c],[a,Y,c],[0,1,0],o.tm??mat,o.tc||col,q,{nolm:o.tl});if(o.bot)me.quad([a,y,c],[b,y,c],[b,y,d],[a,y,d],[0,-1,0],o.bm??mat,o.bc||col,q)},
  flat(x,z,sx,sz,y,mat,col,o){me.quad([x-sx/2,y,z+sz/2],[x+sx/2,y,z+sz/2],[x+sx/2,y,z-sz/2],[x-sx/2,y,z-sz/2],[0,1,0],mat,col,0,o)},
  cyl(x,y,z,r,h,mat,col,o={}){const n=o.n||16,r2=o.r2??r,p=o.par||0;me.grid(n,1,(i,j)=>{const a=i/n*6.28319,R=j?r2:r;return[[x+Math.cos(a)*R,y+j*h,z+Math.sin(a)*R],[Math.cos(a),0,Math.sin(a)]]},mat,col,p,mat!=5);
   if(!o.open)me.grid(n,1,(i,j)=>{const a=i/n*6.28319;return[[x+Math.cos(a)*r2*j,y+h,z+Math.sin(a)*r2*j],[0,1,0]]},o.tm??mat,o.tc||col,p,mat!=5)},
  // rounded box: flat faces with soft edges, r = corner radius
  rbox(x,y,z,sx,sy,sz,mat,col,r){const h=[sx/2,sy/2,sz/2],R=h.map(q=>Math.min(q*.98,r)),ax=h.map((q,i)=>{const a=q-R[i],n=Math.max(1,Math.round(a*2/.11)),o=[-q,-q+R[i]*.12,-q+R[i]*.45];for(let k=0;k<=n;k++)o.push(-a+2*a*k/n);o.push(q-R[i]*.45,q-R[i]*.12,q);return o});
   const f=(p)=>{const c=p.map((v,i)=>Math.max(-h[i]+R[i],Math.min(h[i]-R[i],v))),d=p.map((v,i)=>(v-c[i])/R[i]),l=Math.hypot(...d)||1,n=d.map(v=>v/l);const nn=n.map((v,i)=>v/R[i]),m=Math.hypot(...nn)||1;return[[x+c[0]+n[0]*R[0],y+h[1]+c[1]+n[1]*R[1],z+c[2]+n[2]*R[2]],nn.map(v=>v/m)]};
   const F=(a,b,k,s)=>me.grid(ax[a].length-1,ax[b].length-1,(i,j)=>{const p=[0,0,0];p[a]=ax[a][i];p[b]=ax[b][j];p[k]=s*h[k];return f(p)},mat,col);F(0,1,2,1);F(0,1,2,-1);F(2,1,0,1);F(2,1,0,-1);F(0,2,1,1)},
  soft(x,y,z,sx,sy,sz,mat,col,o={}){if((o.e||.28)<=.31&&mat!=5)return me.rbox(x,y,z,sx,sy,sz,mat,col,Math.min(.075,Math.min(sx,sy,sz)*.46));const e=o.e||.28,nu=o.nu||20,nv=o.nv||8,g=(t,p)=>Math.sign(t)*Math.abs(t)**p;
   me.grid(nu,nv,(i,j)=>{const u=i/nu*6.28319+.157,v=(j/nv-.5)*Math.PI,cu=Math.cos(u),su=Math.sin(u),cv=Math.max(0,Math.cos(v)),sv=Math.sin(v),n=[g(cv,2-e)*g(cu,2-e)/sx,g(sv,2-e)/sy,g(cv,2-e)*g(su,2-e)/sz],l=Math.hypot(...n)||1;
    return[[x+sx/2*g(cv,e)*g(cu,e),y+sy/2+sy/2*g(sv,e),z+sz/2*g(cv,e)*g(su,e)],n.map(q=>q/l)]},mat,col,o.par||0,mat!=5)},
  curtain(x,y,z,w,h,mat,col,amp=.05,per=.13){const n=Math.max(6,Math.round(w/per)*4);me.grid(n,4,(i,j)=>{const t=i/n,a=t*w/per*6.28319;return[[x-w/2+t*w,y+h*j/4,z+Math.sin(a)*amp],(q=>{const l=Math.hypot(...q);return q.map(v=>v/l)})([-Math.cos(a)*amp*6.28/per,0,1])]},mat,col)},
  // polygon helpers for the city
  prism(poly,y,h,mat,col,top,par){let A=0;const n=poly.length;for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}const s=A>0?1:-1;
   for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz);if(l<.3)continue;me.quad([p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+h,q[1]],[p[0],y+h,p[1]],[s*dz/l,0,-s*dx/l],mat,col,par)}
   if(top)me.poly(poly,y+h,top[0],top[1])},
  poly(poly,y,mat,col){for(const t of ear(poly))me.tri(...t.map(p=>[p[0],y,p[1]]),mat,col)},
  pack(){const o=P.slice().sort((a,b)=>b.h-a.h||b.w-a.w||a.id-b.id);let x=0,y=0,H=0;for(const p of o){if(x+p.w+1>atlas){x=0;y+=H+1;H=0}p.x=x;p.y=y;x+=p.w+1;H=Math.max(H,p.h)}me.H=Math.max(4,Math.ceil((y+H+1)/4)*4);return me},
  buffer(){const n=V.length,B=new ArrayBuffer(n*28),f=new Float32Array(B),u=new Uint8Array(B),s=new Int8Array(B),h=new Uint16Array(B);
   V.forEach((v,i)=>{f[i*7]=v[0];f[i*7+1]=v[1];f[i*7+2]=v[2];for(let k=0;k<3;k++){s[i*28+12+k]=Math.round(v[3+k]*127);u[i*28+16+k]=Math.max(0,Math.min(255,Math.round(v[6][k]*255)))}u[i*28+19]=v[7];u[i*28+20]=v[8];u[i*28+21]=v[9];const p=v[10];h[i*14+12]=p?(p.x+v[11]+.5)/atlas*65535:v[11]*65535;h[i*14+13]=p?(p.y+v[12]+.5)/me.H*65535:v[12]*65535;u[i*28+22]=p?1:0});
   return{v:B,i:new Uint32Array([...{[Symbol.iterator]:function*(){for(const q of I)yield q;for(const q of T)yield q}}]),ni:I.length,nt:T.length,H:me.H}}};
 return me}
function ear(P){const a=P.map(p=>p),out=[];let A=0;for(let i=0;i<a.length;i++){const p=a[i],q=a[(i+1)%a.length];A+=p[0]*q[1]-q[0]*p[1]}if(A<0)a.reverse();const X=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);let g=0;
 while(a.length>3&&g++<900){let ok=0;for(let i=0;i<a.length;i++){const p=a[(i+a.length-1)%a.length],q=a[i],r=a[(i+1)%a.length];if(X(p,q,r)<=1e-6)continue;if(a.some(t=>t!=p&&t!=q&&t!=r&&X(p,q,t)>=0&&X(q,r,t)>=0&&X(r,p,t)>=0))continue;out.push([p,q,r]);a.splice(i,1);ok=1;break}if(!ok)a.splice(0,1)}if(a.length==3)out.push(a);return out}
if(typeof module!='undefined')module.exports={MAT,Rng,Mesh,ear};
