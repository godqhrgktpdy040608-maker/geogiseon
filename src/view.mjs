import { byId } from './catalog.mjs';
import { GPU, USES, check, pick, readNeed, spec, useById } from './brain.mjs';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const G = 'https://www.genrank.com/ko-kr/';
export const gen = (slug) => `${G}e/${encodeURIComponent(slug)}`;
export const ask = (slug) => `${G}q/${encodeURIComponent(slug)}`;
const NOW = 2026;
export const when = (c) => c.out ? c.out.replace(/^(\d+)-0?(\d+)$/, '$1년 $2월').replace(/^(\d+)$/, '$1년') + ' 출시' : '이름만으론 연식을 몰라';
const q = encodeURIComponent;
const search = (c) => c.name.replace(/ \(.*\)/, '');
export const shops = (c) => `<p class="go"><a href="https://search.danawa.com/dsearch.php?query=${q(search(c))}" target="_blank" rel="noopener">새 제품 가격</a><a href="https://web.joongna.com/search/${q(search(c))}" target="_blank" rel="noopener">중고나라</a><a href="https://m.bunjang.co.kr/search/products?q=${q(search(c))}" target="_blank" rel="noopener">번개장터</a></p>`;

const stamp = (c) => c.next ? '<b class="stamp">구형</b>' : c.line ? '<b class="stamp ask">연식 확인</b>' : '';
const said = (x) => `<a class="said" href="${gen(x.v.slug)}">AI ${x.v.ais}곳이 권함</a>`;

export function tag(x, link) {
  const c = x.c, nx = c.next && byId[c.next];
  return `<li class="tag">${stamp(c)}<h3><a href="${link(c)}">${esc(c.name)}</a></h3>
<p class="yr">${when(c)}${c.kg ? `, ${c.kg}kg` : ''}</p>
<p class="won">${c.won ? `<b>${c.won}</b>만 원부터<small>출시 때 가격</small>` : '<small>가격은 아래에서 확인해</small>'}</p>
<ul>${nx ? `<li>신형은 ${esc(nx.name)}, ${when(nx)}. 싸게 살 때만 골라.</li>` : ''}${c.line ? `<li>${esc(c.line)}</li>` : ''}${x.r.but.map((b) => `<li>${esc(b)}.</li>`).join('')}${c.tip ? `<li>${esc(c.tip)}</li>` : ''}</ul>
${said(x)}${shops(c)}</li>`;
}

export function answer(need, data, link) {
  if (!need.uses.length) return '<p class="big">뭐 할 건지부터 말해 줘.</p><p>위에서 고르거나 “과제랑 롤, 100만 원”처럼 적으면 돼.</p>';
  const s = spec(need), p = pick(need, data), us = need.uses.map((u) => useById[u]);
  const loose = !p.yes.length && need.light ? pick({ ...need, light: false }, data).yes : [];
  const yes = p.yes.slice(0, 3), no = p.no.slice(0, 5);
  return `<div class="spec"><h2>이 정도면 돼</h2><dl><div><dt>메모리</dt><dd>${s.comfy > s.ram ? `${s.ram}GB, 편하게 쓰려면 ${s.comfy}GB` : `${s.ram}GB`}</dd></div><div><dt>그래픽</dt><dd>${GPU[s.gpu]}</dd></div>${s.win ? '<div><dt>운영체제</dt><dd>윈도우. 맥은 빼</dd></div>' : ''}${need.light ? '<div><dt>무게</dt><dd>1.5kg 이하</dd></div>' : ''}${need.budget ? `<div><dt>예산</dt><dd>${need.budget}만 원</dd></div>` : ''}</dl>
<ul class="why">${us.map((u) => `<li><b>${u.name}</b> ${esc(u.say)}${u.src ? ` <a href="${u.src}">${u.src.includes('graitec') ? '사양 안내' : '공식 사양'}</a>` : ''}</li>`).join('')}</ul></div>
<h2>AI가 권한 것 중에 고르면</h2>${yes.length ? `<ol class="tags">${yes.map((x) => tag(x, link)).join('')}</ol>` : '<p class="big">딱 맞는 게 없어.</p><p>AI가 권한 제품 중에는 조건에 다 맞는 게 없었어. 조건을 하나 풀어 봐.</p>'}${loose.length ? `<h3 class="alt">무게를 포기하면 이건 돼</h3><ol class="tags">${loose.slice(0, 3).map((x) => tag(x, link)).join('')}</ol>` : ''}
${need.budget && need.budget < 120 ? '<p class="note">요즘 노트북 값이 많이 올라서 이 예산이면 중고가 나을 수 있어. 마음에 드는 글을 찾으면 아래에 붙여 넣어 봐.</p>' : ''}
${no.length ? `<h2>AI는 권했는데 내가 뺀 것</h2><ul class="cut">${no.map((x) => `<li><a href="${link(x.c)}"><s>${esc(x.c.name)}</s></a><span>${esc(x.r.no[0])}.</span></li>`).join('')}</ul>` : ''}
<p class="src">고른 근거: ${p.slugs.map((g) => { const t = data.questions.find((x) => x.slug === g); return t ? `<a href="${ask(g)}">“${esc(t.text)}”</a>` : ''; }).filter(Boolean).join(', ')}에 AI 6곳이 최근 4주 동안 한 답. 출처: GenRank.com, ${data.week} 주</p>`;
}

export function finding(data) {
  const f = data.found, pct = Math.round((f.vague / f.all) * 100);
  return `<h2>AI한테 물으면 이름만 알려 줘</h2>
<p class="big">AI가 권한 노트북 이름 ${f.all.toLocaleString()}번 중 <b>${f.vague.toLocaleString()}번(${pct}%)</b>은 이름만으로 몇 년식인지 알 수 없었어.</p>
<div class="bar" role="img" aria-label="연식을 알 수 없는 이름 ${pct}%"><i style="width:${pct}%"></i></div>
<p>그 이름 그대로 중고나라에 검색하면 몇 년 치가 섞여 나와. 그래서 연식부터 봐야 해.</p>
<table><caption>연식이 안 보이는데 많이 권한 이름</caption><thead><tr><th>AI가 부른 이름</th><th>권한 횟수</th></tr></thead><tbody>${f.top.map((t) => `<tr><td><a href="${gen(t.slug)}">${esc(t.name)}</a></td><td>${t.n}번, AI ${t.ais}곳</td></tr>`).join('')}</tbody></table>
<p class="src">GenRank.com 노트북 질문 ${data.questions.length}개, ${data.week} 주까지 4주. GenRank가 정리한 제품 이름을 기준으로 셌고, AI가 답 본문에 연식을 따로 적었을 수는 있어.</p>`;
}

const HEAD = { ok: '이 정도면 괜찮아', ask: '물어보고 결정해', no: '이건 하지 마', empty: '사양이 안 보여' };
export function verdict(l, j) {
  if (j.level === 'empty') return `<p class="stampbig ask">${HEAD.empty}</p><p>글에 CPU나 메모리가 없어. 판매자한테 이것부터 물어봐.</p>${asks(j)}`;
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v ? esc(v) : '<em>글에 없음</em>'}</dd></div>`;
  return `<p class="stampbig ${j.level}">${HEAD[j.level]}</p>
<dl class="read">${row('CPU', l.cpu?.name)}${row('그래픽', l.gpu?.name ?? (l.cpu?.mac ? '애플 내장' : ''))}${row('메모리', l.ram && l.ram + 'GB')}${row('저장 공간', l.ssd)}${row('가격', l.won && l.won + '만 원')}</dl>
${j.bad.length ? `<h3>걸리는 점</h3><ul class="bad">${j.bad.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${j.good.length ? `<h3>참고할 점</h3><ul>${j.good.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}${asks(j)}`;
}
const asks = (j) => `<h3>판매자한테 이렇게 보내</h3><pre id="msg">안녕하세요, 글 보고 연락드려요.\n${j.ask.map((a) => '- ' + esc(a)).join('\n')}</pre><button id="copy" type="button">질문 복사</button>`;

// 제품 한 개 페이지의 본문
export function modelPage(c, data, v) {
  const nx = c.next && byId[c.next];
  const fits = USES.map((u) => ({ u, r: check(c, { uses: [u.id] }) }));
  return `<article><p class="crumb"><a href="../../">형, 이거 사도 돼?</a></p>${stamp(c)}<h1>${esc(c.name)}, 사도 돼?</h1>
<p class="big">${c.line ? esc(c.line) : `${when(c)}된 제품이야.${nx ? ` 신형은 ${esc(nx.name)}, ${when(nx)}. 그러니 싸게 살 때만 골라.` : ''}`}</p>${c.tip ? `<p>${esc(c.tip)}</p>` : ''}
<dl class="read"><div><dt>메모리</dt><dd>${c.ram ? `${c.ram}GB${c.fixed ? ', 못 늘림' : '부터'}` : '구성마다 다름'}</dd></div><div><dt>그래픽</dt><dd>${c.mac ? '애플 내장' : c.gpuMax ? '연식마다 다름' : c.gpu < 2 ? '내장' : c.gpu === 2 ? 'RTX 3050급부터' : c.gpu === 3 ? 'RTX 4050급부터' : c.gpu === 4 ? 'RTX 5050급부터' : 'RTX 5060부터'}</dd></div>${c.kg ? `<div><dt>무게</dt><dd>${c.kg}kg부터</dd></div>` : ''}${c.won ? `<div><dt>출시 때 가격</dt><dd>${c.won}만 원부터</dd></div>` : ''}</dl>
<h2>뭐 하는 데 되나</h2><table><tbody>${fits.map(({ u, r }) => `<tr><th scope="row"><a href="../../u/${u.id}/">${u.name}</a></th><td>${r.ok ? (r.but.length ? '돼. ' + esc(r.but[0]) + '.' : '돼.') : `<b>안 맞아.</b> ${esc(r.no[0])}.`}</td></tr>`).join('')}</tbody></table>
<h2>AI는 얼마나 권했나</h2><p>${v.n ? `노트북 질문 ${data.questions.length}개에서 AI ${v.ais}곳이 적어도 ${v.n}번 권했어. <a href="${gen(v.slug)}">GenRank에서 보기</a>` : '이번 주까지 4주 동안은 권한 AI가 없었어.'}</p>${shops(c)}
<p class="src">사양 출처: <a href="${encodeURI(c.src)}">${new URL(c.src).hostname}</a>. AI 추천 출처: GenRank.com, ${data.week} 주</p></article>`;
}
export { readNeed, NOW };
