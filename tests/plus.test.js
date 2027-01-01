const test=require('node:test'),A=require('node:assert');
const R='../app/';const O=require(R+'core.js'),X=require(R+'logic.js')(O),P=require(R+'plus.js')(O,X);
O.setExt((it,f)=>P.extend(X.extend(it,f),f));
const T='2027-01-01'; /* جمعة */ let n=0;const mk=(f,o)=>Object.assign(O.makeItem(f,'i'+(++n),'2026-12-20T10:00:00.000Z'),o||{});const S=l=>{const m={};l.forEach(x=>m[x.id]=x);return m;};
const rd=t=>P.read(t,T).map(f=>[f.kind,f.title,f.date||'',f.time||'',f.amount||''].join('|'));
test('splits the document example into five dated tasks',()=>{
  A.deepEqual(rd('بكرة أشتري أغراض البيت، وأنظف الغرفة، وأتصل بشركة الاتصالات، وأروح المكتب، وأتمرن'),['task|أشتري أغراض البيت|2027-01-02||','task|أنظف الغرفة|2027-01-02||','task|أتصل بشركة الاتصالات|2027-01-02||','task|أروح المكتب|2027-01-02||','task|أتمرن|2027-01-02||']);
  A.equal(rd('بكرة أشتري أغراض البيت وأنظف الغرفة وأتصل بشركة الاتصالات وأروح المكتب وأتمرن').length,5);
});
test('does not split names or lists',()=>{
  A.deepEqual(rd('لازم أكلم أحمد وأخوه بكرة'),['task|أكلم أحمد وأخوه|2027-01-02||']);
  A.equal(rd('مهمة أجهز أوراق السفر والجواز والتأشيرة').length,1);
  A.deepEqual(rd('أشتري خبز وحليب وبيض'),['need|خبز وحليب وبيض|||']);
});
test('two expenses in one sentence',()=>{ A.deepEqual(rd('صرفت 50 قهوة و30 بنزين'),['expense|قهوة|2027-01-01||50','expense|بنزين|2027-01-01||30']); A.deepEqual(rd('دفعت مية وخمسين جنيه للنت'),['expense|للنت|2027-01-01||150']); A.deepEqual(rd('صرفت ألف وخمسمية على السباك'),['expense|السباك|2027-01-01||1500']); });
test('spoken clock',()=>{
  A.equal(P.clock('اجتماع الساعة عشرة ونص الصبح'),'اجتماع الساعة 10:30 الصبح'); A.equal(P.clock('الساعة خمسة إلا ربع العصر'),'الساعة 4:45 العصر');
  A.deepEqual(rd('عندي اجتماع يوم 20 الساعة 10 صباحًا'),['event|اجتماع|2027-01-20|10:00|']);
  A.deepEqual(rd('موعد دكتور بكرة الساعة خمسة ونص العصر'),['event|دكتور|2027-01-02|17:30|']);
});
test('ambiguous hour is asked, not guessed',()=>{ const f=P.read('موعد دكتور بكرة الساعة 5',T)[0]; A.ok(!f.time); A.equal(f.amb.t,'05:00'); const g=P.settle(f,true); A.equal(g.time,'17:00'); A.equal(g.title,'دكتور'); A.equal(P.settle(f,false).time,'05:00'); });
test('unclear text returns nothing',()=>{ A.deepEqual(P.read('الحياة جميلة',T),[]); A.deepEqual(P.read('',T),[]); });
test('lines become separate items',()=>{ A.equal(P.read('- أكلم السباك\n- موعد أسنان الخميس\n- صرفت 20 قهوة',T).map(f=>f.kind).join(),'task,event,expense'); });
test('repeat rules',()=>{
  const w={date:'2027-01-01',repeat:'weekly'}; A.ok(P.occurs(w,'2027-01-08')); A.ok(!P.occurs(w,'2027-01-09')); A.ok(!P.occurs(Object.assign({until:'2027-01-05'},w),'2027-01-08'));
  const m={date:'2027-01-31',repeat:'monthly'}; A.ok(P.occurs(m,'2027-02-28')); A.ok(P.occurs(m,'2027-03-31')); A.ok(!P.occurs(m,'2027-03-30'));
  A.ok(P.occurs({date:'2027-01-01',repeat:'yearly'},'2028-01-01'));
  const t=mk({kind:'task',title:'سقي الزرع',date:T,repeat:'weekly',steps:[{t:'البلكونة',done:true}]}),p=P.finish(t,T); A.equal(p.date,'2027-01-08'); A.deepEqual(p.hist,[T]); A.equal(p.steps[0].done,false); A.equal(P.finish(mk({kind:'task',title:'أ'}),T).status,'done');
  const late=mk({kind:'task',title:'ق',date:'2026-12-18',repeat:'weekly'}); A.equal(P.finish(late,T).date,'2027-01-08');
  const s=S([mk({kind:'event',title:'درس',date:'2026-12-31',time:'18:00',repeat:'daily'})]); const e=P.expand(s,T,'2027-01-03'); A.equal(Object.keys(e).length,4); A.equal(P.base('abc~2027-01-02'),'abc');
});
test('new fields survive a backup round trip',()=>{
  const l=[mk({kind:'task',title:'أ',note:'تفصيل',steps:'واحد\nاثنين',important:true,repeat:'daily',date:T,rem:[60,0]}),mk({kind:'event',title:'ب',date:T,time:'10:00',end:'11:30',place:'المكتب',etype:'work',repeat:'weekly',until:'2027-02-01'}),mk({kind:'expense',title:'ج',amount:5,date:T,method:'كاش',note:'x'}),mk({kind:'meal',title:'رز',date:T,slot:'lunch',kcal:200,p:4,est:true}),mk({kind:'wo',title:'صدر',date:T,sets:[{e:'بنش',w:60,r:8}]}),mk({kind:'prog',title:'يوم الصدر',ex:'بنش 4x8\nتفتيح',days:[0,3]}),mk({kind:'sec',title:'سفر',icon:'plane',hue:200}),mk({kind:'pref',title:'إعدادات',data:{cur:'ج.م'}}),mk({kind:'need',title:'حذاء',state:'decide'}),mk({kind:'project',title:'م',assets:[{n:'لابتوب',v:100}],arch:true})];
  const back=O.parseBackup(JSON.stringify({app:'OSAI',items:l}),{}); A.equal(back.length,l.length); back.forEach((b,i)=>A.deepEqual(b,l[i]));
  A.deepEqual(l[5].ex,[{n:'بنش',s:4,r:8},{n:'تفتيح',s:3,r:10}]); A.equal(l[0].steps.length,2);
});
test('old items stay valid',()=>{ const o={id:'a1',kind:'task',title:'قديمة',date:null,time:null,parent:null,status:'deferred',deleted:false,created:'2026-10-01T00:00:00.000Z',updated:'2026-10-01T00:00:00.000Z',domain:'home',priority:'high'}; A.deepEqual(O.parseBackup(JSON.stringify({app:'OSAI',items:[o]}),{})[0],o); });
test('day, tasks, conflicts, nudges',()=>{
  const s=S([mk({kind:'event',title:'أ',date:T,time:'10:00',end:'11:00'}),mk({kind:'event',title:'ب',date:T,time:'10:30'}),mk({kind:'task',title:'ج',date:T}),mk({kind:'task',title:'د',date:'2026-12-30'}),mk({kind:'task',title:'هـ',date:'2027-01-02'}),mk({kind:'task',title:'و'}),mk({kind:'bill',title:'نت',amount:300,date:T,repeat:'monthly'}),mk({kind:'task',title:'ملغاة',date:T,off:true},{status:'done'})]);
  const d=P.day(s,T,T); A.equal(d.events.length,2); A.equal(d.tasks.length,1); A.equal(d.late.length,1); A.equal(d.bills.length,1); A.equal(d.done.length,0); A.equal(P.conflicts(s,T).length,1);
  const t=P.tasks(s,T); A.equal(t.next.length,1); A.equal(t.none.length,1); A.equal(P.nudges(s,T)[0].lv,3);
  const b=P.brief(s,{today:T,money:x=>x+' ج.م',time:x=>x}); A.ok(b.join(' ').includes('موعدان')); A.ok(b.join(' ').includes('يتعارض'));
});
test('reminders',()=>{ const s=S([mk({kind:'event',title:'أ',date:'2027-01-02',time:'10:00'}),mk({kind:'task',title:'ب',date:'2027-01-01',time:'12:00',rem:[15]}),mk({kind:'task',title:'بلا وقت',date:'2027-01-01'})]); const f=new Date(2027,0,1,9,0).getTime(),r=P.reminders(s,f,f+2*864e5,{event:[1440,60]}); A.deepEqual(r.map(q=>q.x.title+q.m),['أ1440','ب15','أ60']); });
test('hijri occasions',()=>{ const o=P.occasions('2027-01-01',200,0).map(q=>q.t); A.ok(o.includes('بداية رمضان')); A.ok(o.includes('عيد الفطر')); A.equal(P.hijri('2027-01-01',0).m,7); });
test('nutrition and workouts',()=>{
  const r=P.portion(P.FOODS[0],200); A.equal(r.kcal,260); A.ok(r.est); A.equal(P.portion(P.FOODS[0],''),null);
  const s=S([mk({kind:'meal',title:'رز',date:T,kcal:260,p:5.4,est:true}),mk({kind:'meal',title:'لبن',date:T,slot:'snack'}),mk({kind:'wo',title:'ص',date:T,sets:[{e:'بنش',w:60,r:8},{e:'بنش',w:65,r:5}]}),mk({kind:'wo',title:'ص',date:'2026-12-25',sets:[{e:'بنش',w:70,r:3}]})]);
  const q=P.nutrition(s,T); A.equal(q.sum.kcal,260); A.equal(q.gaps,1); const e=P.exercise(s,'بنش'); A.equal(e.best.w,70); A.equal(e.last.top.w,65);
});
test('prayer log',()=>{ let s={}; let c=P.salahSet(s,T,'f','x'); s=O.apply(s,[c]); c=P.salahSet(s,T,'d','y'); s=O.apply(s,[c]); A.equal(P.prayed(s,T),'fd'); c=P.salahSet(s,T,'f','z'); s=O.apply(s,[c]); A.equal(P.prayed(s,T),'d'); A.equal(Object.keys(s).length,1); });
test('comparison uses the same span',()=>{ const s=S([mk({kind:'expense',title:'أ',amount:100,date:'2027-01-01'}),mk({kind:'expense',title:'ب',amount:50,date:'2026-12-01'}),mk({kind:'expense',title:'ب',amount:900,date:'2026-12-20'})]); const c=P.compare(s,'month',T); A.equal(c.now,100); A.equal(c.was,50); A.equal(c.pct,100); });
test('filtered search',()=>{ const s=S([mk({kind:'task',title:'تقرير',who:'سالم',date:T}),mk({kind:'event',title:'تقرير الأرباح',date:'2027-02-01'}),mk({kind:'pref',title:'تقرير',data:{}})]); A.equal(P.search(s,'تقرير').length,2); A.equal(P.search(s,'تقرير',{kind:'task'}).length,1); A.equal(P.search(s,'',{who:'سالم'}).length,1); A.equal(P.search(s,'',{from:'2027-01-15'}).length,1); });

test('leading dates and spoken repeats',()=>{
  A.deepEqual(rd('بكرة عندي موعد أسنان الساعة 5 العصر وبعده أروح النادي'),['event|أسنان|2027-01-02|17:00|','task|أروح النادي|2027-01-02||']);
  const a=P.read('كل يوم أشرب مويه',T)[0]; A.equal(a.kind+a.title+a.repeat+a.date,'taskأشرب مويهdaily'+T);
  const b=P.read('كل خميس عندي محاضرة الساعة 6 المغرب',T)[0]; A.equal([b.kind,b.title,b.repeat,b.date,b.time].join('|'),'event|محاضرة|weekly|2027-01-07|18:00');
  const c=P.read('فاتورة النت 300 شهريًا',T)[0]; A.equal([c.kind,c.title,c.repeat,c.amount].join('|'),'bill|فاتورة النت|monthly|300');
  const d=P.read('اشتراك النت 300 جنيه كل شهر',T)[0]; A.equal([d.kind,d.title,d.repeat,d.amount,d.btype].join('|'),'bill|اشتراك النت|monthly|300|subscription');
});
const ENV={hm:'15:00',pray:()=>({fajr:'05:25',dhuhr:'12:05',asr:'14:50',maghrib:'17:09',isha:'18:33'})};
const sh=s=>P.read(s,T,ENV).map(f=>[f.kind,f.title,f.date,f.time,f.amount,f.domain,f.slot,f.kcal,f.metric,f.value,f.budget,f.btype,f.repeat&&f.repeat!=='none'?f.repeat:'',(f.miss||[]).join('+')].filter(x=>x!=null&&x!=='').join('|'));
test('daily sentences reach the right place, never the inbox',()=>{
  const W={
    'حاجة لازم اكلم السباك اليوم.':['task|اكلم السباك|2027-01-01'],
    'عندي مهمة في المنزل أصلح الباب':['task|أصلح الباب|home'],
    'راح أكلم السباك بكرة':['task|أكلم السباك|2027-01-02'],
    'هكلم السباك بكرة':['task|أكلم السباك|2027-01-02'],
    'بكرة هكلم السباك وهشتري خبز':['task|أكلم السباك|2027-01-02','task|أشتري خبز|2027-01-02'],
    'بروح الجيم بعد المغرب':['task|أروح الجيم بعد المغرب|2027-01-01|17:09'],
    'ذكرني بعد ساعة أطفي الفرن':['task|أطفي الفرن|2027-01-01|16:00'],
    'أكلت كشري 700 سعرة':['meal|كشري|2027-01-01|lunch|700'],
    'نمت 7 ساعات ونص':['health|النوم|2027-01-01|sleep|7.5'],
    'شربت كوب ماء':['health|الماء|2027-01-01|water|0.25'],
    'محتاج شاشة للابتوب ميزانيتها 4000':['need|شاشة للابتوب|4000'],
    'ناقصنا خبز وبيض وجبن':['need|خبز','need|بيض','need|جبن'],
    'صرفت أمس 50 قهوة':['expense|قهوة|2026-12-31|50'],
    'دفعت 200 جنيه للسباك':['expense|السباك|2027-01-01|200'],
    'اشتريت عيش بـ 20 جنيه وجبنة بـ 60':['expense|عيش|2027-01-01|20','expense|جبنة|2027-01-01|60'],
    'لازم أجدد الجواز قبل نهاية الشهر':['task|أجدد الجواز|2027-01-31'],
    'بكرة عندي دوام الساعة 8 الصبح':['event|دوام|2027-01-02|08:00'],
    'عيد ميلاد أحمد 15 مارس':['event|عيد ميلاد أحمد|2027-03-15|yearly']
  };
  Object.keys(W).forEach(k=>A.deepEqual(sh(k),W[k],k));
});
test('a missing day or amount is asked, never invented',()=>{
  A.deepEqual(sh('موعد دكتور'),['event|دكتور|date']); A.deepEqual(sh('موعد دكتور الساعة 5 العصر'),['event|دكتور|17:00|date']); A.deepEqual(sh('فاتورة الكهرباء'),['bill|فاتورة الكهرباء|amount+date']);
  A.deepEqual(sh('اشتراك النت 300 كل شهر'),['bill|اشتراك النت|300|subscription|monthly|date']); A.deepEqual(sh('دفعت الإيجار'),['expense|الإيجار|2027-01-01|amount']); A.deepEqual(sh('كل شهر أدفع الإيجار 3000'),['bill|الإيجار|3000|monthly|date']);
});
test('debts in both directions, names kept whole',()=>{
  A.deepEqual(sh('سلفت أحمد 500'),['bill|لي عند أحمد|500|owed']); A.deepEqual(sh('لي عند محمد علي 1500'),['bill|لي عند محمد علي|1500|owed']); A.deepEqual(sh('استلفت من أحمد 1000'),['bill|عليّ لأحمد|1000|debt']); A.deepEqual(sh('علي دين 700 للمحل'),['bill|عليّ للمحل|700|debt']);
  const d=O.makeItem({kind:'bill',btype:'debt',title:'أ',amount:5},'a','2027-01-01T00:00:00Z'); A.equal(d.date,null); A.throws(()=>O.makeItem({kind:'bill',title:'ب',amount:5},'b','n'),/تاريخ/); A.equal(O.upcomingBills({a:d},T,30).length,0);
});
test('prayer, goals, jobs, parts of the Quran',()=>{
  A.equal(P.read('صليت الظهر والعصر في المسجد',T)[0].ks,'da'); A.equal(P.read('صليت ركعتين وقريت قرآن',T).length,0);
  const g=P.read('هدفي أقرأ 12 كتاب هالسنة',T)[0]; A.deepEqual([g.kind,g.measure,g.target,g.unit],['goal','count',12,'كتاب']); A.equal(P.read('هدفي أوصل وزني 80 كيلو',T)[0].measure,undefined); A.equal(P.read('هدفي أمشي كل يوم',T)[0].measure,'habit');
  const j=P.read('قدمت على وظيفة مهندس موقع لدى شركة أوراسكوم في دبي',T)[0]; A.deepEqual([j.kind,j.title,j.company,j.country,j.stage],['job','مهندس موقع','أوراسكوم','AE','applied']);
  A.equal(P.read('حفظت جزء عم',T)[0].juz,30); let n=0; for(let i=1;i<=30;i++) n+=X.juz(i).n; A.equal(n,6236); A.equal(X.juz(30).n,564);
});
test('dates inside a message are suggestions with their line',()=>{
  const d=P.dates('Your interview is on January 20 at 11:00 AM.\nالمقابلة يوم 25 يناير الساعة 2 مساء\nOn Jan 2 X wrote:\n> Jan 5',T); A.deepEqual(d.map(x=>x.date+' '+x.time),['2027-01-20 11:00','2027-01-25 14:00']);
});
test('unclear sentences stay unclear',()=>{ ['الحياة جميلة','والله تعبت اليوم','كيف حالك','عندي مشكلة في السيارة'].forEach(s=>A.deepEqual(P.read(s,T,ENV),[],s)); });
