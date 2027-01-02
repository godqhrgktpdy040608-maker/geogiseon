// 바탕색 고르기. 모든 쪽의 <head>에서 먼저 불러, 고른 색이 늦게 바뀌며 번쩍이지 않게 한다.
// 색 값은 style.css 맨 위에 있다. 고른 색은 이 기기에만 기억한다.
(() => {
  const root = document.documentElement,
    KEY = 'tone',
    ALL = ['alu', 'silver', 'paper', 'white'];
  const saved = () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };
  const paint = (t) => {
    root.dataset.tone = ALL.includes(t) ? t : ALL[0];
    for (const b of document.querySelectorAll('[data-paint]'))
      b.setAttribute('aria-pressed', b.dataset.paint === root.dataset.tone);
  };
  paint(saved());
  addEventListener('DOMContentLoaded', () => paint(root.dataset.tone));
  addEventListener('storage', (e) => {
    if (e.key === KEY) paint(e.newValue);
  });
  addEventListener('click', (e) => {
    const b = e.target.closest?.('[data-paint]'),
      box = document.querySelector('.tone');
    if (b) {
      paint(b.dataset.paint);
      try {
        localStorage.setItem(KEY, b.dataset.paint);
      } catch {
        /* 저장이 막혀도 지금 쪽의 색은 바뀐다 */
      }
    } else if (box?.open && !box.contains(e.target)) box.open = false;
  });
  addEventListener('keydown', (e) => {
    const box = document.querySelector('.tone');
    if (e.key === 'Escape' && box?.open) {
      box.open = false;
      box.querySelector('summary').focus();
    }
  });
})();
