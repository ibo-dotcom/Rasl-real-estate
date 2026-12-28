/* Inside the Rasl Real Estate Global app this page is a window of the app: a villa's request opens the app's own sheet,
   reserved and sold villas come from the app, and the app's menu opens a view directly (#a5, #in-D, #out-E, #prices ...). */
(()=>{
  const EMBED=/[?&]embed=1/.test(location.search)&&parent!==window,send=(type,code)=>parent.postMessage({type,code},location.origin);
  const ready=f=>{const t=setInterval(()=>{if(V.ready){clearInterval(t);f()}},120);setTimeout(()=>clearInterval(t),60000)};
  const at={prices:'villas',place:'loc',life:'am',video:'films',catalogue:'cat',contact:'ask'};
  function route(h){h=String(h||'').toLowerCase();let m;
    if(at[h])return document.getElementById(at[h]).scrollIntoView();
    if(m=/^(in|out|fl)-([a-f])$/.exec(h))return ready(()=>goMode({in:'walk',out:'ext',fl:'doll'}[m[1]],m[2].toUpperCase()));
    if(h==='vr'||h==='tour')return ready(()=>goMode('walk','A'));
    if(h==='city')return ready(()=>setMode('site',{city:1}));
    const u=units.find(x=>x.id.toLowerCase()===h.replace(/-/g,''));if(u)select(u)}
  const start=()=>{const h=location.hash.slice(1);if(at[h.toLowerCase()])route(h);else ready(()=>route(h))};
  addEventListener('hashchange',()=>route(location.hash.slice(1)));start();
  if(!EMBED)return;
  globalThis.RASL_ASK=id=>{send('rasl-villa',id);return true};
  const a=document.getElementById('toapp');if(a)a.hidden=true;
  addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='rasl-st')return;
    const S={};for(const[k,v]of Object.entries(e.data.villas||{}))S[k]={s:v==='held'?'reserved':'sold'};V.status=S;V.showStatus=true;ready(()=>{paint();modes()})});
  ready(()=>send('rasl-ready'));
})();
