// 컴퓨터 분야 질문과 그래픽카드, 게임용 CPU 질문의 답에서 제품 이름과 횟수만 모은다. 답 원문은 저장하지 않는다.
import { mkdir, writeFile } from 'node:fs/promises';
import { client } from './genrank.mjs';

const CATEGORIES = { 'products-electronics-computers': () => true, 'products-electronics-gaming': (q) => /그래픽카드|CPU/i.test(q.text) };
const get = client();
const { models } = await get('/models', { language: 'ko' });
const live = [];
for (const [key, want] of Object.entries(CATEGORIES)) {
  const { questions } = await get(`/categories/${key}/questions`, { language: 'ko' });
  live.push(...questions.filter((q) => q.status === 'active' && !q.region_id && want(q)));
}
const { results } = await get('/questions/results', { language: 'ko', slugs: live.map((q) => q.slug).join(',') });

const out = { fetchedAt: new Date().toISOString(), week: null, models: models.map((m) => ({ id: m.model_id, name: m.name })), questions: [] };
for (const r of results) {
  if (r.week_start && (!out.week || r.week_start > out.week)) out.week = r.week_start;
  const names = new Map(r.entities.map((e) => [e.id, e]));
  const items = new Map();
  for (const c of r.cells_4w?.cells ?? []) {
    if (!c.mentions || !names.has(c.entity_id)) continue;
    const e = names.get(c.entity_id);
    const row = items.get(e.id) ?? { slug: e.slug, name: e.name, by: {} };
    row.by[c.model_id] = [c.mentions, c.trials];
    items.set(e.id, row);
  }
  const answers = (r.responses ?? []).filter((a) => a.response_text);
  out.questions.push({ slug: r.question.slug, text: r.question.text, answers: answers.length, items: [...items.values()] });
}
if (!out.questions.some((q) => q.items.length)) throw new Error('제품이 하나도 없습니다. 응답 모양을 확인하세요.');
await mkdir('data', { recursive: true });
await writeFile('data/genrank.json', JSON.stringify(out, null, 1));
console.log(out.week, out.questions.map((q) => `${q.text} ${q.items.length}`).join(' / '));
