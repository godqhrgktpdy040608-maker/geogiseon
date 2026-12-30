import { PARTS, byId, partById } from './catalog.mjs';
import { FORMS, FORM_Q, GPU, USES, check, formsOf, pick, pickBuilds, spec, useById, usedSpec, votes } from './brain.mjs';
import { rig, teardown } from './rig.mjs';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const G = 'https://www.genrank.com/ko-kr/';
export const gen = (slug) => `${G}e/${encodeURIComponent(slug)}`;
export const ask = (slug) => `${G}q/${encodeURIComponent(slug)}`;
const NOW = 2026;
export const when = (c) => c.out ? c.out.replace(/^(\d+)-0?(\d+)$/, '$1년 $2월').replace(/^(\d+)$/, '$1년') + ' 출시' : '이름만으론 연식을 몰라';
const q = encodeURIComponent;
const search = (c) => c.name.replace(/ \(.*\)/, '');
export const shops = (c) => `<p class="go"><a href="https://search.danawa.com/dsearch.php?query=${q(search(c))}" target="_blank" rel="noopener">새 제품 가격</a><a href="https://web.joongna.com/search/${q(search(c))}" target="_blank" rel="noopener">중고나라</a><a href="https://m.bunjang.co.kr/search/products?q=${q(search(c))}" target="_blank" rel="noopener">번개장터</a></p>`;

const stamp = (c) => c.next ? '<b class="badge old">구형</b>' : c.line ? '<b class="badge">연식 확인</b>' : '';
const said = (v) => v.n ? `<a class="said" href="${gen(v.slug)}">AI ${v.ais}곳이 추천</a>` : '';
const won = (n, note) => `<p class="won"><b>${n}</b>만 원${note}</p>`;

export function tag(x, link) {
  const c = x.c, nx = c.next && byId[c.next];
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
  const s = spec(need), over = need.budget && b.won > need.budget;
  const swap = (b.swap ?? []).map((id) => ({ p: partById[id], v: votes({ id }, data, FORM_Q.part) })).filter((x) => x.v.n);
  return `<li class="card build"><p class="tagline">${why}</p><h3>${b.name}</h3>${won(b.won, ' 정도 <small>다나와 최저가, 2026년 10월 초. 윈도우 별도</small>')}
<p>${esc(b.say)}${over ? ` <strong>예산보다 ${b.won - need.budget}만 원 비싸. 아래 중고도 같이 봐.</strong>` : ''}</p>
<dl>${rowPart('CPU', b.cpuId, b.cpu, data)}${rowPart('그래픽', b.gpuId, b.gpu, data)}<div><dt>메모리</dt><dd>${s.comfy > b.ram ? `${b.ram}GB <small>넉넉히 쓰려면 ${s.comfy}GB로</small>` : `${b.ram}GB`}</dd></div><div><dt>저장 공간</dt><dd>${b.ssd}</dd></div><div><dt>파워</dt><dd>${b.psu}</dd></div></dl>
${swap.length ? `<p class="yr">바꿔도 되는 부품: ${swap.map((x) => `<a href="${gen(x.v.slug)}">${esc(x.p.name)}</a>(AI ${x.v.ais}곳)`).join(', ')}</p>` : ''}
<p class="go"><a href="https://search.danawa.com/dsearch.php?query=${q(b.find)}" target="_blank" rel="noopener">다나와에서 보기</a></p></li>`;
}
const usedCard = (need) => { const u = usedSpec(need); return `<div class="usedpc"><div><h3>중고 본체로 사면 이걸 찾아</h3><dl class="read"><div><dt>CPU</dt><dd>${u.cpu}</dd></div><div><dt>그래픽</dt><dd>${u.gpu.length ? `${u.gpu.join(', ')} 이상` : '없어도 돼'}</dd></div><div><dt>메모리</dt><dd>${u.ram}GB 이상</dd></div></dl></div><div><p>검색해서 마음에 드는 글이 있으면 아래에 붙여 넣어. 충분한지 봐 줄게.</p><p class="go">${u.search.map((x) => `<a href="https://web.joongna.com/search/${q(x)}" target="_blank" rel="noopener">중고나라 ${x}</a>`).join('')}<a href="#used">글 붙여 넣기</a></p></div></div>`; };

const FORM_H = { laptop: '노트북으로 사면', build: '조립 PC로 맞추면', mini: '미니 PC로 사면', aio: '일체형으로 사면' };
export function answer(need, data, link) {
  if (!need.uses.length) return '<div class="empty"><h2>뭐 할 건지부터 알려 줘</h2><p>위에서 용도를 고르거나 “과제랑 롤, 100만 원”처럼 적으면 돼.</p></div>';
  const s = spec(need), us = need.uses.map((u) => useById[u]), forms = formsOf(need), cut = [], none = [], src = new Set();
  const body = forms.map((f) => {
    if (f === 'build') { FORM_Q.part.forEach((x) => src.add(x)); return `<section><h2>${FORM_H[f]}</h2><ol class="cards">${pickBuilds(need, data).map((x) => buildCard(x, need, data)).join('')}</ol><p class="note">윈도우, 모니터, 키보드는 이 가격에 없어. 메모리 값이 자주 바뀌니 지금 가격은 다나와에서 다시 봐.</p>${usedCard(need)}</section>`; }
    const p = pick(need, data, f); p.slugs.forEach((x) => src.add(x)); cut.push(...p.no);
    const loose = !p.yes.length && need.light ? pick({ ...need, light: false }, data, f).yes : [];
    if (!p.yes.length && !loose.length) { none.push(FORMS.find((x) => x.id === f).name); return ''; }
    return `<section><h2>${FORM_H[f]}</h2>${p.yes.length ? `<ol class="cards">${p.yes.slice(0, 3).map((x) => tag(x, link)).join('')}</ol>` : `<p class="big">AI가 추천한 ${FORMS.find((x) => x.id === f).name} 중에는 조건에 다 맞는 게 없어.</p>`}${loose.length ? `<h3 class="alt">무게를 포기하면 이건 돼</h3><ol class="cards">${loose.slice(0, 3).map((x) => tag(x, link)).join('')}</ol>` : ''}</section>`;
  }).join('');
  const qs = [...src].map((g) => data.questions.find((x) => x.slug === g)).filter(Boolean);
  return `<div class="panel"><div>${rig(s)}</div><div class="say"><h2>이 정도 컴퓨터면 돼</h2>${need.budget ? `<p class="bud">예산 <b>${need.budget}만 원</b>${need.light ? ', 1.5kg 이하' : ''}</p>` : need.light ? '<p class="bud">1.5kg 이하</p>' : ''}
<ul>${us.map((u) => `<li><b>${u.name}</b><span>${esc(u.say)}${u.src ? ` <a href="${u.src}">${u.src.includes('graitec') ? '사양 안내' : '공식 사양'}</a>` : ''}</span></li>`).join('')}</ul>
${s.win ? '<p>맥은 빼고 봤어.</p>' : ''}<button id="share" type="button">이 결과 링크 복사</button></div></div>
${body}
${none.length ? `<section><p class="big">AI가 추천한 ${none.join(', ')} 중에는 조건에 다 맞는 게 없어.</p></section>` : ''}
${cut.length ? `<section><h2>AI는 추천했는데 내가 뺀 것</h2><ul class="cut">${cut.sort((a, b) => b.v.n - a.v.n).slice(0, 6).map((x) => `<li><a href="${link(x.c)}">${esc(x.c.name)}</a><span>${esc(x.r.no[0])}.</span></li>`).join('')}</ul></section>` : ''}
<p class="src">고른 근거: ${qs.map((t) => `<a href="${ask(t.slug)}">“${esc(t.text)}”</a>`).join(', ')}에 AI 6곳이 최근 4주 동안 한 답. 출처: GenRank.com, ${data.week} 주</p>`;
}

export function finding(data) {
  const f = data.found, pct = Math.round((f.old / f.known) * 100), vague = Math.round((f.vague / f.all) * 100);
  const parts = (k) => PARTS.filter((p) => p.kind === k).map((p) => ({ p, v: votes(p, data, FORM_Q.part) })).filter((x) => x.v.n).sort((a, b) => b.v.n - a.v.n).slice(0, 5);
  const list = (k, h) => `<div><h3>${h}</h3><ol class="rank">${parts(k).map((x) => `<li><a href="${gen(x.v.slug)}">${esc(x.p.name)}</a><span>AI ${x.v.ais}곳</span></li>`).join('')}</ol></div>`;
  return `<section class="found" id="old"><h2>AI도 구형을 추천해</h2>
<div class="stat"><p class="num">${pct}%</p><p>연식을 알 수 있는 노트북 추천 ${f.known}번 중 ${f.old}번은 이미 신형이 나온 제품이었어. 구형이라고 나쁜 건 아니야. 값이 내려갔을 때만 사면 돼.</p></div>
<ul class="who">${f.by.map((m) => `<li><b>${esc(m.name)}</b><span class="track"><i style="width:${(m.old / m.known) * 100}%"></i></span><span>${m.known}번 중 ${m.old}번</span></li>`).join('')}</ul>
<p class="note">나머지 추천은 이름만으로 연식을 알 수 없거나 아직 사양을 정리하지 못한 제품이야. 노트북 이름 ${f.all.toLocaleString()}번 중 ${f.vague.toLocaleString()}번(${vague}%)은 이름에 연식이 없었어. 그대로 중고나라에 검색하면 몇 년 치가 섞여 나와.</p>
<div class="trio"><div><h3>연식이 안 보이는 노트북</h3><ol class="rank">${f.top.slice(0, 5).map((t) => `<li><a href="${gen(t.slug)}">${esc(t.name)}</a><span>AI ${t.ais}곳</span></li>`).join('')}</ol></div>${list('gpu', '많이 추천한 그래픽카드')}${list('cpu', '많이 추천한 게임용 CPU')}</div>
<p class="src">출처: GenRank.com, ${data.week} 주까지 4주. GenRank가 정리한 제품 이름을 기준으로 셌고, AI가 답 본문에 연식을 따로 적었을 수는 있어.</p></section>`;
}

// 찜한 제품에 달라진 것. s: { id: { ais, next } }
export function saved(s, data, link) {
  const rows = Object.entries(s).filter(([id]) => byId[id]).map(([id, was]) => {
    const c = byId[id], v = votes(c, data), nx = c.next && byId[c.next], news = [];
    if (nx) news.push(was.next === c.next ? `신형 ${esc(nx.name)}이 나와 있어` : `<b>신형이 나왔어: ${esc(nx.name)}</b>`);
    news.push(v.ais === was.ais ? `AI ${v.ais}곳이 추천해` : `<b>추천한 AI가 ${was.ais}곳에서 ${v.ais}곳으로 바뀌었어</b>`);
    return `<li><a href="${link(c)}">${esc(c.name)}</a><span>${news.join('. ')}.</span><button type="button" class="plain" data-save="${id}">찜 빼기</button></li>`;
  });
  return rows.length ? `<section><h2>찜한 컴퓨터</h2><ul class="cut keep">${rows.join('')}</ul><p class="note">이 기기에만 저장돼. AI 추천은 매주 월요일에 새로 받으니 사기 전에 다시 와서 봐.</p></section>` : '';
}

// GenRank 질문 하나의 페이지 본문
export function questionPage(q, data) {
  const part = FORM_Q.part.includes(q.slug), ids = [...new Set(q.items.map((i) => i.c))];
  const rows = ids.map((id) => ({ c: part ? partById[id] : byId[id], v: votes({ id }, data, [q.slug]) })).sort((a, b) => b.v.ais - a.v.ais || b.v.n - a.v.n);
  const old = rows.filter((r) => r.c.next);
  return `<article><h1>${esc(q.text)}</h1><p class="big">AI 6곳에 이렇게 물었을 때 나온 제품 중 ${rows.length}개를 확인했어.</p>${old.length ? `<p>이미 신형이 나온 제품: ${esc(old.map((r) => r.c.name).join(', '))}</p>` : ''}
<ul class="fits">${rows.map(({ c, v }) => `<li>${part ? `<b>${esc(c.name)}</b>` : `<a href="../../m/${c.id}/">${esc(c.name)}</a>`}<span>${part ? '' : c.line ? `${esc(c.line)} ` : `${when(c)}. ${c.next ? `신형은 ${esc(byId[c.next].name)}. ` : ''}`}<a href="${gen(v.slug)}">AI ${v.ais}곳이 추천</a></span></li>`).join('')}</ul>
<p class="go"><a href="../../">내 용도로 골라 보기</a><a href="../../#used">중고 글 뜯어보기</a></p>
<p class="src">출처: GenRank.com, <a href="${ask(q.slug)}">“${esc(q.text)}”</a>, ${data.week} 주까지 4주. 사양을 확인한 제품만 실었어.</p></article>`;
}

const HEAD = { ok: '이 정도면 괜찮아', ask: '물어보고 결정해', no: '이건 하지 마', empty: '사양이 안 보여' };
export const torn = (l, j) => `${teardown(l, j.weak)}<p>먼지는 부품이 나온 지 오래될수록 쌓여. 문질러서 털어 봐.${Object.values(j.weak).some(Boolean) ? ' 주황색은 모자란 부품이야.' : ''}</p>`;
export function verdict(l, j) {
  if (j.level === 'empty') return `<p class="verdict wait">${HEAD.empty}</p><p>글에 CPU나 메모리가 없어. 판매자한테 이것부터 물어봐.</p>${asks(j)}`;
  const more = [l.won && `가격 ${l.won}만 원`, l.desk && (l.watt ? `파워 ${l.watt}W` : '파워는 글에 없음')].filter(Boolean).join(', ');
  return `<p class="verdict ${j.level === 'ask' ? 'wait' : j.level}">${HEAD[j.level]}</p>${more ? `<p class="yr">${more}</p>` : ''}
<div class="why"><div>${j.bad.length ? `<h3>걸리는 점</h3><ul class="bad">${j.bad.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${j.good.length ? `<h3>참고할 점</h3><ul>${j.good.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div><div>${asks(j)}</div></div>`;
}
const asks = (j) => `<h3>판매자한테 이렇게 보내</h3><pre id="msg">안녕하세요, 글 보고 연락드려요.\n${j.ask.map((a) => '- ' + esc(a)).join('\n')}</pre><button id="copy" type="button">질문 복사</button>`;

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
