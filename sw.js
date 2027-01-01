/* OSAI: نسخة محفوظة تعمل بلا إنترنت. رقم النسخة في الروابط يمنع خلط ملفات نسختين. */
const V='32',C='osai-v'+V,ST='osai-static-2';
const JS=['core','duas','logic','brain','plus','ui','store','items','svc','push','omni','v-day','v-life','v-work','v-info','app'].map(n=>'app/'+n+'.js?v='+V);
const APP=['./','app/app.css?v='+V,'manifest.webmanifest','icon-192.png'].concat(JS),FIX=['fonts/alx-ar.woff2','fonts/alx-la.woff2','fonts/plex-ar-400.woff2','fonts/plex-ar-600.woff2','fonts/plex-la-400.woff2','fonts/plex-la-600.woff2','bg/silk-d.webp','bg/silk-l.webp','bg/grain.png'];
const put=(n,l)=>caches.open(n).then(c=>Promise.all(l.map(async u=>{if(n===ST&&await c.match(u))return;try{const r=await fetch(u,{cache:'no-store'});if(r.ok)await c.put(u,r)}catch(e){}})));
/* لا نستبدل العامل القديم أثناء الاستخدام: التبديل وقت فتح الصفحة قد يعلّق الفتح. الصفحة تطلبه وهي مخفية */
self.addEventListener('install',e=>e.waitUntil(Promise.all([put(C,APP),put(ST,FIX)])));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
/* رتّب يستخدم بادئة أخرى فلا يُمس */
const clean=async()=>{for(const k of await caches.keys())if(k.startsWith('osai-')&&k!==C&&k!==ST)await caches.delete(k)};
/* التنظيف لا يؤخّر التفعيل: فتح الصفحة ينتظر انتهاء هذا الحدث */
self.addEventListener('activate',e=>e.waitUntil(Promise.race([clean().catch(()=>{}),new Promise(ok=>setTimeout(ok,700))]).then(()=>self.clients.claim())));
const lib=u=>u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/');
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
if(lib(u)){e.respondWith(caches.open(ST).then(async c=>{const hit=await c.match(r);if(hit)return hit;const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}));return}
if(u.origin!==location.origin||u.pathname.includes('/rattib/'))return;
const p=u.pathname;
if(/\/(fonts|bg|lib)\//.test(p)||u.searchParams.get('v')===V){e.respondWith((async()=>{const hit=await caches.match(r);if(hit)return hit;const n=await fetch(r);if(n.ok){const c=await caches.open(/\/(fonts|bg|lib)\//.test(p)?ST:C);c.put(r,n.clone())}return n})());return}
/* الصفحة: من الشبكة لتصل التحديثات، وإذا تأخرت ثانية ونصف أو انقطعت تُعرض النسخة المحفوظة */
if(r.mode==='navigate')e.waitUntil(clean());
e.respondWith((async()=>{const c=await caches.open(C),nav=r.mode==='navigate',key=nav?'./':r,hit=await c.match(key);
const net=fetch(nav?new Request(u.pathname,{cache:'no-store'}):r,nav?undefined:{cache:'no-store'}).then(n=>{if(n.ok)c.put(key,n.clone());return n});
if(!hit)return net;return Promise.race([net.catch(()=>hit),new Promise(ok=>setTimeout(()=>ok(hit),1500))])})())});
/* إشعار وصل والتطبيق مقفل. كل إشعار لازم يُعرض، وإلا أوقف النظام الاشتراك */
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch(x){}e.waitUntil(self.registration.showNotification(m.t||'OSAI',{body:m.b||'افتح التطبيق لتشوف التذكير',tag:m.g||undefined,icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar',data:{v:/^[a-z]{2,12}$/.test(m.v||'')?m.v:'day'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const v=(e.notification.data||{}).v||'day';e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{l=l.filter(c=>!c.url.includes('/rattib/'));if(!l.length)return self.clients.openWindow('./?do=go-'+v);l[0].postMessage({go:v});return l[0].focus()}))});
