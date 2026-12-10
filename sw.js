const CACHE='novamix-hub-v8-layout-mobile';
const FILES=['./','./index.html','./checklist/index.html','./rupturas/index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./assets/theme.css','./assets/logo-novamix.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('novamix-hub-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// Always prefer the current published pages; cache only static application files, never form data.
self.addEventListener('fetch',event=>{const r=event.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;const allowed=FILES.some(p=>new URL(p,self.registration.scope).href===r.url);if(!allowed)return;event.respondWith(fetch(r).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)));}return response;}).catch(()=>caches.match(r).then(c=>c||Response.error())));});
