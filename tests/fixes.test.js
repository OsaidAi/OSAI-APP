/* أخطاء مؤكدة: المبلغ، الوقت، والتكرار الشهري. كل البيانات مختلقة للاختبار. */
const test = require('node:test'), A = require('node:assert/strict');
const R = '../app/', O = require(R + 'core.js'), X = require(R + 'logic.js')(O), P = require(R + 'plus.js')(O, X);
O.setExt((it, f) => P.extend(X.extend(it, f), f));
const T = '2027-01-01', NOW = '2027-01-01T08:00:00.000Z';
const one = t => { const l = P.read(t, T); A.equal(l.length, 1, t + ' => ' + JSON.stringify(l)); return l[0]; };
const amount = (t, n) => { const f = one(t); A.equal(f.amount, n, t + ' => ' + JSON.stringify(f)); A.ok(!f.miss, t); return f; };
const asks = t => { const f = one(t); A.deepEqual(f.miss, ['amount'], t + ' => ' + JSON.stringify(f)); A.equal(f.amount, undefined, t); };

test('السعر يُفرَّق عن العدد', () => {
  A.match(amount('اشتريت 3 كتب ب 150 جنيه', 150).title, /3 كتب/);
  amount('اشتريت 3 كتب ب150', 150);
  amount('دفعت 150 جنيه في 3 قمصان', 150);
  amount('اشتريت 2 كيلو لحمة ب 500', 500);
  amount('اشتريت قميصين بمبلغ 300', 300);
  amount('دفعت 200 جنيه للسباك', 200);
  amount('صرفت 50 قهوة', 50);
  amount('اشتريت 3 قمصان 450', 450);
});
test('الآلاف وسعر الوحدة', () => {
  amount('صرفت 3 آلاف على العفش', 3000);
  amount('دفعت 2 الف ونص للنجار', 2500);
  amount('اشتريت 3 كتب كل واحد ب 50', 150);
  amount('اشتريت 2 كيلو تفاح الكيلو ب 40', 80);
});
test('إذا ما وضح السعر يسأل ولا يخمّن', () => {
  asks('اشتريت 3 كتب');
  asks('اشتريت ايفون 15 40000');
});
test('أمران في جملة واحدة يبقيان كما كانا', () => {
  A.deepEqual(P.read('صرفت 50 قهوة و30 بنزين', T).map(f => f.amount), [50, 30]);
});

const when = (t, time, end) => { const f = one(t); A.deepEqual([f.time, f.end], [time, end], t + ' => ' + JSON.stringify(f)); return f; };
test('المدى الزمني ونصف الساعة', () => {
  A.equal(when('اجتماع بكرة من 3 إلى 5 العصر', '15:00', '17:00').title, 'اجتماع');
  when('محاضرة بكرة من 10 إلى 12 الظهر', '10:00', '12:00');
  when('اجتماع بكرة من 11 الصبح إلى 1 الظهر', '11:00', '13:00');
  when('اجتماع بكرة من 9 لحد 5 العصر', '09:00', '17:00');
  when('موعد دكتور بكرة 3 ونص العصر', '15:30', undefined);
  when('موعد دكتور بكرة 9 وربع الصبح', '09:15', undefined);
});
test('الساعة الملتبسة تُسأل مع نهايتها', () => {
  const f = one('اجتماع بكرة من الساعة 3 إلى 5');
  A.ok(f.amb && !f.time, JSON.stringify(f));
  const g = P.settle(f, true); A.deepEqual([g.time, g.end], ['15:00', '17:00']);
  const h = P.settle(f, false); A.deepEqual([h.time, h.end], ['03:00', '05:00']);
});
test('الأرقام اللي مو وقت تبقى في العنوان', () => {
  const f = one('بكرة اقرأ من 1 إلى 10 صفحات'); A.equal(f.time, undefined); A.match(f.title, /1 .*10/);
});

const pay = b => O.payBill({ [b.id]: b }, b, 'x' + Math.random().toString(36).slice(2), NOW, T)[1].after;
test('التزام يوم 31 ما ينزلق إلى 28', () => {
  let b = O.makeItem({ kind: 'bill', title: 'إيجار تجريبي', amount: 100, date: '2027-01-31', repeat: 'monthly' }, 'b1', NOW);
  const seen = []; for (let i = 0; i < 4; i++) { b = pay(b); seen.push(b.date); }
  A.deepEqual(seen, ['2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31']);
});
test('يوم الأساس يبقى بعد التعديل، ويتغير إذا غيّرت التاريخ', () => {
  const b = pay(O.makeItem({ kind: 'bill', title: 'إيجار تجريبي', amount: 100, date: '2027-01-31', repeat: 'monthly' }, 'b2', NOW));
  const same = O.makeItem(Object.assign({}, b, { title: 'إيجار المكتب' }), b.id, NOW); A.equal(pay(same).date, '2027-03-31');
  const moved = O.makeItem(Object.assign({}, b, { date: '2027-03-05' }), b.id, NOW); A.equal(moved.dom, undefined); A.equal(pay(moved).date, '2027-04-05');
});
test('سنوي يوم 29 فبراير يرجع إلى 29', () => {
  let b = O.makeItem({ kind: 'bill', title: 'رخصة تجريبية', amount: 100, date: '2028-02-29', repeat: 'yearly' }, 'b3', NOW);
  const seen = []; for (let i = 0; i < 4; i++) { b = pay(b); seen.push(b.date); }
  A.deepEqual(seen, ['2029-02-28', '2030-02-28', '2031-02-28', '2032-02-29']);
});
test('مهمة شهرية يوم 31', () => {
  let x = O.makeItem({ kind: 'task', title: 'تقرير شهري', date: '2027-01-31', repeat: 'monthly' }, 't1', NOW);
  const seen = []; for (let i = 0; i < 3; i++) { x = Object.assign({}, x, P.finish(x, x.date)); seen.push(x.date); }
  A.deepEqual(seen, ['2027-02-28', '2027-03-31', '2027-04-30']);
});

test('حالات إضافية من التجربة', () => {
  amount('صرفت 200 على 2 بيتزا', 200);
  amount('دفعت 300 جنيه لـ 3 عمال', 300);
  amount('صرفت 150ج قهوة', 150);
  A.equal(one('سلفت محمد 2 الف').amount, 2000);
  const r = one('التزام ايجار 2 الاف كل شهر'); A.equal(r.amount, 2000); A.deepEqual(r.miss, ['date']);
  A.equal(one('قسط 3 من 12 بمبلغ 500 كل شهر').amount, 500);
  A.equal(one('صرفت 100 يوم الخميس').date, '2026-12-31');
});
test('مدى الموعد بدون صباح أو مساء يُسأل', () => {
  const f = one('اجتماع الخميس من 2 الى 4'); A.ok(f.amb, JSON.stringify(f));
  const g = P.settle(f, true); A.deepEqual([g.time, g.end, g.title], ['14:00', '16:00', 'اجتماع']);
});

test('رقم الساعة ليس مبلغًا، و«لكل واحد» سعر وحدة', () => {
  amount('دفعت 300 الساعة 5', 300);
  amount('دفعت 150 جنيه لكل واحد من 3 عمال', 450);
});

test('كسر المبلغ وعدد منطوق بعد الباء', () => {
  amount('دفعت 3 ونص جنيه', 3.5);
  amount('اشتريت 3 كتب بميتين جنيه', 200);
});
