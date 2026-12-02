/* Anonymous page-view counter. Sends nothing unless: Supabase is configured AND the visitor accepted cookies. */
(function(){
  var C=window.GTV_CONFIG||{},G=window.GTV=window.GTV||{},sent=false;
  if(!C.supabaseUrl||!C.supabaseAnonKey||/\/(admin|setup)/.test(location.pathname))return;
  function vid(){try{var v=localStorage.getItem('gtv-vid');if(!v){v=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now().toString(16)+Math.random().toString(16).slice(2));localStorage.setItem('gtv-vid',v)}return v}catch(e){return null}}
  function send(){
    if(sent||!G.consent||!G.consent.analytics())return;var v=vid();if(!v||v.length<8)return;sent=true;
    var ref='';try{ref=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
    fetch(C.supabaseUrl+'/rest/v1/page_views',{method:'POST',keepalive:true,headers:{apikey:C.supabaseAnonKey,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({path:location.pathname.slice(0,200),visitor_id:v,referrer:(ref&&ref!==location.hostname)?ref.slice(0,100):null})}).catch(function(){})}
  G.track=send;send();
})();
