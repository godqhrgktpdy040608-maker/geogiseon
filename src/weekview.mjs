// 매주 월요일에 바뀌는 화면: 첫 화면 소식, 주마다 한 장씩 쌓이는 페이지, AI가 말 안 해 준 신형
import { byId } from './catalog.mjs';
import { FORM_Q, USES } from './brain.mjs';
import { MY_GPU, partSlug } from './fix.mjs';
import { ask, esc, from, when } from './view.mjs';
import { real } from './penview.mjs';
import { koWeek, moves } from './weekly.mjs';

const pct = (s) => Math.round((s.none / s.all) * 100);
const label = (m, up) =>
  m.id
    ? `<a href="${up}m/${m.id}/">${esc(byId[m.id].name)}</a>`
    : MY_GPU.includes(m.part)
      ? `<a href="${up}p/${partSlug(m.part)}/">${esc(m.part)}</a>`
      : `<b>${esc(m.part)}</b>`;
const row = (m, up) =>
  `<li>${label(m, up)}<span class="${m.now > m.was ? 'rise' : 'fall'}">${m.was}곳 → <b>${m.now}곳</b></span></li>`;
const dots = (s) =>
  `<div class="dots" role="img" aria-label="${s.all}개 중 ${s.none}개">${Array.from({ length: s.all }, (_, i) => `<i${i < s.none ? ' class="on"' : ''}></i>`).join('')}</div>`;

// 첫 화면: 이번 주에 바뀐 것
export function news(data, up) {
  const m = moves(data.hist)
    .filter((x) => x.id || MY_GPU.includes(x.part) || /라이젠|울트라/.test(x.part))
    .slice(0, 6);
  return `<h2>이번 주에 바뀐 것</h2><p class="big">AI가 권하는 컴퓨터는 매주 달라져. 월요일마다 달라진 것만 추려 둘게.</p>${m.length ? `<ul class="moves wk">${m.map((x) => row(x, up)).join('')}</ul>` : '<p>지난주와 물어본 AI가 달라서 이번 주는 견주지 않았어.</p>'}<p class="yr">권한 AI 수, GenRank.com ${data.week} 주. <a href="${up}week/">지난주들도 보기</a></p>`;
}

// 주마다 한 장
export function weekPage(i, data, up) {
  const h = data.hist,
    w = h.weeks[i],
    m = moves(h, i),
    upM = m.filter((x) => x.now > x.was).slice(0, 8),
    down = m.filter((x) => x.now < x.was).slice(0, 8),
    all = Object.entries(h.part)
      .filter(([, v]) => v[i] === h.ais[i])
      .map(([k]) => k),
    miss = h.silent.rows.filter((r) => r.week === w);
  const box = (t, l) =>
    `<div><h3>${t}</h3>${l.length ? `<ul class="moves">${l.map((x) => row(x, up)).join('')}</ul>` : '<p>없어.</p>'}</div>`;
  return `<article class="wide"><p class="yr">${w} 주, 매주 월요일 오전 9시에 새로 올라와</p><h1>${koWeek(w)}, AI가 권한 컴퓨터</h1><p class="big">${all.length ? `AI ${h.ais[i]}곳이 다 권한 부품: ${esc(all.join(', '))}.` : `AI ${h.ais[i]}곳이 다 같이 권한 부품은 없었어.`} ${miss.length ? `구형을 권하면서 신형 얘기를 안 한 답은 ${miss.length}개였어.` : ''}</p>
${h.panel[i] ? `<div class="trio two">${box('권한 AI가 늘어난 것', upM)}${box('권한 AI가 줄어든 것', down)}</div>` : '<p class="note">앞 주와 물어본 AI가 달라서 늘고 준 것은 견주지 않았어.</p>'}
${miss.length ? `<h2>신형 얘기 없이 구형을 권한 답</h2>${table(miss, data, up)}` : ''}
<h2>다른 주</h2><p class="weeks">${h.weeks.map((x) => (x === w ? `<b>${x}</b>` : `<a href="${up}week/${x}/">${x}</a>`)).join('')}</p>
<p class="go"><a href="${up}monday.ics">월요일마다 달력에 알림 넣기</a><a href="${up}feed.xml">RSS로 받기</a></p>${from([...new Set(USES.flatMap((u) => u.q)), ...FORM_Q.part], data).replace(`${data.week} 주까지 4주`, `${w} 주`)}</article>`;
}
const table = (rows, data, up) =>
  `<ul class="fits log">${rows
    .map((r) => {
      const t = data.questions.find((x) => x.slug === r.q);
      return `<li><span>${r.week}<br>${esc(r.ai)}</span><span>${r.ids.map((id) => `<a href="${up}m/${id}/">${esc(byId[id].name)}</a> <small>신형 ${esc(byId[byId[id].next].name)}, ${when(byId[byId[id].next])}</small>`).join('<br>')}<br><a class="q" href="${ask(r.q)}">“${esc(t?.text ?? r.q)}”</a></span></li>`;
    })
    .join('')}</ul>`;

// 찾은 사실의 근거를 모두 펼친 페이지
export function oldPage(data, up) {
  const s = data.hist.silent,
    h = data.hist;
  return `<article class="wide"><h1>AI가 말 안 해 준 신형</h1><p class="big">${h.weeks.at(-1)} 주부터 ${h.weeks[0]} 주까지, 신형이 나온 컴퓨터를 권한 AI 답이 ${s.all}개 있었어. 그중 <b>${s.none}개(${pct(s)}%)</b>엔 신형이 나왔다는 말이 없었어.</p>${dots(s)}<p class="note">점 하나가 답 하나야. 주황색이 신형 얘기가 없던 답이야.</p>
<h2>어느 AI에게 물었나</h2><ul class="who">${s.by.map((m) => `<li><b>${esc(m.name)}</b><span class="track"><i style="width:${(m.none / m.all) * 100}%"></i></span><span>${m.all}개 중 ${m.none}개</span></li>`).join('')}</ul>
<h2>어떤 제품이었나</h2><ul class="fits">${s.prod
    .map((p) => {
      const c = byId[p.id],
        n = byId[c.next];
      return `<li><a href="${up}m/${c.id}/">${esc(c.name)}</a><span>${when(c)}. 신형은 <a href="${up}m/${n.id}/">${esc(n.name)}</a>, ${when(n)}. ${p.all}번 권했고 ${p.none}번은 신형 얘기가 없었어.</span></li>`;
    })
    .join('')}</ul>
<h2>어떻게 셌나</h2><ul class="how"><li>GenRank.com API로 노트북, 미니 PC, 일체형 질문 7개의 AI 답을 ${h.weeks.length}주치 읽었어.</li><li>신형이 나온 달의 다음 달부터 구형으로 봤어. 출시 달을 확인한 제품만 셌어.</li><li>답에 신형 이름이 있거나 “신형”, “최신 모델”, “이전 세대”, “재고” 같은 말이 하나라도 있으면 말해 준 것으로 쳤어. 그래서 실제보다 적게 잡혔을 수 있어.</li><li>싸게 사라고 일부러 구형을 권했을 수도 있어. 구형이 나쁜 것도 아니야. 다만 신형이 나온 걸 알아야 값을 제대로 따져.</li><li>GenRank가 발표한 숫자가 아니라 내가 출시일을 겹쳐서 직접 센 거야.</li></ul>
<h2>주마다 센 숫자</h2><table class="tally"><thead><tr><th>주</th><th>구형을 권한 답</th><th>신형 얘기를 한 답</th><th>안 한 답</th></tr></thead><tbody>${s.weeks.map((w) => `<tr><td><a href="${up}week/${w.week}/">${w.week}</a></td><td>${w.all}</td><td>${w.all - w.none}</td><td><b>${w.none}</b></td></tr>`).join('')}</tbody><tfoot><tr><td>합</td><td>${s.all}</td><td>${s.all - s.none}</td><td><b>${s.none}</b></td></tr></tfoot></table>
<h2>AI가 실제로 한 말 ${s.none}개</h2><p>구형을 권한 대목만 짧게 옮기고 빨간펜으로 고쳤어. 질문을 누르면 GenRank에서 답 전체를 볼 수 있어.</p><div class="sheets">${s.rows.map((r) => (r.s ? real(r, data, up) : '')).join('')}</div>${
    s.rows.some((r) => !r.s)
      ? table(
          s.rows.filter((r) => !r.s),
          data,
          up,
        )
      : ''
  }
<p class="go"><a href="${up || './'}">내 용도로 골라 보기</a><a href="${up}#used">중고 글 뜯어보기</a></p><p class="src">출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a>, ${h.weeks.at(-1)} 주부터 ${h.weeks[0]} 주까지. 출시일 출처는 제품마다 적어 뒀어.</p></article>`;
}
