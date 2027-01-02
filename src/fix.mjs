// 지금 쓰는 컴퓨터를 고쳐 쓸지, 새로 맞출지 정한다. 살 필요가 없으면 사지 말라고 한다.
import { PARTS, partById } from './catalog.mjs';
import { FORM_Q, USES, can, gpu, pickBuilds, readListing, spec, useById, votes } from './brain.mjs';

// 고르는 칸에 넣을 부품. 값은 readListing이 읽는 이름 그대로 쓴다.
export const MY_CPU = [
  ['i5-4690', '인텔 4세대 (i5-4690 등)'],
  ['i5-6500', '인텔 6세대 (i5-6500 등)'],
  ['i7-7700', '인텔 7세대 (i7-7700 등)'],
  ['i5-8400', '인텔 8세대 (i5-8400 등)'],
  ['i5-9400F', '인텔 9세대 (i5-9400 등)'],
  ['i5-10400', '인텔 10세대 (i5-10400 등)'],
  ['i5-11400', '인텔 11세대 (i5-11400 등)'],
  ['i5-12400F', '인텔 12세대 (i5-12400 등)'],
  ['i5-13400F', '인텔 13세대 (i5-13400 등)'],
  ['i5-14400F', '인텔 14세대 (i5-14400 등)'],
  ['라이젠 5 1600', '라이젠 1000번대 (1600 등)'],
  ['라이젠 5 2600', '라이젠 2000번대 (2600 등)'],
  ['라이젠 5 3600', '라이젠 3000번대 (3600 등)'],
  ['라이젠 5 5600X', '라이젠 5000번대 (5600X 등)'],
  ['라이젠 5 7500F', '라이젠 7000번대 (7500F 등)'],
  ['라이젠 5 9600X', '라이젠 9000번대 (9600X 등)'],
];
export const MY_GPU = [
  'GTX 1050 Ti',
  'GTX 1060',
  'GTX 1070',
  'GTX 1650',
  'GTX 1660',
  'RTX 2060',
  'RTX 3050',
  'RTX 3060',
  'RTX 3070',
  'RTX 4060',
  'RTX 4070',
  'RTX 5050',
  'RTX 5060',
  'RTX 5060 Ti',
  'RTX 5070',
  'RX 580',
  'RX 6600',
  'RX 6700 XT',
  'RX 7600',
  'RX 9060 XT',
  'RX 9070',
];
export const MY_RAM = [4, 8, 16, 32];
export const partSlug = (name) => name.toLowerCase().replace(/ /g, '-');
export const SAMPLE = { form: 'desk', cpu: 'i5-10400', gpu: 'GTX 1060', ram: 8 };
export const readMine = (pc) =>
  readListing(`${pc.form === 'lap' ? '노트북' : '본체'} ${pc.cpu} / ${pc.gpu || '내장'} / 램 ${pc.ram}GB`);

// 엔비디아가 안내한 권장 파워(정격 W)
export const WATT = { rtx5050: 550, rtx5060: 550, 'rtx5060ti-16': 600 };
export const WATT_SRC = 'https://www.nvidia.com/en-gb/geforce/graphics-cards/50-series/rtx-5060-family/';
const ddr = (c) => {
  const y = c?.year ?? 0;
  return !c
    ? ''
    : /4세대\)|5세대\)/.test(c.name) && y < 2016
      ? 'DDR3'
      : /1[234]세대/.test(c.name)
        ? ''
        : /라이젠 \d [79]/.test(c.name)
          ? 'DDR5'
          : 'DDR4';
};

// 갈아 끼울 그래픽카드: 용도에 되는 것 중 AI가 가장 많이 권한 것. AI가 권했다고 성능이 좋다는 뜻은 아니라서 등급부터 거른다.
export function nextGpu(want, data) {
  return PARTS.filter((p) => p.kind === 'gpu' && p.tier >= Math.max(want, 4) && p.tier <= 5)
    .map((p) => ({ p, v: votes({ id: p.id }, data, FORM_Q.part) }))
    .filter((x) => x.v.n)
    .sort((a, b) => b.v.ais - a.v.ais || b.v.n - a.v.n);
}
export const power = (l) => Math.max(l.gpu?.lvl ?? 0, l.cpu?.lvl ?? 0);

// swaps를 주면 그 부품만 간 결과를, 안 주면 권하는 답을 낸다.
export function plan(pc, need, data) {
  const l = readMine(pc),
    s = spec(need.uses.length ? need : { ...need, uses: ['doc'] }),
    lap = pc.form === 'lap',
    lvl = power(l);
  const cards = nextGpu(Math.max(s.gpu, s.like), data),
    card = cards[0] ?? { p: partById.rtx5060, v: { n: 0 } },
    ramTo = Math.max(16, s.ram);
  const lackGpu = lvl < s.gpu,
    lackRam = l.ram < s.ram,
    dead = l.cpu?.w11 === false;
  const lowGpu = !lackGpu && lvl < s.like && !dead;
  const kind = dead ? 'new' : lap && lackGpu ? 'new' : lackGpu && lackRam ? 'both' : lackGpu ? 'gpu' : lackRam ? 'ram' : 'keep';
  const why = [],
    look = [],
    names = (f) =>
      (need.uses.length ? need.uses : ['doc'])
        .map((u) => useById[u])
        .filter(f)
        .map((u) => u.name)
        .join(', ');
  if (dead) why.push(`${l.cpu.name}은 윈도우 11 공식 지원 목록에 없어. 보드랑 메모리까지 같이 바꿔야 해서 부품 하나로 안 끝나.`);
  else if (lap && lackGpu) why.push(`노트북은 그래픽을 못 갈아. ${names((u) => lvl < u.gpu)}에는 모자라.`);
  else {
    if (lackGpu) why.push(`${names((u) => lvl < u.gpu)}에 그래픽이 모자라.`);
    if (lackRam) why.push(`${names((u) => l.ram < u.ram)}에는 메모리 ${s.ram}GB를 잡아야 하는데 ${l.ram}GB야.`);
    if (kind === 'keep') why.push(`${names(() => true)} 하기에 모자란 부품이 없어.`);
  }
  if (dead && !lap)
    look.push(
      `버리지 마. ${[lvl >= 2 && l.gpu ? l.gpu.name : '', 'SSD', '케이스'].filter(Boolean).join(', ')}는 떼어서 새 컴퓨터에 쓸 수 있어.`,
    );
  if (!dead && lap && lackRam) look.push('메모리가 보드에 붙은 노트북은 못 늘려. 모델명으로 슬롯이 있는지 먼저 찾아봐.');
  if (!dead && !lap) {
    const d = ddr(l.cpu);
    if (l.ram < ramTo)
      look.push(
        d ? `메모리는 ${d}로 사. 꽂혀 있는 것과 종류가 같아야 해.` : '메모리는 지금 꽂힌 게 DDR4인지 DDR5인지 보고 같은 걸로 사.',
      );
  }
  const base = need.uses.length ? need : { ...need, uses: ['doc'] };
  return {
    l,
    lap,
    dead,
    slow: (l.cpu?.year ?? 2026) <= 2019,
    kind,
    low: lowGpu ? `${names((u) => lvl < (u.like ?? 0))}, 지금 그래픽으로도 되는데 옵션은 낮춰야 할 수 있어.` : '',
    card,
    others: cards.slice(1, 3),
    ramTo,
    why,
    look,
    fresh: pickBuilds({ ...base, budget: null }, data)[0]?.b,
    swaps: { gpu: kind === 'gpu' || kind === 'both', ram: kind === 'ram' || kind === 'both' },
  };
}
// 부품을 간 뒤의 컴퓨터로 할 수 있는 일
export function after(p, swaps) {
  const was = { tier: power(p.l), ram: p.l.ram },
    now = {
      tier: swaps.gpu ? Math.max(p.card.p.tier, was.tier) : was.tier,
      ram: swaps.ram ? Math.max(p.ramTo, was.ram) : was.ram,
    };
  return { was, now, list: USES.map((u) => ({ u, a: can(was, u), b: can(now, u) })) };
}
export const SAY = {
  keep: '사지 마. 그냥 써.',
  ram: '사지 마. 메모리만 더 꽂아.',
  gpu: '사지 마. 그래픽카드만 갈아.',
  both: '사지 마. 그래픽카드랑 메모리만 갈아.',
  new: '이건 보내 주자. 새로 맞춰.',
};
// 고른 용도가 하나라도 안 되면 사지 말라고 하지 않는다
export const enough = (r, need) =>
  r.list.filter((x) => (need.uses.length ? need.uses : ['doc']).includes(x.u.id)).every((x) => x.b > 0);
export const sayFor = (p, s, ok = true) =>
  p.kind !== 'new' && !ok
    ? '이대로는 모자라.'
    : p.kind === 'new'
      ? SAY.new
      : s.gpu && s.ram
        ? SAY.both
        : s.gpu
          ? SAY.gpu
          : s.ram
            ? SAY.ram
            : p.kind === 'keep'
              ? SAY.keep
              : '이대로는 모자라.';
export const gpuInfo = (name) => gpu(name);
