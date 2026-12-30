// 휴대폰 7개 크기에서 가로 넘침, 작은 버튼, 오류를 찾는다. 먼저 npm run build를 실행한다.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const T = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' };
const root = path.join(__dirname, '../dist');
const srv = http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'text/plain' }); r.end(fs.readFileSync(f));
});
srv.listen(0, async () => {
  const at = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), bad = [];
  await Promise.all([320, 344, 360, 375, 393, 412, 430].map(async (w) => {
    const p = await b.newPage({ viewport: { width: w, height: 800 } });
    p.on('pageerror', (e) => bad.push(`${w}: ${e.message}`));
    for (const u of ['?u=pubg,solidworks&f=build,mini&b=200', 'u/lol/', 'm/galaxybook4/', 'b/samsung/', 'q/']) {
      await p.goto(at + u, { waitUntil: 'domcontentloaded' });
      if (await p.$('#sample')) { await p.click('#sample'); await p.click('#meet'); }
      const r = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('button, .go a, .tabs a, summary, .meet label, input[type=range]')].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44).map((e) => e.textContent || e.id) }));
      if (r.over > 0) bad.push(`${w} ${u}: 가로로 ${r.over}px 넘침`);
      if (r.small.length) bad.push(`${w} ${u}: 작은 버튼 ${r.small.join(', ')}`);
    }
    await p.close();
  }));
  await b.close(); srv.close();
  console.log(bad.length ? bad.join('\n') : '휴대폰 7개 크기 모두 통과'); process.exit(bad.length ? 1 : 0);
});
