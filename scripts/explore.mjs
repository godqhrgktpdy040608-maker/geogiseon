import { readFile } from 'node:fs/promises';
import { client } from './genrank.mjs';
import { gpu } from '../src/brain.mjs';
const get = client(), now = JSON.parse(await readFile('data/genrank.json', 'utf8')).week;
const T = { 끼우기: /끼우|끼워|장착|슬롯|걸쇠|나사|꽂|조립 방법/, 케이스: /케이스/, 모델차이: /(제조사|브랜드|모델|제품)(별|마다|에 따라)[^.]{0,40}(길이|크기|두께|다르|달라)/, 파워: /파워|W급|와트|전원/, 팬: /[23]팬|[23]개의? 팬/, 재기: /(재|측정|확인)[^.]{0,20}(길이|공간|크기)|(길이|공간|크기)[^.]{0,20}(재|측정|확인)/, CPU: /병목|CPU/, 가격: /만 ?원|\d{3},\d{3}원/ };
const n = {}; let all = 0; const out = [];
for (let i = 0; i < 10; i++) {
  const week = new Date(Date.parse(now) - i * 6048e5).toISOString().slice(0, 10), r = await get('/questions/graphics-cards-offer-value-gamers-ko/results', { language: 'ko', week });
  for (const a of (r.responses ?? []).filter((x) => x.response_text && (x.entities ?? []).some((e) => gpu(e.name)))) {
    all++; const t = a.response_text.replace(/\(https?:[^)]*\)/g, '').replace(/\s+/g, ' ');
    for (const [k, re] of Object.entries(T)) { const m = t.match(re); if (!m) continue; n[k] = (n[k] ?? 0) + 1; if (['끼우기', '모델차이', '재기', '케이스'].includes(k)) out.push(`${k} | ${week} ${a.model_id} | ${t.slice(Math.max(0, m.index - 50), m.index + 70)}`); }
  }
  await new Promise((ok) => setTimeout(ok, 2100));
}
console.log(all, JSON.stringify(n)); console.log(out.sort().join('\n'));
