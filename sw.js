// Village Finder: lets the app open with no signal.
// Always tries the network first, so updates arrive as soon as you are online.
const APP='vf-app-v1',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // only this app's own files; other apps in the same site (like two-of-us) are left alone
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/two-of-us/'))return;
  const scope=new URL(self.registration.scope).pathname,rel=u.pathname.slice(scope.length);
  if(rel!==''&&!FILES.includes(rel))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(APP).then(x=>x.put(e.request,c))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
