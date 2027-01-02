// "지금 컴퓨터, 부품 하나만 갈면 돼?" 화면과 부품 한 개 페이지
import { BUILDS } from './catalog.mjs';
import { FORM_Q, USES, can, gpu, votes } from './brain.mjs';
import { MY_CPU, MY_GPU, MY_RAM, WATT, WATT_SRC, after, enough, nextGpu, partSlug, plan, sayFor } from './fix.mjs';
import { SIZE, cm } from './fit.mjs';
import { swapRig } from './rig.mjs';
import { ask, esc, from, gen, said } from './view.mjs';

const WORD = ['모자라', '돼', '편하게 돼'],
  q = encodeURIComponent;
const opts = (rows, v) =>
  rows.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(n)}</option>`).join('');
export const mineForm = (
  pc,
) => `<form id="pc" class="pc"><div class="kind" role="group" aria-label="본체인지 노트북인지"><button type="button" data-kind="desk" aria-pressed="${pc.form !== 'lap'}">본체</button><button type="button" data-kind="lap" aria-pressed="${pc.form === 'lap'}">노트북</button></div>
<label>CPU<select name="cpu">${opts(MY_CPU, pc.cpu)}</select></label><label>그래픽<select name="gpu">${opts([['', '없음, 내장 그래픽'], ...MY_GPU.map((g) => [g, g])], pc.gpu)}</select></label><label>메모리<select name="ram">${opts(
  MY_RAM.map((r) => [r, `${r}GB`]),
  pc.ram,
)}</select></label></form>`;

// 최근 10주 동안 이 부품을 권한 AI 수. 막대 하나가 한 주다.
export function trend(name, hist) {
  const n = hist.part[name] ?? hist.weeks.map(() => 0),
    rows = n
      .slice(0, 10)
      .map((k, i) => ({ k, of: hist.ais[i], w: hist.weeks[i] }))
      .reverse();
  return `<div class="trend" role="img" aria-label="${esc(name)} 권한 AI 수. ${rows.map((r) => `${r.w} 주 ${r.of}곳 중 ${r.k}곳`).join(', ')}">${rows.map((r) => `<i style="--h:${r.k / r.of}"><b>${r.k}</b></i>`).join('')}</div><p class="ends" aria-hidden="true"><span>${rows[0].w.slice(5).replace('-', '/')}</span><span>${rows.at(-1).w.slice(5).replace('-', '/')} 주</span></p>`;
}
const alive = (name, hist) => {
  const n = hist.part[name]?.[0] ?? 0,
    before = hist.part[name]?.[1] ?? 0;
  return { n, before, of: hist.ais[0] };
};
export function stillLine(name, hist) {
  const a = alive(name, hist);
  return `${esc(name)}, 이번 주에도 권한 AI는 <b>${a.of}곳 중 ${a.n}곳</b>${hist.panel[0] && a.before !== a.n ? ` (지난주 ${a.before}곳)` : ''}`;
}

export function fixView(pc, need, data, swaps, link) {
  const p = plan(pc, need, data),
    s = swaps ?? p.swaps,
    r = after(p, s),
    id = p.card.p.id,
    gain = r.list.filter((x) => x.b > x.a).length;
  const mine = new Set(need.uses),
    list = [...r.list].sort((a, b) => mine.has(b.u.id) - mine.has(a.u.id)),
    fixable = !p.dead;
  const same = BUILDS.find((b) => b.tier >= r.now.tier && b.ram >= r.now.ram),
    buy = s.gpu || s.ram || p.look.length;
  const say = sayFor(p, s, enough(r, need));
  const chips = !fixable
    ? ''
    : `<div class="swap" role="group" aria-label="갈아 끼울 부품">${p.lap ? '' : `<button type="button" data-swap="gpu" aria-pressed="${s.gpu}">그래픽카드 갈기</button>`}${p.l.ram < p.ramTo ? `<button type="button" data-swap="ram" aria-pressed="${s.ram}">메모리 더 꽂기</button>` : ''}</div>`;
  return `<div class="stair fix"><div class="tear">${swapRig(p.l, r.now, s, p.card, p.dead)}${chips}<p>${fixable ? '눌러서 부품을 갈아 봐. 되는 일이 바뀌어.' : '주황색 부품이 발목을 잡아.'}</p></div>
<div><p class="verdict ${p.kind === 'new' ? 'wait' : say.startsWith('사지') ? 'ok' : 'no'}" id="said">${say}</p>${[
    ...p.why,
    p.low && !s.gpu ? p.low : '',
  ]
    .filter(Boolean)
    .map((t) => `<p>${esc(t)}</p>`)
    .join('')}
<ul class="do">${list.map(({ u, a, b }) => `<li class="c${b}${b > a ? ' up' : ''}"><b>${u.name}</b><span>${b > a ? `<s>${WORD[a]}</s> ` : ''}${WORD[b]}</span></li>`).join('')}</ul>
${gain ? `<p class="step"><b>부품 ${s.gpu && s.ram ? '두 개로' : '하나로'} 되는 일이 ${gain}가지 늘거나 편해져.</b>${same ? ` 이 정도를 새로 맞추면 ${same.won}만 원부터야. 부품값이 그 절반을 넘으면 새로 맞추는 것도 생각해 봐.` : ''}</p>` : p.fresh ? `<p class="step">새로 맞추면 <b>${p.fresh.won}만 원</b>부터야. <a href="${link('money')}">가격별로 보기</a></p>` : ''}</div></div>
${
  buy
    ? `<div class="still buy"><div>${s.gpu ? `<h3>${esc(p.card.p.name)} ${said(p.card.v)}</h3><p>${WATT[id] ? `파워 스티커에 정격 ${WATT[id]}W 이상이라고 적혀 있는지, 8핀 전원선이 남는지 먼저 봐. <a href="${WATT_SRC}">엔비디아 안내</a>` : '사기 전에 제품 안내에서 필요한 파워를 확인해.'}</p>${SIZE[id] ? `<p class="step">길이가 ${cm(SIZE[id].s[0])}짜리도 ${cm(SIZE[id].l[0])}짜리도 있어. <a href="${link('fit')}"><b>네 본체에 들어가는지 폰으로 대 보기</b></a></p>` : ''}${p.others.length ? `<p class="yr">같이 볼 것: ${p.others.map((x) => `<a href="${gen(x.v.slug)}">${esc(x.p.name)}</a>(AI ${x.v.ais}곳, GenRank)`).join(', ')}</p>` : ''}${p.slow ? '<p class="yr">CPU가 오래돼서 더 비싼 그래픽카드를 사도 힘을 다 못 써. 이 정도까지만 사.</p>' : ''}` : `<h3>${p.dead ? '새로 맞추기 전에' : '사기 전에 볼 것'}</h3>`}${p.look.length ? `<ul class="look">${p.look.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>
<p class="go">${s.gpu ? `<a href="https://search.danawa.com/dsearch.php?query=${q(p.card.p.name)}" target="_blank" rel="noopener">${esc(p.card.p.name)} 새 제품 가격</a><a href="https://web.joongna.com/search/${q(p.card.p.name)}" target="_blank" rel="noopener">중고나라에서 찾기</a>` : ''}${s.ram ? `<a href="https://search.danawa.com/dsearch.php?query=${q(`${p.lap ? '노트북 ' : ''}메모리 ${p.ramTo - p.l.ram >= 16 ? 16 : 8}GB`)}" target="_blank" rel="noopener">메모리 가격 보기</a>` : ''}${p.dead ? `<a href="${link('money')}">가격별 조립 PC 보기</a>` : ''}</p></div>`
    : ''
}
<div class="still"><div>${p.l.gpu ? `<h3>네 그래픽카드, 아직 현역이야?</h3><p>${stillLine(p.l.gpu.name, data.hist)}. 막대 하나가 한 주야.</p>${trend(p.l.gpu.name, data.hist)}<p class="note">AI가 권한 횟수일 뿐 성능 순위는 아니야. 되는 일은 위에서 봐. <a href="${link(`p/${partSlug(p.l.gpu.name)}/`)}">${esc(p.l.gpu.name)} 자세히</a></p>` : `<h3>지금은 내장 그래픽이야</h3><p>AI 추천은 그래픽카드가 있을 때 보여 줄게.</p>`}</div>
<div class="acts"><button type="button" id="fixpic">판정 그림 보내기</button><button type="button" id="fixlink" class="plain">링크 복사</button><button type="button" id="mypc" class="plain">내 컴퓨터로 기억하기</button><p class="note">기억해 두면 다시 왔을 때 달라진 것만 알려 줘. 이 기기에만 저장돼.</p></div></div>${from([FORM_Q.part[0]], data)}`;
}
// 기억해 둔 내 컴퓨터에 달라진 것
export function mineNews(m, data, link) {
  const p = plan(m.pc, m.need ?? { uses: [] }, data),
    h = data.hist,
    now = m.pc.gpu ? (h.part[m.pc.gpu]?.[0] ?? 0) : null;
  const news =
    now === null
      ? ''
      : m.week === h.weeks[0]
        ? `${stillLine(m.pc.gpu, h)}.`
        : now === m.n
          ? `네가 기억해 둔 ${m.week} 주와 똑같아. ${esc(m.pc.gpu)} 권하는 AI는 ${now}곳이야.`
          : `<b>${esc(m.pc.gpu)} 권하는 AI가 ${m.n}곳에서 ${now}곳으로 바뀌었어.</b>`;
  return `<section><h2>네 컴퓨터</h2><ul class="cut keep"><li><a href="${link('mine')}">${esc(p.l.cpu?.name ?? '')}, ${esc(m.pc.gpu || '내장 그래픽')}, ${m.pc.ram}GB</a><span>${sayFor(p, p.swaps)} ${news}</span><button type="button" class="plain" id="unpc">지우기</button></li></ul></section>`;
}

// 그래픽카드 하나의 페이지 본문
export function partPage(name, data, slug) {
  const g = gpu(name),
    age = new Date().getFullYear() - g.year,
    at = (ram) => USES.map((u) => ({ u, c: can({ tier: g.lvl, ram }, u) })),
    list = at(16),
    short = list.filter((x) => !x.c),
    a = alive(name, data.hist),
    next = nextGpu(4, data)[0];
  return `<article><h1>${esc(name)}, 아직 쓸 만해?</h1><p class="big">${g.year}년에 나온 시리즈라 ${age <= 0 ? '최신이야' : `${age}살이야`}. ${short.length ? `메모리 16GB를 꽂아도 ${esc(short.map((x) => x.u.name).join(', '))}에는 모자라.` : '메모리 16GB만 있으면 여기 있는 일은 다 돼.'}</p>
<h2>뭐 하는 데 되나</h2><ul class="fits">${list.map(({ u, c }) => `<li class="${c ? 'y' : 'n'}"><a href="../../u/${u.id}/">${u.name}</a><span><b>${WORD[c]}.</b> ${c === 1 && (u.like ?? 0) > g.lvl ? '옵션은 낮춰야 할 수 있어.' : c === 1 ? `메모리를 ${u.comfy}GB로 늘리면 편해져.` : ''}</span></li>`).join('')}</ul>
<h2>아직 권하는 AI가 있을까</h2><p>${stillLine(name, data.hist)}. 그래픽카드랑 게임용 CPU를 물은 답에서 셌어.${slug ? ` <a href="${gen(slug)}">GenRank에서 ${esc(name)} 보기</a>` : ''}</p>${trend(name, data.hist)}<p class="note">AI가 권한 횟수일 뿐 성능 순위는 아니야.${a.n && g.year <= 2021 ? ' 옛날 제품을 아직 권하는 답도 있으니 나온 해를 꼭 봐.' : ''}</p>
${g.lvl < 4 ? `<h2>갈 거면</h2><p>${esc(next.p.name)}부터 봐. ${said(next.v)} ${WATT[next.p.id] ? `파워가 정격 ${WATT[next.p.id]}W 이상이어야 해. <a href="${WATT_SRC}">엔비디아 안내</a>` : ''}</p>` : ''}
<p class="go"><a href="../../?g=${q(name)}#mine">내 컴퓨터로 해 보기</a><a href="../../#used">중고 글 뜯어보기</a></p>${from([FORM_Q.part[0]], data)}</article>`;
}
