// WebGL2 engine: mesh builder, one physically inspired shader, cached sun shadow, sky, planar floor reflection.
'use strict';
const M={PLAIN:0,GLASS:1,WATER:2,WOOD:3,STONE:4,GLOW:5,GRASS:6,ASPH:7,MARBLE:8,FABRIC:9,FLOOR:10,CEIL:11,PLASTER:12,LEAF:13,PANE:14,TV:15,ART:16,METAL:17,SCREEN:18,PAVE:19,TOWER:20,LAND:21,CAR:22,LEAFC:23,FROND:24,BARK:25,BLOOM:26,BLADE:27,TYRE:28,TILE:29,CURT:30,RAIL:31,SHOP:32,BRICK:33};
class MB{
  constructor(){this.b=new Float32Array(11*4096);this.n=0;this.uv=[0,0,1];this.idx=[];this.t=[1,0,0,0,0];}
  at(x,z,a=0,y=0){this.t=[Math.cos(a),Math.sin(a),x,z,y];return this}
  v(x,y,z,nx,ny,nz,c,m){
    const [co,si,tx,tz,ty]=this.t;
    if((this.n+1)*11>this.b.length){const q=new Float32Array(this.b.length*2);q.set(this.b);this.b=q}
    const i=this.n*11,b=this.b;b[i+8]=this.uv[0];b[i+9]=this.uv[1];b[i+10]=this.uv[2];
    b[i]=x*co+z*si+tx;b[i+1]=y+ty;b[i+2]=-x*si+z*co+tz;
    b[i+3]=nx*co+nz*si;b[i+4]=ny;b[i+5]=-nx*si+nz*co;b[i+6]=c;b[i+7]=m;
    return this.n++}
  tri(a,b,c){this.idx.push(a,b,c)}
  quad(p,n,c,m){const k=p.map(q=>this.v(q[0],q[1],q[2],n[0],n[1],n[2],c,m));this.tri(k[0],k[1],k[2]);this.tri(k[0],k[2],k[3])}
  // axis aligned box; f: faces to skip as string of x X y Y z Z
  box(x0,y0,z0,x1,y1,z1,c,m=0,skip=''){
    const s=f=>!skip.includes(f);
    if(s('y'))this.quad([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],[0,-1,0],c,m);
    if(s('Y'))this.quad([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[0,1,0],c,m);
    if(s('z'))this.quad([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[0,0,-1],c,m);
    if(s('Z'))this.quad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[0,0,1],c,m);
    if(s('x'))this.quad([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[-1,0,0],c,m);
    if(s('X'))this.quad([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[1,0,0],c,m);
    return this}
  // centre box
  cb(x,y,z,w,h,d,c,m=0,s){return this.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,c,m,s)}
  // slab whose bottom is inset (sloped fascia)
  taper(x0,y0,z0,x1,y1,z1,i,c,m,cb=c,mb=m){
    const a=[[x0+i,y0,z0+i],[x1-i,y0,z0+i],[x1-i,y0,z1-i],[x0+i,y0,z1-i]],b=[[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]];
    this.quad([a[0],a[1],a[2],a[3]],[0,-1,0],cb,mb);this.quad([b[3],b[2],b[1],b[0]],[0,1,0],c,m);
    const N=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]],k=i/(y1-y0+1e-6),q=1/Math.hypot(1,k);
    for(let j=0;j<4;j++){const e=(j+1)%4;this.quad([a[e],a[j],b[j],b[e]],[N[j][0]*q,-k*q,N[j][2]*q],c,m)}
    return this}
  cyl(x,y0,z,r0,r1,h,c,m=0,n=10,cap=true){
    const s=[];for(let i=0;i<=n;i++){const a=i/n*6.28319,X=Math.cos(a),Z=Math.sin(a);s.push([this.v(x+X*r0,y0,z+Z*r0,X,0,Z,c,m),this.v(x+X*r1,y0+h,z+Z*r1,X,0,Z,c,m)])}
    for(let i=0;i<n;i++){this.tri(s[i][0],s[i][1],s[i+1][1]);this.tri(s[i][0],s[i+1][1],s[i+1][0])}
    if(cap){const o=this.v(x,y0+h,z,0,1,0,c,m),q=[];for(let i=0;i<=n;i++){const a=i/n*6.28319;q.push(this.v(x+Math.cos(a)*r1,y0+h,z+Math.sin(a)*r1,0,1,0,c,m))}for(let i=0;i<n;i++)this.tri(o,q[i+1],q[i])}
    return this}
  ball(x,y,z,rx,ry,rz,c,m=0,n=8,k=5,jit=0){
    const g=[];for(let j=0;j<=k;j++){const r=[];for(let i=0;i<=n;i++){const a=i/n*6.28319,b=j/k*3.14159,X=Math.cos(a)*Math.sin(b),Y=Math.cos(b),Z=Math.sin(a)*Math.sin(b),q=1+jit*Math.sin((i%n)*2.3+j*4.1);r.push(this.v(x+X*rx*q,y+Y*ry*q,z+Z*rz*q,X,Y,Z,c,m))}g.push(r)}
    for(let j=0;j<k;j++)for(let i=0;i<n;i++){this.tri(g[j][i],g[j][i+1],g[j+1][i+1]);this.tri(g[j][i],g[j+1][i+1],g[j+1][i])}
    return this}
  prism(p,y0,y1,c,m,top=c,mt=m){ // polygon [[x,z]..]
    const n=p.length;let A=0;for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];A+=a[0]*b[1]-b[0]*a[1]}
    if(A<0)p=p.slice().reverse();
    for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;this.quad([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[(b[1]-a[1])/l,0,-(b[0]-a[0])/l],c,m)}
    for(const t of ear(p)){const k=t.map(i=>this.v(p[i][0],y1,p[i][1],0,1,0,top,mt));this.tri(k[0],k[1],k[2])}
    return this}
}
function ear(p){const I=p.map((_,i)=>i),o=[];const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;
  while(I.length>3&&g++<3000){let ok=false;for(let i=0;i<I.length;i++){const a=I[(i+I.length-1)%I.length],b=I[i],c=I[(i+1)%I.length];if(cr(p[a],p[b],p[c])<=0)continue;
    if(I.some(k=>k!==a&&k!==b&&k!==c&&cr(p[a],p[b],p[k])>=0&&cr(p[b],p[c],p[k])>=0&&cr(p[c],p[a],p[k])>=0))continue;
    o.push([a,b,c]);I.splice(i,1);ok=true;break}if(!ok)break}
  if(I.length===3)o.push(I);return o}
const rgb=(h)=>{h=parseInt(h.slice(1),16);return h};
// ---------- matrices (column major)
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const M4={
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  persp(f,as,n,fa){const t=1/Math.tan(f/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0])},
  ortho(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1])},
  look(e,t,u=[0,1,0]){const z=V3.norm(V3.sub(e,t)),x=V3.norm(V3.cross(u,z)),y=V3.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V3.dot(x,e),-V3.dot(y,e),-V3.dot(z,e),1])},
  inv(m){const a=m,o=new Float32Array(16),b=[];b[0]=a[0]*a[5]-a[1]*a[4];b[1]=a[0]*a[6]-a[2]*a[4];b[2]=a[0]*a[7]-a[3]*a[4];b[3]=a[1]*a[6]-a[2]*a[5];b[4]=a[1]*a[7]-a[3]*a[5];b[5]=a[2]*a[7]-a[3]*a[6];b[6]=a[8]*a[13]-a[9]*a[12];b[7]=a[8]*a[14]-a[10]*a[12];b[8]=a[8]*a[15]-a[11]*a[12];b[9]=a[9]*a[14]-a[10]*a[13];b[10]=a[9]*a[15]-a[11]*a[13];b[11]=a[10]*a[15]-a[11]*a[14];
    const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);
    o[0]=(a[5]*b[11]-a[6]*b[10]+a[7]*b[9])*d;o[1]=(a[2]*b[10]-a[1]*b[11]-a[3]*b[9])*d;o[2]=(a[13]*b[5]-a[14]*b[4]+a[15]*b[3])*d;o[3]=(a[10]*b[4]-a[9]*b[5]-a[11]*b[3])*d;
    o[4]=(a[6]*b[8]-a[4]*b[11]-a[7]*b[7])*d;o[5]=(a[0]*b[11]-a[2]*b[8]+a[3]*b[7])*d;o[6]=(a[14]*b[2]-a[12]*b[5]-a[15]*b[1])*d;o[7]=(a[8]*b[5]-a[10]*b[2]+a[11]*b[1])*d;
    o[8]=(a[4]*b[10]-a[5]*b[8]+a[7]*b[6])*d;o[9]=(a[1]*b[8]-a[0]*b[10]-a[3]*b[6])*d;o[10]=(a[12]*b[4]-a[13]*b[2]+a[15]*b[0])*d;o[11]=(a[9]*b[2]-a[8]*b[4]-a[11]*b[0])*d;
    o[12]=(a[5]*b[7]-a[4]*b[9]-a[6]*b[6])*d;o[13]=(a[0]*b[9]-a[1]*b[7]+a[2]*b[6])*d;o[14]=(a[13]*b[1]-a[12]*b[3]-a[14]*b[0])*d;o[15]=(a[8]*b[3]-a[9]*b[1]+a[10]*b[0])*d;return o}
};
const COMMON=`#version 300 es
precision highp float;precision highp int;
uniform mat4 uVP,uSH;uniform vec3 uEye,uSun,uSunC,uSkyA,uSkyB,uGndC,uFog;uniform float uNight,uTime,uIn,uFogD,uCeil,uFloorY,uClipY;
`;
const VS=COMMON+`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec4 c;layout(location=3)in vec4 i0;layout(location=4)in vec4 i1;layout(location=5)in vec4 a5;
out vec3 W,N,L,NL;out vec3 U;out vec4 C;flat out float Mt;flat out vec4 T;
void main(){float s=i1.x;vec3 q=p*vec3(s,s*i1.y,s);float co=cos(i0.w),si=sin(i0.w);
W=vec3(q.x*co+q.z*si+i0.x,q.y+i0.y,-q.x*si+q.z*co+i0.z);N=vec3(n.x*co+n.z*si,n.y,-n.x*si+n.z*co);L=p;NL=n;C=c;Mt=floor(c.a*255.+.5);T=vec4(i1.zw,i0.xz);
U=a5.xyz;float M_=Mt;if(M_>22.5&&M_<24.5||M_>25.5&&M_<27.5){float w=M_>26.5?a5.y*.05:q.y*q.y*.0011;float f=uTime*1.3+i0.x*.13+i0.z*.17;W.x+=(sin(f)+.45*sin(f*2.3+p.y*2.+p.x))*w;W.z+=(cos(f*.8)+.4*sin(f*2.9+p.z*1.7))*w;}
gl_Position=uVP*vec4(W,1.);}`;
const SKY=`
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.25+ns(p*4.1+3.)*.125+ns(p*8.3+1.)*.0625;}
vec3 sky(vec3 d,float cl){float y=max(d.y,0.);vec3 c=mix(uSkyB,uSkyA,pow(clamp(y*1.5,0.,1.),.55));float s=max(dot(d,uSun),0.);
c+=uSunC*(pow(s,350.)*3.+pow(s,14.)*.16)*(1.-uNight);
if(cl>.5&&d.y>.02){vec2 u=d.xz/(d.y+.12);float k=smoothstep(.42,.8,fb(u*1.1+uTime*.004))*smoothstep(.02,.2,d.y);c=mix(c,mix(uSkyB*1.05,uSunC*.55+uSkyB*.45,.5)*mix(1.,.5,uNight),k*.6);
if(uNight>.5){float t=h1(floor(d.xz/(d.y+.3)*190.));c+=step(.9965,t)*(t-.9965)*200.*uNight*(1.-k);}}
return c;}

float leafA(vec2 uv,float sd,float fine,out float id){id=.5;vec2 c=uv-.5;float r=length(c)*2.;
 if(fine<.5){float n=ns(uv*7.+sd*31.)*.6+ns(uv*15.+sd*17.)*.4;id=n;return smoothstep(.0,.12,n+.42-r*.82);}
 vec2 p=uv*6.;float a=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=floor(p)+vec2(x,y);float h=h1(g+sd*7.3),k=h1(g*1.7+sd*3.1+9.);vec2 o=g+.5+(vec2(h,k)-.5)*.9;if(length(o/6.-.5)>.36+.1*h)continue;float t=h*6.28;vec2 d=p-o;d=vec2(d.x*cos(t)+d.y*sin(t),-d.x*sin(t)+d.y*cos(t));float q=d.x/.72;float e=abs(d.y)-.27*(1.-q*q);float m=smoothstep(.035,-.035,e)*step(abs(q),1.);if(m>a){a=m;id=k*.85+.15*step(abs(d.y),.025);}}return a;}
float frondA(vec2 uv,float fine){float y=abs(uv.y-.5)*2.;float edge=(.25+.75*smoothstep(0.,.16,uv.x))*(1.-pow(uv.x,3.2));if(y<.045)return 1.;if(fine<.5)return smoothstep(.05,-.05,y-edge*.62);float t=fract(uv.x*30.-y*5.5);return smoothstep(.08,-.02,abs(t-.5)-.34*(1.-y*.75))*smoothstep(.04,-.04,y-edge*(.86+.14*h1(vec2(floor(uv.x*30.-y*5.5),step(.5,uv.y)))));}
vec3 tone(vec3 x){x*=.92;return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
`;
const FS=COMMON+`precision highp sampler2DShadow;
uniform sampler2DShadow uShadow;uniform sampler2D uGround,uMask,uRefl,uAO,uAF;uniform vec4 uExt;uniform vec2 uRes;uniform float uHasRefl,uFl,uGroundOn;uniform vec4 uHouse;uniform float uShR;
in vec3 W,N,L,NL,U;in vec4 C;flat in float Mt;flat in vec4 T;out vec4 o;
`+SKY+`
float shadow(vec3 n){vec4 q=uSH*vec4(W+n*uShR*.0022,1.);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.||s.z>1.)return 1.;float r=0.;float e=1./2048.;
r+=texture(uShadow,vec3(s.xy+vec2(-.6,-.35)*e,s.z-.0006));r+=texture(uShadow,vec3(s.xy+vec2(.6,-.6)*e,s.z-.0006));r+=texture(uShadow,vec3(s.xy+vec2(-.4,.7)*e,s.z-.0006));r+=texture(uShadow,vec3(s.xy+vec2(.7,.45)*e,s.z-.0006));return r*.25;}
vec2 hl(){vec2 d=W.xz-uHouse.xy;float a=uHouse.z,co=cos(a),si=sin(a);return vec2(d.x*co-d.y*si,d.x*si+d.y*co);}
float ch(vec4 t){return uFl<.5?t.r:uFl<1.5?t.g:t.b;}
void main(){
 if(W.y<uClipY)discard;
 vec3 n=normalize(N),v=normalize(uEye-W);if(dot(n,v)<0.)n=-n;
 vec3 al=pow(C.rgb,vec3(2.2));int m=int(Mt);float sp=.0,gl=20.,al_a=1.;vec3 em=vec3(0.);float dist=length(uEye-W);float ao=1.;float refl=0.;float leaf=0.;
 float uNl=smoothstep(.45,1.,uNight);vec3 aw=abs(NL);vec2 u=aw.y>.6?L.xz:aw.x>aw.z?L.zy:L.xy;float lod=clamp(1.-dist/260.,0.,1.);
 vec3 T3=vec3(T.xy,0.);
 if(m==21){ // land
   float a=fb(W.xz*.004),b=fb(W.xz*.05+3.),d=ns(W.xz*.9)*lod;al=.8*mix(vec3(.26,.205,.135),vec3(.19,.17,.085),smoothstep(.22,.6,a*.7+b*.4))*(.82+.35*b+.12*d);
   if(uGroundOn>.5){vec2 g=(W.xz-uExt.xy)/(uExt.zw-uExt.xy);if(g.x>0.&&g.y>0.&&g.x<1.&&g.y<1.){vec3 k=texture(uMask,g).rgb;if(k.r>.02){vec3 t=texture(uGround,g).rgb;vec3 tl=pow(t,vec3(2.45))*.84;float gr=step(t.b+.05,t.g)*step(t.r,t.g);
     float near=clamp(1.-dist/90.,0.,1.);float gn=ns(W.xz*9.)*.5+ns(W.xz*23.)*.5;tl*=mix(1.,mix(.92+.16*ns(W.xz*14.),.7+.6*gn,gr),near);if(gr>.5){float p1=fb(W.xz*.11),p2=fb(W.xz*.6+5.);tl=mix(tl,vec3(dot(tl,vec3(.33))),.12)*mix(vec3(.72,.86,.6),vec3(1.28,1.12,.72),p1*.75+p2*.45)*(.8+.35*ns(W.xz*3.1));}
     al=mix(al,tl,k.r);em+=vec3(1.,.62,.28)*al*k.g*k.r*uNl*2.4;
     if(gr<.5&&t.r<.4){sp=.12;gl=60.;}
   }}}
 }
 else if(m==6){float gn=ns(W.xz*9.)*.5+ns(W.xz*27.)*.5;al*=.68+.6*mix(.55,gn,clamp(1.-dist/70.,0.,1.));}
 else if(m==7){al*=.9+.18*ns(W.xz*6.)*lod;sp=.1;gl=40.;}
 else if(m==19){vec2 q=u*vec2(1.25,2.5);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float l=step(.04,f.x)*step(.07,f.y);al*=mix(1.,mix(.62,.92+.16*h1(floor(q)),l),lod);sp=.06;}
 else if(m==3){float a=u.x*(aw.y>.6?1.:1.);float pl=floor(u.y*7.);float g=fb(vec2(u.x*1.4+pl*13.,u.y*34.));al*=.7+.6*g;al=mix(al,vec3(dot(al,vec3(.34))),.18);al*=mix(1.,smoothstep(.0,.05,fract(u.y*7.))*.35+.65,lod);sp=.1;gl=30.;}
 else if(m==4){float g=fb(vec2(u.x*.55,u.y*9.)),b=fb(u*2.7+11.);al*=.76+.3*g+.16*b;vec2 q=u/vec2(1.5,.75);al*=mix(1.,.8+.2*step(.012,fract(q.x))*step(.02,fract(q.y)),lod);sp=.05;}
 else if(m==8){float w=fb(u*1.1+fb(u*2.2)*2.4);float ve=1.-smoothstep(.0,.045,abs(w-.46));float v2=1.-smoothstep(.0,.02,abs(fb(u*2.6+w*3.)-.5));float lt=smoothstep(.3,.7,al.g);al=mix(al*mix(.7+.6*w,.94+.1*w,lt),mix(vec3(.62,.55,.47),vec3(.36,.34,.33),lt),clamp(ve*.55+v2*.28,0.,1.)*mix(1.,.75,lt));sp=.5;gl=90.;refl=.09;}
 else if(m==9){al*=.86+.22*ns(u*70.)*clamp(1.-dist/12.,0.,1.)+.08*fb(u*3.);}
 else if(m==10){vec2 q=W.xz/1.2;float w=fb(W.xz*.8+fb(W.xz*1.4)*1.8);float ve=1.-smoothstep(0.,.03,abs(w-.47));al*=.9+.16*w;al=mix(al,al*vec3(.74,.66,.58),ve*.6);vec2 f=abs(fract(q)-.5);al*=1.-.16*step(.4955,max(f.x,f.y));sp=.35;gl=140.;refl=.16;}
 else if(m==30){ // curtain wall: tinted panes, rooms behind, distorted reflection of fields and sky
   float uu=aw.x>aw.z?L.z:L.x;vec2 q=vec2(uu/1.12,(L.y-10.8)/3.2);vec2 id=floor(q)+T.zw*37.,f=fract(q);float r1=h1(id),r2=h1(id*1.7+4.);float near=clamp(1.2-dist/520.,0.,1.);
   vec3 rm=mix(vec3(.018,.026,.03),vec3(.05,.055,.055),r2);rm=mix(rm,vec3(.24,.19,.13)*(.25+.9*f.y),step(.93,r1)*(1.-uNight));rm=mix(rm,vec3(.15,.15,.14),step(.74,r1)*step(r1,.84)*step(f.x,.55));
   vec3 rf=reflect(-v,n);rf.y+=(r2-.5)*.07*near+(ns(vec2(uu*.35,L.y*.22))-.5)*.16;vec3 gr=mix(vec3(.20,.25,.30),vec3(.36,.38,.40),smoothstep(.5,.75,ns(rf.xz*2.2/max(abs(rf.y),.2)+T.zw*9.)))*(1.-uNight*.93)*1.5;
   vec3 sk=sky(normalize(vec3(rf.x,max(rf.y,.0)*1.6+.02,rf.z)),0.);vec3 rc=mix(gr,sk,smoothstep(-.10,.05,rf.y))*vec3(.42,.66,.84);rc*=.72+.5*rc;
   float mu=mix(1.,step(.055,f.x)*step(.03,f.y),near);al=rm;float k=.40+.6*pow(1.-max(dot(n,v),0.),4.);em=rc*k*mu+rm*.5*mu;al=mix(vec3(.09,.10,.105),al,mu);
   em+=vec3(1.,.62,.29)*step(.42,r1)*(.35+.65*r2)*uNl*.95*mu;sp=.8*mu;gl=220.;}
 else if(m==31){ // glass balustrade
   float hh=fract((L.y-10.8)/3.2);vec3 sk=sky(normalize(vec3(-v.x,.18,-v.z)),0.);al=vec3(.06,.125,.13);em=sk*vec3(.27,.50,.62)*(.22+.4*pow(1.-max(dot(n,v),0.),3.));sp=.5;gl=120.;}
 else if(m==32){ // lit shop fronts
   float uu=aw.x>aw.z?L.z+L.x*.6:L.x+L.z*.6;float c=uu/4.4;vec2 id=vec2(floor(c),2.)+T.zw*3.;float r=h1(id),fx=fract(c),y=fract(L.y/3.7);float fr2=step(.03,fx)*step(fx,.97)*step(.04,fract(fx*3.))*step(y,.97);
   float shelf=step(.5,ns(vec2(uu*3.1,L.y*2.7)+r*40.));float ppl=step(.74,ns(vec2(uu*2.2+r*9.,3.)))*step(y,.42);vec3 lt=mix(vec3(1.,.72,.38),mix(vec3(1.,.93,.8),vec3(.8,.92,1.),step(.8,r)),step(.45,r));
   al=vec3(.04);em=lt*(.30+.55*(1.-abs(y-.62)*1.2))*(.55+.45*shelf)*mix(.62,1.1,uNight)*(1.-.75*ppl)*fr2;sp=.5;gl=200.;}
 else if(m==33){ // brown split-face stone
   vec2 q=u/vec2(1.05,.34);q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),f=fract(q);float near=clamp(1.25-dist/330.,0.,1.);float r=h1(id);al*=mix(.92,(.72+.5*r)*(.55+.45*step(.03,f.x)*step(.07,f.y)),near)*(.72+.5*fb(u*.33+T.zw*5.));al=mix(al,al*vec3(1.05,.97,.90),fb(u*.12+9.));sp=.04;}
 else if(m==29){ // glazed clay pantiles, rows down the slope
   vec2 q=abs(NL.x)>abs(NL.z)?vec2(L.z,L.x):vec2(L.x,L.z);q*=vec2(3.6,2.9);vec2 f=fract(q),id=floor(q);float nr=clamp(1.3-dist/95.,0.,1.);float wv=.5+.5*cos((f.x-.5)*6.2832),lp=smoothstep(0.,.16,f.y)*smoothstep(1.,.9,f.y);al*=mix(.80,(.50+.62*wv)*(.62+.45*lp)*(.86+.28*h1(id)),nr);al*=.9+.2*fb(L.xz*.5+T.zw*9.);float sd=(f.x-.5)*nr*.7;n=normalize(n+(abs(NL.x)>abs(NL.z)?vec3(0.,0.,sd):vec3(sd,0.,0.)));sp=.16*nr;gl=34.;}
 else if(m==18){vec2 q=u*3.1;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;if(lod>.35&&length(f*vec2(1.,1.))<.29)discard;al*=.85;}
 else if(m==13){al*=.6+.6*ns(L.xz*5.+L.y*4.)+.14*T.x;al*=.62+.5*clamp(L.y*.14,0.,1.);al=mix(al,vec3(dot(al,vec3(.35))),.22);}
 else if(m==12&&uIn>.5&&uHouse.w<.5){float hh=W.y-uFloorY;vec2 q=vec2(u.x/1.55,(hh-.32)/2.15);vec2 f=vec2(abs(fract(q.x)-.5),abs(q.y-.5));float e=max(f.x*1.55-.655,(f.y-.5)*2.15);float ln_=smoothstep(.022,.008,abs(e))-.7*smoothstep(.016,.004,abs(e+.02));al*=1.+.1*ln_*clamp(1.-dist/14.,0.,1.);}
 else if(m==23||m==26){float id;float A=leafA(U.xy,fract(L.x*.0+T.x+C.r*3.),step(dist,46.),id);if(A<.3)discard;al_a=A;vec3 yl=vec3(1.08,1.02,.78);al*=(.5+.62*id)*mix(vec3(1.),yl,.25*T.x+.2*id);if(m==26){float f=step(.42,id)*step(.35,U.z);vec3 fc=T.x<.5?vec3(.72,.09,.28):T.x<.8?vec3(.8,.62,.7):vec3(.78,.27,.1);al=mix(al,fc*(.6+.6*id),f);}ao=mix(.28,1.12,U.z);sp=.05;gl=18.;leaf=1.;}
 else if(m==24){float A=frondA(U.xy,step(dist,60.));if(A<.3)discard;al_a=A;al*=.75+.45*U.x+.15*T.x;al=mix(al,vec3(.33,.3,.12),smoothstep(.06,.0,abs(U.y-.5))*.6);ao=mix(.35,1.1,U.z);sp=.12;gl=22.;leaf=1.;}
 else if(m==25){float r=fb(vec2(u.x*9.,L.y*2.2))+.25*step(.5,fract(L.y*3.1+.25*sin(u.x*14.)))*U.z;al*=.55+.75*r;}
 else if(m==27){al*=.45+.8*U.y;al=mix(al,al*vec3(1.35,1.15,.6),T.x*.4);ao=.4+.7*U.y;leaf=.6;}
 else if(m==28){al*=.8+.3*step(.5,fract(L.z*20.));}
 else if(m==20){float fy=fract(L.y/3.4),fx=fract(u.x/3.2);float w=step(.28,fy)*step(fy,.86)*step(.12,fx)*step(fx,.88)*step(aw.y,.5);vec2 id=floor(vec2(u.x/3.2,L.y/3.4))+T.zw;float k=clamp(1.-dist/2600.,0.,1.);
   al=mix(al,vec3(.06,.085,.11),w*mix(.6,1.,k));sp=.3*w;refl=.22*w;em+=w*step(.62,h1(id))*vec3(1.,.7,.38)*uNl*.7;if(aw.y>.5)al*=.8;}
 vec3 rd=reflect(-v,n);float fr=pow(1.-max(dot(n,v),0.),5.);
 if(m==1){al=vec3(.03,.035,.04);refl=.32+.5*fr;float r=h1(floor(L.xz*.7)+T.zw+floor(L.y*.3));float cu=.65+.35*sin(u.x*24.);em=vec3(1.,.6,.27)*(uNl*.9+.12*uNight)*(.35+1.1*step(.3,r))*cu*.9;sp=1.;gl=300.;}
 if(m==2){vec2 q=W.xz*1.3;float t=uTime*.7;vec3 nn=normalize(vec3(ns(q+t)-ns(q+t+vec2(.35,0)),1.4,ns(q-t)-ns(q-t+vec2(0,.35))));n=nn;rd=reflect(-v,n);fr=.04+.96*pow(1.-max(dot(n,v),0.),5.);vec2 f=fract(L.xz*3.3);float ti=.9+.1*step(.05,f.x)*step(.05,f.y);float ca=pow(ns(W.xz*2.2+t*.6)*.6+ns(W.xz*3.7-t*.5)*.4,3.);al=C.rgb*C.rgb*ti*(.8+.9*ca);refl=clamp(fr*1.1+.05,0.,1.);sp=1.;gl=400.;em=C.rgb*vec3(.4,1.,1.05)*uNight*.55;}
 if(m==22){refl=.1+.55*fr;sp=1.3;gl=260.;al*=.85+.25*max(n.y,0.);}
 if(m==17){refl=.18+.3*fr;sp=.5;gl=70.;}
 if(m==14){al=vec3(.5,.62,.64)*.2;al_a=.05+.42*fr;refl=1.;sp=1.;gl=400.;}
 if(m==15){vec2 q=u*1.7;al=vec3(.01);em=mix(vec3(.015,.025,.05),vec3(.3,.15,.07),smoothstep(.35,.75,fb(q*1.6+vec2(uTime*.03,0.))))*.4;refl=.05;sp=.6;gl=100.;}
 if(m==16){float w=fb(u*1.6+fb(u*2.)*2.);al=mix(vec3(.75,.68,.58),mix(vec3(.55,.2,.05),vec3(.1,.1,.12),smoothstep(.45,.6,w)),smoothstep(.36,.5,w));}
 float lit=max(dot(n,uSun),0.);float sh=(uNight>.97)?0.:(lit>0.?shadow(n):0.);
 if(m==13){lit=lit*.7+.3;}
 if(leaf>0.){lit=mix(lit,lit*.62+.26,leaf);}
 vec3 am=mix(uGndC,mix(uSkyB,uSkyA,.4),n.y*.5+.5);
 float ind=uIn;if(ind>.5&&(m==14))ind=0.;
 if(ind>.5){
   vec2 q=hl()/40.+.5;float dw=ch(texture(uAO,q)),df=ch(texture(uAF,q));float hF=W.y-uFloorY,hC=uCeil-W.y;
   vec3 warm=mix(vec3(1.,.74,.47),vec3(1.,.87,.72),uHouse.w);
   vec3 day=mix(vec3(.60,.585,.56),vec3(.66,.68,.70),clamp(n.y*.5+.5,0.,1.))*(1.-uNight*.94);
   day*=.8;vec3 lamp=warm*mix(.24,.6,uNight);
   float cove=0.;
   if(m==11){cove=exp(-dw*4.2)*.95+exp(-dw*1.4)*.22;am=day*.78+lamp*.75;}
   else if(m==12||m==8||m==4||m==3){float t=exp(-hC*1.8);cove=t*.62;am=day*(.72+.12*n.x+.05*n.z)+lamp*.8;ao=mix(.72,1.,smoothstep(0.,.5,hF));}
   else{am=day*.86+lamp*(.66+.25*n.y);}
   if(m==10||m==9&&n.y>.6&&hF<.06){ao=mix(.55,1.,smoothstep(0.,.55,dw))*mix(.5,1.,smoothstep(0.,.28,df));}
   em+=al*warm*cove*mix(.75,1.5,uNight);
   if(m==10&&uHasRefl>.5){vec2 s=gl_FragCoord.xy/uRes;vec3 r=texture(uRefl,s+n.xz*.0).rgb;float k=.13+.5*fr;em+=r*r*k;refl=0.;}
 }
 vec3 col=al*(am*ao+uSunC*lit*sh*(ind>.5?1.25:1.));
 if(m==5){float g=mix(.9,2.4,max(uNight,ind*.55));col=pow(C.rgb,vec3(2.2))*g;}
 if(refl>0.){vec3 r=ind>.5?mix(vec3(.32,.27,.22),vec3(.75,.62,.48),clamp(rd.y*.6+.4,0.,1.))*mix(1.,.75,uNight):mix(mix(uSkyB*.5,uGndC,.6)*.6,sky(vec3(rd.x,max(rd.y,.0),rd.z),0.),smoothstep(-.35,.12,rd.y));col=mix(col,r,clamp(refl,0.,1.)*(m==14?1.:1.));}
 col+=uSunC*sp*pow(max(dot(n,normalize(uSun+v)),0.),gl)*sh*(ind>.5?.5:1.)*min(gl*.02,1.5);
 if(ind<.5&&uNl>0.&&(m==0||m==3||m==4||m==8||m==17||m==18||m==33))em+=al*uNl*(vec3(1.,.63,.32)*(exp(-max(L.y,0.)*.5)*1.5+exp(-abs(L.y-8.6)*1.6)*.35)+vec3(.075,.085,.12))*step(abs(NL.y),.6);
 if(leaf>0.)col+=al*uSunC*vec3(.9,1.05,.45)*pow(max(dot(-v,uSun),0.),3.)*.4*sh*leaf;
 if(ind<.5&&(m==19||m==6||m==22||m==7||leaf>0.))em+=al*vec3(1.,.66,.36)*uNl*(m==22?.5:.75);
 col+=em;
 if(T.y>.5&&ind<.5){float p=.5+.5*sin(uTime*3.);vec3 hc=T.y<1.5?vec3(1.,.72,.3):T.y<2.5?vec3(.85,.12,.12):T.y<3.5?vec3(.95,.5,.08):vec3(.2,.7,.35);col=mix(col,hc*(.7+.4*max(n.y,.2)),T.y<1.5?.45+.2*p:.55);}
 if(ind<.5){float f=1.-exp(-pow(dist*uFogD,1.35));vec3 fd=normalize(W-uEye);fd.y=max(fd.y,.0);col=mix(col,sky(fd,0.),f);}
 o=vec4(tone(col),al_a);
}`;
const DVS=COMMON+`layout(location=5)in vec4 a5;out vec3 U;flat out float Mt;flat out float Sd;layout(location=0)in vec3 p;layout(location=2)in vec4 c;layout(location=3)in vec4 i0;layout(location=4)in vec4 i1;
void main(){vec3 q=p*vec3(i1.x,i1.x*i1.y,i1.x);float co=cos(i0.w),si=sin(i0.w);vec3 W=vec3(q.x*co+q.z*si+i0.x,q.y+i0.y,-q.x*si+q.z*co+i0.z);gl_Position=uSH*vec4(W,1.);float m=floor(c.a*255.+.5);U=a5.xyz;Mt=m;Sd=i1.z+c.r*3.;if(m==14.||m==27.||m==2.||m==21.)gl_Position=vec4(2.,2.,2.,1.);}`;
const DFS=COMMON+`in vec3 U;flat in float Mt;flat in float Sd;`+SKY+`void main(){float d;if(Mt==23.||Mt==26.){if(leafA(U.xy,fract(Sd),0.,d)<.5)discard;}else if(Mt==24.){if(frondA(U.xy,1.)<.5)discard;}}`;
const SVS=`#version 300 es
precision highp float;out vec2 q;void main(){q=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(q,.99999,1.);}`;
const SFS=COMMON+`uniform mat4 uIVP;in vec2 q;out vec4 o;`+SKY+`void main(){vec4 a=uIVP*vec4(q,1.,1.);vec3 d=normalize(a.xyz/a.w-uEye);o=vec4(tone(sky(d,1.)),1.);}`;
class Engine{
  constructor(cv){
    this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',xrCompatible:false});if(!gl)throw Error('webgl2');
    this.P=this.prog(VS,FS);this.D=this.prog(DVS,DFS);this.S=this.prog(SVS,SFS);
    this.one=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.one);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,0,0,1,1,0,0]),gl.STATIC_DRAW);
    const s=this.st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,s);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    this.sf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.sf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,s,0);gl.drawBuffers([gl.NONE]);
    this.rf=gl.createFramebuffer();this.rt=gl.createTexture();this.rd=gl.createRenderbuffer();this.rs=[0,0];
    this.blank=this.tex(1,1,new Uint8Array([255,255,255,255]));this.ground=this.mask=this.blank;this.ao=this.af=this.blank;
    gl.clearColor(0,0,0,1);this.setTime(1);this.sm=null;this.dirty=true;this.time=0;this.house=[0,0,0,0];
  }
  prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}}
  tex(w,h,d,mip){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(d instanceof Uint8Array)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,d);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t}
  mesh(b,inst){ // b: MB, inst: Float32Array of 8 floats each (x,y,z,rot,scale,yscale,rand,highlight)
    const gl=this.gl,n=b.n,ab=new ArrayBuffer(n*24),f=new Float32Array(ab),i8=new Int8Array(ab),u8=new Uint8Array(ab);
    for(let i=0;i<n;i++){const s=i*11,d=i*6,q=i*24;u8[q+20]=b.b[s+8]*255;u8[q+21]=b.b[s+9]*255;u8[q+22]=b.b[s+10]*255;f[d]=b.b[s];f[d+1]=b.b[s+1];f[d+2]=b.b[s+2];i8[q+12]=b.b[s+3]*127;i8[q+13]=b.b[s+4]*127;i8[q+14]=b.b[s+5]*127;const c=b.b[s+6];u8[q+16]=c>>16&255;u8[q+17]=c>>8&255;u8[q+18]=c&255;u8[q+19]=b.b[s+7]}
    const va=gl.createVertexArray();gl.bindVertexArray(va);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,ab,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,24,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,24,16);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.UNSIGNED_BYTE,true,24,20);
    const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(b.idx),gl.STATIC_DRAW);
    const nb=inst?gl.createBuffer():this.one;gl.bindBuffer(gl.ARRAY_BUFFER,nb);if(inst)gl.bufferData(gl.ARRAY_BUFFER,inst,gl.DYNAMIC_DRAW);
    for(const l of[3,4]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,(l-3)*16);gl.vertexAttribDivisor(l,1)}
    gl.bindVertexArray(null);return{va,vb,ib,nb,n:b.idx.length,c:inst?inst.length/8:1,on:true,own:!!inst,tris:b.idx.length/3}}
  setInst(m,d){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,m.nb);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);m.c=d.length/8}
  place(m,x,y,z,r){if(!m.own){m.nb=this.gl.createBuffer();m.own=true;const gl=this.gl;gl.bindVertexArray(m.va);gl.bindBuffer(gl.ARRAY_BUFFER,m.nb);for(const l of[3,4]){gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,(l-3)*16)}gl.bindVertexArray(null)}this.setInst(m,new Float32Array([x,y,z,r,1,1,.5,0]))}
  free(m){const gl=this.gl;gl.deleteVertexArray(m.va);gl.deleteBuffer(m.vb);gl.deleteBuffer(m.ib);if(m.own)gl.deleteBuffer(m.nb)}
  setTime(t){ // 0 day .. 1 golden hour .. 2 night
    const K=[[[-.5,.78,.42],[2.35,2.2,2.0],[.13,.3,.62],[.55,.7,.86],[.27,.25,.21],0],[[-.74,.42,.5],[2.4,1.78,1.24],[.2,.34,.6],[.95,.79,.66],[.28,.24,.2],.3],[[.4,.6,-.5],[.02,.02,.03],[.008,.013,.035],[.05,.055,.1],[.022,.022,.034],1]];
    const i=Math.min(1,Math.floor(t)),f=t-i,a=K[i],b=K[i+1],l=(x,y)=>x+(y-x)*f,L=k=>a[k].map((x,j)=>l(x,b[k][j]));
    this.t=t;this.sun=V3.norm(t>1?K[1][0]:L(0));this.sunC=L(1);this.skyA=L(2);this.skyB=L(3);this.gnd=L(4);this.night=l(a[5],b[5]);this.dirty=true}
  com(q,vp,eye){const gl=this.gl,u=q.u;gl.useProgram(q.p);const f3=(n,v)=>u[n]&&gl.uniform3fv(u[n],v),f1=(n,v)=>u[n]&&gl.uniform1f(u[n],v);
    u.uVP&&gl.uniformMatrix4fv(u.uVP,false,vp);u.uSH&&gl.uniformMatrix4fv(u.uSH,false,this.sm);f3('uEye',eye);f3('uSun',this.sun);f3('uSunC',this.sunC);f3('uSkyA',this.skyA);f3('uSkyB',this.skyB);f3('uGndC',this.gnd);f1('uNight',this.night);f1('uTime',this.time);f1('uFogD',this.fog||.0001);f1('uClipY',-1e4)}
  shadow(list,c,r){const gl=this.gl;const e=V3.add(c,V3.mul(this.sun,r*2.2+60));this.shr=r;this.sm=M4.mul(M4.ortho(r,r,1,r*4.4+120),M4.look(e,c));
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.sf);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);this.com(this.D,this.sm,c);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);this.draw(list);gl.disable(gl.POLYGON_OFFSET_FILL);this.dirty=false}
  draw(l){const gl=this.gl;for(const m of l){if(!m||!m.on||!m.c)continue;gl.bindVertexArray(m.va);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0,m.c)}gl.bindVertexArray(null)}
  pass(S,vp,eye,o){const gl=this.gl,q=this.P,u=q.u;gl.colorMask(true,true,true,false);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    this.com(this.S,vp,eye);gl.uniformMatrix4fv(this.S.u.uIVP,false,M4.inv(vp));gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
    this.com(q,vp,eye);const T=[this.st,this.ground,this.mask,o.refl?this.rt:this.blank,this.ao,this.af],n=['uShadow','uGround','uMask','uRefl','uAO','uAF'];
    T.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);u[n[i]]&&gl.uniform1i(u[n[i]],i)});gl.activeTexture(gl.TEXTURE0);
    gl.uniform4fv(u.uExt,this.ext||[0,0,1,1]);gl.uniform1f(u.uGroundOn,1);gl.uniform2f(u.uRes,gl.drawingBufferWidth,gl.drawingBufferHeight);gl.uniform1f(u.uHasRefl,o.refl?1:0);gl.uniform4fv(u.uHouse,this.house);gl.uniform1f(u.uShR,this.shr||100);gl.uniform1f(u.uClipY,o.clip??-1e4);
    gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);for(const g of S.groups){if(!g.on)continue;gl.uniform1f(u.uIn,g.in?1:0);gl.uniform1f(u.uFl,g.fl||0);gl.uniform1f(u.uCeil,g.ceil||0);gl.uniform1f(u.uFloorY,g.floor||0);this.draw(g.m)}
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(u.uIn,0);for(const g of S.groups)if(g.on&&g.t)this.draw(g.t);gl.depthMask(true);gl.disable(gl.BLEND);gl.colorMask(true,true,true,true)}
  reflect(S,view,proj,eye,y,w,h){const gl=this.gl;if(this.rs[0]!==w||this.rs[1]!==h){this.rs=[w,h];gl.bindTexture(gl.TEXTURE_2D,this.rt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      gl.bindRenderbuffer(gl.RENDERBUFFER,this.rd);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,this.rf);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.rt,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.rd)}
    const R=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,2*y,0,1]);gl.bindFramebuffer(gl.FRAMEBUFFER,this.rf);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    this.pass(S,M4.mul(M4.mul(proj,view),R),[eye[0],2*y-eye[1],eye[2]],{clip:y+.015});gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
}
