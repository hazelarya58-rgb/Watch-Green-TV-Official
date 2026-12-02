/* Green TV Assistant: answers from this website's own information. Optional AI mode via /.netlify/functions/chat when config.js has aiChat:true. */
(function(){
  var F={"dramas": [{"n": "HAQ", "slug": "haq", "sub": "", "g": "Islamic Drama", "d": "An Islamic drama about family responsibility and faith.", "pl": "PLbQloPFmg_rI"}, {"n": "DUA", "slug": "dua", "sub": "Kuch Faislay Aasman Par Hotay Hain", "g": "", "d": "A teaser of the new drama DUA is available.", "pl": ""}, {"n": "Haveli Number 13", "slug": "haveli-number-13", "sub": "", "g": "Horror Drama", "d": "A horror drama about an old haveli and a secret that stayed hidden for years.", "pl": "PLLiT2w09mP_k"}, {"n": "Muhabbat Ki Dastak", "slug": "muhabbat-ki-dastak", "sub": "", "g": "Romantic Drama", "d": "A romantic family drama about love, emotions and unexpected twists.", "pl": "PLQ7MBfyYuRhw"}, {"n": "Kuch Adhoora Sa", "slug": "kuch-adhoora-sa", "sub": "", "g": "Romantic Drama", "d": "A story of love, faith and destiny.", "pl": "PLcyIOwvOVSsU"}], "songs": [{"t": "HAQ – Official Drama OST", "u": "https://www.youtube.com/watch?v=n1Z_wy--aKY"}, {"t": "DIL KE WARIS HUM BAN GAYE | Official OST | Muhabbat Ki Dastak", "u": "https://www.youtube.com/watch?v=ldIeHp_uhtA"}, {"t": "Hawali 13 | Official Drama Song | OST | Pakistani Drama", "u": "https://www.youtube.com/watch?v=EijRGh_Pmic"}]};
  var C=window.GTV_CONFIG||{},PV=!!window.GTV_PREVIEW,YT='https://www.youtube.com/@GreenTVNetwork2',hist=[];
  function ico(n,s){return(window.GTV&&GTV.ico)?GTV.ico(n,s):''}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function H(p){if(!PV)return p;if(p.indexOf('/dramas/')===0)return '#dramas';if(p.indexOf('/all-episodes')===0)return '#episodes';if(p.indexOf('/account')===0||p.indexOf('/privacy')===0)return '#about';if(p.indexOf('/#')===0)return p.slice(1);return p}
  function L(label,href,ext){return{label:label,href:ext?href:H(href),ext:!!ext}}
  var fab=el('button','chatfab');fab.type='button';fab.setAttribute('aria-label','Open assistant chat');fab.setAttribute('aria-expanded','false');fab.innerHTML=ico('chat',26);
  var p=el('div','chatp');p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','Green TV Assistant');
  p.innerHTML='<div class="chath"><span>'+ico('chat',24)+'</span><div><b>Green TV Assistant</b><small>Answers from this website</small></div><button class="ib" type="button" aria-label="Close chat">'+ico('x',18)+'</button></div><div class="chatm" aria-live="polite"></div><div class="cchips"></div><form class="chatf"><input type="text" maxlength="300" placeholder="Ask about dramas, episodes, reviews\u2026" aria-label="Your question" autocomplete="off"><button type="submit" aria-label="Send">'+ico('send',20)+'</button></form>';
  document.body.appendChild(fab);document.body.appendChild(p);
  var msgs=p.querySelector('.chatm'),chips=p.querySelector('.cchips'),form=p.querySelector('form'),inp=form.querySelector('input');
  function add(who,text,links){var m=el('div','cm '+who);m.appendChild(document.createTextNode(text));
    if(links&&links.length){var l=el('div','cl');links.forEach(function(k){var a=el('a',null,k.label);a.href=k.href;if(k.ext){a.target='_blank';a.rel='noopener'}l.appendChild(a)});m.appendChild(l)}
    msgs.appendChild(m);msgs.scrollTop=msgs.scrollHeight;return m}
  var CHIPS=['Which dramas are available?','Where can I watch episodes?','Show me the teaser','How do I write a review?'];
  CHIPS.forEach(function(q){var b=el('button',null,q);b.type='button';b.onclick=function(){ask(q)};chips.appendChild(b)});
  var RE={'haq':/\bhaq\b/,'dua':/\bdua\b/,'haveli-number-13':/\bha[vw][ea]li\b|hawali/,'muhabbat-ki-dastak':/m[ou]habbat|dastak/,'kuch-adhoora-sa':/adhoora|adhura/};
  function dramaCard(d){var t=d.n+(d.sub?' \u2014 '+d.sub:'')+': '+d.d+(d.g?' Genre: '+d.g+'.':'');var ls=[L('View details','/dramas/'+d.slug+'/')];
    ls.push(d.pl?L('Watch on YouTube','https://www.youtube.com/playlist?list='+d.pl,true):L('Watch the teaser','/dramas/'+d.slug+'/#teaser'));return{t:t,l:ls}}
  function local(q){
    var s=q.toLowerCase().trim(),k;
    if(/^(hi|hello|hey|salam|assalam|aoa|hola)\b/.test(s))return{t:'Hello! I can tell you about our dramas, episodes, teasers, Shorts, songs, and how to sign in or write a review. What would you like to know?',l:[]};
    for(k in RE)if(RE[k].test(s)){var d=F.dramas.filter(function(x){return x.slug===k})[0];if(d)return dramaCard(d)}
    if(/(which|what|list|all|available|show).*(drama|serial|series)|^dramas?$/.test(s))return{t:'These dramas are on the website: '+F.dramas.map(function(x){return x.n}).join(', ')+'. Ask me about any of them for details.',l:[L('Open all dramas','/#dramas')]};
    if(/episode|\bep\b|full|watch|playlist/.test(s))return{t:'Full episodes play on our YouTube playlists. Each drama page has a Watch Now button, and the All Episodes page lists every episode newest first (when the YouTube connection is on).',l:[L('All episodes','/all-episodes.html')].concat(F.dramas.filter(function(x){return x.pl}).map(function(x){return L(x.n,'https://www.youtube.com/playlist?list='+x.pl,true)}))};
    if(/teaser|trailer|promo/.test(s))return{t:'The DUA teaser plays right on its page. Other previews are on our YouTube channel.',l:[L('Watch the DUA teaser','/dramas/dua/#teaser'),L('Trailers & Teasers','/#teasers')]};
    if(/short|clip|reel/.test(s))return{t:'Short drama clips play directly on the website in the Shorts section. You can also see all Shorts on YouTube.',l:[L('Open Shorts','/#shorts'),L('Shorts on YouTube',YT+'/shorts',true)]};
    if(/\bost\b|song|music|soundtrack|gana/.test(s))return{t:'Our OST songs: '+F.songs.map(function(x){return x.t}).join('; ')+'.',l:[L('Open OSTs','/#osts')].concat(F.songs.map(function(x){return L(x.t.split('|')[0].trim(),x.u,true)}))};
    if(/sign ?in|log ?in|login|account|register|sign ?up|password/.test(s))return{t:'You do not need an account to watch. An account is only needed to write reviews. You can sign in or create a free account on the Account page, and reset a forgotten password there.',l:[L('Sign in / Create account','/account.html')]};
    if(/review|rate|rating|comment|feedback/.test(s))return{t:'To write a review: sign in, open Rate / Review, choose a face (Angry to Love), add an optional comment, pick the website or a drama, and press Submit. You can also review from each drama page.',l:[L('Rate / Review','/account.html#review')]};
    if(/cookie|privacy|data|terms/.test(s))return{t:'We ask for your cookie choice on your first visit. Visit counting happens only if you accept. Details are in the Privacy Policy.',l:[L('Privacy Policy','/privacy.html'),L('Terms of Use','/terms.html')]};
    if(/subscribe|notif|bell|new (video|episode|drama|upload)|latest|upload/.test(s))return{t:'The Latest Videos section shows the newest uploads when the YouTube connection is on. To get alerts, subscribe on YouTube and turn on notifications.',l:[L('Subscribe on YouTube',YT+'?sub_confirmation=1',true),L('Latest videos','/#latest')]};
    if(/contact|email|phone|whatsapp|address|number/.test(s))return{t:'We do not publish an email or phone number on this website. Please message us through our official YouTube channel.',l:[L('Official YouTube channel',YT,true)]};
    if(/cast|actor|actress|release|schedule|date|when|how many|subscribers|views|director|writer|rating of/.test(s))return{t:'I do not have that information on this website, so I will not guess. Please check the video descriptions on our YouTube channel.',l:[L('Official YouTube channel',YT,true)]};
    if(/who|about|what is|website|channel/.test(s))return{t:'Watch Green TV Official is the website of the YouTube channel @GreenTVNetwork2. It brings the channel\u2019s original Pakistani dramas, episodes, teasers, Shorts and soundtracks together in one place.',l:[L('About','/#about'),L('Official YouTube channel',YT,true)]};
    return{t:'I could not find that on this website. You can ask about our dramas, episodes, the teaser, Shorts, songs, reviews or signing in, or search the channel on YouTube.',l:[L('Search the channel on YouTube',YT+'/search?query='+encodeURIComponent(q.slice(0,80)),true)]};
  }
  function ask(q){q=(q||'').trim();if(!q)return;add('me',q);hist.push({role:'user',content:q});inp.value='';
    var typing=el('div','cm bot typing');typing.innerHTML='<span></span><span></span><span></span>';msgs.appendChild(typing);msgs.scrollTop=msgs.scrollHeight;
    function done(t,l){typing.remove();add('bot',t,l);hist.push({role:'assistant',content:t})}
    function fallback(){var a=local(q);setTimeout(function(){done(a.t,a.l)},350)}
    if(C.aiChat&&window.fetch){fetch('/.netlify/functions/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:hist.slice(-8)})}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){if(!d||!d.reply)throw 0;done(d.reply,[])}).catch(fallback)}else fallback()}
  function open(o){p.hidden=!o;fab.setAttribute('aria-expanded',o);fab.innerHTML=o?ico('x',24):ico('chat',26);if(o){if(!msgs.children.length)add('bot','Hi! I am the Green TV assistant. I answer from the information on this website. Try one of the questions below.',[]);inp.focus()}}
  fab.onclick=function(){open(p.hidden)};p.querySelector('.ib').onclick=function(){open(false)};
  form.onsubmit=function(e){e.preventDefault();ask(inp.value)};
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden)open(false)});
})();
