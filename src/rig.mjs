// 필요한 사양을 분해도로 그린다. 부품의 크기와 개수가 답에 따라 바뀐다.
const pt = (x, y, z) => `${((x - y) * 0.866).toFixed(1)},${((x + y) * 0.5 - z).toFixed(1)}`;
const poly = (ps, fill) => `<polygon points="${ps.join(' ')}" fill="${fill}"/>`;
function box(x, y, z, w, d, h, c) {
  return poly([pt(x, y + d, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x, y + d, z + h)], c[1])
    + poly([pt(x + w, y, z), pt(x + w, y + d, z), pt(x + w, y + d, z + h), pt(x + w, y, z + h)], c[2])
    + poly([pt(x, y, z + h), pt(x + w, y, z + h), pt(x + w, y + d, z + h), pt(x, y + d, z + h)], c[0]);
}
const top = (z, s) => `<g transform="translate(0 ${-z}) matrix(.866 .5 -.866 .5 0 0)">${s}</g>`;
const M = ['#5b6068', '#33363b', '#24262a'], A = ['#d9dce0', '#a4a9b0', '#7e838b'], B = ['#2f4a44', '#1f322e', '#172623'], O = ['#ff7a45', '#d9480f', '#a83406'];

function fan(x, y, r, c) {
  const blades = Array.from({ length: 9 }, (_, i) => { const a = i * 0.698, b = a + 0.5; return `M${x} ${y}L${(x + r * 0.86 * Math.cos(a)).toFixed(1)} ${(y + r * 0.86 * Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(x + r * 0.86 * Math.cos(b)).toFixed(1)} ${(y + r * 0.86 * Math.sin(b)).toFixed(1)}Z`; }).join('');
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#17181b" stroke="${c}" stroke-width="2.5"/><path d="${blades}" fill="#4a4e55"/><circle cx="${x}" cy="${y}" r="${r * 0.26}" fill="${c}"/>`;
}
function gpu(t, hot) {
  if (t < 2) { const p = [pt(-70, -36, 0), pt(70, -36, 0), pt(70, 36, 0), pt(-70, 36, 0)].join(' '); return `<polygon points="${p}" fill="none" stroke="#8b9098" stroke-width="2" stroke-dasharray="6 6"/>`; }
  const n = t >= 6 ? 3 : t >= 3 ? 2 : 1, w = 50 * n + 26, c = hot ? O : M;
  return box(-w / 2, -36, 0, w, 72, 22, c) + top(22, Array.from({ length: n }, (_, i) => fan(-w / 2 + 38 + i * 50, 0, 22, hot ? '#ffd9c7' : '#b9bec5')).join(''));
}
const cpu = (hot) => box(-44, -44, 0, 88, 88, 6, B) + box(-32, -32, 6, 64, 64, 9, hot ? O : A) + top(15, '<path d="M-20-20h14M-20-13h26" stroke="#0006" stroke-width="3"/>');
function ram(gb, hot) {
  const n = gb >= 32 ? 4 : gb >= 16 ? 2 : 1;
  return Array.from({ length: n }, (_, i) => { const y = (i - (n - 1) / 2) * 24; return box(-66, y - 4, 0, 132, 8, 32, hot ? O : M) + Array.from({ length: 6 }, (_, k) => { const x = -56 + k * 20; return poly([pt(x, y + 4, 8), pt(x + 13, y + 4, 8), pt(x + 13, y + 4, 23), pt(x, y + 4, 23)], hot ? '#7d2704' : '#14161a'); }).join(''); }).join('');
}
const ssd = () => box(-62, -15, 0, 124, 30, 5, B) + box(-48, -11, 5, 34, 22, 5, M) + box(-6, -11, 5, 34, 22, 5, M);

const GN = ['내장이면 충분', '요즘 내장이면 돼', 'RTX 3050급부터', 'RTX 4050급부터', 'RTX 5050급부터', 'RTX 5060부터', 'RTX 5070부터', 'RTX 5070 Ti부터'];
export function rig(s) {
  const hot = s.gpu >= 2 ? 'gpu' : 'ram';
  const rows = [['gpu', '그래픽', GN[s.gpu], gpu(s.gpu, hot === 'gpu'), 92], ['cpu', 'CPU', s.win ? '윈도우용 x86' : '최근 3년 안에 나온 것', cpu(false), 214], ['ram', '메모리', `${s.ram}GB${s.comfy > s.ram ? `, 넉넉히 ${s.comfy}GB` : ''}`, ram(s.ram, hot === 'ram'), 330], ['ssd', '저장 공간', s.gpu >= 4 ? '1TB부터' : '512GB부터', ssd(), 432]];
  return `<svg class="rig" viewBox="0 0 470 500" role="img" aria-label="${rows.map((r) => `${r[1]} ${r[2]}`).join(', ')}"><path d="M150 40V470" stroke="#6b7078" stroke-width="1.5" stroke-dasharray="3 7"/>
${rows.map(([k, n, v, g, y], i) => `<g class="part" style="--i:${i}"><g transform="translate(150 ${y})">${g}</g><path d="M${k === 'cpu' || k === 'ssd' ? 232 : 246} ${y}H276" stroke="${k === hot ? '#ff7a45' : '#8b9098'}" stroke-width="1.5"/><text x="286" y="${y - 6}" class="k">${n}</text><text x="286" y="${y + 17}" class="v${k === hot ? ' hot' : ''}">${v}</text></g>`).join('')}</svg>`;
}
