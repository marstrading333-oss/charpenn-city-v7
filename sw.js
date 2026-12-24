const prefix='charpenn-city-v7-',cacheName=prefix+'5422ed0400c56d80079c'
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png']
const url=name=>new URL(name,self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(files.map(name=>new Request(url(name),{cache:'reload'})))
  const page=await cache.match(url('index.html'))
  if(!(await page.text()).includes('<!--cc7-5422ed0400c56d80079c-->')){await caches.delete(cacheName);throw Error('Publication incomplète')}
})()))
// Le worker attend la fermeture des anciens onglets avant de remplacer le jeu.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);u.search=''
  if(r.method!=='GET')return
  const path=u.href===url('./')?url('index.html'):u.href
  if(files.some(f=>url(f)===path))event.respondWith(caches.open(cacheName).then(c=>c.match(path)).then(hit=>hit||fetch(r)))
})
