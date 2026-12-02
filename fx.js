/* Effects: 3D tilt, hero parallax, 3D poster gallery (coverflow) + lightbox */
(function(){
  'use strict';
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOVER=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  function $(i){return document.getElementById(i)}
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
  function ico(n,s){return(window.GTV&&GTV.ico)?GTV.ico(n,s):''}
  /* 3D tilt on cards and tiles (event delegation, desktop pointers only) */
  if(HOVER&&!RM){
    var cur=null;
    var reset=function(){if(cur){cur.style.setProperty('--rx','0deg');cur.style.setProperty('--ry','0deg');cur=null}};
    document.addEventListener('pointermove',function(e){
      var t=e.target.closest&&e.target.closest('.dc,.bt,.spot');
      if(cur&&cur!==t)reset(); if(!t)return; cur=t;
      var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      t.style.setProperty('--ry',(x*9).toFixed(2)+'deg'); t.style.setProperty('--rx',(-y*7).toFixed(2)+'deg')},{passive:true});
    document.addEventListener('mouseleave',reset);
  }
  /* hero parallax */
  var hero=document.querySelector('.hero');
  if(hero&&!RM){var tick=false;window.addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){hero.style.setProperty('--py',Math.min(window.scrollY*.18,120)+'px');tick=false})},{passive:true})}
  /* drama rail arrows */
  var rl=$('dRailL'),rr=$('dRailR'),dg=$('dramaGrid');
  if(rl&&rr&&dg){var stp=function(d){dg.scrollBy({left:d*Math.min(dg.clientWidth*.8,460),behavior:RM?'auto':'smooth'})};rl.onclick=function(){stp(-1)};rr.onclick=function(){stp(1)}}
  /* poster gallery */
  var S=$('cfs'),CF=$('cf'); if(!S||!CF)return;
  var ITEMS=[
    {t:'HAQ',img:'/images/haq.jpg',href:'/dramas/haq/',cap:'Islamic Drama'},
    {t:'DUA',img:'/images/dua.jpg',href:'/dramas/dua/',cap:'Kuch Faislay Aasman Par Hotay Hain'},
    {t:'Haveli Number 13',img:'/images/haveli-number-13.jpg',href:'/dramas/haveli-number-13/',cap:'Horror Drama'},
    {t:'Muhabbat Ki Dastak',img:'/images/muhabbat-ki-dastak.jpg',href:'/dramas/muhabbat-ki-dastak/',cap:'Romantic Drama'},
    {t:'Kuch Adhoora Sa',img:'/images/kuch-adhoora-sa.jpg',href:'/dramas/kuch-adhoora-sa/',cap:'Romantic Drama'},
    {t:'Drama OST Songs',img:'/images/ost.jpg',href:'#osts',cap:'Soundtracks and songs'}
  ];
  if(window.GTV_PREVIEW_IMGS)ITEMS.forEach(function(it){var k=it.img.replace('/images/','').replace('.jpg','');if(GTV_PREVIEW_IMGS[k])it.img=GTV_PREVIEW_IMGS[k]});
  if(window.GTV_PREVIEW)ITEMS.forEach(function(it){if(it.href.indexOf('/dramas/')===0)it.href='#dramas'});
  var n=ITEMS.length,c=0,dots=$('cfDots'),nodes=[];
  ITEMS.forEach(function(it,i){
    var a=el('div','cfi'); a.setAttribute('role','button'); a.setAttribute('aria-label',it.t+' poster'); a.tabIndex=-1;
    var im=el('img'); im.src=it.img; im.alt=it.t+' official poster'; im.loading='lazy'; im.draggable=false; a.appendChild(im); a.appendChild(el('span',null,it.t));
    a.addEventListener('click',function(){if(moved)return; if(rel(i)===0)openLb(i); else go(i)});
    S.appendChild(a); nodes.push(a);
    var d=el('button'); d.type='button'; d.setAttribute('aria-label','Show '+it.t); d.onclick=function(){go(i)}; dots.appendChild(d)});
  function rel(i){var d=(i-c)%n; if(d>n/2)d-=n; if(d<-n/2)d+=n; return d}
  function layout(){nodes.forEach(function(a,i){
    var d=rel(i),ab=Math.abs(d),s=d<0?-1:d>0?1:0;
    a.style.transform='translate3d('+(d*58)+'%,0,'+(-ab*150)+'px) rotateY('+(-s*Math.min(ab,2)*36)+'deg) scale('+(1-ab*.05)+')';
    a.style.zIndex=100-ab; a.style.opacity=ab>3?0:(1-ab*.16); a.style.filter='brightness('+(1-ab*.16)+')'; a.style.pointerEvents=ab>3?'none':'auto'; a.setAttribute('aria-current',d===0)});
    Array.prototype.forEach.call(dots.children,function(b,i){b.setAttribute('aria-current',i===c)})}
  function go(i){c=((i%n)+n)%n; layout()}
  $('cfPrev').onclick=function(){go(c-1)}; $('cfNext').onclick=function(){go(c+1)};
  CF.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();go(c-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(c+1)}else if(e.key==='Enter'||e.key===' '){e.preventDefault();openLb(c)}});
  var sx=0,moved=false,down=false;
  CF.addEventListener('pointerdown',function(e){down=true;moved=false;sx=e.clientX});
  CF.addEventListener('pointermove',function(e){if(down&&Math.abs(e.clientX-sx)>8)moved=true});
  window.addEventListener('pointerup',function(e){if(!down)return;down=false;var dx=e.clientX-sx;if(Math.abs(dx)>45){go(dx<0?c+1:c-1)}setTimeout(function(){moved=false},0)});
  layout();
  /* lightbox */
  var lb=el('div','lbox'); lb.hidden=true; lb.setAttribute('role','dialog'); lb.setAttribute('aria-modal','true'); lb.setAttribute('aria-label','Poster viewer');
  var box=el('div','lbimg'), big=el('img'); box.appendChild(big); var cap=el('div','lbcap'), ttl=el('strong'), sub=el('div'), lnk=el('a','','View details'); cap.appendChild(ttl); cap.appendChild(sub); cap.appendChild(lnk);
  var bx=el('button','lbx'); bx.type='button'; bx.setAttribute('aria-label','Close'); bx.innerHTML=ico('x',20);
  var bl=el('button','lbn l'); bl.type='button'; bl.setAttribute('aria-label','Previous'); bl.innerHTML=ico('left',22);
  var br=el('button','lbn r'); br.type='button'; br.setAttribute('aria-label','Next'); br.innerHTML=ico('right',22);
  lb.appendChild(box); lb.appendChild(cap); lb.appendChild(bx); lb.appendChild(bl); lb.appendChild(br); document.body.appendChild(lb);
  var li=0,last=null;
  function show(i){li=((i%n)+n)%n; var it=ITEMS[li]; big.src=it.img; big.alt=it.t+' official poster'; ttl.textContent=it.t; sub.textContent=it.cap; lnk.href=it.href; box.classList.remove('z'); go(li)}
  function openLb(i){last=document.activeElement; show(i); lb.hidden=false; document.body.style.overflow='hidden'; bx.focus()}
  function closeLb(){lb.hidden=true; document.body.style.overflow=''; if(last&&last.focus)last.focus()}
  bx.onclick=closeLb; bl.onclick=function(){show(li-1)}; br.onclick=function(){show(li+1)};
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb()});
  box.addEventListener('click',function(e){var r=box.getBoundingClientRect(); box.style.setProperty('--ox',((e.clientX-r.left)/r.width*100)+'%'); box.style.setProperty('--oy',((e.clientY-r.top)/r.height*100)+'%'); box.classList.toggle('z')});
  box.addEventListener('mousemove',function(e){if(!box.classList.contains('z'))return; var r=box.getBoundingClientRect(); box.style.setProperty('--ox',((e.clientX-r.left)/r.width*100)+'%'); box.style.setProperty('--oy',((e.clientY-r.top)/r.height*100)+'%')});
  var tx=0; lb.addEventListener('touchstart',function(e){tx=e.touches[0].clientX},{passive:true}); lb.addEventListener('touchend',function(e){var d=e.changedTouches[0].clientX-tx; if(Math.abs(d)>60&&!box.classList.contains('z'))show(d<0?li+1:li-1)});
  document.addEventListener('keydown',function(e){if(lb.hidden)return; if(e.key==='Escape')closeLb(); else if(e.key==='ArrowLeft')show(li-1); else if(e.key==='ArrowRight')show(li+1)});
})();
