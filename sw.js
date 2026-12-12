'use strict';
const BUILD=42, CACHE='infiniti-oil-journal-0.1.0-mobile'+BUILD;
const ASSETS=['./carbon.css','./art/carbon-fx.webp','./art/parts-grid.webp','./art/exo-2-latin-900-italic.woff2','./art/exo-2-cyrillic-900-italic.woff2','./catalog/fx-workshop.js','./catalog/fx-guide.js','./catalog/russia-guide.js','./catalog/russia-parts.js','./catalog/dtc-p.js','./catalog/dtc-b.js','./catalog/dtc-c.js','./catalog/dtc-u.js','./catalog/dtc-infiniti.js','./catalog/dtc-nissan.js','./catalog/diagnostic-profiles.js','./catalog/DTC-LICENSE.txt','./catalog/reference-data.js','./catalog/service-guide.js','./art/collection/silver/garage-brand.webp','./art/collection/silver/m30-f31-coupe.webp','./art/collection/silver/m30-f31-convertible.webp','./art/collection/silver/g20-p10.webp','./art/collection/silver/g20-p11.webp','./art/collection/silver/j30-y32.webp','./art/collection/silver/i-a32.webp','./art/collection/silver/i-a33.webp','./art/collection/silver/q45-g50.webp','./art/collection/silver/q45-y33.webp','./art/collection/silver/q45-f50.webp','./art/collection/silver/qx4-r50.webp','./art/collection/silver/g-v35-sedan.webp','./art/collection/silver/g-v35-coupe.webp','./art/collection/silver/g-v36-sedan.webp','./art/collection/silver/g-v36-coupe.webp','./art/collection/silver/g-v36-convertible.webp','./art/collection/silver/m-y34.webp','./art/collection/silver/m-y50.webp','./art/collection/silver/m-y51.webp','./art/collection/silver/fx-s50-early.webp','./art/collection/silver/fx-s50-facelift.webp','./art/collection/silver/fx-s51-early.webp','./art/collection/silver/fx-s51-facelift.webp','./art/collection/silver/ex-j50.webp','./art/collection/silver/qx50-j55.webp','./art/collection/silver/qx56-ja60.webp','./art/collection/silver/qx56-z62.webp','./art/collection/silver/qx80-z62.webp','./art/collection/silver/qx80-z63.webp','./art/collection/silver/jx-l50.webp','./art/collection/silver/qx60-l50-facelift.webp','./art/collection/silver/qx60-l51.webp','./art/collection/silver/qx65.webp','./art/collection/silver/q50-v37.webp','./art/collection/silver/q60-v37.webp','./art/collection/silver/q30.webp','./art/collection/silver/qx30.webp','./art/collection/silver/qx55.webp','./catalog/models.js','./art/headlight.webp','./art/brand.webp','./art/oilmark.webp','./art/car.webp','./art/history.webp','./art/road.webp','./art/settings.webp','./','./index.html','./icon-192.png','./headlight.png','./oilmark.png','./form-footer.png','./settings-footer.png','./brand.png','./splash.png','./icon-512.svg','./manifest.webmanifest'];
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
