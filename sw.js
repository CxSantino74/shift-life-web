const key='shiftlife-2'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.js','style.css','core.js','icon.png','imports.js','pdf.min.mjs','pdf.worker.min.mjs','manifest.json'])))
self.onfetch=e=>e.respondWith(caches.open(key).then(async c=>await c.match(e.request)||fetch(e.request)))
