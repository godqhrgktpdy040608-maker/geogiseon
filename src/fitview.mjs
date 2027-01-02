// "폰을 본체에 넣어 보기" 화면: 재는 법, 결과, 길이표
import { partById } from './catalog.mjs';
import { FORM_Q, useById } from './brain.mjs';
import { CARD, ENDS, ROOM, SPARE, best, cm, lineup } from './fit.mjs';
import { WATT, WATT_SRC } from './fix.mjs';
import { PLUG } from './plug.mjs';
import { ask, esc, from, said } from './view.mjs';

const q = encodeURIComponent,
  MAX = 360;
const WORD = { all: '들어가', short: '짧은 모델만 들어가', tight: '빠듯해서 말리고 싶어', no: '안 들어가' };

// 옆판을 뗀 본체를 옆에서 본 그림. 1mm가 1.2칸이라 카드, 폰, 본체의 비율이 실제와 같다.
export function inside(room = 290, len = 197) {
  const k = 1.2,
    R = 452,
    y = 150,
    w = (mm) => mm * k,
    x = (mm) => R - w(mm),
    fan = (cx, r) =>
      `<circle cx="${cx}" cy="${y + 72}" r="${r}" fill="#1b1d20"/><circle cx="${cx}" cy="${y + 72}" r="${r * 0.28}" fill="#6b7078"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${cx} ${y + 72 - r * 0.28}Q${cx + r * 0.5} ${y + 72 - r * 0.6} ${cx + r * 0.3} ${y + 72 - r * 0.94}" stroke="#565b63" stroke-width="5" fill="none" transform="rotate(${i * 40} ${cx} ${y + 72})"/>`).join('')}`;
  const P = 152,
    phone = (at, on) =>
      `<g transform="translate(${x(at + P)} ${y + 28})"><rect width="${w(P)}" height="${w(73)}" rx="13" fill="${on ? '#f2f3f5' : 'none'}" stroke="#f2f3f5" stroke-width="${on ? 0 : 2}" stroke-dasharray="${on ? 0 : '7 6'}"/>${on ? `<rect x="5" y="5" width="${w(P) - 10}" height="${w(73) - 10}" rx="9" fill="#26282c"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${w(P) - 12 - i * 12} ${w(73) - 5}v${i % 5 ? -8 : -15}" stroke="#b9bec5" stroke-width="1.5"/>`).join('')}` : ''}</g>`;
  const line = len - 110;
  return `<svg viewBox="0 0 480 400" role="img" aria-label="옆판을 뗀 본체에 폰을 눕혀 그래픽카드 자리를 재는 그림"><rect x="8" y="8" width="464" height="384" rx="16" fill="#33363b"/><rect x="${x(262)}" y="30" width="${w(244)}" height="330" rx="4" fill="#26332f"/><rect x="${x(190)}" y="52" width="74" height="74" rx="3" fill="#8b9098"/><path d="M${x(70)} 50v82M${x(82)} 50v82M${x(94)} 50v82" stroke="#16181b" stroke-width="8"/>
<rect x="${R}" y="24" width="12" height="352" fill="#a4a9b0"/><path d="M${R} ${y + 6}h12M${R} ${y + 138}h12" stroke="#33363b" stroke-width="3"/><rect x="22" y="40" width="${x(room) - 22}" height="316" rx="6" fill="#4a4e55"/><path d="M${x(room) - 14} 60v276" stroke="#33363b" stroke-width="3" stroke-dasharray="3 12"/>
<rect x="${x(len)}" y="${y}" width="${w(len)}" height="144" rx="8" fill="#6b7078"/>${fan(x(55), 54)}${fan(x(148), 54)}${phone(0, false)}${phone(110, true)}
<path d="M${x(len)} ${y - 26}V${y + 170}" stroke="#ff7a45" stroke-width="5"/><text x="${x(len) + 10}" y="${y - 12}" fill="#ff9a6e" font-size="23" font-weight="700">${cm(len)}</text><text x="${x(110 + line) + 14}" y="${y + 80}" fill="#fff" font-size="19" font-weight="700">카드 끝</text></svg>`;
}
export const heroFit = (data) => {
  const z = data.hist.size;
  return `<aside class="desk case"><a href="#fit">${inside()}<b>그 그래픽카드, 네 본체에 들어가?</b><span>그래픽카드를 권한 AI 답 ${z.all}개 중 길이를 알려 준 건 ${z.told}개, 끼우는 법을 말해 준 건 ${z.how}개야. 사기 전에 폰으로 끼워 봐.</span></a></aside>`;
};

const bar = (r, room) =>
  `<span class="len" style="--s:${(r.size.s[0] / MAX) * 100}%;--l:${(r.size.l[0] / MAX) * 100}%" role="img" aria-label="짧은 모델 ${cm(r.size.s[0])}, 긴 모델 ${cm(r.size.l[0])}, 네 자리 ${cm(room)}"><i></i><i></i></span>`;
export function fitResult(room, need, data, { measured = false, page = 'fit/' } = {}) {
  const rows = lineup(room, need, data),
    b = best(rows),
    uses = need.uses.map((u) => useById[u].name).join(', '),
    n = rows.filter((r) => r.fit === 'all' || r.fit === 'short').length;
  const head = !n
    ? `${cm(room)}면 여기 있는 건 하나도 안 들어가`
    : b
      ? `${esc(b.p.name)}${b.fit === 'short' ? ` 짧은 모델이 들어가` : ' 들어가'}`
      : `들어가는 건 있는데 ${esc(uses)}에는 모자라`;
  const search = b
    ? `${b.p.name} ${b.fit === 'short' ? b.size.s[1].split(' ').slice(0, 2).join(' ') : ''}`.trim()
    : '컴퓨터 케이스 그래픽카드 400mm';
  return `<div class="stair room"><div><p class="verdict ${b ? 'ok' : 'no'}">${head}</p><p>${measured ? '폰으로 잰' : '그래픽카드 자리가'} ${cm(room)}${measured ? ' 기준이야' : '일 때야'}. ${b ? `${uses ? `${esc(uses)}에 되는 것 중 ` : ''}AI가 가장 많이 권한 카드야. ${said(b.v)}` : n ? '용도를 바꾸거나 큰 케이스를 봐.' : '짧은 그래픽카드를 찾거나 케이스를 바꿔야 해.'}</p>
${b ? `<ul class="do"><li><b>길이</b><span>${cm(b.size.s[0])}부터 ${cm(b.size.l[0])}까지 있어</span></li><li><b>사도 되는 길이</b><span>${cm(room - SPARE)}까지</span></li>${WATT[b.p.id] ? `<li><b>파워</b><span>정격 ${WATT[b.p.id]}W 이상 (<a href="${WATT_SRC}">엔비디아</a>)</span></li>` : ''}</ul>` : ''}
${b ? `<button type="button" class="try" data-plug="${esc(b.p.name)}">이 카드, 폰으로 끼워 보기</button>` : ''}<p class="go"><a href="https://search.danawa.com/dsearch.php?query=${q(search)}" target="_blank" rel="noopener">${b ? `${esc(search)} 가격 보기` : '큰 케이스 찾아보기'}</a></p><div class="acts"><button type="button" class="plain" id="keeproom">내 본체로 기억하기</button><button type="button" class="plain" id="fitcopy">사기 전에 물어볼 말 복사</button></div><p id="plugged" role="status"></p><p class="note">진한 막대가 짧은 모델, 연한 막대가 긴 모델, 세로선이 네 본체야. ${cm(SPARE)} 넘게 남는 것만 들어간다고 했어. 두께와 전원선 자리는 따로 봐야 해. AI가 권한 횟수는 성능 순위가 아니야. <a href="${page}">길이마다 출처 보기</a></p></div>
<ol class="lens" style="--room:${Math.min(100, (room / MAX) * 100)}%">${rows.map((r) => `<li class="${r.fit}"><b>${esc(r.p.name)}</b>${bar(r, room)}<span>${WORD[r.fit]}${need.uses.length && !r.ok ? '. 용도엔 모자라' : ''}</span>${said(r.v)}</li>`).join('')}</ol></div>
${from([FORM_Q.part[0]], data)}`;
}
export const askSeller = (room, r) =>
  `${r ? r.p.name : '그래픽카드'} 사려는데 제품 길이가 몇 mm예요? 제 본체 그래픽카드 자리는 ${room}mm라서 ${room - SPARE}mm까지만 들어가요. 두께(슬롯 수)랑 보조전원 단자도 알려 주세요.`;

export function fitBox(room, need, data, up) {
  const z = data.hist.size;
  return `<h2>그래픽카드, 사기 전에 폰으로 끼워 봐</h2><p class="big">${data.hist.weeks.length}주 동안 그래픽카드를 권한 AI 답 ${z.all}개 중 길이를 알려 준 건 <b>${z.told}개</b>, 끼우는 법을 말해 준 건 <b>${z.how}개</b>. 같은 RTX 5060도 19.7cm짜리와 30cm짜리가 있어. <a href="${up}fit/">어떻게 셌는지 보기</a></p>
<div class="duo put"><div class="tear">${inside()}</div><div><div class="onphone"><h3>줄자 없어도 돼</h3><ol class="steps"><li>학생증이나 신용카드로 화면 크기를 맞춰.</li><li>전원 끄고 코드를 뽑은 다음, 옆판을 떼.</li><li>폰을 눕혀 아래쪽 끝을 뒤판에 대고, 막히는 곳까지 선을 끌어.</li><li>들어가는 카드를 골라 주면, 폰을 그 카드처럼 눕혀서 밀어 봐. 딸깍 소리가 나면 끼운 거야.</li></ol><button type="button" id="measure">폰으로 재기</button></div>
<div class="onpc"><h3>재는 건 폰으로 해</h3><img src="${up}fit-qr.svg" width="132" height="132" alt="폰으로 여는 QR 코드" loading="lazy"><p>카메라로 찍으면 폰이 자로 바뀌어. 학생증 한 장만 있으면 돼.</p></div>
<label class="roomin" for="room">길이를 이미 알면 여기서 옮겨 <output id="roomout">${cm(room)}</output></label><input type="range" id="room" min="${ROOM.min}" max="${ROOM.max}" step="5" value="${room}" aria-valuetext="${cm(room)}"></div></div><div id="fits" aria-live="polite">${fitResult(room, need, data, { page: `${up}fit/` })}</div>`;
}
// 기억해 둔 본체에 이번 주 들어가는 것
export function roomNews(m, need, data, link) {
  const rows = lineup(m.mm, { uses: m.uses ?? [] }, data),
    b = best(rows);
  if (!b) return '';
  const was = m.top && partById[m.top],
    h = data.hist.part[b.p.name];
  return `<section><h2>네 본체</h2><ul class="cut keep"><li><a href="${link('fit')}">그래픽카드 자리 ${cm(m.mm)}</a><span>${was && was.id !== b.p.id ? `<b>들어가는 것 중 AI가 가장 많이 권한 카드가 ${esc(was.name)}에서 ${esc(b.p.name)}로 바뀌었어.</b>` : `들어가는 것 중엔 아직 ${esc(b.p.name)}을 가장 많이 권해.`}${h ? ` 이번 주 ${data.hist.ais[0]}곳 중 ${h[0]}곳, 지난주 ${h[1]}곳.` : ''}</span><button type="button" data-plug="${esc(b.p.name)}">카드 왔어. 끼우는 순서 보기</button><button type="button" class="plain" id="unroom">지우기</button></li></ul></section>`;
}

// 폰 화면을 가득 덮는 자. 폰을 왼쪽으로 눕혀서 읽게 글자를 돌려 놓는다.
export const rulerBox = `<div id="ruler" role="dialog" aria-modal="true" aria-label="폰으로 길이 재기" hidden></div>`;
export const cardStep = (left, x, y, err = '') =>
  `<div class="idcard" style="left:${left}px;top:${y}px;width:${x - left}px"><p><b>학생증이나 신용카드를 이 위에 세워서 올려</b>왼쪽은 하얀 선에, 아래는 폰 아래쪽 끝에 맞춰. 케이스를 끼웠으면 케이스 끝에.</p></div><button type="button" class="corner" style="left:${x}px;top:${y}px" aria-label="카드 오른쪽 위 모서리. 화살표 키로도 옮길 수 있어"></button><div class="rtop"><p role="status">${err || '주황 모서리를 카드 오른쪽 위 모서리로 끌어'}</p><button type="button" data-r="set">맞췄어</button><button type="button" data-r="close" class="plain">그만</button></div>`;
export function tapeStep({ cal, base, y, H, mm, card }) {
  const at = (v) => cal.edge - (v - base) * cal.ppm,
    lo = Math.ceil((base + (cal.edge - H) / cal.ppm) / 5) * 5,
    hi = base + cal.edge / cal.ppm,
    t = [];
  for (let v = lo; v <= hi; v += 5)
    t.push(
      `<i class="${v % 50 ? (v % 10 ? '' : 'm') : 'b'}" style="top:${at(v)}px">${v % 50 ? '' : `<span>${v / 10}</span>`}</i>`,
    );
  const r = 45 * cal.ppm,
    fans = Array.from({ length: Math.max(1, Math.floor((card.mm - 8) / 95)) }, (_, i) => 52 + i * 95)
      .map((c) => `<u style="top:${at(c) - r}px;width:${2 * r}px;height:${2 * r}px;margin-left:${-r}px"></u>`)
      .join('');
  return `<div class="body" style="top:${at(card.mm)}px;height:${card.mm * cal.ppm}px"></div><div class="blades">${fans}</div>${t.join('')}${ENDS.filter(
    (e) => e.mm > lo && e.mm < hi - 2,
  )
    .map(
      (e, i) =>
        `<em style="top:${at(e.mm)}px;padding-right:${(i % 3) * 21}px">${esc(e.name)} ${e.k === 's' ? '짧은 것' : '긴 것'}${e.more ? ` 외 ${e.more}` : ''}</em>`,
    )
    .join('')}
<div class="stop" style="top:${y}px" role="slider" tabindex="0" aria-label="막히는 곳" aria-valuemin="${lo}" aria-valuemax="${Math.floor(hi)}" aria-valuenow="${Math.round(mm)}" aria-valuetext="${cm(mm)}"><b>${cm(mm)}</b></div>
<div class="side"><button type="button" data-r="done">여기서 막혀</button><button type="button" data-r="move">안 막혀, 더 밀기</button><button type="button" data-r="close" class="plain">그만</button></div>`;
}
export const tapeSay = (base) =>
  base
    ? '방금 주황 선이 있던 자리에 폰 아래쪽 끝을 대고, 막히는 곳까지 선을 끌어'
    : '폰 아래쪽 끝을 뒤판 안쪽에 대고, 막히는 곳까지 주황 선을 끌어';

// 길이표와 근거 페이지
export function fitPage(data, up) {
  const z = data.hist.size,
    L = ([mm, n, u]) => `<b>${cm(mm)}</b> <a href="${esc(u)}">${esc(n)}</a>`,
    rows = lineup(ROOM.start, { uses: [] }, data).sort((a, b) => a.size.s[0] - b.size.s[0]),
    others = z.by.filter((b) => !b.told);
  return `<article class="wide"><h1>그 그래픽카드, 내 본체에 들어갈까?</h1><p class="big">${data.hist.weeks.at(-1)} 주부터 ${data.hist.weeks[0]} 주까지 AI에게 가성비 그래픽카드를 물은 답 중 카드를 권한 게 ${z.all}개였어. 길이를 숫자로 알려 준 건 <b>${z.told}개</b>고, ${z.by
    .filter((b) => b.told)
    .map((b) => `모두 ${esc(b.name)}`)
    .join(', ')}의 답이야.</p>
<p class="go"><a href="${up}#fit">폰으로 재고 끼워 보기</a></p>
<h2>사라고는 하는데, 넣는 얘기는 안 해</h2><ul class="who">${[
    ['그래픽카드를 권함', z.all],
    ['케이스나 본체 얘기', z.box],
    ['카드 길이', z.told],
    ['끼우는 법', z.how],
  ]
    .map(
      ([k, n]) => `<li><b>${k}</b><span class="track"><i style="width:${(n / z.all) * 100}%"></i></span><span>${n}개</span></li>`,
    )
    .join(
      '',
    )}</ul><p class="note">“걸쇠”, “나사”, “끼우다”, “꽂다”, “옆판”, “정전기”, “설치 방법” 중 하나라도 있으면 끼우는 법을 말한 답으로 쳤어. “장착 길이를 확인하세요”는 길이 얘기라 여기엔 안 넣었어.</p>
<h2>처음이면 이 순서로 끼워</h2><ol class="how nums">${PLUG.map((s) => `<li><b>${s.say}.</b> ${s.why}</li>`).join('')}</ol><p class="note">순서는 <a href="https://www.asus.com/support/faq/1047391/">ASUS 설치 안내</a>를 보고 정리했어. 정전기와 모니터 선 얘기는 처음 하는 사람이 놓치기 쉬워서 보탰어.</p>
<h2>이름은 같은데 길이가 달라</h2><table class="tally lengths"><thead><tr><th>그래픽카드</th><th>확인한 짧은 것</th><th>확인한 긴 것</th><th>차이</th><th>AI 추천</th></tr></thead><tbody>${rows.map((r) => `<tr><td><b>${esc(r.p.name)}</b></td><td>${L(r.size.s)}</td><td>${L(r.size.l)}</td><td>${cm(r.size.l[0] - r.size.s[0])}</td><td>${said(r.v)}</td></tr>`).join('')}</tbody></table><p class="note">제조사 사양과 리뷰에서 확인한 제품만 적었어. 이보다 짧거나 긴 제품이 있을 수 있으니 살 제품의 길이를 꼭 봐.</p>
<h2>길이를 알려 준 답 ${z.told}개</h2><div class="sheets">${z.rows.map((r) => `<blockquote class="sheet"><p class="who-said"><b>${esc(r.ai)}</b>, ${r.week} 주, <a href="${ask(FORM_Q.part[0])}">GenRank 질문 보기</a></p><p>${esc(r.s)}</p></blockquote>`).join('')}</div>
<h2>AI마다 몇 번 알려 줬나</h2><ul class="who">${z.by.map((b) => `<li><b>${esc(b.name)}</b><span class="track"><i style="width:${(b.told / b.all) * 100}%"></i></span><span>${b.all}개 중 ${b.told}개</span></li>`).join('')}</ul>
<h2>어떻게 셌나</h2><ul class="how"><li>GenRank.com API로 “<a href="${ask(FORM_Q.part[0])}">게이머에게 가성비가 가장 좋은 그래픽카드는?</a>”의 답을 ${data.hist.weeks.length}주치 읽었어. 그래픽카드 이름이 하나라도 나온 답만 셌어.</li><li>mm, cm, 밀리미터, 센티미터가 붙은 숫자가 있으면 길이를 알려 준 답으로 쳤어. “300mm 이상”처럼 케이스 기준만 말한 답은 뺐어.</li><li>질문이 길이를 물은 건 아니야. 그래서 AI가 틀렸다는 뜻이 아니라, 사기 전에 네가 따로 재야 한다는 뜻이야.</li><li>GenRank가 발표한 숫자가 아니라 내가 직접 센 거야. 세는 코드는 <a href="https://github.com/godqhrgktpdy040608-maker/geogiseon/blob/main/scripts/history.mjs">scripts/history.mjs</a>에 있어.</li></ul>
<h2>폰으로 재는 법</h2><ul class="how"><li>학생증과 신용카드는 크기가 똑같아(${CARD.w}×${CARD.h}mm). 그걸로 화면의 1mm가 몇 픽셀인지 맞춰.</li><li>카드 아래쪽을 폰 끝에 맞추면 화면 밖 테두리와 케이스 두께까지 같이 빠져.</li><li>손으로 맞추는 거라 몇 mm 틀릴 수 있어. 그래서 1cm 넘게 남는 카드만 들어간다고 말해.</li></ul>${from([FORM_Q.part[0]], data)}</article>`;
}
