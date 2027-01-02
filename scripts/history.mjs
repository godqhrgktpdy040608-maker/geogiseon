// 주마다 AI가 무엇을 권했는지 표로 쌓는다. 빠진 주만 받는다. 답 원문은 저장하지 않고, 구형을 권한 대목만 160자까지 근거로 남긴다.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { byId, find } from '../src/catalog.mjs';
import { FORM_Q, USES, cpu, gpu } from '../src/brain.mjs';
import { NEWER, excerpt, told } from '../src/pen.mjs';
import { CASE, HOW, LEN } from '../src/fit.mjs';
import { client } from './genrank.mjs';

export { told };
const PART = FORM_Q.part,
  DEVICE = [...new Set([...USES.flatMap((u) => u.q), ...FORM_Q.mini, ...FORM_Q.aio])];
const VER = 4,
  KEEP = 26,
  FIRST = 10,
  FILE = 'data/history.json';
// 신형이 나온 달의 다음 달부터 구형으로 본다. 출시 달을 모르는 제품은 세지 않는다.
export const isOld = (c, week) => {
  const nx = c?.next && byId[c.next];
  return !!(nx && NEWER[c.id] && nx.out?.length > 4 && nx.out < week.slice(0, 7));
};
// 그래픽카드를 권한 답이 그 카드의 길이를 숫자로 적었는지 본다. 기준(LEN)은 src/fit.mjs에 있다.
const GPU_Q = FORM_Q.part[0];
const token = (name) => gpu(name)?.name ?? cpu(name)?.name ?? null;

export function digest(week, results) {
  const w = { week, asked: {}, part: {}, item: {}, old: [], size: [] };
  for (const r of results) {
    const part = PART.includes(r.question.slug);
    for (const a of (r.responses ?? []).filter((x) => x.response_text)) {
      const m = a.model_id;
      (w.asked[m] ??= [0, 0])[part ? 1 : 0]++;
      const put = (box, k) => {
        if (k && !(box[k] ??= []).includes(m)) box[k].push(m);
      };
      if (r.question.slug === GPU_Q && (a.entities ?? []).some((e) => gpu(e.name))) {
        const t = a.response_text.replace(/\s+/g, ' '),
          i = t.search(LEN);
        w.size.push({
          m,
          ...(CASE.test(t) && { c: 1 }),
          ...(HOW.test(t) && { h: t.slice(Math.max(0, t.search(HOW) - 60), t.search(HOW) + 60).trim() }),
          ...(i >= 0 && { s: t.slice(Math.max(0, i - 90), i + 70).trim() }),
        });
      }
      for (const e of a.entities ?? []) {
        if (part) {
          put(w.part, token(e.name));
          continue;
        }
        const c = find(e.name);
        put(w.item, c?.id);
        if (isOld(c, week) && !w.old.some((o) => o.q === r.question.slug && o.m === m && o.id === c.id))
          w.old.push({
            q: r.question.slug,
            m,
            id: c.id,
            told: told(c.id, a.response_text),
            s: excerpt(a.response_text, c.id, e.name),
          });
      }
    }
  }
  return w;
}
async function run() {
  const get = client(),
    now = JSON.parse(await readFile('data/genrank.json', 'utf8')).week;
  const past = await readFile(FILE, 'utf8')
    .then(JSON.parse)
    .catch(() => ({ models: {}, weeks: [] }));
  const span = past.v === VER && past.weeks.length && past.weeks.every((w) => w.old.every((o) => o.s !== undefined)) ? 4 : FIRST,
    want = Array.from({ length: span }, (_, i) => new Date(Date.parse(now) - i * 7 * 864e5).toISOString().slice(0, 10)).filter(
      (d) => !past.weeks.some((w) => w.week === d && past.v === VER && w.old.every((o) => o.s !== undefined)),
    );
  for (const week of want) {
    const results = [];
    for (const slug of [...DEVICE, ...PART]) {
      const r = await get(`/questions/${slug}/results`, { language: 'ko', week });
      for (const m of r.models ?? []) past.models[m.model_id] = m.name;
      results.push(r);
      await new Promise((ok) => setTimeout(ok, 2100)); // 분당 30번을 넘지 않게
    }
    const w = digest(week, results);
    if (Object.keys(w.asked).length) past.weeks = [...past.weeks.filter((x) => x.week !== week), w];
  }
  past.v = VER; // 대목을 떼는 방법이 바뀌면 VER를 올려 다시 받는다
  past.weeks.sort((a, b) => (a.week < b.week ? 1 : -1));
  past.weeks.length = Math.min(past.weeks.length, KEEP);
  await mkdir('data', { recursive: true });
  await writeFile(FILE, JSON.stringify(past));
  console.log(
    past.weeks
      .map(
        (w) =>
          `${w.week} 답 ${Object.values(w.asked)
            .flat()
            .reduce((a, b) => a + b, 0)} 구형 ${w.old.length}`,
      )
      .join('\n'),
  );
}
if (process.argv[1]?.endsWith('history.mjs'))
  await run().catch((e) => {
    console.log(`::warning::지난 기록을 받지 못했습니다. ${e.message}`);
  });
