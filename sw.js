// AMP LAB offline cache. Bump VERSION when index.html changes.
const VERSION='amplab-ipad-v3';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin && !font) return;            // YouTube etc. go straight to the network
  if(r.mode==='navigate'){                                     // page: network first so updates arrive, cache when offline
    e.respondWith(fetch(r).then(res=>{ const c=res.clone(); caches.open(VERSION).then(x=>x.put('./index.html',c)); return res; }).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{ if(res.ok||res.type==='opaque'){ const c=res.clone(); caches.open(VERSION).then(x=>x.put(r,c)); } return res; })));
});
