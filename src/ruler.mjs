// 폰 화면을 실제 크기의 자로 쓴다. 1단계 학생증으로 크기 맞추기, 2단계 본체 안에서 재기.
import { ENDS, calibrate, mmAt } from './fit.mjs';
import { cardStep, tapeSay, tapeStep } from './fitview.mjs';
const LEFT = 12,
  KEY = 'screen';
const saved = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s?.w === innerWidth && s.h === innerHeight ? s.cal : null;
  } catch {
    return null;
  }
};

export function ruler(box, card, done) {
  const W = innerWidth,
    H = innerHeight,
    was = document.activeElement;
  let cal = saved(),
    base = 0,
    x = Math.min(W - 26, LEFT + 53.98 * (W / 67)),
    y = 0,
    grab = null,
    err = '',
    passed = 0,
    told = false;
  const reset = () => {
    y = cal ? 70 : Math.max(130, H - 75 * (W / 67));
  };
  const mm = () => mmAt(y, base, cal),
    step = () => (cal ? 'tape' : 'card');
  const draw = () => {
    const f = document.activeElement?.dataset?.r,
      h = document.activeElement?.matches?.('.corner, .stop');
    box.className = step();
    box.innerHTML = cal
      ? `${tapeStep({ cal, base, y, H, mm: mm(), card })}${told ? '' : `<p class="how-to" role="status">${tapeSay(base)}</p>`}`
      : cardStep(LEFT, x, y, err);
    (f ? box.querySelector(`[data-r=${f}]`) : h ? box.querySelector('.corner, .stop') : null)?.focus({ preventScroll: true });
  };
  const shift = (dx, dy) => {
    if (cal) {
      told = true;
      y = Math.min(H - 8, Math.max(8, y + dy));
      const n = ENDS.filter((e) => e.mm <= mm()).length;
      if (n !== passed) {
        passed = n;
        navigator.vibrate?.(12);
      }
    } // 카드 끝을 지날 때마다 톡
    else {
      x = Math.min(W - 6, Math.max(LEFT + 150, x + dx));
      y = Math.min(H - 120, Math.max(60, y + dy));
      err = '';
    }
    draw();
  };
  const close = () => {
    box.hidden = true;
    box.innerHTML = '';
    document.body.style.overflow = '';
    off.abort();
    was?.focus?.({ preventScroll: true });
  };
  const off = new AbortController(),
    on = (k, f) => box.addEventListener(k, f, { signal: off.signal });
  // 손가락이 카드를 가리지 않게, 화면 어디를 끌어도 끈 만큼만 움직인다
  on('pointerdown', (e) => {
    if (!e.target.closest('[data-r]')) {
      grab = [e.clientX, e.clientY];
      box.setPointerCapture(e.pointerId);
    }
  });
  on('pointermove', (e) => {
    if (grab) {
      const [a, b] = grab;
      grab = [e.clientX, e.clientY];
      shift(e.clientX - a, e.clientY - b);
    }
  });
  on('pointerup', () => {
    grab = null;
  });
  on('pointercancel', () => {
    grab = null;
  });
  on('keydown', (e) => {
    if (e.key === 'Escape') return close();
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d && !e.target.dataset.r) {
      e.preventDefault();
      shift(...d);
    }
  });
  on('click', (e) => {
    const r = e.target.dataset?.r;
    if (r === 'close') close();
    if (r === 'set') {
      const c = calibrate({ left: LEFT, x, y, height: H });
      if (c.why) {
        err = c.why;
        draw();
        return;
      }
      cal = { ppm: c.ppm, edge: c.edge };
      try {
        localStorage.setItem(KEY, JSON.stringify({ w: W, h: H, cal }));
      } catch {
        /* 저장이 막혀도 이번에는 잴 수 있다 */
      }
      reset();
      passed = ENDS.filter((t) => t.mm <= mm()).length;
      draw();
    }
    if (r === 'move') {
      if (base > 500) return;
      base = mm();
      y = 70;
      told = false;
      draw();
    }
    if (r === 'done') {
      const v = Math.round(mm());
      close();
      done(v);
    }
    if (r === 'again') {
      cal = null;
      reset();
      draw();
    }
  });
  document.body.style.overflow = 'hidden';
  box.hidden = false;
  reset();
  draw();
  box.querySelector('button')?.focus({ preventScroll: true });
}
