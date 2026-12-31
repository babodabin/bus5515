// 5515 언제 와: 인터넷이 되면 항상 새 파일, 안 되면 저장해 둔 파일. 캐시 이름은 index.html의 APP_VERSION을 따라감
// 같은 주소(babodabin.github.io)의 다른 앱 캐시는 건드리지 않음: 'bus5515-'로 시작하는 것만 지우고 찾음
const CACHE='bus5515-'+new URL(self.location.href).searchParams.get('v');
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','icon-180.png'])));
});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bus5515-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin) return; // YouTube 등 바깥 주소는 건드리지 않음
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok){ const copy=r.clone(); e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy))); }
    return r;
  }).catch(()=>caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}).then(m=>m||(e.request.mode==='navigate'?c.match('./'):undefined)))
    .then(m=>m||Response.error())));
});
