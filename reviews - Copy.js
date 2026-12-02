/* Reviews box on drama pages */
(function(){
  var G=window.GTV,s=document.getElementById('reviews');if(!G||!G.ui||!s)return;
  var slug=s.getAttribute('data-slug'),box=s.querySelector('.rvbox'),E=G.ui.el;
  if(!G.auth.ready){box.appendChild(E('p','msg','Reviews are not switched on yet. Please check back soon.'));return}
  function draw(){
    G.ready.then(function(){return G.reviews.list(slug)}).then(function(items){
      box.textContent='';
      if(items.length){var avg=items.reduce(function(a,r){return a+(r.rating||0)},0)/items.length;
        box.appendChild(E('p','rvs','Average rating: '+avg.toFixed(1)+' / 5 from '+items.length+' review'+(items.length>1?'s':'')))}
      if(G.auth.user()){var h=E('h3',null,'Write a review');box.appendChild(h);box.appendChild(G.ui.rateForm({slug:slug,onDone:draw}))}
      else{var p=E('p','msg','');var a=E('a',null,'Sign in');a.href='/account.html';p.appendChild(a);p.appendChild(document.createTextNode(' or create a free account to write a review.'));box.appendChild(p)}
      box.appendChild(G.ui.list(items,draw))
    }).catch(function(){box.textContent='';box.appendChild(E('p','msg','Reviews could not be loaded right now. Please try again later.'))})}
  draw();
})();
