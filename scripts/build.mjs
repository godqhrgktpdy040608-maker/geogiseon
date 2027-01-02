import { existsSync } from 'node:fs';
import { jobFirst, jobNav, jobTabs } from '../src/jobs.mjs';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { CATALOG, NOT_LAPTOP, find, findPart } from '../src/catalog.mjs';
import { BRAND_PAGES, brandOf, FORMS, FORM_Q, USES, gpu, judge, readListing, readNeed, votes } from '../src/brain.mjs';
import { answer, brandPage, esc, STEPS, finding, ladder, modelPage, questionPage, startAt, torn, verdict } from '../src/view.mjs';
import { MY_GPU, SAMPLE, partSlug } from '../src/fix.mjs';
import { fixView, mineForm, partPage } from '../src/fixview.mjs';
import { news, oldPage, weekPage } from '../src/weekview.mjs';
import { penBox } from '../src/penview.mjs';
import { fresh } from '../src/states.mjs';
import { koWeek, shrink } from '../src/weekly.mjs';
import { ROOM } from '../src/fit.mjs';
import { fitBox, fitPage, heroFit, rulerBox } from '../src/fitview.mjs';
import { NAME } from '../src/name.mjs';

const SITE = (process.env.SITE_URL || 'http://localhost:4173').replace(/\/$/, '');
const raw = JSON.parse(await readFile('data/genrank.json', 'utf8'));
const PART = new Set(FORM_Q.part),
  KEEP = new Set([...USES.flatMap((u) => u.q), ...Object.values(FORM_Q).flat()]);

// 횟수만 남긴 작은 표로 줄인다
const slugs = {}; // 그래픽카드 이름 -> GenRank 제품 페이지
const questions = raw.questions
  .filter((q) => KEEP.has(q.slug))
  .map((q) => {
    const t = {};
    const items = q.items
      .filter((i) => !NOT_LAPTOP.test(i.name))
      .map((i) => {
        const by = Object.fromEntries(
          Object.entries(i.by).map(([m, [n, tr]]) => {
            t[m] = Math.max(t[m] ?? 0, tr);
            return [m, n];
          }),
        );
        if (PART.has(q.slug)) {
          const g = gpu(i.name)?.name,
            n = Object.values(by).reduce((a, b) => a + b, 0);
          if (g && n > (slugs[g]?.n ?? 0)) slugs[g] = { n, slug: i.slug };
        }
        return { slug: i.slug, c: (PART.has(q.slug) ? findPart(i.name) : find(i.name))?.id ?? null, by };
      });
    return { slug: q.slug, text: q.text, trials: Object.values(t).reduce((a, b) => a + b, 0), items: items.filter((i) => i.c) };
  });
const hist = shrink(JSON.parse(await readFile('data/history.json', 'utf8')), raw.models);
const status = await readFile('data/status.json', 'utf8')
  .then(JSON.parse)
  .catch(() => ({ ok: true }));
const failed = status.ok
  ? null
  : new Date(status.at).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric' });
const data = { week: raw.week, ais: raw.models.length, failed, questions, hist };
if (questions.length < 7) throw new Error('GenRank 질문이 줄었습니다. src/brain.mjs의 질문 이름을 확인하세요.');

const PHONE = (await readFile('src/phone.css', 'utf8')).replace(/\/\*.*?\*\//gs, '').replace(/\s+/g, ' ').trim(); // 휴대폰 배치는 첫 HTML에 바로 넣어 늦게 바뀌지 않게 한다
const FONT =
  '<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">';
// 주소마다 공유 그림이 따로 있다. public/og/에 없으면 기본 그림을 쓴다.
export const ogFor = (path) => {
  const f = `og/${
    path
      .replace(/\/$/, '')
      .replace(/^week\/.+/, 'week')
      .replaceAll('/', '-') || 'home'
  }.jpg`;
  return existsSync(`public/${f}`) ? f : 'og.png';
};
const head = (title, desc, path, up) =>
  `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="${SITE}/${path}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}/${path}"><meta property="og:image" content="${SITE}/${ogFor(path)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(title)}"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${up}icon.svg">${FONT}<script src="${up}tone.js"></script><link rel="stylesheet" href="${up}style.css"><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/nanum-pen-script@6.0.1/400.css"><style media="(max-width:700px)">${PHONE}</style><link rel="alternate" type="application/rss+xml" title="매주 월요일 소식" href="${up}feed.xml"></head><body>`;
const TONES = [
  ['alu', '알루미늄', '#d6d9dd'],
  ['silver', '은회색', '#e6e8eb'],
  ['paper', '종이색', '#ebe7de'],
  ['white', '흰색', '#f5f5f7'],
];
const tone = `<details class="tone"><summary><i></i><span>바탕색</span></summary><div role="group" aria-label="바탕색">${TONES.map(([id, name, c]) => `<button type="button" data-paint="${id}" aria-pressed="${id === 'alu'}"><i style="background:${c}"></i>${name}</button>`).join('')}</div></details>`;
const bar = (up) =>
  `<nav class="nav"><div class="in"><a class="logo" href="${up || './'}">${NAME}</a><a href="${up}week/">이번 주</a><a href="${up}u/">용도별</a><a href="${up}p/">그래픽별</a>${tone}</div></nav>`;
const links = (dir, rows) => `<p>${rows.map(([id, name]) => `<a href="${dir}${id}/">${esc(name)}</a>`).join('')}</p>`;
const LIST = {
  p: [
    '그래픽카드별로 보기',
    '지금 쓰는 그래픽카드가 아직 쓸 만한지, 뭐가 되고 뭐가 안 되는지 정리했어.',
    MY_GPU.map((g) => [
      partSlug(g),
      g,
      `${gpu(g).year}년에 나온 시리즈. 이번 주에 권한 AI ${hist.ais[0]}곳 중 ${hist.part[g]?.[0] ?? 0}곳.`,
    ]),
  ],
  u: ['용도별로 보기', '하려는 일마다 필요한 사양과 맞는 컴퓨터를 따로 정리했어.', USES.map((u) => [u.id, u.name, u.say])],
  b: [
    '브랜드별로 보기',
    '브랜드마다 AI가 추천한 제품과 신형이 나온 제품을 정리했어.',
    BRAND_PAGES.map(([id, key, name]) => {
      const l = CATALOG.filter((c) => brandOf(c) === key),
        o = l.filter((c) => c.next).length;
      return [id, name, `사양을 확인한 제품 ${l.length}개${o ? `, 그중 ${o}개는 신형이 나왔어` : ''}.`];
    }),
  ],
  q: [
    'AI에게 한 질문별로 보기',
    'GenRank가 AI 6곳에 물은 질문마다 무슨 제품이 나왔는지 정리했어.',
    data.questions.map((q) => [
      q.slug,
      q.text,
      `AI ${data.ais}곳이 말한 제품 중 ${new Set(q.items.map((i) => i.c)).size}개를 확인했어.`,
    ]),
  ],
};
const index = (up) =>
  `<details class="more idx"><summary>용도, 그래픽카드, 브랜드별 페이지 찾기</summary><div class="all">${Object.entries(LIST)
    .map(([k, [h, , rows]]) => `<h3><a href="${up}${k}/">${h}</a></h3>${links(`${up}${k}/`, rows)}`)
    .join('')}<h3>제품 하나씩 보기</h3>${links(
    `${up}m/`,
    CATALOG.map((c) => [c.id, c.name]),
  )}</div></details>`;
const foot = `<footer><div class="in"><p>AI 추천 출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a>, ${data.week} 주까지 4주. 매주 월요일에 새로 받습니다.</p><p>제품 사양은 제조사 발표와 판매처, 기사, 리뷰에서 확인했고 제품마다 출처를 달았습니다. 메모리와 그래픽 기준은 공식 요구 사양에 이 웹의 기준을 더해 정했습니다. 완제품 가격은 출시 때, 조립 PC 가격은 2026년 10월 초 다나와 조립PC 목록 기준이라 지금과 다를 수 있습니다. 붙여 넣은 판매 글은 이 기기 안에서만 읽고 어디에도 보내지 않습니다.</p></div></footer>`;

const AD =
  '데스크탑 본체 팝니다. i7-8700 / GTX 1060 6GB / 램 16GB / SSD 256GB\n2018년 구매, 파워 600W, 직거래 가능합니다. 35만원';
const ex = readListing(AD);

function app({ need, say, h1, lead, title, desc, path, up }) {
  return `${head(title, desc, path, up)}${jobFirst}${bar(up)}<header class="hero"><div class="in"><h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p>${jobNav}
<div class="${path ? '' : 'split'}" data-on="need fit mine pen used"><div><form id="need" data-on="need"><label for="say">뭐 할 거야? 얼마까지 쓸 수 있어?</label><div class="ask"><input id="say" value="${esc(say)}" autocomplete="off" enterkeyhint="search"><button>골라 줘</button></div></form>
<p id="miss" role="status" data-on="need"></p><p class="for" data-on="fit mine pen used">뭐 할 컴퓨터야?</p><div class="pick"><div role="group" aria-label="용도">${USES.map((u) => `<button type="button" data-u="${u.id}" aria-pressed="${need.uses.includes(u.id)}">${u.name}</button>`).join('')}</div><div role="group" aria-label="컴퓨터 종류" data-on="need">${FORMS.map((f) => `<button type="button" data-f="${f.id}" aria-pressed="${need.forms.includes(f.id)}">${f.name}</button>`).join('')}</div></div><p id="fresh" class="src" role="status" data-on="need">${fresh(data)}</p></div>${path ? '' : heroFit(data)}</div></div></header>
<noscript><p class="in err">자바스크립트가 꺼져 있어서 용도를 바꿀 수 없어. 용도마다 따로 만든 쪽은 아래 더 찾아보기에서 볼 수 있어.</p></noscript><main><div id="saved" class="in" data-on="need" aria-live="polite"></div><div id="out" class="in" data-on="need" aria-live="polite">${answer(need, data, (c) => `${up}m/${c.id}/`)}</div>
<div id="fit" class="in" data-on="fit">${fitBox(ROOM.start, need, data, up)}</div>
<div id="pen" class="in" data-on="pen">${penBox(data, up)}</div>
<div id="mine" class="in" data-on="mine"><h2>지금 컴퓨터, 부품 하나만 갈면 되지 않아?</h2><p class="big">사기 전에 지금 쓰는 것부터 보자. 안 사도 되면 사지 말라고 할게.</p><div id="pcbox">${mineForm(SAMPLE)}</div><details class="mine"><summary>내 부품 이름을 모르겠어</summary><p>윈도우에서 Ctrl+Shift+Esc를 누르고 <b>성능</b>을 봐. CPU, 메모리, GPU 이름이 오른쪽 위에 나와.</p></details><div id="fix" aria-live="polite">${fixView(SAMPLE, need, data, null, (x) => (['money', 'fit'].includes(x) ? `#${x}` : up + x))}</div></div>
<div id="money" class="in later" data-see-at="money" data-on="need"><h2>얼마면 어디까지 돼?</h2><p class="big">막대를 옮겨 봐. 조립 PC 부품이랑 할 수 있는 일이 바뀌어.</p><div class="slide"><input type="range" id="won" min="0" max="${STEPS.length - 1}" value="${startAt(need)}" aria-label="조립 PC 가격" aria-valuetext="${STEPS[startAt(need)]}만 원"><p aria-hidden="true"><span>${STEPS[0]}만 원</span><span>${STEPS.at(-1)}만 원</span></p></div><div id="stair" aria-live="polite">${ladder(startAt(need), data)}</div></div>
<div id="used" class="used" data-on="used"><div class="in"><h2>찾은 중고가 충분한지 봐 줄게</h2><div class="duo"><div class="paste"><label for="ad">노트북이나 본체 판매 글</label><textarea id="ad" placeholder="제목이랑 내용을 통째로 복사해서 붙여 넣으면 돼. 지금 그림은 예시야."></textarea><details class="mine"><summary>지금 쓰는 내 컴퓨터도 뜯어볼 수 있어</summary><p>윈도우는 설정 > 시스템 > 정보에서 <b>복사</b>를 눌러 붙여 넣어. 그래픽이 안 나오면 이름을 한 줄 적어 줘. 맥은 “맥북 M2 16GB”처럼 적으면 돼.</p></details><div class="acts"><button id="look" type="button">뜯어보기</button><button id="sample" type="button" class="plain">예시로 해 보기</button></div></div><div id="tear" class="tear">${torn(ex, judge(ex, need), true)}</div></div><div id="seen" aria-live="polite">${verdict(ex, judge(ex, need))}</div></div></div>
<div class="in" data-on="news"><div id="news">${news(data, up)}</div>${finding(data)}</div><div class="in">${index(up)}</div></main>${foot}${jobTabs}${rulerBox}
<script id="data" type="application/json">${JSON.stringify({ data, need, ad: AD, root: up || './' }).replace(/</g, '\\u003c')}</script><script type="module" src="${up}app.mjs"></script></body></html>`;
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const f of [
  'name.mjs',
  'catalog.mjs',
  'brain.mjs',
  'rig.mjs',
  'view.mjs',
  'pen.mjs',
  'penview.mjs',
  'states.mjs',
  'fix.mjs',
  'fit.mjs',
  'fitview.mjs',
  'ruler.mjs',
  'plug.mjs',
  'fixview.mjs',
  'weekly.mjs',
  'weekview.mjs',
  'jobs.mjs',
  'app.mjs',
  'tone.js',
  'style.css',
])
  await cp(`src/${f}`, `dist/${f}`);
await cp('public', 'dist', { recursive: true });
const urls = [''];
const say = '롤이랑 배그, 200만 원';
await writeFile(
  'dist/index.html',
  app({
    need: readNeed(say),
    say,
    h1: NAME,
    lead: '컴퓨터 사기 전날 밤, 물어볼 형이 없으면 나한테 물어봐. 지금 어떤 상황이야?',
    title: `${NAME}: 용도에 맞는 조립 PC와 노트북 찾기, 중고 글 확인`,
    desc: '컴퓨터 잘 아는 형처럼 용도와 예산에 맞는 조립 PC, 노트북을 찾아 줍니다. 중고 판매 글을 붙여 넣으면 내 용도에 충분한지, 몇 년 된 부품인지 알려 줍니다.',
    path: '',
    up: '',
  }),
);
for (const u of USES) {
  const path = `u/${u.id}/`;
  urls.push(path);
  await mkdir(`dist/${path}`, { recursive: true });
  await writeFile(
    `dist/${path}index.html`,
    app({
      need: { uses: [u.id], forms: [], avoid: [], budget: null, light: false },
      say: u.name,
      h1: `${u.name}용 컴퓨터, 뭐 사?`,
      lead: u.say,
      title: `${u.name}용 조립 PC와 노트북 뭐 살까: 필요한 사양과 AI 추천 | ${NAME}`,
      desc: `${u.name}용 컴퓨터에 필요한 메모리와 그래픽, AI 6곳이 추천한 제품 중 맞는 것과 빼야 할 것. ${u.say}`,
      path,
      up: '../../',
    }),
  );
}
for (const c of CATALOG) {
  const path = `m/${c.id}/`;
  urls.push(path);
  await mkdir(`dist/${path}`, { recursive: true });
  await writeFile(
    `dist/${path}index.html`,
    `${head(`${c.name} 사도 될까? 출시 시기와 용도별 확인 | ${NAME}`, `${c.name}: ${c.line ?? `${c.out.slice(0, 4)}년에 나온 제품.`} 과제, 롤, 배그, 코딩, 솔리드웍스에 맞는지와 AI 추천 횟수.`, path, '../../')}${bar('../../')}<main class="in">${modelPage(c, data, votes(c, data))}${index('../../')}</main>${foot}</body></html>`,
  );
}
for (const q of data.questions) {
  const path = `q/${q.slug}/`;
  urls.push(path);
  await mkdir(`dist/${path}`, { recursive: true });
  await writeFile(
    `dist/${path}index.html`,
    `${head(`${q.text} AI 6곳의 답과 신형 확인 | ${NAME}`, `“${q.text}”라고 물었을 때 AI 6곳이 추천한 제품과 추천한 AI 수, 출시 시기, 신형이 나왔는지를 정리했습니다. GenRank.com ${data.week} 주 기준.`, path, '../../')}${bar('../../')}<main class="in">${questionPage(q, data)}${index('../../')}</main>${foot}</body></html>`,
  );
}
for (const [id, key, name] of BRAND_PAGES) {
  const path = `b/${id}/`;
  urls.push(path);
  await mkdir(`dist/${path}`, { recursive: true });
  await writeFile(
    `dist/${path}index.html`,
    `${head(`${name} 노트북과 컴퓨터, 뭐가 신형일까: AI 추천과 출시 시기 | ${NAME}`, `AI 6곳이 추천한 ${name} 제품의 출시 시기와 신형이 나왔는지, 몇 곳이 추천했는지 정리했습니다. GenRank.com ${data.week} 주 기준.`, path, '../../')}${bar('../../')}<main class="in">${brandPage(name, key, data)}${index('../../')}</main>${foot}</body></html>`,
  );
}
for (const [k, [h, p, rows]] of Object.entries(LIST)) {
  urls.push(`${k}/`);
  await mkdir(`dist/${k}`, { recursive: true });
  await writeFile(
    `dist/${k}/index.html`,
    `${head(`${h} | ${NAME}`, `${p} ${rows.map((x) => x[1]).join(', ')}`, `${k}/`, '../')}${bar('../')}<main class="in"><article><h1>${h}</h1><p class="big">${p}</p><ul class="fits">${rows.map(([id, name, note]) => `<li><a href="${id}/">${esc(name)}</a><span>${esc(note)}</span></li>`).join('')}</ul></article></main>${foot}</body></html>`,
  );
}
const page = async (path, title, desc, body, up) => {
  urls.push(path);
  await mkdir(`dist/${path}`, { recursive: true });
  await writeFile(
    `dist/${path}index.html`,
    `${head(`${title} | ${NAME}`, desc, path, up)}${bar(up)}<main class="in">${body}</main>${foot}</body></html>`,
  );
};
for (const g of MY_GPU)
  await page(
    `p/${partSlug(g)}/`,
    `${g}, 아직 쓸 만할까: 되는 게임과 작업, 갈아탈 그래픽카드`,
    `${g}로 롤, 발로란트, 배그, 고사양 게임, 영상 편집, 캐드가 되는지와 이번 주에도 권하는 AI가 몇 곳인지 정리했습니다.`,
    partPage(g, data, slugs[g]?.slug),
    '../../',
  );
await page(
  'fit/',
  `그래픽카드 길이표: 내 본체에 들어갈까`,
  `RTX 5050부터 RX 9070 XT까지 그래픽카드 8종의 짧은 모델과 긴 모델 길이를 출처와 함께 적었습니다. AI 답 ${hist.size.all}개 중 카드 길이를 알려 준 답은 ${hist.size.told}개입니다.`,
  fitPage(data, '../'),
  '../',
);
const s = hist.silent;
await page(
  'old/',
  `AI가 말 안 해 준 신형: 구형을 권한 답 ${s.all}개 중 ${s.none}개`,
  `신형이 나온 노트북과 컴퓨터를 권하면서 신형이 나왔다는 말을 하지 않은 AI 답을 ${hist.weeks.length}주치 모았습니다. 제품, AI, 질문, 주마다 근거를 달았습니다.`,
  oldPage(data, '../'),
  '../',
);
// 매주 월요일 한 장씩 쌓인다. week/는 늘 가장 최근 주다.
for (const [i, w] of hist.weeks.entries()) {
  const t = [
    `${koWeek(w)} AI가 권한 컴퓨터, 지난주와 달라진 것`,
    `${w} 주에 AI ${hist.ais[i]}곳이 권한 노트북과 조립 PC 부품 중 늘어난 것과 줄어든 것, 신형 얘기 없이 권한 구형을 정리했습니다.`,
  ];
  if (!i)
    await page(
      'week/',
      `이번 주 AI가 권한 컴퓨터, 지난주와 달라진 것 (${koWeek(w)})`,
      `매주 월요일 바뀌는 쪽이야. ${t[1]}`,
      weekPage(i, data, '../'),
      '../',
    );
  await page(`week/${w}/`, t[0], t[1], weekPage(i, data, '../../'), '../../');
}
const rfc = (w) => new Date(Date.parse(w) + 864e5).toUTCString();
await writeFile(
  'dist/feed.xml',
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${NAME}: 이번 주 AI가 권한 컴퓨터</title><link>${SITE}/week/</link><description>매주 월요일, AI가 권한 컴퓨터 중 지난주와 달라진 것</description><language>ko</language>${hist.weeks.map((w) => `<item><title>${koWeek(w)} AI가 권한 컴퓨터</title><link>${SITE}/week/${w}/</link><guid>${SITE}/week/${w}/</guid><pubDate>${rfc(w)}</pubDate></item>`).join('')}</channel></rss>`,
);
// 달력에 넣는 월요일 알림. 8주 뒤에 저절로 끝난다.
const day = new Date(Date.parse(hist.weeks[0]) + 8 * 864e5).toISOString().slice(0, 10).replaceAll('-', '');
await writeFile(
  'dist/monday.ics',
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//geogiseon//KO',
    'BEGIN:VEVENT',
    `UID:monday@geogiseon`,
    `DTSTAMP:${day}T000000Z`,
    `DTSTART:${day}T003000Z`,
    'DURATION:PT10M',
    'RRULE:FREQ=WEEKLY;COUNT=8',
    `SUMMARY:${NAME}: 이번 주 바뀐 것 보기`,
    `DESCRIPTION:${SITE}/week/`,
    `URL:${SITE}/week/`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:이번 주 바뀐 것 보기',
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n'),
);
await writeFile('dist/data.json', JSON.stringify(data));
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE}/${u}</loc></url>`).join('')}</urlset>`,
);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`페이지 ${urls.length}개, ${data.week}`);
