const L = require('./lib.js'); const O = L.O;
(async () => {
  const mk = (f, id) => Object.assign(O.makeItem(f, id, new Date().toISOString()), { status: 'new' });
  for (const [n, items] of [['e', {}], ['s', { a: mk({ kind: 'task', title: 'أكلم السباك', domain: 'home' }, 'a'), b: mk({ kind: 'inbox', title: 'فكرة قناة يوتيوب' }, 'b'), c: mk({ kind: 'event', title: 'محاضرة', date: L.D(1), time: '18:00' }, 'c') }]]) {
    const s = await L.open({ items }), { p } = s; let i = 0;
    for (const v of ['day', 'tasks', 'cal', 'all', 'health', 'money', 'goals', 'projects', 'buy', 'inbox']) { await p.evaluate(v => { if (v !== 'day') OS.go(v); }, v); await p.waitForTimeout(400);  }
    console.log(s.errs.join('\n') || 'no errors'); await s.b.close();
  }
})();
