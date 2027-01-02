// 사기 전에 폰으로 그래픽카드 끼우는 연습. 폰의 기울기와 움직임 센서로 눕혔는지, 밀었는지 안다.
import { esc } from './view.mjs';

// 순서마다 처음 하는 사람이 멈추는 까닭(why)을 같이 적는다
export const PLUG = [
  { id: 'off', say: '전원 끄고 코드를 뽑아', why: '그다음 본체의 쇠 부분을 한 번 만져서 정전기를 빼.', done: '뽑았어' },
  { id: 'latch', say: '슬롯 끝 걸쇠를 눌러서 열어', why: '제일 많이 막히는 데야. 쓰던 카드도 이걸 열어야 빠져.', done: '열었어' },
  { id: 'flat', say: '폰을 그래픽카드처럼 눕혀', why: '화면은 위로, 폰 아래쪽 끝은 뒤판 쪽으로.', done: '눕혔어', sense: true },
  {
    id: 'push',
    say: '보드 쪽으로 쓱 밀고 멈춰',
    why: '폰을 슬롯에 넣지는 마. 그 앞에서 밀어 보는 거야.',
    done: '밀었어',
    sense: true,
  },
  {
    id: 'wire',
    say: '나사를 조이고 전원선을 꽂아',
    why: '보조전원 자리가 있는 카드는 선을 안 꽂으면 화면이 안 나와.',
    done: '꽂았어',
  },
  { id: 'screen', say: '모니터 선은 그래픽카드에 꽂아', why: '메인보드에 꽂으면 새 카드를 사도 그대로 느려.', done: '다 했어' },
];

// 센서 값을 차례로 넣으면 눕혔는지(flat), 밀고 멈췄는지(push) 알려 준다.
// g: 중력을 더한 가속도, a: 뺀 가속도. 둘 다 m/s².
export function motion() {
  let since = null,
    shoved = null;
  return ({ g, a, t }) => {
    const level = !!g && Math.abs(g.z) > 8.6;
    since = level ? (since ?? t) : null;
    const side = a ? Math.hypot(a.x ?? 0, a.y ?? 0) : 0;
    if (level && side > 3) shoved = t;
    const still = shoved !== null && side < 1 && t - shoved > 80;
    const push = still && t - shoved < 900;
    if (still) shoved = null;
    return { flat: since !== null && t - since > 600, push };
  };
}

// 걸쇠가 잠기는 소리. 짧은 잡음 두 번이면 된다.
export function click(ctx) {
  [0, 0.07].forEach((at, i) => {
    const n = Math.floor(ctx.sampleRate * 0.03),
      b = ctx.createBuffer(1, n, ctx.sampleRate),
      d = b.getChannelData(0);
    for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * Math.exp(-k / (n * (i ? 0.25 : 0.12)));
    const s = ctx.createBufferSource(),
      f = ctx.createBiquadFilter();
    s.buffer = b;
    f.type = 'bandpass';
    f.frequency.value = i ? 1400 : 2600;
    s.connect(f).connect(ctx.destination);
    s.start(ctx.currentTime + at);
  });
}

export const plugStep = (i, card, feels) => {
  const s = PLUG[i],
    inn = i > 3;
  return `<div class="slot"></div><div class="cardbody${inn ? ' in' : ''}"><i></i><i></i></div>
<div class="plugsay"><p class="nth">${esc(card)} 끼우기 ${PLUG.length}단계 중 ${i + 1}</p><p class="do-it" role="status">${s.say}</p><p>${s.why}</p>${s.sense && feels ? '<p class="feel">움직이면 폰이 알아채</p>' : ''}</div>
<div class="plugbtn"><button type="button" data-p="next">${s.done}</button><button type="button" data-p="close" class="plain">그만</button></div>`;
};

export function practice(box, card, done) {
  const was = document.activeElement,
    off = new AbortController(),
    feel = motion(),
    Ctx = window.AudioContext ?? window.webkitAudioContext,
    ctx = Ctx ? new Ctx() : null;
  let i = 0,
    feels = false;
  const draw = () => {
    box.className = 'plug';
    box.innerHTML = plugStep(i, card, feels);
    box.querySelector('[data-p=next]').focus({ preventScroll: true });
  };
  const close = () => {
    off.abort();
    ctx?.close();
    box.hidden = true;
    box.innerHTML = '';
    document.body.style.overflow = '';
    was?.focus?.({ preventScroll: true });
  };
  const next = () => {
    if (PLUG[i].id === 'push') {
      if (ctx) click(ctx);
      navigator.vibrate?.([18, 50, 40]);
    } else navigator.vibrate?.(12);
    if (++i === PLUG.length) {
      close();
      done();
    } else draw();
  };
  const sense = (e) => {
    const r = feel({ g: e.accelerationIncludingGravity, a: e.acceleration, t: e.timeStamp });
    if (!feels && e.accelerationIncludingGravity?.z != null) {
      feels = true;
      draw();
    }
    if (r[PLUG[i]?.id]) next();
  };
  const listen = () => {
    if (!off.signal.aborted) addEventListener('devicemotion', sense, { signal: off.signal });
  };
  // 아이폰과 요즘 크롬은 움직임 센서를 써도 되는지 먼저 묻는다. 싫다고 하면 버튼으로 넘긴다.
  if (typeof DeviceMotionEvent !== 'undefined' && DeviceMotionEvent.requestPermission)
    DeviceMotionEvent.requestPermission()
      .then((ok) => ok === 'granted' && listen())
      .catch(() => {});
  else listen();
  box.addEventListener(
    'click',
    (e) => {
      const p = e.target.dataset?.p;
      if (p === 'next') next();
      if (p === 'close') close();
    },
    { signal: off.signal },
  );
  box.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') close();
    },
    { signal: off.signal },
  );
  document.body.style.overflow = 'hidden';
  box.hidden = false;
  draw();
}
