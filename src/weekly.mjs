import { told } from './pen.mjs';
import { sentence } from './fit.mjs';
// 주마다 쌓은 기록(data/history.json)에서 보여 줄 것을 뽑는다.
const KO = {
  'serpapi/naver-ai-overview': '네이버 AI 브리핑',
  'serpapi/naver-ai-mode': '네이버 AI 탭',
  'serpapi/bing-copilot': '마이크로소프트 코파일럿',
  'serpapi/google-ai-mode': 'Google AI 모드',
  'google/gemini-3.6-flash': 'Gemini 3.6 Flash',
};
const union = (a = [], b = []) => [...new Set([...a, ...b])];
const LONG = { '코어 울트라 7 270': '코어 울트라 7 270K Plus', '코어 울트라 5 250': '코어 울트라 5 250K Plus' };

// 브라우저로 보낼 작은 표. weeks는 최근 주부터.
export function shrink(h, models) {
  const name = (id) => KO[id] ?? models.find((m) => m.id === id)?.name ?? h.models[id] ?? id;
  const part = {},
    item = {};
  h.weeks.forEach((w, i) => {
    const tidy = {};
    // "라이젠 9600X"처럼 5, 7을 빼고 적은 이름은 원래 이름에 합친다
    for (const [k, v] of Object.entries(w.part)) {
      const m = k.match(/^라이젠 (\d{4}\w*)$/),
        full = m && ['5', '7', '9'].map((n) => `라이젠 ${n} ${m[1]}`).find((x) => h.weeks.some((y) => y.part[x]));
      const to = LONG[k] ?? full ?? k;
      tidy[to] = union(tidy[to], v);
    }
    for (const [k, v] of Object.entries(tidy)) (part[k] ??= Array(h.weeks.length).fill(0))[i] = v.length;
    for (const [k, v] of Object.entries(w.item)) (item[k] ??= Array(h.weeks.length).fill(0))[i] = v.length;
  });
  return {
    weeks: h.weeks.map((w) => w.week),
    ais: h.weeks.map((w) => Object.keys(w.asked).length),
    panel: h.weeks.map((w) => Object.keys(w.asked).sort().join()).map((p, i, all) => p === all[i + 1]),
    part,
    item,
    silent: silent(h, name),
    size: size(h, name),
  };
}
// 그래픽카드를 권한 답 가운데 카드 길이를 숫자로 알려 준 답
export function size(h, name = (x) => x) {
  const by = {},
    rows = [];
  for (const w of h.weeks)
    for (const a of w.size ?? []) {
      const b = (by[a.m] ??= { name: name(a.m), all: 0, told: 0 });
      b.all++;
      if (a.s) {
        b.told++;
        rows.push({ week: w.week, ai: name(a.m), s: sentence(a.s) });
      }
    }
  const list = Object.values(by).sort((a, b) => b.told - a.told || b.all - a.all);
  const every = h.weeks.flatMap((w) => w.size ?? []);
  return {
    all: every.length,
    box: every.filter((a) => a.c).length,
    how: every.filter((a) => a.h).length,
    told: rows.length,
    by: list,
    rows,
  };
}
// AI가 구형을 권한 답 가운데 신형이 나왔다는 말이 한마디도 없던 답
export function silent(h, name = (x) => x) {
  const by = {},
    prod = {},
    rows = [];
  for (const w of h.weeks) {
    const ans = {};
    for (const o of w.old) {
      const a = (ans[`${o.q} ${o.m}`] ??= { week: w.week, q: o.q, m: o.m, ids: [], told: false, s: null });
      a.ids.push(o.id);
      a.s ??= o.s ?? null;
      a.told ||= o.told || (!!o.s && told(o.id, o.s));
    }
    for (const a of Object.values(ans)) {
      rows.push(a);
      (by[a.m] ??= [0, 0])[0]++;
      if (!a.told) by[a.m][1]++;
      for (const id of a.ids) {
        (prod[id] ??= [0, 0])[0]++;
        if (!a.told) prod[id][1]++;
      }
    }
  }
  return {
    all: rows.length,
    none: rows.filter((r) => !r.told).length,
    by: Object.entries(by)
      .map(([id, [all, none]]) => ({ name: name(id), all, none }))
      .sort((a, b) => b.none - a.none || b.none / b.all - a.none / a.all),
    prod: Object.entries(prod)
      .map(([id, [all, none]]) => ({ id, all, none }))
      .sort((a, b) => b.none - a.none),
    rows: rows.filter((r) => !r.told).map((r) => ({ week: r.week, q: r.q, ai: name(r.m), ids: r.ids, s: r.s })),
    weeks: h.weeks.map((w) => {
      const l = rows.filter((r) => r.week === w.week);
      return { week: w.week, all: l.length, none: l.filter((r) => !r.told).length };
    }),
  };
}
// i번째 주와 그 앞 주를 견줘 권한 AI 수가 달라진 것. 물어본 AI가 같은 주끼리만 견준다.
export function moves(hist, i = 0) {
  if (!hist.panel[i] || i + 1 >= hist.weeks.length) return [];
  const all = [
    ...Object.entries(hist.part).map(([k, v]) => ({ part: k, now: v[i], was: v[i + 1] })),
    ...Object.entries(hist.item).map(([k, v]) => ({ id: k, now: v[i], was: v[i + 1] })),
  ];
  return all.filter((x) => x.now !== x.was).sort((a, b) => Math.abs(b.now - b.was) - Math.abs(a.now - a.was) || b.now - a.now);
}
export const koWeek = (d) => {
  const [, m, x] = d.split('-').map(Number);
  return `${m}월 ${x}일 주`;
};
