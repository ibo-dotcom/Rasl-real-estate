/* Rasl Estate hosted mode: outside Claude the app talks to Supabase through the same db / user / assets interface. */
(function(){
  if(window.claude&&window.claude.use)return;
  if(/claude/i.test(location.hostname)||/[?&#]demo/.test(location.href))return;
  var SB_URL='https://wmdegnafpgzhnpplnxqo.supabase.co',SB_KEY='sb_publishable_dxpf26f9ouYPLBDryIahKQ_53ZWlSIa';
  window.RASL_HOSTED=true;
  /* static hosts (GitHub Pages) have no /_blob route: point blob links at the copied files or at Supabase storage */
  var BX={daf00f18f853d9d50419ebdacc915f05:'pdf'};
  function fixU(u){if(typeof u!=='string'||u.indexOf('/_blob/')<0)return u;return u.replace(/(^|["'(\s])\/_blob\/(u\/[^"')\s]+|[0-9a-f]{32})/g,function(m,pre,id){return pre+(id.indexOf('u/')===0?SB_URL+'/storage/v1/object/public/rasl/'+id:'blob/'+id+'.'+(BX[id]||'jpg'))})}
  window.raslFixBlob=fixU;
  function fixEl(el){if(!el||el.nodeType!==1)return;['src','href','poster'].forEach(function(a){var v=el.getAttribute(a);if(v&&v.indexOf('/_blob/')>=0)el.setAttribute(a,fixU(v))});var st=el.getAttribute('style');if(st&&st.indexOf('/_blob/')>=0)el.setAttribute('style',fixU(st))}
  function fixTree(r){fixEl(r);if(r.querySelectorAll)r.querySelectorAll('[src*="/_blob/"],[href*="/_blob/"],[poster*="/_blob/"],[style*="/_blob/"]').forEach(fixEl)}
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')fixEl(m.target);else m.addedNodes.forEach(fixTree)})}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href','poster','style']});
  var sbP=null,session=null,adminP=null;
  function loadSB(){return sbP||(sbP=new Promise(function(ok,no){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';s.onload=function(){try{var c=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'rasl-auth'}});c.auth.getSession().then(function(r){session=r.data.session;ok(c)},function(){ok(c)})}catch(e){no(e)}};s.onerror=no;document.head.appendChild(s)}))}
  function err(e){var x=new Error((e&&e.message)||'error');x.code=(e&&(e.code==='42501'||/row-level security|permission/i.test(e.message||'')))?'invalid_argument':'unavailable';return x}
  function snap(rows){var docs=rows.map(function(r){return{id:r.id,exists:true,data:function(){return r.data||{}}}});return{docs:docs,empty:!docs.length,size:docs.length,metadata:{fromCache:false},forEach:function(f){docs.forEach(f)}}}
  function fetchCol(c,col){return c.from('rasl_docs').select('id,data').eq('col',col).limit(5000).then(function(r){if(r.error)throw err(r.error);return r.data||[]})}
  function docRef(col,id){return{id:id,
    get:function(){return loadSB().then(function(c){return c.from('rasl_docs').select('id,data').eq('col',col).eq('id',id).maybeSingle()}).then(function(r){if(r.error)throw err(r.error);var d=r.data;return{id:id,exists:!!d,data:function(){return d?d.data:undefined}}})},
    set:function(obj){return loadSB().then(function(c){return c.from('rasl_docs').upsert({col:col,id:id,data:JSON.parse(JSON.stringify(obj||{})),updated_at:new Date().toISOString()},{onConflict:'col,id'})}).then(function(r){if(r.error)throw err(r.error);bump(col)})},
    update:function(part){var self=this;return self.get().then(function(g){return self.set(Object.assign({},g.exists?g.data():{},part))})},
    delete:function(){return loadSB().then(function(c){return c.from('rasl_docs').delete().eq('col',col).eq('id',id)}).then(function(r){if(r.error)throw err(r.error);bump(col)})}}}
  var subs={};
  function bump(col){var s=subs[col];if(!s)return;clearTimeout(s.t);s.t=setTimeout(function(){s.run()},250)}
  function collection(col){return{doc:function(id){return docRef(col,id)},
    get:function(){return loadSB().then(function(c){return fetchCol(c,col)}).then(snap)},
    onSnapshot:function(cb,onErr){var s=subs[col];if(!s){s=subs[col]={cbs:[],t:0,run:function(){loadSB().then(function(c){return fetchCol(c,col)}).then(function(rows){var q=snap(rows);s.cbs.forEach(function(x){try{x[0](q)}catch(e){console.error(e)}})},function(e){s.cbs.forEach(function(x){x[1]&&x[1](e)})})}};
        loadSB().then(function(c){try{c.channel('rasl-'+col).on('postgres_changes',{event:'*',schema:'public',table:'rasl_docs',filter:'col=eq.'+col},function(){bump(col)}).subscribe()}catch(e){}});
        setInterval(function(){if(!document.hidden)s.run()},45000)}
      var me=[cb,onErr];s.cbs.push(me);s.run();return function(){s.cbs=s.cbs.filter(function(x){return x!==me})}}}}
  var db={collection:collection,doc:function(p){var a=String(p).split('/');return docRef(a[0],a.slice(1).join('/'))}};
  function isAdmin(){return adminP||(adminP=loadSB().then(function(c){if(!session)return false;return c.rpc('rasl_is_admin').then(function(r){return !!r.data})},function(){return false}))}
  var user={id:function(){return loadSB().then(function(){return session?session.user.id:null},function(){return null})},canEdit:isAdmin,isOwner:isAdmin,
    phone:function(){return session&&session.user.user_metadata?session.user.user_metadata.phone:''}};
  var assets={upload:function(f){return loadSB().then(function(c){var ext=((f.name||'').split('.').pop()||'bin').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,5)||'bin';var p='u/'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'.'+ext;
      return c.storage.from('rasl').upload(p,f,{contentType:f.type||undefined,upsert:false}).then(function(r){if(r.error)throw err(r.error);return{id:p,url:'/_blob/'+p}})})},
    delete:function(id){return loadSB().then(function(c){return c.storage.from('rasl').remove([id])})}};
  window.claude={use:function(n){return loadSB().then(function(){return n==='db'?db:n==='user'?user:n==='assets'?(session?assets:null):null},function(){return n==='user'?user:null})}};

  /* ---------- sign in / sign up with phone + password ---------- */
  function normPhone(p){var d=String(p||'').replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-0x660}).replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-0x6F0}).replace(/\D/g,'').replace(/^00/,'');if(d.charAt(0)==='0')d='964'+d.slice(1);if(/^7\d{9}$/.test(d))d='964'+d;return d}
  var css='.ra-ov{position:fixed;inset:0;z-index:99999;background:#0b1220cc;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:inherit}.ra-b{background:#fff;color:#0f2a44;border-radius:18px;max-width:380px;width:100%;padding:20px;box-shadow:0 20px 50px #0006}.ra-b h3{margin:0 0 4px;font-size:19px}.ra-b p{margin:0 0 12px;color:#64748b;font-size:13.5px}.ra-b label{display:block;font-size:13.5px;margin:8px 0 4px;font-weight:700}.ra-b input{width:100%;box-sizing:border-box;padding:12px;border:1.5px solid #d6dbe4;border-radius:12px;font:inherit;font-size:16px}.ra-tabs{display:flex;gap:6px;margin:10px 0}.ra-tabs button{flex:1;padding:10px;border-radius:10px;border:1.5px solid #d6dbe4;background:#fff;font:inherit;font-weight:700;color:#0f2a44}.ra-tabs button.on{background:#0f2a44;color:#fff;border-color:#0f2a44}.ra-go{width:100%;margin-top:14px;padding:13px;border:0;border-radius:12px;background:#c9a23a;color:#fff;font:inherit;font-weight:800;font-size:16px}.ra-x{width:100%;margin-top:8px;padding:10px;border:0;background:none;color:#64748b;font:inherit}.ra-e{color:#b0453c;font-size:13px;min-height:18px;margin-top:8px}.ra-pw{position:relative}.ra-pw input{padding-left:46px}.ra-eye{position:absolute;left:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;background:none;font-size:20px;color:#64748b;cursor:pointer}.ra-fp{display:none;margin-top:10px;padding:10px;border-radius:12px;background:#f1f5f9;font-size:13.5px;color:#0f2a44;line-height:1.7}.ra-l{border:0;background:none;color:#0f7c7b;font:inherit;font-size:13px;padding:6px 0;text-decoration:underline}';
  function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
  function open(mode){mode=mode||'in';if(!document.getElementById('ra-css')){var st=document.createElement('style');st.id='ra-css';st.textContent=css;document.head.appendChild(st)}
    var old=document.querySelector('.ra-ov');if(old)old.remove();
    var signed=!!session,ov;
    if(signed){var ph=user.phone();ov=el('<div class="ra-ov" data-notr><div class="ra-b"><h3>ئەکاونتەکەت</h3><p>چوویتە ژوورەوە بە ژمارەی <b dir="ltr">+'+ph+'</b></p>'+
      '<button class="ra-l" id="ra-own" type="button">کۆدی خاوەنی ئەپ هەیە؟</button><div id="ra-ownf" hidden><label>کۆدی خاوەن</label><input id="ra-oc" dir="ltr" autocomplete="off" placeholder="RASL-XXXXXX-XXXXXX"><button class="ra-go" id="ra-ocgo" type="button">چالاککردن</button></div>'+
      '<div class="ra-e" id="ra-e"></div><button class="ra-go" id="ra-out" type="button" style="background:#b0453c">چوونەدەرەوە</button><button class="ra-x" type="button" id="ra-x">داخستن</button></div></div>')}
    else ov=el('<div class="ra-ov" data-notr><div class="ra-b"><h3>چوونەژوورەوە</h3><p>بە ژمارەی مۆبایل و وشەی نهێنی. پێویستت بە کلاود نییە.</p>'+
      '<div class="ra-tabs"><button type="button" data-m="in">چوونەژوورەوە</button><button type="button" data-m="up">ئەکاونتی نوێ</button></div>'+
      '<form id="ra-f"><label>ژمارەی مۆبایل</label><input id="ra-p" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="0750 123 4567" required>'+
      '<label>وشەی نهێنی</label><div class="ra-pw"><input id="ra-w" type="password" dir="ltr" autocomplete="current-password" minlength="6" required><button type="button" class="ra-eye" data-eye="ra-w" aria-label="پیشاندانی وشەی نهێنی">👁</button></div>'+
      '<div id="ra-w2b"><label>دووبارەکردنەوەی وشەی نهێنی</label><div class="ra-pw"><input id="ra-w2" type="password" dir="ltr" autocomplete="new-password" minlength="6"><button type="button" class="ra-eye" data-eye="ra-w2" aria-label="پیشاندانی وشەی نهێنی">👁</button></div></div>'+
      '<div class="ra-e" id="ra-e"></div><button class="ra-go" type="submit" id="ra-go"></button></form>'+
      '<button type="button" class="ra-l" id="ra-fpb">وشەی نهێنیت لەبیرچووە؟</button><div class="ra-fp" id="ra-fp">وشەی نهێنی بە SMS نانێردرێت. خاوەنی ئەپ وشەیەکی نوێت بۆ دادەنێت: لە دوگمەی خوارەوە بدە، نامەکە بە واتسئەپ دەچێت، و وشە نوێیەکەت پێ دەڵێن.<a id="ra-fpw" class="ra-go" style="display:block;text-align:center;text-decoration:none;background:#25a35a" href="#">ناردنی داواکاری بە واتسئەپ</a></div><button class="ra-x" type="button" id="ra-x">داخستن</button></div></div>');
    document.body.appendChild(ov);var $=function(i){return ov.querySelector('#'+i)},E=function(t){$('ra-e').textContent=t};
    $('ra-x').onclick=function(){ov.remove()};
    if(signed){$('ra-out').onclick=function(){loadSB().then(function(c){return c.auth.signOut()}).then(function(){location.reload()})};
      $('ra-own').onclick=function(){$('ra-ownf').hidden=false};
      $('ra-ocgo').onclick=function(){var code=$('ra-oc').value.trim().toUpperCase();if(!code)return E('کۆدەکە بنووسە.');loadSB().then(function(c){return c.rpc('rasl_claim_owner',{code:code})}).then(function(r){if(r.data===true){E('');location.reload()}else E('کۆدەکە هەڵەیە یان پێشتر بەکارهاتووە.')})};return}
    function setM(m){mode=m;ov.querySelector('h3').textContent=m==='up'?'ئەکاونتی نوێ':'چوونەژوورەوە';ov.querySelectorAll('[data-m]').forEach(function(b){b.classList.toggle('on',b.dataset.m===m)});$('ra-w2b').hidden=m!=='up';$('ra-go').textContent=m==='up'?'دروستکردنی ئەکاونت':'چوونەژوورەوە';$('ra-w').autocomplete=m==='up'?'new-password':'current-password';E('')}
    ov.querySelectorAll('[data-m]').forEach(function(b){b.onclick=function(){setM(b.dataset.m)}});setM(mode);
    ov.querySelectorAll('[data-eye]').forEach(function(b){b.onclick=function(){var i=$(b.dataset.eye),sh=i.type==='password';i.type=sh?'text':'password';b.textContent=sh?'🙈':'👁';b.setAttribute('aria-label',sh?'شاردنەوەی وشەی نهێنی':'پیشاندانی وشەی نهێنی')}});
    $('ra-fpb').onclick=function(){var f=$('ra-fp');f.style.display=f.style.display==='block'?'none':'block';var ph=$('ra-p').value.trim();$('ra-fpw').href='https://wa.me/9647501500505?text='+encodeURIComponent('سڵاو، وشەی نهێنیی ئەکاونتەکەم لە ئەپی ڕاسڵ ئیستەیت لەبیرچووە. ژمارەکەم: '+(ph||'…')+'. تکایە وشەیەکی نوێم بۆ دابنێ.')};
    $('ra-f').onsubmit=function(e){e.preventDefault();var d=normPhone($('ra-p').value),pw=$('ra-w').value;
      if(!/^9647\d{9}$/.test(d)&&!/^\d{11,15}$/.test(d))return E('ژمارەی مۆبایل دروست نییە. وەک 07501234567 بینووسە.');
      if(pw.length<6)return E('وشەی نهێنی دەبێت لانیکەم 6 پیت یان ژمارە بێت.');
      if(mode==='up'&&pw!==$('ra-w2').value)return E('دوو وشە نهێنییەکە وەک یەک نین.');
      var go=$('ra-go');go.disabled=true;E('چاوەڕێ بکە…');var email=d+'@m.rasl.app';
      var signIn=function(){return loadSB().then(function(c){return c.auth.signInWithPassword({email:email,password:pw})}).then(function(r){if(r.error)throw r.error;location.reload()})};
      var p=mode==='up'?fetch(SB_URL+'/functions/v1/rasl-auth',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY},body:JSON.stringify({action:'signup',phone:d,password:pw})}).then(function(r){return r.json()}).then(function(j){if(!j.ok)throw{rasl:j.error};return signIn()}):signIn();
      p.catch(function(x){go.disabled=false;var k=x&&x.rasl;E(k==='exists'?'ئەم ژمارەیە پێشتر ئەکاونتی هەیە. «چوونەژوورەوە» هەڵبژێرە.':k==='phone'?'ژمارەی مۆبایل دروست نییە.':k==='password'?'وشەی نهێنی دەبێت 6 تا 72 پیت بێت.':/invalid login|credentials/i.test((x&&x.message)||'')?'ژمارە یان وشەی نهێنی هەڵەیە.':k==='failed'?'ئەکاونت دروست نەکرا. دووبارە هەوڵ بدەرەوە، یان لە «وشەی نهێنیت لەبیرچووە؟» پەیوەندی بە خاوەنی ئەپ بکە.':'نەکرا. ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەرەوە.')})};
    setTimeout(function(){var i=$('ra-p');i&&i.focus()},50)}
  window.raslAuth={open:open,signed:function(){return !!session},phone:function(){return user.phone()},reset:function(phone,pw){return loadSB().then(function(c){return fetch(SB_URL+'/functions/v1/rasl-auth',{method:'POST',headers:{'Content-Type':'application/json',apikey:SB_KEY,Authorization:'Bearer '+(session&&session.access_token)},body:JSON.stringify({action:'reset',phone:phone,password:pw})}).then(function(r){return r.json()})})}};
})();
