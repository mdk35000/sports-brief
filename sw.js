/* Keeps a copy of the last brief so the text still opens with no signal. Network first, saved copy as backup. */
const C='sb-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const key=u.origin+u.pathname;const cache=await caches.open(C);
  try{const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),8000);const res=await fetch(r,{signal:ctl.signal});clearTimeout(t);if(res&&res.ok)cache.put(key,res.clone());return res}
  catch(err){const hit=await cache.match(key);if(hit)return hit;throw err}})())});
