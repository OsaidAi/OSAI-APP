/* كل نوع: إضافة من النموذج بالضغط الحقيقي، تعديل، تراجع، حذف، واستعادة */
const L = require('./lib.js'), assert = require('node:assert/strict');
(async () => {
  const s = await L.open({ items: {}, wide: process.argv[2] === 'w' }), { p, errs } = s, ev = (f, a) => p.evaluate(f, a), cnt = () => ev(() => OS.live().length);
  const kinds = await ev(() => Object.keys(OS.F)); let done = [];
  const need = { bill: { amount: '350', date: L.D(3) }, event: { date: L.D(2) }, expense: { amount: '75' }, income: { amount: '٥٠٠٠' }, budget: { amount: '900' }, health: { value: '78' }, plan: { to: '100', date: L.D(30) }, routine: { steps: 'أ\nب' }, prog: { ex: 'بنش 4x8' }, food: { kcal: '120' }, meal: { kcal: '300' }, cand: { price: '99' }, goal: { }, learn: { total: '10' } };
  for (const k of kinds) {
    const par = k === 'cand' ? await ev(() => (OS.live('need')[0] || OS.add({ kind: 'need', title: 'أصل' })[0]).id) : k === 'rec' ? await ev(() => (OS.live('sec')[0] || OS.add({ kind: 'sec', title: 'قسم', icon: 'star', hue: 200 })[0]).id) : null, n0 = await cnt();
    await ev(([k, par]) => { OS.new(k, par ? { parent: par } : undefined); }, [k, par]); await p.waitForTimeout(60); const sh = p.locator('dialog.sheet.on').last(); if (await sh.locator('#f-title').count()) await sh.locator('#f-title').fill('عنصر ' + k);
    for (const [f, v] of Object.entries(need[k] || {})) { const e = sh.locator('#f-' + f); assert.ok(await e.count(), k + '.' + f + ' ظاهر في النموذج'); await e.fill(v); if (/date/.test(f)) await e.dispatchEvent('change'); }
    await sh.locator('.sh-f .btn.pri').click(); await p.waitForTimeout(350); assert.equal(await cnt(), n0 + 1, 'أُضيف ' + k + ' | ' + await p.locator('#toast').innerText()); assert.equal(await p.locator('dialog.sheet').count(), 0, 'أُغلق نموذج ' + k);
    const x = await ev(k => { const l = OS.live(k); return l[l.length - 1]; }, k); assert.ok(x, k);
    /* التعديل من شاشة التفاصيل */
    await ev(id => { const x = OS.get(id); OS.editor(x); }, x.id); await p.waitForTimeout(60); const ed = p.locator('dialog.sheet.on').last(), ti = ed.locator('textarea.tin'); if (await ti.count()) { await ti.fill('معدّل ' + k); await ed.locator('.sh-f .btn.pri').click(); await p.waitForTimeout(350); assert.equal(await ev(id => OS.get(id).title, x.id), 'معدّل ' + k, 'حُفظ تعديل ' + k); await p.locator('#toast button', { hasText: 'تراجع' }).click(); await p.waitForTimeout(40); assert.equal(await ev(id => OS.get(id).title, x.id), x.title, 'تراجع ' + k); } else await ev(() => { while (OS.sheets.length) OS.sheets[OS.sheets.length - 1].close(1); });
    await ev(id => OS.del(OS.get(id)), x.id); assert.equal(await cnt(), n0); await ev(() => OS.undo(OS.S.log[OS.S.log.length - 1].id)); assert.equal(await cnt(), n0 + 1, 'استُعيد ' + k); done.push(k);
  }
  /* مدخلات خاطئة: رسالة واضحة ولا يُحفظ شيء */
  const bad = [['expense', {}], ['event', {}], ['bill', { amount: '5' }], ['goal', {}]], n1 = await cnt(); for (const [k, v] of bad) { await ev(k => { OS.new(k); }, k); await p.waitForTimeout(60); const sh = p.locator('dialog.sheet.on').last(); for (const f in v) await sh.locator('#f-' + f).fill(v[f]); await sh.locator('.sh-f .btn.pri').click(); await p.waitForTimeout(120); const t = await p.locator('#toast').innerText(); assert.ok(t.length > 4 && await p.locator('dialog.sheet').count() === 1, k + ' يشرح الناقص: ' + t); await ev(() => { while (OS.sheets.length) OS.sheets[OS.sheets.length - 1].close(1); }); await p.waitForTimeout(320); } assert.equal(await cnt(), n1);
  /* نص فيه HTML لا يُنفَّذ */
  await ev(() => OS.add({ kind: 'task', title: '<img src=x onerror="window.__x=1"><b>خام</b>', date: OS.today() })); await ev(() => OS.go('tasks')); await p.waitForTimeout(100); assert.ok(!(await ev(() => window.__x)) && /<b>خام<\/b>/.test(await p.locator('#view').innerText()));
  assert.deepEqual(errs, []); console.log('forms ok', done.length, 'kinds'); await s.b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
