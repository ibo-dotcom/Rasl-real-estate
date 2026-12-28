/* Rasl Real Estate Global hosted mode: outside Claude the app talks to Supabase through the same db / user / assets interface. */
(function(){
  if(window.claude&&window.claude.use)return;
  if(/claude/i.test(location.hostname)||/[?&#]demo/.test(location.href))return;
  var SB_URL='https://wmdegnafpgzhnpplnxqo.supabase.co',SB_KEY='sb_publishable_dxpf26f9ouYPLBDryIahKQ_53ZWlSIa';
  window.RASL_HOSTED=true;
  /* static hosts (GitHub Pages) have no /_blob route: point blob links at the copied files or at Supabase storage */
  var BX={daf00f18f853d9d50419ebdacc915f05:'pdf','ec50be953b6aba78329dbba67b43931e':'mp4','44eba170d44d62d9ff5b39ded1675698':'mp4'};
  function fixU(u){if(typeof u!=='string'||u.indexOf('/_blob/')<0)return u;return u.replace(/(^|["'(\s])\/_blob\/(u\/[^"')\s]+|[0-9a-f]{32})/g,function(m,pre,id){return pre+(id.indexOf('u/')===0?SB_URL+'/storage/v1/object/public/rasl/'+id:'blob/'+id+'.'+(BX[id]||'jpg'))})}
  window.raslFixBlob=fixU;
  window.raslClient=function(){return loadSB().then(function(c){return{c:c,id:session?session.user.id:null}})};
  window.raslRpc=function(n){return loadSB().then(function(c){return c.rpc(n)}).then(function(r){if(r.error)throw r.error;return r.data})};
  function fixEl(el){if(!el||el.nodeType!==1)return;['src','href','poster'].forEach(function(a){var v=el.getAttribute(a);if(v&&v.indexOf('/_blob/')>=0)el.setAttribute(a,fixU(v))});var st=el.getAttribute('style');if(st&&st.indexOf('/_blob/')>=0)el.setAttribute('style',fixU(st))}
  function fixTree(r){fixEl(r);if(r.querySelectorAll)r.querySelectorAll('[src*="/_blob/"],[href*="/_blob/"],[poster*="/_blob/"],[style*="/_blob/"]').forEach(fixEl)}
  new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='attributes')fixEl(m.target);else m.addedNodes.forEach(fixTree)})}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','href','poster','style']});
  var sbP=null,session=null,adminP=null;
  function loadSB(){return sbP||(sbP=new Promise(function(ok,no){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';s.onload=function(){try{var SK='sb-wmdegnafpgzhnpplnxqo-auth-token';try{if(!localStorage.getItem(SK)&&localStorage.getItem('rasl-auth'))localStorage.setItem(SK,localStorage.getItem('rasl-auth'))}catch(_){}/* one login with Rasl Real Estate Global (same Supabase project, same key) */var c=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:SK}});c.auth.getSession().then(function(r){session=r.data.session;ok(c)},function(){ok(c)})}catch(e){no(e)}};s.onerror=no;document.head.appendChild(s)}))}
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

  /* ---------- sign in / sign up with phone + password, self-service recovery code ---------- */
  function normPhone(p){var d=String(p||'').replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-0x660}).replace(/[۰-۹]/g,function(c){return c.charCodeAt(0)-0x6F0}).replace(/\D/g,'').replace(/^00/,'');if(d.charAt(0)==='0')d='964'+d.slice(1);if(/^7\d{9}$/.test(d))d='964'+d;return d}
  var css='.ra-ov{position:fixed;inset:0;z-index:99999;background:#0b1220cc;display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:inherit;overflow:auto}.ra-b{background:#fff;color:#0f2a44;border-radius:18px;max-width:380px;width:100%;padding:20px;box-shadow:0 20px 50px #0006;margin:auto}.ra-b h3{margin:0 0 4px;font-size:19px}.ra-b p{margin:0 0 12px;color:#64748b;font-size:13.5px;line-height:1.7}.ra-b label{display:block;font-size:13.5px;margin:10px 0 4px;font-weight:700;color:#475569}.ra-b input{width:100%;box-sizing:border-box;padding:12px;border:1.5px solid #d6dbe4;border-radius:12px;font:inherit;font-size:16px;background:#fff;color:#0f2a44}.ra-tabs{display:flex;gap:6px;margin:10px 0}.ra-tabs button{flex:1;padding:10px;border-radius:10px;border:1.5px solid #d6dbe4;background:#fff;font:inherit;font-weight:700;color:#0f2a44}.ra-tabs button.on{background:#0f2a44;color:#fff;border-color:#0f2a44}.ra-go{width:100%;margin-top:14px;padding:13px;border:0;border-radius:12px;background:#c9a23a;color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer}.ra-go2{background:#fff;color:#0f2a44;border:1.5px solid #d6dbe4}.ra-x{width:100%;margin-top:8px;padding:10px;border:0;background:none;color:#64748b;font:inherit}.ra-e{color:#b0453c;font-size:13.5px;min-height:18px;margin-top:8px;line-height:1.6}.ra-ok{color:#2f8f5b}.ra-l{border:0;background:none;color:#0f7c7b;font:inherit;font-size:14px;padding:8px 0;text-decoration:underline;cursor:pointer}.ra-pw{position:relative}.ra-pw input{padding-left:46px}.ra-eye{position:absolute;left:6px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;background:none;font-size:20px;color:#64748b;cursor:pointer}.ra-code{direction:ltr;text-align:center;font-size:28px;font-weight:800;letter-spacing:3px;background:#fdf6e0;border:2px dashed #c9a23a;border-radius:14px;padding:14px;margin:10px 0;color:#0f2a44;user-select:all}.ra-sec{border-top:1px solid #e5e7eb;margin-top:14px;padding-top:6px}';
  function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
  function pwField(id,label,ac){return '<label>'+label+'</label><div class="ra-pw"><input id="'+id+'" type="password" dir="ltr" autocomplete="'+ac+'" minlength="6"><button type="button" class="ra-eye" data-eye="'+id+'" aria-label="پیشاندانی وشەی نهێنی">👁</button></div>'}
  function api(body,auth){return fetch(SB_URL+'/functions/v1/rasl-auth',{method:'POST',headers:Object.assign({'Content-Type':'application/json',apikey:SB_KEY},auth&&session?{Authorization:'Bearer '+session.access_token}:{}),body:JSON.stringify(body)}).then(function(r){return r.json()})}
  function errText(k,m){return k==='exists'?'ئەم ژمارەیە پێشتر ئەکاونتی هەیە. «چوونەژوورەوە» هەڵبژێرە.':k==='phone'?'ژمارەی مۆبایل دروست نییە. وەک 07501234567 بینووسە.':k==='password'?'وشەی نهێنی دەبێت 6 تا 72 پیت یان ژمارە بێت.':k==='no_account'?'ئەم ژمارەیە هێشتا ئەکاونتی نییە. لە سەرەوە «ئەکاونتی نوێ» هەڵبژێرە.':k==='bad_code'?'ژمارەکە یان کۆدی گەڕاندنەوە هەڵەیە.':k==='locked'?'زۆر جار هەڵە کرا. نیو کاتژمێری تر هەوڵ بدەرەوە.':k==='failed'?'نەکرا. دووبارە هەوڵ بدەرەوە.':/invalid login|credentials/i.test(m||'')?'ژمارە یان وشەی نهێنی هەڵەیە. ئەگەر یەکەم جارتە، «ئەکاونتی نوێ» هەڵبژێرە.':'نەکرا. ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەرەوە.'}
  function shell(inner){if(!document.getElementById('ra-css')){var st=document.createElement('style');st.id='ra-css';st.textContent=css;document.head.appendChild(st)}var old=document.querySelector('.ra-ov');if(old)old.remove();var ov=el('<div class="ra-ov" data-notr><div class="ra-b">'+inner+'</div></div>');document.body.appendChild(ov);
    ov.querySelectorAll('[data-eye]').forEach(function(b){b.onclick=function(){var i=ov.querySelector('#'+b.dataset.eye),sh=i.type==='password';i.type=sh?'text':'password';b.textContent=sh?'🙈':'👁'}});return ov}
  function showCode(code,title,after){var ov=shell('<h3>'+title+'</h3><p>وشەی نهێنییەکەت ئەوەیە کە ئێستا نووسیت. ئەمەش <b>کۆدی گەڕاندنەوە</b>یە: وێنەی شاشەکە بگرە. ئەگەر ڕۆژێک وشەی نهێنیت لەبیرچوو، بەم کۆدە خۆت دەیگۆڕیت.</p><div class="ra-code" id="ra-cd">'+code+'</div><button class="ra-go ra-go2" type="button" id="ra-cp">کۆپیکردنی کۆد</button><button class="ra-go" type="button" id="ra-done">نووسیمەوە، بەردەوام بە</button>');
    ov.querySelector('#ra-cp').onclick=function(){try{navigator.clipboard.writeText(code);this.textContent='کۆپی کرا ✓'}catch(e){}};ov.querySelector('#ra-done').onclick=function(){ov.remove();after&&after()}}
  function signInThen(email,pw){return loadSB().then(function(c){return c.auth.signInWithPassword({email:email,password:pw})}).then(function(r){if(r.error)throw r.error;session=r.data.session;return r})}
  function open(mode){mode=mode==='fp'?'fp':'in';if(session)return account();
    var ov=shell('<h3 id="ra-t"></h3><p id="ra-sub"></p>'+
      '<form id="ra-f" novalidate><label>ژمارەی مۆبایل</label><input id="ra-p" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="0750 123 4567">'+
      '<div id="ra-cb"><label>کۆدی گەڕاندنەوە</label><input id="ra-c" dir="ltr" autocomplete="off" autocapitalize="characters" placeholder="ABCD-EF23"></div>'+
      pwField('ra-w','وشەی نهێنی','current-password')+'<div id="ra-w2b">'+pwField('ra-w2','دووبارەکردنەوەی وشەی نهێنی','new-password')+'</div>'+
      '<div class="ra-e" id="ra-e"></div><button class="ra-go" type="submit" id="ra-go"></button></form>'+
      '<button type="button" class="ra-l" id="ra-fpb"></button><button type="button" class="ra-l" data-rr="terms">'+(window.RRules?RRules.T('join'):'')+'</button><button class="ra-x" type="button" id="ra-x">داخستن</button>');
    var $=function(i){return ov.querySelector('#'+i)},E=function(t){$('ra-e').textContent=t};
    $('ra-x').onclick=function(){ov.remove()};
    function setM(m){mode=m;var fp=m==='fp';$('ra-cb').hidden=!fp;$('ra-w2b').hidden=!fp;
      $('ra-t').textContent=fp?'وشەی نهێنیت لەبیرچووە':'چوونەژوورەوە';
      $('ra-sub').innerHTML=fp?'ئەو <b>کۆدی گەڕاندنەوە</b>یە بنووسە کە یەکەم جار پێت درا. ئەگەر نیتە، داوا لە سپۆنسەرەکەت یان خاوەنی ئەپ بکە لە داری ئەندامان وشەیەکی نوێت بۆ دابنێت (🔑).':'ژمارەی مۆبایلەکەت و وشەیەکی نهێنی بنووسە. <b>یەکەم جارتە؟</b> هەر وشەیەکی نهێنی هەڵبژێرە، ئەکاونتەکەت خۆکار دروست دەبێت و ئەگەر سپۆنسەرەکەت تۆماری کردبیت، کۆدەکەی خۆت وەردەگریت.';
      $('ra-go').textContent=fp?'گۆڕینی وشەی نهێنی':'چوونەژوورەوە';$('ra-fpb').textContent=fp?'گەڕانەوە بۆ چوونەژوورەوە':'وشەی نهێنیت لەبیرچووە؟';
      $('ra-w').parentNode.previousElementSibling.textContent=fp?'وشەی نهێنیی نوێ':'وشەی نهێنی';E('')}
    $('ra-fpb').onclick=function(){setM(mode==='fp'?'in':'fp')};setM(mode);
    $('ra-f').onsubmit=function(e){e.preventDefault();var d=normPhone($('ra-p').value),pw=$('ra-w').value,email=d+'@m.rasl.app',go=$('ra-go');
      if(!/^\d{11,15}$/.test(d))return E('ژمارەی مۆبایل دروست نییە. وەک 07501234567 بینووسە.');
      if(mode==='fp'&&$('ra-c').value.replace(/[^A-Za-z0-9]/g,'').length<8)return E('کۆدی گەڕاندنەوە 8 پیت و ژمارەیە، وەک ABCD-EF23.');
      if(pw.length<6)return E('وشەی نهێنی دەبێت لانیکەم 6 پیت یان ژمارە بێت.');
      if(mode==='fp'&&pw!==$('ra-w2').value)return E('دوو وشە نهێنییەکە وەک یەک نین.');
      go.disabled=true;E('چاوەڕێ بکە…');var fail=function(x){go.disabled=false;E(errText(x&&x.rasl,x&&x.message))};
      if(mode==='fp')return api({action:'recover',phone:d,code:$('ra-c').value,password:pw}).then(function(j){if(!j.ok)throw{rasl:j.error};return signInThen(email,pw).then(function(){showCode(j.code,'وشەی نهێنی گۆڕدرا ✓',function(){location.reload()})})}).catch(fail);
      signInThen(email,pw).then(function(){location.reload()}).catch(function(x){
        if(!/invalid login|credentials/i.test((x&&x.message)||''))return fail(x);
        return api({action:'signup',phone:d,password:pw}).then(function(j){
          if(!j.ok){if(j.error==='exists'){go.disabled=false;return E('وشەی نهێنی هەڵەیە. ئەگەر لەبیرت چووە، لە خوارەوە «وشەی نهێنیت لەبیرچووە؟» هەڵبژێرە.')}throw{rasl:j.error}}
          return signInThen(email,pw).then(function(){showCode(j.code,'بەخێربێیت! ئەکاونتەکەت دروست کرا ✓',function(){location.hash='#team';location.reload()})})}).catch(fail)})};
    setTimeout(function(){var i=$('ra-p');i&&i.focus()},50)}
  function account(){var ph=user.phone();var ov=shell('<h3>ئەکاونتەکەت</h3><p>چوویتە ژوورەوە بە ژمارەی <b dir="ltr">+'+ph+'</b></p>'+
      '<div class="ra-sec"><b>گۆڕینی وشەی نهێنی</b>'+pwField('ra-n1','وشەی نهێنیی نوێ','new-password')+pwField('ra-n2','دووبارەکردنەوەی','new-password')+'<button class="ra-go" type="button" id="ra-chg">گۆڕین</button></div>'+
      '<div class="ra-sec"><b>کۆدی گەڕاندنەوە</b><p style="margin:4px 0 0">کۆدەکەت ون کردووە؟ کۆدێکی نوێ وەربگرە. کۆدە کۆنەکە کار ناکات.</p><button class="ra-go ra-go2" type="button" id="ra-nc">وەرگرتنی کۆدی نوێ</button></div>'+
      '<div class="ra-sec"><button class="ra-l" id="ra-own" type="button">کۆدی خاوەنی ئەپ هەیە؟</button><div id="ra-ownf" hidden><input id="ra-oc" dir="ltr" autocomplete="off" placeholder="RASL-XXXXXX-XXXXXX"><button class="ra-go" id="ra-ocgo" type="button">چالاککردن</button></div></div>'+
      '<div class="ra-e" id="ra-e"></div><button class="ra-go" id="ra-out" type="button" style="background:#b0453c">چوونەدەرەوە</button><button class="ra-x" type="button" id="ra-x">داخستن</button>');
    var $=function(i){return ov.querySelector('#'+i)},E=function(t,ok){var e=$('ra-e');e.textContent=t;e.classList.toggle('ra-ok',!!ok)};
    $('ra-x').onclick=function(){ov.remove()};
    $('ra-out').onclick=function(){loadSB().then(function(c){return c.auth.signOut()}).then(function(){location.reload()})};
    $('ra-chg').onclick=function(){var a=$('ra-n1').value,b=$('ra-n2').value;if(a.length<6)return E('وشەی نهێنی دەبێت لانیکەم 6 پیت یان ژمارە بێت.');if(a!==b)return E('دوو وشە نهێنییەکە وەک یەک نین.');E('چاوەڕێ بکە…');
      loadSB().then(function(c){return c.auth.updateUser({password:a})}).then(function(r){if(r.error)throw r.error;$('ra-n1').value=$('ra-n2').value='';E('وشەی نهێنی گۆڕدرا ✓',true)}).catch(function(x){E(/different|same/i.test((x&&x.message)||'')?'وشە نوێیەکە دەبێت جیاواز بێت لە کۆنەکە.':'نەگۆڕدرا. دووبارە هەوڵ بدەرەوە.')})};
    $('ra-nc').onclick=function(){E('چاوەڕێ بکە…');api({action:'newcode'},true).then(function(j){if(!j.ok)throw 0;showCode(j.code,'کۆدی گەڕاندنەوەی نوێ')}).catch(function(){E('نەکرا. دووبارە هەوڵ بدەرەوە.')})};
    $('ra-own').onclick=function(){$('ra-ownf').hidden=false};
    $('ra-ocgo').onclick=function(){var code=$('ra-oc').value.trim().toUpperCase();if(!code)return E('کۆدەکە بنووسە.');loadSB().then(function(c){return c.rpc('rasl_claim_owner',{code:code})}).then(function(r){if(r.data===true){location.reload()}else E('کۆدەکە هەڵەیە یان پێشتر بەکارهاتووە.')})}}
  function candidates(){return loadSB().then(function(c){if(!session)return [];return c.rpc('rasl_claim_member',{p_code:null}).then(function(r){return (r.data&&r.data.candidates)||[]})}).catch(function(){return []})}
  function claim(code){return loadSB().then(function(c){return c.rpc('rasl_claim_member',{p_code:code})}).then(function(r){return r.data||{}})}
  function claimOwner(code){return loadSB().then(function(c){return c.rpc('rasl_claim_owner',{code:code})}).then(function(r){return r.data===true})}
  /* a member's own place (row level security: own row, and owners may read) */
  function T(f){return loadSB().then(function(c){if(!session)throw new Error('signin');return f(c.from('member_places'),session.user.id)}).then(function(r){if(r.error)throw err(r.error);return r.data})}
  var PC='member_id,city,lat,lng,updated_at';
  var places={mine:function(){return T(function(t,u){return t.select(PC).eq('member_id',u).maybeSingle()})},
    save:function(o){return T(function(t,u){return t.upsert({member_id:u,city:o.city||'',lat:o.lat,lng:o.lng,consent_at:o.consent_at},{onConflict:'member_id'})})},
    remove:function(){return T(function(t,u){return t.delete().eq('member_id',u)})},
    all:function(){return T(function(t){return t.select(PC).order('updated_at',{ascending:false}).limit(2000)}).then(function(d){return d||[]})}};
  window.raslAuth={places:places,claimOwner:claimOwner,candidates:candidates,claim:claim,open:open,signed:function(){return !!session},phone:function(){return user.phone()},reset:function(phone,pw){return api({action:'reset',phone:phone,password:pw},true)}};
})();
