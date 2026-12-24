// Elshall Claude Edition — Service Worker: ملفات البرنامج فقط، بلا بيانات مستخدم.
const V='elshall-claude-edition-v23';
const FILES=['./','index.html','manifest.webmanifest?v=claude-edition-15','icons/pwa-192.png?v=claude-edition-1','icons/pwa-512.png?v=claude-edition-1','icons/pwa-maskable-512.png?v=claude-edition-1','icons/favicon.ico?v=claude-edition-1','icons/favicon-32.png?v=claude-edition-1','icons/favicon-16.png?v=claude-edition-1','icons/apple-touch-icon.png?v=claude-edition-1','icons/3d-whatsapp.png?v=3','icons/3d-pdf.png?v=3','icons/3d-printer.png?v=3','icons/3d-share.png?v=3'];
const allowed=new Set(FILES.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin!==location.origin||!allowed.has(u.href))return;
 const shell=u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')||u.pathname.endsWith('/manifest.webmanifest');
 e.respondWith((async()=>{
  const cache=await caches.open(V);
  if(shell){ // الشبكة أولًا حتى لا تمنع نسخة قديمة التحديث؛ الكاش للعمل دون إنترنت فقط
   try{const n=await fetch(e.request,{cache:'no-store'});if(n.ok)await cache.put(e.request,n.clone());return n}
   catch(err){return (await cache.match(e.request))||cache.match('index.html')}
  }
  const hit=await cache.match(e.request);if(hit)return hit;
  const n=await fetch(e.request);if(n.ok)await cache.put(e.request,n.clone());return n;
 })());
});

self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
