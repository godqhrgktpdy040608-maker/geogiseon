import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { CATALOG, NOT_LAPTOP, find, findPart, hasYear } from '../src/catalog.mjs';
import { FORMS, FORM_Q, USES, judge, readListing, readNeed, votes } from '../src/brain.mjs';
import { answer, esc, finding, modelPage, questionPage, torn, verdict } from '../src/view.mjs';
import { NAME } from '../src/name.mjs';

const SITE = (process.env.SITE_URL || 'http://localhost:4173').replace(/\/$/, '');
const raw = JSON.parse(await readFile('data/genrank.json', 'utf8'));
const LAPTOP = new Set(USES.flatMap((u) => u.q)), PART = new Set(FORM_Q.part), KEEP = new Set([...LAPTOP, ...Object.values(FORM_Q).flat()]);

// 횟수만 남긴 작은 표로 줄인다
const found = { all: 0, vague: 0, known: 0, old: 0, top: [], by: [] }, vague = new Map(), ai = {};
const questions = raw.questions.filter((q) => KEEP.has(q.slug)).map((q) => {
  const t = {};
  const items = q.items.filter((i) => !NOT_LAPTOP.test(i.name)).map((i) => {
    const by = Object.fromEntries(Object.entries(i.by).map(([m, [n, tr]]) => { t[m] = Math.max(t[m] ?? 0, tr); return [m, n]; }));
    const n = Object.values(by).reduce((a, b) => a + b, 0), lap = LAPTOP.has(q.slug); if (lap) found.all += n;
    if (lap && !hasYear(i.name)) { found.vague += n; const v = vague.get(i.name) ?? { name: i.name, slug: i.slug, n: 0, m: new Set() }; v.n += n; Object.keys(by).forEach((m) => v.m.add(m)); vague.set(i.name, v); }
    const c = lap && find(i.name);
    if (c && !c.line) for (const [m, k] of Object.entries(by)) { ai[m] ??= { known: 0, old: 0 }; found.known += k; ai[m].known += k; if (c.next) { found.old += k; ai[m].old += k; } }
    return { slug: i.slug, c: (PART.has(q.slug) ? findPart(i.name) : find(i.name))?.id ?? null, by };
  });
  return { slug: q.slug, text: q.text, trials: Object.values(t).reduce((a, b) => a + b, 0), items: items.filter((i) => i.c) };
});
found.top = [...vague.values()].sort((a, b) => b.n - a.n).slice(0, 8).map(({ m, ...v }) => ({ ...v, ais: m.size }));
found.by = Object.entries(ai).map(([m, v]) => ({ name: raw.models.find((x) => x.id === m)?.name ?? m, ...v })).sort((a, b) => b.old / b.known - a.old / a.known);
const data = { week: raw.week, questions, found };
if (questions.length < 7) throw new Error('GenRank 질문이 줄었습니다. src/brain.mjs의 질문 이름을 확인하세요.');

const FONT = '<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">';
const head = (title, desc, path, up) => `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="${SITE}/${path}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}/${path}"><meta property="og:image" content="${SITE}/og.png"><meta property="og:locale" content="ko_KR"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${up}icon.svg">${FONT}<link rel="stylesheet" href="${up}style.css"></head><body>`;
const bar = (up) => `<nav class="nav"><div class="in"><a class="logo" href="${up || './'}">${NAME}</a><a href="${up || './'}#used">중고 글 뜯어보기</a><a href="https://www.genrank.com/ko-kr">출처: GenRank.com</a></div></nav>`;
const index = (up) => `<section class="idx"><h2>더 찾아보기</h2><p>${USES.map((u) => `<a href="${up}u/${u.id}/">${u.name}</a>`).join('')}</p><p>${data.questions.map((q) => `<a href="${up}q/${q.slug}/">${esc(q.text)}</a>`).join('')}</p><p>${CATALOG.map((c) => `<a href="${up}m/${c.id}/">${esc(c.name)}</a>`).join('')}</p></section>`;
const foot = `<footer><div class="in"><p>AI 추천 출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a>, ${data.week} 주까지 4주. 매주 월요일에 새로 받습니다.</p><p>제품 사양은 제조사 발표와 판매처, 기사, 리뷰에서 확인했고 제품마다 출처를 달았습니다. 메모리와 그래픽 기준은 공식 요구 사양에 이 웹의 기준을 더해 정했습니다. 완제품 가격은 출시 때, 조립 PC 가격은 2026년 10월 초 다나와 표준PC 목록 기준이라 지금과 다를 수 있습니다. 붙여 넣은 판매 글은 이 기기 안에서만 읽고 어디에도 보내지 않습니다.</p></div></footer>`;

const AD = '데스크탑 본체 팝니다. i7-8700 / GTX 1060 6GB / 램 16GB / SSD 256GB\n2018년 구매, 파워 600W, 직거래 가능합니다. 35만원';
const ex = readListing(AD);

function app({ need, say, h1, lead, title, desc, path, up }) {
  return `${head(title, desc, path, up)}${bar(up)}<header class="hero"><div class="in"><h1>${esc(h1)}</h1><p class="lead">${esc(lead)}</p>
<form id="need"><label for="say">뭐 할 거야? 얼마까지 쓸 수 있어?</label><div class="ask"><input id="say" value="${esc(say)}" autocomplete="off" enterkeyhint="search"><button>골라 줘</button></div></form>
<p id="miss" role="status"></p><div class="pick"><div role="group" aria-label="컴퓨터 종류">${FORMS.map((f) => `<button type="button" data-f="${f.id}" aria-pressed="${need.forms.includes(f.id)}">${f.name}</button>`).join('')}</div><div role="group" aria-label="용도">${USES.map((u) => `<button type="button" data-u="${u.id}" aria-pressed="${need.uses.includes(u.id)}">${u.name}</button>`).join('')}</div></div><p class="hook"><a href="#old">AI가 추천한 노트북 ${found.known}번 중 ${found.old}번은 이미 신형이 나와 있었어</a></p></div></header>
<main><div id="saved" class="in" aria-live="polite"></div><div id="out" class="in" aria-live="polite">${answer(need, data, (c) => `${up}m/${c.id}/`)}</div>
<div id="used" class="used"><div class="in"><h2>중고 글은 뜯어보고 사</h2><div class="duo"><div class="paste"><label for="ad">노트북이나 본체 판매 글</label><textarea id="ad" placeholder="제목이랑 내용을 통째로 복사해서 붙여 넣으면 돼. 지금 그림은 예시야."></textarea><div class="acts"><button id="look" type="button">뜯어보기</button><button id="sample" type="button" class="plain">예시로 해 보기</button></div></div><div id="tear" class="tear">${torn(ex, judge(ex, need))}</div></div><div id="seen" aria-live="polite">${verdict(ex, judge(ex, need))}</div></div></div>
<div class="in">${finding(data)}${index(up)}</div></main>${foot}
<script id="data" type="application/json">${JSON.stringify({ data, need, ad: AD, root: up || './' }).replace(/</g, '\\u003c')}</script><script type="module" src="${up}app.mjs"></script></body></html>`;
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const f of ['name.mjs', 'catalog.mjs', 'brain.mjs', 'rig.mjs', 'view.mjs', 'app.mjs', 'style.css']) await cp(`src/${f}`, `dist/${f}`);
await cp('public', 'dist', { recursive: true });
const urls = [''];
const say = '과제랑 롤, 120만 원';
await writeFile('dist/index.html', app({ need: readNeed(say), say, h1: NAME, lead: '용도를 적으면 맞는 컴퓨터를 골라 주고, 중고 판매 글을 붙여 넣으면 부품까지 뜯어봐 줄게.', title: `${NAME}: 용도에 맞는 노트북과 조립 PC 고르기, 중고 글 확인`, desc: '뭐 할 건지 적으면 AI 6곳이 추천한 노트북과 조립 PC 부품에서 맞는 것만 골라 줍니다. 중고 판매 글을 붙여 넣으면 몇 년 된 부품인지, 뭘 물어볼지 알려 줍니다.', path: '', up: '' }));
for (const u of USES) {
  const path = `u/${u.id}/`; urls.push(path); await mkdir(`dist/${path}`, { recursive: true });
  await writeFile(`dist/${path}index.html`, app({ need: { uses: [u.id], forms: [], avoid: [], budget: null, light: false }, say: u.name, h1: `${u.name}용 컴퓨터, 뭐 사?`, lead: u.say, title: `${u.name}용 노트북과 조립 PC 뭐 살까: 필요한 사양과 AI 추천 | ${NAME}`, desc: `${u.name}용 컴퓨터에 필요한 메모리와 그래픽, AI 6곳이 추천한 제품 중 맞는 것과 빼야 할 것. ${u.say}`, path, up: '../../' }));
}
for (const c of CATALOG) {
  const path = `m/${c.id}/`; urls.push(path); await mkdir(`dist/${path}`, { recursive: true });
  await writeFile(`dist/${path}index.html`, `${head(`${c.name} 사도 될까? 출시 시기와 용도별 확인 | ${NAME}`, `${c.name}: ${c.line ?? `${c.out.slice(0, 4)}년에 나온 제품.`} 과제, 롤, 배그, 코딩, 솔리드웍스에 맞는지와 AI 추천 횟수.`, path, '../../')}${bar('../../')}<main class="in">${modelPage(c, data, votes(c, data))}${index('../../')}</main>${foot}</body></html>`);
}
for (const q of data.questions) {
  const path = `q/${q.slug}/`; urls.push(path); await mkdir(`dist/${path}`, { recursive: true });
  await writeFile(`dist/${path}index.html`, `${head(`${q.text} AI 6곳의 답과 신형 확인 | ${NAME}`, `“${q.text}”라고 물었을 때 AI 6곳이 추천한 제품과 추천한 AI 수, 출시 시기, 신형이 나왔는지를 정리했습니다. GenRank.com ${data.week} 주 기준.`, path, '../../')}${bar('../../')}<main class="in">${questionPage(q, data)}${index('../../')}</main>${foot}</body></html>`);
}
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${SITE}/${u}</loc></url>`).join('')}</urlset>`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`페이지 ${urls.length}개, ${data.week}, 연식 모르는 이름 ${found.vague}/${found.all}`);
