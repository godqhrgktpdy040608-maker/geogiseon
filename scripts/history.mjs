// 주마다 AI가 무엇을 권했는지 표로 쌓는다. 빠진 주만 받는다. 답 원문은 읽기만 하고 저장하지 않는다.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { byId, find } from '../src/catalog.mjs';
import { FORM_Q, USES, cpu, gpu } from '../src/brain.mjs';
import { client } from './genrank.mjs';

const PART = FORM_Q.part, DEVICE = [...new Set([...USES.flatMap((u) => u.q), ...FORM_Q.mini, ...FORM_Q.aio])];
const KEEP = 26, FIRST = 10, FILE = 'data/history.json';
// 신형 이름이나 신형을 떠올리게 하는 말이 답에 하나라도 있으면 "말해 줬다"로 친다.
const NEWER = { galaxybook4: /(북|book) ?[56]/i, galaxybook5: /(북|book) ?6/i, 'galaxybook5-pro': /(북|book) ?6/i, 'macbook-air-m3': /\bM[456]\b/, 'macbook-air-m4': /\bM[56]\b/, 'mac-mini-m4': /\bM[56]\b/, 'imac-m4': /\bM[56]\b/ };
const HINT = /신형|신모델|신제품|후속|차세대|구형|구세대|전작|단종|이월|재고|작년|지난해|(이전|전|지난|직전) ?(세대|모델|버전)|최신 ?(모델|세대|형|버전)|새로 ?나온/;
export const told = (id, text) => NEWER[id].test(text) || HINT.test(text);
// 신형이 나온 달의 다음 달부터 구형으로 본다. 출시 달을 모르는 제품은 세지 않는다.
export const isOld = (c, week) => { const nx = c?.next && byId[c.next]; return !!(nx && NEWER[c.id] && nx.out?.length > 4 && nx.out < week.slice(0, 7)); };
const token = (name) => gpu(name)?.name ?? cpu(name)?.name ?? null;

export function digest(week, results) {
  const w = { week, asked: {}, part: {}, item: {}, old: [] };
  for (const r of results) {
    const part = PART.includes(r.question.slug);
    for (const a of (r.responses ?? []).filter((x) => x.response_text)) {
      const m = a.model_id; (w.asked[m] ??= [0, 0])[part ? 1 : 0]++;
      const put = (box, k) => { if (k && !(box[k] ??= []).includes(m)) box[k].push(m); };
      for (const e of a.entities ?? []) {
        if (part) { put(w.part, token(e.name)); continue; }
        const c = find(e.name); put(w.item, c?.id);
        if (isOld(c, week) && !w.old.some((o) => o.q === r.question.slug && o.m === m && o.id === c.id)) w.old.push({ q: r.question.slug, m, id: c.id, told: told(c.id, a.response_text) });
      }
    }
  }
  return w;
}
async function run() {
  const get = client(), now = JSON.parse(await readFile('data/genrank.json', 'utf8')).week;
  const past = await readFile(FILE, 'utf8').then(JSON.parse).catch(() => ({ models: {}, weeks: [] }));
  const span = past.weeks.length ? 4 : FIRST, want = Array.from({ length: span }, (_, i) => new Date(Date.parse(now) - i * 7 * 864e5).toISOString().slice(0, 10)).filter((d) => !past.weeks.some((w) => w.week === d));
  for (const week of want) {
    const results = [];
    for (const slug of [...DEVICE, ...PART]) {
      const r = await get(`/questions/${slug}/results`, { language: 'ko', week });
      for (const m of r.models ?? []) past.models[m.model_id] = m.name;
      results.push(r); await new Promise((ok) => setTimeout(ok, 2100)); // 분당 30번을 넘지 않게
    }
    const w = digest(week, results); if (Object.keys(w.asked).length) past.weeks.push(w);
  }
  past.weeks.sort((a, b) => (a.week < b.week ? 1 : -1)); past.weeks.length = Math.min(past.weeks.length, KEEP);
  await mkdir('data', { recursive: true }); await writeFile(FILE, JSON.stringify(past));
  console.log(past.weeks.map((w) => `${w.week} 답 ${Object.values(w.asked).flat().reduce((a, b) => a + b, 0)} 구형 ${w.old.length}`).join('\n'));
}
if (process.argv[1]?.endsWith('history.mjs')) await run().catch((e) => { console.log(`::warning::지난 기록을 받지 못했습니다. ${e.message}`); });
