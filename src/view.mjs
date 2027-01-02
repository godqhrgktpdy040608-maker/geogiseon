import { BUILDS, CATALOG, byId, partById } from './catalog.mjs';
import {
  FORMS,
  FORM_Q,
  GPU,
  USES,
  age,
  agree,
  brandOf,
  can,
  cheaperBetter,
  cheaperSame,
  check,
  formsOf,
  meet,
  nextStep,
  pick,
  pickBuilds,
  spec,
  useById,
  usedSpec,
  votes,
} from './brain.mjs';
import { EMPTY } from './states.mjs';
import { rig, rigBuild, teardown } from './rig.mjs';

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const G = 'https://www.genrank.com/ko-kr/';
export const gen = (slug) => `${G}e/${encodeURIComponent(slug)}`;
export const ask = (slug) => `${G}q/${encodeURIComponent(slug)}`;
const NOW = 2026;
export const when = (c) =>
  c.out ? c.out.replace(/^(\d+)-0?(\d+)$/, '$1년 $2월').replace(/^(\d+)$/, '$1년') + ' 출시' : '이름만으론 연식을 몰라';
const q = encodeURIComponent;
const search = (c) => c.name.replace(/ \(.*\)/, '');
export const shops = (c) =>
  `<p class="go"><a href="https://search.danawa.com/dsearch.php?query=${q(search(c))}" target="_blank" rel="noopener">새 제품 가격</a><a href="https://web.joongna.com/search/${q(search(c))}" target="_blank" rel="noopener">중고나라</a><a href="https://m.bunjang.co.kr/search/products?q=${q(search(c))}" target="_blank" rel="noopener">번개장터</a></p>`;

const stamp = (c) => (c.next ? '<b class="badge old">구형</b>' : c.line ? '<b class="badge">연식 확인</b>' : '');
export const said = (v) =>
  v.n
    ? `<a class="said" href="${gen(v.slug)}" title="GenRank.com 제품 페이지에서 보기">AI ${v.ais}곳이 추천<i> GenRank</i></a>`
    : '';
const won = (n, note) => `<p class="won"><b>${n}</b>만 원${note}</p>`;

export function tag(x, link) {
  const c = x.c,
    nx = c.next && byId[c.next];
  return `<li class="card"><div class="cap">${said(x.v)}${stamp(c)}</div><h3><a href="${link(c)}">${esc(c.name)}</a></h3>
<p class="yr">${when(c)}${c.kg ? `, ${c.kg}kg` : ''}</p>
${c.won ? won(c.won, '부터 <small>출시 때 가격</small>') : ''}
<ul>${nx ? `<li>신형은 ${esc(nx.name)}, ${when(nx)}. 싸게 살 때만 골라.</li>` : ''}${c.line ? `<li>${esc(c.line)}</li>` : ''}${x.r.but.map((b) => `<li>${esc(b)}.</li>`).join('')}${c.tip ? `<li>${esc(c.tip)}</li>` : ''}</ul>
${shops(c)}<button type="button" class="plain" data-save="${c.id}">찜하기</button></li>`;
}
function rowPart(k, id, plain, data) {
  if (!id) return `<div><dt>${k}</dt><dd>${esc(plain)}</dd></div>`;
  const v = votes({ id }, data, FORM_Q.part);
  return `<div><dt>${k}</dt><dd>${esc(partById[id].name)}${said(v)}</dd></div>`;
}
export function buildCard({ b, why }, need, data) {
  const s = spec(need),
    over = need.budget && b.won > need.budget;
  const swap = (b.swap ?? []).map((id) => ({ p: partById[id], v: votes({ id }, data, FORM_Q.part) })).filter((x) => x.v.n);
  return `<li class="card build"><p class="tagline">${why}</p><h3>${b.name}</h3>${won(b.won, ' 정도 <small>다나와 최저가, 2026년 10월 초. 윈도우 별도</small>')}
<p>${esc(b.say)}${over ? ` <strong>예산보다 ${b.won - need.budget}만 원 비싸. 아래 중고도 같이 봐.</strong>` : ''}</p>
<dl>${rowPart('CPU', b.cpuId, b.cpu, data)}${rowPart('그래픽', b.gpuId, b.gpu, data)}<div><dt>메모리</dt><dd>${s.comfy > b.ram ? `${b.ram}GB <small>넉넉히 쓰려면 ${s.comfy}GB로</small>` : `${b.ram}GB`}</dd></div><div><dt>저장 공간</dt><dd>${b.ssd}</dd></div><div><dt>파워</dt><dd>${b.psu}</dd></div></dl>
${swap.length ? `<p class="yr">바꿔도 되는 부품: ${swap.map((x) => `<a href="${gen(x.v.slug)}">${esc(x.p.name)}</a>(AI ${x.v.ais}곳, GenRank)`).join(', ')}</p>` : ''}
<p class="go"><a href="https://search.danawa.com/dsearch.php?query=${q(b.find)}" target="_blank" rel="noopener">다나와에서 보기</a></p></li>`;
}
const usedCard = (need) => {
  const u = usedSpec(need);
  return `<div class="usedpc"><div><h3>중고 본체로 사면 이걸 찾아</h3><dl class="read"><div><dt>CPU</dt><dd>${u.cpu}</dd></div><div><dt>그래픽</dt><dd>${u.gpu.length ? `${u.gpu.join(', ')} 이상` : '없어도 돼'}</dd></div><div><dt>메모리</dt><dd>${u.ram}GB 이상</dd></div></dl></div><div><p>검색해서 마음에 드는 글이 있으면 아래에 붙여 넣어. 충분한지 봐 줄게.</p><p class="go">${u.search.map((x) => `<a href="https://web.joongna.com/search/${q(x)}" target="_blank" rel="noopener">중고나라 ${x}</a>`).join('')}<a href="#used">글 붙여 넣기</a></p></div></div>`;
};

// 자료를 보여 주는 자리마다 붙이는 출처: GenRank 질문 페이지와 측정 주
export const from = (slugs, data) =>
  `<p class="src">AI 추천 출처: GenRank.com ${[...slugs]
    .map((g) => data.questions.find((x) => x.slug === g))
    .filter(Boolean)
    .map((t) => `<a href="${ask(t.slug)}">“${esc(t.text)}”</a>`)
    .join(' ')} <span>${data.week} 주까지 4주</span></p>`;
const FORM_H = { laptop: '노트북으로 사면', build: '조립 PC로 맞추면', mini: '미니 PC로 사면', aio: '일체형으로 사면' };
// AI가 권한 부품에서 용도에 되는 것만 남긴다. 순서와 숫자는 모두 GenRank API 응답에서 온다.
export function aiParts(need, data) {
  const s = spec(need),
    want = Math.max(s.gpu, s.like),
    all = agree(data).part,
    cards = all.filter((x) => x.c.kind === 'gpu'),
    cpus = all.filter((x) => x.c.kind === 'cpu').slice(0, 4);
  if (want < 2)
    return `<div class="aip none"><p class="big">AI가 권한 그래픽카드 ${cards.length}개, 너는 <b>하나도 안 사도 돼.</b></p><p>내장 그래픽으로 되니까 그 돈은 메모리에 써.</p>${from(FORM_Q.part, data)}</div>`;
  const ok = cards.filter((x) => x.c.tier >= want && x.c.tier <= Math.max(5, s.gpu)),
    over = cards.length - ok.length;
  const list = (h, rows) =>
    `<div><h3>${h}</h3><ol class="rank">${rows.map((x) => `<li><a href="${gen(x.v.slug)}">${esc(x.c.name)}</a>${pips(x.v.ais, data.ais)}</li>`).join('')}</ol></div>`;
  return `<div class="aip"><p class="big">AI ${data.ais}곳이 권한 그래픽카드 ${cards.length}개 중 너한테 맞는 건 <b>${ok.length}개</b>야.${over ? ` 나머지 ${over}개는 네 용도엔 넘쳐.` : ''}</p><div class="two">${list('그래픽카드', ok.slice(0, 4))}${list('게임용 CPU', cpus)}</div><p class="note">주황 칸 하나가 AI 한 곳이야.</p>${from(FORM_Q.part, data)}</div>`;
}
export function answer(need, data, link) {
  if (!need.uses.length) return EMPTY.need;
  const s = spec(need),
    us = need.uses.map((u) => useById[u]),
    forms = formsOf(need),
    cut = [],
    none = [];
  const body = forms
    .map((f) => {
      if (f === 'build')
        return `<section data-see-at="build"><h2>${FORM_H[f]}</h2>${aiParts(need, data)}<h3 class="alt">다 맞춰진 걸로 사면</h3><ol class="cards">${pickBuilds(
          need,
          data,
        )
          .map((x) => buildCard(x, need, data))
          .join(
            '',
          )}</ol><p class="note">윈도우, 모니터, 키보드는 이 가격에 없어. 메모리 값이 자주 바뀌니 지금 가격은 다나와에서 다시 봐.</p>${usedCard(need)}</section>`;
      const p = pick(need, data, f);
      cut.push(...p.no);
      const loose = !p.yes.length && need.light ? pick({ ...need, light: false }, data, f).yes : [];
      if (!p.yes.length && !loose.length) {
        none.push(FORMS.find((x) => x.id === f).name);
        return '';
      }
      return `<section data-see-at="${f}"><h2>${FORM_H[f]}</h2>${
        p.yes.length
          ? `<ol class="cards">${p.yes
              .slice(0, 3)
              .map((x) => tag(x, link))
              .join('')}</ol>`
          : `<p class="big">AI가 추천한 ${FORMS.find((x) => x.id === f).name} 중에는 조건에 다 맞는 게 없어.</p>`
      }${
        loose.length
          ? `<h3 class="alt">무게를 포기하면 이건 돼</h3><ol class="cards">${loose
              .slice(0, 3)
              .map((x) => tag(x, link))
              .join('')}</ol>`
          : ''
      }${from(p.slugs, data)}</section>`;
    })
    .filter(Boolean)
    .map((x, i) => (i ? x.replace('<section ', '<section class="later" ') : x));
  const seen = body.map((x) => x.match(/data-see-at="(\w+)"/)[1]),
    see = (id, name, on) => `<button type="button" data-see="${id}" aria-pressed="${on}">${name}</button>`;
  return `<div class="panel"><div>${rig(s)}</div><div class="say"><h2>이 정도 컴퓨터면 돼</h2>${need.budget ? `<p class="bud">예산 <b>${need.budget}만 원</b>${need.light ? ', 1.5kg 이하' : ''}</p>` : need.light ? '<p class="bud">1.5kg 이하</p>' : ''}
<ul>${us.map((u) => `<li><b>${u.name}</b><span>${esc(u.say)}${u.src ? ` <a href="${u.src}">${u.src.includes('graitec') ? '사양 안내' : '공식 사양'}</a>` : ''}</span></li>`).join('')}</ul>
${s.win ? '<p>맥은 빼고 봤어.</p>' : ''}<p class="two-go"><button id="share" type="button">이 결과 링크 복사</button><a href="#mine">지금 컴퓨터로는 안 되는지 먼저 보기</a></p></div></div>
${seen.length ? `<div class="kinds" role="group" aria-label="무엇으로 볼까">${seen.map((f, i) => see(f, FORMS.find((x) => x.id === f).name, !i)).join('')}${see('money', '가격별 조립 PC', false)}</div>` : ''}${body.join('')}
${none.length ? `<section><p class="big">AI가 추천한 ${none.join(', ')} 중에는 조건에 다 맞는 게 없어.</p></section>` : ''}
${
  cut.length
    ? `<details class="more"><summary>AI는 추천했는데 내가 뺀 것 <b>${Math.min(cut.length, 6)}개</b></summary><ul class="cut">${cut
        .sort((a, b) => b.v.n - a.v.n)
        .slice(0, 6)
        .map(
          (x) =>
            `<li><a href="${link(x.c)}">${esc(x.c.name)}</a><span>${esc(x.r.no[0])}. <a class="said" href="${gen(x.v.slug)}">AI ${x.v.ais}곳<i> GenRank</i></a></span></li>`,
        )
        .join('')}</ul></details>`
    : ''
}`;
}

// 가격 막대를 옮기면 부품과 되는 일이 바뀐다
const partName = (id, plain) => (id ? partById[id].name : plain);
export function ladder(i, data) {
  const b = BUILDS[i],
    low = BUILDS[i - 1],
    names = (x) => ({ gpu: partName(x.gpuId, x.gpu), cpu: partName(x.cpuId, x.cpu) }),
    nx = nextStep(i),
    less = cheaperBetter(i),
    same = cheaperSame(i);
  const hot = { gpu: !!low && b.tier > low.tier, cpu: !!low && names(b).cpu !== names(low).cpu, ram: !!low && b.ram > low.ram };
  const said2 = [b.gpuId, b.cpuId]
    .filter(Boolean)
    .map((id) => ({ p: partById[id], v: votes({ id }, data, FORM_Q.part) }))
    .filter((x) => x.v.n);
  const word = ['모자라', '돼', '편하게 돼'];
  return `<div class="stair"><div class="tear">${rigBuild(b, names(b), hot)}<p>${low ? (hot.gpu || hot.cpu || hot.ram ? `주황색은 ${low.won}만 원짜리와 달라진 부품이야.` : `${low.won}만 원짜리와 부품 등급이 같아.`) : '제일 싼 구성이야.'}</p></div><div><p class="won"><b>${b.won}</b>만 원 정도 <small>${esc(b.name)}, 다나와 최저가, 2026년 10월 초</small></p>
<ul class="do">${USES.map((u) => {
    const c = can(b, u);
    return `<li class="c${c}"><b>${u.name}</b><span>${word[c]}</span></li>`;
  }).join('')}</ul>
<p class="step">${
    less
      ? `<b>${b.won - less.won}만 원 덜 써도 돼.</b> ${less.won}만 원짜리가 메모리 ${less.ram}GB라 할 수 있는 일은 오히려 많아.`
      : nx
        ? `<b>${nx.b.won - b.won}만 원 더 쓰면</b> ${[2, 1]
            .map((c) => [c, nx.up.filter((u) => can(nx.b, u) === c)])
            .filter(([, l]) => l.length)
            .map(([c, l]) => `${l.map((u) => u.name).join(', ')}${c === 2 ? '까지 편하게 돼' : '도 돼'}`)
            .join('. ')}.`
        : same
          ? `<b>${same.won}만 원짜리로도 할 수 있는 일은 똑같아.</b> 더 쓰면 게임 화면이 좋아질 뿐이야.`
          : '<b>돈을 더 써도 할 수 있는 일은 안 늘어.</b> 게임 화면이 좋아질 뿐이야.'
  }</p>
${said2.length ? `<p class="yr">${said2.map((x) => `${esc(x.p.name)} ${said(x.v)}`).join(', ')} <span>${data.week} 주</span></p>` : ''}</div></div>`;
}
export const startAt = (need) => {
  const ok = BUILDS.map((b, i) => i).filter((i) => !need.budget || BUILDS[i].won <= need.budget);
  return ok.length ? (need.budget ? ok.at(-1) : 2) : 0;
};
export const STEPS = BUILDS.map((b) => b.won);
const pips = (n, all) =>
  `<span class="pips" role="img" aria-label="AI ${all}곳 중 ${n}곳">${Array.from({ length: all }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
export function finding(data) {
  const all = data.ais;
  const { lap, part, lapQ } = agree(data),
    lapAll = lap.filter((x) => x.v.ais === all),
    partAll = part.filter((x) => x.v.ais === all);
  const list = (rows, h) =>
    `<div><h3>${h}</h3><ol class="rank">${rows
      .slice(0, 6)
      .map((x) => `<li><a href="${gen(x.v.slug)}">${esc(x.c.name)}</a>${pips(x.v.ais, all)}</li>`)
      .join('')}</ol></div>`;
  const head = !lapAll.length
    ? `AI ${all}곳이 다 같이 권한 노트북은 없어`
    : lapAll.length === 1
      ? `AI ${all}곳이 다 같이 권한 노트북은 ${esc(lapAll[0].c.name)} 하나야`
      : `AI ${all}곳이 다 같이 권한 노트북은 ${lapAll.length}개야`;
  return `<section class="found" id="agree"><h2>${head}</h2>
<p class="big">${lapAll.length === 1 && lapAll[0].c.line ? '그런데 그 이름만 봐선 몇 년식인지 몰라. ' : ''}노트북은 ${lap.length}개 중 ${lapAll.length}개인데, 조립 PC 부품은 ${part.length}개 중 ${partAll.length}개를 ${all}곳이 다 권했어.${partAll.length / part.length > lapAll.length / lap.length ? ' 노트북보다 부품에서 의견이 모여. 그래서 나는 조립 PC부터 보여 줘.' : ''}</p>
<div class="trio">${list(lap, '노트북')}${list(part, '조립 PC 부품')}</div>
<p class="note">주황 칸 하나가 AI 한 곳이야. 제품을 누르면 GenRank에서 볼 수 있어. 내가 사양을 정리한 제품만 셌고, 이름이 조금씩 다른 것은 한 제품으로 묶었어.</p>${from([...lapQ, ...FORM_Q.part], data)}</section>`;
}

// 찜한 제품에 달라진 것. s: { id: { ais, next } }
export function saved(s, data, link) {
  const rows = Object.entries(s)
    .filter(([id]) => byId[id])
    .map(([id, was]) => {
      const c = byId[id],
        v = votes(c, data),
        nx = c.next && byId[c.next],
        news = [];
      if (nx) news.push(was.next === c.next ? `신형 ${esc(nx.name)}이 나와 있어` : `<b>신형이 나왔어: ${esc(nx.name)}</b>`);
      news.push(v.ais === was.ais ? `AI ${v.ais}곳이 추천해` : `<b>추천한 AI가 ${was.ais}곳에서 ${v.ais}곳으로 바뀌었어</b>`);
      return `<li><a href="${link(c)}">${esc(c.name)}</a><span>${news.join('. ')}.</span><button type="button" class="plain" data-save="${id}">찜 빼기</button></li>`;
    });
  return rows.length
    ? `<section><h2>찜한 컴퓨터</h2><ul class="cut keep">${rows.join('')}</ul><p class="note">이 기기에만 저장돼. AI 추천은 매주 월요일에 새로 받으니 사기 전에 다시 와서 봐.</p></section>`
    : '';
}

// GenRank 질문 하나의 페이지 본문
export function questionPage(q, data) {
  const part = FORM_Q.part.includes(q.slug),
    ids = [...new Set(q.items.map((i) => i.c))];
  const rows = ids
    .map((id) => ({ c: part ? partById[id] : byId[id], v: votes({ id }, data, [q.slug]) }))
    .sort((a, b) => b.v.ais - a.v.ais || b.v.n - a.v.n);
  const old = rows.filter((r) => r.c.next);
  return `<article><h1>${esc(q.text)}</h1><p class="big">AI 6곳에 이렇게 물었을 때 나온 제품 중 ${rows.length}개를 확인했어.</p>${old.length ? `<p>이미 신형이 나온 제품: ${esc(old.map((r) => r.c.name).join(', '))}</p>` : ''}
<ul class="fits">${rows.map(({ c, v }) => `<li>${part ? `<b>${esc(c.name)}</b>` : `<a href="../../m/${c.id}/">${esc(c.name)}</a>`}<span>${part ? '' : c.line ? `${esc(c.line)} ` : `${when(c)}. ${c.next ? `신형은 ${esc(byId[c.next].name)}. ` : ''}`}${said(v)}</span></li>`).join('')}</ul>
<p class="go"><a href="../../">내 용도로 골라 보기</a><a href="../../#used">중고 글 뜯어보기</a></p>
<p class="src">출처: GenRank.com, <a href="${ask(q.slug)}">“${esc(q.text)}”</a>, ${data.week} 주까지 4주. 사양을 확인한 제품만 실었어.</p></article>`;
}

// 브랜드 하나의 페이지 본문
export function brandPage(name, key, data) {
  const rows = CATALOG.filter((c) => brandOf(c) === key)
      .map((c) => ({ c, v: votes(c, data) }))
      .sort((a, b) => b.v.ais - a.v.ais || b.v.n - a.v.n),
    old = rows.filter((r) => r.c.next && r.v.n);
  return `<article><h1>${esc(name)} 컴퓨터, 뭐가 신형이야?</h1><p class="big">AI가 추천한 ${esc(name)} 제품 중 사양을 확인한 ${rows.length}개야.${old.length ? ` 그중 ${old.length}개는 이미 신형이 나왔어.` : ''}</p>
<ul class="fits">${rows.map(({ c, v }) => `<li><a href="../../m/${c.id}/">${esc(c.name)}</a><span>${c.line ? `${esc(c.line)} ` : `${when(c)}. ${c.next ? `신형은 ${esc(byId[c.next].name)}. ` : ''}`}${said(v)}</span></li>`).join('')}</ul>
<p class="go"><a href="../../">내 용도로 골라 보기</a><a href="../../#used">중고 글 뜯어보기</a></p>
${from(
  data.questions.filter((q) => q.items.some((i) => rows.some((r) => r.c.id === i.c))).map((q) => q.slug),
  data,
)}</article>`;
}

const HEAD = { ok: '이 정도면 괜찮아', ask: '물어보고 결정해', no: '이건 하지 마', empty: '사양이 안 보여' };
export const torn = (l, j, sample) =>
  `${age(l) === null ? '' : `<p class="age">제일 오래된 부품이 <b>${age(l)}살</b></p>`}${teardown(l, j.weak)}<p>먼지는 부품이 나온 지 오래될수록 쌓여. 문질러서 털어 봐.${Object.values(j.weak).some(Boolean) ? ' 주황색은 모자란 부품이야.' : ''}${sample ? ' 지금은 예시 글을 뜯은 그림이야.' : ''}</p><button type="button" id="pic">이 그림 보내기</button>`;
export function verdict(l, j) {
  if (j.level === 'empty')
    return `<p class="verdict wait">${HEAD.empty}</p><p>글에 CPU나 메모리가 없어. 판매자한테 이것부터 물어봐.</p>${asks(j)}`;
  const more = [l.won && `가격 ${l.won}만 원`, l.desk && (l.watt ? `파워 ${l.watt}W` : '파워는 글에 없음')]
    .filter(Boolean)
    .join(', ');
  return `<p class="verdict ${j.level === 'ask' ? 'wait' : j.level}">${HEAD[j.level]}</p>${more ? `<p class="yr">${more}</p>` : ''}
<div class="why"><div>${j.bad.length ? `<h3>걸리는 점</h3><ul class="bad">${j.bad.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${j.good.length ? `<h3>참고할 점</h3><ul>${j.good.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div><div>${asks(j)}</div></div>${meetList(l)}`;
}
// 만나는 날 볼 것. done이 있으면 담아 둔 목록이라 표시할 수 있다.
export function meetList(l, done) {
  const rows = meet(l);
  return `<div class="meet"><h3>${done ? `오늘 만나서 볼 것 <small>${rows.length}개 중 ${done.length}개 봤어</small>` : '만나는 날 그 자리에서 볼 것'}</h3><ul>${rows.map((t, i) => `<li>${done ? `<label><input type="checkbox" data-done="${i}"${done.includes(i) ? ' checked' : ''}><span>${esc(t)}</span></label>` : esc(t)}</li>`).join('')}</ul>${done ? '<button type="button" class="plain" id="unmeet">거래 끝났어, 지우기</button>' : '<button type="button" id="meet">이 목록 담아 두기</button><p class="note">담아 두면 만난 자리에서 이 웹을 다시 열었을 때 맨 위에 나와. 이 기기에만 저장돼.</p>'}</div>`;
}
const asks = (j) =>
  `<h3>판매자한테 이렇게 보내</h3><pre id="msg">안녕하세요, 글 보고 연락드려요.\n${j.ask.map((a) => '- ' + esc(a)).join('\n')}</pre><button id="copy" type="button">질문 복사</button>`;

// 제품 한 개 페이지의 본문
export function modelPage(c, data, v) {
  const nx = c.next && byId[c.next];
  const fits = USES.map((u) => ({ u, r: check(c, { uses: [u.id] }) }));
  return `<article>${stamp(c)}<h1>${esc(c.name)}, 사도 돼?</h1>
<p class="big">${c.line ? esc(c.line) : `${when(c)}된 제품이야.${nx ? ` 신형은 ${esc(nx.name)}, ${when(nx)}. 그러니 싸게 살 때만 골라.` : ''}`}</p>${c.tip ? `<p>${esc(c.tip)}</p>` : ''}
<dl class="read"><div><dt>메모리</dt><dd>${c.ram ? `${c.ram}GB${c.fixed ? ', 못 늘림' : '부터'}` : '구성마다 다름'}</dd></div><div><dt>그래픽</dt><dd>${c.mac ? '애플 내장' : c.gpuMax ? '연식마다 다름' : c.gpu < 2 ? '내장' : c.gpu === 2 ? 'RTX 3050급부터' : c.gpu === 3 ? 'RTX 4050급부터' : c.gpu === 4 ? 'RTX 5050급부터' : 'RTX 5060부터'}</dd></div>${c.kg ? `<div><dt>무게</dt><dd>${c.kg}kg부터</dd></div>` : ''}${c.won ? `<div><dt>출시 때 가격</dt><dd>${c.won}만 원부터</dd></div>` : ''}</dl>
<h2>뭐 하는 데 되나</h2><ul class="fits">${fits.map(({ u, r }) => `<li class="${r.ok ? 'y' : 'n'}"><a href="../../u/${u.id}/">${u.name}</a><span>${r.ok ? `<b>돼.</b> ${r.but.length ? esc(r.but[0]) + '.' : ''}` : `<b>안 맞아.</b> ${esc(r.no[0])}.`}</span></li>`).join('')}</ul>
<h2>AI는 얼마나 추천했나</h2><p>${v.n ? `AI ${v.ais}곳이 적어도 ${v.n}번 추천했어. <a href="${gen(v.slug)}">GenRank에서 보기</a>` : '이번 주까지 4주 동안은 추천한 AI가 없었어.'}</p>${shops(c)}
<p class="src">사양 출처: <a href="${encodeURI(c.src)}">${new URL(c.src).hostname}</a>. AI 추천 출처: GenRank.com, ${data.week} 주</p></article>`;
}
