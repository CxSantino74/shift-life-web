const key='shiftlife-11'
const shell=['index.html?v=11','app.js?v=11','style.css?v=11','core.js?v=11','icon.png','imports.js?v=11','watch.js?v=11','fflate.js','pdf.min.mjs','pdf.worker.min.mjs','manifest.json','device.js?v=11','forecast.js?v=11']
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
 return c.match('index.html?v=11')
 }
 return await c.match(e.request)||fetch(e.request)
 })())
}
self.onmessage=e=>{if(e.data==='version')e.source?.postMessage(key)}
