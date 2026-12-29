import { USES, judge, readListing, readNeed } from './brain.mjs';
import { answer, verdict } from './view.mjs';

const $ = (s) => document.querySelector(s);
const boot = JSON.parse($('#data').textContent), { data, root } = boot;
const link = (c) => `${root}m/${c.id}/`;
let need = boot.need;
const chips = () => document.querySelectorAll('#uses button').forEach((b) => b.setAttribute('aria-pressed', need.uses.includes(b.dataset.u)));
function draw(scroll) {
  chips();
  $('#out').innerHTML = answer(need, data, link);
  const p = new URLSearchParams(); if (need.uses.length) p.set('u', need.uses.join(',')); if (need.budget) p.set('b', need.budget); if (need.light) p.set('l', 1);
  try { history.replaceState(null, '', p.size ? `?${p}` : location.pathname); } catch { /* 미리보기에서는 주소를 못 바꾼다 */ }
  if ($('#ad').value.trim()) look();
  if (scroll) $('#out').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
function look() {
  const t = $('#ad').value.trim();
  if (!t) { $('#seen').innerHTML = '<p class="err">판매 글을 먼저 붙여 넣어 줘.</p>'; return; }
  const l = readListing(t);
  $('#seen').innerHTML = verdict(l, judge(l, need));
}
$('#need').addEventListener('submit', (e) => {
  e.preventDefault(); const r = readNeed($('#say').value);
  need = r; $('#miss').textContent = r.uses.length ? '' : '뭐 할 건지 못 알아들었어. 아래에서 골라 줘.'; draw(r.uses.length > 0);
});
$('#uses').addEventListener('click', (e) => {
  const u = e.target.dataset?.u; if (!u) return;
  need = { ...need, uses: need.uses.includes(u) ? need.uses.filter((x) => x !== u) : [...need.uses, u] };
  const names = USES.filter((x) => need.uses.includes(x.id)).map((x) => x.name);
  $('#say').value = [names.join(', '), need.budget && `${need.budget}만 원`, need.light && '가벼운 걸로'].filter(Boolean).join(', ');
  $('#miss').textContent = ''; draw(false);
});
$('#look').addEventListener('click', look);
$('#sample').addEventListener('click', () => { $('#ad').value = '삼성 갤럭시북4 팝니다. i5-1335U / 16GB / SSD 256GB\n2024년 구매, 생활기스 조금 있어요. 85만원, 택배만 가능합니다.'; look(); });
document.addEventListener('click', async (e) => {
  if (e.target.id !== 'copy') return;
  try { await navigator.clipboard.writeText($('#msg').textContent); e.target.textContent = '복사했어'; }
  catch { const s = getSelection(); s.selectAllChildren($('#msg')); e.target.textContent = '글을 선택했어. 직접 복사해 줘'; }
});
const p = new URLSearchParams(location.search);
if (p.get('u')) {
  const b = +p.get('b');
  need = { uses: p.get('u').split(',').filter((x) => USES.some((u) => u.id === x)), budget: b > 0 && b < 1000 ? b : null, light: p.has('l') };
  $('#say').value = [USES.filter((x) => need.uses.includes(x.id)).map((x) => x.name).join(', '), need.budget && `${need.budget}만 원`, need.light && '가벼운 걸로'].filter(Boolean).join(', ');
  draw(false);
} else chips();
