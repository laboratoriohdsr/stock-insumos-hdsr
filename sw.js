const CACHE = 'hdsr-v18';
const HOME = new URL('index.html', self.registration.scope).href;

async function refresh() {
  const response = await fetch(HOME, {cache:'no-store'});
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('Página no disponible');
  const cache = await caches.open(CACHE);
  await cache.put(HOME, response.clone()).catch(()=>{});
  return response;
}
self.addEventListener('install', event => {
  event.waitUntil(refresh().then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    await self.clients.claim();
    for (const key of await caches.keys()) {
      if (/^hdsr-v\d+$/.test(key) && Number(key.slice(6)) < 18) await caches.delete(key);
    }
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.mode !== 'navigate' || event.request.method !== 'GET' ||
      ![HOME,self.registration.scope].includes(url.href)) return;
  event.respondWith(refresh().catch(async()=> (await caches.open(CACHE)).match(HOME)));
});
