const base=self.registration.scope
const prefix='bolsillo-'+base+'-'
const version=prefix+'403b7a111b10'
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','portadas/nave-cd03e53c.jpg','portadas/serpiente-cb2c86e7.jpg','portadas/aleteo-c643bd75.jpg','portadas/ladrillos-37fb19d6.jpg','portadas/2048-992fe844.jpg','portadas/eco-84ffc1ab.svg','portadas/pasillo-ef9d4358.jpg'].map(f=>base+f)
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(c=>c.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const u=new URL(event.request.url)
 const page=u.origin+u.pathname
 if(event.request.mode==='navigate'&&(page===base||page===files[0])){
  event.respondWith(fetch(event.request).catch(async()=> (await caches.open(version)).match(files[0])))
 }else if(files.includes(u.href)){
  event.respondWith(caches.open(version).then(async c=>(await c.match(u.href))||fetch(event.request)))
 }
})
