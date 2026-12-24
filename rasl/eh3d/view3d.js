// Erbil Hills 3D: WebGL2 renderer, camera, guided tour and controls. Needs models.js and site.js.
(()=>{
const $=i=>document.getElementById(i),stage=$('stage'),cv=$('g3'),lb=$('lb'),lx=lb.getContext('2d');
/* phones: smaller pictures; if the phone still runs out of graphics memory the page starts once more in its light form */
const LITE=/[?&]lite=1/.test(location.search),PHONE=matchMedia('(max-width:800px),(pointer:coarse)').matches,again=()=>{if(LITE){stage.classList.add('nogl');return}const u=new URL(location.href);u.searchParams.set('lite','1');location.replace(u)};
const gl=cv.getContext('webgl2',{antialias:!LITE,stencil:true,powerPreference:'high-performance'});
if(!gl){stage.classList.add('nogl');return}
const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in float m;layout(location=4)in vec4 a;layout(location=5)in vec4 b;layout(location=6)in vec4 e;
uniform mat4 uVP,uSM;uniform float uT;uniform vec4 uFlat;uniform vec3 uRt,uUp;uniform sampler2D uB;out vec3 vN,vC,vW,vL;out vec4 vS;flat out int vM;flat out float vI;flat out vec3 vT;
const int PA[9]=int[9](0,1,2,2,4,2,6,5,7);const int PB[9]=int[9](1,2,3,4,5,6,7,8,8);
const vec3 SH[8]=vec3[8](vec3(.93,.93,.91),vec3(.12,.20,.38),vec3(.52,.68,.84),vec3(.62,.12,.14),vec3(.10,.36,.26),vec3(.86,.34,.16),vec3(.22,.23,.26),vec3(.92,.80,.42));
const vec3 TR[4]=vec3[4](vec3(.80,.74,.62),vec3(.90,.89,.86),vec3(.16,.20,.30),vec3(.44,.45,.47));
vec4 bone(int f,float t,int k,int i){return mix(texelFetch(uB,ivec2(k*3+i,f),0),texelFetch(uB,ivec2(k*3+i,f+1),0),t);}
void main(){float s=sin(a.w),k=cos(a.w);vM=int(m+.5);vC=c;vT=b.yzw;vec3 P=p,Q=n,add=vec3(0.);vI=fract(a.x*.137+a.z*.311);bool card=vM>=30&&vM<44;
 if(vM==23){float t=fract(uT*(.40+.1*c.b)+c.r),g=c.g*6.2832,v=.10+c.b*.95;P=vec3(cos(g)*v*2.3*t,(2.0+2.6*(1.-c.b)+1.1*fract(c.b*37.))*4.*t*(1.-t)+.2,sin(g)*v*2.3*t);add=(uRt*p.x+uUp*p.y)*(.030+.075*t)*b.x;vC=vec3(p.xy,t);}
 else if(vM==29){if(b.w<1.5){float fr=mod(uT+b.w*9.,9.)*30.,ft=fract(fr),w=e.y/255.;int f=int(fr),j=int(e.x+.5);vec4 R0=mix(bone(f,ft,PA[j],0),bone(f,ft,PB[j],0),w),R1=mix(bone(f,ft,PA[j],1),bone(f,ft,PB[j],1),w),R2=mix(bone(f,ft,PA[j],2),bone(f,ft,PB[j],2),w);vec4 h=vec4(p,1.);P=vec3(dot(R0,h),dot(R1,h),dot(R2,h));Q=vec3(dot(R0.xyz,n),dot(R1.xyz,n),dot(R2.xyz,n));}
  else if(b.w<2.5){float w=sin(uT*.7+b.z*20.);P.x+=w*.010*p.y;P.z+=sin(uT*.5+b.z*9.)*.006*p.y;}
  float z=b.z+(b.w>2.5&&p.x>0.?.37:0.);if(abs(e.z-1.)<.3)vC=SH[int(fract(z*3.7)*7.99)];else if(abs(e.z-2.)<.3)vC=TR[int(fract(z*5.3)*3.99)];else if(abs(e.z-3.)<.3&&fract(z*9.1)<.4)vC=SH[int(fract(z*3.7)*7.99)]*.9;}
 else if(vM==28)P.z+=sin(p.x*7.-uT*7.+a.x)*.10*p.x*1.4;
 else if(vM==25)P.y+=(sin(uT*7.+a.w*3.+a.x*.05)*abs(p.x)*.55-.05*abs(p.x));
 vec3 q=P*b.x;q=vec3(q.x*k+q.z*s,q.y,-q.x*s+q.z*k)+a.xyz+add;if(card){float g=max(0.,p.y),w=sin(uT*1.15+a.x*.13+a.z*.09);q.xz+=(vec2(.8,.6)*(w*.6+.35)+vec2(sin(uT*2.3+q.x*1.7+p.y),cos(uT*2.6+q.z*1.5+p.y))*.32)*min(.30,.0045*g*g+.022*min(g,1.));}
 if(uFlat.w>.5){q.xz-=uFlat.xy*q.y;q.y=.05;}
 vL=p;vW=q;vN=vec3(Q.x*k+Q.z*s,Q.y,-Q.x*s+Q.z*k);if(vM==0||vM==3||vM==7||vM==47)vC*=b.yzw;vS=uSM*vec4(q+vN*(card?.45:.12),1.);gl_Position=uVP*vec4(q,1.);}`;
const SKY=`
uniform vec3 uSun,uSunC,uTop,uHor,uAmb;uniform float uNight,uT;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.7);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ns(p);p=p*2.03+7.1;a*=.5;}return v;}
vec3 sky(vec3 d,bool full){float y=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(y,.45));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,350.)*3.+pow(s,8.)*.12)*(1.-uNight*.7);
 if(full){vec2 q=d.xz/(y+.12);float k=smoothstep(.48,.85,fbm(q*1.1+uT*.012));c=mix(c,mix(uSunC*.36+uHor*.55,vec3(.10,.13,.2),uNight),k*.65*smoothstep(.0,.25,y));
  if(uNight>.4){vec2 g=d.xz/(d.y+.4)*130.;float r=h2(floor(g));c+=vec3(step(.9965,r))*smoothstep(.45,.1,length(fract(g)-.5))*uNight*.8;}
  float az=atan(d.z,d.x),mt=.022+.05*fbm(vec2(az*3.,2.))*smoothstep(-.4,1.,-d.z),m2=.012+.035*fbm(vec2(az*6.,9.));
  c=mix(c,mix(uHor,uTop*.55+vec3(.08,.07,.09)*(1.-uNight),.45),smoothstep(.002,-.002,d.y-mt));c=mix(c,mix(uHor,uTop*.4+vec3(.10,.09,.08)*(1.-uNight),.5),smoothstep(.002,-.002,d.y-m2)*.7);}
 return c;}
float wv(vec2 p,float k){return ns(p*.16+uT*vec2(.20,.09))*.5+ns(p*.46-uT*vec2(.22,.30))*.32+ns(p*1.5+uT*vec2(.55,-.35))*.18*k+.09*(1.-k);}
vec3 tone(vec3 x){x*=1.05;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);return pow(clamp(x,0.,1.),vec3(1./2.2));}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vN,vC,vW,vL;in vec4 vS;flat in int vM;flat in float vI;flat in vec3 vT;out vec4 o;
uniform vec3 uEye;uniform float uClip,uFog,uTx;uniform sampler2D uG,uPlan,uL,uN,uRef;uniform float uRefl,uRO,uFl;uniform vec2 uRes;uniform sampler2DShadow uShadow;`+SKY+`
float shadow(){vec3 s=vS.xyz/vS.w*.5+.5;if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))||s.z>1.)return 1.;float r=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)r+=texture(uShadow,vec3(s.xy+vec2(i,j)*uTx,s.z-.0006));return r/9.;}
float ln(float x,float w){float f=fwidth(x);x=abs(fract(x-.5)-.5);return (1.-smoothstep(w,w+f*1.5,x))*clamp(1.4-f*2.2,0.,1.);}
void main(){
 if(vL.y>uClip)discard;if(uRefl>.5&&vW.y<.03)discard;if(uFl>.5){o=vec4(.012,.03,.012,.50*(1.-uNight*.75));return;}
 vec3 N=normalize(vN),V=normalize(uEye-vW),c=vC;bool back=!gl_FrontFacing;float D=length(uEye-vW);
 vec3 aN=abs(N);vec2 u=aN.y>.6?vL.xz:(abs(vN.x)>abs(vN.z)&&true)?vL.zy:vL.xy;
 if(vM!=20&&vM!=21&&aN.y<=.6){vec3 dx=dFdx(vL),dy=dFdy(vL);vec3 ln3=abs(normalize(cross(dx,dy)));u=ln3.x>ln3.z?vL.zy:vL.xy;}
 float sp=0.,gls=0.,em=0.,ao=1.,al=1.,rf=0.,leaf=0.;vec3 rc=vec3(0.);
 if(back&&uClip<90.){N=-N;c=vec3(.80,.77,.72);}
 else if(vM==20){vec2 t=vec2(vW.x/1.28+595.,vW.z/1.28+480.);vec2 q=vec2(t.x/1190.,(t.y-15.)/905.);float far=smoothstep(0.,.06,max(max(-q.x,q.x-1.),max(-q.y,q.y-1.)));
   vec3 st=mix(vec3(.38,.31,.19),vec3(.27,.26,.13),ns(vW.xz*.004)+.2*ns(vW.xz*.03));vec3 tx=pow(texture(uG,clamp(q,.001,.999)).rgb,vec3(2.35))*.92;float w=smoothstep(.06,.22,tx.b-tx.r)*(1.-far);
   c=mix(tx,st,far);float gr=smoothstep(.0,.12,c.g-max(c.r,c.b));c*=1.+(ns(vW.xz*1.7)-.5)*.35*smoothstep(400.,40.,D)+(ns(vW.xz*.12)-.5)*.2*gr;
   if(w<.6){float fw=smoothstep(.20,.34,tx.g-tx.b)*(1.-far),k3=smoothstep(75.,10.,D),d1=texture(uN,vW.xz*mix(.42,.95,fw)).b,d2=texture(uN,vW.xz*.093+.3).b;c*=mix(1.,(.42+1.16*d1),k3*mix(1.,.5,fw)*gr)*mix(1.,.74+.52*d2,smoothstep(420.,60.,D)*gr);if(gr<.4)c*=mix(1.,.80+.4*ns(vW.xz*22.),smoothstep(35.,6.,D));}
   if(w>.01){vec2 p=vW.xz;vec2 n1=texture(uN,p*.105+uT*vec2(.017,.011)).rg-.5,n2=texture(uN,p.yx*.235-uT*vec2(.021,.030)).rg-.5,n3=texture(uN,p*.036+uT*vec2(-.006,.008)).rg-.5;vec2 g=(n1*.75+n2.yx*.62*smoothstep(120.,8.,D)+n3*.55);
    N=normalize(vec3(g.x*.24,1.,g.y*.24));float dp=smoothstep(.13,.02,tx.g),nv=max(dot(N,V),.0),fr=.035+.965*pow(1.-nv,5.);vec3 body=mix(vec3(.060,.150,.120),vec3(.006,.072,.078),dp)*(1.+.55*dot(g,normalize(uSun.xz)))+vec3(.02,.05,.045)*smoothstep(.16,.5,g.x+g.y)*.6;
    float edge=w*(1.-w)*4.;body=mix(body,vec3(.20,.19,.14),edge*.55);c=mix(c,body,min(1.,w*1.35));sp=w*1.4;rf=clamp(fr*1.25+.06,0.,.92)*w;vec3 R1=reflect(-V,N);R1.y=abs(R1.y)+.02;rc=tone(sky(normalize(R1),false));
    if(uRO>.5){vec2 q=gl_FragCoord.xy/uRes+vec2(g.x,g.y*1.4)*mix(.060,.014,smoothstep(8.,140.,D));rc=texture(uRef,clamp(q,.002,.998)).rgb;}}}
 else if(vM==21){vec4 t=texture(uPlan,vC.xy);if(vC.z>.5&&min(t.r,min(t.g,t.b))>.9)discard;o=vec4(t.rgb*(mix(1.,.8,uNight)),1.);return;}
 else if(vM==1){float f=fract(u.x/.16),w=fwidth(u.x/.16);c*=mix(mix(.28,1.15,smoothstep(.0,.12,f)*smoothstep(.72,.6,f)),.72,clamp(w*1.2-.2,0.,1.))*(.85+.3*ns(vec2(floor(u.x/.16)*3.,u.y*.8)));}
 else if(vM==2||vM==10){vec2 g=vM==2?vec2(u.x/1.45,u.y/9.):vec2(u.x/.48,u.y/.56);float k=max(ln(g.x,vM==2?.025:.05),ln(g.y,.05));float room=h2(floor(vec2(u.x/1.45,vL.y/3.9))+floor(vI*91.));
   float cur=.55+.45*sin(u.x*22.)*smoothstep(60.,20.,D);vec3 inr=mix(vec3(.06,.07,.075),vec3(.34,.29,.22)*cur,step(.45,room)*.6);c=mix(inr,vM==2?vec3(.025):vec3(.80,.78,.74),k);gls=(1.-k)*.55;sp=(1.-k);em=(1.-k)*uNight*step(.22,room)*(.55+.6*room)*(vM==2?.8+.2*cur:1.);}
 else if(vM==3){vec2 g=vec2(u.x/1.2+floor(u.y/.6)*.5,u.y/.6);c*=(.92+.14*ns(u*2.3)+.05*h2(floor(g)))*(1.-.13*max(ln(g.x,.006),ln(g.y,.01)));}
 else if(vM==4){vec2 g=vec2(u.x/.24+floor(u.y/.08)*.5,u.y/.08);float k=max(ln(g.x,.05),ln(g.y,.09));c*=.78+.45*h2(floor(g))*smoothstep(90.,30.,D)+.2*step(90.,D);c=mix(c,vec3(.55,.48,.42),k*.7);}
 else if(vM==5){vec2 g=vec2(vL.x/.5+floor(vL.y/.3)*.5+vL.z/.5,vL.y/.3);c*=.8+.35*h2(floor(g))*smoothstep(120.,40.,D);c*=1.-.35*ln(g.y,.06);sp=.15;}
 else if(vM==6){vec2 r=vL.xz*1.3;float ca=ns(r*2.+uT*.5)*ns(r*2.3-uT*.4);c=c*c*1.2+vec3(.25,.5,.5)*pow(ca,2.)*1.6;N=normalize(vec3((ns(r+uT*.6)-.5)*.10,1.,(ns(r.yx-uT*.5)-.5)*.10));gls=.35;sp=1.;em=uNight*.0;c+=uNight*vec3(.0,.35,.42);}
 else if(vM==7){float q=ns(vL.xz*4.+vL.y*5.)*.6+ns(vL.xy*9.)*.4;c*=(.55+.9*q)*(.85+.4*vI);ao=.55+.45*smoothstep(-.6,.7,N.y);if(vC.g>vC.r)c.r*=.8+.7*vI;}
 else if(vM==8){vec2 g=vL.xz/vec2(1.2,.6);g.x+=floor(g.y)*.5;c*=(.93+.1*h2(floor(g)))*(1.-.28*max(ln(g.x,.012),ln(g.y,.02)));}
 else if(vM==9){c*=.7+.55*ns(vL.xz*3.5)*smoothstep(150.,30.,D)+.25*ns(vL.xz*.6);}
 else if(vM==11){em=mix(.35,2.2,uNight);}
 else if(vM==12){float q=abs(fbm(u*vec2(.7,.5)+fbm(u*1.3))-.5);c*=.9+.3*ns(u*.8);c=mix(c,vec3(.55,.5,.46),smoothstep(.02,.0,q)*.45);sp=.35;gls=.05;}
 else if(vM==13){float g=(aN.y>.6?vL.x:vL.y)/.18;c*=(.8+.35*h2(vec2(floor(g),3.)))*(1.-.5*ln(g,.05));if(vN.y<-.5)em=.10+uNight*.5;}
 else if(vM==14){gls=.5;sp=.6;al=.34;}
 else if(vM==15){gls=.18;sp=1.;}
 else if(vM==22){vec2 q=vL.xz/vec2(1.05,1.7);if(length(vL.xz)<.55)q=vL.xz/vec2(.4,.35);o=vec4(.02,.05,.02,.45*smoothstep(1.,.35,length(q))*(1.-uNight*.6));if(o.a<.01)discard;return;}
 else if(vM==23){float q=max(0.,1.-dot(vC.xy,vC.xy));al=q*(.50-.30*vC.z);if(al<.01)discard;c=vec3(.96);N=vec3(0.,1.,0.);}
 else if(vM==24){float x=vC.x*18.+vC.z*31.,fl=ns(vec2(x*1.6,vC.y*3.2-uT*2.1)),f2=ns(vec2(x*4.5,vC.y*6.-uT*4.2)),f3=ns(vec2(x*.7,vC.y*1.3-uT*.9)),st=smoothstep(.34,.86,fl*.55+f2*.45+smoothstep(.45,.75,vC.y)*.26);c=mix(vec3(.30,.42,.40),vec3(.97),st);al=clamp(.55+.55*st-.22*smoothstep(.5,.2,f3),0.,.97);sp=.8;gls=.10*(1.-st);N=normalize(N+vec3((fl-.5)*.5,0.,(f2-.5)*.5));}
 else if(vM==46){vec2 q=vC.xy;float f=ns(vec2(q.x*26.,q.y*7.-uT*1.1))*.6+ns(vec2(q.x*60.,q.y*17.-uT*1.9))*.5;al=smoothstep(.35+q.y*.55,.95,f+.25*(1.-q.y))*smoothstep(0.,.1,q.x)*smoothstep(1.,.9,q.x)*(1.-q.y);c=vec3(.95);if(al<.01)discard;}
 else if(vM==47){float q=fbm(vL.xz*2.3+vL.y*3.1+vI*40.),h=ns(vL.xz*13.+vL.y*17.);c=mix(c,vec3(dot(c,vec3(.33))),.45)*(.55+.65*q+.28*h);c=mix(c,vec3(.24,.30,.13),smoothstep(.55,.8,fbm(vL.xz*1.6+vI*9.))*smoothstep(.2,.8,N.y)*.38);c*=.55+.45*smoothstep(.05,.45,vW.y);N=normalize(N+vec3(q-.5,0.,h-.5)*.7);}
 else if(vM==48||vM==49){vec2 q=vM==48?vW.xz*vec2(3.1,3.1):u*vec2(2.3,2.6);if(vM==48)q.x+=floor(q.y)*.5;vec2 id=floor(q),fq=fract(q);float d1=9.,d2=9.;vec2 best=id;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=vec2(i,j),j2=vec2(h2(id+g),h2(id+g+17.3))*(vM==48?.35:.8)+(vM==48?.32:.1),r=g+j2-fq;float dd=max(abs(r.x),abs(r.y))*.6+length(r)*.5;if(dd<d1){d2=d1;d1=dd;best=id+g;}else if(dd<d2)d2=dd;}
  float fd=smoothstep(60.,15.,D),jt=smoothstep(.02,.13,d2-d1),h=h2(best+3.);c*=mix(1.,(.72+.55*h)*(.45+.55*jt),fd);if(vM==49)c=mix(c,c*vec3(1.1,.93,.74),h2(best+9.));N=normalize(N+vec3(h-.5,0.,h2(best+5.)-.5)*.22*fd);sp=.12;}
 else if(vM==45){float t=atan(vL.z,vL.x);vec2 q=vec2(fract(t*.4775),fract(vL.y*.55));c=pow(textureLod(uL,vec2(.75,.375)+(q*.96+.02)*vec2(.25,.125),clamp(log2(D*.35),0.,5.)).rgb,vec3(.95))*1.25;c*=.8+.4*vI;ao=.55+.45*smoothstep(0.,1.2,vL.y);}
 else if(vM>=30&&vM<44){int k=vM-30;vec2 q=(vec2(float(k%4),float(k/4))+clamp(vC.xy,.004,.996))*vec2(.25,.125);float A=texture(uL,q+vec2(0.,.5)).r;if(A<mix(.45,.22,smoothstep(25.,220.,D)))discard;c=pow(texture(uL,q).rgb,vec3(1.30))*vT;if(k==3)c*=vec3(.84,.92,.86);if(k==9)c*=vec3(.70,.74,.62)*(.55+.45*vC.z);ao=vC.z;leaf=1.;}
 else if(vM==29){float w2=ns(vL.xy*90.)+ns(vL.zy*90.);c*=.94+.06*w2;}
 else if(vM==27||vM==26||vM==25||vM==28){}
 else c*=.96+.08*ns(u*1.5);
 c=vM==20?c:pow(c,vec3(1.75));
 if(leaf>.5)N=normalize(vN);
 float nl=leaf>.5?max((dot(N,uSun)+.35)/1.35,0.)*mix(.55,1.,ao):max(dot(N,uSun),0.),sh=nl>0.?shadow():0.;if(leaf>.5){sh=mix(.25,1.,sh);nl+=pow(max(dot(-V,uSun),0.),3.)*.55*ao;}
 float g=vM==20?1.:.62+.38*smoothstep(0.,2.4,vW.y);
 vec3 amb=uAmb*(mix(vec3(.62,.60,.52),vec3(1.),N.y*.5+.5))*g*ao;if(N.y<-.5)amb*=.8;
 if(vM==20||vM==9)c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),.20*(1.-rf));
 if(rf>0.){sh=max(sh,.0);amb*=1.2;}
 vec3 L=c*(amb+uSunC*nl*sh);
 vec3 R=reflect(-V,N);R.y=abs(R.y);float fr=pow(1.-max(dot(N,V),0.),5.);if(gls>0.)L=mix(L,sky(normalize(R),false),clamp(gls*(.35+fr*1.6),0.,.95));
 if(sp>0.)L+=uSunC*sp*pow(max(dot(normalize(V+uSun),N),0.),rf>0.?420.:vM==15?90.:220.)*sh*(rf>0.?5.:2.);
 L+=(vM==11?vec3(1.,.72,.36):vM==13?vC*vec3(1.,.8,.55):vec3(1.,.66,.32))*em;
 float f=1.-exp(-pow(D*uFog,1.6));L=mix(L,uHor*mix(1.,.8,uNight),f*smoothstep(-.02,.2,1.));vec3 T=tone(L);if(rf>0.)T=mix(T,rc,rf*(1.-f*.5));o=vec4(T,al);}`;
const compile=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
let main,depth,skyP;
try{main=compile(VS,FS);
depth=compile(`#version 300 es
layout(location=0)in vec3 p;layout(location=2)in vec3 c;layout(location=3)in float m;layout(location=4)in vec4 a;layout(location=5)in vec4 b;uniform mat4 uVP;out float y;out vec2 q;flat out int vM;void main(){float s=sin(a.w),k=cos(a.w);vec3 w=p*b.x;w=vec3(w.x*k+w.z*s,w.y,-w.x*s+w.z*k)+a.xyz;y=p.y;q=c.xy;vM=int(m+.5);gl_Position=uVP*vec4(w,1.);}`,`#version 300 es
precision highp float;in float y;in vec2 q;flat in int vM;uniform float uClip;uniform sampler2D uL;void main(){if(y>uClip||vM==14||(vM>21&&vM<30)||vM==46)discard;if(vM>=30&&vM<44){int k=vM-30;if(texture(uL,(vec2(float(k%4),float(k/4))+clamp(q,.004,.996))*vec2(.25,.125)+vec2(0.,.5)).r<.35)discard;}}`);
skyP=compile(`#version 300 es
in vec2 q;uniform vec3 uX,uY,uZ;out vec3 d;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);d=uZ+uX*p.x+uY*p.y;gl_Position=vec4(p,.99999,1.);}`,`#version 300 es
precision highp float;in vec3 d;out vec4 o;`+SKY+`void main(){vec3 v=normalize(d);o=vec4(tone(v.y<0.?uHor:sky(v,true)),1.);}`)}catch(e){console.error(e);stage.classList.add('nogl');return}

// ---- meshes
const upload=m=>{const last=[],rest=[];for(let i=0;i<m.v.length;i+=30)([14,23,24,46].includes(m.v[i+9])?last:rest).push(m.v.slice(i,i+30));const f=new Float32Array(rest.concat(last).flat()),n=f.length/10,buf=new ArrayBuffer(n*20),F=new Float32Array(buf),B=new Int8Array(buf),U=new Uint8Array(buf);
  for(let i=0;i<n;i++){F[i*5]=f[i*10];F[i*5+1]=f[i*10+1];F[i*5+2]=f[i*10+2];const o=i*20+12;for(let k=0;k<3;k++){B[o+k]=Math.round(f[i*10+3+k]*127);U[o+4+k]=Math.round(Math.min(1,f[i*10+6+k])*255)}U[o+7]=f[i*10+9]}
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);return{b,n}};
const inst=(mesh,list)=>{const d=new Float32Array(list.length*8);list.forEach((q,i)=>d.set([q.x,q.y||0,q.z,q.r||0,q.s||1,...(q.tint||[1,1,1])],i*8));const va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,mesh.b);
  const at=(l,s,t,nm,st,of,dv)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,t,nm,st,of);if(dv)gl.vertexAttribDivisor(l,1)};at(0,3,gl.FLOAT,false,20,0);at(1,3,gl.BYTE,true,20,12);at(2,3,gl.UNSIGNED_BYTE,true,20,16);at(3,1,gl.UNSIGNED_BYTE,false,20,19);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);at(4,4,gl.FLOAT,false,32,0,1);at(5,4,gl.FLOAT,false,32,16,1);if(mesh.e){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.e);at(6,4,gl.UNSIGNED_BYTE,false,4,0)}gl.bindVertexArray(null);return{va,n:mesh.n,k:list.length,b,d}};
const put=(m,i,x,y,z,r,s,t)=>{m.d.set(t?[x,y,z,r,s,...t]:[x,y,z,r,s],i*8)},push=m=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.d)};
// people.bin: indexed meshes with palette colours and bone weights, and the baked swing
let bin,binH,texL,texN,texB;const PAL=[[.80,.58,.45],[1,1,1],[1,1,1],[.93,.93,.92],[.34,.28,.25],[.95,.95,.94],[.15,.10,.07],[.95,.95,.95],[.18,.12,.09],[.66,.68,.71],[.08,.08,.09],[.05,.05,.06]];
function human(k){const h=binH,g=(q,T)=>new T(bin,h.o+h[k+q][0],h[k+q][1]),P=g('.p',Int16Array),N=g('.n',Int8Array),K=g('.c',Uint8Array),I=g('.t',Uint16Array),n=I.length,buf=new ArrayBuffer(n*20),F=new Float32Array(buf),B=new Int8Array(buf),U=new Uint8Array(buf),E=new Uint8Array(n*4);
  for(let j=0;j<n;j++){const i=I[j],o=j*20,q=PAL[K[i*3]];for(let a=0;a<3;a++){F[j*5+a]=P[i*3+a]/8192;B[o+12+a]=N[i*3+a];U[o+16+a]=q[a]*255}U[o+19]=MAT.person;E[j*4]=K[i*3+1];E[j*4+1]=K[i*3+2];E[j*4+2]={1:1,2:2,5:3}[K[i*3]]||0}
  const b=gl.createBuffer(),e=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,e);gl.bufferData(gl.ARRAY_BUFFER,E,gl.STATIC_DRAW);return{b,n,e}}
const pic=u=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=u});
async function assets(){const[a,b,c]=await Promise.all([pic('leaves.jpg'),pic('water.png'),Uint8Array.from(atob(PEOPLE),c=>c.charCodeAt(0)).buffer]);
  const tx=(im,wrap)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,wrap);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);return t};
  texL=tx(a,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,5);texN=tx(b,gl.REPEAT);const n=new DataView(c).getUint32(0,true);binH=JSON.parse(new TextDecoder().decode(new Uint8Array(c,4,n)));binH.o=0;bin=c.slice(4+n);
  texB=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texB);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,27,271,0,gl.RGBA,gl.FLOAT,new Float32Array(bin,binH.swing[0],binH.swing[1]));for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.NEAREST)}
// groups with a detailed and a light mesh; each frame keeps what the camera sees
const groups=[];
function group(near,far,list,R,o={}){const cap=Math.max(1,list.length),e=Array.from({length:cap},()=>({x:0,z:0})),g={list,R,near:inst(near,e),far:inst(far,e),all:o.dyn?null:inst(far,list),flat:o.flat,max:o.max||1e9,refl:o.refl!==false};g.near.k=g.far.k=0;groups.push(g);return g}
function lod(e){const m=VP;for(const g of groups){let a=0,b=0;const R=g.R*few,N=g.near.d,F=g.far.d;for(const q of g.list){const w=m[3]*q.x+m[7]*2+m[11]*q.z+m[15];if(w<-9)continue;const x=m[0]*q.x+m[4]*2+m[8]*q.z+m[12];if(Math.abs(x)>w+16)continue;const d=Math.hypot(q.x-e[0],q.z-e[2],e[1]);if(d>g.max||(g.all&&R>50&&d<6.5))continue;const t=q.tint,D=d<R?N:F,i=(d<R?a++:b++)*8;D[i]=q.x;D[i+1]=q.y||0;D[i+2]=q.z;D[i+3]=q.r||0;D[i+4]=q.s||1;D[i+5]=t?t[0]:1;D[i+6]=t?t[1]:1;D[i+7]=t?t[2]:1}
  g.near.k=a;g.far.k=b;for(const[h,k]of[[g.near,a],[g.far,b]])if(k){gl.bindBuffer(gl.ARRAY_BUFFER,h.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,h.d,0,k*8)}}}
const SX=6000; // the show plot sits far from the site
const M={};let site=[],show={},showTrees,planQ={},ground,texG;
function build(){
  plant();const g=new Mesh(),R=9000;g.quad([-R,0,R],[R,0,R],[R,0,-R],[-R,0,-R],[1,1,1],MAT.ground);ground=inst(upload(g),[{x:0,z:0}]);
  const models={avignon,palmA,palmB,palmC,london};for(const k in models)M[k]=upload(models[k]());
  for(const k in TYPES)site.push(inst(M[k],plots.filter(p=>p.t==k)));site.push(inst(M.london,[palais]));
  const gc=upload(genericClassic()),gm=upload(genericModern());
  site.push(inst(gc,houses.filter(h=>!h.mod)),inst(gm,houses.filter(h=>h.mod)));
  const tn=(a,s)=>a.map(([x,z,k],i)=>{const v=.82+((i*37)%100)/100*.36;return{x,z,s:k*s,r:i*2.4,tint:[v*(.95+((i*13)%10)/90),v,v*(.9+((i*7)%10)/60)]}});
  M.t=null;living();const cp=W(...z2([1475,372]));site.push(inst(upload(club()),[{x:cp[0],z:cp[1],r:0}]));const gp=W(...z3([1660,880]));site.push(inst(upload(gate()),[{x:gp[0],z:gp[1]}]));
  const bl=[];for(let i=0;i<620;i++){const a=rnd()*6.283,d=1500+rnd()*2600,x=Math.cos(a)*d,z=Math.sin(a)*d;if(z<-300&&rnd()<.6)continue;bl.push({x,z,r:rnd()*3,s:1})}
  const city=new Mesh();for(const b of bl){const w=10+rnd()*22,h=5+rnd()*rnd()*55;city.box(b.x-w/2,b.x+w/2,0,h,b.z-w/2,b.z+w/2,[.72,.67,.58].map(v=>v*(.8+rnd()*.3)),0)}for(const[l]of big){const a=W(...l[0]),b=W(...l[l.length-1]),L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,F=(s,t,w)=>{const p=[a[0]+dx*s,a[1]+dz*s],q=[a[0]+dx*t,a[1]+dz*t],y=.12;city.quad([p[0]-dz*w,y,p[1]+dx*w],[q[0]-dz*w,y,q[1]+dx*w],[q[0]+dz*w,y,q[1]-dx*w],[p[0]+dz*w,y,p[1]-dx*w],[.36,.36,.37],0)},k=l===big[0][0]?[0,900]:[1700,1700];if(k[0])F(-k[0],0,22);F(L,L+k[1],22);if(l!==big[0][0])F(0,L,22);for(const o of[0])for(let s=-k[0];s<L+k[1];s+=24){const p=[a[0]+dx*s,a[1]+dz*s],q=[a[0]+dx*(s+10),a[1]+dz*(s+10)],w=.35;city.quad([p[0]-dz*w,.2,p[1]+dx*w],[q[0]-dz*w,.2,q[1]+dx*w],[q[0]+dz*w,.2,q[1]-dx*w],[p[0]+dz*w,.2,p[1]-dx*w],C.white,0)}}
  site.push(inst(upload(city),[{x:0,z:0}]));
  // show plot: lawn, street, trees around
  const sg=new Mesh();sg.quad([-400,-.05,400],[400,-.05,400],[400,-.05,-400],[-400,-.05,-400],C.lawn,MAT.lawn);sg.quad([-400,0,28.6],[400,0,28.6],[400,0,20.6],[-400,0,20.6],C.asphalt,0);sg.box(-400,400,0,.14,19.2,20.6,C.pave,MAT.pave);sg.box(-400,400,0,.14,28.6,30,C.pave,MAT.pave);for(let i=0;i<60;i++)sg.box(-180+i*6,-177+i*6,0,.02,24.5,24.7,C.white);show.g=inst(upload(sg),[{x:SX,z:0}]);
  const sg2=new Mesh();sg2.quad([-400,-.05,400],[400,-.05,400],[400,-.05,-400],[-400,-.05,-400],C.lawn,MAT.lawn);show.g2=inst(upload(sg2),[{x:SX,z:0}]);
  for(const k in M)if(models[k])show[k]=inst(M[k],[{x:SX,z:0}]);
  const ring=(n,a,b,s)=>{const r=[];for(let i=0;i<n;i++){const t=rnd()*6.283,d=a+rnd()*b,x=Math.cos(t)*d,z=Math.sin(t)*d;if(z>12&&z<36)continue;r.push({x:SX+x,z,r:t*5,s:s+rnd()*.7,tint:[.85+(i%7)*.045,.87+(i%7)*.045,.82+(i%5)*.05]})}return r};
  const TU=k=>upload(TREES[k](1)),pm=TU('palm');showTrees=[inst(TU('oak'),ring(120,64,120,.95)),inst(TU('plane'),ring(70,64,120,.95)),inst(TU('olive'),ring(80,66,120,1)),inst(TU('pink'),ring(26,50,40,.9)),inst(TU('cypress'),ring(50,60,80,1)),inst(pm,[...[-60,-44,-28,28,44,60].flatMap(x=>[{x:SX+x,z:18,r:x},{x:SX+x,z:32,r:x+1}]),{x:SX-13,z:18,r:1}])];show.lp=inst(pm,[{x:SX-7.4,z:13.6,r:1,s:.85},{x:SX-7.5,z:-18.2,r:3,s:.75},{x:SX-6.3,z:16.2,r:2,s:.7}]);
  // plan sheets: x0,x1,z0,z1 in lot coordinates; key colour cut on upper floors
  const pq=(y,...rs)=>{const m=new Mesh(),cut=0;for(const[x0,x1,a,b]of rs){const u=[x0/17.53,x1/17.53],v=[a/38.22,b/38.22],V=(x,z,s,t)=>m.v.push(x-8.765,y,z-19.11,0,1,0,s,t,cut?1:0,MAT.plan);V(x0,b,u[0],v[1]);V(x1,b,u[1],v[1]);V(x1,a,u[1],v[0]);V(x0,b,u[0],v[1]);V(x1,a,u[1],v[0]);V(x0,a,u[0],v[0])}return inst(upload(m),[{x:SX,z:0}])};
  planQ={g:pq(.2,[0,17.53,0,38.22]),f:pq(H1+.25,[1.9,8.1,8.95,31.9],[8.1,14.6,11.6,32]),r:pq(8.42,[.4,9.6,7.5,32.2],[9.6,15.6,10.2,32.2]),rB:pq(8.42,[3.15,13.85,12.6,28.4]),b:pq(.2,[0,17.53,0,38.22])};
  const max=gl.getParameter(gl.MAX_TEXTURE_SIZE),small=matchMedia('(max-width:800px)').matches;texG=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texG);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,groundCanvas(Math.min(max,LITE?1536:small||PHONE?2048:4096)));gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
}
// ---- living landscape
let RA=[0,0],cartC=[],players=[],balls,birds,ducks,cars,carC=[],flow=[],bridges=[];
const cartAt=(i,t)=>{const c=cartC[i];return shuttle(c.c,t*c.v+c.o,1)};
const tn2=(a,s)=>a.map(([x,z,k],i)=>{const v=.84+((i*37)%100)/100*.32;return{x,z,s:k*s,r:i*2.4,tint:[v*(.94+((i*13)%10)/80),v,v*(.88+((i*7)%10)/50)]}});
function living(){RA=W(...z2([1520,960]));
  const up=(f,l)=>{const q=inst(upload(f),l);site.push(q);return q},T={},L=n=>Array.from({length:n},()=>({x:0,z:0,y:-50})),bad=(x,z)=>{if(Math.hypot(x-RA[0],z-RA[1])<32)return true;const p=[x/S+595,z/S+480];return roads.some(r=>segD(r[0],...p)[0]*S<r[1]/2+1)||paths.some(r=>segD(r,...p)[0]*S<2.6)||fair.some(f=>inP(f,...p))};
  // banks: reeds, rocks and willows
  const re=[],ro=[],wi=[],fl=[];lakes.forEach((p,j)=>ring(p).forEach(([x,y],i,a)=>{const n=a[(i+1)%a.length],l=Math.hypot(n[0]-x,n[1]-y)*S,c=[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];for(let d=0;d<l;d+=2.4){const t=d/l,q=W(x+(n[0]-x)*t,y+(n[1]-y)*t),k=jr();if(bad(...q))continue;const z=Math.sin(q[0]*.13)+Math.cos(q[1]*.11);if(z>.35&&re.length<900)re.push({x:q[0]+k,z:q[1]-k,r:k*6,s:.8+k*.7,tint:[1,1,1]});else if(k<.5&&ro.length<520)ro.push({x:q[0],z:q[1],r:k*12,s:.6+k*1.6,tint:[.85+k*.4,.85+k*.4,.85+k*.4]});if(k>.945&&j<16){const o=W(...c),h=Math.hypot(q[0]-o[0],q[1]-o[1])||1,w=[q[0]+(q[0]-o[0])/h*4,q[1]+(q[1]-o[1])/h*4];if(!bad(...w)&&![[872,338],[716,447],[566,543]].some(f=>{const o=W(...z2(f));return Math.hypot(o[0]-w[0],o[1]-w[1])<13}))wi.push({x:w[0],z:w[1],r:k*9,s:1.1+jr()*.5})}}}));
  const br=[];streams.slice(0,4).forEach(([p],j)=>{const c=curve(p);for(const f of j<1?[.3,.75]:j==2?[.32,.8]:[.5]){const q=along(c,c.len*f);br.push({x:q.x,z:q.z,r:Math.atan2(-q.dz,q.dx),s:j<2?1:.8})}});const onB=(x,z)=>br.some(b=>{const dx=x-b.x,dz=z-b.z;return Math.abs(dx*Math.cos(b.r)-dz*Math.sin(b.r))<2.9*b.s&&Math.abs(dx*Math.sin(b.r)+dz*Math.cos(b.r))<9.5*b.s});
  streams.forEach(([p,w])=>{const c=curve(p);for(let d=2;d<c.len;d+=3.2)for(const s of[-1,1]){const q=along(c,d,s*(w/2+.8)),k=jr();if(bad(q.x,q.z)||onB(q.x,q.z))continue;(k<.45?ro:k<.8?re:fl).push({x:q.x,z:q.z,r:k*9,s:.55+k*.7})}});
  const g2=k=>T[k]=T[k]||[upload(TREES[k](1)),upload(TREES[k](0))],tt=k=>{const v=.85+k*.3;return[v,v,v*.95]};
  const sp={oak:[],plane:[],olive:[],pink:[]};tn2(trees,.95).forEach((t,i)=>sp[i%17==5?'pink':i%5<2?'oak':i%5==2?'plane':i%5==3?'olive':i%2?'oak':'olive'].push(t));
  for(const k in sp)group(...g2(k),sp[k],70);group(...g2('cypress'),tn2(cyps,1.05),60);group(...g2('palm'),tn2(palms,1.05).map(q=>({...q,tint:[q.tint[0]*.78,q.tint[1]*.82,q.tint[2]*.95]})),75);group(...g2('willow'),wi.map((w,i)=>({...w,s:w.s*.95,tint:tt((i*7%10)/10)})),80);
  const rm=upload(reed());group(rm,rm,re.map(q=>({...q,tint:tt(jr())})),40,{max:420});const rk=upload(rock());group(rk,rk,ro,40);
  // flowers beside the avenues, lamps beside the paths
  [4,5,6,7,8,0].forEach(i=>{const c=curve(roads[i][0]);for(let d=8;d<c.len;d+=9)for(const s of[-1,1]){const q=along(c,d,s*(roads[i][1]/2+3.4));if(!bad(q.x,q.z)&&fl.length<620)fl.push({x:q.x,z:q.z,r:jr()*6,s:.8+jr()*.5})}});const kinds=[bed(CELL.pink),bed(CELL.white),bed(CELL.yellow),lavender,bed(CELL.red),lavender];kinds.forEach((f,j)=>{const h=upload(f());group(h,h,fl.filter((q,i)=>i%6==j),40,{max:600})});
  const pc=paths.map(curve),la=[];pc.forEach(c=>{let s=1;for(let d=6;d<c.len;d+=24){const q=along(c,d,(s=-s)*2.5);la.push({x:q.x,z:q.z})}});up(lamp(),la);
  // stone bridges, lake walls, cobbled walks and plume grass, as in the photographs of the place
  up(cobbles(paths.slice(9).map(curve),1.75),[{x:0,z:0}]);
  up(bridge(),br);bridges=br;
  for(const[k,a,b]of[[12,.05,.30],[13,.52,.80],[0,.10,.34],[14,.10,.42]]){const r=ring(lakes[k]).map(q=>W(...q)),n=r.length;up(bankWall(r.slice(Math.floor(n*a),Math.floor(n*b))),[{x:0,z:0}])}
  {const h=upload(plume()),l=[];for(const b of br)for(let i=0;i<9;i++){const a=i*.7+b.r,R=6.5+jr()*3.5;if(onB(b.x+Math.cos(a)*R,b.z+Math.sin(a)*R))continue;l.push({x:b.x+Math.cos(a)*R,z:b.z+Math.sin(a)*R,r:i,s:.8+jr()*.5,tint:[1.05,1,.75]})}paths.slice(9).map(curve).forEach(c=>{for(let d=5;d<c.len;d+=8.5)for(const s of[-1,1]){const q=along(c,d,s*(2.9+jr()*1.2));if(!bad(q.x,q.z))l.push({x:q.x,z:q.z,r:d,s:.6+jr()*.55,tint:[1,.98,.72]})}});group(h,h,l,40,{max:420})}
  // carts on the course, cars on the avenues
  [[7,5.2,0],[7,4.6,260],[7,5,470],[0,4,0],[1,5.4,40],[1,5,420],[2,4.6,20],[3,4.4,60],[4,4.8,10],[5,5.4,0],[5,5,500],[5,4.7,1000],[6,4.8,40],[6,4.4,420],[8,4.6,80],[9,3.8,30]].forEach(([i,v,o])=>cartC.push({c:pc[i],v,o}));cartC.forEach((c,i)=>{c.it={x:0,z:0,s:1.12};c.rd={x:0,z:0,s:1.12,tint:[1,(i*.37+.1)%1,3]}});const cm1=upload(cart(1)),cm0=upload(cart(0));group(cm1,cm0,cartC.map(c=>c.it),55,{dyn:1,flat:1});group(human('riders'),human('ridersF'),cartC.map(c=>c.rd),45,{dyn:1,flat:1});
  [[4,11,0],[4,12,300],[5,10,60],[6,11,0],[6,10,350],[6,12,800],[7,8,30],[8,8,90],[0,8,100],[0,8,500],[9,9,50],[15,11,100]].forEach(([i,v,o])=>carC.push({c:curve(roads[i][0]),v,o,w:roads[i][1]>15?roads[i][1]*.27:roads[i][1]*.22}));const cm=new Mesh();car(cm,0,0,[.70,.71,.74]);cars=up(cm,L(carC.length));
  // players: one swings, others wait beside a parked cart; the last hole is the show hole
  const gs=[],me=[],wo=[],fs=[],pk=[];holeEnds.forEach(([a,b],i)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),u=[dx/l,dz/l],r=Math.atan2(-u[1],u[0]),ph=i==SHOWHOLE?0:(i*.29)%1;fs.push({x:a[0]-u[0]*5,z:a[1]-u[1]*5,s:1.7,r:i},{x:b[0],z:b[1],s:1.7,r:i+1});
    players.push({a,u,l,r,ph});gs.push({x:a[0],z:a[1],r,s:1.12,tint:[1,i==SHOWHOLE?.04:(i*.41+.13)%1,ph]});for(const[f,sd,q]of[[-.8,5.2,r+2.9],[.7,6,r+3.4]])(f<0?wo:me).push({x:a[0]+u[0]*f-u[1]*sd,z:a[1]+u[1]*f+u[0]*sd,r:q,s:f<0?1.06:1.12,tint:[1,i==SHOWHOLE?(f<0?.11:.145):(i*.41+f*.3+9)%1,2]});pk.push({x:a[0]+u[0]*3.4-u[1]*8.4,z:a[1]+u[1]*3.4+u[0]*8.4,r:Math.atan2(u[0],u[1])+.3,s:1.12});
    if(i%2)for(const w of[0,1])(w?wo:me).push({x:b[0]-u[0]*(3+w*2)+w,z:b[1]-u[1]*3+w*2.4,r:r+w*2,s:1.1,tint:[1,(i*.57+w*.4)%1,2]})});
  group(human('golfer'),human('golferF'),gs,45,{dyn:1,flat:1});group(human('man'),human('manF'),me,45,{dyn:1,flat:1});group(human('woman'),human('womanF'),wo,45,{dyn:1,flat:1});group(cm1,cm0,pk,55,{dyn:1,flat:1});up(flag(),fs);balls=up(ballM(),L(players.length*9));
  // water: fountains and cascades
  const F=(p,s)=>{const q=W(...p);return{x:q[0],z:q[1],s}};up(fountain(),[F(z2([985,250]),2.1),F(z2([800,372]),1.5),F(z2([450,592]),1.9),F(z1([320,565]),2),F(z1([830,612]),1.4),F(z1([1070,425]),1.5),F(z1([1350,190]),1.5),F(z1([1090,890]),1.3),F(z1([515,925]),1.2),F(z2([1303,467]),1.1),F(z2([1478,855]),1.2),F(z3([912,745]),1)]);
  const ca=(p,d)=>{const q=W(...z2(p));flow.push(q);return{x:q[0],z:q[1],r:Math.atan2(d[0],d[1]),s:1.15}};up(cascade(),[ca([872,338],[-.8,.6]),ca([716,447],[-.75,.66]),ca([566,543],[-.8,.6])]);
  {const p=[],j=[{x:RA[0],z:RA[1],y:1.7,s:1.15}];for(let i=0;i<8;i++){const a=i/8*6.283+.39;p.push({x:RA[0]+Math.cos(a)*15.6,z:RA[1]+Math.sin(a)*15.6,r:i*2,s:.86+(i%3)*.06,tint:[.74,.80,.88]})}for(const[n,R,y,s]of[[8,2.6,1.7,.44],[12,6,1.1,.40],[16,10.2,.5,.40]])for(let i=0;i<n;i++){const a=i/n*6.283;j.push({x:RA[0]+Math.cos(a)*R,z:RA[1]+Math.sin(a)*R,y,s})}group(...g2('palm'),p,75);up(fountain(190,2),j);up(fountain(420,0),[{...j[0],s:.8}])}up(roundabout(),[{x:RA[0],z:RA[1]}]);
  birds=up(bird(),L(22));ducks=up(duck(),L(16));for(const m of[cars,balls,birds,ducks])m.dyn=1;
}
function animate(t){
  cartC.forEach((c,i)=>{const q=cartAt(i,t);for(const o of[c.it,c.rd]){o.x=q.x;o.z=q.z;o.r=q.r}});
  carC.forEach((c,i)=>{const f=u=>{const q=shuttle(c.c,u*c.v+c.o,c.w),dx=q.x-RA[0],dz=q.z-RA[1],d=Math.hypot(dx,dz);if(d<23.5){const k=23.5/(d||1);q.x=RA[0]+dx*k;q.z=RA[1]+dz*k;q.in=1}return q},q=f(t);if(q.in){const n=f(t+.05),a=Math.hypot(n.x-q.x,n.z-q.z);if(a>.02)q.r=Math.atan2(n.x-q.x,n.z-q.z)}put(cars,i,q.x,.09,q.z,q.r,1)});push(cars);
  players.forEach((p,i)=>{const c=(t+p.ph*9)%9,f=(c-4.47)/3.6,bx=p.a[0]-p.u[1]*1.215+p.u[0]*.05,bz=p.a[1]+p.u[0]*1.215+p.u[1]*.05;for(let k=0;k<9;k++){const g=f-k*.013;let x=bx,z=bz,y=.05,s=k?0:.42;if(g>0&&g<1){x+=p.u[0]*(p.l-4)*g;z+=p.u[1]*(p.l-4)*g;y=.12+Math.min(26,p.l*.13)*4*g*(1-g);s=(k?.75-k*.08:1.1)*Math.min(1.8,.6+g*4)}else if(g>=1){s=k?0:.7;x+=p.u[0]*(p.l-4);z+=p.u[1]*(p.l-4)}put(balls,i*9+k,x,y,z,0,s,[1,1,1])}});push(balls);
  const b0=W(...z2([900,300]));for(let i=0;i<22;i++){const g=i<12?0:1,a=t*(g?.055:.07)+g*2.4,R=g?210:120,c=g?W(...z1([760,650])):b0,j=i-(g?12:0),o=(j%2?1:-1)*Math.ceil(j/2)*2.1,bk=Math.ceil(j/2)*1.9,x=c[0]+Math.cos(a)*(R+o)+Math.sin(a)*bk,z=c[1]+Math.sin(a)*(R+o)-Math.cos(a)*bk;put(birds,i,x,24+g*9+Math.sin(t*.4+i)*1.1,z,Math.atan2(-Math.sin(a),Math.cos(a)),1.35)}push(birds);
  const dk=[W(...z2([930,250])),W(...z1([300,560])),W(...z2([430,600])),W(...z3([905,745]))];for(let i=0;i<16;i++){const c=dk[i%4],R=(i%4==3?2:4)+Math.floor(i/4)*(i%4==3?.7:1.9),a=t*.09*(i%2?1:-1)+i*1.7;put(ducks,i,c[0]+Math.cos(a)*R,.02+Math.sin(t*2+i)*.03,c[1]+Math.sin(a)*R,(i%2?-a:-a+3.1416),1.4)}push(ducks);
}
// mirror image of the scene for the water
const rTex=gl.createTexture(),rFB=gl.createFramebuffer(),rRB=gl.createRenderbuffer();let rw=0,rh=0;
function mirror(w,h){if(w==rw&&h==rh)return;rw=w;rh=h;gl.bindTexture(gl.TEXTURE_2D,rTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindRenderbuffer(gl.RENDERBUFFER,rRB);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,rFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,rTex,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rRB);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
const SZ=LITE?1024:PHONE?1536:4096,sTex=gl.createTexture(),sFB=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,sTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SZ,SZ,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.bindFramebuffer(gl.FRAMEBUFFER,sFB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sTex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
// plan images, loaded when a floor is opened
const planT={},blank=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([235,235,230,255]));
const plan=(k,i)=>{const n=k+'_p'+i;if(planT[n]===undefined){planT[n]=null;const im=new Image;im.onload=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);planT[n]=t;dirty=1};im.src=n+'.jpg'}return planT[n]||blank};
// ---- maths
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o};
const nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t)=>{const z=nrm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=nrm(cross([0,1,0],z)),y=cross(z,x);return{x,y,z,m:new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}};
const mix=(a,b,t)=>a+(b-a)*t;
// ---- state
const SKYS={day:{sun:[-.60,.56,.50],sunC:[2.05,1.82,1.45],top:[.09,.25,.58],hor:[.44,.60,.77],amb:[.33,.40,.52],night:0},dusk:{sun:[-.80,.30,.50],sunC:[2.75,1.62,.78],top:[.10,.24,.55],hor:[.92,.63,.44],amb:[.33,.35,.46],night:.22},night:{sun:[.45,.72,-.35],sunC:[.14,.19,.32],top:[.010,.018,.052],hor:[.04,.062,.12],amb:[.06,.08,.14],night:1}};
let manual=false,sky='day',L=JSON.parse(JSON.stringify(SKYS.day)),mode='site',floor='',pin=null,only='',auto=true,tour=-1,tourT=0,dirty=1,clock=0,shKey='',vis=true,full=false,VP,cam;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(calm)auto=false;
const phase=(()=>{const n=plots.length;return[plots.reduce((s,p)=>s+p.x/n,0),0,plots.reduce((s,p)=>s+p.z/n,0)]})();
const HOME={t:[55,0,95],d:470,a:.42,e:.36};
const cur={t:[...HOME.t],d:900,a:.1,e:.62},goal={t:[...HOME.t],d:HOME.d,a:HOME.a,e:HOME.e};
const FL={'':1e3,g:1.5,f:H1+1.7,r:H2+1.9,b:.13};
function render(){
  const w=cv.width,h=cv.height,asp=w/h,fy=Math.tan((asp<1?.46:.36)),e=[cur.t[0]+Math.sin(cur.a)*Math.cos(cur.e)*cur.d,cur.t[1]+Math.sin(cur.e)*cur.d,cur.t[2]+Math.cos(cur.a)*Math.cos(cur.e)*cur.d];if(e[1]<.9)e[1]=.9;
  const up=full&&tour<0?.17:full?.08:0,v=look(e,cur.t),n=Math.max(.25,cur.d*.035),f=12000,P=new Float32Array([1/(fy*asp),0,0,0,0,1/fy,0,0,0,-up,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);VP=mul(P,v.m);cam={e,v,fy,asp,up};
  const sun=nrm(L.sun),sh=mode!='site',clip=FL[floor],one=(a,k=1e3)=>a.map(m=>[m,k]);if(!sh){animate(clock);lod(e)}
  const list=sh?[[mode=='london'?show.g2:show.g,1e3],[show[mode],clip],...one(showTrees.slice(0,mode=='london'?5:6))]:one(site);if(sh&&mode!='london'&&!floor)list.push([show.lp,1e3]);
  const plants=sh?[]:groups.flatMap(g=>[g.far,g.near].filter(m=>m.k>0));
  // shadows: redrawn only when the light, the scene or the covered area changes
  const rr=sh?(mode=='london'?48:38):Math.min(780,Math.max(gv?46:70,Math.pow(2,Math.ceil(Math.log2(cur.d*.95)*2)/2))),st=rr/5,c=sh?[SX,3,0]:[Math.round((cur.t[0]-Math.sin(cur.a)*rr*.35)/st)*st,0,Math.round((cur.t[2]-Math.cos(cur.a)*rr*.35)/st)*st],key=[mode,floor,sun.map(x=>x.toFixed(3)),rr,c].join();
  const lv=look([c[0]+sun[0]*1500,c[1]+sun[1]*1500,c[2]+sun[2]*1500],c),SM=mul(new Float32Array([1/rr,0,0,0,0,1/rr,0,0,0,0,-1/900,0,0,0,-1500/900,1]),lv.m);
  const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)};bind(3,texL);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  if(key!=shKey){shKey=key;gl.bindFramebuffer(gl.FRAMEBUFFER,sFB);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(depth.p);gl.uniformMatrix4fv(depth.u.uVP,false,SM);gl.uniform1i(depth.u.uL,3);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
    const cast=(m,k)=>{gl.uniform1f(depth.u.uClip,k);gl.bindVertexArray(m.va);gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,m.k)};for(const[m,k]of list)if(!m.dyn)cast(m,k);if(!sh)for(const g of groups)if(g.all)cast(g.all,1e3);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  const common=u=>{gl.uniform3fv(u.uSun,sun);gl.uniform3fv(u.uSunC,L.sunC);gl.uniform3fv(u.uTop,L.top);gl.uniform3fv(u.uHor,L.hor);if(u.uAmb)gl.uniform3fv(u.uAmb,L.amb);gl.uniform1f(u.uNight,L.night);gl.uniform1f(u.uT,clock)};
  const u=main.u,draw=(m,k)=>{gl.uniform1f(u.uClip,k);gl.bindVertexArray(m.va);gl.drawArraysInstanced(gl.TRIANGLES,0,m.n,m.k)},skyDraw=y=>{gl.useProgram(skyP.p);common(skyP.u);const s=(a,k)=>[a[0]*k,a[1]*k*y,a[2]*k];gl.uniform3fv(skyP.u.uX,s(v.x,fy*asp));gl.uniform3fv(skyP.u.uY,s(v.y,fy));gl.uniform3fv(skyP.u.uZ,v.z.map((q,i)=>(-q-v.y[i]*fy*up)*(i==1?y:1)));gl.bindVertexArray(ground.va);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true)};
  bind(0,texG);bind(1,sTex);bind(2,floor?plan(mode,{g:1,f:2,r:3,b:4}[floor]):blank);bind(4,texN);bind(5,texB);
  gl.useProgram(main.p);gl.uniform1i(u.uG,0);gl.uniform1i(u.uShadow,1);gl.uniform1i(u.uPlan,2);gl.uniform1i(u.uL,3);gl.uniform1i(u.uN,4);gl.uniform1i(u.uB,5);gl.uniform1i(u.uRef,6);
  gl.uniformMatrix4fv(u.uSM,false,SM);gl.uniform3fv(u.uEye,e);gl.uniform1f(u.uFog,sh?.0019:.00022);gl.uniform1f(u.uTx,1/SZ);gl.uniform3fv(u.uRt,v.x);gl.uniform3fv(u.uUp,v.y);gl.uniform4f(u.uFlat,0,0,0,0);gl.uniform1f(u.uFl,0);gl.uniform2f(u.uRes,w,h);
  const wet=!sh&&cur.d<260&&few==1&&cur.e<1.2;gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  if(wet){const k=Math.min(.6,1000/Math.max(w,h));mirror(Math.round(w*k),Math.round(h*k));bind(6,blank);gl.bindFramebuffer(gl.FRAMEBUFFER,rFB);gl.viewport(0,0,rw,rh);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);gl.useProgram(main.p);common(u);const F=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);gl.uniformMatrix4fv(u.uVP,false,mul(VP,F));gl.uniform1f(u.uRefl,1);gl.uniform1f(u.uRO,0);gl.uniform3f(u.uEye,e[0],-e[1],e[2]);skyDraw(-1);gl.useProgram(main.p);
    for(const[m,q]of list)if(m!=balls)draw(m,q);for(const m of plants)draw(m,1e3);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.viewport(0,0,w,h);gl.clearStencil(0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.useProgram(main.p);common(u);bind(6,wet?rTex:blank);skyDraw(1);gl.useProgram(main.p);gl.uniform1f(u.uRefl,0);gl.uniform1f(u.uRO,wet?1:0);gl.uniform3fv(u.uEye,e);gl.uniformMatrix4fv(u.uVP,false,VP);
  gl.enable(gl.BLEND);if(!sh)draw(ground,1e3);
  // exact shadows of the moving people and carts, laid on the grass
  if(!sh){gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.depthMask(false);gl.uniform1f(u.uFl,1);gl.uniform4f(u.uFlat,sun[0]/sun[1],sun[2]/sun[1],0,1);for(const g of groups)if(g.flat){if(g.near.k)draw(g.near,1e3);if(g.far.k)draw(g.far,1e3)}draw(cars,1e3);gl.uniform1f(u.uFl,0);gl.uniform4f(u.uFlat,0,0,0,0);gl.depthMask(true);gl.disable(gl.STENCIL_TEST)}
  for(const m of plants)draw(m,1e3);for(const[m,k]of list.reverse())draw(m,k);if(floor&&planT[mode+'_p'+{g:1,f:2,r:3,b:4}[floor]])draw(planQ[floor=='r'&&mode=='palmB'?'rB':floor],1e3);gl.disable(gl.BLEND);
  labels();
}
const PL=[['قۆناغی Golf Reserve',[phase[0],26,phase[2]],1100],['یانەی گۆڵف',[...W(...z2([1475,372])).flatMap((v,i)=>i?[14,v]:[v])],900],['مەیدانی ڕاهێنان',[...W(...z2([1880,600])).flatMap((v,i)=>i?[6,v]:[v])],900],['شەقامی ١٠٠ مەتری',[...W(520,922).flatMap((v,i)=>i?[4,v]:[v])],1100],['شەقامی بەحرکە',[...W(170,340).flatMap((v,i)=>i?[4,v]:[v])],1100],['دەروازە',[...W(...z3([1660,880])).flatMap((v,i)=>i?[12,v]:[v])],600]];
function labels(){
  const dpr=Math.min(devicePixelRatio||1,2),w=lb.clientWidth,h=lb.clientHeight;if(lb.width!=Math.round(w*dpr)){lb.width=Math.round(w*dpr);lb.height=Math.round(h*dpr)}if(lb.height!=Math.round(h*dpr))lb.height=Math.round(h*dpr);lx.setTransform(dpr,0,0,dpr,0,0);lx.clearRect(0,0,w,h);if(mode!='site'||!full&&tour<0)return;
  const pr=(x,y,z)=>{const q=VP,a=q[0]*x+q[4]*y+q[8]*z+q[12],b=q[1]*x+q[5]*y+q[9]*z+q[13],c=q[3]*x+q[7]*y+q[11]*z+q[15];return c>0?[(a/c*.5+.5)*w,(.5-b/c*.5)*h,c]:null};
  lx.textAlign='center';lx.textBaseline='middle';
  if((tour<0&&!gv&&cur.d>30)||tour==TP)for(const p of plots){if(only&&p.t!=only)continue;const q=pr(p.x,14,p.z);if(!q||q[2]>620)continue;const on=pin==p,r=on?17:Math.max(9,Math.min(14,3400/q[2]));lx.beginPath();lx.moveTo(q[0],q[1]);const g=pr(p.x,8.5,p.z);lx.lineTo(g[0],g[1]);lx.strokeStyle='rgba(255,255,255,.8)';lx.lineWidth=1.5;lx.stroke();lx.beginPath();lx.arc(q[0],q[1],r,0,7);lx.fillStyle=TYPES[p.t].pin;lx.fill();lx.strokeStyle=on?'#1a3c34':'#fff';lx.lineWidth=on?4:1.5;lx.stroke();lx.fillStyle='#12251f';lx.font=`800 ${r}px Vazirmatn,Tahoma,sans-serif`;lx.fillText(p.n,q[0],q[1]+1)}
  lx.direction='rtl';if(!gv||gv=='top')for(const[t,p,m]of PL){if(cur.d>m||(t[0]=='ق'&&cur.d<450))continue;const q=pr(...p);if(!q||q[1]<60||q[1]>h-150)continue;lx.font='600 14px Vazirmatn,Tahoma,sans-serif';const tw=lx.measureText(t).width+20;lx.fillStyle='rgba(18,42,36,.82)';lx.beginPath();lx.roundRect(q[0]-tw/2,q[1]-14,tw,28,6);lx.fill();lx.fillStyle='#fff';lx.fillText(t,q[0],q[1]+1)}
}
// ---- interface
const NAME={avignon:'Château d’Avignon A',palmA:'Palm Springs A',palmB:'Palm Springs B',palmC:'Palm Springs C',london:'London Grand Palais'};
const AREA={avignon:{'':'٥١٨ م² بینا، زەوی ٦٧٠ م²، ٥ ژووری نووستن',g:'١٩٢٫٤ م²، تێراس ١٧٠ م²، مەلەوانگە ٤٠ م²',f:'٢٢٧٫٣ م²، ٤ ژووری نووستن و ٣ بالکۆن',b:'٩٨ م²، ژووری فرەمەبەست'},palmA:{'':'٥٧٠ م² بینا، زەوی ٦٧٠ م²، ٥ ژووری نووستن',g:'١٨٧ م²، تێراس ١٦٨ م²، مەلەوانگە ٤٠ م²',f:'٢٢٥٫٩ م²، ٤ ژووری نووستن و ٢ بالکۆن',r:'٦٠ م² و تێراسی ١٤٦ م²',b:'٩٨ م²، ژووری فرەمەبەست'},palmB:{'':'٥٧٩ م² بینا، زەوی ٦٧٠ م²، ٥ ژووری نووستن',g:'١٨٨ م²، تێراس ١٦٩ م²، مەلەوانگە ٤٠ م²',f:'٢٣٧ م²، ٤ ژووری نووستن و ٣ بالکۆن',r:'٥٦ م² و تێراسی ٧٣ م²',b:'٩٨ م²، ژووری فرەمەبەست'},palmC:{'':'٥٧٨ م² بینا، زەوی ٦٧٠ م²، ٥ ژووری نووستن',g:'١٨٧٫٦ م²، تێراس ١٧٠ م²، مەلەوانگە ٤٠ م²',f:'٢٣٦٫٤ م²، ٤ ژووری نووستن و ٢ بالکۆن',r:'٥٦ م² و تێراسی ١٤٦ م²',b:'٩٨ م²، ژووری فرەمەبەست'},london:{'':'٥ یەکە لە یەک باڵەخانەدا، ٤١١ تا ٦٩١ م²'}};
const FN={'':'دەرەوە',g:'نهۆمی زەوی',f:'نهۆمی یەکەم',r:'سەربان',b:'ژێرزەمین'};
const fade=f=>{if(calm){f();return}stage.classList.add('cut');setTimeout(()=>{f();stage.classList.remove('cut')},260)};
const jump=o=>{Object.assign(goal,{...o,t:[...o.t]});Object.assign(cur,{t:[...o.t],d:o.d*1.18,a:o.a-.25,e:o.e+.05});dirty=1};
const SHOW=k=>({t:[SX,k=='london'?4:2.6,k=='london'?0:4],d:k=='london'?58:41,a:.45,e:.17});
const narrow=()=>cv.clientWidth<cv.clientHeight;
const wide=o=>({...o,d:o.d*(narrow()?o.t[0]>3000?1.55:1.3:1)});
const icon=(i,d,t)=>{const b=$(i);b.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;b.setAttribute('aria-label',t);b.title=t};
function ui(){
  stage.dataset.mode=mode;stage.classList.toggle('touring',tour>=0);document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==(gv?'golf':mode)));document.querySelectorAll('#suns button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==sky));icon('spin',auto?'M6 4h4v16H6zM14 4h4v16h-4z':'M12 4a8 8 0 1 0 8 8h-3a5 5 0 1 1-5-5v4l6-5.500-6-5.500z',auto?'وەستان':'سووڕانەوە');icon('playT',tour<0?'M6 3l15 9-15 9z':'M5 5h14v14H5z',tour<0?'پێشاندانی خۆکار':'وەستاندنی پێشاندان');
  const sub=$('sub');if(gv)sub.innerHTML=Object.keys(GN).map(k=>`<button data-gv="${k}" aria-pressed="${gv==k}">${GN[k][0]}</button>`).join('');else if(mode=='site')sub.innerHTML=['',...Object.keys(TYPES)].map(k=>`<button data-only="${k}" aria-pressed="${only==k}">${k?`<i style="background:${TYPES[k].pin}"></i><bdi>${NAME[k]}</bdi>`:'هەموو پارچەکان'}</button>`).join('');
  else sub.innerHTML=mode=='london'?'<button data-side="0" >پێشەوە</button><button data-side="3.1416">لای باخچە</button>':Object.keys(AREA[mode]).map(k=>`<button data-fl="${k}" aria-pressed="${floor==k}">${FN[k]}</button>`).join('')+(floor?'':'<button data-side="3.1416">لای مەلەوانگە</button>');
  if(full)for(const b of[sub,$('tabs')]){const q=b.querySelector('[aria-pressed=true]');if(q)b.scrollBy({left:q.getBoundingClientRect().left+q.offsetWidth/2-innerWidth/2})}
  const c=$('info');if(tour>=0){c.innerHTML=`<b>${TOUR[tour].h}</b><span>${TOUR[tour].s}</span>`}
  else if(gv)c.innerHTML=`<b>${GN[gv][0]}</b><span>${GN[gv][1]}</span>`;
  else if(mode!='site')c.innerHTML=`<b>${floor?FN[floor]:`<bdi>${NAME[mode]}</bdi>`}</b><span>${AREA[mode][floor]}</span>`;
  else if(pin)c.innerHTML=`<b>پارچەی ${pin.n}</b><span><bdi>${NAME[pin.t]}</bdi>، ${AREA[pin.t]['']}</span><button data-open="${pin.t}">بینینی ئەم ڤیلایە</button>`;
  else c.innerHTML='<b>ئەربیل هیڵز</b><span>پەنجە لەسەر ژمارەی هەر پارچەیەک دابگرە</span>';
}
function setMode(k,then){if(k=='golf'){setGolf('play');return}gv='';if(TYPES[k])for(const i of[1,2,3,4])if(i!=3||k!='avignon')plan(k,i);fade(()=>{mode=k;floor='';pin=null;jump(wide(k=='site'?HOME:SHOW(k)));if(then)then();ui()})}
function setFloor(f){floor=f;Object.assign(goal,wide(f?{t:[SX,FL[f]>90?3.4:Math.max(0,FL[f]-1.5),f=='f'||f=='r'?1:0],d:f=='f'||f=='r'?36:50,a:.0,e:1.12}:SHOW(mode)));auto=false;dirty=1;ui()}
const setSky=k=>{sky=k;dirty=1;ui()};
const TOUR=[
 {h:'ئەربیل هیڵز',s:'ڤیلا و کۆشک لە دەوری یاریگای گۆڵف، لە هەولێر',m:'site',k:'day',T:8,from:{t:[90,0,-20],d:900,a:-.25,e:.55},to:{t:[90,0,30],d:640,a:.35,e:.42}},
 {h:'دەروازەی سەرەکی',s:'لە شەقامی ١٠٠ مەترییەوە بۆ شەقامی گۆڵف',m:'site',k:'day',T:7,from:{t:[87,5,398],d:125,a:-.12,e:.13},to:{t:[150,0,235],d:170,a:.05,e:.30}},
 {h:'فوارەی مەیدان',s:'سێ پلەی ئاو لە نێوان دارخورماکاندا',m:'site',k:'day',T:7,lazy:()=>({from:{t:[RA[0],1.8,RA[1]],d:33,a:.79,e:.33},to:{t:[RA[0],1.8,RA[1]],d:50,a:.35,e:.45}})},
 {h:'یاریگای گۆڵف',s:'یاریگای ١٨ چاڵ، دیزاینی Dye Designs',m:'site',k:'day',T:9,lazy:()=>{const o=GV.play(),p=hole();return{from:{...o,d:13,a:o.a+.35},to:{t:[p.a[0]+p.u[0]*16,4,p.a[1]+p.u[1]*16],d:26,a:o.a-.1,e:.2}}}},
 {h:'سەیارەی گۆڵف',s:'ڕێگای تایبەت لە نێوان دار و دەریاچەکاندا',m:'site',k:'day',T:8,follow:1,from:{t:[0,1.2,0],d:12,a:2.2,e:.18},to:{t:[0,1.2,0],d:20,a:3.0,e:.3}},
 {h:'سروشت و ئاو',s:'دەریاچە، تاڤگە، فوارە و باخچە',m:'site',k:'day',T:8,lazy:()=>({from:{t:[flow[0][0],2,flow[0][1]],d:27,a:-1.6,e:.17},to:{t:[flow[0][0]+10,2,flow[0][1]-14],d:70,a:-.9,e:.3}})},
 {h:'یانەی گۆڵف',s:'باڵەخانەی یانە و باخچەی ڕازاوە لە کۆتایی شەقامی گۆڵف',m:'site',k:'dusk',T:7,from:{t:[195,3,10],d:230,a:.35,e:.24},to:{t:[190,3,-52],d:120,a:-.35,e:.24}},
 {h:'کۆشکەکانی دەوری گۆڵف',s:'باخچە، ئاو و ڕێگای پیاسە لە نێوان ماڵەکاندا',m:'site',k:'dusk',T:7,from:{t:[-60,0,95],d:210,a:.2,e:.30},to:{t:[70,0,20],d:190,a:.75,e:.30}},
 {h:'قۆناغی Golf Reserve',s:'٥٤ ڤیلا، چوار دیزاین، باخچەیەکی هاوبەش لە ناوەڕاستدا',m:'site',k:'day',T:9,from:{t:phase,d:420,a:-.4,e:.62},to:{t:[phase[0]+20,0,phase[2]-10],d:260,a:.35,e:.52}},
 ...[['avignon','day'],['palmA','dusk'],['palmB','day'],['palmC','dusk']].map(([m,k])=>({h:NAME[m],s:AREA[m][''],m,k,T:8,from:{t:[SX,3.6,0],d:44,a:.75,e:.17},to:{t:[SX,3.6,0],d:41,a:-.45,e:.22}})),
 {h:'لای مەلەوانگە',s:'مەلەوانگەی ٤٠ م² و تێراسی گەورە بۆ هەر ڤیلایەک',m:'palmB',k:'night',T:8,from:{t:[SX,3,-3],d:42,a:3.75,e:.20},to:{t:[SX,3,-3],d:38,a:2.75,e:.24}},
 {h:'نەخشەی ناوەوە',s:'نهۆمی یەکەم: ٢٣٧ م²، ٤ ژووری نووستن',m:'palmB',k:'day',f:'f',T:8,from:{t:[SX,5,1],d:46,a:.7,e:.75},to:{t:[SX,5,1],d:36,a:0,e:1.1}},
 {h:'London Grand Palais',s:'٥ یەکە، ٤١١ تا ٦٩١ م²، بە مەلەوانگەی داخراو و ساونا',m:'london',k:'day',T:8,from:{t:[SX,5,0],d:66,a:-.6,e:.16},to:{t:[SX,5,0],d:58,a:.45,e:.22}},
 {h:'<bdi dir="ltr">0750 150 0505</bdi>',s:'بۆ نرخ و پارچە بەردەستەکان پەیوەندی بکە',m:'site',k:'dusk',T:8,from:{t:[100,0,130],d:420,a:.7,e:.32},to:{t:[100,0,60],d:760,a:.2,e:.44}}];
const TP=TOUR.findIndex(s=>s.h.includes('Golf Reserve'));
const ease=t=>t*t*(3-2*t);
function tourSet(i,t){const s=TOUR[i];if(s.lazy){Object.assign(s,s.lazy());s.lazy=null}if(s.follow&&(t==0||s.h0===undefined))s.h0=cartAt(0,clock).r;const k=ease(Math.min(1,t/s.T)),z=(p)=>s.from.t[p]+(s.to.t[p]-s.from.t[p])*k;mode=s.m;floor=s.f||'';sky=s.k;const nw=narrow()?s.m=='site'?1.3:1.5:1;const q=s.follow?cartAt(0,clock):0,w=s.follow?[q.x,0,q.z]:[0,0,0];Object.assign(cur,{t:[z(0)+w[0],z(1),z(2)+w[2]],d:mix(s.from.d,s.to.d,k)*nw,a:mix(s.from.a,s.to.a,k)+(s.follow?s.h0:0),e:mix(s.from.e,s.to.e,k)});Object.assign(goal,cur,{t:[...cur.t]})}
const snapSky=()=>{const b=SKYS[sky];for(const q of['sun','sunC','top','hor','amb'])L[q]=[...b[q]];L.night=b.night};
function tourGo(i){gv='';if(i>=TOUR.length){tourStop();return}plan("palmB",2);const run=()=>{tour=i;tourT=0;pin=null;tourSet(i,0);snapSky();ui()};fade(run)}
function tourStop(){tour=-1;const m=mode;floor='';Object.assign(goal,wide(m=='site'?HOME:SHOW(m)));auto=!calm;sky='day';ui()}
function open(on){if(on==full)return;full=on;stage.classList.toggle('full',on);document.documentElement.style.overflow=on?'hidden':'';if(!on){if(tour>=0)tourStop();if(mode!='site'||gv)setMode('site')}size();ui();(on?$('shut'):$('open3')).focus({preventScroll:true})}
let gv='';
const hole=()=>{const p=players[SHOWHOLE];return p},GV={play:()=>{const p=hole();return{t:[p.a[0]+p.u[0]*3-p.u[1]*(narrow()?0:1.4),1.5,p.a[1]+p.u[1]*3+p.u[0]*(narrow()?0:1.4)],d:narrow()?13:11,a:Math.atan2(-p.u[0],-p.u[1])+.42,e:.13}},cart:()=>{const q=cartAt(0,clock);return{t:[q.x,1.2,q.z],d:narrow()?17:14,a:q.r+2.7,e:.22}},fall:()=>({t:[flow[0][0]-1,1.2,flow[0][1]+.5],d:narrow()?26:19,a:-1.15,e:.2}),park:()=>{const b=bridges[1];return{t:[b.x,1.4,b.z],d:narrow()?30:21,a:b.r+1.05,e:.17}},round:()=>({t:[RA[0],1.6,RA[1]],d:narrow()?58:39,a:.78,e:.40}),lake:()=>({t:[...W(...z2([800,400])).flatMap((v,i)=>i?[2,v]:[v])],d:190,a:.75,e:.34}),top:()=>({t:[90,0,-170],d:560,a:.35,e:.62})};
const GN={play:['یاریکەران','یاری گۆڵف بە زیندوویی: لێدان، تۆپ و ئاڵا'],cart:['سەیارەی گۆڵف','لەگەڵ سەیارەکەدا بە ڕێگاکانی یاریگادا بڕۆ'],fall:['تاڤگە و فوارە','ئاو بە نێوان بەرد و دەریاچەکاندا دەڕوات'],park:['باخچە و پرد','پردی بەردین، ڕێگای پیاسە و گیای ڕازاوە، وەک شوێنە ڕاستەقینەکە'],round:['فوارەی مەیدان','فوارەی سێ پلەیی، دارخورما و باخچە لە سەرەتای شەقامی گۆڵف'],lake:['دەریاچەکان','دەریاچە، قامیش، دار و باڵندە'],top:['لە سەرەوە','هەموو یاریگاکە، ڕێگا و سەیارەکان']};
function setGolf(k,quick){const go=()=>{mode='site';floor='';pin=null;gv=k;auto=k=='lake'||k=='top'||k=='round';const o=GV[k]();jump({...o,d:o.d});ui()};fade(go)}
let scale=1,few=LITE?.5:1;
function size(){const d=Math.min(devicePixelRatio||1,LITE?1:PHONE?1.5:1.6)*scale,w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w&&h&&(cv.width!=w||cv.height!=h)){cv.width=w;cv.height=h}dirty=1}
const ptr=new Map;let moved=0,pd=0;
cv.addEventListener('pointerdown',e=>{ptr.set(e.pointerId,[e.clientX,e.clientY]);try{cv.setPointerCapture(e.pointerId)}catch(_){}moved=0;pd=0;if(tour>=0)tourStop();Object.assign(goal,{t:[...cur.t],d:cur.d,a:cur.a,e:cur.e})});
const pan=(dx,dy)=>{if(mode!='site')return;const k=cur.d*.0016,s=Math.sin(goal.a),c=Math.cos(goal.a);goal.t[0]=Math.max(-700,Math.min(740,goal.t[0]-(dx*c+dy*s)*k));goal.t[2]=Math.max(-560,Math.min(540,goal.t[2]-(-dx*s+dy*c)*k))};
const zoom=f=>{const[a,b]=mode=='site'?[gv?7:22,1100]:mode=='london'?[26,130]:[14,95];goal.d=Math.max(a,Math.min(b,goal.d*f))};
cv.addEventListener('pointermove',e=>{const o=ptr.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY],dx=n[0]-o[0],dy=n[1]-o[1];moved+=Math.abs(dx)+Math.abs(dy);
  if(ptr.size==1){if(e.buttons==2||e.shiftKey)pan(dx,dy);else{goal.a-=dx*.0055;goal.e=Math.max(.05,Math.min(1.5,goal.e+dy*.0045))}}
  else{const q=[...ptr.entries()].find(p=>p[0]!=e.pointerId)[1],d0=Math.hypot(o[0]-q[0],o[1]-q[1]),d1=Math.hypot(n[0]-q[0],n[1]-q[1]);if(d1>10)zoom(d0/d1);pan(dx/2,dy/2)}
  ptr.set(e.pointerId,n);dirty=1});
const up=e=>{const had=ptr.delete(e.pointerId);if(had&&e.type=='pointerup'&&moved<8&&!ptr.size)tap(e)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(!full)return;e.preventDefault();zoom(Math.exp(e.deltaY*.0011));dirty=1},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:()=>goal.a-=.15,ArrowRight:()=>goal.a+=.15,ArrowUp:()=>goal.e=Math.min(1.5,goal.e+.1),ArrowDown:()=>goal.e=Math.max(.05,goal.e-.1),'+':()=>zoom(.85),'=':()=>zoom(.85),'-':()=>zoom(1.18)}[e.key];if(k){e.preventDefault();k();dirty=1}});
function tap(e){if(!full){open(true);return}if(mode!='site'||gv)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2,{v,fy,asp,up:U,e:E}=cam,d=[0,1,2].map(i=>-v.z[i]+v.x[i]*x*fy*asp+v.y[i]*(y-U)*fy);
  let best=null,bd=1e9;for(const p of plots){if(only&&p.t!=only)continue;for(const h of[14,6,1]){if(d[1]>=-.01)continue;const t=(h-E[1])/d[1],wx=E[0]+d[0]*t-p.x,wz=E[2]+d[2]*t-p.z,c=Math.cos(p.r),s=Math.sin(p.r),a=wx*c-wz*s,b=wx*s+wz*c,q=h==14?Math.hypot(wx,wz)<cur.d*.035+4:Math.abs(a)<9&&Math.abs(b)<19.2;if(q&&Math.hypot(wx,wz)+(h==14?0:6)<bd){bd=Math.hypot(wx,wz)+(h==14?0:6);best=p}}}
  pin=best;if(best){auto=false;Object.assign(goal,{t:[best.x,2,best.z],d:Math.min(goal.d,narrow()?190:150),e:Math.max(.42,Math.min(goal.e,.7)),a:goal.a})}ui();dirty=1}
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&full&&!$('dg').open)open(false)});
stage.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id=='open3')open(true);else if(b.id=='tour3'){open(true);tourGo(0)}else if(b.id=='shut')open(false);else if(b.id=='playT')tour<0?tourGo(0):tourStop();else if(b.id=='spin'){auto=!auto;ui()}
  else if(b.id=='zi'||b.id=='zo'){zoom(b.id=='zi'?.78:1.28);dirty=1}
  else{const stop=()=>{if(tour>=0){tour=-1;sky='day'}};if(b.closest('#tabs')){stop();setMode(d.k)}else if(b.closest('#suns')){if(tour>=0)tourStop();setSky(d.k)}else if(d.gv){stop();setGolf(d.gv)}else if(d.only!==undefined){stop();gv='';only=d.only;pin=null;Object.assign(goal,wide({t:[...phase],d:300,a:.2,e:.72}));dirty=1;ui()}else if(d.fl!==undefined){stop();setFloor(d.fl)}else if(d.side!==undefined){stop();floor='';auto=false;Object.assign(goal,wide({...SHOW(mode),a:+d.side+(+d.side?-.4:.35),e:.2}));ui()}else if(d.open){setMode(d.open)}}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-see]');if(b){open(true);setMode(b.dataset.see)}});
new ResizeObserver(size).observe(cv);new IntersectionObserver(e=>{vis=e[0].isIntersecting;dirty=1}).observe(stage);
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();again()});
let last=0,slow=0,cnt=0;
function step(dt){
  clock+=dt;
  if(tour>=0){tourT+=dt;tourSet(tour,tourT);$('bar').style.width=(tour+Math.min(1,tourT/TOUR[tour].T))/TOUR.length*100+'%';if(tourT>TOUR[tour].T&&!manual){tourT=-9;tourGo(tour+1)}}
  else{if(gv=='cart'&&mode=='site'){const q=cartAt(0,clock);goal.t=[q.x,1.2,q.z];cur.t=[...goal.t]}if(auto&&!ptr.size)goal.a+=dt*(mode=='site'?.045:.14);const k=1-Math.exp(-dt*4.5);for(let i=0;i<3;i++)cur.t[i]=mix(cur.t[i],goal.t[i],k);cur.d=mix(cur.d,goal.d,k);cur.a=mix(cur.a,goal.a,k);cur.e=mix(cur.e,goal.e,k)}
  const b=SKYS[sky],k=1-Math.exp(-dt*2.2);for(const q of['sun','sunC','top','hor','amb'])for(let i=0;i<3;i++){const n=mix(L[q][i],b[q][i],k);L[q][i]=Math.abs(n-b[q][i])<.002?b[q][i]:n}L.night=Math.abs(L.night-b.night)<.004?b.night:mix(L.night,b.night,k);
}
function loop(t){if(manual)return;requestAnimationFrame(loop);const dt=Math.min(.1,(t-last)/1000);last=t;if(!vis&&!full||document.hidden)return;
  const idle=calm&&!auto&&tour<0&&!dirty&&Math.abs(cur.a-goal.a)+Math.abs(cur.e-goal.e)<.0005&&Math.abs(cur.d-goal.d)<.05&&Math.hypot(cur.t[0]-goal.t[0],cur.t[2]-goal.t[2])<.05&&L.night==SKYS[sky].night&&L.sun[0]==SKYS[sky].sun[0];if(idle)return;
  step(dt);render();dirty=0;if(dt>.045)slow++;if(++cnt==45){if(slow>25){if(scale>.6){scale*=.8;size()}else few=.5}cnt=slow=0}}
window.EH={film(){manual=true;full=true;stage.classList.add('full','film');size()},at(i,t,c=i*9+t){clock=c;const n=tour!=i;tour=i;tourSet(i,t);if(n)ui();snapSky();render()},view(o){manual=true;if(o.full){full=true;stage.classList.add('full')}if(o.clock!=null)clock=o.clock;mode=o.mode||'site';gv=o.gv||'';if(gv)o.cam=GV[gv]();floor=o.floor||'';sky=o.sky||'day';only=o.only||'';tour=-1;Object.assign(cur,o.cam?{...o.cam}:wide(mode=='site'?HOME:SHOW(mode)));Object.assign(goal,cur);snapSky();size();render();ui()},TOUR,plots};
setTimeout(async()=>{try{await assets();build()}catch(e){console.error(e);again();return}size();stage.classList.add('ready');ui();if(!window.EHhold)requestAnimationFrame(t=>{last=t;loop(t)})},30);
})();
