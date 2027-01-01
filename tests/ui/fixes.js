/* المبلغ والوقت من المدخل السريع، بالضغط الحقيقي. البيانات مختلقة */
const L = require('./lib.js'), assert = require('node:assert/strict');
(async () => {
  const s = await L.open({ items: {} }), { p, errs } = s, ev = (f, a) => p.evaluate(f, a), wait = n => p.waitForTimeout(n || 380), last = k => ev(k => { const l = OS.live(k); return l[l.length - 1]; }, k);
  const type = async t => { await ev(() => OS.omni('type')); await p.waitForSelector('#omni'); await p.fill('#omni', t); await wait(160); const pv = await p.locator('dialog.sheet .pv').allInnerTexts(); await p.press('#omni', 'Enter'); await wait(); return pv; };
  await ev(() => OS.go('day')); await wait(80);
  await type('اشتريت 3 كتب ب 150 جنيه'); let x = await last('expense'); assert.equal(x.amount, 150); assert.equal(x.title, '3 كتب');
  /* بلا سعر: يسأل «كم المبلغ؟» ويحفظ ما تكتبه أنت */
  let pv = await type('اشتريت 3 قمصان'); assert.match(pv[0], /كم المبلغ؟/); let sh = p.locator('dialog.sheet.on').last(); assert.match(await sh.innerText(), /كم المبلغ؟/); await sh.locator('#f-amount').fill('450'); await sh.locator('.sh-f .btn.pri').click(); await wait(); x = await last('expense'); assert.equal(x.amount, 450);
  pv = await type('اجتماع بكرة من 3 إلى 5 العصر'); assert.match(pv[0], /–/); x = await last('event'); assert.deepEqual([x.title, x.time, x.end], ['اجتماع', '15:00', '17:00']);
  /* بلا صباح أو مساء: يسأل ثم يضبط البداية والنهاية */
  await type('اجتماع بكرة من 2 الى 4'); await p.locator('dialog.sheet.on .btn', { hasText: 'مساءً' }).click(); await wait(); x = await last('event'); assert.deepEqual([x.time, x.end], ['14:00', '16:00']);
  /* دفع التزام آخر الشهر من الواجهة: الموعد القادم لا ينزلق */
  await ev(() => OS.add({ kind: 'bill', title: 'إيجار تجريبي', amount: 100, date: '2027-01-31', repeat: 'monthly' }));
  for (const want of ['2027-02-28', '2027-03-31']) { await ev(() => OS.pay(OS.live('bill')[0])); await wait(150); await p.locator('dialog.sheet.on .btn.pri, dialog.sheet.on .sh-f .btn').last().click(); await wait(); assert.equal((await last('bill')).date, want); }
  assert.deepEqual(errs, []); console.log('fixes ui ok'); await s.b.close();
})();
