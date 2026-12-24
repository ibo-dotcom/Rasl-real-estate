'use strict';
const V_LATLON='36.21321,43.96742';
const PHONE='9647501500505';
const INFO={
 E:{n:'جۆری E',a:'270',ar:[270,270],m:[1500,1500],c:67,g:['ـ',168.5,159.5],b:328,img:'E-40-63 E-41-66 E-43-69 E-43-70 E-42-68 E-42-67',bed:4,cat:260},
 D:{n:'جۆری D',a:'310',ar:[310,310],m:[1650,1650],c:254,g:['ـ',204.5,192],b:396.5,img:'D-36-57 D-35-54 D-10-10 D-37-58 D-38-60 D-38-59',bed:5,cat:345},
 C:{n:'جۆری C',a:'488',ar:[488,488],m:[1800,1900],c:43,g:['ـ',270,246.5,65],b:581.5,img:'C-31-47 C-31-46 C-32-49 C-33-51 C-33-50',bed:5,cat:485},
 B:{n:'جۆری B',a:'650',ar:[650,650],m:[1800,1900],c:31,g:['ـ',343,303,144],b:790,img:'B-25-34 B-26-36 B-26-35 B-9-7 B-7-4 B-27-38 B-27-37 B-28-39 B-9-8',bed:6,cat:640},
 F:{n:'جۆری F',a:'700',ar:[700,700],m:[1800,1900],c:32,img:'site-12-12',as:'B'},
 A:{n:'جۆری A',a:'1050',ar:[1050,1050],m:[2000,2000],c:9,g:['ـ',434,378,271.5],b:1083.5,img:'A-20-25 A-22-27 A-11-11 A-21-26',bed:5,cat:1020,pool:1}};
const ROOM={living:'ژووری دانیشتن',reception:'میوانخانە',hall:'هۆڵ',maid:'ژووری کارگوزار',bath:'گەرماو',kitchen:'چێشتخانە',entry:'دەروازە',bed:'ژووری نوستن',dress:'ژووری جل',wash:'دەستشۆر',wc:'توالێت',balcony:'باڵکۆن',roof:'سەربان',kitchenette:'چێشتخانەی بچووک',cinema:'سینەما',service:'خزمەتگوزاری',storage:'کۆگا',locker:'لۆکەر',gym:'هۆڵی وەرزش',gaming:'یاری',turkish:'گەرماوی تورکی',sauna:'ساونا',laundry:'جلشۆری',pool:'مەلەوانگە'};
const FL=['نهۆمی زەمین','نهۆمی یەکەم','پێنتهاوس'];
const $$=n=>'$'+Math.round(n).toLocaleString('en-US');
const priceOf=t=>{const i=INFO[t],a=i.ar[0]*i.m[0],b=i.ar[1]*i.m[1];return a===b?$$(a):`${$$(a)} – ${$$(b)}`};
const perM=t=>{const m=INFO[t].m;return m[0]===m[1]?`$${m[0].toLocaleString('en-US')}`:`$${m[0].toLocaleString('en-US')} – ${m[1].toLocaleString('en-US')}`};
const L=s=>`<span class="ltr">${s}</span>`;
let tsel='E';
function pickType(t){tsel=t;const i=INFO[t];document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  $('gal').innerHTML=i.img.split(' ').map((s,k)=>`<img src="r/${s}.jpg" alt="${i.n}، وێنەی ${k+1}" ${k?'loading="lazy"':''}>`).join('');$('gal').scrollTo({left:0});cnt();
  $('tn').textContent=i.n+'، زەوی '+i.a+' م²';$('price').innerHTML=L(priceOf(t));
  const f=[['نرخی هەر مەترێک',L(perM(t))],['ژمارەی ڤێلا',i.c]];if(i.g){i.g.slice(1).forEach((v,k)=>f.push([FL[k],v+' م²']));f.push(['کۆی بینا',i.b+' م²'],['ژووری نوستن',i.bed]);if(i.pool)f.push(['مەلەوانگەی تایبەت','77.4 م²'])}
  $('facts').innerHTML=f.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  $('tnote').textContent=t==='F'?'کەتەلۆگەکە نەخشەی تایبەتی جۆری F تێدا نییە. لە 3D بە دیزاینی نزیکترین جۆر (B) پیشان دەدرێت. ڕووبەری زەویەکان لە پلانی سایتدا جیاوازن.':`لە کەتەلۆگدا ڕووبەری ئەم جۆرە ${i.cat} م² نووسراوە. ڕووبەری کۆتایی بەپێی گرێبەست دەبێت.${t==='C'?' کۆی بینا لە کۆکردنەوەی سێ نهۆمەکە هاتووە. لە کەتەلۆگدا 328 م² چاپکراوە.':''}`}
function cnt(){const g=$('gal'),n=g.children.length;$('gc').textContent=`${Math.min(n,Math.round(Math.abs(g.scrollLeft)/(g.clientWidth+10))+1)} / ${n}`}
function sl(id,p,n){const g=$(id),st=d=>g.scrollBy({left:d*(id==='gal'?g.clientWidth+10:g.clientWidth*.8),behavior:'smooth'});$(p).onclick=()=>st(1);$(n).onclick=()=>st(-1);g.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){st(-1);e.preventDefault()}if(e.key==='ArrowRight'){st(1);e.preventDefault()}})}
function show3d(){if(!V.full)$('view').scrollIntoView({behavior:'smooth',block:'start'})}
function ask(u){if(u&&u.id&&u.T!=='G'&&globalThis.RASL_ASK?.(u.id))return;if(u){$('l-type').value=u.T==='G'?'':u.T;$('l-unit').value=u.id}if(V.full)full(false);$('ask').scrollIntoView({behavior:'smooth'});upd()}
function full(on){V.full=on;$('view').classList.toggle('full',on);document.body.style.overflow=on?'hidden':'';$('bfull').setAttribute('aria-pressed',on);const v=$('view');if(on)v.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&V.full&&!V.vr)full(false);if(!document.fullscreenElement&&V.vr)vr(false)});

const TL={site:'هەموو پڕۆژە',ext:'دەرەوە',walk:'ناوەوە',doll:'نهۆمەکان'};
function modes(){const u=V.sel,o=['site','ext','walk','doll'];$('modes').innerHTML=o.map(k=>`<button data-m="${k}" aria-pressed="${V.mode===k}">${TL[k]}</button>`).join('');
  let s='';if(V.mode==='site')s=`<button data-f="" aria-pressed="${!V.filter}">هەموو</button>`+'EDCBFA'.split('').map(t=>`<button data-f="${t}" aria-pressed="${V.filter===t}">${t}، ${INFO[t].a} م²</button>`).join('')+`<button data-city>دەوروبەر</button>`;
  else{const F=H[cur.T].fl;if(V.mode!=='ext')s=F.map((_,i)=>`<button data-l="${i}" aria-pressed="${V.floor===i}">${FL[i]}</button>`).join('');
    if(V.mode==='walk'){const c={};s+=F[V.floor].l.map((l,i)=>[l,i]).filter(([l])=>!['roof','balcony','pool','service','storage','wash','wc','locker','laundry'].includes(l[0])).map(([l,i])=>{c[l[0]]=(c[l[0]]||0)+1;const n=F[V.floor].l.filter(q=>q[0]===l[0]).length;return`<button data-r="${i}" aria-pressed="${V.room===l}">${ROOM[l[0]]}${n>1?' '+c[l[0]]:''}</button>`}).join('')}
    if(V.mode==='ext')s='EDCBFA'.split('').map(t=>`<button data-x="${t}" aria-pressed="${u.T===t}">${t}، ${INFO[t].a} م²</button>`).join('')}
  $('sub').innerHTML=s;const p=$('sub').querySelector('[aria-pressed=true]:last-of-type')||[...$('sub').querySelectorAll('[aria-pressed=true]')].pop();if(p){const S=$('sub'),r=p.getBoundingClientRect(),q=S.getBoundingClientRect();if(r.left<q.left||r.right>q.right)S.scrollLeft+=r.left-q.left-q.width/2+r.width/2}
  $('hint').textContent={site:u?'':'کلیک لە هەر ڤێلایەک بکە. بە دوو پەنجە نزیک و دوور بکەرەوە',ext:`${u?.id||''}، بە پەنجە بیسوڕێنەوە`,walk:`${u?.id||''}${V.room?'، '+ROOM[V.room[0]]:''}. لە زەوی بدە بۆ ڕۆیشتن`,doll:'لە ژوورێک بدە بۆ چوونە ناوی'}[V.mode];$('hint').hidden=!$('hint').textContent;card()}
const SN={reserved:'گیراوە',sold:'فرۆشراوە',hold:'ڕاگیراوە',free:'بەردەستە'};
function card(){const u=V.sel,c=$('card');if(!u||V.mode!=='site'){c.hidden=true;return}c.hidden=false;const i=INFO[u.T],s=V.status?.[u.id]?.s;
  c.innerHTML=u.T==='G'?`<div class="h"><b>${u.id}</b><span>ڤێلای گەورەی ناوەند</span></div><div>زانیاری ئەم ڤێلایە لە کەتەلۆگدا نییە. لە تیم بپرسە.</div>`:`<div class="h"><b>${u.id}</b><span>${i.n}، زەوی ${i.a} م²${s?'، '+SN[s]:''}</span><button class="ic" data-close aria-label="داخستن" style="background:none"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="pr">${L(priceOf(u.T))}</div>`;
  c.innerHTML+=`<div class="ac"><button class="btn gold" data-go="ext">دەرەوە 360</button><button class="btn gold" data-go="walk">ناوەوە</button><button class="btn line" data-go="ask">داواکردن</button></div>`;if(V.crmCard)V.crmCard(c,u)}
V.onsel=()=>modes();V.onmode=()=>modes();V.onroom=()=>modes();V.onauto=()=>$('b360').setAttribute('aria-pressed',V.auto);
const first=t=>units.find(u=>u.id===({D:'D51',E:'E12',C:'C12',B:'B14',F:'F8',A:'A5'})[t])||units.find(u=>u.T===t);
function goMode(m,t){if(!V.ready)return;if(t&&(!V.sel||V.sel.T!==t))V.sel=first(t);if(m!=='site'&&!V.sel)V.sel=first(tsel);V.floor=0;if(m!=='site'&&!cache[HD(V.sel.T)]){$('fade').style.opacity=1;setTimeout(()=>{setMode(m);$('fade').style.opacity=0;V.onauto()},60)}else{setMode(m);V.onauto()}}
async function vr(on){if(on){if(V.mode==='site')goMode('ext');if(navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr').catch(()=>false)){try{await startXR();return}catch(e){}}
    ori.on=false;ori.off=null;let ok=true;try{if(window.DeviceOrientationEvent?.requestPermission)ok=await DeviceOrientationEvent.requestPermission()==='granted'}catch(e){ok=false}addEventListener('deviceorientation',onOri);full(true);screen.orientation?.lock?.('landscape').catch(()=>{});
    V.vr=true;V.auto=true;$('view').classList.add('vr');$('vrx').hidden=false;const n=$('vrn');n.hidden=false;n.textContent='مۆبایلەکە بە پانی لەناو چاویلکەی VR دابنێ. شاشەکە بگرە بۆ ڕۆیشتن.';setTimeout(()=>{if(V.vr&&!ori.on)n.textContent='هەستەوەری جووڵە لێرە بەردەست نییە. بە پەنجە سەیری دەوروبەر بکە.';setTimeout(()=>n.hidden=true,4500)},2500)}
  else{V.vr=false;V.auto=false;walk.fwd=0;removeEventListener('deviceorientation',onOri);ori.on=false;$('view').classList.remove('vr');$('vrx').hidden=true;$('vrn').hidden=true;full(false);V.onauto()}}
const TM=[.2,.85,2];let tmi=1;
function msgText(){const v=i=>$(i).value.trim();return`سڵاو، دەمەوێت زانیاری لەسەر بێڤەرلی هیلز وەربگرم.\nناو: ${v('l-name')}\nمۆبایل: ${v('l-tel')}\nجۆر: ${v('l-type')||'-'}\nڤێلا: ${v('l-unit').toUpperCase()||'-'}\nتێبینی: ${v('l-note')||'-'}`}
function upd(){}
{ // static content and events
  $('tabs').innerHTML='EDCBFA'.split('').map(t=>`<button data-t="${t}"><b>${INFO[t].a} م²</b><span>${INFO[t].n}</span></button>`).join('');$('tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b)pickType(b.dataset.t)};
  $('tb').innerHTML='EDCBFA'.split('').map(t=>`<tr><td>${t}</td><td>${INFO[t].a} م²</td><td>${L(perM(t))}</td><td class="n">${L(priceOf(t))}</td><td>${INFO[t].c}</td></tr>`).join('');
  $('l-type').innerHTML='<option value="">هێشتا دیار نییە</option>'+'EDCBFA'.split('').map(t=>`<option value="${t}">${INFO[t].n}، ${INFO[t].a} م²</option>`).join('');
  $('aml').innerHTML=['ئاسایش و کامێرا 24 کاتژمێر','پارک و ڕێڕەوی پیاسە','یانە و هۆڵی کۆمەڵایەتی','مەلەوانگە و سەنتەری تەندروستی','یاریگای منداڵان','یاریگای تێنس و پادڵ','ڕێڕەوی ڕاکردن و پاسکیل','ئەسپسواری','وێستگەی بارگاویکردنی ئۆتۆمبێل و پاسکیل','کافێ، چێشتخانە و دوکان','سوپەرمارکێت و دەرمانخانە','سیستەمی ماڵی زیرەک'].map(x=>`<li>${x}</li>`).join('');
  $('cats').innerHTML=Array.from({length:45},(_,i)=>`<img src="c/p-${String(i+1).padStart(2,'0')}.jpg" loading="lazy" alt="لاپەڕەی ${i+1}" style="${i===0||i===44?'aspect-ratio:1':''}">`).join('');
  $('gmap').href='https://www.google.com/maps/search/?api=1&query='+V_LATLON;
  sl('gal','gp','gn');sl('cats','cp','cn');$('gal').addEventListener('scroll',cnt,{passive:true});pickType('E');
  $('modes').onclick=e=>{const b=e.target.closest('[data-m]');if(b)goMode(b.dataset.m)};
  $('sub').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if('f'in d){V.filter=d.f;V.sel=null;paint();go([30,0,-10],V.asp<1?1150:780,undefined,.72);modes()}else if('city'in d)setMode('site',{city:1});else if('l'in d)setFloor(+d.l);else if('r'in d){V.auto=false;V.onauto();enter(H[cur.T].fl[V.floor].l[+d.r])}else if('x'in d){V.sel=first(d.x);goMode('ext')}};
  $('card').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('close'in b.dataset){select(null)}const g=b.dataset.go;if(g==='ask')ask(V.sel);else if(g)goMode(g)};
  document.addEventListener('click',e=>{if(e.target.closest('[data-ask]'))ask(V.sel&&V.mode!=='site'||V.sel?V.sel:{T:tsel,id:''})});
  $('gext').onclick=()=>{show3d();goMode('ext',tsel)};$('gin').onclick=()=>{show3d();goMode('walk',tsel)};$('gcity').onclick=()=>{show3d();if(V.ready)setMode('site',{city:1})};
  $('b360').onclick=()=>{V.auto=!V.auto;V.onauto()};$('bfull').onclick=()=>full(!V.full);$('bvr').onclick=()=>V.ready&&vr(true);$('vrx').onclick=()=>vr(false);$('bday').onclick=()=>{tmi=(tmi+1)%3;E.setTime(TM[tmi]);};
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(V.vr)vr(false);else if(V.full)full(false)}});
  $('lead').onsubmit=async e=>{e.preventDefault();const tx=msgText(),m=$('msg');const d=String($('l-tel').value).replace(/\D/g,'');if(d.length<8){m.textContent='ژمارەی مۆبایلەکە تەواو نییە. تکایە بیپشکنە.';return}
    const o=typeof CRM!=='undefined'?await CRM.fromForm():null;const a=document.createElement('a');a.href=`https://wa.me/${PHONE}?text=${encodeURIComponent(tx)}`;a.target='_blank';a.rel='noopener';a.className='btn line';a.textContent='واتساپ بکەرەوە';
    if(o){m.textContent='داواکارییەکە لە CRM تۆمارکرا.';return}
    m.textContent='ئەگەر واتساپ خۆی نەکرایەوە، لێرە بیکەرەوە: ';m.append(a);a.click()};
}
(async()=>{const bar=p=>$('lb').style.width=p+'%';try{
  E=new Engine($('cv'));const D=globalThis.DATA||{},j=f=>D[f]?Promise.resolve(D[f]):fetch(f).then(r=>{if(!r.ok)throw Error(f);return r.json()}),img=f=>new Promise((a,b)=>{const i=new Image;i.onload=()=>a(i);i.onerror=()=>b(Error(f));i.src=D[f]||f});let k=0;const tick=p=>p.then(v=>{bar(8+(++k)*13);return v});
  const[h,s,x,g,m]=await Promise.all([j('houses.json'),j('site.json'),j('ctx.json'),img('ground.jpg'),img('mask.png')].map(tick));globalThis.H=h;E.ground=E.tex(0,0,g,true);E.mask=E.tex(0,0,m,true);
  await new Promise(r=>setTimeout(r,30));buildSite(s,x);bar(92);await new Promise(r=>setTimeout(r,20));dpr=Math.min(devicePixelRatio||1,innerWidth<800?1.6:1.5);input($('cv'));E.setTime(.85);V.ready=true;
  new IntersectionObserver(e=>V.visible=e[0].isIntersecting).observe($('view'));V.visible=true;V.auto=!matchMedia('(prefers-reduced-motion:reduce)').matches;
  Object.assign(cam,{r:1500,az:3.4,el:.4});setMode('site',{home:1});V.auto=!matchMedia('(prefers-reduced-motion:reduce)').matches;V.onauto();requestAnimationFrame(frame);bar(100);$('load').style.opacity=0;setTimeout(()=>$('load').hidden=true,600);
  $('cv').addEventListener('webglcontextlost',()=>{$('load').hidden=false;$('load').style.opacity=1;$('ltx').textContent='3D وەستا. پەڕەکە نوێ بکەرەوە.'});
 }catch(e){console.error(e);$('ltx').textContent=/webgl2/i.test(e?.message)?'ئەم وێبگەڕە 3D پشتگیری ناکات. بە Chrome یان Safari ی نوێ بیکەرەوە.':'3D بار نەبوو. ئینتەرنێت بپشکنە و پەڕەکە نوێ بکەرەوە. ('+(e?.message||'').slice(0,60)+')';$('lb').parentElement.hidden=true}})();
