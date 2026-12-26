// Pages and code: network first, so a new release always shows. Photos and fonts: cache first.
const NAME='st-6'
const SHELL=['/','style.css','motion.css','story.css','plan.css','edition.css','stage.css','chapters.css','daily.css','daily.js','transitions.css','transitions.js','app.js','motion.js','story.js','museum.js','journal.js','plan.js','life.js','edition.js','stage.js','growing.js','year.js','before.js','manifest.webmanifest','icon-192.png','BebasNeue_400Regular.woff2','CormorantGaramond_400Regular.woff2','CormorantGaramond_400Regular_Italic.woff2','DMSans_400Regular.woff2',...Array.from({length:19},(_,i)=>i+'.webp'),'cities.webp','penthouse.webp','repair.webp','rooms.webp']
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('st-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||url.pathname.endsWith('.mp3'))return
 const fetchAndKeep=()=>fetch(e.request).then(r=>{if(r.ok&&r.status===200){const copy=r.clone();e.waitUntil(caches.open(NAME).then(c=>c.put(e.request,copy)))}return r})
 e.respondWith(/\.(webp|woff2|png|jpg)$/.test(url.pathname)
 ?caches.match(e.request).then(hit=>hit||fetchAndKeep())
 :fetchAndKeep().catch(async()=>await caches.match(e.request)||(e.request.mode==='navigate'&&await caches.match('/'))||Response.error()))
})
