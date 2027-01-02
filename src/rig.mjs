// 필요한 사양을 분해도로 그린다. 부품의 크기와 개수가 답에 따라 바뀐다.
const pt = (x, y, z) => `${((x - y) * 0.866).toFixed(1)},${((x + y) * 0.5 - z).toFixed(1)}`;
const poly = (ps, fill) => `<polygon points="${ps.join(' ')}" fill="${fill}"/>`;
function box(x, y, z, w, d, h, c) {
  return (
    poly([pt(x, y + d, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x, y + d, z + h)], c[1]) +
    poly([pt(x + w, y, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x + w, y, z + h)], c[2]) +
    poly([pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)], c[0])
  );
}
const top = (z, s) => `<g transform="translate(0 ${-z}) matrix(.866 .5 -.866 .5 0 0)">${s}</g>`;
const M = ['#5b6068', '#33363b', '#24262a'],
  A = ['#d9dce0', '#a4a9b0', '#7e838b'],
  B = ['#2f4a44', '#1f322e', '#172623'],
  O = ['#ff7a45', '#d9480f', '#a83406'];

function fan(x, y, r, c) {
  const blades = Array.from({ length: 9 }, (_, i) => {
    const a = i * 0.698,
      b = a + 0.5;
    return `M${x} ${y}L${(x + r * 0.86 * Math.cos(a)).toFixed(1)} ${(y + r * 0.86 * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(x + r * 0.86 * Math.cos(b)).toFixed(1)} ${(y + r * 0.86 * Math.sin(b)).toFixed(1)}Z`;
  }).join('');
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#17181b" stroke="${c}" stroke-width="2.5"/><path d="${blades}" fill="#4a4e55"/><circle cx="${x}" cy="${y}" r="${r * 0.26}" fill="${c}"/>`;
}
function gpu(t, hot) {
  if (t < 2) {
    const p = [pt(-70, -36, 0), pt(70, -36, 0), pt(70, 36, 0), pt(-70, 36, 0)].join(' ');
    return `<polygon points="${p}" fill="none" stroke="#8b9098" stroke-width="2" stroke-dasharray="6 6"/>`;
  }
  const n = t >= 6 ? 3 : t >= 3 ? 2 : 1,
    w = 50 * n + 26,
    c = hot ? O : M;
  return (
    box(-w / 2, -36, 0, w, 72, 22, c) +
    top(22, Array.from({ length: n }, (_, i) => fan(-w / 2 + 38 + i * 50, 0, 22, hot ? '#ffd9c7' : '#b9bec5')).join(''))
  );
}
const cpu = (hot) =>
  box(-44, -44, 0, 88, 88, 6, B) +
  box(-32, -32, 6, 64, 64, 9, hot ? O : A) +
  top(15, '<path d="M-20-20h14M-20-13h26" stroke="#0006" stroke-width="3"/>');
function ram(gb, hot) {
  const n = gb >= 32 ? 4 : gb >= 16 ? 2 : 1;
  return Array.from({ length: n }, (_, i) => {
    const y = (i - (n - 1) / 2) * 24;
    return (
      box(-66, y - 4, 0, 132, 8, 32, hot ? O : M) +
      Array.from({ length: 6 }, (_, k) => {
        const x = -56 + k * 20;
        return poly(
          [pt(x, y + 4, 8), pt(x + 13, y + 4, 8), pt(x + 13, y + 4, 23), pt(x, y + 4, 23)],
          hot ? '#7d2704' : '#14161a',
        );
      }).join('')
    );
  }).join('');
}
const ssd = () => box(-62, -15, 0, 124, 30, 5, B) + box(-48, -11, 5, 34, 22, 5, M) + box(-6, -11, 5, 34, 22, 5, M);

// 먼지: 나온 지 오래된 부품일수록 많이 쌓인다. 같은 글이면 늘 같은 모양이다.
function dust(w, d, z, age, seed) {
  let r = seed;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  return top(
    z,
    Array.from(
      { length: Math.min(Math.max(age, 0), 10) * 13 },
      () =>
        `<circle class="d" cx="${((rnd() - 0.5) * w).toFixed(1)}" cy="${((rnd() - 0.5) * d).toFixed(1)}" r="${(1 + rnd() * (1.4 + Math.min(age, 10) * 0.22)).toFixed(1)}" opacity="${(0.55 + rnd() * 0.4).toFixed(2)}"/>`,
    ).join(''),
  );
}
const ghost = (w, d) =>
  `<polygon points="${[pt(-w, -d, 0), pt(w, -d, 0), pt(w, d, 0), pt(-w, d, 0)].join(' ')}" fill="none" stroke="#8b9098" stroke-width="2" stroke-dasharray="6 6"/>`;

const Y = [92, 214, 330, 432],
  X = [246, 232, 246, 232];
// rows: { n 이름, v 값, a 나이 설명, g 그림, hot 강조 }
function stack(rows) {
  return `<svg class="rig" viewBox="0 0 470 500" role="img" aria-label="${rows.map((r) => `${r.n} ${r.v}${r.a ? `, ${r.a}` : ''}`).join('. ')}"><path d="M150 40V470" stroke="#6b7078" stroke-width="1.5" stroke-dasharray="3 7"/>
${rows.map((r, i) => `<g class="part" style="--i:${i}"><g transform="translate(150 ${Y[i]})">${r.g}</g><path d="M${X[i]} ${Y[i]}H276" stroke="${r.hot ? '#ff7a45' : '#8b9098'}" stroke-width="1.5"/><text x="286" y="${Y[i] - (r.a ? 16 : 6)}" class="k">${r.n}</text><text x="286" y="${Y[i] + (r.a ? 6 : 17)}" class="v${r.hot ? ' hot' : ''}">${r.v}</text>${r.a ? `<text x="286" y="${Y[i] + 27}" class="k">${r.a}</text>` : ''}</g>`).join('')}</svg>`;
}

const GN = [
  '내장이면 충분',
  '요즘 내장이면 돼',
  'RTX 3050급부터',
  'RTX 4050급부터',
  'RTX 5050급부터',
  'RTX 5060부터',
  'RTX 5070부터',
  'RTX 5070 Ti부터',
];
export function rig(s) {
  const g = s.gpu >= 2;
  return stack([
    { n: '그래픽', v: GN[s.gpu], g: gpu(s.gpu, g), hot: g },
    { n: 'CPU', v: s.win ? '윈도우용 x86' : '최근 3년 안에 나온 것', g: cpu(false) },
    { n: '메모리', v: `${s.ram}GB${s.comfy > s.ram ? `, 넉넉히 ${s.comfy}GB` : ''}`, g: ram(s.ram, !g), hot: !g },
    { n: '저장 공간', v: s.gpu >= 4 ? '1TB부터' : '512GB부터', g: ssd() },
  ]);
}
// 조립 PC 구성 하나를 그린다. hot은 바로 아래 가격보다 좋아진 부품.
export function rigBuild(b, names, hot) {
  return stack([
    { n: '그래픽', v: names.gpu, g: gpu(b.tier, hot.gpu), hot: hot.gpu },
    { n: 'CPU', v: names.cpu, g: cpu(hot.cpu), hot: hot.cpu },
    { n: '메모리', v: `${b.ram}GB`, g: ram(b.ram, hot.ram), hot: hot.ram },
    { n: '저장 공간', v: b.ssd, g: ssd() },
  ]);
}
// 제품 한 개를 확인한 사양만으로 그린다. 구성마다 다른 것은 점선으로 둔다.
export function rigModel(c) {
  const each = '구성마다 달라',
    card = c.gpu >= 2;
  return stack([
    {
      n: '그래픽',
      v: card ? (c.gpuMax ? '연식마다 달라' : '외장 그래픽') : c.mac ? '애플 내장' : '내장 그래픽',
      g: gpu(c.gpu, card),
      hot: card,
    },
    { n: 'CPU', v: c.mac ? '애플 칩' : each, g: cpu(false) },
    {
      n: '메모리',
      v: c.ram ? `${c.ram}GB${c.fixed ? ', 못 늘림' : '부터'}` : each,
      g: c.ram ? ram(c.ram, !card) : ghost(66, 14),
      hot: !!c.ram && !card,
    },
    { n: '저장 공간', v: each, g: ghost(62, 15) },
  ]);
}
// 판매 글에 적힌 컴퓨터를 뜯은 그림. weak는 용도에 모자란 부품.
export function teardown(l, weak, now = new Date().getFullYear()) {
  const old = (y) => (y ? (now - y > 0 ? `${y}년 부품, ${now - y}년 됨` : `${y}년 부품, 최신`) : '');
  const lvl = l.gpu?.lvl ?? 0,
    w = 50 * (lvl >= 6 ? 3 : lvl >= 3 ? 2 : 1) + 26,
    dg = l.gpu && lvl >= 2;
  return stack([
    {
      n: '그래픽',
      v: l.gpu?.name ?? (l.cpu?.mac ? '애플 내장' : l.desk || !l.cpu ? '글에 없음' : '글에 없음, 내장인 듯'),
      a: old(l.gpu?.year),
      g: gpu(lvl, weak.gpu) + (dg ? dust(w, 72, 22, now - (l.gpu.year ?? now), 77) : ''),
      hot: weak.gpu,
    },
    {
      n: 'CPU',
      v: l.cpu?.name ?? '글에 없음',
      a: old(l.cpu?.year),
      g: l.cpu ? cpu(weak.cpu) + dust(64, 64, 15, now - (l.cpu.year ?? now), 41) : ghost(44, 44),
      hot: weak.cpu,
    },
    { n: '메모리', v: l.ram ? `${l.ram}GB` : '글에 없음', g: l.ram ? ram(l.ram, weak.ram) : ghost(66, 14), hot: weak.ram },
    { n: '저장 공간', v: l.ssd ?? '글에 없음', g: l.ssd ? ssd() : ghost(62, 15) },
  ]);
}
// 갈아 끼우는 그림: 헌 부품이 빠지고(out) 새 부품이 들어온다(in). 그림을 저장할 때는 out을 숨긴다.
export function swapRig(l, now, swaps, card, dead, year = new Date().getFullYear()) {
  const was = l.gpu?.lvl ?? 0,
    w = 50 * (was >= 6 ? 3 : was >= 3 ? 2 : 1) + 26,
    dusty = (y) => (y ? Math.max(0, year - y) : 0);
  const oldGpu = gpu(was, false) + (l.gpu && was >= 2 ? dust(w, 72, 22, dusty(l.gpu.year), 77) : '');
  const swap = (a, b) => `<g class="out">${a}</g><g class="in-part">${b}</g>`,
    aged = (y) => (y ? `${year - y}년 된 부품` : '');
  return stack([
    swaps.gpu
      ? {
          n: '그래픽, 새로 끼움',
          v: card.p.name,
          a: `${l.gpu?.name ?? '내장 그래픽'} 대신`,
          g: swap(oldGpu, gpu(card.p.tier, true)),
          hot: true,
        }
      : { n: '그래픽', v: l.gpu?.name ?? '내장 그래픽', a: aged(l.gpu?.year), g: oldGpu },
    {
      n: 'CPU',
      v: l.cpu?.name ?? '모름',
      a: dead ? '윈도우 11 공식 지원이 안 돼' : aged(l.cpu?.year),
      g: cpu(dead) + dust(64, 64, 15, dusty(l.cpu?.year), 41),
      hot: dead,
    },
    swaps.ram
      ? {
          n: '메모리, 더 꽂음',
          v: `${now.ram}GB`,
          a: `${l.ram}GB에서`,
          g: swap(ram(l.ram, false), ram(now.ram, true)),
          hot: true,
        }
      : { n: '메모리', v: `${l.ram}GB`, g: ram(l.ram, false) },
    { n: '저장 공간', v: '그대로 써', g: ssd() },
  ]);
}
