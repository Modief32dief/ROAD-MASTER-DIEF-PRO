const CACHE='road-calculator-pro-v79-0-0';
const ASSETS=['./','./index.html','./style.css','./enhancements.css','./enhancements.js','./v42-improvements.css','./v42-improvements.js','./v43-shapes.css','./v43-shapes.js','./road-design.js','./intelligence-center.js','./field-suite.js','./productivity.js','./project-controls-pro.js','./project-controls-pro.css','./command-center.js','./command-center.css','./governance-pro.js','./governance-pro.css','./engineering-inspector.js','./engineering-inspector.css','./field-engineering-pro.js','./field-engineering-pro.css','./lab-quality-v58.js','./lab-quality-v58.css','./road-platform-v69.js','./road-platform-v69.css','./road-platform-v70.js','./road-platform-v70.css','./road-platform-v71.js','./road-platform-v71.css','./road-platform-v72.js','./road-platform-v72.css','./road-platform-v73.js','./road-platform-v73.css','./notifications-native.bundle.js','./notifications-v59.js','./notifications-v59.css','./admin-campaigns-v63.js','./admin-campaigns-v63.css','./usability-ar.js','./usability-ar.css','./ux-speed.js','./ux-speed.css','./v77-ux.js','./v77-ux.css','./v79-refresh.css','./productivity.css','./i18n.js','./app.js','./extras.js','./modules.js','./azkar.js','./admob.bundle.js','./supabase.bundle.js','./supabase-loader.js','./supabase-rest-fallback.js','./app-config.js','./privacy-policy.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>Promise.all(ASSETS.map(a=>cache.add(a).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return; // Let Supabase/auth requests use the network directly.
  if(event.request.mode==='navigate'){
    event.respondWith(fetch(event.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put('./index.html',copy));return response}).catch(()=>caches.match('./index.html')));
    return;
  }
  const isRuntimeConfig = /\/app-config\.js$/.test(url.pathname);
  if (isRuntimeConfig) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }).then(response => response).catch(() => caches.match(event.request)));
    return;
  }
  const isCodeAsset = /\.(?:js|css)$/.test(url.pathname);
  if (isCodeAsset) {
    event.respondWith(fetch(event.request).then(response => {
      if (response.ok) { const copy=response.clone(); caches.open(CACHE).then(cache=>cache.put(event.request,copy)); }
      return response;
    }).catch(() => caches.match(event.request)));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached=>{
    const network=fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy))}return response}).catch(()=>cached);
    return cached||network;
  }));
});
