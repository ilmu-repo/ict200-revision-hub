const CACHE = "ict200-revision-v5-14";
const CORE = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "styles.css",
  "erd-studio.css",
  "erd-navigation.css",
  "erd-practice-layouts.js",
  "erd-question-hints.js",
  "normalization-workshop.css",
  "sql-studio.css",
  "content.js",
  "portal-questions.js",
  "portal-store.js",
  "portal-catalog.js",
  "portal-lecture-notes.js",
  "normalization-case-reports.js",
  "exam-text.js",
  "exam-normalization.js",
  "portal-ui.js",
  "paper-index.js",
  "objective-data.js",
  "objective-practice.js",
  "feb-chen.js",
  "app.js",
  "hub-night.css",
  "hub-layout.css",
  "portal.css",
  "portal-compact.css",
  "paper-index.css",
  "erd-v41.css",
  "portal-v41.css",
  "portal-v5.css",
  "portal-v5.js",
  "assets/database.svg",
  "assets/Jakarta.ttf",
  "assets/Plex.ttf",
  "erd-walkthrough.css"
];
const OBJECTIVE_PAPERS = ["dec2018","dec2019","feb2023","jul2023","jul2024","feb2025","jul2025","feb2026"];
const QUESTION_SCANS = OBJECTIVE_PAPERS.flatMap(code=>Array.from({length:20},(_,i)=>
  "exam-objectives/"+code+"-"+String(i+1).padStart(2,"0")+".webp"));
const QUESTION_FIGURES = ["jul2023-15","jul2023-17","jul2024-05","jul2025-13"].map(id=>"exam-objectives/"+id+"-figure.webp");
const PRACTICE = [
  ...QUESTION_SCANS,
  ...QUESTION_FIGURES,
  "equipment-hire-erd.png",
  "equipment-hire-sql.js",
  "erd-hub-menu.js",
  "erd-practice-archive.js",
  "erd-practice-board.js",
  "erd-studio.js",
  "erd-walkthrough.html",
  "erd-walkthrough.js",
  "exam-archive-data.js",
  "exam-archive.js",
  "exam-evidence.js",
  "exam-sources/dec2018-campus-p7.webp",
  "exam-sources/dec2018-centres-p9.webp",
  "exam-sources/dec2018-multivalue-p6.webp",
  "exam-sources/dec2018-projects-p6.webp",
  "exam-sources/dec2019-3nf-p9.webp",
  "exam-sources/dec2019-faculty-p8.webp",
  "exam-sources/dec2019-loans-p10.webp",
  "exam-sources/dec2019-toys-p7.webp",
  "exam-sources/dec2019-toys-p8.webp",
  "exam-sources/feb2023-3nf-p11.webp",
  "exam-sources/feb2023-clubs-p10.webp",
  "exam-sources/feb2023-clubs-p9.webp",
  "exam-sources/feb2023-laboratory-p13.webp",
  "exam-sources/feb2023-teacher-p8.webp",
  "exam-sources/feb2023-warehouse-p8.webp",
  "exam-sources/feb2025-chairs-p7.webp",
  "exam-sources/feb2025-contracts-p10.webp",
  "exam-sources/feb2025-contracts-p9.webp",
  "exam-sources/feb2025-receipts-p9.webp",
  "exam-sources/feb2025-reservations-p11.webp",
  "exam-sources/feb2025-teaching-p8.webp",
  "exam-sources/jul2023-3nf-p12.webp",
  "exam-sources/jul2023-enrolment-p11.webp",
  "exam-sources/jul2023-materials-p8.webp",
  "exam-sources/jul2023-materials-p9.webp",
  "exam-sources/jul2023-zoo-p14.webp",
  "exam-sources/jul2023-zoo-p15.webp",
  "exam-sources/jul2024-3nf-p10.webp",
  "exam-sources/jul2024-3nf-p11.webp",
  "exam-sources/jul2024-bank-p10.webp",
  "exam-sources/jul2024-mall-p9.webp",
  "exam-sources/jul2024-mechanics-p9.webp",
  "exam-sources/jul2024-travel-p12.webp",
  "exam-sources/jul2024-travel-p13.webp",
  "exam-sources/jul2025-3nf-p10.webp",
  "exam-sources/jul2025-menus-p9.webp",
  "exam-sources/jul2025-order-item-p9.webp",
  "exam-sources/jul2025-passport-p8.webp",
  "exam-sources/jul2025-publications-p12.webp",
  "hub-layout.js",
  "normalization-model.js",
  "normalization-workshop.js",
  "portal-walkthrough.js",
  "sql-practice-engine.js",
  "sql-practice-sets.js",
  "sql-exam-sets.js",
  "sql-studio-content.js",
  "sql-studio-core.js",
  "sql-studio-worker.js",
  "sql-studio.js",
  "themepark-sql-data.js",
  "turq-water.js",
  "vendor/sqljs/sql-wasm.js",
  "vendor/sqljs/sql-wasm.wasm"
];

const absolute = path => new URL(path, self.registration.scope).href;
const previous = async () => (await caches.keys()).filter(name =>
  name.startsWith("ict200-revision-") && name !== CACHE);
async function saveFiles(cache, files) {
  for (let i=0; i<files.length; i+=8) {
    const urls = files.slice(i,i+8).map(path=>new Request(absolute(path), {cache:"reload"}));
    await cache.addAll(urls);
  }
}
self.addEventListener("install", event => event.waitUntil((async()=>{
  const cache = await caches.open(CACHE);
  const saved = new Set();
  for (const key of await previous()) {
    const old = await caches.open(key);
    for (const req of await old.keys()) saved.add(req.url);
  }
  // Upgrade saved practice before activating. A failed download leaves the old site usable.
  const keep = PRACTICE.filter(path=>saved.has(absolute(path)));
  const hasPack = PRACTICE.filter(p=>p.startsWith("exam-sources/")).every(p=>saved.has(absolute(p))) &&
    saved.has(absolute("vendor/sqljs/sql-wasm.wasm"));
  await saveFiles(cache, CORE.concat(hasPack ? PRACTICE : keep));
  await self.skipWaiting();
})()));
self.addEventListener("activate", event => event.waitUntil((async()=>{
  await Promise.all((await previous()).map(name=>caches.delete(name)));
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  const url=new URL(event.request.url),scope=new URL(self.registration.scope);
  if(event.request.method!=="GET"||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const path=url.pathname.slice(scope.pathname.length)||"./";
  if(!CORE.includes(path)&&!PRACTICE.includes(path))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const stored=await cache.match(absolute(path));
    if(stored)return stored;
    const response=await fetch(event.request);
    if(response.ok && response.status===200){
      try {await cache.put(absolute(path),response.clone());} catch { /* Return the online response even when storage is full. */ }
    }
    return response;
  })());
});
self.addEventListener("message",event=>{
  if(event.data?.type!=="save-practice"||!event.ports[0])return;
  event.waitUntil((async()=>{
    try {
      await saveFiles(await caches.open(CACHE), PRACTICE);
      event.ports[0].postMessage({ok:true});
    } catch {event.ports[0].postMessage({ok:false,error:"Practice files were unavailable."});}
  })());
});
