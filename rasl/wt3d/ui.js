'use strict';
// every contact goes to the Rasl office
const EMB=document.documentElement.classList.contains('emb'),PHONE='9647501500505';
const AR='S221-doll S221-living S221-kitchen S221-master S221-balcony'.split(' '),BR='S153-doll S153-living S153-kitchen S153-master S153-balcony'.split(' ');
const INFO={
 A:{s:'Type A، 221 م²',t:'S221',a:221,bed:3,bath:2,p:165000,d:30000,y:10000,m:500,nos:[1,2,4,5],gal:[...AR,'aerial-day','front-night','view-day2'],plan:'c/w-4.jpg',f:[['ژووری نوستن','3 (یەکێکیان ماستەرە)'],['گەرماو','2'],['باڵکۆن','2'],['دانیشتن و نانخواردن','5.20 × 10.00 م'],['چێشتخانە','6.10 × 3.30 م'],['ژووری ماستەر','3.65 × 4.60 م، بە ژووری جل'],['زیاتر','کۆگا و ژووری جلشۆری'],['ژمارەی شوقە لە نهۆمدا','01، 02، 04، 05']]},
 B:{s:'Type B، 153 م²',t:'S153',a:153,bed:2,bath:2,p:125000,d:25000,y:10000,m:500,nos:[3,6],gal:[...BR,'aerial-night','night-2','view-day3'],plan:'c/w-5.jpg',f:[['ژووری نوستن','2 (یەکێکیان ماستەرە)'],['گەرماو','2'],['باڵکۆن','1، درێژ'],['دانیشتن و نانخواردن','6.90 × 6.85 م'],['چێشتخانە','2.50 × 3.65 م'],['ژووری ماستەر','4.90 × 3.40 م'],['ڕووبەری نەخشە','153.3 م²، نهۆمە تاکەکان'],['ژمارەی شوقە لە نهۆمدا','03، 06']]}};
const ORDER=['A','B'],typeNo=n=>n===3||n===6?'B':'A',p2=n=>String(n).padStart(2,'0'),uid=(tw,lv,no)=>`${tw}-${p2(lv)}-${p2(no)}`;
const okUnit=u=>/^T0[1-3]-(0[1-9]|[12]\d|3[0-3])-0[1-6]$/.test(u);
const ROOM={living:'دانیشتن',hall:'ڕاڕەو',bath:'گەرماو',kitchen:'چێشتخانە',entry:'دەروازە',master:'ژووری ماستەر',bed:'ژووری نوستن',dress:'ژووری جل',balcony:'باڵکۆن',dining:'نانخواردن',storage:'کۆگا',laundry:'جلشۆری'};
const SMALL=['storage','laundry','entry','hall'];
const $$=n=>'$'+Math.round(n).toLocaleString('en-US'),L=s=>`<span class="ltr">${s}</span>`;
const SN={reserved:'گیراوە',sold:'فرۆشراوە',hold:'ڕاگیراوە',free:'بەردەستە'};
let asel='A';V.no=1;V.lv=15;V.tw='T01';
const q=s=>[...document.querySelectorAll(s)];
// months until the rest is paid: a monthly payment, plus the yearly one at the end of each year
function sim(rest,y,m){let n=0;if(rest>0&&y+m<=0)return Infinity;while(rest>0&&n<600){n++;rest-=m;if(n%12===0)rest-=y}return n}
const dur=n=>{const y=Math.floor(n/12),m=n%12;return[y?y+' ساڵ':'',m?m+' مانگ':''].filter(Boolean).join(' و ')||'یەکجار'};
function gal(id,list,alt){$(id).innerHTML=list.map((s,k)=>`<img src="r/${s}.jpg" alt="${alt}، وێنەی ${k+1}" ${k?'loading="lazy"':''}>`).join('');$(id).scrollTo({left:0})}
function cnt(id,c,w){const g=$(id),n=g.children.length,W=w||g.clientWidth+10;$(c).textContent=`${Math.min(n,Math.round(Math.abs(g.scrollLeft)/W)+1)} / ${n}`}
function pickA(t,keep){asel=t;const i=INFO[t];if(!keep)V.no=i.nos.includes(V.no)?V.no:i.nos[0];q('#atabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));gal('agal',i.gal,i.s);cnt('agal','agc');
  $('an').textContent=`${i.s}، ${i.bed} ژووری نوستن`;$('ap').innerHTML=L($$(i.p));$('apay').innerHTML=`<div><span>پێشەکی</span><b>${L($$(i.d))}</b></div><div><span>بە کاش، دوای 20% داشکاندن</span><b>${L($$(i.p*.8))}</b></div><div><span>ساڵانە</span><b>${L($$(i.y))}</b></div><div><span>مانگانە</span><b>${L($$(i.m))}</b></div>`;
  $('af').innerHTML=i.f.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');$('aplan').src=i.plan;$('apn').textContent=t==='A'?'لە نەخشەی کەتەلۆگەکەدا ناوی ئەم جۆرە Type C نووسراوە، لە لیستی نرخدا Type A.':'ئەم نەخشەیە هی نهۆمە تاکەکانە.';$('aplan').alt='نەخشەی '+i.s;const d=$('cd');d.min=i.d;d.max=i.p;d.value=i.d;$('cy').value=i.y;$('cm').value=i.m;calc()}
function calc(){const i=INFO[asel],d=+$('cd').value,y=+$('cy').value,m=+$('cm').value,r=i.p-d,n=sim(r,y,m);$('cdv').textContent=$$(d);$('cyv').textContent=$$(y);$('cmv').textContent=$$(m);$('cr').textContent=n===Infinity||n>=600?'قیست دیاری بکە':dur(n);$('cn').innerHTML=`${i.s}، ماوە ${L($$(r))}`}
function sl(id,p,n,step){const g=$(id),st=d=>g.scrollBy({left:d*(step||g.clientWidth+10),behavior:'smooth'});$(p).onclick=()=>st(1);$(n).onclick=()=>st(-1);g.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){st(-1);e.preventDefault()}if(e.key==='ArrowRight'){st(1);e.preventDefault()}})}
function cc(){const g=$('cats');cnt('cats','cc',(g.firstElementChild?.offsetWidth||300)+10)}
function show3d(){if(!V.full)$('view').scrollIntoView({behavior:'smooth',block:'start'})}
const unitNow=()=>V.sel?isApt(V.sel.T)?uid(V.sel.tw.id,V.lv,V.sel.no):V.sel.id:'';
function ask(t,unit){if(t)$('l-type').value=t;if(unit!==undefined)$('l-unit').value=unit;if(V.full)full(false);$('ask').scrollIntoView({behavior:'smooth'})}
function full(on){V.full=on;$('view').classList.toggle('full',on);document.body.style.overflow=on?'hidden':'';$('bfull').setAttribute('aria-pressed',on);const v=$('view');if(on)v.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&V.full&&!V.vr)full(false);if(!document.fullscreenElement&&V.vr)vr(false)});

const VL={ext:'دەرەوە 360',doll:'نەخشەی 3D',walk:'ژوورەوە',balc:'باڵکۆن'},RK=l=>l[0]==='living'?0:l[0]==='balcony'?1:l[0]==='kitchen'?2:3;
const X='<button class="ic" data-close aria-label="داخستن" style="background:none"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
const rooms=T=>{const F=H[T].fl[0],c={};return F.l.map((l,i)=>[l,i]).filter(([l])=>!SMALL.includes(l[0])).sort((a,b)=>RK(a[0])-RK(b[0])).map(([l,i])=>{c[l[0]]=(c[l[0]]||0)+1;return{i,l,n:ROOM[l[0]]+(F.l.filter(z=>z[0]===l[0]).length>1?' '+c[l[0]]:'')}})};
const kind=()=>V.mode==='site'?V.gd?'garden':'site':'apt';
let pk='';
function modes(){const kd=kind(),ap=kd==='apt',u=V.sel;$('modes').innerHTML=[['site','هەموو پڕۆژە'],['garden','باخچە'],['apt','شوقەکان']].map(([k,n])=>`<button data-k="${k}" aria-pressed="${kd===k}">${n}</button>`).join('');
  $('views').hidden=!ap;$('views').innerHTML=Object.keys(VL).map(k=>`<button data-m="${k}" aria-pressed="${V.mode==='walk'?(isOut(V.room)?k==='balc':k==='walk'):V.mode===k}">${VL[k]}</button>`).join('');let s='';
  if(!ap)s=units.map(t=>`<button data-tw="${t.id}" aria-pressed="${u===t}">تاوەری ${t.nm}</button>`).join('')+'<button data-city>دیمەنی شار</button>';
  else if(V.mode==='walk'&&cur)s=rooms(cur.T).map(r=>`<button data-r="${r.i}" aria-pressed="${V.room===r.l}">${r.n}</button>`).join('');
  $('sub').innerHTML=s;$('sub').hidden=!s;const p=$('sub').querySelector('[aria-pressed=true]');if(p){const S=$('sub'),r=p.getBoundingClientRect(),z=S.getBoundingClientRect();if(r.left<z.left||r.right>z.right)S.scrollLeft+=r.left-z.left-z.width/2+r.width/2}
  const h=$('hint');h.textContent=!ap?(u?'':'لە تاوەرێک بدە، یان لە «شوقەکان» بدە'):V.mode==='doll'?'لە ژوورێک بدە بۆ چوونە ناوی':'';h.hidden=!h.textContent;
  $('look').hidden=$('pad').hidden=V.mode!=='walk';$('look').innerHTML=V.mode==='walk'?[[1,'سەیری دەرەوە'],[0,'سەیری ناوەوە']].map(([k,n])=>`<button data-o="${k}" aria-pressed="${!!V.lookOut===!!k}">${n}</button>`).join(''):'';card();level();bar();menu(menuOn&&!pk)}
let menuOn=false,ht=0;
// the screen stays clear: one menu button and the next step; everything else is inside the menu
function menu(on){menuOn=on;$('menu').hidden=!on;$('mo').setAttribute('aria-expanded',on)}
function bar(){const ap=V.mode!=='site',i=INFO[typeNo(V.no)];$('bt').textContent=ap?unitNow():'White Towers';$('bp').innerHTML=ap?`${i.a} م²، ${L($$(i.p))}`:'شەقامی قاسملو، سلێمانی';$('tc').hidden=ap;$('back').hidden=!ap;$('nx').textContent=!ap?(V.sel?'شوقەکانی '+V.sel.nm:'شوقە هەڵبژێرە'):V.mode==='walk'?'ژوورەکان':'بچۆ ژوورەوە'}
function back(){if(!V.ready)return;V.auto=false;if(menuOn){menu(false);return}if(pk){pk='';modes();return}goMode(V.mode==='walk'?'doll':'site')}
function flash(){clearTimeout(ht);$('hint').style.opacity=1;ht=setTimeout(()=>$('hint').style.opacity=0,3500)}
function card(){const u=V.sel,c=$('card'),ap=u&&isApt(u.T);if(!u||V.mode==='walk'){c.hidden=true;return}c.hidden=false;
  if(!ap)c.innerHTML=`<div class="h"><b>${u.nm}</b><span>33 نهۆمی نیشتەجێبوون، 6 شوقە لە هەر نهۆمێک</span>${X}</div><div class="pr">${L('$125,000')} یان ${L('$165,000')} <small>پێشەکی ${L('$25,000')} یان ${L('$30,000')}</small></div><div class="ac"><button class="btn gold" data-go="ext">دەرەوە 360</button><button class="btn gold" data-go="pick">شوقە هەڵبژێرە</button><button class="btn line" data-go="ask">داواکردن</button></div>`;
  else{const i=INFO[typeNo(u.no)],id=unitNow(),st=V.status?.[id]?.s;c.innerHTML=`<div class="h"><b>${id}</b><span>${i.s}، ${i.bed} ژوور${st?`، <i class="s ${st}">${SN[st]}</i>`:''}</span></div><div class="pr">${L($$(i.p))} <small>پێشەکی ${L($$(i.d))}، مانگانە ${L($$(i.m))}، ساڵانە ${L($$(i.y))}</small></div><div class="ac"><button class="btn gold" data-go="walk">بچۆ ژوورەوە</button><button class="btn line" data-go="pick">شوقەیەکی تر</button><button class="btn line" data-go="ask">داواکردن</button></div>`;if(V.crmCard)V.crmCard(c,id)}}
// tower, then floor, then flat, then room
function level(){const on=V.mode!=='site'&&V.sel&&isApt(V.sel.T);$('lvl').hidden=!on;if(on)$('lvn').innerHTML=`نهۆم<b>${V.lv}</b>`;$('lvn').setAttribute('aria-label',`نهۆمی ${V.lv}، بیگۆڕە`);
  const p=$('pick');p.hidden=!pk;if(!pk)return;const S=(id)=>V.status?.[id]?.s||'';
  if(pk==='lv')p.innerHTML=`<div class="h"><b>تاوەر و نهۆم</b><span></span>${X}</div><div class="g t">${units.map(t=>`<button data-t="${t.id}" aria-pressed="${V.tw===t.id}">${t.nm}</button>`).join('')}</div><div class="g">${Array.from({length:NF},(_,i)=>`<button data-n="${i+1}" aria-pressed="${V.lv===i+1}">${i+1}</button>`).join('')}</div><p>نهۆمی 1 یەکەم نهۆمی نیشتەجێبوونە، لەسەر دوکانەکان.</p>`;
  else if(pk==='un')p.innerHTML=`<div class="h"><b>شوقە هەڵبژێرە</b><span>${V.tw}، نهۆمی ${V.lv}</span>${X}</div><div class="key"><small>پشتەوە</small>${[5,4,6,3,1,2].map(n=>{const i=INFO[typeNo(n)],s=S(uid(V.tw,V.lv,n));return`<button data-u="${n}" aria-pressed="${V.no===n}"><b>${p2(n)}</b>${i.a} م²، ${i.bed} ژوور${s?`<i class="s ${s}">${SN[s]}</i>`:''}</button>`}).join('')}<small>بەرەو شەقامی قاسملو</small></div>`;
  else p.innerHTML=`<div class="h"><b>ژوور هەڵبژێرە</b><span class="ltr">${unitNow()}</span>${X}</div><div class="g r">${rooms(V.sel.T).map(r=>`<button data-m="${r.i}">${r.n}</button>`).join('')}</div>`;
  for(const i of['sub','look','lvl','pad','hint','card'])$(i).hidden=true}
V.onsel=()=>{if(V.sel){V.tw=V.sel.tw?.id||V.sel.id;V.gd=false}modes()};V.onmode=()=>{modes();flash()};V.onroom=()=>modes();V.onauto=()=>$('b360').setAttribute('aria-pressed',V.auto);
const aU={};function flat(tw,no){const k=tw+'#'+no;if(aU[k])return aU[k];const t=byId[tw],[T,x,z,a]=NO[no],[X0,Z0]=world(t,x,z);return aU[k]={id:k,T,no,tw:t,nm:t.nm,x:X0,z:Z0,a:t.a+a}}
function goMode(m,o={}){if(!V.ready)return;V.gd=false;if(m==='site'){pk='';if(V.sel?.tw)V.sel=V.sel.tw}else{V.sel=flat(V.tw,V.no);V.floor=0;const t=typeNo(V.no);if(t!==asel)pickA(t,true)}
  const run=()=>{V.low=false;setMode(m,o);V.onauto()};if(m!=='site'&&!cache[V.sel.T]){$('fade').style.opacity=1;setTimeout(()=>{run();$('fade').style.opacity=0},60)}else run()}
function openPick(k){if(!V.ready)return;pk=k;if(V.mode==='site')goMode('ext');else modes()}
function setLv(n){n=clamp(n,1,NF);if(n!==V.lv)goLevel(n);else modes()}
function goBalcony(){const go2=()=>{enter(H[cur.T].fl[0].l.find(l=>l[0]==='balcony'));modes()};if(V.mode==='walk')go2();else{const c=cache[NO[V.no][0]];goMode('walk');setTimeout(go2,c?230:480)}}
async function vr(on){if(on){if(V.mode==='site')goMode('walk');if(navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr').catch(()=>false)){try{await startXR();return}catch(e){}}
    ori.on=false;ori.off=null;try{if(window.DeviceOrientationEvent?.requestPermission)await DeviceOrientationEvent.requestPermission()}catch(e){}addEventListener('deviceorientation',onOri);full(true);screen.orientation?.lock?.('landscape').catch(()=>{});
    V.vr=true;V.auto=true;$('view').classList.add('vr');$('vrx').hidden=false;const n=$('vrn');n.hidden=false;n.textContent='مۆبایلەکە بە پانی لەناو چاویلکەی VR دابنێ. شاشەکە بگرە بۆ ڕۆیشتن.';setTimeout(()=>{if(V.vr&&!ori.on)n.textContent='هەستەوەری جووڵە لێرە بەردەست نییە. بە پەنجە سەیری دەوروبەر بکە.';setTimeout(()=>n.hidden=true,4500)},2500)}
  else{V.vr=false;V.auto=false;walk.fwd=0;removeEventListener('deviceorientation',onOri);ori.on=false;$('view').classList.remove('vr');$('vrx').hidden=true;$('vrn').hidden=true;full(false);V.onauto()}}
const TM=[.15,.8,2];let tmi=0;
function msgText(){const v=i=>$(i).value.trim();return`سڵاو، دەمەوێت زانیاری لەسەر وایت تاوەرز وەربگرم.\nناو: ${v('l-name')}\nمۆبایل: ${v('l-tel')}\nجۆر: ${INFO[v('l-type')]?.s||'-'}\nشوێن: ${v('l-unit').toUpperCase()||'-'}\nتێبینی: ${v('l-note')||'-'}`}
{
  $('atabs').innerHTML=ORDER.map(t=>`<button data-t="${t}"><img src="r/${INFO[t].gal[0]}.jpg" alt=""><b>${INFO[t].s}</b><span>${INFO[t].bed} ژووری نوستن</span><strong class="ltr">${$$(INFO[t].p)}</strong></button>`).join('');$('atabs').onclick=e=>{const b=e.target.closest('[data-t]');if(b)pickA(b.dataset.t)};
  $('atb').innerHTML=ORDER.map(t=>{const i=INFO[t];return`<tr><td class="name">${i.s}</td><td>${L($$(i.p/i.a))}</td><td class="n">${L($$(i.p))}</td><td>${L($$(i.d))}</td><td>${L($$(i.y))}</td><td>${L($$(i.m))}</td><td class="n">${L($$(i.p*.8))}</td><td>${dur(sim(i.p-i.d,i.y,i.m))}</td></tr>`}).join('');
  $('l-type').innerHTML='<option value="">هێشتا دیار نییە</option>'+ORDER.map(t=>`<option value="${t}">${INFO[t].s}</option>`).join('');
  $('cats').innerHTML=Array.from({length:7},(_,i)=>`<img src="c/w-${i+1}.jpg" loading="lazy" alt="لاپەڕەی ${i+1}">`).join('');
  sl('agal','agp','agn');sl('cats','cp','cn2');$('agal').addEventListener('scroll',()=>cnt('agal','agc'),{passive:true});$('cats').addEventListener('scroll',cc,{passive:true});for(const i of['cd','cy','cm'])$(i).oninput=calc;pickA('A');cc();
  $('mo').onclick=()=>menu(true);$('cx').onclick=()=>menu(false);$('back').onclick=back;$('cv').addEventListener('pointerdown',()=>menuOn&&menu(false));$('nx').onclick=()=>{if(!V.ready)return;V.auto=false;if(V.mode==='site')openPick('lv');else if(V.mode==='walk'){pk='rm';modes()}else goMode('walk')};
  for(const i of['modes','views','sub','look'])$(i).addEventListener('click',e=>e.target.closest('button')&&menu(false),true);$('card').addEventListener('click',e=>e.target.closest('[data-go],[data-close]')&&menu(false),true);for(const i of['bfull','bvr'])$(i).addEventListener('click',()=>menu(false),true);
  $('modes').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;pk='';if(k==='apt'){if(V.mode==='site')openPick('lv')}else if(k==='garden'){if(!V.ready)return;V.sel=null;setMode('site',{garden:1});V.gd=true;modes()}else{if(!V.ready)return;V.gd=false;V.sel=null;setMode('site',{home:1})}};
  $('look').onclick=e=>{const b=e.target.closest('[data-o]');if(b){V.auto=false;look(b.dataset.o==='1')}};for(const b of $('pad').children){const k=b.dataset.w,s=v=>e=>{e.preventDefault();walk.key[k]=v;E.dirty=true};b.addEventListener('pointerdown',s(true));for(const n of['pointerup','pointerleave','pointercancel'])b.addEventListener(n,s(false));b.addEventListener('contextmenu',e=>e.preventDefault())}
  $('lvl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.u)setLv(V.lv+ +b.dataset.u);else{pk=pk==='lv'?'':'lv';modes()}};
  $('pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;V.auto=false;if('close'in d){pk='';modes()}else if(d.t){V.tw=d.t;goMode(V.mode==='site'?'ext':V.mode)}else if(d.n){V.lv=+d.n;pk='un';if(cur&&V.sel?.tw)goLevel(+d.n);modes()}else if(d.u){V.no=+d.u;if(V.mode==='walk'){pk='';goMode('walk')}else{pk='';goMode('doll')}}else if(d.m){pk='';const r=H[cur.T].fl[0].l[+d.m];if(V.mode==='walk'){enter(r);modes()}else goMode('walk',{room:r})}};
  $('views').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;pk='';const m=b.dataset.m;if(m==='balc')goBalcony();else if(m==='walk'&&V.mode==='walk'){if(isOut(V.room))enter(startRoom())}else goMode(m)};
  $('sub').onclick=e=>{const b=e.target.closest('button');if(!b||!V.ready)return;const d=b.dataset;V.gd=false;if(d.tw){const u=byId[d.tw];cam.R=Math.min(cam.R,300);if(V.sel===u)select(null);else select(u)}else if('city'in d){V.sel=null;setMode('site',{city:1})}else if('r'in d){V.auto=false;V.onauto();enter(H[cur.T].fl[0].l[+d.r])}};
  $('card').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('close'in b.dataset){select(null);return}const g=b.dataset.go;if(g==='ask')ask(isApt(V.sel.T)?typeNo(V.sel.no):'',unitNow());else if(g==='pick')openPick('lv');else if(g==='ext'&&V.sel.T==='T'){V.auto=true;go([V.sel.x,60,V.sel.z],V.asp<1?300:215,undefined,.12);V.onauto()}else if(g)goMode(g)};
  document.addEventListener('click',e=>{if(e.target.closest('#apts [data-ask]'))ask(asel,'');else if(e.target.closest('[data-ask]')){const u=V.sel;ask(u&&isApt(u.T)?typeNo(u.no):'',unitNow())}});
  $('ain').onclick=()=>{show3d();pk='';V.no=INFO[asel].nos[0];goMode('walk')};$('adoll').onclick=()=>{show3d();pk='';V.no=INFO[asel].nos[0];goMode('doll')};$('gcity').onclick=()=>{show3d();if(V.ready){V.sel=null;V.gd=false;setMode('site',{city:1})}};
  $('b360').onclick=()=>{V.auto=!V.auto;V.onauto()};$('bfull').onclick=()=>full(!V.full);$('bvr').onclick=()=>V.ready&&vr(true);$('vrx').onclick=()=>vr(false);$('bday').onclick=()=>{tmi=(tmi+1)%3;E&&E.setTime(TM[tmi])};
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(V.vr)vr(false);else if(menuOn)menu(false);else if(V.full)full(false)}});
  $('lead').onsubmit=async e=>{e.preventDefault();const tx=msgText(),m=$('msg'),un=$('l-unit').value.trim().toUpperCase();if(String($('l-tel').value).replace(/\D/g,'').length<8){m.textContent='ژمارەی مۆبایلەکە تەواو نییە. تکایە بیپشکنە.';return}
    const o=null;if(o){m.textContent='داواکارییەکە لە CRM تۆمارکرا.';return}
    const a=document.createElement('a');a.href=`https://wa.me/${PHONE}?text=${encodeURIComponent(tx)}`;a.target='_blank';a.rel='noopener';a.className='btn line';a.textContent='واتساپ بکەرەوە';m.textContent='ئەگەر واتساپ خۆی نەکرایەوە، لێرە بیکەرەوە: ';m.append(a);a.click()};
}
// links such as #floors or #night open that part directly
function route(){const h=location.hash.slice(1),sec={price:'apts',types:'apts',cat:'cat',loc:'loc',serv:'am',ask:'ask'}[h];if(sec){$(sec).scrollIntoView();return}if(!V.ready)return;
  if(h==='plan')goMode('doll');else if(h==='floors')openPick('lv');else if(h==='tour')goMode('walk');else if(h==='tourb'){V.no=3;goMode('walk')}else if(h==='garden')document.querySelector('#modes [data-k=garden]').click();else if(h==='balc')goBalcony();else if(h==='look')goMode('ext');else if(h==='night'){tmi=2;E.setTime(TM[2])}}
addEventListener('hashchange',route);route();
modes();
(async()=>{const bar=p=>$('lb').style.width=p+'%';try{
  E=new Engine($('cv'));bar(20);const r=await fetch('houses.json');if(!r.ok)throw Error('houses');globalThis.H=await r.json();bar(45);
  await new Promise(r=>setTimeout(r,30));buildSite();bar(92);await new Promise(r=>setTimeout(r,20));dpr=Math.min(devicePixelRatio||1,innerWidth<800?1.6:1.5);input($('cv'));E.setTime(TM[tmi]);V.ready=true;V.asp=$('cv').clientWidth/$('cv').clientHeight;
  new IntersectionObserver(e=>V.visible=e[0].isIntersecting).observe($('view'));V.visible=true;
  Object.assign(cam,{r:620,az:.9,A:.9,el:.25});setMode('site',{home:1});V.auto=!matchMedia('(prefers-reduced-motion:reduce)').matches;V.onauto();requestAnimationFrame(frame);bar(100);$('load').style.opacity=0;setTimeout(()=>$('load').hidden=true,600);route();
  $('cv').addEventListener('webglcontextlost',()=>{$('load').hidden=false;$('load').style.opacity=1;$('ltx').textContent='3D وەستا. پەڕەکە نوێ بکەرەوە.'});
 }catch(e){console.error(e);$('ltx').textContent='ئەم وێبگەڕە 3D پشتگیری ناکات. وێنە و نرخەکان لە خوارەوە ببینە.';$('lb').parentElement.hidden=true}})();
