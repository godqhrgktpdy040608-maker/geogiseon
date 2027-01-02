// 휴대폰 7개 크기에서 가로 넘침, 작은 버튼, 오류를 찾는다. 먼저 npm run build를 실행한다.
const { chromium } = require('playwright');
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const T = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};
const SIZES = [
  [320, '아이폰 SE 1세대'],
  [344, '갤럭시 Z 폴드 접었을 때'],
  [360, '갤럭시 S 시리즈'],
  [375, '아이폰 SE 3세대'],
  [393, '아이폰 15·16'],
  [412, '갤럭시 울트라'],
  [430, '아이폰 프로 맥스'],
];
const PAGES = [
  '?u=pubg,solidworks&f=build,mini&b=200',
  '?c=i5-6500&g=GTX+1060&r=8',
  'u/lol/',
  'p/gtx-1060/',
  'week/',
  'old/',
  'fit/',
  'm/galaxybook4/',
  'b/samsung/',
  'q/',
];
const root = path.join(__dirname, '../dist');
const srv = http.createServer((q, r) => {
  let f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  if (!f.startsWith(root) || !fs.existsSync(f)) {
    r.writeHead(404);
    return r.end();
  }
  r.writeHead(200, { 'content-type': T[path.extname(f)] ?? 'text/plain' });
  r.end(fs.readFileSync(f));
});
// 폰을 자로 쓰기: 실제 1mm가 몇 픽셀인지 정해 두고, 학생증 모서리와 막히는 곳을 손가락처럼 끌어 본다
const bad = [];
async function fit(p, at) {
  const H = 800,
    W = p.viewportSize().width,
    ppm = W / 67,
    drag = async (dx, dy) => {
      const x = W / 2,
        y = H / 2;
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x + dx / 2, y + dy / 2);
      await p.mouse.move(x + dx, y + dy);
      await p.mouse.up();
    };
  await p.evaluate(() => {
    localStorage.removeItem('screen');
    document.getElementById('measure').click();
  });
  const c = await p.$eval('.corner', (e) => [parseFloat(e.style.left), parseFloat(e.style.top)]),
    under = 12; // 화면 아래로 12mm 더 내려가야 폰 끝
  await drag(12 + 53.98 * ppm - c[0], H + under * ppm - 85.6 * ppm - c[1]);
  await p.click('[data-r=set]');
  const mm = () => p.$eval('.stop', (e) => +e.getAttribute('aria-valuenow')),
    a = await mm();
  if (!a) return bad.push(`${at}: 크기 맞추기가 안 됨`);
  const side = await p.$$eval('.side button', (l) => Math.min(...l.map((b) => b.offsetWidth)));
  if (side < 44) bad.push(`${at}: 재기 버튼이 ${side}px`);
  await p.click('[data-r=move]');
  await drag(0, 40 * ppm);
  const got = await mm(),
    want = a + (H - 70 + under * ppm) / ppm - 40;
  await p.click('[data-r=done]');
  if (Math.abs(got - want) > 2) bad.push(`${at}: ${want.toFixed()}mm를 ${got}mm로 잼`);
  if (!(await p.textContent('#fits')).includes('폰으로 잰')) bad.push(`${at}: 잰 결과가 안 나옴`);
  // 끼우는 연습: 움직임 센서 값을 흉내 내 눕히기와 밀기를 알아채는지 본다
  await p.evaluate(() => {
    DeviceMotionEvent.requestPermission = async () => 'granted';
    document.querySelector('[data-plug]').click();
  });
  await p.click('[data-p=next]');
  await p.click('[data-p=next]');
  const text = await p.$eval('.plugbtn button', (e) => e.offsetHeight);
  if (text < 44) bad.push(`${at}: 연습 버튼이 ${text}px`);
  await p.evaluate(async () => {
    const send = (x) =>
        dispatchEvent(
          new DeviceMotionEvent('devicemotion', {
            accelerationIncludingGravity: { x, y: 0, z: 9.8 },
            acceleration: { x, y: 0, z: 0 },
          }),
        ),
      wait = (t) => new Promise((ok) => setTimeout(ok, t));
    send(0);
    await wait(700);
    send(0);
    await wait(30);
    send(6);
    await wait(120);
    send(0);
  });
  const nth = await p.textContent('.nth');
  if (!nth.includes('중 5')) (bad.push(`${at}: 센서로 끼우기가 안 됨 (${nth})`), await p.click('[data-p=close]'));
  else {
    await p.click('[data-p=next]');
    await p.click('[data-p=next]');
  }
}
srv.listen(0, async () => {
  const at = `http://localhost:${srv.address().port}/`,
    b = await chromium.launch();
  await Promise.all(
    SIZES.map(async ([w]) => {
      const p = await b.newPage({ viewport: { width: w, height: 800 } });
      p.on('pageerror', (e) => bad.push(`${w}: ${e.message}`));
      for (const u of PAGES) {
        await p.goto(at + u, { waitUntil: 'domcontentloaded' });
        await p.click('.tone summary');
        // 할 일을 하나씩 열어, 그 화면만 보이는지와 기능이 되는지까지 본다
        const jobs = (await p.$('.tabs')) ? ['fit', 'pen', 'mine', 'used', 'news', 'need'] : [''],
          go = {
            fit: () => fit(p, `${w} ${u}`),
            pen: async () => {
              await p.fill('#ai', '1. 삼성 갤럭시북4: 가성비가 좋아요. 2. 레노버 LOQ 15 (RTX 4050) 3. 맥북 에어 M3 8GB 램');
              await p.click('#red');
              if (!(await p.$('#re'))) bad.push(`${w} ${u}: 빨간펜이 안 됨`);
            },
            mine: async () => {
              await p.click('[data-swap=gpu]', { timeout: 1500 }).catch(() => {});
              await p.click('#mypc');
            },
            used: async () => {
              await p.click('#sample');
              await p.click('#copy');
            },
            need: async () => {
              await p.click('[data-see=money]');
            },
          };
        const r = { over: 0, small: [] };
        for (const j of jobs) {
          if (j) {
            await p.click(`.tabs a[href="#${j}"]`);
            await p.waitForFunction((j) => document.documentElement.dataset.job === j, j);
            await go[j]?.();
            const seen = await p.evaluate(() =>
              ['need', 'fit', 'pen', 'mine', 'used', 'news'].filter((x) => document.getElementById(x).offsetParent),
            );
            if (seen.join() !== j) bad.push(`${w} ${u}#${j}: ${seen.join(', ')}이 보임`);
          }
          const x = await p.evaluate(() => ({
            wide: [...document.querySelectorAll('main *, header *')]
              .filter((e) => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.cards, .kinds, .pick'))
              .slice(0, 3)
              .map((e) => `${e.tagName}.${e.className}`)
              .join(', '),
            over: document.documentElement.scrollWidth - innerWidth,
            small: [
              ...document.querySelectorAll('button, select, .go a, .tabs a, .jobs a, summary, .meet label, input[type=range]'),
            ]
              .filter((e) => e.offsetParent && e.getBoundingClientRect().height < 44)
              .map((e) => e.textContent || e.id),
          }));
          if (x.over > 0) bad.push(`${w} ${u}#${j}: ${x.wide}`);
          r.over = Math.max(r.over, x.over);
          r.small.push(...x.small);
        }
        if (r.over > 0) bad.push(`${w} ${u}: 가로로 ${r.over}px 넘침`);
        if (r.small.length) bad.push(`${w} ${u}: 작은 버튼 ${r.small.join(', ')}`);
      }
      await p.close();
    }),
  );
  await b.close();
  srv.close();
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  if (!bad.length)
    fs.writeFileSync(
      path.join(__dirname, '../docs/phone-check.md'),
      `# 휴대폰 화면 점검 기록\n\n\`node scripts/phone.cjs\`가 통과하면 이 파일을 새로 씁니다. 마지막 통과: ${today}\n\n각 칸은 가로 넘침 0px, 버튼과 고르는 칸 높이 44px 이상, 스크립트 오류 0건을 모두 확인한 결과입니다.\n\n| 주소 | ${SIZES.map(([w, n]) => `${w}px<br>${n}`).join(' | ')} |\n| --- | ${SIZES.map(() => '---').join(' | ')} |\n${PAGES.map((u) => `| \`/${u}\` | ${SIZES.map(() => '통과').join(' | ')} |`).join('\n')}\n`,
    );
  console.log(bad.length ? bad.join('\n') : '휴대폰 7개 크기 모두 통과');
  process.exit(bad.length ? 1 : 0);
});
