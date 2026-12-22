const SHELL='noor-shell-v3';
const DATA='noor-data-v2';
const SHELL_URLS=['./noor-library.html','./noor-manifest.webmanifest','./noor-icon-192.png','./noor-icon-512.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(SHELL).then(c=>c.addAll(SHELL_URLS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==SHELL&&k!==DATA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const isData=url.hostname==='api.alquran.cloud'||url.hostname==='cdn.jsdelivr.net'||url.hostname==='api.aladhan.com';
  if(isData){
    e.respondWith(caches.open(DATA).then(async cache=>{
      const hit=await cache.match(req);
      if(hit)return hit;
      const res=await fetch(req);
      if(res&&res.ok)cache.put(req,res.clone());
      return res;
    }));
    return;
  }
  if(url.origin===self.location.origin){
    e.respondWith(fetch(req,{cache:'no-store'}).then(res=>{
      if(res&&res.ok){const copy=res.clone();caches.open(SHELL).then(c=>c.put(req,copy));}
      return res;
    }).catch(()=>caches.match(req).then(hit=>hit||caches.match('./noor-library.html'))));
  }
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window'}).then(list=>{
    for(const c of list){if('focus'in c)return c.focus();}
    return clients.openWindow('./noor-library.html');
  }));
});
