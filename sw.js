const V="oa-v28";
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
// in cache solo risposte buone: una pagina di errore non deve sostituire il gioco
const keep=(e,r)=>{if(r.status===200||r.type==="opaque"){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)).catch(()=>{}))}return r};
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.pathname.includes("/rest/v1/"))return;
  if(u.origin===location.origin){
    // rete prima, cache se offline: così gli aggiornamenti arrivano subito
    e.respondWith(fetch(e.request).then(r=>keep(e,r)).catch(()=>caches.match(e.request,{ignoreSearch:true})));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>keep(e,r))));
  }
});
