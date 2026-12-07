const C='lora-sos-v5',T='lora-tiles-v1';
const A=[
  './tourist.html','./gateway.html','./icon.svg','./manifest-tourist.json','./manifest-gateway.json',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js',
  'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2'
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>fetch(u,{cache:'reload'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==T).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  // Let Transformers.js manage its own 'transformers-cache' without duplicating 110 MB of weights
  if(u.hostname.endsWith('huggingface.co')||u.hostname.endsWith('hf.co'))return;

  if(u.origin===self.location.origin){
    e.respondWith(fetch(e.request,{cache:'no-cache'}).then(n=>{if(n.ok){const c=n.clone();caches.open(C).then(x=>x.put(e.request,c));}return n;}).catch(()=>caches.match(e.request)));
  }else if(u.hostname.endsWith('.google.com')&&u.pathname.startsWith('/vt')){
    e.respondWith(caches.open(T).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{
      if(n.ok||n.type==='opaque'){const cl=n.clone();c.put(e.request,cl);c.keys().then(ks=>ks.length>600&&c.delete(ks[0]));}
      return n;
    }).catch(()=>new Response('',{status:504})))));
  }else{
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.ok){const c=n.clone();caches.open(C).then(x=>x.put(e.request,c));}return n;}).catch(()=>new Response('',{status:504}))));
  }
});
