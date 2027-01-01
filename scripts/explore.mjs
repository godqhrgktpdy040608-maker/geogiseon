import { client } from './genrank.mjs';
import { gpu } from '../src/brain.mjs';
const get = client(), R = { len: /\d{3} ?mm|\d{2}(\.\d)? ?cm|길이|장착|케이스|슬롯|크기/gi, mm: /\d{3} ?mm|\d{2}(\.\d)? ?cm/gi, psu: /파워|정격|\d{3} ?W\b|전력/gi };
const n = { all: 0, len: 0, mm: 0, psu: 0 }, cards = {}, m = {};
for (let i = 0; i < 10; i++) {
  const week = new Date(Date.parse('2026-12-27') - i * 7 * 864e5).toISOString().slice(0, 10);
  const r = await get('/questions/graphics-cards-offer-value-gamers-ko/results', { language: 'ko', week });
  for (const a of (r.responses ?? []).filter((x) => x.response_text)) {
    const t = a.response_text; n.all++; const k = (m[a.model_id] ??= [0, 0, 0]); k[0]++;
    for (const x of ['len', 'mm', 'psu']) if (t.match(R[x])) n[x]++;
    if (t.match(R.len)) k[1]++; if (t.match(R.psu)) k[2]++;
    for (const x of t.matchAll(R.len)) console.log(week, a.model_id, '|', t.slice(Math.max(0, x.index - 30), x.index + 35).replace(/\s+/g, ' '));
    for (const g of new Set((a.entities ?? []).map((e) => gpu(e.name)?.name).filter(Boolean))) cards[g] = (cards[g] ?? 0) + 1;
  }
  await new Promise((ok) => setTimeout(ok, 2100));
}
console.log(JSON.stringify({ n, m, cards }));
