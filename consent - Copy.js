/* Cookie / storage consent banner. Analytics (visit counting) runs only after "Accept all". */
(function(){
  var G=window.GTV=window.GTV||{},KEY='gtv-consent';
  function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function put(v){try{localStorage.setItem(KEY,v);if(v!=='all')localStorage.removeItem('gtv-vid')}catch(e){}}
  G.consent={get:get,analytics:function(){return get()==='all'}};
  var box=null;
  function hide(){if(box){box.remove();box=null}}
  function show(){
    hide();box=document.createElement('div');box.className='cookie';box.setAttribute('role','dialog');box.setAttribute('aria-label','Cookie preferences');
    box.innerHTML='<div class="ctxt"><strong>Cookies &amp; browser storage</strong><p>We use essential storage to keep you signed in and remember My List. With your permission we also count visits anonymously, so we can see how many people use the site. No advertising, no tracking across other websites.</p><p><a href="/privacy.html">Read our Privacy Policy</a></p></div><div class="cbtns"><button type="button" class="btn p sm" data-c="all">Accept all</button><button type="button" class="btn o sm" data-c="essential">Essential only</button></div>';
    box.addEventListener('click',function(e){var c=e.target.getAttribute&&e.target.getAttribute('data-c');if(!c)return;put(c);hide();if(c==='all'&&G.track)G.track()});
    document.body.appendChild(box)}
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('[data-cookie-settings]');if(a){e.preventDefault();show()}});
  function init(){if(!get())show()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
