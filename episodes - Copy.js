/* Episode list for a playlist: fills #eps (data-playlist) with the real videos of that playlist, newest first. */
(function(){
  var s=document.getElementById('eps');if(!s||!window.GTV||!GTV.videos)return;
  var pl=s.getAttribute('data-playlist'),g=s.querySelector('.egrid'),b=s.querySelector('button'),items=[],n=0,STEP=8;
  function fmt(d){var t=new Date(d);return isNaN(t)?'':t.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
  function card(v){var a=document.createElement('a');a.className='ec';a.href='https://www.youtube.com/watch?v='+v.id+'&list='+pl;a.target='_blank';a.rel='noopener';
    a.innerHTML='<img loading="lazy" alt=""><div class="t"></div><div class="m"></div>';var im=a.firstChild,sl=(location.pathname.match(/\/dramas\/([a-z0-9-]+)/)||[])[1];im.alt='';im.referrerPolicy='no-referrer';im.onerror=function(){im.onerror=null;if(sl)im.src='/images/'+sl+'.jpg';else im.remove()};im.src='https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg';
    a.children[1].textContent=v.title;a.lastChild.textContent=fmt(v.published)||'Watch on YouTube';return a}
  function render(){var e=Math.min(items.length,n+STEP);for(;n<e;n++)g.appendChild(card(items[n]));b.hidden=n>=items.length}
  b.onclick=render;
  GTV.videos(pl).then(function(d){items=(d.items||[]).filter(function(v){return v&&/^[A-Za-z0-9_-]{11}$/.test(v.id)&&typeof v.title==='string'});if(!items.length)return;s.hidden=false;render()}).catch(function(){});
})();
