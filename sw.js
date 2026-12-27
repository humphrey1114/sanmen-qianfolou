const key='qfl-2c412eb87708fd46',urls=["./", "index.html", "guide.css", "content.js", "guide.js", "qr.png", "records/2004-81-1.jpg", "records/2004-81-2.jpg", "thumb/0.webp", "thumb/1.webp", "thumb/10.webp", "thumb/11.webp", "thumb/2.webp", "thumb/3.webp", "thumb/4.webp", "thumb/5.webp", "thumb/6.webp", "thumb/7.webp", "thumb/8.webp", "thumb/9.webp", "thumb/hero.webp", "img/0.jpg", "img/1.jpg", "img/10.jpg", "img/2.jpg", "img/3.jpg", "img/4.jpg", "img/5.jpg", "img/6.jpg", "img/7.jpg", "img/8.jpg", "img/9.jpg", "img/hero.jpg", "img/11.png", "voice/building.mp3", "voice/culture.mp3", "voice/history.mp3", "voice/p0.mp3", "voice/p1.mp3", "voice/p10.mp3", "voice/p11.mp3", "voice/p2.mp3", "voice/p3.mp3", "voice/p4.mp3", "voice/p5.mp3", "voice/p6.mp3", "voice/p7.mp3", "voice/p8.mp3", "voice/p9.mp3"]
// Keep each edition atomic. Do not send all full-size photos and narration
// at once over a cellular connection.
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 const pending=urls.slice()
 const fill=async()=>{
  while(pending.length){
   const url=pending.shift()
   const request=new Request(url,{cache:'no-cache',priority:'low'})
   const response=await fetch(request)
   if(!response.ok||response.status===206)throw Error('Missing '+url)
   await cache.put(url,response)
  }
 }
 await Promise.all([fill(),fill()])
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('qfl-')&&k!==key)await caches.delete(k)
 await clients.claim()
})())
async function fromCache(request){
 const url=new URL(request.url)
 if(url.searchParams.has('retry'))return fetch(request)
 const hit=await (await caches.open(key)).match(request,{ignoreSearch:true})
 if(!hit)return fetch(request)
 const range=request.headers.get('Range')
 if(!range||!url.pathname.endsWith('.mp3'))return hit
 const bytes=await hit.arrayBuffer()
 const m=/^bytes=(\d+)-(\d*)$/.exec(range)
 if(!m)return hit
 const start=Number(m[1]),end=Math.min(bytes.byteLength-1,Number(m[2]||Infinity))
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength}})
 return new Response(bytes.slice(start,end+1),{status:206,headers:{
  'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
  'Content-Range':'bytes '+start+'-'+end+'/'+bytes.byteLength
 }})
}
self.onfetch=e=>{
 if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fromCache(e.request))
}
