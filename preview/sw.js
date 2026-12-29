'use strict';
/* Opens the learning app without a network after one visit. Lists come from sw-assets.js
   (node tools/build-offline.cjs). Films stay online-only: they are large. */
importScripts('sw-assets.js');
const PREFIX='jorl-learning-',CACHE=PREFIX+self.__OFFLINE.release;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(self.__OFFLINE.shell.map(url=>new Request(url,{cache:'reload'})));
 const media=[...self.__OFFLINE.media];
 await Promise.all(Array.from({length:6},async()=>{while(media.length){const url=media.shift();try{const r=await fetch(url);if(r.status===200)await cache.put(url,r);}catch(e){/* fetched again when first used */}}}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
 await self.clients.claim();
})()));
/* Safari asks for audio in byte ranges and refuses a plain 200 reply. */
async function ranged(request,response){
 const m=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range')||'');if(!m||response.status!==200)return response;
 const body=await response.arrayBuffer(),size=body.byteLength;
 const start=m[1]?+m[1]:Math.max(0,size-+m[2]),end=m[1]&&m[2]?Math.min(+m[2],size-1):size-1;
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(body.slice(start,end+1),{status:206,headers:{'Content-Type':response.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
async function page(request){
 /* Ask the server every time, so a new release is not hidden by the browser's own page cache. */
 try{const fresh=await fetch(request.url,{cache:'no-cache'});return fresh.redirected?await fetch(request):fresh;}catch(e){
  const path=new URL(request.url).pathname,home=new URL('./',self.registration.scope).pathname;
  const hit=path===home||path===home+'index.html'?await caches.match('./',{cacheName:CACHE}):null;if(hit)return hit;throw e;
 }
}
async function asset(request){
 const cache=await caches.open(CACHE),hit=await cache.match(request.url);if(hit)return ranged(request,hit);
 const response=await fetch(request.url);if(response.status===200)await cache.put(request.url,response.clone());
 return ranged(request,response);
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==location.origin)return;
 if(request.mode==='navigate')return event.respondWith(page(request));
 if(/\.(mp4|vtt)$/.test(url.pathname))return;
 event.respondWith(asset(request));
});
