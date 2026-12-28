/* Rasl Real Estate Global: keeps the app opening fast and with a weak or missing connection.
   Pages and code: newest from the network first, the saved copy when there is no connection.
   Pictures: saved copy first. Accounts, prices from the database, videos and map tiles are never stored. */
const V='rasl-3',PAGES=V+'-pages',PICS=V+'-pics',LIBS=V+'-libs',MAXP=260;
const LIB=/^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;
const START=['./','img/icon-192.png?v=8','img/globe-live.webp','img/rasl-mark.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(PAGES).then(c=>Promise.all(START.map(u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rasl-')&&!n.startsWith(V+'-')).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const keep=async(name,key,res)=>{try{if(res.status===200&&res.type!=='opaque'){const c=await caches.open(name);await c.put(key,res)}}catch(e){}};
async function trim(name,max){try{const c=await caches.open(name),k=await c.keys();for(let i=0;i<k.length-max;i++)await c.delete(k[i])}catch(e){}}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;const u=new URL(r.url);
  if(LIB.test(r.url)){e.respondWith(lib(e,r));return}
  if(u.origin!==location.origin||/version\.json$/.test(u.pathname)||/\.(mp4|webm|pdf|zip)$/i.test(u.pathname)||r.destination==='video'||r.destination==='audio')return;
  if(/\.(jpe?g|png|webp|avif|svg|gif|woff2?|ttf)$/i.test(u.pathname)){e.respondWith(pic(e,r));return}
  e.respondWith(page(e,r,u))});
async function lib(e,r){const c=await caches.open(LIBS),h=await c.match(r.url);if(h)return h;
  try{const x=await fetch(r.url,{mode:'cors',credentials:'omit'});if(x.ok){e.waitUntil(keep(LIBS,r.url,x.clone()));return x}}catch(_){}
  return fetch(r)}
async function pic(e,r){const c=await caches.open(PICS),h=await c.match(r.url)||await caches.match(r.url);
  const net=()=>fetch(r).then(x=>{if(x.ok)e.waitUntil(keep(PICS,r.url,x.clone()).then(()=>trim(PICS,MAXP)));return x});
  if(h){if(!/[?&]v=/.test(r.url))e.waitUntil(net().catch(()=>{}));return h}return net()}
async function page(e,r,u){const key=u.origin+u.pathname;
  try{const x=await fetch(r);if(x.ok)e.waitUntil(keep(PAGES,key,x.clone()));return x}
  catch(err){const c=await caches.open(PAGES),h=await c.match(key)||(r.mode==='navigate'&&await c.match(new URL('./',self.registration.scope).href));if(h)return h;throw err}}
