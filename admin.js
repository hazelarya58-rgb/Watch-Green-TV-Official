/* Owner dashboard: members, reviews, visits, backup export. Only works for the email listed in the Supabase "admins" table. */
(function(){
  var G=window.GTV,C=window.GTV_CONFIG||{},root=document.getElementById('adm');if(!G||!G.ui||!root)return;
  var E=G.ui.el;
  function card(t,s){var c=E('div','acard');c.appendChild(E('h1',null,t));if(s)c.appendChild(E('p','dd',s));return c}
  function sb(path,opt){opt=opt||{};return G.auth.token().then(function(t){return fetch(C.supabaseUrl+path,{method:opt.method||'GET',body:opt.body,headers:Object.assign({apikey:C.supabaseAnonKey,Authorization:'Bearer '+t,'Content-Type':'application/json'},opt.headers||{})})})}
  function count(path){return sb(path,{headers:{Prefer:'count=exact',Range:'0-0'}}).then(function(r){var m=/\/(\d+)$/.exec(r.headers.get('content-range')||'');return m?+m[1]:0})}
  function all(path){var out=[];function page(i){return sb(path,{headers:{'Range-Unit':'items',Range:(i*1000)+'-'+(i*1000+999)}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(rows){out=out.concat(rows);return(rows.length===1000&&i<19)?page(i+1):out})}return page(0)}
  function dl(name,mime,text){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:mime}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
  function csv(rows,cols){var q=function(v){v=v==null?'':String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};return cols.join(',')+'\n'+rows.map(function(r){return cols.map(function(c){return q(r[c])}).join(',')}).join('\n')}
  function stat(n,l,h){var d=E('div','stat');d.appendChild(E('div','sn',String(n)));d.appendChild(E('div','sl',l));if(h)d.appendChild(E('div','sh',h));return d}
  function day(d){return new Date(d).toISOString().slice(0,10)}
  function dash(){
    root.textContent='';var head=E('div');head.appendChild(E('h1',null,'Owner dashboard'));head.appendChild(E('p','dd','Members, reviews and visits of your website. Visits are counted only for people who accepted cookies.'));root.appendChild(head);
    var grid=E('div','stats'),extra=E('div'),now=Date.now(),d7=new Date(now-7*864e5).toISOString(),d30=new Date(now-30*864e5).toISOString();root.appendChild(grid);root.appendChild(extra);grid.appendChild(E('p','msg','Loading\u2026'));
    Promise.all([count('/rest/v1/profiles?select=id'),count('/rest/v1/profiles?select=id&created_at=gte.'+d7),count('/rest/v1/reviews?select=id'),all('/rest/v1/page_views?select=path,visitor_id,created_at,referrer&created_at=gte.'+d30+'&order=created_at.desc')]).then(function(r){
      var members=r[0],new7=r[1],reviews=r[2],pv=r[3];grid.textContent='';
      var pv7=pv.filter(function(x){return x.created_at>=d7}),uniq=function(a){var s={};a.forEach(function(x){s[x.visitor_id]=1});return Object.keys(s).length},u30=uniq(pv),u7=uniq(pv7);
      grid.appendChild(stat(members,'Members (registered accounts)',new7+' new in the last 7 days'));
      grid.appendChild(stat(u30,'Unique visitors, last 30 days',u7+' in the last 7 days'));
      grid.appendChild(stat(pv.length,'Page views, last 30 days',pv7.length+' in the last 7 days'));
      grid.appendChild(stat(reviews,'Reviews posted'));
      grid.appendChild(stat(Math.max(u30-members,0),'Visitors without an account (approx.)','unique visitors minus members'));
      var per={},daysBy={};pv.forEach(function(x){per[x.visitor_id]=(per[x.visitor_id]||0)+1;(daysBy[x.visitor_id]=daysBy[x.visitor_id]||{})[day(x.created_at)]=1});
      var ids=Object.keys(per),one=ids.filter(function(k){return per[k]===1}).length,ret=ids.filter(function(k){return Object.keys(daysBy[k]).length>1}).length,pc=function(n){return ids.length?Math.round(n/ids.length*100)+'% of visitors':''};
      grid.appendChild(stat(one,'Left after viewing only 1 page',pc(one)));
      grid.appendChild(stat(ret,'Came back on another day',pc(ret)));
      grid.appendChild(stat(ids.length?(pv.length/ids.length).toFixed(1):'0','Average pages per visitor'));
      var days={},i;for(i=13;i>=0;i--)days[day(now-i*864e5)]=0;pv.forEach(function(x){var k=day(x.created_at);if(k in days)days[k]++});
      var mx=Math.max.apply(null,Object.keys(days).map(function(k){return days[k]}).concat([1])),ch=E('div','vbars');
      Object.keys(days).forEach(function(k){var b=E('div','vbar');var f=E('span');f.style.height=Math.max(3,Math.round(days[k]/mx*100))+'%';f.title=k+': '+days[k];b.appendChild(f);b.appendChild(E('small',null,k.slice(8)));ch.appendChild(b)});
      extra.appendChild(E('h2',null,'Page views per day (last 14 days)'));extra.appendChild(ch);
      var tp={};pv.forEach(function(x){tp[x.path]=(tp[x.path]||0)+1});var rows=Object.keys(tp).sort(function(a,b){return tp[b]-tp[a]}).slice(0,10);
      extra.appendChild(E('h2',null,'Most visited pages (30 days)'));
      if(!rows.length)extra.appendChild(E('p','msg','No visits counted yet. Visits appear here after visitors accept the cookie banner.'));
      else{var t=E('table','tbl');rows.forEach(function(p){var tr=E('tr');tr.appendChild(E('td',null,p));tr.appendChild(E('td',null,String(tp[p])));t.appendChild(tr)});extra.appendChild(t)}
      var src={};pv.forEach(function(x){var k=x.referrer||'Direct / unknown';src[k]=(src[k]||0)+1});var sr=Object.keys(src).sort(function(p,q){return src[q]-src[p]}).slice(0,8);
      extra.appendChild(E('h2',null,'Where visitors came from (30 days)'));var stt=E('table','tbl');sr.forEach(function(k){var tr=E('tr');tr.appendChild(E('td',null,k));tr.appendChild(E('td',null,String(src[k])));stt.appendChild(tr)});extra.appendChild(stt);
      extra.appendChild(E('p','dd','The website cannot know exactly when someone leaves. \u201cLeft after viewing only 1 page\u201d counts visitors who opened a single page.'));
      extra.appendChild(E('h2',null,'Backup'));extra.appendChild(E('p','dd','Download a copy of your data. Do this regularly and keep the files somewhere safe. Also keep your website zip file.'));
      var bt=E('div','cta');
      [['Members (CSV)',function(){return all('/rest/v1/profiles?select=id,display_name,created_at&order=created_at.asc').then(function(x){dl('members.csv','text/csv',csv(x,['id','display_name','created_at']))})}],
       ['Reviews (JSON)',function(){return all('/rest/v1/reviews?select=*&order=created_at.asc').then(function(x){dl('reviews.json','application/json',JSON.stringify(x,null,1))})}],
       ['Page views (CSV)',function(){return all('/rest/v1/page_views?select=*&order=created_at.asc').then(function(x){dl('page_views.csv','text/csv',csv(x,['id','path','visitor_id','referrer','created_at']))})}]
      ].forEach(function(b){var el=E('button','btn o',b[0]);el.type='button';el.onclick=function(){el.disabled=true;b[1]().catch(function(){alert('Export failed. Please try again.')}).then(function(){el.disabled=false})};bt.appendChild(el)});
      extra.appendChild(bt);
    }).catch(function(){grid.textContent='';grid.appendChild(E('p','msg','The numbers could not be loaded. Run the whole supabase.sql file (both parts) in Supabase and try again.'))})}
  G.ready.then(function(){root.textContent='';
    if(!G.auth.ready){root.appendChild(card('Owner dashboard','Accounts are not switched on yet. Follow README.md first.'));return}
    if(!G.auth.user()){var c=card('Owner dashboard','Please sign in with the owner account first.');var a=E('a','btn p','Sign in');a.href='/account.html';c.appendChild(a);root.appendChild(c);return}
    sb('/rest/v1/rpc/is_admin',{method:'POST',body:'{}'}).then(function(r){return r.ok?r.json():false}).then(function(ok){
      if(ok===true)dash();else root.appendChild(card('Owner dashboard','This page is only for the website owner. The owner email must be added to the Supabase "admins" table (see supabase.sql, part 2).'))}).catch(function(){root.appendChild(card('Owner dashboard','Could not check your access. Please try again.'))})});
})();
