// WebGL2 renderer: baked light maps, real-time sun shadow outdoors, procedural materials, reflections.
const M4={mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
 persp(f,a,n,r){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(r+n)/(n-r);o[11]=-1;o[14]=2*r*n/(n-r);return o},
 ortho(s,n,f){const o=new Float32Array(16);o[0]=o[5]=1/s;o[10]=-2/(f-n);o[14]=-(f+n)/(f-n);o[15]=1;return o},
 look(e,t){const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const f=n(e.map((x,i)=>x-t[i])),r=n(c([0,1,0],f)),u=c(f,r);return{m:new Float32Array([r[0],u[0],f[0],0,r[1],u[1],f[1],0,r[2],u[2],f[2],0,-d(r,e),-d(u,e),-d(f,e),1]),r,u,f}},
 id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
 // rotation about y, optional mirror in x, then move
 place(x,y,z,a,mx=1){const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c*mx,0,-s*mx,0,0,1,0,0,s,0,c,0,x,y,z,1])},
 inv(m){const o=new Float32Array(16);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*4+j]=m[j*4+i];for(let j=0;j<3;j++)o[12+j]=-(m[12]*o[j]+m[13]*o[4+j]+m[14]*o[8+j]);o[15]=1;return o},
 pt(m,p){return[0,1,2].map(j=>m[j]*p[0]+m[4+j]*p[1]+m[8+j]*p[2]+m[12+j])},dir(m,p){return[0,1,2].map(j=>m[j]*p[0]+m[4+j]*p[1]+m[8+j]*p[2])}};
const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
const GLSL=`
uniform vec3 uSun,uSunC,uZen,uHor,uE;uniform float uLit,uT,uFog;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(smoothstep(0.,.75,y),.55));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,6.)*.07+pow(s,900.)*4.*(1.-uLit));
 vec2 q=d.xz/(y+.18)*1.1;float n=fbm(q+vec2(uT*.004,3.))-.12*fbm(q*4.);c=mix(c,mix(uHor*1.02,uSunC*.36+uHor*.35,.55),smoothstep(.46,.78,n)*smoothstep(.015,.2,y)*(.8-.55*uLit));return c;}
vec3 tone(vec3 c){c=max(c,0.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aT;layout(location=4)in vec2 aL;layout(location=5)in vec4 aI;layout(location=6)in vec4 aJ;
uniform mat4 uVP,uM,uL;uniform float uBias;out vec3 vP,vQ,vN,vO,vC;out vec2 vL;out vec4 vS;flat out ivec4 vK;out vec3 vJ;
void main(){vec3 p=aP;vec3 n=aN.xyz;float s=aI.w;float c=cos(aJ.w),z=sin(aJ.w);p*=s;p=vec3(p.x*c+p.z*z,p.y,-p.x*z+p.z*c)+aI.xyz;n=vec3(n.x*c+n.z*z,n.y,-n.x*z+n.z*c);
 vQ=aP;vO=aN.xyz;vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;vC=aC.rgb*aC.rgb;vL=aL;vJ=aJ.xyz;vK=ivec4(int(aC.a*255.+.5),int(aT.x*255.+.5),int(aT.y*255.+.5),int(aT.z*255.+.5));
 vS=uL*vec4(vP+normalize(vN)*uBias,1.);gl_Position=uVP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vQ,vN,vO,vC;in vec2 vL;in vec4 vS;flat in ivec4 vK;in vec3 vJ;out vec4 o;
uniform sampler2D uDay,uNight;uniform sampler2DShadow uSh;uniform float uIn,uMix,uExp;uniform vec3 uAcc;uniform vec2 uHi,uCut;uniform float uInst;uniform vec4 uW[10],uX[10];uniform int uNW;uniform vec3 uAmbC;${GLSL}
vec3 refl(vec3 p,vec3 r,float ro){// room reflection: soft base plus bright windows
 vec3 c=uAmbC*(.55+.35*r.y);for(int i=0;i<uNW;i++){vec3 n=vec3(uX[i].x,0.,uX[i].z);float d=dot(r,n);if(d>-.02)continue;float t=dot(uW[i].xyz-p,n)/d;if(t<=0.)continue;vec3 q=p+r*t-uW[i].xyz;float a=abs(n.x)>.5?q.z:q.x,b=.02+ro*t;vec2 e=smoothstep(vec2(-b),vec2(b),vec2(uW[i].w-abs(a),uX[i].w-abs(q.y)));float mu=1.-.5*smoothstep(.05+b,.02,abs(a));c=mix(c,sky(normalize(vec3(r.x,abs(r.y)*.4+.12,r.z)))*mix(1.1,.6,uLit),e.x*e.y*mu*(1.-.3*smoothstep(1.,6.,t)));}return c;}
void main(){if(uIn<.5&&uInst>=0.&&uInst==uCut.x&&vQ.y>uCut.y)discard;int k=vK.x;vec3 n=normalize(vN),V=normalize(uE-vP);float dist=length(uE-vP);if(dot(n,V)<0.&&(k==15||k==4||uIn>0.))n=-n;vec3 al=vC,em=vec3(0.);float sp=.0,ro=.25,met=0.;vec3 an=abs(vO);vec2 q=an.y>.6?vQ.xz:an.x>an.z?vec2(vQ.z,vQ.y):vec2(vQ.x,vQ.y);float px=max(fwidth(q.x),fwidth(q.y)),fd=1.-smoothstep(.004,.02,px);float nv=max(dot(n,V),0.),fr=pow(1.-nv,5.);
 if(k==15){vec2 g=vL*2.-1.;vec2 c=(g+1.)*3.2+vQ.y*.37,ci=floor(c),cf=fract(c)-.5;float an2=h2(ci+floor(vQ.xz*2.))*6.28;cf=vec2(cf.x*cos(an2)-cf.y*sin(an2),cf.x*sin(an2)+cf.y*cos(an2));float lf=length(cf*vec2(1.,2.1))-.47;float r=length(g);if(lf>0.&&dist<130.||r+.25*ns(g*4.+vJ.xy*9.)>1.05)discard;al*=vJ*(.6+.65*h2(ci+3.));}
 else if(k==1){float w=.19,row=floor(q.y/w),x=q.x+row*.63,c=floor(x/1.9);vec2 g=vec2(fract(x/1.9)*1.9,fract(q.y/w)*w);float r=h2(vec2(row,c));float gr=fbm(vec2(x*1.6+r*31.,q.y*26.+r*9.));al*=.8+.26*r+.42*(gr-.48);float e=min(min(g.x,1.9-g.x),min(g.y,w-g.y));al*=mix(.93,.5+.5*smoothstep(0.,.0035+px,e),1.-smoothstep(.002,.01,px));sp=.045;ro=.16;}
 else if(k==2||k==19){float z=k==2?.9:.6;vec2 w=q/z,g=abs(fract(w)-.5)*z;float v=fbm(q*1.3+fbm(q*2.1)*1.6);al*=.9+.22*(v-.45);al*=1.-.12*smoothstep(.045,.0,abs(fbm(q*.9+7.)-.5));al*=1.-.35*smoothstep(z*.5-.004-px,z*.5-.001,max(g.x,g.y))*(1.-smoothstep(.01,.05,px));sp=k==2?.055:.02;ro=k==2?.05:.3;}
 else if(k==3){float gr=fbm(vec2(q.x*24.,q.y*1.5));al*=.76+.5*gr;sp=.04;ro=.2;}
 else if(k==4){float w=sin(q.x*900.)*sin(q.y*900.);al*=.96+.08*fbm(q*60.)+.05*w*fd;al*=1.+.35*fr;}
 else if(k==27){vec2 g=abs(fract(vec2(vQ.x+vQ.z,vQ.x-vQ.z)*7.)-.5);float e=min(g.x,g.y);al*=.72+.36*smoothstep(0.,.12,e);}
 else if(k==25){float a=fbm(vQ.xz*vec2(2.,5.));al*=.82+.34*a+.1*(h2(floor(vQ.xz*160.))-.5)*fd;}
 else if(k==7){float y=q.y/.6,row=floor(y),x=q.x+row*.45;al*=.86+.26*fbm(vec2(q.x*.9+row*3.,q.y*16.))+.05*(h2(vec2(row,floor(x/1.2)))-.5);al*=1.-.3*smoothstep(.62,.8,ns(vec2(q.x*30.,q.y*70.)))*fd;vec2 g=vec2(fract(x/1.2)*1.2,fract(y)*.6);float e=min(min(g.x,1.2-g.x),min(g.y,.6-g.y));al*=mix(.95,.62+.38*smoothstep(.003,.008+px,e),1.-smoothstep(.02,.07,px));}
 else if(k==8||k==28){float z=k==8?.12:.055,x=fract(q.x/z);float s=smoothstep(0.,.14,x)*(1.-smoothstep(.5,.64,x));float f=1.-smoothstep(z*.25,z*.6,px);al*=mix(.72,mix(.3,1.04,s),f)*(k==28?.85+.3*fbm(vec2(q.x*30.,q.y*1.5)):1.);sp=k==8?.05:.03;}
 else if(k==16){float z=vK.z>0?float(vK.z)*.6:1.;vec2 c=vec2(vK.z>0?.62:1.45,vK.z>0?30.:1.5);float r=floor(q.y/c.y);vec2 g=vec2(fract(q.x/c.x+(vK.z>0?0.:h2(vec2(r,2.))*.5))*c.x,fract(q.y/c.y)*c.y);float e=min(min(g.x,c.x-g.x),min(g.y,c.y-g.y));al*=.86+.28*fbm(q*vec2(vK.z>0?14.:1.1,vK.z>0?1.2:.5));al*=mix(.96,.45+.55*smoothstep(.004,.012+px,e),1.-smoothstep(.03,.09,px));sp=.03;ro=.3;}
 else if(k==9){vec2 b=vec2(.23,.075);float r=floor(q.y/b.y);vec2 w=vec2(q.x/b.x+mod(r,2.)*.5,q.y/b.y),g=fract(w);float e=min(min(g.x,1.-g.x)*b.x,min(g.y,1.-g.y)*b.y);al*=.72+.5*h2(floor(w))*.8;al=mix(al,vec3(.42,.38,.34),(1.-smoothstep(.004,.008,e))*(1.-smoothstep(.01,.04,px)));}
 else if(k==10){al*=.62+.5*fbm(vP.xz*.35)+.35*ns(vP.xz*6.)*fd+.2*ns(vP.xz*1.7);}
 else if(k==11){al*=.82+.3*fbm(vP.xz*.5)+.12*h2(floor(vP.xz*30.))*fd;sp=.02;}
 else if(k==13){float x=fract(q.x/.32),y=fract(q.y/.4);al*=mix(.9,.62+.42*sin(x*3.14)*smoothstep(0.,.2,y),1.-smoothstep(.05,.2,px));al*=.8+.4*ns(q*.7);}
 else if(k==21){float a=fbm(q*1.1+fbm(q*1.7+3.)*2.2),b=fbm(q*3.+a*3.);float v=smoothstep(.055,.0,abs(a-.5)),w=smoothstep(.03,.0,abs(b-.5));al=al*(.93+.08*b)*(1.-.82*v*smoothstep(.35,.6,ns(q*1.3)))*(1.-.35*w);sp=.055;ro=.04;}
 else if(k==22){float a=fbm(q*1.5+fbm(q*2.3)*2.),b=fbm(q.yx*2.6+a*2.);float v=smoothstep(.022,.0,abs(a-.5)),w=smoothstep(.016,.0,abs(b-.47));al=al*(.7+.7*a)+vec3(.42,.38,.34)*(v*.55+w*.3);vec2 g=vec2(fract(q.x/1.2)*1.2,fract(q.y/.6)*.6);float e=min(min(g.x,1.2-g.x),min(g.y,.6-g.y));al*=mix(1.,.45+.55*smoothstep(.001,.003+px,e),1.-smoothstep(.01,.04,px));sp=.055;ro=.035;}
 else if(k==23){vec2 c=q/vec2(.62,.5);float r=floor(c.y);c.x+=mod(r,2.)*.5;vec2 g=(fract(c)-.5)*vec2(.62,.5);float d=min(min(length(g*vec2(.8,1.3))-.095,length(g-vec2(.09,-.02))-.06),min(length(g+vec2(.09,.02))-.06,length(g-vec2(.02,.06))-.06));al=mix(vec3(.88),al,smoothstep(-.002,.003,d));}
 else if(k==17){met=1.;ro=.12;sp=.6;}
 else if(k==18){met=1.;sp=1.;ro=.0;al=vC;}
 else if(k==30||k==26){sp=.05;ro=k==26?.02:.03;if(k==26)al*=vJ;}
 else if(k==29){vec2 u=vL;if(vK.z==1){float h=.42+.05*sin(u.x*9.)+.03*sin(u.x*23.);vec3 c=mix(vec3(.55,.72,.9),vec3(.25,.45,.75),u.y);c=mix(vec3(.06,.2,.26)*(1.+.6*ns(u*vec2(60.,300.))),c,smoothstep(h-.01,h+.01,u.y));c=mix(c,vec3(.1,.16,.08),smoothstep(h+.12*ns(vec2(u.x*12.,1.)),h-.02,u.y)*step(.3,u.y));em=c*.55;al=vec3(.02);}else if(vK.z==2){em=mix(vec3(.3,.4,.55),vec3(.8,.85,.9),step(.12,u.y))*.4;al=vec3(.02);}
  else{float a=fbm(u*2.6+fbm(u*3.)*2.);vec3 g=mix(vec3(.86,.82,.74),vC*1.2,smoothstep(.42,.6,a));al=mix(g,vec3(.62,.44,.2),smoothstep(.02,.0,abs(a-.5))*.8)*(.85+.3*ns(u*40.));}}
 if(k==5){float p=float(vK.z)/10.;o=vec4(tone(vC*mix(mix(.75,1.15,min(p,1.)),1.4+p*.9,uLit)),1.);return;}
 if(k==12){vec2 p=vP.xz*.35;float t=uT*.5;vec2 g=vec2(ns(p+t)-ns(p*1.7-t),ns(p*1.3-t)-ns(p*2.1+t));n=normalize(vec3(g.x*.12,1.,g.y*.12));vec3 r=reflect(-V,n);r.y=abs(r.y);float f=.04+.96*pow(1.-max(dot(n,V),0.),4.);vec3 c=mix(vC*(uHor*.5+uSunC*.12),sky(r),f);o=vec4(tone(mix(c,uHor,1.-exp(-dist*uFog)))*1.,1.);return;}
 if(k==20){vec3 r=reflect(-V,n);vec3 c=uIn>0.?refl(vP,r,.02):sky(vec3(r.x,abs(r.y),r.z));float f=.07+.8*fr;o=vec4(tone(c),f+.1);if(uIn<.5)o=vec4(tone(mix(vC*uHor*.5,c,.35+.6*fr)),.38+.5*fr);return;}
 vec3 lm=vK.w>0?texture(uDay,vL).rgb:vec3(0.);
 if(uIn>.5){vec3 a=lm*lm*8.,b=texture(uNight,vL).rgb;b=b*b*8.;vec3 E=vK.w>0?mix(a,b,uMix):uAmbC*3.;vec3 r=reflect(-V,n);vec3 c=al*E/3.14159*(1.-met)+em;if(sp>0.){vec3 R=refl(vP,r,ro);c+=met>0.?R*al*(k==18?1.:.9)*(k==18?1.:.55+.45*dot(E,vec3(.1))):R*(sp+(1.-sp)*fr*(1.-ro*2.5));}o=vec4(tone(c*uExp*mix(vec3(.99,1.,1.05),vec3(.93,1.,1.17),uMix)),1.);return;}
 // outdoors
 vec3 s3=vS.xyz/vS.w*.5+.5;float sh=0.;for(int i=0;i<9;i++){vec2 f=vec2(i%3,i/3)-1.;sh+=texture(uSh,vec3(s3.xy+f*.00042,s3.z-.0007));}sh/=9.;vec2 ed=abs(s3.xy-.5);sh=mix(sh,1.,smoothstep(.46,.5,max(ed.x,ed.y)));
 vec3 bk=lm*lm*8.,nb=vec3(0.);if(vK.w>0){nb=texture(uNight,vL).rgb;nb=nb*nb*8.;}vec3 A=vK.w>0?bk*mix(.62,.045,uLit):mix(uHor,uZen,.35)*2.*(n.y*.25+.75);if(k==15)A*=.3+.42*smoothstep(2.,8.,vQ.y);
 if(uLit>0.&&vK.w==0)A*=mix(1.,.5,uLit);float nl=max(dot(n,uSun),0.);if(k==15)nl=.35+.45*abs(dot(n,uSun));
 vec3 E=A*uAmbC+uSunC*nl*sh+nb*uLit*1.2;
 if(k==14||k==31){// neighbour house with windows
  vec2 c=vec2(q.x/2.9,vP.y/3.05);if(an.y<.5&&k==14){vec2 g=fract(c),w=max(fwidth(c),vec2(1e-4));float seed=float(vK.z);vec2 a0=vec2(.24,.3),b0=vec2(.76,.82);vec2 e=smoothstep(a0-w,a0+w,g)*(1.-smoothstep(b0-w,b0+w,g));float mm=e.x*e.y*step(.35,vP.y),lod=smoothstep(.3,.9,max(w.x,w.y));mm=mix(mm,.27,lod);al*=.86+.2*fbm(q*.6)-.14*smoothstep(.06,.0,abs(g.y-.02))*(1.-lod);float r=h2(floor(c)+seed);vec3 rf=reflect(-V,n);vec3 gl=mix(vec3(.02,.025,.03),sky(vec3(rf.x,abs(rf.y),rf.z)),.18+.6*fr);gl=mix(gl,vec3(.5,.48,.44)*uHor*.35,step(.62,r)*.7);gl+=vec3(1.,.62,.3)*uLit*step(.55,r)*(.4+.8*r);
   vec3 c2=mix(al*E/3.14159,gl,mm);o=vec4(tone(mix(c2*uExp,uHor,1.-exp(-dist*uFog))),1.);return;}
  if(k==31){vec2 g=vL;vec3 rf=reflect(-V,n);float sf=smoothstep(.02,.0,abs(fract(g.y*3.)-.5)-.02);vec3 gd=vec3(1.,.72,.42)*(.55+.5*fbm(g*vec2(24.,9.)))*(.5+.6*g.y);float it=step(.5,fbm(g*vec2(40.,14.)+7.));gd=mix(gd,vC*.8,it*.55*step(g.y,.62));float bar=step(.985,fract(g.x*float(vK.z)))+step(fract(g.x*float(vK.z)),.015);vec3 cc=mix(gd*(.75+.7*uLit),sky(vec3(rf.x,abs(rf.y),rf.z)),.06+.7*fr);cc=mix(cc,vec3(.03),min(1.,bar+step(g.y,.03)+step(.97,g.y)));o=vec4(tone(cc*uExp),1.);return;}}
 if(k==6){// window: frame, curtains, a hint of the room, reflection. size and panes come in the colour
  vec2 z=vec2(sqrt(vC.r)*25.5,sqrt(vC.g)*25.5);float bb=floor(sqrt(vC.b)*255.+.5),pn=max(1.,floor(bb/20.)),st=float(vK.z);vec2 g=vL*z;float f=.055;float cx=fract(vL.x*pn)*z.x/pn;float d=min(min(cx,z.x/pn-cx),min(g.y,z.y-g.y));if(st==1.)d=min(d,abs(g.y-z.y*.32));float w=max(fwidth(g.x),fwidth(g.y));float fm=1.-smoothstep(f-w,f+w,d);fm=mix(fm,.3,smoothstep(.08,.4,w));
  float r=(bb-pn*20.)/9.5;vec3 I=normalize(vP-uE);vec3 tn=normalize(cross(vec3(0,1,0),n));float dp=max(-dot(I,n),.12);vec2 ro2=g+vec2(dot(I,tn),I.y)/dp*2.6;float sideC=smoothstep(.62,.55,min(vL.x,1.-vL.x)*4.)*(.75+.25*sin(g.x*46.));float ceilL=smoothstep(z.y+.2,z.y+1.1,ro2.y);float back=.35+.35*ns(ro2*.9+r*17.);vec3 room=mix(vec3(.16,.13,.11)*back,vec3(.42,.38,.33),ceilL*.6);room=mix(room,vec3(.62,.58,.52)*(.5+.5*sideC),sideC*.8);
  float on=step(.38,r);vec3 lit=vec3(1.,.66,.36);room=room*(uHor*.32+.04)+room*lit*(uLit*on*3.4+.18*on);
  vec3 rf=reflect(I,n);vec3 sk=sky(vec3(rf.x,abs(rf.y)+.02,rf.z));if(rf.y<.12)sk*=mix(.55,1.,smoothstep(-.1,.12,rf.y));vec3 c=mix(room,sk,clamp(.17+.75*pow(1.-max(dot(n,V),0.),3.),0.,1.));c+=uSunC*pow(max(dot(rf,uSun),0.),300.)*3.*sh;c=mix(c,uAcc*.0+vec3(.028,.027,.027)*(E*.4+.2),fm);if(uHi.y>0.&&float(vK.y)==uHi.y&&uInst==uHi.x)c=mix(c,uAcc*(1.+.2*sin(uT*3.)),.45);o=vec4(tone(mix(c*uExp,uHor,1.-exp(-dist*uFog))),1.);return;}
 vec3 c=al*E/3.14159+em;if(sp>0.){vec3 r=reflect(-V,n);vec3 S=sky(vec3(r.x,abs(r.y),r.z));c+=met>0.?S*al*.7:S*(sp+(1.-sp)*fr)*(1.-ro*1.5);c+=uSunC*sh*pow(max(dot(r,uSun),0.),mix(400.,20.,min(1.,ro*3.)))*sp*4.;}
 if(k==15)c+=al*uSunC*.16*sh*pow(max(dot(-V,uSun),0.),2.);
 if(uHi.y>0.&&float(vK.y)==uHi.y&&uInst==uHi.x)c=mix(c,uAcc*(1.+.2*sin(uT*3.)),.5);
 o=vec4(tone(mix(c*uExp,uHor,1.-exp(-dist*uFog))),1.);}`;
const SV=`#version 300 es
out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(q,.99999,1.);}`,SF=`#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform vec3 uR,uU,uF;${GLSL}
void main(){vec3 d=normalize(uR*q.x+uU*q.y-uF);vec3 c=d.y<0.?mix(uHor,uHor*.8,smoothstep(0.,-.3,d.y)):sky(d);c+=step(.9982,h2(floor(d.xz/(d.y+.4)*300.)))*step(.1,d.y)*uLit*.35;o=vec4(tone(c),1.);}`,
DV=`#version 300 es
layout(location=0)in vec3 aP;layout(location=2)in vec4 aC;layout(location=4)in vec2 aL;layout(location=5)in vec4 aI;layout(location=6)in vec4 aJ;uniform mat4 uL,uM;out vec2 vL;out float vY;flat out int k;void main(){vY=aP.y;float c=cos(aJ.w),z=sin(aJ.w);vec3 p=aP*aI.w;p=vec3(p.x*c+p.z*z,p.y,-p.x*z+p.z*c)+aI.xyz;vL=aL;k=int(aC.a*255.+.5);gl_Position=uL*uM*vec4(p,1.);}`,DF=`#version 300 es
precision mediump float;in vec2 vL;in highp float vY;flat in int k;uniform highp float uC;void main(){if(vY>uC)discard;if(k==15&&length(vL*2.-1.)>.72)discard;}`;
const MODES={day:{sun:nrm([-.55,.62,.56]),sc:[6.6,5.9,4.9],ze:[.16,.34,.74],ho:[.66,.78,.9],li:[0],am:[1.05,1,.95]},
 dusk:{sun:nrm([-.86,.2,.47]),sc:[4.6,2.5,1.25],ze:[.15,.2,.42],ho:[.92,.55,.36],li:[.45],am:[.62,.52,.55]},
 night:{sun:nrm([.4,.7,.45]),sc:[.16,.2,.32],ze:[.006,.011,.035],ho:[.035,.05,.1],li:[1],am:[.9,.95,1.2]}};
function GL(cv,film){const gl=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:!!film});if(!gl)return null;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};return{p,u:n=>u[n]??(u[n]=gl.getUniformLocation(p,n))}};
 const P=prog(VS,FS),S=prog(SV,SF),D=prog(DV,DF),none=gl.createVertexArray(),aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 const g={gl,P,S,D,
  mesh(b,inst){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,b.v,gl.STATIC_DRAW);const A=(i,n,t,z,o)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,28,o)};A(0,3,gl.FLOAT,false,0);A(1,4,gl.BYTE,true,12);A(2,4,gl.UNSIGNED_BYTE,true,16);A(3,4,gl.UNSIGNED_BYTE,true,20);A(4,2,gl.UNSIGNED_SHORT,true,24);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b.i,gl.STATIC_DRAW);let n=0;if(inst){gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(inst),gl.STATIC_DRAW);for(const[i,o]of[[5,0],[6,16]]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(i,1)}n=inst.length/8}return{a,ni:b.ni,nt:b.nt,n}},
  tex(src,fb=[120,120,120]){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(fb));const o={t,ready:!src};const set=(a,b)=>gl.texParameteri(gl.TEXTURE_2D,a,b);set(gl.TEXTURE_MIN_FILTER,gl.LINEAR);if(src){o.wait=new Promise(r=>{const im=new Image;im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);set(gl.TEXTURE_MIN_FILTER,gl.LINEAR);set(gl.TEXTURE_MAG_FILTER,gl.LINEAR);set(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);set(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);o.ready=true;r()};im.onerror=()=>r();im.src=src})}return o},
  draw(m,part){gl.bindVertexArray(m.a);if(!m.n){gl.vertexAttrib4f(5,0,0,0,1);gl.vertexAttrib4f(6,1,1,1,0)}const[c,o]=part=='t'?[m.nt,m.ni]:Array.isArray(part)?[part[1],part[0]]:[m.ni,0];if(!c)return;m.n?gl.drawElementsInstanced(gl.TRIANGLES,c,gl.UNSIGNED_INT,o*4,m.n):gl.drawElements(gl.TRIANGLES,c,gl.UNSIGNED_INT,o*4)},
  shadow(sz){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,sz,sz);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{t,f,sz}},
  common(p,st,eye,t,fog){const f=(n,a)=>gl.uniform3fv(p.u(n),a);f('uSun',st.sun);f('uSunC',st.sc);f('uZen',st.ze);f('uHor',st.ho);if(eye)f('uE',eye);gl.uniform1f(p.u('uLit'),st.li[0]);gl.uniform1f(p.u('uT'),t);gl.uniform1f(p.u('uFog'),fog)},
  sky(st,v,fov,asp,t){gl.useProgram(S.p);g.common(S,st,null,t,0);const h=Math.tan(fov/2);gl.uniform3fv(S.u('uR'),v.r.map(x=>x*h*asp));gl.uniform3fv(S.u('uU'),v.u.map(x=>x*h));gl.uniform3fv(S.u('uF'),v.f);gl.depthFunc(gl.LEQUAL);gl.bindVertexArray(none);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS)},
  bind(u,t){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.activeTexture(gl.TEXTURE0)}};
 gl.enable(gl.DEPTH_TEST);return g}
