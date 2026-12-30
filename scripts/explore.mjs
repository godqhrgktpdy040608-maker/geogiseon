import { client } from './genrank.mjs';
import { byId, find, NOT_LAPTOP } from '../src/catalog.mjs';
const get = client(), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const Q = ['electronics-computers-best-general','budget-laptops-strong-performance-ko','electronics-computers-best-general-2','laptops-everyday-productivity-ko','laptops-software-development-ko','electronics-computers-best-general-4','electronics-computers-best-general-3','graphics-cards-offer-value-gamers-ko','electronics-gaming-best-general-3'];
const { questions } = await get('/categories/products-electronics-computers/questions', { language: 'ko' });
console.log(questions.filter((q) => Q.includes(q.slug)).map((q) => [q.slug, q.first_measured_week, q.weeks_measured].join(' ')).join('\n'));
const weeks = Array.from({ length: 10 }, (_, i) => new Date(Date.UTC(2026, 11, 27 - 7 * i)).toISOString().slice(0, 10));
const NEW = { 'galaxybook6': /북 ?6|book ?6/i, 'galaxybook6-pro': /북 ?6|book ?6/i, 'macbook-air-m5': /M5/, 'loq-15ahp11': /AHP11/i, 'mac-mini-m6': /M6/, 'imac-m6': /M6/ };
const W = /구형|이전 ?세대|전 ?세대|지난 ?세대|전작|구세대|신형|최신 ?세대|후속|신모델|단종|이월/;
const R = { used: /중고|리퍼/, year: /20(2\d)년/, old: W, price: /\d+\s*만\s*원|\d,\d{3}\s*원|₩/, ram: /\d+ ?GB/i, build: /조립/, soldered: /온보드|납땜|교체 ?불가|업그레이드 ?불가|확장 ?불가|늘릴 수 없/, ask: /예산|용도를? ?알려|알려 ?주시면/ };
const tot = {}, oldCases = [], prod = {};
let empty = 0;
for (const w of weeks) for (const slug of Q) {
  let r; try { r = await get(`/questions/${slug}/results`, { language: 'ko', week: w }); } catch (e) { console.log('x', w, slug, e.message); await sleep(2100); continue; }
  for (const a of r.responses ?? []) {
    if (!a.response_text) { empty++; continue; }
    const t = (tot[slug] ??= { n: 0, len: 0 }); t.n++; t.len += a.response_text.length;
    for (const [k, re] of Object.entries(R)) t[k] = (t[k] ?? 0) + re.test(a.response_text);
    const seen = new Set();
    for (const e of a.entities ?? []) {
      (prod[slug + '|' + a.model_id] ??= {})[e.name] = ((prod[slug + '|' + a.model_id])[e.name] ?? 0) + 1;
      const c = find(e.name); if (!c?.next || seen.has(c.id)) continue; const nx = byId[c.next]; if (nx.out.length > 4 && nx.out > w.slice(0, 7)) continue; seen.add(c.id);
      oldCases.push([w, a.model_id.split('/')[1], c.id, NEW[c.next].test(a.response_text) ? 'NAMED' : W.test(a.response_text) ? 'WORD' : 'NONE', slug.slice(-22)]);
    }
  }
  await sleep(2100);
}
console.log('empty', empty); console.log(JSON.stringify(tot));
const cnt = {}; for (const c of oldCases) for (const k of [c[3], c[1] + ' ' + c[3], c[2] + ' ' + c[3], c[0] + ' ' + c[3]]) cnt[k] = (cnt[k] ?? 0) + 1;
console.log(oldCases.length, JSON.stringify(cnt, null, 0));
for (const [k, o] of Object.entries(prod)) { const v = Object.values(o); console.log(k, 'names', v.length, 'once', v.filter((x) => x === 1).length, 'top', Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x.join(':')).join(', ')); }
