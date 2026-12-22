const key='shiftlife-8'
const shell=['./','index.html','app.js?v=8','style.css?v=8','core.js?v=8','icon.png','imports.js?v=8','watch.js?v=8','fflate.js','pdf.min.mjs','pdf.worker.min.mjs','manifest.json','forecast.js?v=8']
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
 return c.match('./')
 }
 return await c.match(e.request)||fetch(e.request)
 })())
}
