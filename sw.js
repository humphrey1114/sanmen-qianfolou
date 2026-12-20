const key='qfl-807aa5a22717c2c5',urls=["./", "index.html", "content.js", "img/0.jpg", "img/1.jpg", "img/10.jpg", "img/2.jpg", "img/3.jpg", "img/4.jpg", "img/5.jpg", "img/6.jpg", "img/7.jpg", "img/8.jpg", "img/9.jpg", "img/hero.jpg", "img/11.png", "qr.png"]
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(urls.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('qfl-')&&k!==key).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(key).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))}
