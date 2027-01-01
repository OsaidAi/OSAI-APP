const test = require('node:test');
const assert = require('node:assert/strict');
const O = require('../app/core.js');
const now = '2026-12-14T10:00:00Z';
const item = (f, id = 'a') => O.makeItem(f, id, now);

test('البحث العربي: تشكيل وهمزات وأرقام', () => {
  assert.ok(O.matches(item({ title: 'الإجتماع' }), 'اجتماع'));
  assert.ok(O.matches(item({ title: 'مواعيدُ الأسبوع' }), 'مواعيد الاسبوع'));
  assert.ok(O.matches(item({ title: 'مشــروع OSAI رقم ١٢' }), 'osai 12 مشروع'));
  assert.ok(!O.matches(item({ title: 'شراء حليب' }), 'مشروع'));
});
test('لا تاريخ مفروض، والموعد يحتاج تاريخًا', () => {
  assert.equal(item({ kind: 'task', title: 'x' }).date, null);
  assert.equal(item({ kind: 'task', title: 'x', time: '10:00' }).time, null);
  assert.throws(() => item({ kind: 'event', title: 'x' }));
  assert.throws(() => item({ title: '   ' }));
  assert.ok(!O.validDate('2026-02-30'));
  assert.equal(O.addDays('2026-12-31', 1), '2027-01-01');
});
test('التراجع لا يمحو، ويرفض إن تغيّر العنصر', () => {
  const x = item({ kind: 'task', title: 'x' });
  const ch = [{ id: 'a', before: null, after: x }];
  const s = O.apply({}, ch);
  assert.equal(O.apply(s, O.invert(s, ch)).a.deleted, true);
  assert.equal(O.invert({ a: { ...x, updated: 'later' } }, ch), null);
});
test('اللوحة: متأخر واليوم والقادم دون تكرار', () => {
  const s = {
    a: item({ kind: 'task', title: 'متأخرة', date: '2026-12-10' }, 'a'),
    b: item({ kind: 'event', title: 'اليوم', date: '2026-12-14', time: '09:00' }, 'b'),
    c: item({ kind: 'task', title: 'قادمة', date: '2026-12-18' }, 'c'),
    d: item({ kind: 'task', title: 'بلا تاريخ' }, 'd'),
    e: item({ title: 'فكرة' }, 'e'),
  };
  const d = O.dashboard(s, '2026-12-14');
  assert.deepEqual([d.overdue, d.today, d.upcoming, d.open].map(l => l.map(x => x.id)), [['a'], ['b'], ['c'], ['d']]);
  assert.equal(d.inbox, 1);
});
test('المساعد: الصريح ينفذ، غير الصريح وارد، التعديل ينتظر تأكيدًا', () => {
  const items = { a: item({ kind: 'task', title: 'x' }) };
  const p = O.plan({ reply: 'ok', actions: [
    { type: 'add', kind: 'task', title: 'صريحة', explicit: true },
    { type: 'add', kind: 'task', title: 'فكرة', explicit: false },
    { type: 'add', kind: 'event', title: 'بلا يوم', explicit: true, date: 'غدًا' },
    { type: 'delete', id: 'a' },
    { type: 'delete', id: '__proto__' },
    { type: 'send_email' },
  ] }, items);
  assert.deepEqual(p.add.map(x => [x.kind, x.suggest]), [['task', undefined], ['inbox', 'task'], ['inbox', 'event']]);
  assert.deepEqual(p.confirm, [{ type: 'delete', id: 'a' }]);
  assert.equal(p.skipped, 2);
  assert.deepEqual(O.plan(null, items).add, []);
});
test('الاستيراد يضيف الناقص فقط', () => {
  const items = { a: item({ title: 'أصلي' }) };
  const got = O.parseBackup(JSON.stringify({ app: 'OSAI', items: [
    { id: 'a', kind: 'task', title: 'محاولة كتابة فوقه' },
    { id: 'b', kind: 'task', title: 'جديد', status: 'done' },
    { id: '../x', kind: 'task', title: 'معرف سيئ' },
  ] }), items);
  assert.deepEqual(got.map(x => [x.id, x.status]), [['b', 'done']]);
  assert.throws(() => O.parseBackup('{}', items));
});

test('الأهداف والمشاريع: ربط صريح وتقدم', () => {
  const g = item({ kind: 'goal', title: 'هدف' }, 'g');
  const p = item({ kind: 'project', title: 'مشروع', parent: 'g', date: '2027-01-01', time: '10:00' }, 'p');
  const t1 = item({ kind: 'task', title: 'أ', parent: 'p' }, 't1');
  const t2 = { ...item({ kind: 'task', title: 'ب', parent: 'g' }, 't2'), status: 'done' };
  const free = item({ kind: 'task', title: 'ج', parent: 'غير صالح!' }, 'f');
  const s = { g, p, t1, t2, free };
  assert.equal(p.time, null); assert.equal(free.parent, null);
  assert.deepEqual(O.progress(s, 'g'), { done: 1, total: 2, pct: 50 });
  assert.deepEqual(O.progress(s, 'p'), { done: 0, total: 1, pct: 0 });
  assert.deepEqual(O.parents(s, 'project').map(x => x.id), ['g']);
  assert.equal(O.titleOf({ ...s, g: { ...g, deleted: true } }, 'g'), null);
  assert.equal(O.dashboard(s, '2026-12-14').today.length, 0);
  assert.equal(O.makeItem({ kind: 'task', title: 'x', parent: 'self' }, 'self', now).parent, null);
  const back = O.parseBackup(JSON.stringify({ app: 'OSAI', items: [p] }), {});
  assert.equal(back[0].parent, 'g');
});

test('المال: المبالغ بأرقام عربية وإنجليزية', () => {
  const ok = [['١٢٫٥', 12.5], ['1,500', 1500], ['12,5', 12.5], ['١٬٢٠٠', 1200], ['150', 150], [20, 20]];
  ok.forEach(([i, o]) => assert.equal(O.parseAmount(i), o, String(i)));
  ['0', '-5', 'abc', '1.234', '1e3', '', null].forEach(i => assert.equal(O.parseAmount(i), null, String(i)));
});
test('المال: المبلغ والتاريخ إلزاميان، والميزانية بلا تاريخ', () => {
  assert.throws(() => item({ kind: 'expense', title: 'x', date: '2026-12-14' }), /مبلغ/);
  assert.throws(() => item({ kind: 'expense', title: 'x', amount: 5 }), /التاريخ/);
  const b = item({ kind: 'budget', title: 'طعام', amount: '200', date: '2026-12-14' });
  assert.equal(b.date, null); assert.equal(b.amount, 200);
});
test('المال: ملخص الشهر والميزانية بلا أخطاء كسور', () => {
  const e = (id, amount, date, category, kind = 'expense') => item({ kind, title: id, amount, date, category }, id);
  const s = {
    a: e('a', 0.1, '2026-12-01', 'طعام'), b: e('b', 0.2, '2026-12-02', 'الطعام'), c: e('c', 100, '2026-12-03', 'طعام'),
    d: e('d', 500, '2026-12-05', '', 'income'), z: e('z', 999, '2026-11-30', 'طعام'),
    bud: item({ kind: 'budget', title: 'طعام', amount: 100 }, 'bud'),
  };
  const m = O.summary(s, '2026-12');
  assert.equal(m.expense, 100.3); assert.equal(m.income, 500); assert.equal(m.net, 399.7);
  assert.equal(m.byCat[0].category, 'طعام');
  const st = O.budgetStatus(s, s.bud, '2026-12');
  assert.equal(st.spent, 100.1); assert.equal(st.over, true); assert.equal(st.left, -0.1);
});
test('المال: دفع الالتزام يسجل مصروفًا ويرحّل الاستحقاق', () => {
  const bill = item({ kind: 'bill', title: 'إنترنت', amount: 150, date: '2026-01-31', category: 'فواتير', repeat: 'monthly' }, 'bl');
  const ch = O.payBill({ bl: bill }, bill, 'tx1', now, '2026-02-02');
  assert.equal(ch[0].after.kind, 'expense'); assert.equal(ch[0].after.date, '2026-02-02'); assert.equal(ch[0].after.amount, 150);
  assert.equal(ch[1].after.date, '2026-02-28'); assert.equal(ch[1].after.status, 'new');
  const once = item({ kind: 'bill', title: 'قسط', amount: 10, date: '2026-01-01' }, 'o');
  assert.equal(O.payBill({}, once, 't', now, '2026-01-01')[1].after.status, 'done');
  assert.equal(O.addMonths('2026-12-15', 1), '2027-01-15');
  assert.deepEqual(O.upcomingBills({ bl: bill, o: once }, '2026-01-26', 7).map(x => x.id), ['o', 'bl']);
});
test('المال: التصدير يمنع حقن الصيغ، والمساعد لا يلمس المال، والاستيراد يتجاهل التالف', () => {
  const x = item({ kind: 'expense', title: '=HYPERLINK("x")', amount: 5, date: '2026-12-01', category: '+cmd' }, 'x');
  const csv = O.toCsv({ x });
  assert.ok(csv.includes('"\'=HYPERLINK(""x"")"') && csv.includes('"\'+cmd"'));
  assert.equal(O.plan({ actions: [{ type: 'delete', id: 'x' }] }, { x }).confirm.length, 0);
  const got = O.parseBackup(JSON.stringify({ app: 'OSAI', items: [{ id: 'bad', kind: 'expense', title: 'x', date: '2026-12-01' }, x] }), {});
  assert.deepEqual(got.map(i => i.id), ['x']);
});

test('قارئ الأوامر العربي', () => {
  const T = '2026-12-16'; // الأربعاء
  const c = (t) => O.parseCommand(t, T);
  assert.deepEqual(c('مهمة اشتري حليب'), { kind: 'task', title: 'اشتري حليب' });
  assert.equal(c('اشتر خبز'), null, 'بدون كلمة نوع صريحة لا يُنفَّذ');
  assert.deepEqual(c('ذكرني اكلم ابوي بكرة'), { kind: 'task', title: 'اكلم ابوي', date: '2026-12-17' });
  assert.deepEqual(c('موعد مراجعة الخميس الساعة 5 مساء'), { kind: 'event', title: 'مراجعة', date: '2026-12-17', time: '17:00' });
  assert.equal(c('موعد دكتور بعد بكرة 17:30').date, '2026-12-18');
  assert.equal(c('موعد اجتماع الاحد الساعة 5').time, undefined, 'الوقت الملتبس لا يُخمَّن');
  assert.match(c('موعد اجتماع الاحد الساعة 5').title, /الساعة 5/);
  assert.equal(c('موعد اجتماع الاحد الساعة 5').date, '2026-12-20');
  const e = c('مصروف 30 قهوة');
  assert.equal(e.kind, 'expense'); assert.equal(e.amount, 30); assert.equal(e.category, 'طعام'); assert.equal(e.date, T);
  assert.equal(c('صرفت ٤٥٫٥ ريال بنزين').amount, 45.5);
  assert.deepEqual(c('موعد غداء'), { kind: 'inbox', title: 'موعد غداء' }, 'موعد بلا تاريخ يذهب للوارد');
  assert.deepEqual(c('مصروف قهوة'), { kind: 'inbox', title: 'مصروف قهوة' }, 'مصروف بلا مبلغ يذهب للوارد');
  assert.equal(c('أضف مهمة تسليم التقرير 20/12').date, '2026-12-20');
  assert.equal(c('التزام 150 انترنت 25/1').date, '2027-01-25');
  assert.equal(c('احذف مهمة الغسيل'), null, 'الحذف لا يُنفَّذ بالأمر');
  assert.deepEqual(c('عندي اجتماع يوم 19 ديسمبر'), { kind: 'event', title: 'اجتماع', date: '2026-12-19' });
  assert.deepEqual(c('عندي اجتماع مع المدير 19 ديسمبر الساعة 3 عصرا'), { kind: 'event', title: 'اجتماع مع المدير', date: '2026-12-19', time: '15:00' });
  assert.equal(c('موعد دكتور 5 يناير').date, '2027-01-05');
  assert.equal(c('مهمة تسليم 3 مارس 2027').date, '2027-03-03');
  assert.equal(c('عندي حاجة اشتريها'), null);
  assert.deepEqual(c('لازم اسلم التقرير بكرة'), { kind: 'task', title: 'اسلم التقرير', date: '2026-12-17' });
  assert.deepEqual(c('ابغى اشتري حليب'), { kind: 'need', title: 'حليب' }, 'نية شراء تروح للمشتريات');
  assert.deepEqual(c('مقابلة عمل الخميس الساعة 4 عصرا'), { kind: 'event', title: 'مقابلة عمل', date: '2026-12-17', time: '16:00' });
  assert.equal(c('اشتريت قهوة ب 20 ريال').amount, 20);
  assert.equal(c('اشتريت قهوة').kind, 'inbox');
  assert.equal(c('حجز الطيران'), null, 'حدث بلا تاريخ لا يُنفَّذ تلقائيًا');
  assert.equal(c('عندي مشوار بكرة'), null);
  assert.equal(O.makeItem(c('مصروف 30 قهوة'), 'a1', '2026-12-16T00:00:00Z').amount, 30, 'ناتج الأمر يقبله makeItem');
});

test('اليوم نفسه: اسم اليوم يعني اليوم، والقادم يعني بعد أسبوع', () => {
  const T = '2026-12-17'; // الخميس
  assert.equal(O.parseCommand('موعد مراجعة الخميس', T).date, '2026-12-17');
  assert.equal(O.parseCommand('موعد مراجعة الخميس القادم', T).date, '2026-12-24');
  { const r = O.parseCommand('ذكرني بكرة أتصل بالمحامي', T); assert.equal(r.title, 'أتصل بالمحامي'); assert.equal(r.date, O.addDays(T, 1)); }
  assert.equal(O.parseCommand('موعد مراجعة الجمعة', T).date, '2026-12-18');
  assert.equal(O.parseCommand('موعد مراجعة الاربعاء', T).date, '2026-12-23');
});
