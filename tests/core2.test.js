const assert=require('assert');const O=require('../app/core.js');const X=require('../app/logic.js')(O);O.setExt(X.extend);
const mk=(f,id)=>O.makeItem(f,id||'i'+Math.random().toString(36).slice(2),'2026-12-20T10:00:00.000Z');
assert.equal(X.SURAHS.length,114);assert.equal(X.SURAHS.reduce((a,s)=>a+s.n,0),6236);
// prayer times vs the adhan library
const A=require('adhan');let worst=0;
const M={egypt:A.CalculationMethod.Egyptian(),makkah:A.CalculationMethod.UmmAlQura(),mwl:A.CalculationMethod.MuslimWorldLeague()};
for(const c of X.CITIES)for(const d of ['2026-01-15','2026-03-21','2026-06-21','2026-09-10','2026-12-28']){
 const off=X.tzOffset(c[4],d),r=X.prayers(d,c[2],c[3],off,c[5]),[y,m,dd]=d.split('-').map(Number),p=new A.PrayerTimes(new A.Coordinates(c[2],c[3]),new Date(y,m-1,dd),M[c[5]]);
 for(const k of ['fajr','sunrise','dhuhr','asr','maghrib','isha']){const w=new Date(p[k].getTime()+off*36e5),a=w.getUTCHours()*60+w.getUTCMinutes(),b=+r[k].slice(0,2)*60+ +r[k].slice(3);const e=Math.abs(a-b);if(e>worst)worst=e;assert(e<=2,c[0]+d+k+' '+r[k]+' vs '+a)}}
console.log('prayer worst diff min',worst,JSON.stringify(X.prayers('2026-12-28',30.0444,31.2357,X.tzOffset('Africa/Cairo','2026-12-28'),'egypt')));
assert.equal(X.tzOffset('Africa/Cairo','2026-07-01'),3);
// hifz + plan
let h=mk({kind:'hifz',title:'x',surah:2,from:1,to:50});assert.equal(h.level,1);assert.throws(()=>mk({kind:'hifz',title:'x',surah:112,from:1,to:9}));
assert.deepEqual(X.hifzReview(h,3,'2026-12-28'),{level:3,last:'2026-12-28',date:'2027-01-04',reviews:1});
let pl=mk({kind:'plan',title:'ورد',from:0,to:30,date:'2027-01-06',days:[1,3]});let pt=X.planToday(pl,'2026-12-28');assert.equal(pt.days,4);assert.equal(pt.amount,8);assert.equal(X.planToday(pl,'2026-12-28','low').amount,4);assert.equal(pt.due,true);
// ics roundtrip
const ics=X.ics([{id:'a',title:'اجتماع; مهم, جدا '+'طويل '.repeat(20),date:'2026-12-30',time:'17:00',alarms:[1440,60]},{id:'b',title:'يوم',date:'2026-12-31'}],'2026-12-28T10:00:00.000Z');
assert(ics.split('\r\n').every(l=>Buffer.byteLength(l)<=75),'fold');assert(ics.includes('TRIGGER:-PT1440M'));
const back=X.parseIcs(ics);assert.equal(back.events.length,2);assert.equal(back.events[0].time,'17:00');assert(back.events[0].title.startsWith('اجتماع; مهم, جدا'));assert.equal(back.events[1].time,null);
// commands
const c=(s)=>X.command(s,'2026-12-28');
assert.equal(c('تذكر اني ما احب الاجتماعات الصباحية').title,'ما احب الاجتماعات الصباحية');assert.equal(c('ذكرني بكرة'),null);
assert.equal(c('بانتظار رد شركة النور').kind,'follow');assert.equal(c('حفظت سورة الملك').surah,67);assert.equal(c('راجعت البقرة 1 الى 20').to,'20');assert.equal(c('حفظت الملف'),null);assert.equal(c('كورس بايثون').title,'بايثون');assert.equal(c('كتاب'),null);
const P=s=>O.parseCommand(X.english(s),'2026-12-28');
assert.deepEqual([P('I need to call the plumber tomorrow').kind,P('I need to call the plumber tomorrow').date,P('I need to call the plumber tomorrow').title],['task','2026-12-29','call the plumber']);
assert.equal(P('paid 50 for coffee').amount,50);assert.equal(P('buy a laptop').kind,'need');let me=P('meeting with Ali tomorrow at 5 pm');assert.deepEqual([me.kind,me.time],['event','17:00']);
// followups, report, search, context
const items={};[mk({kind:'task',title:'قديمة',date:'2026-12-20'},'t1'),mk({kind:'follow',title:'رد البنك',who:'البنك'},'f1'),mk({kind:'mem',title:'أفضل المساء'},'m1'),mk({kind:'mem',title:'معتمدة',approved:true},'m2'),mk({kind:'expense',title:'قهوة سرية',amount:'50',date:'2026-12-27'},'e1'),mk({kind:'task',title:'ادفع الايجار',domain:'money'},'t2'),mk({kind:'project',title:'مطبخ',blockers:'المقاول تأخر'},'p1'),mk({kind:'learn',title:'Python',total:10,current:3},'l1')].forEach(i=>items[i.id]=i);
const fu=X.followups(items,'2026-12-28');assert(fu[0].late&&fu.length>=4);
assert.equal(X.report(items,'2026-12-22','2026-12-28').expense,50);
assert.equal(X.search(items,'المقاول')[0].item.id,'p1');assert(X.search(items,'المقاول')[0].snip.includes('المقاول'));
const cx=X.context(items,'2026-12-28',{tasks:1,events:1,goals:1,projects:1,learn:1,memory:1,health:1});assert(!cx.includes('قهوة')&&!cx.includes('الايجار')&&!cx.includes('أفضل المساء')&&cx.includes('معتمدة'),cx);
assert.deepEqual(X.proposals('مقدمة\n- لازم أراجع\n2. **موعد** بكرة\nخاتمة'),['لازم أراجع','موعد بكرة']);
// backup roundtrip keeps the new fields
const bk=JSON.stringify({app:'OSAI',version:1,items:Object.values(items).concat([h,pl])});const re=O.parseBackup(bk,{});assert.equal(re.length,10);assert.equal(re.find(x=>x.kind==='learn').current,3);assert.equal(re.find(x=>x.kind==='mem'&&x.approved).id,'m2');
assert(Object.values(items).every(i=>Object.values(i).every(v=>v!==undefined)),'no undefined');
assert.equal(X.cleanName('IMG_2034.PDF','2026-12-28'),'ملف 2026-12-28.pdf');
console.log('ok core2');
