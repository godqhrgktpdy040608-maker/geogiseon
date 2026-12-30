import { FORMS, USES, judge, readListing, readNeed } from './brain.mjs';
import { answer, verdict } from './view.mjs';

const $ = (s) => document.querySelector(s);
const boot = JSON.parse($('#data').textContent), { data, root } = boot;
const link = (c) => `${root}m/${c.id}/`;
let need = boot.need;
const words = () => [...FORMS.filter((f) => need.forms.includes(f.id)).map((f) => f.name), ...USES.filter((x) => need.uses.includes(x.id)).map((x) => x.name), ...(need.avoid ?? []).map((b) => `${b === 'mac' ? '맥북' : b} 말고`), need.budget && `${need.budget}만 원`, need.light && '가벼운 걸로'].filter(Boolean).join(', ');
const chips = () => {
  document.querySelectorAll('[data-u]').forEach((b) => b.setAttribute('aria-pressed', need.uses.includes(b.dataset.u)));
  document.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', need.forms.includes(b.dataset.f)));
};
function draw(scroll) {
  chips();
  $('#out').innerHTML = answer(need, data, link);
  const p = new URLSearchParams(), put = (k, v) => v && v.length && p.set(k, v.join(','));
  put('u', need.uses); put('f', need.forms); put('x', need.avoid); if (need.budget) p.set('b', need.budget); if (need.light) p.set('l', 1);
  try { history.replaceState(null, '', p.size ? `?${p}` : location.pathname); } catch { /* 주소를 못 바꾸는 곳에서도 동작한다 */ }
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
$('.pick').addEventListener('click', (e) => {
  const { u, f } = e.target.dataset ?? {}; if (!u && !f) return;
  const flip = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  need = u ? { ...need, uses: flip(need.uses, u) } : { ...need, forms: flip(need.forms, f) };
  $('#say').value = words(); $('#miss').textContent = ''; draw(false);
});
$('#look').addEventListener('click', look);
$('#sample').addEventListener('click', () => { $('#ad').value = '삼성 갤럭시북4 팝니다. i5-1335U / 16GB / SSD 256GB\n2024년 구매, 생활기스 조금 있어요. 85만원, 택배만 가능합니다.'; look(); });
async function copy(btn, text, done) {
  try { await navigator.clipboard.writeText(text); btn.textContent = done; }
  catch { btn.textContent = '복사가 막혔어. 직접 복사해 줘'; }
}
document.addEventListener('click', (e) => {
  if (e.target.id === 'copy') copy(e.target, $('#msg').textContent, '복사했어');
  if (e.target.id === 'share') copy(e.target, location.href, '링크를 복사했어');
});
const p = new URLSearchParams(location.search), list = (k, ok) => (p.get(k) ?? '').split(',').filter((x) => ok.includes(x));
if (p.get('u')) {
  const b = +p.get('b');
  need = { uses: list('u', USES.map((u) => u.id)), forms: list('f', FORMS.map((f) => f.id)), avoid: list('x', ['mac', '삼성', 'LG', '레노버', 'HP']), budget: b > 0 && b < 1000 ? b : null, light: p.has('l') };
  $('#say').value = words(); draw(false);
} else chips();
