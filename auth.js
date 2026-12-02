/* Accounts + reviews via Supabase (plain REST, no library). Active only when config.js has supabaseUrl + supabaseAnonKey. */
(function(){
  var C=window.GTV_CONFIG||{}, G=window.GTV=window.GTV||{}, KEY='gtv-session', ok=!!(C.supabaseUrl&&C.supabaseAnonKey), S=null;
  try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
  function save(){try{S?localStorage.setItem(KEY,JSON.stringify(S)):localStorage.removeItem(KEY)}catch(e){}}
  function hd(t,x){var o={apikey:C.supabaseAnonKey,'Content-Type':'application/json'};if(t)o.Authorization='Bearer '+t;if(x)for(var k in x)o[k]=x[k];return o}
  function req(path,opt,tok){opt=opt||{};
    return fetch(C.supabaseUrl+path,{method:opt.method||'GET',headers:hd(tok,opt.headers),body:opt.body}).then(function(r){return r.text().then(function(t){
      var d=null;try{d=t?JSON.parse(t):null}catch(e){}
      if(!r.ok){var er=new Error((d&&(d.msg||d.error_description||d.message||d.error))||('Error '+r.status));er.status=r.status;throw er}
      return d})})}
  function setS(d){if(!d||!d.access_token)return false;S={access_token:d.access_token,refresh_token:d.refresh_token,expires_at:d.expires_at||Math.floor(Date.now()/1000)+(d.expires_in||3600),user:d.user||(S&&S.user)||null};save();return true}
  function token(){if(!S)return Promise.resolve(null);if(S.expires_at-60>Date.now()/1000)return Promise.resolve(S.access_token);
    return req('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:S.refresh_token})}).then(function(d){setS(d);return S.access_token}).catch(function(){S=null;save();return null})}
  var RED=location.origin+'/account.html';
  G.auth={ready:ok,recovery:false,
    user:function(){return(S&&S.user)||null},
    token:function(){return token()},
    name:function(){var u=G.auth.user();return u?((u.user_metadata&&u.user_metadata.display_name)||(u.email||'').split('@')[0]||'Viewer'):''},
    signUp:function(email,pw,name){return req('/auth/v1/signup?redirect_to='+encodeURIComponent(RED),{method:'POST',body:JSON.stringify({email:email,password:pw,data:{display_name:name}})}).then(function(d){return{signedIn:setS(d)}})},
    signIn:function(email,pw){return req('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:email,password:pw})}).then(function(d){setS(d);return d})},
    google:function(){location.href=C.supabaseUrl+'/auth/v1/authorize?provider=google&redirect_to='+encodeURIComponent(RED)},
    recover:function(email){return req('/auth/v1/recover?redirect_to='+encodeURIComponent(RED),{method:'POST',body:JSON.stringify({email:email})})},
    setPassword:function(pw){return token().then(function(t){return req('/auth/v1/user',{method:'PUT',body:JSON.stringify({password:pw})},t)})},
    rename:function(n){return token().then(function(t){return req('/auth/v1/user',{method:'PUT',body:JSON.stringify({data:{display_name:n}})},t)}).then(function(u){if(S){S.user=u;save()}return u})},
    signOut:function(){var t=S&&S.access_token;S=null;save();return t?req('/auth/v1/logout',{method:'POST'},t).catch(function(){}):Promise.resolve()}
  };
  /* sessions that come back in the URL (email confirmation, Google, password reset) */
  G.ready=Promise.resolve().then(function(){
    if(!ok||location.hash.indexOf('access_token=')<0)return;
    var p=new URLSearchParams(location.hash.slice(1)),at=p.get('access_token');if(!at)return;var rec=p.get('type')==='recovery';
    return req('/auth/v1/user',{},at).then(function(u){setS({access_token:at,refresh_token:p.get('refresh_token'),expires_in:+p.get('expires_in')||3600,user:u});G.auth.recovery=rec}).catch(function(){}).then(function(){history.replaceState(null,'',location.pathname+location.search)})});
  var SEL='/rest/v1/reviews?select=id,user_id,display_name,rating,comment,drama_slug,created_at&status=eq.published&order=created_at.desc&limit=100';
  G.reviews={
    list:function(slug){return req(SEL+(slug==null?'':(slug?'&drama_slug=eq.'+encodeURIComponent(slug):'&drama_slug=is.null')))},
    mine:function(){var u=G.auth.user();return req(SEL+'&user_id=eq.'+encodeURIComponent(u?u.id:''))},
    add:function(r){return token().then(function(t){if(!t)throw new Error('Please sign in first.');
      return req('/rest/v1/reviews',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify({rating:r.rating,comment:r.comment||'',drama_slug:r.slug||null,display_name:G.auth.name()})},t)})},
    remove:function(id){return token().then(function(t){return req('/rest/v1/reviews?id=eq.'+encodeURIComponent(id),{method:'DELETE'},t)})}
  };
  /* ---------- small UI kit shared by the account page and drama pages ---------- */
  var EMO=[['Angry'],['Sad'],['Okay'],['Happy'],['Love']];
  function ico(n,s){return G.ico?G.ico(n,s):''}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function fmt(d){var t=new Date(d);return isNaN(t)?'':t.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
  G.ui={EMO:EMO,el:el,fmt:fmt,
    rateForm:function(o){
      var f=el('form','rvf'),rating=0,grid=el('div','emos');f.noValidate=true;
      EMO.forEach(function(e,i){var b=el('button','emo');b.type='button';b.setAttribute('aria-pressed','false');var ej=el('span','ej');ej.innerHTML=ico('face'+(i+1),34);b.appendChild(ej);b.appendChild(el('span','el',e[0]));
        b.onclick=function(){rating=i+1;Array.prototype.forEach.call(grid.children,function(x,k){x.setAttribute('aria-pressed',k===i)})};grid.appendChild(b)});
      f.appendChild(grid);
      var sel=null;if(o.targets){sel=el('select','rsel');sel.setAttribute('aria-label','What are you reviewing?');o.targets.forEach(function(t){var op=el('option',null,t[1]);op.value=t[0];sel.appendChild(op)});f.appendChild(sel)}
      var ta=el('textarea','rta'),cnt=el('div','rcnt','0 / 500'),msg=el('p','rmsg'),sub=el('button','btn p','Submit');
      ta.maxLength=500;ta.rows=4;ta.placeholder='Write your review (optional)';ta.setAttribute('aria-label','Write your review');ta.oninput=function(){cnt.textContent=ta.value.length+' / 500'};
      msg.setAttribute('role','status');sub.type='submit';f.appendChild(ta);f.appendChild(cnt);f.appendChild(sub);f.appendChild(msg);
      f.onsubmit=function(e){e.preventDefault();if(!rating){msg.textContent='Please choose how you like it.';return}
        sub.disabled=true;msg.textContent='Sending\u2026';
        G.reviews.add({rating:rating,comment:ta.value.trim(),slug:sel?sel.value:o.slug}).then(function(){
          msg.textContent='Thank you! Your review has been posted.';ta.value='';cnt.textContent='0 / 500';rating=0;
          Array.prototype.forEach.call(grid.children,function(x){x.setAttribute('aria-pressed','false')});if(o.onDone)o.onDone()
        }).catch(function(er){msg.textContent=er.message||'Could not post your review.'}).then(function(){sub.disabled=false})};
      return f},
    list:function(items,onChange){
      var w=el('div','rvl');if(!items.length){w.appendChild(el('p','msg','No reviews yet. Be the first to write one!'));return w}
      var me=G.auth.user();
      items.forEach(function(r){var e=EMO[(r.rating||1)-1]||EMO[2],c=el('article','rvi'),top=el('div','rvt');
        top.appendChild(el('span','rva',(r.display_name||'V').charAt(0).toUpperCase()));
        var who=el('div','rvw');who.appendChild(el('strong',null,r.display_name||'Viewer'));who.appendChild(el('span','rvd',fmt(r.created_at)));if(r.drama_slug&&G.names&&G.names[r.drama_slug])who.appendChild(el('span','rvd','Review of '+G.names[r.drama_slug]));top.appendChild(who);
        var rv=el('span','rvr');rv.innerHTML=ico('face'+(r.rating||3),20)+' ';rv.appendChild(document.createTextNode(e[0]));top.appendChild(rv);c.appendChild(top);
        if(r.comment)c.appendChild(el('p','rvc',r.comment));
        if(me&&r.user_id===me.id){var d=el('button','btn o sm','Delete');d.type='button';d.onclick=function(){d.disabled=true;G.reviews.remove(r.id).then(function(){if(onChange)onChange()}).catch(function(){d.disabled=false})};c.appendChild(d)}
        w.appendChild(c)});
      return w}
  };
  function hdr(){var b=document.getElementById('authBtn');if(!b)return;var t=b.querySelector('.t');
    if(G.auth.user()){t.textContent=G.auth.name().split(' ')[0];b.setAttribute('aria-label','My account')}else{t.textContent='Sign in';b.setAttribute('aria-label','Sign in')}}
  G.refreshHeader=hdr;hdr();G.ready.then(hdr);
})();
