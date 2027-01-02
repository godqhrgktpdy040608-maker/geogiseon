// 주소마다 다른 공유 그림(1200×630)을 public/og/에 만든다. npm run build를 먼저 하고, Playwright가 있는 곳에서 node scripts/og.mjs
import { createRequire } from 'node:module';
import { mkdir, readFile, rm } from 'node:fs/promises';
import { byId } from '../src/catalog.mjs';
import { BRAND_PAGES, USES, readListing, spec, useById } from '../src/brain.mjs';
import { MY_GPU, SAMPLE, after, partSlug, plan } from '../src/fix.mjs';
import { inside } from '../src/fitview.mjs';
import { NAME } from '../src/name.mjs';
import { rig, rigModel, swapRig, teardown } from '../src/rig.mjs';
import { when } from '../src/view.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const css =
  process.env.FONT_CSS ||
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
const data = JSON.parse(await readFile('dist/data.json', 'utf8'));
const paths = [...(await readFile('dist/sitemap.xml', 'utf8')).matchAll(/<loc>https?:\/\/[^/]+\/(?:geogiseon\/)?([^<]*)<\/loc>/g)]
  .map((m) => m[1])
  .filter((p) => !/^week\/.+/.test(p));
const HAND = process.env.HAND_CSS || 'https://cdn.jsdelivr.net/npm/@fontsource/nanum-pen-script@6.0.1/400.css';
const penArt = `<svg viewBox="0 0 400 500"><rect x="6" y="50" width="388" height="400" rx="6" fill="#e6e8eb"/><rect x="6" y="50" width="388" height="12" fill="#8b9098"/><g fill="#1a1b1d" font-size="27" font-weight="700"><text x="40" y="132">갤럭시북4</text><text x="40" y="258">맥북 에어 M3</text></g><g fill="#a7aab2"><rect x="176" y="112" width="180" height="18" rx="9"/><rect x="222" y="238" width="134" height="18" rx="9"/><rect x="40" y="366" width="290" height="18" rx="9"/><rect x="40" y="398" width="200" height="18" rx="9"/></g><g fill="none" stroke="#cd420d" stroke-width="5"><ellipse cx="98" cy="122" rx="78" ry="29" transform="rotate(-3 98 122)"/><ellipse cx="118" cy="248" rx="98" ry="30" transform="rotate(-2 118 248)"/></g><g fill="#a93405" font-size="36" font-family="Nanum Pen Script"><text x="52" y="188">신형 나왔어, 2026년 4월</text><text x="52" y="314">이것도 신형 나왔어</text></g></svg>`;
const wide = inside().replace('<svg ', '<svg style="width:500px;height:417px;top:106px;right:40px" ');
const bars = `<svg viewBox="0 0 400 500">${[3, 5, 4, 6, 2, 4, 5, 3, 6, 5].map((n, i) => `<rect x="${30 + i * 35}" y="${430 - n * 58}" width="25" height="${n * 58}" rx="7" fill="${i === 9 ? '#ff7a45' : '#565a62'}"/>`).join('')}</svg>`;
const doc = rig(spec({ uses: ['doc'] }));
function card(path) {
  const [k, id] = path.split('/');
  if (!k) return [NAME, '용도에 맞는 컴퓨터를 찾아 줄게. 폰을 본체에 넣으면 들어가는 그래픽카드도 알려 줄게.', wide];
  if (k === 'fit') return ['그래픽카드, 내 본체에 들어갈까?', '폰을 본체에 넣으면 폰이 자로 바뀌어', wide];
  if (k === 'week') return ['이번 주 AI가 권한 컴퓨터', '지난주와 달라진 것만 매주 월요일에', bars];
  if (k === 'old') return ['AI가 말 안 해 준 신형', '구형을 권하면서 신형 얘기를 안 한 답, 빨간펜으로 다 고쳤어', penArt];
  if (!id)
    return [
      { u: '용도별로 보기', b: '브랜드별로 보기', q: '질문별로 보기', p: '그래픽카드별로 보기' }[k],
      {
        u: '하려는 일마다 필요한 사양과 맞는 컴퓨터',
        b: '브랜드마다 뭐가 신형인지',
        q: 'AI에게 물은 질문마다 나온 제품',
        p: '지금 쓰는 게 아직 쓸 만한지',
      }[k],
      doc,
    ];
  if (k === 'u') return [`${useById[id].name}용 컴퓨터, 뭐 사?`, useById[id].say, rig(spec({ uses: [id] }))];
  if (k === 'p') {
    const g = MY_GPU.find((x) => partSlug(x) === id);
    return [
      `${g}, 아직 쓸 만해?`,
      '되는 게임과 작업, 아직 권하는 AI 수',
      teardown(readListing(`본체 i5-10400 / ${g} / 램 16GB / SSD 512GB`), {}),
    ];
  }
  if (k === 'm') {
    const c = byId[id],
      nx = byId[c.next];
    return [`${c.name}, 사도 돼?`, c.line ?? `${when(c)}${nx ? `. 신형은 ${nx.name}` : ''}`, rigModel(c)];
  }
  if (k === 'b')
    return [
      `${BRAND_PAGES.find((x) => x[0] === id)[2]} 컴퓨터, 뭐가 신형이야?`,
      'AI가 추천한 제품의 출시 시기와 신형',
      rig(spec({ uses: ['code'] })),
    ];
  const q = data.questions.find((x) => x.slug === id),
    u = USES.find((x) => x.q.includes(id));
  return [q.text, 'AI 6곳에 이렇게 물었을 때 나온 제품', rig(spec({ uses: [u?.id ?? 'aaa'] }))];
}
const style = `body{margin:0;width:1200px;height:630px;background:#26282c;color:#f5f5f7;font:500 31px/1.45 "Pretendard Variable";position:relative;word-break:keep-all}div{position:absolute;left:70px;top:0;height:630px;width:600px;display:flex;flex-direction:column;justify-content:center}h1{font-weight:700;line-height:1.14;letter-spacing:-.045em;margin:0 0 22px;text-wrap:balance}p{margin:0;color:#c9ccd2;text-wrap:pretty}b{position:absolute;left:72px;bottom:44px;font-size:27px;color:#ff9a6e}svg{position:absolute;right:20px;top:20px;height:590px}.rig text{fill:#f2f2f4;font-family:inherit}.k{font-size:15px;fill:#b4b8bf!important}.v{font-size:18px;font-weight:600}.rig .hot{fill:#ff9a6e}.d{fill:#d3c8ae}.out{display:none}`;
await rm('public/og', { recursive: true, force: true });
await mkdir('public/og', { recursive: true });
const b = await chromium.launch(),
  left = [...paths];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
    if (css.startsWith('file:')) await p.goto(css);
    await p.setContent(
      `<meta charset="utf-8"><link rel="stylesheet" href="${css}"><link rel="stylesheet" href="${HAND}"><style>${style}</style><main></main>`,
      { waitUntil: 'load' },
    );
    for (let path; (path = left.pop()) !== undefined;) {
      const [h, t, svg] = card(path),
        size = h.length > 16 ? 62 : h.length > 9 ? 74 : 116;
      await p.evaluate(
        ([h, t, svg, size, name]) => {
          document.querySelector('main').innerHTML =
            `<div><h1 style="font-size:${size}px"></h1><p></p></div>${name === h ? '' : `<b>${name}</b>`}${svg}`;
          document.querySelector('h1').textContent = h;
          document.querySelector('p').textContent = t;
          return document.fonts.load('700 60px "Pretendard Variable"', h).then(() => document.fonts.ready);
        },
        [h, t, svg, size, NAME],
      );
      await p.waitForTimeout(60);
      await p.screenshot({
        path: `public/og/${path.replace(/\/$/, '').replaceAll('/', '-') || 'home'}.jpg`,
        type: 'jpeg',
        quality: 80,
      });
    }
  }),
);
await b.close();
console.log(`공유 그림 ${paths.length}장`);
