/* Account page: sign in / create account, My account, Rate & Review, Help Center, Sign out */
(function(){
  var G=window.GTV,root=document.getElementById('acct');if(!G||!G.ui||!root)return;
  var E=G.ui.el;
  G.names={'haq':'HAQ','dua':'DUA','haveli-number-13':'Haveli Number 13','muhabbat-ki-dastak':'Muhabbat Ki Dastak','kuch-adhoora-sa':'Kuch Adhoora Sa'};
  function card(t,s){var c=E('div','acard');c.appendChild(E('h1',null,t));if(s)c.appendChild(E('p','dd',s));return c}
  function field(l,type,name,ac,req){var w=E('label','fld');w.appendChild(E('span',null,l));var i=E('input');i.type=type;i.name=name;i.required=req!==false;if(ac)i.autocomplete=ac;w.appendChild(i);return w}
  function go(){root.textContent='';if(G.refreshHeader)G.refreshHeader();G.auth.user()?appView():authView()}

  function authView(){
    var mode='in',c=card('Sign in','Sign in to write reviews and manage your account. You do not need an account to watch videos.'),tabs=E('div','tabs'),body=E('div');
    function tab(k,t){var b=E('button','chip',t);b.type='button';b.setAttribute('aria-pressed',mode===k);b.onclick=function(){mode=k;draw()};return b}
    function draw(){tabs.textContent='';tabs.appendChild(tab('in','Sign in'));tabs.appendChild(tab('up','Create account'));body.textContent='';
      var f=E('form','aform'),msg=E('p','rmsg');msg.setAttribute('role','status');
      if(mode==='up'){var dn=field('Display name (optional)','text','name','nickname',false);dn.querySelector('input').maxLength=40;f.appendChild(dn)}
      f.appendChild(field('Email','email','email','email'));
      var pw=field('Password','password','password',mode==='up'?'new-password':'current-password');pw.querySelector('input').minLength=6;f.appendChild(pw);
      var b=E('button','btn p',mode==='up'?'Create account':'Sign in');b.type='submit';f.appendChild(b);f.appendChild(msg);
      f.onsubmit=function(e){e.preventDefault();b.disabled=true;msg.textContent='Please wait\u2026';
        var em=f.email.value.trim(),pwv=f.password.value;
        var p=mode==='up'?G.auth.signUp(em,pwv,(f.name.value.trim()||em.split('@')[0])).then(function(r){if(r.signedIn)go();else msg.textContent='Account created. Please check your email to confirm it, then sign in.'}):G.auth.signIn(em,pwv).then(go);
        p.catch(function(er){msg.textContent=er.message||'Something went wrong. Please try again.'}).then(function(){b.disabled=false})};
      body.appendChild(f);
      if(mode==='in'){var fg=E('button','linkbtn','Forgot password?');fg.type='button';fg.onclick=function(){var em=(f.email.value||'').trim();if(!em){msg.textContent='Enter your email above first.';return}
        G.auth.recover(em).then(function(){msg.textContent='If this email has an account, a reset link is on its way.'}).catch(function(er){msg.textContent=er.message||'Could not send the reset email.'})};body.appendChild(fg)}
      if(G.auth.ready&&window.GTV_CONFIG.googleLogin){var g=E('button','btn o','Continue with Google');g.type='button';g.style.marginTop='14px';g.onclick=G.auth.google;body.appendChild(g)}}
    c.appendChild(tabs);c.appendChild(body);root.appendChild(c);draw()}

  function recoveryView(){var c=card('Choose a new password'),f=E('form','aform'),msg=E('p','rmsg');
    var pw=field('New password','password','pw','new-password');pw.querySelector('input').minLength=6;f.appendChild(pw);
    var b=E('button','btn p','Save password');b.type='submit';f.appendChild(b);f.appendChild(msg);
    f.onsubmit=function(e){e.preventDefault();b.disabled=true;G.auth.setPassword(f.pw.value).then(function(){G.auth.recovery=false;go()}).catch(function(er){msg.textContent=er.message||'Could not save the password.';b.disabled=false})};
    c.appendChild(f);root.appendChild(c)}

  function appView(){
    var lay=E('div','acl'),aside=E('aside','aside'),main=E('div','amain'),items=[['account','Account','user'],['review','Rate / Review','star'],['help','Help Center','help']];
    aside.setAttribute('aria-label','Account menu');
    items.forEach(function(it){var a=E('a','ai');a.href='#'+it[0];a.setAttribute('data-k',it[0]);var ie=E('span','e');ie.innerHTML=G.ico(it[2],20);a.appendChild(ie);a.appendChild(document.createTextNode(' '+it[1]));aside.appendChild(a)});
    var so=E('button','ai so2');so.type='button';var lo=E('span','e');lo.innerHTML=G.ico('logout',20);so.appendChild(lo);so.appendChild(document.createTextNode(' Sign Out'));so.onclick=function(){G.auth.signOut().then(function(){location.href='/account.html'})};aside.appendChild(so);
    lay.appendChild(aside);lay.appendChild(main);root.appendChild(lay);
    function panel(){var k=(location.hash||'#account').slice(1);if(['account','review','help'].indexOf(k)<0)k='account';
      Array.prototype.forEach.call(aside.querySelectorAll('.ai[data-k]'),function(a){a.classList.toggle('on',a.getAttribute('data-k')===k)});main.textContent='';
      ({account:accountP,review:reviewP,help:helpP})[k](main)}
    window.addEventListener('hashchange',panel);panel()}

  function accountP(m){
    m.appendChild(E('h1',null,'Account'));var c=E('div','acard'),u=G.auth.user();
    c.appendChild(E('p','dd','Signed in as '+(u.email||'')));
    var f=E('form','aform'),nm=field('Display name','text','name','nickname');nm.querySelector('input').value=G.auth.name();nm.querySelector('input').maxLength=40;f.appendChild(nm);
    var b=E('button','btn p','Save name'),msg=E('p','rmsg');b.type='submit';f.appendChild(b);f.appendChild(msg);
    f.onsubmit=function(e){e.preventDefault();G.auth.rename(f.name.value.trim()).then(function(){msg.textContent='Saved.';if(G.refreshHeader)G.refreshHeader()}).catch(function(er){msg.textContent=er.message||'Could not save.'})};
    c.appendChild(f);m.appendChild(c);
    var h=E('h2',null,'My reviews'),box=E('div');m.appendChild(h);m.appendChild(box);
    (function load(){G.reviews.mine().then(function(items){box.textContent='';box.appendChild(G.ui.list(items,load))}).catch(function(){box.textContent='';box.appendChild(E('p','msg','Your reviews could not be loaded right now.'))})})()}

  function reviewP(m){
    m.appendChild(E('h1',null,'Rate / Review'));var c=E('div','acard');
    c.appendChild(E('h2',null,'How do you like us so far?'));c.appendChild(E('p','dd','Tell us what you think about the website or one of the dramas.'));
    var list=E('div'),targets=[['','This website']];Object.keys(G.names).forEach(function(k){targets.push([k,G.names[k]])});
    c.appendChild(G.ui.rateForm({targets:targets,onDone:load}));m.appendChild(c);m.appendChild(E('h2',null,'Recent reviews'));m.appendChild(list);
    function load(){G.reviews.list().then(function(items){list.textContent='';list.appendChild(G.ui.list(items.slice(0,20),load))}).catch(function(){list.textContent='';list.appendChild(E('p','msg','Reviews could not be loaded right now.'))})}load()}

  function helpP(m){
    m.appendChild(E('h1',null,'Help Center'));
    [['Do I need an account to watch?','No. Watching needs no account. An account is only used to write reviews.'],
     ['How do I write a review?','Open Rate / Review, choose a face that matches how you feel, optionally write a comment, pick the website or a drama, and press Submit.'],
     ['Can I delete my review?','Yes. Open Account and press Delete next to your review.'],
     ['I forgot my password.','On the Sign in screen enter your email and press Forgot password?. We will email you a reset link.'],
     ['Where are the videos?','Videos are published on our official YouTube channel. Use the Watch Now buttons on the drama pages to open them.']
    ].forEach(function(q){var d=E('details'),s=E('summary',null,q[0]);d.appendChild(s);d.appendChild(E('p',null,q[1]));m.appendChild(d)});
    var p=E('p','dd','Something else? Message us through our official YouTube channel: ');var a=E('a',null,'@GreenTVNetwork2');a.href='https://www.youtube.com/@GreenTVNetwork2';a.target='_blank';a.rel='noopener';p.appendChild(a);m.appendChild(p)}

  G.ready.then(function(){root.textContent='';
    if(!G.auth.ready){root.appendChild(card('Account','Sign in and reviews are not switched on yet. Please check back soon.'));return}
    if(G.auth.recovery&&G.auth.user())return recoveryView();go()});
})();
