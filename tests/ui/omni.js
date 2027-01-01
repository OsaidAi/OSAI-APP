/* المدخل الواحد: كتابة وصوت، بالضغط الحقيقي */
const L = require('./lib.js'), assert = require('node:assert/strict');
const MIC = () => { class SR { constructor() { this.lang = ''; } start() { window.__sr = this; window.__starts = (window.__starts || 0) + 1; if (window.__deny) { setTimeout(() => this.onerror({ error: 'not-allowed' }), 10); return; } setTimeout(() => this.onaudiostart && this.onaudiostart(), 5); } stop() { setTimeout(() => this.onend && this.onend(), 15); } abort() {} } window.SpeechRecognition = window.webkitSpeechRecognition = SR; window.__say = (t, fin) => { const r = [{ transcript: t }]; r.isFinal = fin !== false; window.__sr.onresult({ resultIndex: 0, results: [r] }); }; };
(async () => {
  const s = await L.open({ items: {}, init: MIC }), { p, errs } = s, ev = (f, a) => p.evaluate(f, a), T = L.T, D = L.D, last = k => ev(k => { const l = OS.live(k); return l[l.length - 1]; }, k), toast = () => p.locator('#toast').innerText(), wait = n => p.waitForTimeout(n || 380), closeAll = () => ev(() => { while (OS.sheets.length) OS.sheets[OS.sheets.length - 1].close(1); }).then(() => wait(330));
  const type = async t => { await p.locator('#view .qa .fake').first().click().catch(() => ev(() => OS.omni('type'))); await p.waitForSelector('#omni'); await p.fill('#omni', t); await wait(160); const pv = await p.locator('dialog.sheet .pv').allInnerTexts(); await p.press('#omni', 'Enter'); await wait(); return pv; };
  const home = () => ev(() => { OS.go('day'); }).then(() => wait(60));
  /* كتابة عدة أشياء: المعاينة تطابق المحفوظ */
  let pv = await type('بكرة أشتري أغراض البيت، وأنظف الغرفة، وصرفت 50 قهوة'); assert.equal(pv.length, 3); assert.equal(await ev(() => OS.live().length), 3); assert.equal((await last('expense')).amount, 50); assert.equal((await last('task')).date, D(1)); await p.locator('#toast button').click(); await wait(80); assert.equal(await ev(() => OS.live().length), 0, 'تراجع واحد يلغي الثلاثة');
  /* موعد بلا يوم: يُسأل عنه */
  await home(); pv = await type('موعد دكتور'); assert.match(pv[0], /متى؟/); let sh = p.locator('dialog.sheet.on').last(); assert.match(await sh.innerText(), /أي يوم؟/); await sh.locator('.chip', { hasText: 'بكرة' }).click(); await sh.locator('#f-time').fill('17:30'); await sh.locator('.sh-f .btn.pri').click(); await wait(); let x = await last('event'); assert.equal([x.title, x.date, x.time].join('|'), 'دكتور|' + D(1) + '|17:30'); assert.equal(await ev(() => OS.live('inbox').length), 0);
  /* إغلاق السؤال لا يضيّع ما قلته */
  await home(); await type('اجتماع مع المدير'); await p.locator('dialog.sheet.on .sh-h button[aria-label="إغلاق"]').last().click(); await wait(); assert.equal((await last('inbox')).title, 'اجتماع مع المدير'); assert.match(await toast(), /بقيت في الوارد/);
  /* التزام بلا مبلغ ولا موعد */
  await home(); await type('فاتورة الكهرباء'); sh = p.locator('dialog.sheet.on').last(); await sh.locator('.sh-f .btn.pri').click(); await wait(100); assert.match(await toast(), /اكتب المبلغ/); await sh.locator('#f-amount').fill('٣٥٠'); await sh.locator('.chip', { hasText: 'أول الشهر' }).click(); await sh.locator('.sh-f .btn.pri').click(); await wait(); x = await last('bill'); assert.equal([x.title, x.amount, x.date.slice(8)].join('|'), 'فاتورة الكهرباء|350|01');
  /* ساعة ملتبسة */
  await home(); await type('موعد أسنان بكرة الساعة 5'); await p.locator('dialog.sheet.on .btn', { hasText: 'مساءً' }).click(); await wait(); x = await last('event'); assert.equal(x.title + x.time, 'أسنان17:00');
  /* الصلاة والوجبة والدين */
  await home(); await type('صليت الفجر والظهر'); assert.equal(await ev(t => OSAI3.prayed(OS.S.items, t).length, T), 2); await home(); await type('صليت الفجر'); assert.match(await toast(), /مسجّلة من قبل/); await closeAll();
  await home(); await type('أكلت كشري 700 سعرة'); x = await last('meal'); assert.equal(x.title + x.kcal, 'كشري700'); await home(); await type('سلفت أحمد 500'); x = await last('bill'); assert.equal(x.title + x.btype, 'لي عند أحمدowed'); await ev(id => OS.pay(OS.get(id)), x.id); await wait(80); sh = p.locator('dialog.sheet.on').last(); await sh.locator('#f-a').fill('200'); await sh.locator('.sh-f .btn.pri').click(); await wait(); assert.equal(await ev(id => OS.rest(OS.get(id)), x.id), 300); assert.equal(await ev(() => OS.live('income').length), 0, 'لا يُسجل دخلًا بدون طلب');
  /* الفئة تُتعلَّم من تسجيلاتك */
  await ev(() => OS.add({ kind: 'expense', title: 'أبو علي', amount: 30, category: 'بقالة الحي', date: OS.today() })); await home(); await type('صرفت 45 أبو علي'); assert.equal((await last('expense')).category, 'بقالة الحي');
  /* سياق القسم */
  await ev(() => OS.go('buy')); await wait(60); await ev(() => OS.omni('type')); await p.fill('#omni', 'سماعة رأس'); await p.press('#omni', 'Enter'); await wait(); assert.equal((await last('need')).title, 'سماعة رأس');
  /* سؤال */
  await home(); await type('كم صرفت هذا الشهر؟'); assert.match(await p.locator('dialog.sheet .msg.ai').innerText(), /صرفت هذا الشهر/); await closeAll();
  /* أمر يغيّر عنصرًا: ينتظر موافقة */
  await ev(() => OS.add({ kind: 'task', title: 'تقرير الموقع', date: OS.today() })); await home(); await type('أجّل تقرير الموقع إلى الأحد'); assert.equal(await ev(() => OS.live('task').find(x => x.title === 'تقرير الموقع').date), T, 'لا يتغير قبل الموافقة'); await p.locator('dialog.sheet .btn', { hasText: 'وافق' }).click(); await wait(); assert.notEqual(await ev(() => OS.live('task').find(x => x.title === 'تقرير الموقع').date), T); await closeAll();

  /* ---- الصوت ---- */
  await home(); const n0 = await ev(() => OS.live().length); await p.locator('#orb').click(); await wait(60); assert.equal(await ev(() => OS.voice.on), true); await ev(() => __say('صرفت 20', false)); await wait(40); await ev(() => __say('صرفت 20 شاي و15 خبز')); await wait(200); assert.equal(await p.locator('dialog.sheet .pv').count(), 2); await p.locator('dialog.sheet .orb').click(); await wait(500); assert.equal(await ev(() => OS.live().length), n0 + 2); assert.equal(await p.locator('dialog.sheet').count(), 0, 'الضغطة الثانية تحفظ وتغلق'); assert.match(await toast(), /تراجع/);
  /* توقف تلقائي من النظام: يكمل الاستماع ولا يحفظ وحده */
  await p.locator('#orb').click(); await wait(60); await ev(() => __say('مهمة أراجع')); await wait(750); const st = await ev(() => __starts); await ev(() => __sr.onend()); await wait(60); assert.equal(await ev(() => __starts), st + 1); assert.equal(await ev(() => OS.voice.on), true); await ev(() => __say('العقد بكرة')); await wait(60); await p.locator('dialog.sheet .orb').click(); await wait(500); x = await last('task'); assert.equal(x.title + x.date, 'أراجع العقد' + D(1));
  /* سؤال بالصوت */
  await p.locator('#orb').click(); await wait(60); await ev(() => __say('وش عندي بكرة')); await wait(60); await p.locator('dialog.sheet .orb').click(); await wait(500); assert.equal(await p.locator('dialog.sheet .msg.ai').count(), 1); await closeAll();
  /* صمت */
  await p.locator('#orb').click(); await wait(60); await p.locator('dialog.sheet .orb').click(); await wait(300); assert.match(await toast(), /ما سمعت|سمعت صوتًا/); await closeAll();
  /* إذن مرفوض */
  await ev(() => { window.__deny = 1; }); await p.locator('#orb').click(); await wait(200); assert.match(await toast(), /الميكروفون غير مسموح/); assert.ok(await p.locator('#omni').isVisible(), 'ينتقل للكتابة'); await ev(() => { window.__deny = 0; }); await closeAll();
  /* الكتابة بدل الصوت تحتفظ بالنص */
  await p.locator('#orb').click(); await wait(60); await ev(() => __say('أكلم أحمد')); await wait(60); await p.locator('dialog.sheet button[aria-label="اكتب بدلًا من ذلك"]').click(); await wait(100); assert.equal(await p.inputValue('#omni'), 'أكلم أحمد'); await closeAll();
  /* روابط الاختصارات */
  await p.goto('http://localhost:8210/?add=' + encodeURIComponent('بكرة أكلم البنك')); await p.waitForSelector('#omni'); assert.equal(await p.inputValue('#omni'), 'بكرة أكلم البنك'); assert.equal(await ev(() => location.search), ''); await p.goto('http://localhost:8210/?do=expense'); await p.waitForSelector('#f-amount');
  assert.deepEqual(errs, []); console.log('omni ok'); await s.b.close();
})().catch(e => { console.error('FAIL', e.message, String(e.stack).split('\n').find(l => /omni\.js/.test(l))); process.exit(1); });
