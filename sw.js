'use strict';
const BUILD=20, CACHE='infiniti-oil-journal-0.1.0-mobile'+BUILD;
const ASSETS=['./catalog/artwork-extra.js','./catalog/esq-artwork.js','./catalog/artwork.js','./catalog/models.js','./art/headlight.webp','./art/brand.webp','./art/oilmark.webp','./art/car.webp','./art/history.webp','./art/road.webp','./art/settings.webp','./','./index.html','./icon-192.png','./headlight.png','./oilmark.png','./form-footer.png','./settings-footer.png','./brand.png','./splash.png','./icon-512.svg','./manifest.webmanifest'];
const root=new URL('./',self.location.href);
const assetURLs=new Set(ASSETS.map(path=>new URL(path,root).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>Promise.all(ASSETS.map(async path=>{
  const request=new Request(new URL(path,root),{cache:'reload'});
  const response=await fetch(request);
  if(!response.ok)throw Error('Asset not available: '+path);
  await cache.put(new URL(path,root).href,response);
})))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('infiniti-oil-journal-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{
  if(event.data&&event.data.type==='GET_BUILD'&&event.ports[0])event.ports[0].postMessage({build:BUILD});
  if(event.data&&event.data.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==root.origin)return;
  // Version checks must always reach the network, never the offline cache.
  if(url.pathname===new URL('version.json',root).pathname)return;
  if(request.mode==='navigate'&&(url.pathname===root.pathname||url.pathname===new URL('index.html',root).pathname)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(new URL('index.html',root).href)).then(cached=>cached||fetch(request)));
    return;
  }
  if(assetURLs.has(url.href))event.respondWith(caches.open(CACHE).then(cache=>cache.match(request)).then(cached=>cached||fetch(request)));
});
