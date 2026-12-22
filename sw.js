// Çevrimdışı çalışma: uygulama dosyalarını ve PDF kütüphanesini önbelleğe alır.
const C='vtf-v5';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./config.json',
 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/pdfmake.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/vfs_fonts.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, çevrimdışıyken de açılır.
  // Ayar dosyası önbellekten gelirse işaretlenir; uygulama onun saatini sunucu saati saymaz.
  const ayar=new URL(e.request.url).pathname.endsWith('/config.json');
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>{if(!m||!ayar)return m;const h=new Headers(m.headers);h.set('X-Onbellek','1');return m.text().then(t=>new Response(t,{status:200,headers:h}))})));
});
