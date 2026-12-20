// Cache limité à ce déploiement, sans toucher aux autres applications du même domaine.
const PREFIX='cahier-de-bord:'+self.registration.scope+':';
const C=PREFIX+'7.0';
const F=['index.html','app.js?v=7.0','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
const urls=F.map(u=>new URL(u,self.registration.scope).href);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(urls.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
 const nav=r.mode==='navigate';
 if(!nav&&!urls.includes(u.href))return;
 e.respondWith(fetch(r,{cache:'no-cache'}).then(async res=>{
   if(res.ok){const c=await caches.open(C);await c.put(nav?urls[0]:r,res.clone());}
   return res;
 }).catch(async()=>{const c=await caches.open(C);return (await c.match(nav?urls[0]:r))||Response.error()}));
});
