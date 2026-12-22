// Small WebGL2 renderer: one vertex layout, one lit shader with procedural materials, a sky and a shadow map.
const M4={
 persp(f,a,n,r){const t=1/Math.tan(f/2);return[t/a,0,0,0, 0,t,0,0, 0,0,(r+n)/(n-r),-1, 0,0,2*r*n/(n-r),0]},
 ortho(s,n,f){return[1/s,0,0,0, 0,1/s,0,0, 0,0,2/(n-f),0, 0,0,(f+n)/(n-f),1]},
 look(e,c,up=[0,1,0]){const z=V.norm(V.sub(e,c)),x=V.norm(V.cross(up,z)),y=V.cross(z,x);
  return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]},
 mul(a,b){const o=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o},
 inv(m){const[a,b,c,d,e,f,g,h,i,j,k,l,n,o,p,q]=m,A=a*f-b*e,B=a*g-c*e,C=a*h-d*e,D=b*g-c*f,E=b*h-d*f,F=c*h-d*g,G=i*o-j*n,H=i*p-k*n,I=i*q-l*n,J=j*p-k*o,K=j*q-l*o,L=k*q-l*p,t=1/(A*L-B*K+C*J+D*I-E*H+F*G);
  return[(f*L-g*K+h*J)*t,(c*K-b*L-d*J)*t,(o*F-p*E+q*D)*t,(k*E-j*F-l*D)*t,(g*I-e*L-h*H)*t,(a*L-c*I+d*H)*t,(p*C-n*F-q*B)*t,(i*F-k*C+l*B)*t,(e*K-f*I+h*G)*t,(b*I-a*K-d*G)*t,(n*E-o*C+q*A)*t,(j*C-i*E-l*A)*t,(f*H-e*J-g*G)*t,(a*J-b*H+c*G)*t,(o*B-n*D-p*A)*t,(i*D-j*B+k*A)*t]},
 app(m,v){const o=[0,0,0,0];for(let i=0;i<4;i++)o[i]=m[i]*v[0]+m[4+i]*v[1]+m[8+i]*v[2]+m[12+i];return o}
};
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 norm(a){const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},mix:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)};

// Geometry collector. swap exchanges x and z, so one tower routine serves both orientations.
class Geo{
 constructor(){this.v=[];this.i=[];this.o=[0,0,0];this.swap=false}
 vert(p,n,u,c,m){const o=this.o;let x=p[0],z=p[2],nx=n[0],nz=n[2];if(this.swap){[x,z]=[z,x];[nx,nz]=[nz,nx]}
  this.v.push(x+o[0],p[1]+o[1],z+o[2],nx,n[1],nz,u[0],u[1],c[0],c[1],c[2],c[3]||0,m);return this.v.length/13-1}
 quad(a,b,c,d,n,uv,col,m){const k=[a,b,c,d].map((p,j)=>this.vert(p,n,uv[j],col,m));this.i.push(k[0],k[1],k[2],k[0],k[2],k[3])}
 // faces: string of letters to emit (x X y Y z Z = min/max sides)
 box(x0,y0,z0,x1,y1,z1,c,m=0,f='xXyYzZ'){
  if(x0>x1)[x0,x1]=[x1,x0];if(z0>z1)[z0,z1]=[z1,z0];
  const q=(a,b,cc,d,n,u)=>this.quad(a,b,cc,d,n,u,c,m);
  if(f.includes('z'))q([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);
  if(f.includes('Z'))q([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);
  if(f.includes('x'))q([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],[[z0,y0],[z1,y0],[z1,y1],[z0,y1]]);
  if(f.includes('X'))q([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[1,0,0],[[z0,y0],[z1,y0],[z1,y1],[z0,y1]]);
  if(f.includes('Y'))q([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0],[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
  if(f.includes('y'))q([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]);
 }
 cyl(x,y0,z,y1,r0,r1,c,m=0,n=14,sz=1){const P=(a,y,r)=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r*sz];
  for(let k=0;k<n;k++){const a=k/n*6.2832,b=(k+1)/n*6.2832,na=[Math.cos(a),.15,Math.sin(a)],nb=[Math.cos(b),.15,Math.sin(b)];
   const i=[this.vert(P(a,y0,r0),na,[a*r0,y0],c,m),this.vert(P(b,y0,r0),nb,[b*r0,y0],c,m),this.vert(P(b,y1,r1),nb,[b*r0,y1],c,m),this.vert(P(a,y1,r1),na,[a*r0,y1],c,m)];
   this.i.push(i[0],i[1],i[2],i[0],i[2],i[3]);
   const t=[this.vert([x,y1,z],[0,1,0],[x,z],c,m),this.vert(P(a,y1,r1),[0,1,0],[x,z],c,m),this.vert(P(b,y1,r1),[0,1,0],[x,z],c,m)];this.i.push(...t)}}
 blob(x,y,z,rx,ry,c,m,seed=0){const n=9,h=6,id=[];for(let j=0;j<=h;j++)for(let k=0;k<=n;k++){const a=k/n*6.2832,b=j/h*Math.PI,w=1+.16*Math.sin(a*3+j*2.1+seed)*Math.sin(b),d=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];
   id.push(this.vert([x+d[0]*rx*w,y+d[1]*ry*w,z+d[2]*rx*w],d,[a,b],c,m))}
  for(let j=0;j<h;j++)for(let k=0;k<n;k++){const p=j*(n+1)+k;this.i.push(id[p],id[p+1],id[p+n+2],id[p],id[p+n+2],id[p+n+1])}}
}

const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aC;layout(location=4)in float aM;layout(location=5)in vec4 aI;layout(location=6)in float aR;
uniform mat4 uVP,uSM;uniform vec3 uOff;
out vec3 vP,vN;out vec2 vU;out vec4 vC,vS;flat out float vM;flat out float vR;
void main(){float c=cos(aR),s=sin(aR);vec3 p=aP*aI.w;p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c)+aI.xyz+uOff;
 vN=vec3(aN.x*c-aN.z*s,aN.y,aN.x*s+aN.z*c);vP=p;vU=aU;vC=aC;vM=aM;vR=aR;vS=uSM*vec4(p,1.);gl_Position=uVP*vec4(p,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vP,vN;in vec2 vU;in vec4 vC,vS;flat in float vM;flat in float vR;out vec4 O;
uniform vec3 uEye,uSun,uSunC,uSkyC,uGndC,uFogC,uZen;uniform float uNight,uFog,uPlan,uTime,uIn,uExp;
uniform sampler2D uTex,uTex2;uniform sampler2DShadow uSh;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float bx(vec2 p,vec2 a,vec2 b){vec2 w=fwidth(p)*.8+1e-4;vec2 s=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return s.x*s.y;}
float shadow(){vec3 q=vS.xyz/vS.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float t=1./float(textureSize(uSh,0).x),r=0.;q.z-=.0009;
 for(int i=0;i<4;i++)r+=texture(uSh,vec3(q.xy+(vec2(i&1,i>>1)-.5)*1.7*t,q.z));return r*.25;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 sky(vec3 d){float h=max(d.y,0.);return mix(uFogC,uZen,pow(h,.45))+uSunC*.12*pow(max(dot(d,uSun),0.),24.);}
void main(){
 int m=int(vM+.5);vec3 n=normalize(vN),c=lin(vC.rgb),e=vec3(0);vec3 V=normalize(uEye-vP);float a=1.,gl=0.,sp=0.,wrap=0.;
 if(m==0&&vC.a>.9)c=mix(vec3(.55,.50,.43),c,min(uNight*1.3,1.));
 if(m==14){O=vec4(pow(c,vec3(1./2.2)),vC.a);return;}
 if(m==1||m==2||m==16){
  vec2 u=vU;float fh=3.2,cw=m==1?2.55:(m==2?1.9:3.2);u.y-=9.;if(m==16){u.y=vU.y;fh=4.2;}
  vec2 id=vec2(floor(u.x/cw),floor(u.y/fh)),f=vec2(fract(u.x/cw)*cw,fract(u.y/fh)*fh);
  float w=m==1?bx(f,vec2(.32,.12),vec2(cw-.32,2.35)):(m==2?bx(f,vec2(.45,.35),vec2(cw-.45,2.55)):bx(f,vec2(.08,.1),vec2(cw-.08,3.5)));
  float mul=m==16?0.:bx(f,vec2(cw*.5-.05,0.),vec2(cw*.5+.05,3.));if(m==2)mul=0.;
  float r=h1(id+floor(vP.xz*.02)+7.3*n.xz);w*=1.-mul*.8;
  if(m==2){float k=mod(id.x,3.);if(k<.5)c*=.94;}
  float lit=step(1.-(m==16?.95:.46),r)*w;vec3 warm=mix(vec3(1.,.62,.28),vec3(1.,.82,.58),h1(id+3.1));
  e=warm*lit*uNight*(m==16?1.5:.55+.9*h1(id*1.7))*(.65+.35*smoothstep(0.,2.4,f.y));
  c=mix(c*(.93+.07*ns(vU*2.)),vec3(.035,.05,.07),w);gl=w;
 }else if(m==3){vec2 g=vec2(fract(vU.x/3.4)*3.4,fract((vU.y-9.)/3.2)*3.2);float l=max(1.-smoothstep(.02,.05+fwidth(vU.x),g.x),1.-smoothstep(.02,.05+fwidth(vU.y),g.y));
  c*=(.86+.2*ns(vU*.7)*ns(vU*3.)+.06*h1(floor(vec2(vU.x/3.4,vU.y/3.2))))*(1.-.22*l);
 }else if(m==4){vec3 t=lin(texture(uTex,vU).rgb);float wt=smoothstep(.05,.2,t.b-t.r)*smoothstep(-.02,.06,t.b-t.g);vec2 ed=min(vU,1.-vU)*vec2(178.,261.);float k=smoothstep(0.,9.,min(ed.x,ed.y)+4.*ns(vP.xz*.2)-3.);
  vec3 o=mix(vec3(.105,.13,.045),vec3(.17,.16,.075),ns(vP.xz*.06));if(vP.z>126.)k=1.;c=mix(o,t*1.15,k);gl=wt*.8;
 }else if(m==5){c*=.62+.75*ns(vU*7.+vR*9.);c*=.8+.4*fract(vR*3.7);wrap=.45;
 }else if(m==17){float x=abs(vU.x);if(x>.14&&fract(vU.y*13.+x*.9)>.66)discard;c*=.7+.5*fract(vR*5.3);wrap=.5;
 }else if(m==10){float d=ns(vP.xz*.012)*.6+ns(vP.xz*.05)*.4;c=mix(vec3(.105,.13,.045),vec3(.23,.19,.10),smoothstep(.3,.75,d+smoothstep(200.,600.,length(vP.xz))*.35));
 }else if(m==12){c*=.9+.2*ns(vP.xz*.8);float l=bx(vec2(fract(vU.x/12.)*12.,abs(vU.y)),vec2(0.,4.9),vec2(6.,5.15))+bx(vec2(.5,abs(vU.y)),vec2(0.,11.2),vec2(1.,11.4));c=mix(c,vec3(.75),clamp(l,0.,1.));
 }else if(m==11){float s=smoothstep(.35,.5,abs(fract(vU.x/.55)-.5)*2.);c*=mix(1.,.25,s);
 }else if(m==6){vec3 t=texture(uTex,vU).rgb;if(t.r<.25)discard;
  float pw=.16;vec2 q=vP.xz;float row=floor(q.y/pw),off=h1(vec2(row,3.))*2.;vec2 id=vec2(floor((q.x+off)/1.5),row);
  vec3 wd=mix(vec3(.23,.155,.095),vec3(.37,.26,.165),h1(id))*(.8+.35*ns(vec2(q.x*2.+id.y*9.,q.y*38.)));
  vec2 j=vec2(fract((q.x+off)/1.5)*1.5,fract(q.y/pw)*pw);float fw=fwidth(q.y)+fwidth(q.x);wd*=1.-.45*(1.-smoothstep(.002,.006+fw,min(j.x,j.y)));
  float ts=t.r>.9?.6:.45;vec2 tq=fract(q/ts)*ts;vec3 tl=(t.r>.9?vec3(.34,.36,.38):vec3(.30,.29,.27))*(.88+.2*ns(q*3.));tl*=1.-.35*(1.-smoothstep(.004,.008+fw,min(tq.x,tq.y)));
  c=t.r<.65?wd:tl;gl=t.r<.65?.10:.16;if(uPlan>.5){c=lin(texture(uTex2,vU).rgb)*.9;gl=0.;}c*=mix(1.,t.g,.75);
 }else if(m==8){c*=.72+.45*ns(vec2(vU.x*1.6,vU.y*1.6)*vec2(3.,26.))+.12*ns(vU*2.);
 }else if(m==7){c*=.86+.22*ns(vU*60.)+.08*ns(vU*6.);
 }else if(m==18){float v1=ns(vU*1.3+ns(vU*3.)*1.5);c*=.8+.3*v1;c+=.25*smoothstep(.02,.0,abs(v1-.5));gl=.25;
 }else if(m==19){c*=.96+.06*ns(vU*1.7);float ao=min(vU.y/.35,1.)*min((2.8-vU.y)/.35,1.);c*=.82+.18*clamp(ao,0.,1.);
 }else if(m==9){vec3 R=reflect(-V,n);float f=.08+.6*pow(1.-abs(dot(n,V)),4.);vec3 r=mix(c,sky(R),.6);r=r/(1.+r*.35);O=vec4(pow(r,vec3(1./2.2)),vC.a+f*.5);return;
 }else if(m==13){float k=pow(max(1.-abs(vU.x),0.),2.2);O=vec4(vec3(1.,.62,.3),k*uNight*.55);return;
 }else if(m==15){float t=texture(uTex2,vU).a;O=vec4(mix(vec3(.12,.11,.1),vec3(1.,.8,.5),uNight),t);return;}
 float nl=dot(n,uSun);nl=max((nl+wrap)/(1.+wrap),0.);float s=nl>0.?shadow():0.;
 vec3 amb=mix(uGndC,uSkyC,n.y*.5+.5);if(m!=6&&uIn>.5)amb*=mix(1.,.94+.06*n.x+.05*n.z,1.);
 vec3 L=amb+uSunC*nl*s;vec3 col=c*L+e+c*vC.a*(m==0?uNight*6.:0.);
 if(gl>0.){vec3 R=reflect(-V,n);float f=.06+.85*pow(1.-max(dot(n,V),0.),5.);col+=sky(R)*f*gl*(uIn>.5?.6:1.)*(1.-.45*uNight);col+=uSunC*s*pow(max(dot(R,uSun),0.),120.)*gl*.8;}
 float d=length(uEye-vP);float fg=1.-exp(-pow(d*uFog,1.6));col=mix(col,uFogC,fg);
 col*=uExp;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);O=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}`;
const SKY_VS=`#version 300 es
out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(q,.99999,1.);}`;
const SKY_FS=`#version 300 es
precision highp float;in vec2 q;out vec4 O;uniform mat4 uInv;uniform vec3 uSun,uSunC,uFogC,uZen;uniform float uNight,uStudio,uExp;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
void main(){if(uStudio>.5){float d=length(q-vec2(0.,.1));O=vec4(mix(vec3(.93,.92,.89),vec3(.74,.73,.69),smoothstep(.1,1.6,d)),1.);return;}
 vec4 a=uInv*vec4(q,-1.,1.),b=uInv*vec4(q,1.,1.);vec3 d=normalize(b.xyz/b.w-a.xyz/a.w);float h=max(d.y,0.);
 vec3 c=mix(uFogC,uZen,pow(h,.45));float s=max(dot(d,uSun),0.);c+=uSunC*(.12*pow(s,10.)+.5*pow(s,900.)*(1.-uNight));
 vec2 p=d.xz/(h+.12);float cl=ns(p*1.3)*.5+ns(p*3.1)*.3+ns(p*7.)*.2;c=mix(c,mix(uFogC*1.15,vec3(1.),.25*(1.-uNight)),smoothstep(.5,.85,cl)*smoothstep(.02,.25,h)*.45);
 if(uNight>.8){vec2 g=floor(d.xz/(h+.3)*90.);c+=step(.9965,h1(g))*.35*h;}
 c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);O=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const SH_FS=`#version 300 es
precision mediump float;in vec2 vU;flat in float vM;void main(){int m=int(vM+.5);if(m==17&&abs(vU.x)>.14&&fract(vU.y*13.+abs(vU.x)*.9)>.66)discard;}`;

class GL{
 constructor(cv){const g=this.g=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!g)throw Error('webgl');this.cv=cv;
  this.p=this.prog(VS,FS);this.s=this.prog(SKY_VS,SKY_FS);this.d=this.prog(VS,SH_FS);this.vao0=g.createVertexArray();
  const z=this.sz=2048;this.sh=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.sh);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,z,z,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
  for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(g.TEXTURE_2D,k,v);
  this.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,this.sh,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.bindFramebuffer(g.FRAMEBUFFER,null);
  this.white=this.tex(null)}
 prog(v,f){const g=this.g,p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));p.u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(p,i);p.u[a.name]=[g.getUniformLocation(p,a.name),a.type]}return p}
 set(p,o){const g=this.g;for(const k in o){const u=p.u[k];if(!u)continue;const v=o[k],l=u[0];if(u[1]==g.FLOAT_MAT4)g.uniformMatrix4fv(l,false,v);else if(u[1]==g.FLOAT_VEC3)g.uniform3fv(l,v);else if(u[1]==g.FLOAT)g.uniform1f(l,v);else g.uniform1i(l,v)}}
 tex(im,near){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);if(im)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  if(im&&!near){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const x=g.getExtension('EXT_texture_filter_anisotropic');if(x)g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8)}
  else{g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,near?g.NEAREST:g.LINEAR)}return t}
 mesh(geo,o={}){const g=this.g,vao=g.createVertexArray();g.bindVertexArray(vao);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(geo.v),g.STATIC_DRAW);
  let f=0;[3,3,2,4,1].forEach((n,k)=>{g.enableVertexAttribArray(k);g.vertexAttribPointer(k,n,g.FLOAT,false,52,f);f+=n*4});
  const bufs=[b];let inst=0;if(o.inst){const q=g.createBuffer();bufs.push(q);g.bindBuffer(g.ARRAY_BUFFER,q);g.bufferData(g.ARRAY_BUFFER,new Float32Array(o.inst),g.STATIC_DRAW);inst=o.inst.length/5;
   g.enableVertexAttribArray(5);g.vertexAttribPointer(5,4,g.FLOAT,false,20,0);g.vertexAttribDivisor(5,1);g.enableVertexAttribArray(6);g.vertexAttribPointer(6,1,g.FLOAT,false,20,16);g.vertexAttribDivisor(6,1)}
  const e=g.createBuffer();bufs.push(e);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(geo.i),g.STATIC_DRAW);g.bindVertexArray(null);
  return{vao,bufs,n:geo.i.length,cnt:inst,t:o.t,t2:o.t2,blend:o.blend,cast:o.cast!==false&&!o.blend,off:o.off}}
 free(m){const g=this.g;if(!m)return;m.bufs.forEach(b=>g.deleteBuffer(b));g.deleteVertexArray(m.vao)}
 draw(m){const g=this.g;g.bindVertexArray(m.vao);if(m.cnt)g.drawElementsInstanced(g.TRIANGLES,m.n,g.UNSIGNED_INT,0,m.cnt);else{g.vertexAttrib4f(5,0,0,0,1);g.vertexAttrib1f(6,0);g.drawElements(g.TRIANGLES,m.n,g.UNSIGNED_INT,0)}}
 shadow(ms,sun,c,r){const g=this.g;this.sm=M4.mul(M4.ortho(r,1,r*4),M4.look(V.add(c,V.mul(sun,r*2)),c));
  g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.viewport(0,0,this.sz,this.sz);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(2,4);g.useProgram(this.d);this.set(this.d,{uVP:this.sm,uSM:this.sm,uOff:[0,0,0]});
  for(const m of ms)if(m.cast)this.draw(m);g.disable(g.POLYGON_OFFSET_FILL);g.bindFramebuffer(g.FRAMEBUFFER,null)}
 frame(ms,env,P,Vw,eye,vp){const g=this.g,VP=M4.mul(P,Vw);g.viewport(...vp);g.depthMask(true);g.disable(g.BLEND);
  if(env.first!==false){g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)}
  const U={...env,uVP:VP,uSM:this.sm,uEye:eye,uTex:0,uTex2:1,uSh:2,uInv:M4.inv(VP)};
  g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.useProgram(this.p);this.set(this.p,U);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.sh);
  const one=m=>{g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,m.t||this.white);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,m.t2||this.white);this.set(this.p,{uOff:m.off||[0,0,0]});this.draw(m)};
  for(const m of ms)if(!m.blend)one(m);
  g.useProgram(this.s);this.set(this.s,U);g.bindVertexArray(this.vao0);g.drawArrays(g.TRIANGLES,0,3);
  g.useProgram(this.p);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);for(const m of ms)if(m.blend)one(m);g.depthMask(true)}
}
