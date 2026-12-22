const key='shiftlife-14'
const shell=['index.html?v=14','app.js?v=14','style.css?v=14','core.js?v=14','icon.png','imports.js?v=14','watch.js?v=14','fflate.js','pdf.min.mjs','pdf.worker.min.mjs','manifest.json','fitness.js?v=14','device.js?v=14','forecast.js?v=14']
self.oninstall=e=>e.waitUntil((async()=>{
 const c=await caches.open(key)
 await c.addAll(shell.map(x=>new Request(new URL(x,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(!e.request.url.startsWith(self.registration.scope)||e.request.method!=='GET')return
 e.respondWith((async()=>{
 let c=await caches.open(key)
 if(e.request.mode==='navigate'){
 try{let r=await fetch(e.request,{cache:'no-store'});if(r.ok)return r}catch{}
 return c.match('index.html?v=14')
 }
 return await c.match(e.request)||fetch(e.request)
 })())
}
self.onmessage=e=>{if(e.data==='version')e.source?.postMessage(key)}
