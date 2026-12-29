// Network first, so your edits show up straight away; the saved copy is used offline.
// Garment photos rarely change, so they come from the saved copy first. Raise the number below when they do.
const C='kladi-10';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','config.js','fonts.css','photos.js','photo.js','design.js','app.js','wall.webp','nairobi.webp','matatu.webp','pattern.webp','manifest.webmanifest','icon-192.png','icon-512.png'].map(u=>new Request(u,{cache:'no-cache'})))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const net=()=>fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k)).catch(()=>{})}return r});
 e.respondWith(/\.(webp|pack)$/.test(u.pathname)?caches.match(e.request).then(m=>m||net()):net().catch(()=>caches.match(e.request)))});
