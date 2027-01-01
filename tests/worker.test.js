/* يختبر الخادم بمكتبة تشفير مستقلة (http_ece) وتخزين وهمي */
const ece=require('http_ece'),crypto=require('crypto'),assert=require('assert');
/* العامل ملف ES؛ يُنسخ مؤقتًا بامتداد mjs حتى يُستورد */
const fs=require('fs'),path=require('path'),os=require('os');const copy=()=>{const f=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'osai-w-')),'w.mjs');fs.copyFileSync(path.join(__dirname,'../worker/news-worker.js'),f);return require('url').pathToFileURL(f).href};
const b=x=>Buffer.from(x).toString('base64url');
(async()=>{
 const W=(await import(copy())).default,st={},env={PUSH:{get:async(k,t)=>k in st?(t==='json'?JSON.parse(st[k]):st[k]):null,put:async(k,v)=>{st[k]=v}}};
 const dh=crypto.createECDH('prime256v1');dh.generateKeys();const auth=crypto.randomBytes(16),sub={endpoint:'https://web.push.apple.com/abc',keys:{p256dh:b(dh.getPublicKey()),auth:b(auth)}};
 const sent=[];let status=201;global.fetch=async(u,o)=>{sent.push([u,o]);return new Response(null,{status})};
 const call=async(body,origin='https://osaidai.github.io',e=env)=>{const r=await W.fetch(new Request('https://w.dev/?push=1',{method:body?'POST':'GET',headers:{Origin:origin},body:body&&JSON.stringify(body)}),e);return[r.status,await r.json()]};
 const open=([u,o])=>{const t=ece.decrypt(Buffer.from(o.body),{version:'aes128gcm',privateKey:dh,authSecret:b(auth)}),m=JSON.parse(t);
  const[,jwt,k]=/^vapid t=(.+), k=(.+)$/.exec(o.headers.Authorization),[h,p,s]=jwt.split('.'),raw=Buffer.from(k,'base64url'),pub=crypto.createPublicKey({key:{kty:'EC',crv:'P-256',x:b(raw.subarray(1,33)),y:b(raw.subarray(33))},format:'jwk'});
  assert(crypto.verify('sha256',Buffer.from(h+'.'+p),{key:pub,dsaEncoding:'ieee-p1363'},Buffer.from(s,'base64url')),'jwt');const c=JSON.parse(Buffer.from(p,'base64url'));assert.equal(c.aud,new URL(u).origin);assert(c.exp-Date.now()/1e3<86400);return m};
 assert.equal((await call(null,undefined,{}))[0],501);assert.equal((await call(null,'https://evil.com'))[0],403);
 const k1=(await call())[1].key;assert.equal((await call())[1].key,k1);assert.equal(Buffer.from(k1,'base64url').length,65);
 const now=Date.now(),K='k'.repeat(48),L=[[now+30000,'اتصل بالسباك','الآن · 5:00 م','a|1','tasks'],[now+864e5,'بكرة','','b','cal']];
 let r=await call({op:'sync',dev:'dev1',k:K,sub,shared:true,list:L,hi:1});assert.deepEqual([r[0],r[1].n,r[1].hi,r[1].key],[200,2,201,k1]);assert.equal(open(sent[0]).t,'OSAI');
 assert.equal((await call({op:'sync',dev:'dev2',k:'z'.repeat(48),sub,list:[]}))[0],403);
 assert.equal((await call({op:'sync',dev:'dev3',k:K,sub:{...sub,endpoint:'https://evil.com/push.apple.com'},list:[]}))[0],400);
 assert.equal((await call({op:'sync',dev:'__proto__',k:K,sub,list:[]}))[0],400);
 const cron=async t=>{let p;await W.scheduled({scheduledTime:t},env,{waitUntil:x=>p=x});return p};
 sent.length=0;assert.equal(await cron(now),0);assert.equal(await cron(now+60000),1);assert.deepEqual(open(sent[0]),{t:'اتصل بالسباك',b:'الآن · 5:00 م',g:'a|1',v:'tasks'});
 assert.equal(await cron(now+120000),0);assert.equal(await cron(now+300000),0);assert.equal(sent.length,1);
 st.sent='{}';assert.equal(await cron(now+300000),1,'missed run is retried');assert.equal(await cron(now+30*6e4),0);
 await call({op:'sync',dev:'dev1',k:K,sub,shared:true,quiet:now+864e5,list:[[now+30000,'x','','q','day']]});assert.equal(await cron(now+60000),0,'quiet');
 await call({op:'sync',dev:'dev1',k:K,sub,shared:true,list:[[now+30000,'x','','z','day']]});status=410;await cron(now+60000);assert(!JSON.parse(st.main).dev.dev1,'dead sub removed');status=201;
 assert.equal((await call({op:'test',dev:'dev1',k:K}))[0],404);assert(+st.beat>0);
 // CPU time of a busy minute
 await call({op:'sync',dev:'dev1',k:K,sub,shared:true,list:Array.from({length:200},(_, i)=>[now+(i<5?3e4:1e7+i),'تذكير '.repeat(15),'نص '.repeat(90),'t'+i,'day'])});const c0=process.cpuUsage();assert.equal(await cron(now+60000),5);const c=process.cpuUsage(c0);console.log('cpu ms for 5 pushes + 200 items',(c.user+c.system)/1000);
 const c1=process.cpuUsage();await cron(now+60*6e4);const d=process.cpuUsage(c1);console.log('idle minute ms',(d.user+d.system)/1000);
 assert.equal((await call({op:'off',dev:'dev1',k:K}))[0],200);assert.deepEqual(JSON.parse(st.main),{dev:{},all:[]});
 global.fetch=async u=>new Response('<rss/>'+u);const n=await W.fetch(new Request('https://w.dev/?c=top',{headers:{Origin:'https://osaidai.github.io'}}),env);assert.equal(n.status,200);
 console.log('worker ok')})().catch(e=>{console.error(e);process.exit(1)});
