const prefix = 'aqbel-shell:';
const legacy = String.fromCharCode(107, 97, 114, 97, 109) + '-muslim-shell:';
const VERSION = 'v126';
const scope = self.registration.scope;
const version = prefix + scope + ':' + VERSION;
const base = new URL('./', self.location.href);
const files = [
  './', './index.html', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/radio-192.png', './icons/radio-512.png',
  './icons/apple-touch-icon.png', './icons/wordmark.jpg',
  './stage1.js', './stage2.js', './stories.js', './tajweed.js', './tajweed.json', './hifz.js', './js/story-art.js',
  './radios.json', './adhkar.json', './mutun.json',
  './books/bidaya/index.json', './books/riyad/index.json',
  './marks.json', './daily.json', './audio/intro.mp3',
  './images/qurra/minshawi.jpg', './images/qurra/abdulbasit.jpg', './images/qurra/husary.jpg', './images/qurra/alafasy.jpg', './images/qurra/muaiqly.jpg', './images/qurra/sudais.jpg', './images/qurra/shuraim.png', './images/qurra/ghamdi.jpg', './images/qurra/ajmi.png', './images/deco/aqbel-divider.svg', './images/deco/aqbel-icon-mushaf.svg'
];

/* one file failing must never block the install (that is what used to leave an old
   service worker in control forever) */
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await Promise.all(files.map(async f => {
      try {
        const res = await fetch(new Request(new URL(f, base).href, { cache: 'reload' }));
        if (res && res.ok) await cache.put(new URL(f, base).href, res.clone());
      } catch (e) { }
    }));
    await self.skipWaiting();
  })());
});

/* drop every older shell cache for this app, whatever scope it was created under */
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => {
      if (k === version) return null;
      return caches.delete(k);
    }));
    await self.clients.claim();
  })());
});


/* ---------- push: التذكير يوصل والتطبيق مقفول ---------- */
self.addEventListener('push', event => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; }
  catch (e) { d = { title: 'تذكير بالدعاء', body: event.data ? event.data.text() : '' }; }
  const title = d.title || 'تذكير بالدعاء';
  const opts = {
    body: d.body || '',
    icon: new URL('./icons/icon-192.png', base).href,
    badge: new URL('./icons/icon-192.png', base).href,
    dir: 'rtl',
    lang: 'ar',
    tag: d.tag || 'aqbel-reminder',
    renotify: true,
    /* الصوت والاهتزاز: من غير silent، وباهتزاز واضح زي رسالة عادية */
    silent: false,
    vibrate: [180, 90, 180, 90, 320],
    requireInteraction: false,
    timestamp: Date.now(),
    data: { url: d.url || './', prayer: d.prayer || '' }
  };
  event.waitUntil((async () => {
    try {
      const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      cs.forEach(c => { try { c.postMessage({ type: 'aqbel-push', title: title, body: opts.body || '' }); } catch (e) { } });
    } catch (e) { }
    await self.registration.showNotification(title, opts);
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || './', base).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.indexOf(base.origin + base.pathname) === 0) {
        try {
          const nd = event.notification.data || {};
          c.postMessage({
            type: nd.prayer ? 'aqbel-prayer' : 'aqbel-adhkar',
            prayer: nd.prayer || '',
            url: nd.url || ''
          });
        } catch (e) { }
        try { await c.focus(); return; } catch (e) { }
      }
    }
    await self.clients.openWindow(url);
  })());
});

const OFFLINE = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>أقبل</title><body style="margin:0;background:#07241A;color:#F3E7C8;font-family:system-ui,sans-serif;' +
  'display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center">' +
  '<div style="padding:24px"><div style="font-size:20px;font-weight:700;margin-bottom:10px">مفيش نت</div>' +
  '<div style="font-size:13px;opacity:.8;line-height:1.9;margin-bottom:16px">افتح النت وجرّب تاني.</div>' +
  '<button onclick="location.replace(location.pathname+\'?r=\'+Date.now())" style="border:0;border-radius:12px;' +
  'padding:10px 22px;font-size:14px;font-weight:700;color:#2A1D06;background:linear-gradient(180deg,#F5E0AC,#D3AE68)">' +
  'جرّب تاني</button></div></body></html>';

function timeout(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || url.pathname.indexOf(base.pathname) !== 0) return;

  const isDoc = request.mode === 'navigate' &&
    (url.pathname === base.pathname || url.pathname === new URL('./index.html', base).pathname);

  if (isDoc) {
    /* network first, but never wait longer than 8s; then the cached copy; then a clear offline page */
    event.respondWith((async () => {
      try {
        const net = await Promise.race([
          fetch(request).then(r => r).catch(() => null),
          timeout(8000).then(() => null)
        ]);
        if (net && net.ok) {
          const copy = net.clone();
          try { const c = await caches.open(version); await c.put(new URL('./index.html', base).href, copy); } catch (e) { }
          return net;
        }
        if (net && net.status >= 400) {
          const cached = await caches.match(new URL('./index.html', base).href) || await caches.match(new URL('./', base).href);
          if (cached) return cached;
        }
        const cached = await caches.match(new URL('./index.html', base).href) || await caches.match(new URL('./', base).href) || await caches.match(request);
        if (cached) return cached;
        return new Response(OFFLINE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
      } catch (e) {
        const cached = await caches.match(new URL('./index.html', base).href) || await caches.match(request);
        if (cached) return cached;
        return new Response(OFFLINE, { headers: { 'content-type': 'text/html; charset=utf-8' } });
      }
    })());
    return;
  }

  /* the tafsir pack is big: fetch once, keep it, never precache it */
  if (url.pathname.indexOf(new URL('./data/', base).pathname) === 0) {
    event.respondWith((async () => {
      const cache = await caches.open(version);
      const held = await cache.match(request);
      if (held) return held;
      try {
        const res = await fetch(request);
        if (res && res.ok) { try { await cache.put(request, res.clone()); } catch (e) { } }
        return res;
      } catch (e) {
        return new Response('', { status: 504 });
      }
    })());
    return;
  }

  if (url.pathname.indexOf(new URL('./audio/', base).pathname) === 0 && /\.mp3$/.test(url.pathname) && !request.headers.has('range')) {
    event.respondWith((async () => {
      const cache = await caches.open(version);
      const held = await cache.match(request);
      if (held) return held;
      try {
        const res = await fetch(request);
        if (res && res.ok) { try { await cache.put(request, res.clone()); } catch (e) { } }
        return res;
      } catch (e) { return new Response('', { status: 504 }); }
    })());
    return;
  }

  if (/\.json$/i.test(url.pathname) && url.pathname.indexOf('/icons/') === -1) {
    event.respondWith((async () => {
      const cache = await caches.open(version);
      const held = await cache.match(request);
      const net = fetch(request).then(r => { if (r && r.ok) { try { cache.put(request, r.clone()); } catch (e) { } } return r; }).catch(() => null);
      return held || await net || new Response('{}', { headers: { 'content-type': 'application/json' } });
    })());
    return;
  }

  if (files.slice(2).some(f => new URL(f, base).href === url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(version);
      const held = await cache.match(request);
      if (held) return held;
      try { return await fetch(request); } catch (e) { return new Response('', { status: 504 }); }
    })());
  }
});
