import { byId } from './catalog.mjs';
import { NAME } from './name.mjs';
import { FORMS, USES, age, judge, readListing, readNeed, votes } from './brain.mjs';
import { MY_CPU, MY_GPU, MY_RAM, SAMPLE, after, plan, sayFor, enough } from './fix.mjs';
import { fixView, mineForm, mineNews } from './fixview.mjs';
import { news } from './weekview.mjs';
import { mark, spot } from './pen.mjs';
import { penResult, penSvg, real, samples, sheet } from './penview.mjs';
import { ROOM, best, cm, lineup } from './fit.mjs';
import { askSeller, fitResult, roomNews } from './fitview.mjs';
import { practice } from './plug.mjs';
import { ruler } from './ruler.mjs';
import { jobOf } from './jobs.mjs';
import { EMPTY, fresh, load } from './states.mjs';
import { STEPS, answer, finding, ladder, meetList, saved, startAt, torn, verdict } from './view.mjs';

const $ = (s) => document.querySelector(s);
const boot = JSON.parse($('#data').textContent),
  { root } = boot;
let data = boot.data,
  cur = boot.ad;
const link = (c) => `${root}m/${c.id}/`;
let need = boot.need,
  pc = { ...SAMPLE },
  swaps = null,
  own = false;
const at = (x) => (['money', 'mine', 'fit'].includes(x) ? `#${x}` : root + x);
const words = () =>
  [
    ...FORMS.filter((f) => need.forms.includes(f.id)).map((f) => f.name),
    ...USES.filter((x) => need.uses.includes(x.id)).map((x) => x.name),
    ...(need.avoid ?? []).map((b) => `${b === 'mac' ? '맥북' : b} 말고`),
    need.budget && `${need.budget}만 원`,
    need.light && '가벼운 걸로',
  ]
    .filter(Boolean)
    .join(', ');
const chips = () => {
  document.querySelectorAll('[data-u]').forEach((b) => b.setAttribute('aria-pressed', need.uses.includes(b.dataset.u)));
  document.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', need.forms.includes(b.dataset.f)));
};
const KEY = 'keep';
const kept = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
};
function hearts() {
  const k = kept();
  document.querySelectorAll('.card [data-save]').forEach((b) => {
    b.textContent = k[b.dataset.save] ? '찜했어' : '찜하기';
    b.setAttribute('aria-pressed', !!k[b.dataset.save]);
  });
}
const MEET = 'meet';
const meeting = () => {
  try {
    return JSON.parse(localStorage.getItem(MEET));
  } catch {
    return null;
  }
};
function store(key, v) {
  try {
    if (v) localStorage.setItem(key, JSON.stringify(v));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
function shelf() {
  const m = meeting();
  const me = remembered();
  const rm = myRoom();
  $('#saved').innerHTML =
    (rm ? roomNews(rm, need, data, at) : '') +
    (me ? mineNews(me, data, at) : '') +
    (m?.ad ? `<section>${meetList(readListing(m.ad), m.done ?? [])}</section>` : '') +
    saved(kept(), data, link);
}
// 그래픽카드 자리: 폰으로 재거나 막대로 옮긴 길이
const MYROOM = 'room';
const myRoom = () => {
  try {
    return JSON.parse(localStorage.getItem(MYROOM));
  } catch {
    return null;
  }
};
let room = myRoom()?.mm ?? ROOM.start,
  measured = !!myRoom();
function fitting() {
  $('#room').value = room;
  $('#room').setAttribute('aria-valuetext', cm(room));
  $('#roomout').textContent = cm(room);
  $('#fits').innerHTML = fitResult(room, need, data, { measured, page: `${root}fit/` });
}
const MINE = 'mypc';
const remembered = () => {
  try {
    return JSON.parse(localStorage.getItem(MINE));
  } catch {
    return null;
  }
};
// 지금 쓰는 컴퓨터: 고른 부품이 바뀌면 권하는 답부터 다시 보여 준다
function fix() {
  $('#fix').innerHTML = fixView(pc, need, data, swaps, at);
}
const smooth = () => (matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth');
// 고른 할 일의 화면만 연다
function job(id) {
  document.documentElement.dataset.job = id;
  document.querySelectorAll('.jobs a, .tabs a').forEach((a) => {
    if (a.hash === `#${id}`) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
}
const to = (el) => $(el).scrollIntoView({ behavior: smooth(), block: 'start' });
function open(id, el) {
  if (document.documentElement.dataset.job !== id) {
    history.pushState(null, '', `${location.pathname}${location.search}#${id}`);
    job(id);
  }
  to(el);
}
// 골라 준 결과는 조립 PC, 노트북, 가격별 중 하나씩 본다
let seeing = '';
function see(id) {
  const all = [...document.querySelectorAll('[data-see-at]')];
  if (!all.some((x) => x.dataset.seeAt === id)) id = all[0].dataset.seeAt;
  seeing = id;
  all.forEach((x) => x.classList.toggle('later', x.dataset.seeAt !== id));
  document.querySelectorAll('[data-see]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.see === id));
}
function draw(scroll) {
  chips();
  $('#out').innerHTML = answer(need, data, link);
  see(seeing);
  hearts();
  const p = new URLSearchParams(),
    put = (k, v) => v && v.length && p.set(k, v.join(','));
  put('u', need.uses);
  put('f', need.forms);
  put('x', need.avoid);
  if (need.budget) p.set('b', need.budget);
  if (need.light) p.set('l', 1);
  if (own) {
    p.set('c', pc.cpu);
    p.set('g', pc.gpu);
    p.set('r', pc.ram);
    if (pc.form === 'lap') p.set('k', 'lap');
  }
  try {
    history.replaceState(null, '', (p.size ? `?${p}` : location.pathname) + (scroll ? '' : location.hash));
  } catch {
    /* 주소를 못 바꾸는 곳에서도 동작한다 */
  }
  if ($('#ad').value.trim()) look();
  if ($('#ai').value.trim()) red();
  $('#won').value = startAt(need);
  climb();
  swaps = null;
  fix();
  fitting();
  if (scroll) $('#out').scrollIntoView({ behavior: smooth(), block: 'start' });
}
function climb() {
  const i = +$('#won').value;
  $('#won').setAttribute('aria-valuetext', `${STEPS[i]}만 원`);
  $('#stair').innerHTML = ladder(i, data);
}
function look() {
  const t = $('#ad').value.trim();
  if (!t) {
    $('#seen').innerHTML = EMPTY.ad;
    return;
  }
  cur = t;
  const l = readListing(t);
  const j = judge(l, need);
  $('#tear').innerHTML = torn(l, j);
  $('#seen').innerHTML = verdict(l, j);
}
// AI가 해 준 답을 빨간펜으로 고친다
let pen = null;
function red(scroll) {
  const t = $('#ai').value.trim();
  $('#penmiss').textContent = '';
  if (!t) {
    $('#penmiss').textContent = EMPTY.ai;
    return;
  }
  pen = mark(t, need);
  if (!pen.first.length) {
    $('#penmiss').textContent = EMPTY.names;
    return;
  }
  $('#sheet').innerHTML = sheet(pen, '<p class="who-said">네가 붙여 넣은 답</p>');
  $('#fixed').innerHTML = penResult(pen, need, data, link);
  if (scroll) $('#sheet').scrollIntoView({ behavior: smooth(), block: 'start' });
}
$('#red').addEventListener('click', () => red(true));
$('#need').addEventListener('submit', (e) => {
  e.preventDefault();
  // 용도 대신 판매 글을 붙여 넣었으면 바로 뜯어본다
  const t = $('#say').value,
    l = readListing(t);
  if (l.cpu || (l.gpu && l.ram)) {
    $('#ad').value = t;
    $('#say').value = words();
    look();
    open('used', '#tear');
    return;
  }
  // AI가 해 준 답을 넣었으면 빨간펜으로
  if (t.length > 60 && spot(t).length > 1) {
    $('#ai').value = t;
    $('#say').value = words();
    job('pen');
    history.pushState(null, '', `${location.pathname}${location.search}#pen`);
    red(true);
    return;
  }
  const r = readNeed($('#say').value);
  need = r;
  $('#miss').textContent = r.uses.length ? '' : EMPTY.use;
  draw(r.uses.length > 0);
});
$('.pick').addEventListener('click', (e) => {
  const { u, f } = e.target.dataset ?? {};
  if (!u && !f) return;
  const flip = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  need = u ? { ...need, uses: flip(need.uses, u) } : { ...need, forms: flip(need.forms, f) };
  $('#say').value = words();
  $('#miss').textContent = '';
  draw(false);
});
$('#won').addEventListener('input', climb);
$('#room').addEventListener('input', (e) => {
  room = +e.target.value;
  measured = false;
  fitting();
});
$('#measure').addEventListener('click', () => {
  const b = best(lineup(ROOM.max, need, data));
  ruler($('#ruler'), { mm: b.size.s[0] }, (mm) => {
    room = mm;
    measured = true;
    fitting();
    to('#fits');
  });
});
$('#look').addEventListener('click', look);
$('#sample').addEventListener('click', () => {
  $('#ad').value = boot.ad;
  look();
  if (innerWidth <= 860) to('#tear');
});
async function copy(btn, text, done) {
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = done;
  } catch {
    btn.textContent = '복사가 막혔어. 직접 복사해 줘';
  }
}
// 먼지를 문지르면 털린다
$('#tear').addEventListener('pointermove', (e) => {
  const m = e.target.closest?.('svg')?.getScreenCTM();
  if (!m) return;
  document.querySelectorAll('#tear .d:not(.gone)').forEach((d) => {
    const b = d.getBoundingClientRect();
    if (Math.hypot(b.x + b.width / 2 - e.clientX, b.y + b.height / 2 - e.clientY) < 16) d.classList.add('gone');
  });
});
document.addEventListener('click', (e) => {
  if (e.target.dataset?.see) see(e.target.dataset.see);
  const id = e.target.dataset?.save;
  if (id) {
    const k = kept();
    if (k[id]) delete k[id];
    else k[id] = { ais: votes(byId[id], data).ais, next: byId[id].next ?? null };
    try {
      localStorage.setItem(KEY, JSON.stringify(k));
      hearts();
    } catch {
      e.target.textContent = '이 브라우저는 저장을 막아 뒀어';
    }
    if (!e.target.closest('.card')) shelf();
  }
  if (e.target.id === 'meet') {
    if (store(MEET, { ad: cur, done: [] })) {
      shelf();
      open('need', '#saved');
    } else e.target.textContent = '이 브라우저는 저장을 막아 뒀어';
  }
  if (e.target.id === 'unmeet') {
    store(MEET, null);
    shelf();
  }
  const { swap, kind } = e.target.dataset ?? {};
  if (swap) {
    const s = swaps ?? plan(pc, need, data).swaps;
    swaps = { ...s, [swap]: !s[swap] };
    fix();
    $(`[data-swap=${swap}]`)?.focus({ preventScroll: true });
  }
  if (kind) {
    pc = { ...pc, form: kind };
    own = true;
    $('#pcbox').innerHTML = mineForm(pc);
    draw(false);
  }
  if (e.target.id === 'mypc') {
    const ok = store(MINE, { pc, need: { uses: need.uses }, week: data.hist.weeks[0], n: data.hist.part[pc.gpu]?.[0] ?? 0 });
    e.target.textContent = ok ? '기억했어. 다시 오면 첫 화면에 있어' : '이 브라우저는 저장을 막아 뒀어';
    if (ok) shelf();
  }
  if (e.target.id === 'keeproom') {
    const ok = store(MYROOM, { mm: room, uses: need.uses, top: best(lineup(room, need, data))?.p.id ?? null });
    e.target.textContent = ok ? '기억했어. 다시 오면 첫 화면에 있어' : '이 브라우저는 저장을 막아 뒀어';
    if (ok) shelf();
  }
  if (e.target.id === 'unroom') {
    store(MYROOM, null);
    shelf();
  }
  if (e.target.dataset?.plug) {
    const day = e.target.closest('#saved');
    practice($('#ruler'), e.target.dataset.plug, () => {
      if (!day)
        $('#plugged').innerHTML = myRoom()
          ? '다 끼웠어. 카드가 온 날 첫 화면에서 이 순서를 다시 보여 줄게.'
          : '다 끼웠어. <b>내 본체로 기억하기</b>를 눌러 두면 카드가 온 날 첫 화면에서 이 순서를 다시 볼 수 있어.';
    });
  }
  if (e.target.id === 'fitcopy') copy(e.target, askSeller(room, best(lineup(room, need, data))), '복사했어');
  if (e.target.id === 'unpc') {
    store(MINE, null);
    shelf();
  }
  if (e.target.id === 'fixlink') {
    own = true;
    draw(false);
    copy($('#fixlink'), `${location.origin}${location.pathname}${location.search}#mine`, '링크를 복사했어');
  }
  if (e.target.id === 'fixpic') {
    const p = plan(pc, need, data),
      s = swaps ?? p.swaps;
    picture(
      e.target,
      '#fix svg',
      `내 컴퓨터 ${[p.l.cpu?.name.replace(/ \(.*/, ''), pc.gpu || '내장 그래픽', `${pc.ram}GB`].join(', ')}`,
      sayFor(p, s, enough(after(p, s), need)),
      '너도 사기 전에 물어봐',
    );
  }
  if (e.target.id === 'pic') {
    const a = age(readListing(cur));
    picture(
      e.target,
      '#tear svg',
      '이 컴퓨터를 뜯어보니',
      a === null ? '연식을 알 수 없어' : `제일 오래된 부품이 ${a}살`,
      '중고 글을 붙여 넣으면 뜯어봐 줘',
    );
  }
  if (e.target.id === 'again') refresh();
  if (e.target.id === 'nextai') {
    const l = samples(data),
      i = (+e.target.dataset.i + 1) % l.length;
    $('#sheet .sheet').outerHTML = real(l[i], data, root === './' ? '' : root);
    e.target.dataset.i = i;
  }
  if (e.target.id === 'recopy') copy(e.target, $('#re').textContent, '복사했어');
  if (e.target.id === 'penpic')
    picture(
      e.target,
      penSvg(pen),
      'AI가 골라 준 컴퓨터를 형이 봤더니',
      pen.wrong.length ? `고칠 데가 ${pen.wrong.length}곳` : '고칠 데가 없어',
      '너도 AI 답을 붙여 넣어 봐',
    );
  if (e.target.id === 'copy') copy(e.target, $('#msg').textContent, '복사했어');
  if (e.target.id === 'share') copy(e.target, location.href, '링크를 복사했어');
});
document.addEventListener('change', (e) => {
  if (e.target.form?.id === 'pc') {
    pc = { ...pc, cpu: $('[name=cpu]').value, gpu: $('[name=gpu]').value, ram: +$('[name=ram]').value };
    own = true;
    draw(false);
    return;
  }
  const i = e.target.dataset?.done,
    m = meeting();
  if (i === undefined || !m) return;
  m.done = e.target.checked ? [...new Set([...m.done, +i])] : m.done.filter((x) => x !== +i);
  store(MEET, m);
  shelf();
  document.querySelector(`[data-done="${i}"]`)?.focus();
});

// 분해 그림을 사진 한 장으로 만든다. 털어 낸 먼지도 그대로 반영된다.
async function picture(btn, from, small, big, foot) {
  const was = btn.textContent;
  const inner = (from.startsWith('<svg') ? from : new XMLSerializer().serializeToString($(from))).replace(
    '<svg ',
    '<svg x="40" y="250" width="1000" height="1000" ',
  );
  const T = (x, y, size, fill, w, t) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${w}">${t}</text>`;
  const all = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350" font-family="Pretendard,'Apple SD Gothic Neo','Malgun Gothic','Noto Sans KR',sans-serif"><style>.k{font-size:15px;fill:#b4b8bf}.v{font-size:18px;font-weight:600;fill:#f2f2f4}.hot{fill:#ff9a6e}.d{fill:#d3c8ae}.gone,.out{display:none}</style><rect width="1080" height="1350" fill="#26282c"/>${T(70, 130, 40, '#c9ccd2', 500, small)}${T(66, 215, big.length > 15 ? 58 : 76, '#fff', 700, big)}${inner}${T(70, 1295, 34, '#fff', 700, NAME)}${T(1010, 1295, 26, '#c9ccd2', 400, foot).replace('<text ', '<text text-anchor="end" ')}</svg>`;
  const url = URL.createObjectURL(new Blob([all], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1350 });
    c.getContext('2d').drawImage(img, 0, 0);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/png')),
      file = new File([blob], 'computer.png', { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], text: `${NAME} ${location.origin}${location.pathname}` });
      return;
    }
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'computer.png' });
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    btn.textContent = '그림을 저장했어';
  } catch (e) {
    btn.textContent = e.name === 'AbortError' ? was : '그림을 못 만들었어. 화면을 캡처해 줘';
  } finally {
    URL.revokeObjectURL(url);
  }
}

// 저장해 둔 GenRank 자료를 다시 받아 본다. 늦거나 실패했을 때의 말은 states.mjs에 있다.
async function refresh() {
  const say = (state) => {
      $('#fresh').innerHTML = fresh(data, state);
    },
    next = await load(`${root}data.json`, say);
  if (!next) return;
  const newer = next.week > data.week;
  data = next;
  say('ok');
  if (newer) {
    draw(false);
    shelf();
    $('#agree').outerHTML = finding(data);
    $('#news').innerHTML = news(data, root === './' ? '' : root);
  }
}
const p = new URLSearchParams(location.search),
  list = (k, ok) => (p.get(k) ?? '').split(',').filter((x) => ok.includes(x));
if (p.get('c') || p.get('g')) {
  const g = MY_GPU.includes(p.get('g')) ? p.get('g') : p.has('g') ? '' : SAMPLE.gpu,
    c = MY_CPU.some(([x]) => x === p.get('c')) ? p.get('c') : SAMPLE.cpu,
    r = +p.get('r');
  pc = { form: p.get('k') === 'lap' ? 'lap' : 'desk', cpu: c, gpu: g, ram: MY_RAM.includes(r) ? r : SAMPLE.ram };
  own = true;
  $('#pcbox').innerHTML = mineForm(pc);
}
if (p.get('u')) {
  const b = +p.get('b');
  need = {
    uses: list(
      'u',
      USES.map((u) => u.id),
    ),
    forms: list(
      'f',
      FORMS.map((f) => f.id),
    ),
    avoid: list('x', ['mac', '삼성', 'LG', '레노버', 'HP']),
    budget: b > 0 && b < 1000 ? b : null,
    light: p.has('l'),
  };
  $('#say').value = words();
  draw(false);
} else if (own) draw(false);
else chips();
if (measured) fitting();
hearts();
shelf();
refresh();

// #이 바뀌면(할 일 누르기, 뒤로 가기) 화면을 바꾸고, 할 일 고르는 곳부터 다시 보여 준다
function follow() {
  const h = location.hash.slice(1),
    money = h === 'money',
    id = jobOf(h),
    moved = document.documentElement.dataset.job !== id;
  job(id);
  if (money) {
    see('money');
    to('#money');
  } else if (moved || h) scrollTo(0, h && innerWidth <= 700 ? 0 : Math.max(0, $('.jobs').offsetTop - 72));
}
addEventListener('hashchange', follow);
job(jobOf(location.hash));
if (location.hash) follow();
