'use strict';
// Pierwsza Eskadra offline. The page and its scripts come from the network when there is one
// (so an update shows at once) and from the cache when there is not. Pictures and sounds are
// pictures use the cache once fetched; sounds are refreshed in the background.
const CACHE='eskadra-v140';
const CORE=['./','index.html','cabinet.css','welcome.css','welcome-audio.js','manifest.webmanifest','assets/icons/icon-192.png','assets/icons/icon-512.png','image-assets.js','loading.js','campaign-data.js','game.js','upgrade.js','arcade.js','gorlice.js','aircraft-art.js','battle-audio.js','battlefield.js','eleven-samples.js?v=czer1','health-power.js','boss-ai.js','boss-plane.js','war-music.js','polish.js','film-audio.js','campaign.js','lwow-1920.js','railway.js','lwow-finish.js','victory-flight.js','lwow-lux.js','campaign-1920.js','arcade-plus.js','sound-plus.js','wingmen.js','infantry.js','komarow-1920.js','niemen-1920.js','rockets.js','przemysl-1915.js','lawica-1919.js','krakow-1939.js','warszawa-1939.js','radomsko-1939.js','bzura-1939.js','brzesko-1939.js','kresy-1939.js','wybrzeze-1939.js','wizna-1939.js','anglia-1940.js','dyw303.js','west-1942.js','west-1944.js','west-1945.js','east-1942.js','east-1945.js','moskwa-1941.js','czerniakow-1944.js','gun-layers.js?v=gun1','big-planes.js?v=big1','scene-life.js?v=life4','difficulty-1939.js','home.js','leaderboard.js','clouds.js','briefing.js','briefing-motion.js','campaign-map.js','mobile.js','mission-records.js','stage-board.js','mobile-home.js','ranks.js','phone-view.js','desktop.js','ui-medals.js?v=med1','historia.js?v=hist1','aktualizacje.js?v=upd5','intro.js','controls.js','stats.js','medals.js','hangar.js','panel.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin||req.headers.has('range'))return;
  if(url.pathname.includes('/assets/')){
    e.respondWith(caches.open(CACHE).then(async c=>{
      const hit=await c.match(req,{ignoreSearch:true});
      if(hit&&/\.(?:png|jpe?g|webp|svg)$/.test(url.pathname))return hit;
      const fresh=fetch(req).then(r=>{if(r.ok&&r.status===200)c.put(req,r.clone());return r}).catch(()=>hit);
      return hit||fresh}));
    return}
  // no-cache: always ask the server whether the page or a script changed (GitHub Pages lets browsers keep them 10 minutes)
  e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return r})
    .catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
