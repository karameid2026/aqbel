const prefix='aqbel-shell:';
const legacy=String.fromCharCode(107,97,114,97,109)+'-muslim-shell:';
const version=prefix+self.registration.scope+':v66';
const base=new URL('./',self.location.href);
const files=['./','./index.html','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png','./stage1.js','./stage2.js','./stories.js','./tajweed.js','./tajweed.json','./hifz.js','./radios.json','./adhkar.json','./mutun.json','./books/bidaya/index.json','./books/riyad/index.json','./marks.json','./daily.json','./audio/intro.mp3'];
self.addEventListener('install', event => event.waitUntil(caches.open(version).then(c => c.addAll(files)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => (k.startsWith(prefix+self.registration.scope+':')||k.startsWith(legacy+self.registration.scope+':')) && k!==version).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==base.origin || !url.pathname.startsWith(base.pathname))return;
  if(request.mode==='navigate' && (url.pathname===base.pathname || url.pathname===new URL('./index.html',base).pathname)){
    event.respondWith(fetch(request).then(async response=>{if (response.ok) { const copy=response.clone(); try{await (await caches.open(version)).put(request,copy);}catch(e){} } else if(response.status>=400){const cached=await caches.match('./'); if(cached)return cached;} return response;}).catch(async()=>await caches.match(request)||await caches.match('./')||Response.error()));
  } else if(url.pathname.startsWith(new URL('./audio/',base).pathname) && url.pathname.endsWith('.mp3') && !request.headers.has('range')) {
    event.respondWith(caches.open(version).then(async cache=>{const held=await cache.match(request);if(held)return held;const response=await fetch(request);if(response.ok){try{await cache.put(request,response.clone());}catch(e){}}return response;}));
  } else if(/\.(json)$/i.test(url.pathname) && !url.pathname.includes('/icons/')) {
    event.respondWith(caches.open(version).then(async cache=>{const held=await cache.match(request);const net=fetch(request).then(r=>{if(r.ok){try{cache.put(request,r.clone());}catch(e){}}return r;}).catch(()=>null);return held||await net||Response.error();}));
  } else if(files.slice(2).some(file=>new URL(file,base).href===url.href)) {
    event.respondWith(caches.open(version).then(async cache=>await cache.match(request)||fetch(request)));
  }
});
