// Service Worker: يحفظ ملفات البرنامج فقط لتعمل بدون إنترنت. بيانات المستخدم لا تمر من هنا ولا تُرسل لأي خادم.
const V='elshall-erp-v6-developed-4',FILES=['./','index.html','manifest.webmanifest','icons/pwa-192.png','icons/pwa-512.png','icons/favicon.ico','icons/apple-touch-icon.png'];
const allowed=new Set(FILES.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 if(u.origin!==location.origin||!allowed.has(u.href))return; // لا نخزن روابط خارجية أو بيانات أو مشاركات
 const isIndex=u.pathname.endsWith('/')||u.pathname.endsWith('/index.html');
 e.respondWith((async()=>{
  const cache=await caches.open(V);
  if(isIndex){
   try{const n=await fetch(e.request);if(n.ok)await cache.put(e.request,n.clone());return n}catch(err){return (await cache.match(e.request))||cache.match('index.html')}
  }
  const hit=await cache.match(e.request);if(hit)return hit;
  const n=await fetch(e.request);if(n.ok)await cache.put(e.request,n.clone());return n;
 })());
});
