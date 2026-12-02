/* Owner setup check: shows which connections work. No secrets are displayed. */
(function(){
  var G=window.GTV,C=window.GTV_CONFIG||{},root=document.getElementById('chk');if(!G||!G.ui||!root)return;var E=G.ui.el;
  function row(ok,title,detail){var r=E('div','crow '+(ok?'good':'bad'));var ic=E('span','ci');ic.innerHTML=G.ico(ok?'check':'cross',26);r.appendChild(ic);var d=E('div');d.appendChild(E('strong',null,title));d.appendChild(E('p',null,detail));r.appendChild(d);root.appendChild(r)}
  root.appendChild(E('p','msg','Checking\u2026'));
  var jobs=[];
  jobs.push(Promise.resolve().then(function(){return[!!(C.supabaseUrl&&C.supabaseAnonKey),'Accounts & reviews (Supabase)',(C.supabaseUrl&&C.supabaseAnonKey)?'config.js has the Supabase address and key.':'Not set. Fill supabaseUrl and supabaseAnonKey in config.js (README.md, part 1).']})
    .then(function(r){if(!r[0])return r;return fetch(C.supabaseUrl+'/rest/v1/reviews?select=id&limit=1',{headers:{apikey:C.supabaseAnonKey}}).then(function(x){return x.ok?[true,r[1],'Connected. The reviews table works.']:[false,r[1],'Supabase answered with error '+x.status+'. Run supabase.sql (part 1) in the SQL Editor and check the key.']}).catch(function(){return[false,r[1],'Could not reach Supabase. Check supabaseUrl.']})}));
  jobs.push(Promise.resolve([!!C.youtubeApiKey,'YouTube API key in config.js',C.youtubeApiKey?'A key is present.':'Not set. Without it (or a Netlify function) new videos and dramas will not appear automatically. See README.md, part 2.']));
  jobs.push((window.GTV&&GTV.videos?GTV.videos():Promise.reject()).then(function(d){var n=(d.items||[]).length;return[n>0,'YouTube videos load',n>0?n+' real videos were loaded from the channel.':'YouTube answered but returned no videos.']}).catch(function(){return[false,'YouTube videos load','Could not load videos from YouTube. Add a YouTube API key (README.md, part 2).']}));
  jobs.push(fetch('/data/videos.json').then(function(r){return r.ok?r.json():null}).then(function(j){return[!!(j&&j.videos&&j.videos.length),'Manual video list (data/videos.json)',j&&j.videos?j.videos.length+' videos listed.':'File missing.']}).catch(function(){return[false,'Manual video list (data/videos.json)','File missing.']}));
  jobs.push(Promise.resolve([G.consent&&true,'Cookie banner','Visitors are asked before any visit counting. Your choice here: '+(G.consent?(G.consent.get()||'not chosen yet'):'unknown')]));
  Promise.all(jobs).then(function(rs){root.textContent='';rs.forEach(function(r){row(r[0],r[1],r[2])})})
})();
