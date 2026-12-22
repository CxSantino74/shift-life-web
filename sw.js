const key='shiftlife-12'
const shell=['index.html?v=12','app.js?v=12','style.css?v=12','core.js?v=12','icon.png','imports.js?v=12','watch.js?v=12','fflate.js','pdf.min.mjs','pdf.worker.min.mjs','manifest.json','device.js?v=12','forecast.js?v=12']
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
 return c.match('index.html?v=12')
 }
 return await c.match(e.request)||fetch(e.request)
 })())
}
self.onmessage=e=>{if(e.data==='version')e.source?.postMessage(key)}
