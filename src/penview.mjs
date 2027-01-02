// 빨간펜 화면: AI가 한 말 위에 동그라미를 치고, 그 아래에 손글씨로 고칠 말을 적는다.
import { byId } from './catalog.mjs';
import { useById } from './brain.mjs';
import { askAgain, instead, mark } from './pen.mjs';
import { EMPTY } from './states.mjs';
import { ask, esc } from './view.mjs';

export function sheet(r, head = '') {
  let at = 0,
    i = 0;
  const lines = r.text
    .split('\n')
    .map((line) => {
      const from = at,
        to = at + line.length;
      at = to + 1;
      if (!line.trim()) return '';
      let html = '',
        k = from;
      const notes = [];
      for (const m of r.marks.filter((x) => x.at >= from && x.end <= to)) {
        html += esc(r.text.slice(k, m.at)) + `<mark class="${m.kind}" style="--i:${i++}">${esc(m.text)}</mark>`;
        k = m.end;
        if (!m.again) notes.push(`<li class="${m.kind}">${esc(m.say)}</li>`);
      }
      return `<p>${html}${esc(r.text.slice(k, to))}</p>${notes.length ? `<ul class="hand">${notes.join('')}</ul>` : ''}`;
    })
    .join('');
  return `<div class="sheet">${head}${lines}${r.silent ? '<p class="hand all">신형이 나왔다는 말이 한마디도 없네.</p>' : ''}</div>`;
}
const NONE = { uses: [], forms: [], avoid: [], budget: null };
// 신형 얘기 없이 구형을 권한 실제 답 하나
export function real(row, data, up) {
  const t = data.questions.find((x) => x.slug === row.q);
  return sheet(
    mark(row.s, NONE),
    `<p class="who-said"><b>${esc(row.ai)}</b>가 실제로 한 말. <a href="${ask(row.q)}">“${esc(t?.text ?? row.q)}”</a> ${row.week} 주, GenRank.com</p>`,
  );
}
export const samples = (data) => data.hist.silent.rows.filter((r) => r.s);
export function firstSample(data) {
  const l = samples(data),
    n = l.map(
      (r) =>
        mark(r.s, NONE).first.filter((m) => m.kind === 'old').length * 40 +
        Math.min(r.s.length, 160) +
        (r.week === data.hist.weeks[0] ? 60 : 0),
    );
  return Math.max(0, n.indexOf(Math.max(...n)));
}

// 첫 화면에 올릴 한 장: 고칠 데가 구형 하나뿐인 짧은 답
export function heroSample(data) {
  const l = samples(data),
    ok = (r) => {
      const m = mark(r.s, NONE).marks;
      return m.length === 1 && m[0].kind === 'old' && r.s.length < 130 && /[.요]$/.test(r.s) && !r.s.startsWith('…');
    };
  const i = l.findIndex(ok);
  return i < 0 ? firstSample(data) : i;
}
export const heroSheet = (data, up) => {
  const l = samples(data);
  return l.length
    ? `<aside class="desk" aria-label="AI가 한 말을 형이 고친 예">${real(l[heroSample(data)], data, up)}<a href="#pen">네가 받은 답도 고쳐 줄게</a></aside>`
    : '';
};

export function penBox(data, up) {
  const s = data.hist.silent,
    l = samples(data),
    f = firstSample(data),
    i = f === heroSample(data) && l.length > 1 ? (f + 1) % l.length : f;
  return `<h2>AI가 골라 준 거, 형이 빨간펜 들고 봐 줄게</h2><p class="big">AI는 신형이 나온 걸 잘 말 안 해 줘. ${data.hist.weeks.length}주 동안 구형을 권한 답 <b>${s.all}개 중 ${s.none}개</b>가 그랬어. <a href="${up}old/">${s.none}개 다 보기</a></p>
<div class="duo pen"><div class="paste"><label for="ai">챗GPT나 네이버 AI가 해 준 답</label><textarea id="ai" placeholder="“노트북 추천해 줘”라고 물어서 받은 답을 통째로 붙여 넣어. 구형, 용도에 안 맞는 것, 몇 년식인지 모를 이름에 표시해 줄게."></textarea><div class="acts"><button id="red" type="button">빨간펜으로 고쳐 줘</button></div><p id="penmiss" class="err" role="status"></p></div>
<div id="sheet" aria-live="polite">${l.length ? `${real(l[i], data, up)}<button type="button" class="plain" id="nextai" data-i="${i}">AI가 한 다른 말도 고쳐 보기</button>` : ''}</div></div><div id="fixed" aria-live="polite"></div>`;
}
export function penResult(r, need, data, link) {
  if (!r.first.length) return `<p class="big">${EMPTY.names}</p>`;
  const x = instead(need, data),
    uses = need.uses.map((u) => useById[u].name).join(', '),
    n = r.wrong.length;
  return `<div class="fixed"><div><p class="verdict ${n ? 'no' : 'ok'}">${n ? `고칠 데가 ${n}곳이야` : '고칠 데가 없어. 잘 골라 줬네'}</p><p>${uses ? `${esc(uses)} 할 거라고 보고 고쳤어. 다르면 맨 위에서 용도를 바꿔 줘.` : '맨 위에서 용도를 고르면 용도에 맞는지도 봐 줄게.'}</p>
${x && (x.lap || x.build) ? `<h3>나라면 이걸 봐</h3><ul>${x.build ? `<li><a href="#out">조립 PC, ${esc(x.build.name)}</a> ${x.build.won}만 원 정도</li>` : ''}${x.lap ? `<li><a href="${link(x.lap.c)}">${esc(x.lap.c.name)}</a> AI ${x.lap.v.ais}곳이 추천</li>` : ''}</ul>` : ''}<button type="button" id="penpic">고친 답 그림으로 보내기</button></div>
<div><h3>AI한테 이렇게 다시 물어봐</h3><pre id="re">${esc(askAgain(r, need))}</pre><button type="button" class="plain" id="recopy">질문 복사</button></div></div>`;
}
// 친구에게 보내는 그림 속의 고칠 말들
export function penSvg(r) {
  const wrap = (t, n) => {
    const out = [''];
    for (const w of t.split(' ')) {
      if ((out.at(-1) + w).length > n && out.at(-1)) out.push('');
      out[out.length - 1] += `${w} `;
    }
    return out;
  };
  // 두 줄에 들어가는 문장까지만 적는다
  const brief = (t) => {
    const s = t.split(/(?<=\.) /);
    let k = s.length;
    while (k > 1 && wrap(s.slice(0, k).join(' '), 30).length > 2) k--;
    return wrap(s.slice(0, k).join(' '), 30).slice(0, 2);
  };
  return `<svg viewBox="0 0 1000 1000">${(r.wrong.length ? r.wrong : r.first)
    .slice(0, 4)
    .map((m, i) => {
      const y = 100 + i * 235,
        w = Math.min(
          900,
          [...m.name].reduce((a, c) => a + (/[가-힣]/.test(c) ? 50 : 33), 0),
        );
      return `<text x="50" y="${y}" font-size="52" font-weight="700" fill="#fff">${esc(m.name)}</text><ellipse cx="${50 + w / 2}" cy="${y - 18}" rx="${w / 2 + 42}" ry="48" fill="none" stroke="#ff7a45" stroke-width="6" transform="rotate(-1.5 ${50 + w / 2} ${y - 18})"/>${brief(
        m.say,
      )
        .map((t, k) => `<text x="50" y="${y + 74 + k * 46}" font-size="35" fill="#ff9a6e">${esc(t.trim())}</text>`)
        .join('')}`;
    })
    .join('')}</svg>`;
}
