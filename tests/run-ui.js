/* يشغّل خادمًا محليًا ثم فحوصات الواجهة واحدًا واحدًا. البيانات كلها مختلقة */
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const root = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html';
  const f = path.join(root, u); if (!f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
const tests = process.argv.length > 2 ? process.argv.slice(2) : ['forms', 'omni', 'shell', 'cloud', 'services', 'extra', 'push', 'clean', 'empty', 'fixes'];
const run = name => new Promise(done => {
  const c = spawn(process.execPath, [path.join(__dirname, 'ui', name + '.js')], { stdio: 'inherit' }), t = setTimeout(() => c.kill('SIGKILL'), 240000);
  c.on('exit', code => { clearTimeout(t); console.log((code === 0 ? 'ok   ' : 'FAIL ') + name); done(code === 0); });
});
srv.listen(8210, async () => { let bad = 0; for (const n of tests) if (!await run(n)) bad++; srv.close(); process.exit(bad ? 1 : 0); });
