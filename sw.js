const CACHE = "ict200-revision-v2-portal-02";
const CORE = ["./", "index.html", "portal-store.js", "portal-catalog.js", "portal-lecture-notes.js", "portal-ui.js", "portal-questions.js", "exam-normalization.js", "feb-chen.js", "app.js", "content.js", "manifest.webmanifest", "erd-navigation.css", "erd-studio.css", "erd-walkthrough.css", "hub-layout.css", "hub-night.css", "normalization-workshop.css", "portal-compact.css", "portal.css", "sql-studio.css", "styles.css"];
const PRACTICE = ["app.js", "content.js", "equipment-hire-erd.png", "equipment-hire-sql.js", "erd-hub-menu.js", "erd-studio.js", "erd-walkthrough.html", "erd-walkthrough.js", "exam-archive-data.js", "exam-archive.js", "exam-evidence.js", "exam-normalization.js", "exam-sources/dec2018-campus-p7.webp", "exam-sources/dec2018-centres-p9.webp", "exam-sources/dec2018-multivalue-p6.webp", "exam-sources/dec2018-projects-p6.webp", "exam-sources/dec2019-3nf-p9.webp", "exam-sources/dec2019-faculty-p8.webp", "exam-sources/dec2019-loans-p10.webp", "exam-sources/dec2019-toys-p7.webp", "exam-sources/dec2019-toys-p8.webp", "exam-sources/feb2023-3nf-p11.webp", "exam-sources/feb2023-clubs-p10.webp", "exam-sources/feb2023-clubs-p9.webp", "exam-sources/feb2023-laboratory-p13.webp", "exam-sources/feb2023-teacher-p8.webp", "exam-sources/feb2023-warehouse-p8.webp", "exam-sources/feb2025-chairs-p7.webp", "exam-sources/feb2025-contracts-p10.webp", "exam-sources/feb2025-contracts-p9.webp", "exam-sources/feb2025-receipts-p9.webp", "exam-sources/feb2025-reservations-p11.webp", "exam-sources/feb2025-teaching-p8.webp", "exam-sources/jul2023-3nf-p12.webp", "exam-sources/jul2023-enrolment-p11.webp", "exam-sources/jul2023-materials-p8.webp", "exam-sources/jul2023-materials-p9.webp", "exam-sources/jul2023-zoo-p14.webp", "exam-sources/jul2023-zoo-p15.webp", "exam-sources/jul2024-3nf-p10.webp", "exam-sources/jul2024-3nf-p11.webp", "exam-sources/jul2024-bank-p10.webp", "exam-sources/jul2024-mall-p9.webp", "exam-sources/jul2024-mechanics-p9.webp", "exam-sources/jul2024-travel-p12.webp", "exam-sources/jul2024-travel-p13.webp", "exam-sources/jul2025-3nf-p10.webp", "exam-sources/jul2025-menus-p9.webp", "exam-sources/jul2025-order-item-p9.webp", "exam-sources/jul2025-passport-p8.webp", "exam-sources/jul2025-publications-p12.webp", "feb-chen.js", "hub-layout.js", "index.html", "normalization-model.js", "normalization-workshop.js", "portal-catalog.js", "portal-lecture-notes.js", "portal-questions.js", "portal-store.js", "portal-ui.js", "portal-walkthrough.js", "sql-papers/farm.png", "sql-papers/recycling.png", "sql-practice-engine.js", "sql-practice-sets.js", "sql-studio-content.js", "sql-studio-core.js", "sql-studio-worker.js", "sql-studio.js", "themepark-sql-data.js", "turq-water.js", "vendor/sqljs/sql-wasm.js", "vendor/sqljs/sql-wasm.wasm"];

const absolute = path => new URL(path, self.registration.scope).href;
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(absolute))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil((async()=>{
    // Preserve cached activities where the file is still in the current public practice list.
    // Refresh any file that changed before marking the new version available offline.
    const keys=(await caches.keys()).filter(key=>key.startsWith("ict200-revision-")&&key!==CACHE);
    const old=await Promise.all(keys.map(key=>caches.open(key)));
    const cache=await caches.open(CACHE);
    for(const path of PRACTICE.filter(path=>!CORE.includes(path))){
      const url=absolute(path);
      const cached=(await Promise.all(old.map(item=>item.match(url)))).find(Boolean);
      if(!cached)continue;
      try {const response=await fetch(url,{cache:"reload"});if(response.ok)await cache.put(url,response);}
      catch { /* A withdrawn or unavailable file cannot be carried forward. */ }
    }
    await Promise.all(keys.map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const url=new URL(event.request.url),scope=new URL(self.registration.scope);
  if(event.request.method!=="GET"||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const path=url.pathname.slice(scope.pathname.length);
  const allowed=CORE.includes(path||"./")||PRACTICE.includes(path);
  if(!allowed)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const stored=await cache.match(event.request,{ignoreSearch:event.request.mode==="navigate"});
    if(stored)return stored;
    const response=await fetch(event.request);
    if(response.ok)await cache.put(event.request,response.clone());
    return response;
  })());
});
self.addEventListener("message",event=>{
  if(event.data?.type!=="save-practice"||!event.ports[0])return;
  event.waitUntil((async()=>{
    try {
      const cache=await caches.open(CACHE);
      for(let i=0;i<PRACTICE.length;i+=10)await cache.addAll(PRACTICE.slice(i,i+10).map(absolute));
      event.ports[0].postMessage({ok:true});
    } catch {event.ports[0].postMessage({ok:false,error:"Practice files were unavailable."});}
  })());
});
