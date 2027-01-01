const C='osai-v10';
/* ملفات التشغيل تُحفظ عند التثبيت ليعمل التطبيق بلا إنترنت من أول مرة بعد كل تحديث */
const APP=['./','css/base.css?v=21','css/os.css?v=21'].concat(['core','logic','brain','sections','shell','app'].map(n=>'js/'+n+'.js?v=21'));
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(APP.map(u=>fetch(u,{cache:'no-store'}).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))));});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('osai-')&&k!==C)await caches.delete(k);await self.clients.claim();})()));
/* المكتبات والخطوط: من النسخة المحفوظة فورًا، وتُحدَّث في الخلفية */
const LIB=u=>(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))||u.hostname==='fonts.gstatic.com'||u.hostname==='fonts.googleapis.com';
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
const u=new URL(r.url);
if(LIB(u)){e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r);const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;}).catch(()=>hit);return hit||net;}));return;}
if(u.origin!==location.origin)return;
/* ملفات التطبيق: من الشبكة لتصل التحديثات، وإذا تأخرت الشبكة أكثر من ثانيتين تُعرض النسخة المحفوظة */
e.respondWith((async()=>{const c=await caches.open(C);const hit=await c.match(r);
const net=fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const cl=res.clone();c.put(r,cl);}return res;});
if(!hit)return net.catch(()=>caches.match(r));
const slow=new Promise(ok=>setTimeout(()=>ok(hit),2000));
return Promise.race([net.catch(()=>hit),slow]);})());});
