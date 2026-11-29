// 오프라인 지원: 먼저 네트워크에서 최신 파일을 받고, 연결이 없거나 느리면 저장해 둔 파일을 써요.
const CACHE='kaidan-v1';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);
  const core=['./','index.html','style.css','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
  try{const html=await (await fetch('index.html',{cache:'no-store'})).text();for(const m of html.matchAll(/src="([^"]+)"/g))core.push(m[1])}catch(e){}
  await Promise.all([...new Set(core)].map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))})());self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);await self.clients.claim()})())});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r('timeout'),ms))]);
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==location.origin)return;
  // 큰 사전 파일(읽기 도우미)·획순 데이터는 한 번 받으면 저장해 두고 바로 써요
  const big=/\/vendor\/kuromoji\/|\/data\/strokes\//.test(url.pathname);
  e.respondWith((async()=>{const c=await caches.open(CACHE);
    if(big){const hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok)c.put(req,r.clone());return r}
    try{const r=await timeout(fetch(req),4000);if(r.ok)c.put(req,r.clone());return r}
    catch(err){const hit=await c.match(req,{ignoreSearch:true});if(hit)return hit;if(req.mode==='navigate'){const h=await c.match('index.html');if(h)return h}return new Response('오프라인이에요. 인터넷에 연결되면 다시 시도해 주세요.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}})())});
