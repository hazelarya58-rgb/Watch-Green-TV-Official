/* YouTube sync helper: tries the Netlify Function first, then the YouTube Data API directly (if a key is set in config.js). */
(function(){
  var C=window.GTV_CONFIG||{}, G=window.GTV=window.GTV||{}, CH='UC0OPDDnRUKqTRljztU7FPcQ', UP='UU0OPDDnRUKqTRljztU7FPcQ', ID=/^[A-Za-z0-9_-]{11}$/;
  function j(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
  function api(p,q){q.key=C.youtubeApiKey;return j('https://www.googleapis.com/youtube/v3/'+p+'?'+new URLSearchParams(q))}
  function dur(i){var m=/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(i||'');return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):null}
  function direct(pl){
    var items=[];
    function page(tok,n){var q={part:'snippet,contentDetails',maxResults:50,playlistId:pl}; if(tok)q.pageToken=tok;
      return api('playlistItems',q).then(function(d){
        (d.items||[]).forEach(function(it){var sn=it.snippet||{},id=it.contentDetails&&it.contentDetails.videoId;
          if(!ID.test(id||'')||sn.title==='Private video'||sn.title==='Deleted video')return;
          if(sn.videoOwnerChannelId&&sn.videoOwnerChannelId!==CH)return;
          items.push({id:id,title:sn.title,published:it.contentDetails.videoPublishedAt||sn.publishedAt||'',duration:null})});
        return (d.nextPageToken&&n<3)?page(d.nextPageToken,n+1):0})}
    return page('',0).then(function(){
      var ch=[];for(var i=0;i<items.length;i+=50)ch.push(items.slice(i,i+50));
      return Promise.all(ch.map(function(c){return api('videos',{part:'contentDetails,status',id:c.map(function(x){return x.id}).join(',')}).then(function(d){
        var m={};(d.items||[]).forEach(function(v){m[v.id]=v});
        c.forEach(function(x){var v=m[x.id];if(!v){x.hide=1;return}x.duration=dur(v.contentDetails&&v.contentDetails.duration);if(v.status&&v.status.privacyStatus!=='public')x.hide=1})}).catch(function(){})}))
    }).then(function(){
      items=items.filter(function(x){return!x.hide}).sort(function(a,b){return(b.published||'').localeCompare(a.published||'')});
      if(pl===UP)return{items:items,title:''};
      return api('playlists',{part:'snippet',id:pl}).then(function(d){return{items:items,title:(d.items&&d.items[0]&&d.items[0].snippet.title)||''}}).catch(function(){return{items:items,title:''}})})
  }
  function directLists(){return api('playlists',{part:'snippet,contentDetails',channelId:CH,maxResults:50}).then(function(d){
    return(d.items||[]).filter(function(p){return p.snippet&&p.snippet.title&&p.contentDetails&&p.contentDetails.itemCount>0&&(!p.snippet.channelId||p.snippet.channelId===CH)}).map(function(p){
      var t=p.snippet.thumbnails||{},u=((t.maxres||t.standard||t.high||t.medium||t.default)||{}).url||'';
      return{id:p.id,title:p.snippet.title,count:p.contentDetails.itemCount,published:p.snippet.publishedAt||'',thumb:u.indexOf('https://i.ytimg.com/')===0?u:''}})})}
  G.videos=function(pl){pl=pl||UP;
    return j('/.netlify/functions/youtube'+(pl===UP?'':'?playlist='+encodeURIComponent(pl))).catch(function(){if(!C.youtubeApiKey)throw new Error('YouTube data unavailable');return direct(pl)})};
  G.playlists=function(){
    return j('/.netlify/functions/youtube?list=playlists').then(function(d){return(d.items&&d.items.length)?d.items:(C.youtubeApiKey?directLists():[])}).catch(function(){return C.youtubeApiKey?directLists():[]})};
})();
