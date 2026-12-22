{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),nf=n=>Math.round(n).toLocaleString('en-US'),usd=n=>`<span class="n">$${nf(n)}</span>`,N=n=>`<span class="n">${n}</span>`;
// opened inside Rasl Estate Global (?embed=1): Rasl keeps sale status, buying and team bonus
const EMBED=/[?&]embed=1/.test(location.search)&&parent!==self,p2=n=>String(n).padStart(2,'0');
// inside Rasl the pictures are its uploaded assets; on its own the page reads its own files
const U=p=>self.VPA?.[p]||p;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- facts from the catalogue and the price sheet ----------
const iso=t=>t.replace(/\d\+\d/g,'\u2066$&\u2069');
const T={
 '31':{n:'3+1',t:'A',a:163.42,net:135.1,sv:28.32,pm:750,p:122565,d:10000,m:890,fr:10000,k:15000,am:743,an:70,c:'#eee84e',r:[['دانیشتن',20.33],['چێشتخانە',18.91],['ڕێڕەو',18.76],['نوستنی سەرەکی',17.92],['گەرماوی سەرەکی',5],['باڵکۆنی سەرەکی',5.24],['دوو ژووری نوستن','13.22 × 2'],['گەرماو',5.5],['باڵکۆنی',11.9],['گۆڕینی جل',5.1]]},
 '21a':{n:'2+1',t:'A',a:129.36,net:106.94,sv:22.42,pm:770,p:99607,d:8000,m:750,fr:8000,k:12000,am:650,an:64,c:'#f0a03c',r:[['دانیشتن و چێشتخانە',36],['ڕێڕەو',9],['لۆبی',6.11],['نوستنی سەرەکی',17],['گەرماوی سەرەکی',5.1],['ژووری نوستن',12.12],['گەرماو',3.4],['باڵکۆنی',14.21],['گۆڕینی جل',4]]},
 '21b':{n:'2+1',t:'B',a:134.86,net:106.67,sv:28.19,pm:770,p:103842,d:8000,m:750,fr:8000,k:12000,am:646,an:71,c:'#d8757a',r:[['دانیشتن و چێشتخانە',36],['ڕێڕەو',6.37],['لۆبی',4.12],['نوستنی سەرەکی',18.6],['گەرماوی سەرەکی',5.83],['گۆڕینی جل',5.6],['ژووری نوستن',13.82],['گەرماو',5.61],['باڵکۆنی',10.72]]},
 '11':{n:'1+1',t:'B',a:84.5,net:66.83,sv:17.66,pm:790,p:66755,d:6000,m:500,fr:6000,k:10000,am:420,an:59,c:'#5fcb88',r:[['دانیشتن و چێشتخانە',30],['ڕێڕەو',3.8],['لۆبی',1.13],['ژووری نوستن',16.5],['گەرماو',5.16],['باڵکۆنی',10.24]]},
 '11c':{n:'1+1',t:'B',a:82.73,net:65.43,sv:17.29,pm:790,p:65357,d:3500,m:350,fr:3500,k:8000,am:350,an:104,c:'#b98ad6',r:[['دانیشتن و چێشتخانە',30.8],['ڕێڕەو',1.56],['لۆبی',4.36],['ژووری نوستن',18.2],['گەرماو',5.25],['باڵکۆنی',5.26]]},
 '01':{n:'0+1',t:'B',a:44.92,net:35.53,sv:9.39,pm:810,p:36385,d:3000,m:300,fr:3000,k:5000,am:231,an:58,c:'#4fbfe0',r:[['دانیشتن و چێشتخانە',24.21],['لۆبی',3.83],['گەرماو',3.25],['باڵکۆنی',4.24]]}};
const TK=['31','21a','21b','11','11c','01'],TEL=[['+964 750 998 1888','+9647509981888'],['+964 750 998 2888','+9647509982888']];
const small={A:1,B:1,C:1,D:1},utype=(k,u)=>small[k]?(u<3||u>6?'31':'21a'):(u<3||u==9||u==10?'21b':u==5||u==6?'01':u>10?'11c':'11');
// unit rectangles seen from above, [x0,y0,x1,y1] in 0..1 of the tower footprint, laid out as on the catalogue's block plan
function cells(k){const o={};if(small[k]){for(let u=1;u<=8;u++){const c=Math.ceil(u/2)-1,odd=u%2;o[u]=k=='D'?[odd?.5:0,(3-c)/4,odd?1:.5,(4-c)/4]:[c/4,odd?.5:0,(c+1)/4,odd?1:.5]}return o}
 for(let u=1;u<=10;u++){const c=Math.ceil(u/2)-1,odd=u%2,a=c/5,b=(c+1)/5;o[u]=k=='F'?[a,odd?0:.61,b,odd?.39:1]:k=='E'?[odd?.61:0,a,odd?1:.39,b]:[odd?0:.61,1-b,odd?.39:1,1-a]}
 o[11]=k=='F'?[0,.39,.3,.61]:k=='E'?[.39,0,.61,.3]:[.39,.7,.61,1];o[12]=k=='F'?[.7,.39,1,.61]:k=='E'?[.39,.7,.61,1]:[.39,0,.61,.3];return o}
const tname=t=>`${T[t].n}`,ukey=s=>`${s.k}-${s.f}-${s.u}`;
// ---------- state ----------
let M,GAL,gl,ext,env,shScene='',hi=null,flatK=null,fl=null,flTex={},dirty=2,spin=!calm,vr=false,tod='day',plan=false;
const S={k:null,f:20,u:null,t:'31'},units={};
let mode='site'; // site | dolls | walk | look
const cam={tg:[0,46,0],r:360,az:.5,po:.2,yaw:0,pit:0,fov:40,pos:[0,0,0],sx:0,sy:0},goal={};
const LT={
 day:{uSun:V.norm([-.55,.62,.62]),uSunC:[3.0,2.8,2.5],uSkyC:[.66,.74,.88],uGndC:[.40,.38,.33],uFogC:[.60,.71,.82],uZen:[.13,.29,.56],uNight:0,uExp:.62},
 dusk:{uSun:V.norm([-.72,.30,.60]),uSunC:[1.7,1.2,.95],uSkyC:[.50,.60,.95],uGndC:[.27,.25,.27],uFogC:[.64,.66,.82],uZen:[.15,.23,.54],uNight:.85,uExp:.68},
 night:{uSun:V.norm([.45,.6,.55]),uSunC:[.22,.28,.44],uSkyC:[.085,.11,.21],uGndC:[.05,.045,.05],uFogC:[.075,.09,.17],uZen:[.012,.018,.06],uNight:1,uExp:1.05}};
const loadImg=s=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=U(s)});
const hitT=k=>{const r=M.towers[k];return{cx:(r[0]+r[2])/2,cz:(r[1]+r[3])/2,w:r[2]-r[0],d:r[3]-r[1],r}};
function to(o,now){Object.assign(goal,o);if(now||calm)for(const k in goal)cam[k]=Array.isArray(goal[k])?[...goal[k]]:goal[k];dirty=2}
const portrait=()=>innerWidth<innerHeight;
function home(now){S.k||setHi();to({tg:[0,portrait()?52:44,4],r:portrait()?Math.min(640,300/Math.max(.45,innerWidth/innerHeight)+60):330,az:.62,po:portrait()?.20:.17,fov:40},now)}
function faceAz(k){const h=hitT(k),a=ALONG_X[k];return a?(h.cz>0?0:Math.PI):(h.cx>0?Math.PI/2:-Math.PI/2)}
function focus(){const h=hitT(S.k),y=fy(S.f)+1.6;to({tg:[h.cx,Math.max(34,Math.min(88,y)),h.cz],r:portrait()?265:205,az:faceAz(S.k)+.55,po:.13,fov:40})}
// ---------- highlight ----------
function setHi(){gl.free(hi);hi=null;if(!S.k){dirty=2;return}const g=new Geo,h=hitT(S.k),r=h.r,y=fy(S.f),e=.5;
 g.box(r[0]-e,y,r[1]-e,r[2]+e,y+FH,r[3]+e,[.95,.78,.28,S.u?.42:.72],14);
 if(S.u){const c=cells(S.k)[S.u],q=[r[0]+c[0]*h.w,r[1]+c[1]*h.d,r[0]+c[2]*h.w,r[1]+c[3]*h.d];g.box(q[0]-1.1,y-.1,q[1]-1.1,q[2]+1.1,y+FH+.1,q[3]+1.1,[1,.86,.3,.85],14)}
 hi=gl.mesh(g,{blend:true});dirty=2;tags()}
// ---------- render ----------
function scene(){
 if(mode=='site'||mode=='look'){const L=[...ext.all];if(hi&&mode=='site')L.push(hi);return L}
 const L=[...fl.body];if(mode=='dolls')L.push(fl.stage,fl.glass);else{L.push(fl.ceil);const h=hitT(S.k||'A'),o=[-h.cx,-fy(S.f)-.2,-h.cz-46];ext.out.forEach(m=>L.push({...m,off:o}));L.push(fl.glass)}return L}
function shadows(){const id=mode=='site'||mode=='look'?'s'+tod:mode+flatK;if(id==shScene)return;shScene=id;
 if(id[0]=='s')gl.shadow(ext.all,LT[tod].uSun,[0,30,0],185);else gl.shadow([...fl.body,...(mode=='walk'?[fl.ceil]:[])],inSun(),[0,1,0],12)}
const inSun=()=>mode=='dolls'?V.norm([-.5,1,.45]):flatK=='11c'?V.norm([-.78,.42,-.3]):V.norm([-.35,.45,-.8]);
function envNow(){const e={...LT[tod],uTime:0,uFog:.0006,uPlan:0,uIn:0,uStudio:0};if(tod=='night')e.uFog=.0007;
 if(mode=='dolls')Object.assign(e,{uSun:inSun(),uSunC:[2.1,2,1.8],uSkyC:[.95,.97,1.02],uGndC:[.7,.67,.62],uFogC:[.8,.8,.8],uZen:[.7,.75,.8],uNight:.25,uFog:0,uPlan:plan?1:0,uIn:1,uStudio:1,uExp:.72});
 if(mode=='walk'){const d=tod=='day'?1:tod=='dusk'?.6:.06;Object.assign(e,{uSun:inSun(),uSunC:tod=='day'?[3.6,3.2,2.6]:tod=='dusk'?[3.4,1.9,1]:[.2,.25,.4],uSkyC:V.add([.72,.65,.55],V.mul([.28,.32,.42],d)),uGndC:V.add([.60,.52,.42],V.mul([.22,.22,.22],d)),uIn:1,uNight:tod=='day'?.35:.8,uExp:.88})}return e}
function eyeOf(){if(mode=='walk'||mode=='look'){const cp=Math.cos(cam.pit);return{e:cam.pos,c:V.add(cam.pos,[Math.sin(cam.yaw)*cp,Math.sin(cam.pit),-Math.cos(cam.yaw)*cp])}}
 const cp=Math.cos(cam.po);return{e:V.add(cam.tg,[Math.sin(cam.az)*cp*cam.r,Math.sin(cam.po)*cam.r,Math.cos(cam.az)*cp*cam.r]),c:cam.tg}}
let VPm=null,scale=1;
function render(){const cv=$('c'),dpr=Math.min(devicePixelRatio||1,2)*scale,w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 shadows();const E=envNow(),{e,c}=eyeOf(),ms=scene(),near=mode=='site'||mode=='look'?1:.06,far=mode=='dolls'?160:3200,inside=mode=='walk'||mode=='look',fov=(inside?(portrait()&&!vr?Math.min(cam.fov*1.22,95):cam.fov):cam.fov)*Math.PI/180;
 if(vr){$('tags').hidden=$('rtags').hidden=$('fb').hidden=true;const W=w>>1;for(const s of[0,1]){const P=M4.persp(fov,W/h,near,far),f=V.norm(V.sub(c,e)),r=V.norm(V.cross(f,[0,1,0])),d=(inside?.032:cam.r*.012)*(s?1:-1),k=V.mul(r,d);gl.frame(ms,{...E,first:s==0},P,M4.look(V.add(e,k),V.add(c,k)),V.add(e,k),[s*W,0,W,h])}return}
 const P=M4.persp(fov,w/h,near,far);P[8]=cam.sx;P[9]=-cam.sy;const Vw=M4.look(e,c);gl.frame(ms,E,P,Vw,e,[0,0,w,h]);VPm=M4.mul(P,Vw);place()}
function roomTags(){const t=$('rtags'),on=(mode=='dolls'||mode=='walk')&&!vr&&!open&&flatK;t.hidden=!on;if(!on)return;const A=M.plans[flatK];if(t.k!=flatK){t.k=flatK;t.innerHTML=A.rooms.map((r,i)=>`<button data-r="${i}">${r[0]}</button>`).join('')}
 const used=[];[...t.children].forEach((b,i)=>{const q=A.rooms[i];let ok=true;if(mode=='walk'){const dx=q[1]-cam.pos[0],dz=q[2]-cam.pos[2],L=Math.hypot(dx,dz);ok=L>1.3;for(let k=.2;ok&&k<L;k+=.12){const x=cam.pos[0]+dx*k/L,z=cam.pos[2]+dz*k/L;if(A.walls.some(w=>!w[4]&&x>w[0]&&x<w[2]&&z>w[1]&&z<w[3]))ok=false}}
  const p=M4.app(VPm,[q[1],mode=='walk'?1.25:.9,q[2]]),x=(p[0]/p[3]*.5+.5)*innerWidth,y=(.5-p[1]/p[3]*.5)*innerHeight;ok=ok&&p[3]>0&&x>30&&x<innerWidth-30&&y>70&&y<innerHeight-150&&!used.some(u=>Math.abs(u[0]-x)<74&&Math.abs(u[1]-y)<32);if(ok)used.push([x,y]);b.style.display=ok?'':'none';b.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`})}
$('rtags').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.r;if(mode=='dolls'){await enter('walk');room(i,1)}else room(i)};
function badge(){const b=$('fb'),on=mode=='site'&&!vr&&S.k&&hi&&!view.on;b.hidden=!on;if(!on)return;const h=hitT(S.k),e=eyeOf().e,r=h.r,cs=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]].sort((a,c)=>Math.hypot(a[0]-e[0],a[1]-e[2])-Math.hypot(c[0]-e[0],c[1]-e[2]))[0],p=M4.app(VPm,[cs[0],fy(S.f)+FH/2,cs[1]]);b.textContent=S.f;b.style.transform=`translate(${(p[0]/p[3]*.5+.5)*innerWidth}px,${(.5-p[1]/p[3]*.5)*innerHeight}px) translate(-50%,-50%)`}
function place(){roomTags();badge();const on=mode=='site'&&!vr&&!view.on;const t=$('tags');t.hidden=!on;if(!on)return;const top=sheetTop(),used=[],ey=eyeOf().e,D=k=>{const h=hitT(k);return Math.hypot(h.cx-ey[0],h.cz-ey[2])};for(const b of[...t.children].sort((a,b)=>D(a.dataset.k)-D(b.dataset.k))){const h=hitT(b.dataset.k),p=M4.app(VPm,[h.cx,CROWN+7,h.cz]),x=(p[0]/p[3]*.5+.5)*innerWidth,y=(.5-p[1]/p[3]*.5)*innerHeight;b.style.transform=`translate(${x}px,${y}px)`;const cl=used.some(q=>Math.hypot(q[0]-x,q[1]-y)<36);if(!cl)used.push([x,y]);b.style.display=p[3]<0||y>top-20||y<(open?72:6)||cl&&b.dataset.k!=S.k?'none':''}}
const wide=()=>innerWidth>=800,sheetTop=()=>open&&!wide()?innerHeight-$('sheet').offsetHeight:innerHeight;
function shift(){const o=open&&!vr;goal.sx=o&&wide()?$('sheet').offsetWidth/innerWidth*(getComputedStyle($('sheet')).left=='0px'?-1:1):0;goal.sy=o&&!wide()?Math.min(.56,$('sheet').offsetHeight/innerHeight):0;dirty=2}
let last=0,slow=0;
function tick(t){requestAnimationFrame(tick);const dt=Math.min((t-last)/1000,.05);last=t;if(view.on||document.hidden)return;
 let mv=false;const k=1-Math.exp(-dt*5);
 for(const g in goal){const a=cam[g],b=goal[g];if(Array.isArray(b)){let m=0;for(let i=0;i<3;i++){const d=b[i]-a[i];a[i]+=d*k;m=Math.max(m,Math.abs(d))}if(m>.004)mv=true;else{cam[g]=[...b];delete goal[g]}}
  else{let d=b-a;if(g=='az'||g=='yaw')d=Math.atan2(Math.sin(d),Math.cos(d));cam[g]+=d*k;if(Math.abs(d)>.0006)mv=true;else{cam[g]=b;delete goal[g]}}}
 if((spin&&!drag.n&&!open&&(mode=='site'))||(vr&&!drag.n)){(mode=='walk'||mode=='look')?cam.yaw+=dt*.09:cam.az+=dt*.07;mv=true}
 if(mv||dirty>0){dirty--;const a=performance.now();render();if(mv){slow=slow*.9+(performance.now()-a+(dt>.045?20:0))*.1;if(slow>22&&scale>.6){scale-=.1;slow=0}}}}
// ---------- input ----------
const drag={n:0,p:new Map,mv:0},cv=$('c');
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);drag.p.set(e.pointerId,[e.clientX,e.clientY]);drag.n=drag.p.size;if(drag.n==1)drag.mv=0});
cv.addEventListener('pointermove',e=>{const o=drag.p.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];
 if(drag.n==1){drag.mv+=Math.abs(dx)+Math.abs(dy);if(drag.mv>6)spin=false;const q=5/Math.min(innerWidth,900);
  if(mode=='walk'||mode=='look'){delete goal.yaw;delete goal.pit;cam.yaw-=dx*q*.55;cam.pit=Math.max(-1.2,Math.min(1.2,cam.pit+dy*q*.55))}
  else{delete goal.az;delete goal.po;cam.az-=dx*q*.8;cam.po=Math.max(mode=='dolls'?.25:.02,Math.min(1.5,cam.po+dy*q*.6))}}
 else if(drag.n==2){const a=[...drag.p.entries()].find(v=>v[0]!=e.pointerId)[1],d0=Math.hypot(o[0]-a[0],o[1]-a[1]),d1=Math.hypot(e.clientX-a[0],e.clientY-a[1]);zoom(d0/d1);drag.mv=99;
  if(mode=='site'||mode=='dolls'){const s=cam.r*.0009/2;delete goal.tg;cam.tg=[cam.tg[0]-(Math.cos(cam.az)*dx+Math.sin(cam.az)*dy*.5)*s,Math.max(0,cam.tg[1]+dy*s),cam.tg[2]+(Math.sin(cam.az)*dx-Math.cos(cam.az)*dy*.5)*s]}}
 drag.p.set(e.pointerId,[e.clientX,e.clientY]);dirty=2});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(!drag.p.delete(e.pointerId))return;if(n=='pointerup'&&drag.n==1&&drag.mv<8)tap(e.clientX,e.clientY);drag.n=drag.p.size});
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
function zoom(f){spin=false;if(mode=='walk'||mode=='look')cam.fov=Math.max(25,Math.min(85,cam.fov*f));else{delete goal.r;const[a,b]=mode=='dolls'?[5,75]:[70,900];cam.r=Math.max(a,Math.min(b,cam.r*f))}dirty=2}
addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key=='Escape'){view.on?viewClose():vr?setVR(false):open?closeSheet():0}
 const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.08],ArrowDown:[0,-.08]}[e.key];if(view.on){if(e.key=='ArrowLeft')viewGo(1);if(e.key=='ArrowRight')viewGo(-1)}else if(d&&e.target==document.body){spin=false;if(mode=='walk'||mode=='look'){cam.yaw+=d[0];cam.pit+=d[1]}else{cam.az+=d[0];cam.po=Math.max(.02,Math.min(1.5,cam.po+d[1]))}dirty=2}});
function ray(x,y){const i=M4.inv(VPm),a=M4.app(i,[x/innerWidth*2-1,1-y/innerHeight*2,-1,1]),b=M4.app(i,[x/innerWidth*2-1,1-y/innerHeight*2,1,1]),p=a.slice(0,3).map(v=>v/a[3]),q=b.slice(0,3).map(v=>v/b[3]);return[p,V.norm(V.sub(q,p))]}
function tap(x,y){if(vr)return;const[o,d]=ray(x,y);
 if(mode=='site'){let best=1e9,hit=null;for(const k in M.towers){const r=M.towers[k],lo=[r[0],0,r[1]],hi=[r[2],CROWN,r[3]];let a=0,b=1e9;for(let i=0;i<3;i++){let t0=(lo[i]-o[i])/d[i],t1=(hi[i]-o[i])/d[i];if(t0>t1)[t0,t1]=[t1,t0];a=Math.max(a,t0);b=Math.min(b,t1)}if(a<b&&a<best){best=a;hit=[k,o[1]+d[1]*a]}}
  if(hit){S.k!=hit[0]&&(S.u=null);S.k=hit[0];S.f=Math.max(F0,Math.min(F1,F0+Math.floor((hit[1]-BASE)/FH)));spin=false;setHi();go('tower')}}
 else if(mode=='walk'&&d[1]<-.03){const t=-o[1]/d[1],p=V.add(o,V.mul(d,t)),A=M.plans[flatK];if(t<9&&!A.walls.some(w=>p[0]>w[0]-.25&&p[0]<w[2]+.25&&p[2]>w[1]-.25&&p[2]<w[3]+.25)&&p[0]>A.ext[0]&&p[0]<A.ext[2]&&p[2]>A.ext[1]&&p[2]<A.ext[3])to({pos:[p[0],1.6,p[2]]})}}
// ---------- modes ----------
async function flatLoad(t){S.t=t;if(flatK==t)return;const ims=flTex[t]||(flTex[t]=await Promise.all([loadImg(`t/f${t}.png`),loadImg(`t/p${t}.jpg`)]).then(a=>[gl.tex(a[0]),gl.tex(a[1])]));
 if(fl)[...fl.body,fl.ceil,fl.stage,fl.glass].forEach(m=>gl.free(m));fl=flat(gl,M.plans[t],ims);flatK=t;shScene=''}
async function enter(m,t){try{if(m!='site'&&m!='look')await flatLoad(t||S.t)}catch(e){return toast('وێنەکە بار نەبوو. دووبارە هەوڵ بدەوە.')}
 mode=m;for(const k in goal)delete goal[k];closeSheet();shScene='';
 if(m=='site'){cam.fov=40;S.k?(focus(),to({},1)):home(1)}
 if(m=='dolls'){const e=M.plans[flatK].ext,w=e[2]-e[0],h=e[3]-e[1],a=portrait()?.22:.42,q=innerWidth/innerHeight,R=Math.max((w*Math.cos(a)+h*Math.sin(a))/.728/q,(h*Math.cos(a)+w*Math.sin(a))*.95/.728*(portrait()?1.25:1.1))+3;Object.assign(cam,{tg:[0,.3,portrait()?h*.08:h*.04],r:R,az:a,po:1.02,fov:40})}
 if(m=='walk')room(0,1);
 if(m=='look')lookFrom();
 hud();shift();dirty=3}
function room(i,now){const A=M.plans[flatK],r=A.rooms[i];S.r=i;const w=A.win.map(q=>[(q[0]+q[2])/2,(q[1]+q[3])/2]).sort((a,b)=>Math.hypot(a[0]-r[1],a[1]-r[2])-Math.hypot(b[0]-r[1],b[1]-r[2]))[0];
 const out=/باڵکۆنی/.test(r[0]);let yaw=Math.atan2(w[0]-r[1],-(w[1]-r[2]));if(out)yaw+=Math.PI;
 // look across the longest clear direction, which shows a room best
 let best=-1;for(let k=0;k<24;k++){const a=k/24*6.283,dx=Math.sin(a),dz=-Math.cos(a);let L=.3;for(;L<8;L+=.15){const x=r[1]+dx*L,z=r[2]+dz*L;if(A.walls.some(q=>x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]))break}const sc=Math.min(L,6)+(out?(Math.cos(a-yaw)*3):Math.cos(a-yaw)*.8);if(sc>best){best=sc;S.y=a}}
 to({pos:[r[1],1.6,r[2]],yaw:S.y,pit:-.16,fov:70},now);hud()}
function lookFrom(){const k=S.k||(S.k='B'),h=hitT(k),c=cells(k)[S.u||(small[k]?3:5)],x=(c[0]+c[2])/2-.5,z=(c[1]+c[3])/2-.5,al=ALONG_X[k];let nx=0,nz=0;if((S.u||0)>10?!al:al)nz=z>=0?1:-1;else nx=x>=0?1:-1;
 if((S.u||0)>10){nx=al?(x>0?1:-1):0;nz=al?0:(z>0?1:-1)}
 const px=h.cx+(nx?nx*(h.w/2+.9):x*h.w),pz=h.cz+(nz?nz*(h.d/2+.9):z*h.d);Object.assign(cam,{pos:[px,fy(S.f)+1.7,pz],yaw:Math.atan2(nx,-nz),pit:-.2,fov:64})}
function hud(){const h=$('hud'),on=mode!='site'&&!vr;h.hidden=!on||open;$('bar').hidden=on||vr||open;$('top').hidden=vr;$('vrx').hidden=$('vrl').hidden=!vr;if(!on)return;
 const x=`<button class="pill" data-a="exit" aria-label="گەڕانەوە بۆ باڵەخانەکان">${ico('x')}</button>`,m=`<button class="pill" data-a="menu">مینیو</button>`,v=`<button class="pill" data-a="vr">VR</button>`;
 h.innerHTML=mode=='look'?`<p>${`باڵەخانەی ${N(S.k)}، نهۆمی ${N(S.f)}`}</p><div class="hb"><button class="pill" data-a="fl-" aria-label="نهۆمێک خوارەوە">−</button><button class="pill" data-a="fl+" aria-label="نهۆمێک سەرەوە">+</button>${v}${m}${x}</div>`
 :mode=='walk'?`<div class="seg">${M.plans[flatK].rooms.map((r,i)=>`<button data-r="${i}" aria-pressed="${i==S.r}">${r[0]}</button>`).join('')}</div><div class="hb"><button class="pill" data-a="dolls">لە سەرەوە</button>${v}${m}${x}</div>`
 :`<div class="seg">${TK.map(t=>`<button data-t="${t}" aria-pressed="${t==flatK}">${N(T[t].n+' · '+T[t].a)}</button>`).join('')}</div><div class="hb"><button class="pill" data-a="walk">بچۆ ژوورەوە، 360°</button><button class="pill" data-a="plan">${plan?'ڕووی زەوی':'نەخشە'}</button>${m}${x}</div>`;const p=h.querySelector('.seg [aria-pressed=true]');if(p){const g=p.parentNode,a=p.getBoundingClientRect(),b=g.getBoundingClientRect();g.scrollLeft+=a.left+a.width/2-b.left-b.width/2}}
$('hud').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.r)room(+d.r);else if(d.t)enter('dolls',d.t);else act(d.a)};
function act(a,v){switch(a){case'exit':enter('site');break;case'menu':go('menu',1);break;case'vr':setVR(true);break;case'dolls':enter('dolls',v);break;case'walk':enter('walk',v);break;case'plan':plan=!plan;hud();dirty=2;break;
 case'look':enter('look');break;case'fl+':case'fl-':S.f=Math.max(F0,Math.min(F1,S.f+(a=='fl+'?1:-1)));to({pos:[cam.pos[0],fy(S.f)+1.7,cam.pos[2]]});hud();break}}
function setVR(v){vr=v;if(v){if(mode=='site'||mode=='dolls'){mode=='dolls'?enter('walk'):enter('look')}closeSheet();document.documentElement.requestFullscreen?.().catch(()=>{});toast('مۆبایلەکە بخە ناو چاویلکەی VR. دیمەنەکە خۆی بە هێواشی دەسوڕێتەوە.')}else if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});hud();shift();dirty=3}
$('vrx').onclick=()=>setVR(false);
function tags(){const t=$('tags');if(!t.children.length){t.innerHTML=Object.keys(M.towers).map(k=>`<button class="tag" data-k="${k}" aria-label="باڵەخانەی ${k}">${k}</button>`).join('');t.onclick=e=>{const k=e.target.dataset.k;if(k)pick(k)}}for(const b of t.children)b.classList.toggle('on',b.dataset.k==S.k)}
function pick(k){if(S.k!=k)S.u=null;S.k=k;spin=false;if(mode!='site')enter('site');setHi();go('tower')}
// ---------- menu sheet ----------
const IC={view:'M3 19l6-9 4 6 2.500-3.500L21 19zM17 8.500a2 2 0 100-4 2 2 0 000 4',x:'M6 6l12 12M18 6L6 18',tower:'M5 21V5l7-2v18M12 8h7v13M3 21h18M8 8v0M8 12v0M8 16v0M15.500 12v0M15.500 16v0',plan:'M4 4h16v16H4zM4 12h7M11 4v4M11 12v3M11 20v-1M14 12h6',cube:'M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9',coin:'M4 7h16v10H4zM12 14a2 2 0 100-4 2 2 0 000 4M7 10v4M17 10v4',eye:'M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6',vr:'M3 8h18v9h-5l-2.500-3h-3L8 17H3zM7.500 11.500v0M16.500 11.500v0',pic:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9v0',star:'M12 3v3M12 18v3M3 12h3M18 12h3M12 8l1.300 2.700L16 12l-2.700 1.300L12 16l-1.300-2.700L8 12l2.700-1.300z',pin:'M12 21s7-6.200 7-11.500A7 7 0 005 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 100-5 2.500 2.500 0 000 5',book:'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',info:'M12 21a9 9 0 100-18 9 9 0 000 18M12 11v5M12 8v0',tel:'M6 3h4l2 5-2.500 1.500a11 11 0 005 5L16 12l5 2v4a3 3 0 01-3 3A15 15 0 013 6a3 3 0 013-3z',crm:'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7M3 20c0-3.500 2.700-6 6-6s6 2.500 6 6M16 5.500a3 3 0 010 5.500M18 14.500c1.900.8 3 2.900 3 5.500',sun:'M12 16a4 4 0 100-8 4 4 0 000 8M12 3v2M12 19v2M3 12h2M19 12h2'};
const ico=k=>`<svg class="k" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
let open=false,stack=[],cur=null,admin=false,leads=[],leadState='wait',db=null,editId=null,find='',stg='';
const seg=(name,o,v)=>`<div class="seg">${o.map(([k,t])=>`<button data-s="${name}" data-v="${k}" aria-pressed="${k==v}">${t}</button>`).join('')}</div>`;
const st=k=>units[k],STN={free:'بەردەستە',held:'حجزکراوە',sold:'فرۆشراوە',na:'نەکراوەتەوە'};
// plan pictures are rendered from the same 3D flat, 3% wider than its extent on each side
const nplan=t=>{const A=M.plans[t],e=A.ext,w=(e[2]-e[0])*1.06,h=(e[3]-e[1])*1.06,x0=(e[0]+e[2])/2-w/2,y0=(e[1]+e[3])/2-h/2;return`<div class="np" style="aspect-ratio:${(w/h).toFixed(4)};max-width:${Math.round(560*w/h)}px"><img src="${U(`t/n${t}.jpg`)}" alt="نەخشەی ناو شوقەی ${T[t].n}">${A.rooms.map((q,i)=>`<button data-a="room:${t}:${i}" style="left:clamp(${q[0].replace('ژووری ','').length*4+10}px,${((q[1]-x0)/w*100).toFixed(1)}%,calc(100% - ${q[0].replace('ژووری ','').length*4+10}px));top:${((q[2]-y0)/h*100+(/^(21a:5|21b:5)$/.test(t+':'+i)?9:0)).toFixed(1)}%">${q[0].replace("ژووری ","")}</button>`).join('')}</div>`};
const HINT='<p class="mute">پەنجە لە ناوی ژوورێک بدە بۆ چوونە ناوی.</p>';
const VIEWS={
 menu:{t:'مینیو',h:()=>`<div class="tiles">${[['go:towers','tower','باڵەخانەکان'],['go:tower','plan','نهۆم و شوقە'],['go:types','cube','شوقە بە 3D'],['go:pay','coin','نرخ و قیست'],['walkmenu','eye','ناو شوقە 360°'],['look','view','دیمەنی نهۆم'],['vr','vr','چاویلکەی VR'],['go:photos','pic','وێنە و ڤیدیۆ'],['go:serv','star','خزمەتگوزاری'],['go:loc','pin','شوێن'],['go:about','info','دەربارەی پرۆژە'],['go:cat','book','کەتەلۆگ'],...(EMBED?[]:[['go:contact','tel','پەیوەندی']]),...(admin?[['go:crm','crm','CRM کڕیاران']]:[])].map(([a,i,t],n,l)=>`<button data-a="${a}"${n==l.length-1?` style="grid-column:span ${3-n%3}"`:''}>${ico(i)}${t}</button>`).join('')}</div>
  <div><p class="mute">کاتی ڕۆژ</p>${seg('tod',[['day','ڕۆژ'],['dusk','ئێوارە'],['night','شەو']],tod)}</div>
  <button class="btn" data-a="spin">${spin?'وەستاندنی سووڕانەوە':'سووڕانەوەی 360° بە دەوری پرۆژەکە'}</button>`},
 towers:{t:'باڵەخانەکان',h:()=>`<div class="tiles" style="grid-template-columns:repeat(4,minmax(0,1fr))">${Object.keys(M.towers).map(k=>`<button data-a="pick:${k}"><b class="big">${k}</b><span class="mute">${small[k]?`${N('3+1')}، ${N('2+1')}`:`${N('2+1')} تا ${N('0+1')}`}</span></button>`).join('')}</div><p class="mute">A تا D: هەر نهۆمێک ${N(8)} شوقە، ڕووبەری نهۆم ${N('1171.12')} م². E تا H: هەر نهۆمێک ${N(12)} شوقە، ڕووبەری نهۆم ${N('1132.74')} م².</p>`},
 tower:{half:1,t:()=>`باڵەخانەی ${S.k}`,on(){if(!S.k){S.k='B'}if(mode!='site'){mode='site';shScene='';hud()}setHi();focus()},h:()=>`${seg('k',Object.keys(M.towers).map(k=>[k,k]),S.k)}
  <p class="mute">ژمارەی نهۆم هەڵبژێرە:</p><div class="fn">${Array.from({length:F1-F0+1},(_,i)=>i+F0).map(f=>`<button data-f="${f}" aria-pressed="${f==S.f}" aria-label="نهۆمی ${f}">${f}</button>`).join('')}</div>
  <button class="btn p" data-a="go:flats">شوقەکانی نهۆمی&nbsp;${N(S.f)}</button>`},
 flats:{half:1,t:()=>`باڵەخانەی ${S.k}، نهۆمی ${S.f}`,on(){if(!S.k)S.k='B';S.u=null;setHi();focus()},h:()=>`<p class="mute">شوقەیەک هەڵبژێرە:</p><div>${planSvg()}</div><p class="mute">دابەشکردنی شوقەکان بەپێی کەتەلۆگە. ئاراستەی نەخشەی ناو هەر شوقەیەک بۆ ڕوونکردنەوەیە.</p>`},
 unit:{full:1,t:()=>`شوقەی ${ukey(S)}`,on(){focus()},h(){const t=utype(S.k,S.u),x=T[t],s=st(ukey(S));return`<div class="kv"><div>جۆر<b>${N(x.n)}</b></div><div>ڕووبەر، م²<b>${N(x.a)}</b></div><div>نرخ<b>${usd(x.p)}</b></div></div>
  ${nplan(t)}${HINT}
  <div class="row"><button class="btn p" data-a="walk:${t}">بچۆ ژوورەوە 360°</button><button class="btn p" data-a="dolls:${t}">شوقەکە بە 3D</button></div>
  <div class="row"><button class="btn" data-a="look">دیمەن لەم نهۆمەوە</button><button class="btn" data-a="pay:${t}">نرخ و قیست</button></div>
  <p>${s?`<b class="${s}">${STN[s]}</b>`:'<span class="mute">بۆ دڵنیابوون لە بەردەستبوونی ئەم شوقەیە، پەیوەندی بکە.</span>'}</p>
  ${EMBED?(s=='na'||s=='sold'?'<button class="btn" data-a="rasl">وردەکاری لە ڕاسڵ</button>':'<button class="btn p" data-a="rasl">کڕین، حجز و پێشنیاری نرخ</button>'):`<a class="btn" target="_blank" rel="noopener" href="${wa(TEL[0][1],askText())}">داواکردنی ئەم شوقەیە بە واتسئاپ</a>`}
  ${admin?`<div><p class="mute">دۆخی فرۆشتن، تەنها تۆ دەیگۆڕیت</p>${seg('ust',[['','نەزانراو'],...Object.entries(STN).filter(x=>x[0]!='na')],s||'')}</div><button class="btn" data-a="leadunit">تۆمارکردنی کڕیار بۆ ئەم شوقەیە</button>`:''}`}},
 types:{t:'شوقە بە 3D',h:()=>TK.map(t=>`<button class="li" data-a="type:${t}"><img src="${U(`t/n${t}.jpg`)}" alt="" loading="lazy"><span><b>${N(T[t].n)}</b><span class="mute">${N(T[t].a)} م²، جۆری ${T[t].t}</span></span><em>${usd(T[t].p)}</em></button>`).join('')},
 type:{full:1,t:()=>`شوقەی ${T[S.t].n}، ${T[S.t].a} م²`,h(){const x=T[S.t];return`${nplan(S.t)}${HINT}<div class="row"><button class="btn p" data-a="dolls:${S.t}">بینین بە 3D</button><button class="btn p" data-a="walk:${S.t}">بچۆ ژوورەوە 360°</button></div>
  <div class="kv"><div>گشتی، م²<b>${N(x.a)}</b></div><div>ڕاستەقینە، م²<b>${N(x.net)}</b></div><div>خزمەتگوزاری، م²<b>${N(x.sv)}</b></div></div><div>${x.r.map(r=>`<div class="li"><span>${r[0]}</span><em>${N(r[1])} م²</em></div>`).join('')}</div>
  <h3>نەخشەی کەتەلۆگ</h3><img class="im" src="${U(`t/p${S.t}.jpg`)}" loading="lazy" alt="نەخشەی کەتەلۆگی شوقەی ${x.n}"><button class="btn" data-a="pay:${S.t}">نرخ و قیست</button>`}},
 pay:{full:1,t:'نرخ و قیست',h(){const x=T[S.t],b=x.p-x.d-x.fr-x.k-x.am*x.an,w=v=>`style="--w:${Math.max(2,v/x.p*100)}%"`,r=(t,v,s='')=>`<div><span>${t}</span><b>${usd(v)}</b><i ${w(v)}></i>${s?`<small>${s}</small>`:''}</div>`;
  return`${seg('t',TK.map(t=>[t,N(T[t].n+' · '+T[t].a)]),S.t)}<div><p class="mute">نرخی گشتی، ${N(x.a)} م² × ${usd(x.pm)}</p><p class="big">${usd(x.p)}</p></div>
  <div class="pay">${r('پێشەکی',x.d)}${r(`قیستی مانگانە: ${usd(x.m)}`,b,`نزیکەی ${N(Math.round(b/x.m))} مانگ تا وەرگرتنی کلیل. ئەم ژمارەیە لە نرخی گشتییەوە حیساب کراوە.`)}${r('تەواوبوونی هەیکەل',x.fr)}${r('وەرگرتنی کلیل',x.k)}${r(`دوای کلیل، مانگانە: ${usd(x.am)}`,x.am*x.an,`${N(x.an)} مانگ`)}</div>
  <div class="row"><button class="btn" data-a="copypay">کۆپیکردنی ئۆفەر</button><button class="btn" data-a="type:${S.t}">نەخشەی شوقە</button></div>`}},
 photos:{t:'وێنە و ڤیدیۆ',full:1,h:(at=0)=>`<video src="${U(`promo.mp4`)}" poster="${U(`thumb.jpg`)}" controls playsinline preload="none"></video>${[['ext','دەرەوە'],['int','ناوەوەی شوقە'],['svc','لۆبی، مەلەوانگە، هۆڵی وەرزش'],['shop','خزمەتگوزاری بازرگانی']].map(([k,t])=>`<h3>${t}</h3><div class="ph">${GAL[k].map((g,i)=>`<button data-a="ph:${k}:${i}" aria-label="${t} ${i+1}"><i style="background-position:${at%7/6*100}% ${Math.floor(at++/7)/6*100}%"></i></button>`).join('')}</div>`).join('')}`},
 serv:{t:'خزمەتگوزارییەکان',h:()=>[['ناو پرۆژەکە',['پارکینگ بۆ 2670 ئۆتۆمبێل','مەلەوانگە','هۆڵی وەرزش','یاریگای تێنس','یاریگای منداڵان','شوێنی باربیکیو','پاسەوانی','دەروازەی جیا','سیستەمی گازی LPG','سیستەمی پاککردنەوەی ئاو','سیستەمی دەنگ','8800 م² سەوزایی']],['بازرگانی',['سوپەرمارکێت','چێشتخانە','کافێ','قوتابخانە','دەرمانخانە','سالۆنی جوانکاری','ناوەندی بازاڕکردن','ئۆفیس']]].map(([h,l])=>`<h3>${h}</h3><div class="row">${l.map(x=>`<span class="btn" style="flex:0 1 auto;min-height:38px;font-size:15px">${x}</span>`).join('')}</div>`).join('')+`<button class="btn p" data-a="go:photos">وێنەکان ببینە</button>`},
 loc:{t:'شوێن',h:()=>`<button data-a="map"><img class="im" src="${U(`g/map.jpg`)}" alt="نەخشەی شوێنی ڤارپارک لەسەر ڕێگای پیرمام"></button><p>هەولێر، ڕێگای سەرەکی پیرمام، نزیک شاوێس.</p><div>${[['نەخۆشخانە','400 م',1],['بەنزینخانە','200 م',1],['پارکی سامی عەبدولڕەحمان','11 کم',10],['فڕۆکەخانە','15 کم',11],['زانکۆی سەڵاحەدین','14 کم',12],['قەڵای هەولێر','10 کم',13]].map(r=>`<div class="li"><span>${r[0]}<span class="mute">، ${r[1]}</span></span><em>${r[2]} خولەک</em></div>`).join('')}</div>`},
 about:{t:'دەربارەی ڤارپارک',h:()=>`<img class="im" src="${U(`g/71.jpg`)}" alt=""><div class="kv">${[['باڵەخانە',8],['یەکە',nf(2800)],['نهۆم',35],['زەوی، م²',nf(33535.93)],['ڕووبەری بینا، م²',nf(15672)],['سەوزایی، م²',nf(8800)],['پارکینگ',nf(2670)],['شوقە لە هەر نهۆم','8 / 12'],['نرخ لە',`$${nf(36385)}`]].map(r=>`<div>${r[0]}<b>${N(r[1])}</b></div>`).join('')}</div><p>شوقەکان لە نهۆمی ${N(3)} تا ${N(35)} دان: ستۆدیۆ، ${N('1+1')}، ${N('2+1')} و ${N('3+1')}. پرۆژەی گرووپی دابین (Dabin Group)، لەسەر ڕێگای پیرمام.</p><p class="mute">مۆدێلی 3D بۆ ڕوونکردنەوەیە و لەسەر نەخشە و وێنەکانی کەتەلۆگی 2024 دروست کراوە. کەلوپەلی ناو شوقەکان نموونەن.</p>`},
 cat:{t:'کەتەلۆگ',full:1,h:()=>Array.from({length:32},(_,i)=>`<button data-a="cat:${i}" aria-label="لاپەڕە ${i+1}"><img class="im" src="${U(`p/p-${String(i+1).padStart(2,'0')}.jpg`)}" width="1455" height="1029" loading="lazy" alt="لاپەڕە ${i+1}"></button>`).join('')},
 contact:{t:'پەیوەندی',h:()=>TEL.map(t=>`<div class="li"><span><b class="n" style="text-align:right">${t[0]}</b></span><a class="btn p" href="tel:${t[1]}">تەلەفۆن</a><button class="btn" data-a="copy:${t[1]}">کۆپی</button></div>`).join('')+`<a class="btn p" target="_blank" rel="noopener" href="${wa(TEL[0][1],askText())}">نامە بە واتسئاپ</a><p>ناونیشان: هەولێر، ڕێگای سەرەکی پیرمام.</p>`},
 crm:{t:'CRM کڕیاران',full:1,wide:1,h(){if(!admin)return`<p>ئەم بەشە تەنها بۆ خاوەن و تیمی فرۆشتنە. بە هەژماری خاوەنی پەڕەکە لە Claude بیکەرەوە.</p>`;
  if(leadState!='ok')return`<p>${leadState=='err'?'لیستی کڕیاران نەکرایەوە. پەڕەکە دابخە و دووبارە بیکەرەوە.':'لیستی کڕیاران دەهێنرێت…'}</p>`;
  const act=leads.filter(l=>l.stage!='sold'&&l.stage!='lost'),due=act.filter(l=>l.next&&l.next<=today()),L=leads.filter(l=>(!stg||(stg=='due'?due.includes(l):l.stage==stg))&&(!find||(l.name+' '+l.phone+' '+(l.unit||'')).toLowerCase().includes(find.toLowerCase()))).sort((a,b)=>(a.next||'9')<(b.next||'9')?-1:1);
  return`<div class="kv"><div>کڕیاری چالاک<b>${N(act.length)}</b></div><div>دەبێت ئەمڕۆ پەیوەندی بکرێت<b class="${due.length?'sold':''}">${N(due.length)}</b></div><div>فرۆشراو<b>${N(leads.filter(l=>l.stage=='sold').length)}</b></div></div>
  <button class="btn p" data-a="lead:">زیادکردنی کڕیار</button>${leads.length?`<input id="find" type="search" placeholder="ناو، ژمارە یان شوقە" aria-label="گەڕان" value="${esc(find)}">${seg('stg',[['','هەموو'],['due','ئەمڕۆ'],...Object.entries(STG)],stg)}<div id="leads">${L.map(l=>`<button class="li" data-a="lead:${l.id}"><span><b>${esc(l.name)}</b><span class="mute"><span class="n">${esc(l.phone)}</span>${l.type&&T[l.type]?'، '+N(T[l.type].n):''}${l.unit?'، '+N(esc(l.unit)):''}</span></span><span style="flex:none;display:grid;gap:4px;justify-items:end"><span class="st">${STG[l.stage]||''}</span>${l.next?`<span class="st n ${due.includes(l)?'due':''}">${esc(l.next)}</span>`:''}</span></button>`).join('')||'<p class="mute">هیچ کڕیارێک نەدۆزرایەوە.</p>'}</div>`:'<p>هێشتا کڕیارت تۆمار نەکردووە. یەکەم کڕیار زیاد بکە: ناو، ژمارە، جۆری شوقە و کاتی پەیوەندی داهاتوو.</p>'}`}},
 lead:{t:()=>editId?'زانیاری کڕیار':'کڕیاری نوێ',full:1,wide:1,h(){const l=leads.find(x=>x.id==editId)||draft(),o=(L,v)=>L.map(([k,t])=>`<option value="${k}"${k==(v||'')?' selected':''}>${iso(t)}</option>`).join('');return`<form id="lf" style="display:grid;gap:12px"><label>ناو<input id="l-name" required maxlength="80" value="${esc(l.name)}" autocomplete="off"></label><label>ژمارەی مۆبایل<input id="l-phone" required inputmode="tel" dir="ltr" maxlength="24" placeholder="0750 000 0000" value="${esc(l.phone)}" autocomplete="off"></label>
  <div class="two"><label>جۆری شوقە<select id="l-type">${o([['','دیاری نەکراوە'],...TK.map(t=>[t,`${T[t].n}، ${T[t].a} م²`])],l.type)}</select></label><label>شوقە<input id="l-unit" dir="ltr" maxlength="12" placeholder="A-12-3" value="${esc(l.unit)}"></label>
  <label>قۆناغ<select id="l-stage">${o(Object.entries(STG),l.stage||'new')}</select></label><label>پەیوەندی داهاتوو<input id="l-next" type="date" value="${esc(l.next)}"></label><label>بودجە بە دۆلار<input id="l-budget" inputmode="numeric" dir="ltr" maxlength="12" value="${esc(l.budget)}"></label><label>لە کوێوە هات<select id="l-src">${o([['','دیاری نەکراوە'],['fb','فەیسبووک'],['ig','ئینستاگرام'],['tt','تیکتۆک'],['wa','واتسئاپ'],['ref','ناسیاو'],['walk','سەردانی ئۆفیس']],l.src)}</select></label></div>
  <label>تێبینی<textarea id="l-note" maxlength="2000">${esc(l.note)}</textarea></label><button class="btn p" id="l-save">پاشەکەوتکردن</button></form>${editId?`<div class="row"><a class="btn" href="tel:${esc(intl(l.phone))}">تەلەفۆن</a><a class="btn" target="_blank" rel="noopener" href="${wa(intl(l.phone),l.type&&T[l.type]?offer(l.type,l.unit):'سڵاو، لە ڤارپارکەوە.')}">ناردنی ئۆفەر بە واتسئاپ</a></div><button class="btn bad" data-a="del">سڕینەوەی کڕیار</button>`:''}`}}
};
const STG={new:'نوێ',call:'پەیوەندی کرا',visit:'سەردان',deal:'گفتوگۆی نرخ',sold:'فرۆشرا',lost:'وازی هێنا'};
const today=()=>{const d=new Date;return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const intl=p=>{let d=String(p||'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/\D/g,'');if(d.startsWith('00'))d=d.slice(2);if(d.startsWith('0'))d='964'+d.slice(1);else if(d.length==10&&d[0]=='7')d='964'+d;return'+'+d};
const wa=(p,t)=>`https://wa.me/${p.replace(/\D/g,'')}?text=${encodeURIComponent(iso(t))}`;
const askText=()=>S.u?`سڵاو، زانیاریم دەوێت دەربارەی شوقەی ${ukey(S)} لە ڤارپارک (${T[utype(S.k,S.u)].n}، ${T[utype(S.k,S.u)].a} م²).`:'سڵاو، زانیاریم دەوێت دەربارەی شوقەکانی ڤارپارک.';
const offer=(t,u)=>{const x=T[t];return`ڤارپارک، هەولێر، ڕێگای پیرمام\nشوقەی ${x.n}${u?` (${u})`:''}، ${x.a} م²\nنرخی گشتی: $${nf(x.p)}\nپێشەکی: $${nf(x.d)}\nقیستی مانگانە: $${nf(x.m)}\nتەواوبوونی هەیکەل: $${nf(x.fr)}\nوەرگرتنی کلیل: $${nf(x.k)}\nدوای کلیل: $${nf(x.am)} مانگانە، ${x.an} مانگ`};
function draft(){try{return JSON.parse(localStorage.getItem('vp-draft'))||{}}catch{return{}}}
const form=()=>Object.fromEntries(['name','phone','type','unit','stage','next','budget','src','note'].map(k=>[k,$('l-'+k).value.trim()]));
const TONE={'31':'#e9dcc3','21a':'#d9c4a0','21b':'#d6cbb8','11':'#cdd2c0','11c':'#d8d3cb','01':'#c9d3d6'};
function planSvg(){const h=hitT(S.k),W=300,H=W*h.d/h.w,c=cells(S.k);return`<svg class="plan" viewBox="0 0 ${W} ${H}" role="group" aria-label="شوقەکانی نهۆم">${Object.entries(c).map(([u,q])=>{const t=utype(S.k,+u),x=q[0]*W,y=q[1]*H,w=(q[2]-q[0])*W,g=(q[3]-q[1])*H,z=st(`${S.k}-${S.f}-${u}`),e=M.plans[t].ext,a=(e[2]-e[0])/(e[3]-e[1]),tb=19,iw=w-6,ih=g-tb-4,rot=(a>1)!=(iw>ih),cx=x+w/2,cy=y+tb+ih/2,bw=rot?ih:iw,bh=rot?iw:ih;
 return`<g data-u="${u}" role="button" tabindex="0" aria-label="شوقەی ${u}، ${T[t].n}، ${T[t].a} م²"><rect x="${x+1}" y="${y+1}" width="${w-2}" height="${g-2}" rx="5" fill="${TONE[t]}"/><image href="${U(`t/n${t}.jpg`)}" x="${cx-bw/2}" y="${cy-bh/2}" width="${bw}" height="${bh}" ${rot?`transform="rotate(90 ${cx} ${cy})"`:''} opacity="${z=='sold'?.3:1}"/><text x="${cx}" y="${y+14}"><tspan>${u}</tspan><tspan class="s" dx="5">${z&&z!='free'?STN[z]:T[t].n}</tspan></text></g>`}).join('')}</svg>`}
function show(){const v=VIEWS[cur];$('ttl').innerHTML=(typeof v.t=='function'?v.t():v.t).replace(/\d\+\d/g,'<bdi dir="ltr">$&</bdi>');$('body').innerHTML=v.h();$('sheet').className=(open?'open ':'')+(v.half?'half ':'')+(v.full?'full ':'')+(v.wide?'wide':'');$('back').hidden=!stack.length;for(const p of $('body').querySelectorAll('.seg [aria-pressed=true]')){const g=p.parentNode,a=p.getBoundingClientRect(),b=g.getBoundingClientRect();g.scrollLeft+=a.left+a.width/2-b.left-b.width/2}requestAnimationFrame(shift)}
function go(n,root){if(root||!open)stack=n=='menu'?[]:['menu'];else if(cur!=n)stack.push(cur);cur=n;open=true;VIEWS[n].on?.();show();$('body').scrollTop=0;hud()}
function closeSheet(){open=false;$('sheet').classList.remove('open');hud();shift()}
$('menuBtn').onclick=()=>go('menu',1);$('close').onclick=closeSheet;$('back').onclick=()=>{cur=stack.pop()||'menu';VIEWS[cur].on?.();show()};
let tt;function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3800)}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('کۆپی کرا')}catch{toast('کۆپی نەکرا')}}
$('body').addEventListener('click',async e=>{const u=e.target.closest('[data-u]');if(u){S.u=+u.dataset.u;setHi();return go('unit')}
 const F=e.target.closest('[data-f]');if(F){S.f=+F.dataset.f;S.u=null;setHi();return go('flats')}
 const b=e.target.closest('button');if(!b)return;const{a,s,v}=b.dataset;
 if(s){if(s=='tod'){tod=v;shScene='';dirty=3}if(s=='k'){S.k=v;S.u=null;setHi();focus()}if(s=='t')S.t=v;if(s=='stg')stg=v;if(s=='ust')return setUnit(v);show();return}
 if(!a)return;const[c,p,q]=a.split(':');
 if(c=='go')go(p);else if(c=='pick')pick(p);else if(c=='type'){S.t=p;go('type')}else if(c=='pay'){S.t=p;go('pay')}
 else if(c=='walkmenu')enter('walk',S.u?utype(S.k,S.u):S.t);else if(c=='walk'||c=='dolls')enter(c,p);else if(c=='rasl')parent.postMessage({type:'rasl-unit',code:`${S.k}-${p2(S.f)}-${p2(S.u)}`},location.origin);else if(c=='look')enter('look');else if(c=='vr')setVR(true);
 else if(c=='spin'){spin=!spin;if(spin){if(mode!='site')enter('site');S.k=S.u=null;setHi();home();closeSheet()}else show()}
 else if(c=='room'){await enter('walk',p);room(+q,1)}
 else if(c=='ph')viewOpen(GAL[p].map(g=>`g/${g[0]}.jpg`),+q);else if(c=='cat')viewOpen(Array.from({length:32},(_,i)=>`p/p-${String(i+1).padStart(2,'0')}.jpg`),+p);else if(c=='map')viewOpen(['g/map.jpg'],0);
 else if(c=='copy')copy(p);else if(c=='copypay')copy(iso(offer(S.t)));
 else if(c=='lead'){editId=p||null;go('lead')}else if(c=='leadunit'){editId=null;try{localStorage.setItem('vp-draft',JSON.stringify({...draft(),unit:ukey(S),type:utype(S.k,S.u)}))}catch{}go('lead')}
 else if(c=='del'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='دڵنیای؟ دووبارە دایبگرە بۆ سڕینەوە';return}b.disabled=true;try{await db.doc('leads/'+editId).delete();toast('سڕایەوە');cur='crm';stack=['menu'];show()}catch{b.disabled=false;toast('نەسڕایەوە. دووبارە هەوڵ بدەوە.')}}});
$('body').addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.dataset.u){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
$('body').addEventListener('input',e=>{if(e.target.id=='find'){find=e.target.value;const p=e.target.selectionStart;show();const i=$('find');i.focus();try{i.setSelectionRange(p,p)}catch{}}if(e.target.id.startsWith('l-')&&!editId)try{localStorage.setItem('vp-draft',JSON.stringify(form()))}catch{}});
$('body').addEventListener('submit',async e=>{e.preventDefault();const f=form(),b=$('l-save');if(!f.name||!f.phone)return toast('ناو و ژمارە پێویستن');b.disabled=true;b.textContent='پاشەکەوت دەکرێت…';
 try{const old=leads.find(l=>l.id==editId);if(editId){const{id,...r}=old||{};await db.doc('leads/'+editId).set({...r,...f,at:Date.now()})}else{await db.collection('leads').add({...f,made:Date.now(),at:Date.now()});try{localStorage.removeItem('vp-draft')}catch{}}
  toast('پاشەکەوت کرا');cur='crm';stack=['menu'];show()}catch{b.disabled=false;b.textContent='پاشەکەوتکردن';toast('پاشەکەوت نەکرا. ئینتەرنێت بپشکنە و دووبارە هەوڵ بدەوە.')}});
async function setUnit(v){const k=ukey(S),d=db.doc('units/'+k);try{v?await d.set({s:v,at:Date.now()}):await d.delete();v?units[k]=v:delete units[k];show();toast('دۆخی شوقە گۆڕدرا')}catch{toast('نەگۆڕدرا. دووبارە هەوڵ بدەوە.')}}
// ---------- photo viewer ----------
const view={on:false,i:0};
function viewOpen(l,i){view.on=true;$('view').hidden=false;$('strip').innerHTML=l.map(s=>`<div><img src="${U(s)}" loading="lazy" alt=""></div>`).join('');view.l=l;$('tags').hidden=$('fb').hidden=true;requestAnimationFrame(()=>{$('strip').children[i].scrollIntoView({behavior:'instant',inline:'center',block:'nearest'});cnt(i)});$('strip').focus()}
const cnt=i=>{view.i=i;$('vn').textContent=`${i+1} / ${view.l.length}`};
function viewGo(d){const i=Math.max(0,Math.min(view.l.length-1,view.i+d));$('strip').children[i].scrollIntoView({behavior:calm?'instant':'smooth',inline:'center',block:'nearest'});cnt(i)}
function viewClose(){view.on=false;$('view').hidden=true;$('strip').innerHTML='';dirty=2}
$('strip').addEventListener('scroll',()=>{if(view.on)cnt(Math.round(Math.abs($('strip').scrollLeft)/$('strip').clientWidth))});$('vp').onclick=()=>viewGo(-1);$('vnx').onclick=()=>viewGo(1);$('vc').onclick=viewClose;
// ---------- shared data ----------
async function data(){const C=self.claude;if(EMBED||!C?.use)return;
 C.use('user').then(async u=>{admin=!!(u&&await u.canEdit?.());if(open&&(cur=='menu'||cur=='unit'))show();if(admin)subL()}).catch(()=>{});
 db=await C.use('db').catch(()=>null);if(!db){leadState='err';return}
 db.collection('units').onSnapshot(s=>{for(const k in units)delete units[k];s.docs.forEach(d=>{const v=d.data()?.s;if(STN[v])units[d.id]=v});if(open&&(cur=='flats'||cur=='unit'))show()},()=>{});if(admin)subL()}
let subd=false;function subL(){if(subd||!db)return;subd=true;const t=setTimeout(()=>{if(leadState=='wait'){leadState='err';if(open&&cur=='crm')show()}},12000);
 db.collection('leads').onSnapshot(s=>{clearTimeout(t);leadState='ok';leads=s.docs.map(d=>({...d.data(),id:d.id}));if(open&&cur=='crm'&&document.activeElement?.id!='find')show()},()=>{clearTimeout(t);leadState='err';if(open&&cur=='crm')show()})}
// ---------- start ----------
if(EMBED)addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='rasl-st')return;for(const k in units)delete units[k];
 for(const[c,v]of Object.entries(e.data.units||{})){const m=/^([A-H])-(\d+)-(\d+)$/.exec(c);if(m&&STN[v])units[`${m[1]}-${+m[2]}-${+m[3]}`]=v}if(open&&(cur=='flats'||cur=='unit'))show()});
function route(){const h=location.hash.slice(1);if(h=='tour')return enter('walk');if(h=='look')return enter('look');if(h=='vr')return setVR(true);if(VIEWS[h]&&h!='lead'&&h!='unit')go(h,1)}
(async()=>{const P=v=>$('lp').style.width=v+'%';
 try{const[m,g]=await (self.VPM?[self.VPM,self.VPG]:Promise.all([fetch('model.json').then(r=>r.json()),fetch('gal.json').then(r=>r.json())]));M={...m,plans:Object.fromEntries(TK.map(k=>[k,m[k]]))};GAL=g;P(35);const gi=await loadImg('t/ground.jpg');P(65);
  await new Promise(r=>setTimeout(r,30));gl=new GL($('c'));ext=site(gl,M,gl.tex(gi));P(95);tags();home(1);cam.r*=1.35;home();$('load').style.opacity=0;setTimeout(()=>$('load').remove(),650);
  addEventListener('resize',()=>{shift();dirty=3});$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
  self.__vp={cam,S,enter,room,act,pick,go,set:(k,v)=>{if(k=='tod')tod=v;if(k=='spin')spin=v;if(k=='admin'){admin=v;leadState='ok'}if(k=='db')db=v;if(k=='leads')leads=v;shScene=''},to,render,tris:ext.tris,closeSheet,snap(){shift();for(const k in goal){cam[k]=goal[k];delete goal[k]}render();render()}};
  if(!self.__film)requestAnimationFrame(tick);addEventListener('hashchange',route);route();if(EMBED)parent.postMessage({type:'rasl-ready'},location.origin)}
 catch(e){console.error(e);$('load').querySelector('b').textContent=/webgl/i.test(e.message)?'ئەم وێبگەڕە 3D ناکاتەوە. لە Chrome یان Safari ی نوێ بیکەرەوە.':'پەڕەکە بار نەبوو. دووبارە بیکەرەوە.';if(GAL&&M&&/webgl/i.test(e.message)){$('load').remove();$('tags').hidden=true}}
 data()})();
}
