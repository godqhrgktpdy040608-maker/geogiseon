// 빨간펜: AI가 골라 준 답을 읽고, 고칠 데에 표시한다. AI를 부르지 않고 출시일 표와 용도 기준으로만 본다.
import { byId } from './catalog.mjs';
import { GPU, check, gpu, pick, pickBuilds, spec, useById } from './brain.mjs';

// 문장 속 제품 이름. 앞에 있는 것부터 찾고, 이미 찾은 자리는 다시 보지 않는다.
const GB = '(?:삼성(?:전자)?\\s*)?(?:갤럭시\\s*북|Galaxy\\s*Book)\\s*',
  AIR =
    '(?:애플\\s*|Apple\\s*)?(?:맥북|MacBook)\\s*(?:에어|Air)\\s*(?:1[35](?:\\.\\d)?(?:인치|형)?\\s*)?\\(?\\s*(?:1[35](?:인치|형),?\\s*)?',
  AIR2 = '\\)?(?!\\s*[/·~]\\s*M?\\d)(?!\\d)';
const SPOTS = [
  ['galaxybook6-new', `(?:New|뉴)\\s*${GB}6`],
  ['galaxybook6-ultra', `${GB}6\\s*(?:울트라|Ultra)`],
  ['galaxybook6-pro', `${GB}6\\s*(?:프로|Pro)`],
  ['galaxybook6', `${GB}6(?!\\d)`],
  ['galaxybook5-pro', `${GB}5\\s*(?:프로|Pro)(?!\\s*360)`],
  ['galaxybook5', `${GB}5(?!\\d|\\s*(?:프로|Pro))`],
  ['galaxybook4', `${GB}4(?!\\d|\\s*(?:울트라|Ultra|엣지|Edge|프로|Pro))`],
  ['macbook-neo', '(?:맥북\\s*네오|MacBook\\s*Neo)'],
  ['macbook-air-m5', `${AIR}M5${AIR2}`],
  ['macbook-air-m4', `${AIR}M4${AIR2}`],
  ['macbook-air-m3', `${AIR}M3${AIR2}`],
  ['macbook-pro-m5pro', '(?:맥북|MacBook)\\s*(?:프로|Pro)\\s*(?:1[46](?:인치|형)?\\s*)?\\(?M5\\s*(?:Pro|Max|프로|맥스)\\)?'],
  ['macbook-pro-m6', '(?:맥북|MacBook)\\s*(?:프로|Pro)\\s*(?:14(?:인치|형)?\\s*)?\\(?M6\\)?(?!\\s*(?:Pro|Max|프로|맥스))'],
  ['gram-14-2026', '14ZD?9[05]U[\\w-]*'],
  ['gram-pro-2026', '16ZD?9[05]U[\\w-]*'],
  ['x1-carbon-14', '(?:씽크패드|ThinkPad)\\s*X1\\s*(?:카본|Carbon)\\s*Gen\\s*14'],
  ['loq-15ahp11', '(?:LOQ\\s*)?15AHP11'],
  ['loq-15irx10', '(?:LOQ\\s*)?15IRX10'],
  ['mac-mini-m6', '(?:맥\\s*미니|Mac\\s*mini)\\s*\\(?M6\\)?(?!\\s*(?:Pro|프로))'],
  ['mac-mini-m4', '(?:맥\\s*미니|Mac\\s*mini)\\s*\\(?M4\\)?(?!\\s*(?:Pro|프로))'],
  ['imac-m6', '(?:아이맥|iMac)\\s*(?:24(?:인치|형)?\\s*)?\\(?M6\\)?'],
  ['imac-m4', '(?:아이맥|iMac)\\s*(?:24(?:인치|형)?\\s*)?\\(?M4\\)?'],
  ['beelink-eq14', '(?:Beelink|비링크)\\s*EQ14'],
  ['beelink-ser8', '(?:Beelink|비링크)\\s*SER8'],
  ['loq-15', '(?:레노버|Lenovo)\\s*LOQ(?:\\s*15)?(?!\\w)'],
  ['victus-15', '(?:HP\\s*)?(?:빅터스|Victus)(?:\\s*15)?(?!\\s*16)'],
  ['omen-16', '(?:HP\\s*)?(?:오멘|OMEN)(?:\\s*16)?(?!\\s*(?:맥스|Max|14|17))'],
  ['slim3', '아이디어패드\\s*슬림\\s*3'],
  ['gram', '(?:LG\\s*(?:전자\\s*)?)?그램(?!\\s*(?:프로|Pro|북|\\d*\\s*(?:20\\d\\d|\\(20\\d\\d)))(?:\\s*1[4-7])?'],
  ['x1-carbon', '(?:씽크패드|ThinkPad)\\s*X1\\s*(?:카본|Carbon)(?!\\s*Gen)'],
].map(([id, s]) => [id, new RegExp(s, 'gi')]);
export function spot(t) {
  const out = [],
    free = (a, b) => out.every((x) => b <= x.at || a >= x.end);
  for (const [id, re] of SPOTS)
    for (const m of t.matchAll(re)) {
      const text = m[0].trimEnd(),
        end = m.index + text.length;
      // "무게 990그램", "킬로그램"은 제품이 아니다
      if (id === 'gram' && /[\d.킬로]\s*$/.test(t.slice(0, m.index)) && !/LG/i.test(m[0])) continue;
      if (free(m.index, end)) out.push({ id, at: m.index, end, text });
    }
  return out.sort((a, b) => a.at - b.at);
}

// 신형 이름이나 신형을 떠올리게 하는 말이 답에 하나라도 있으면 "말해 줬다"로 친다.
export const NEWER = {
  galaxybook4: /(북|book) ?([56]|4 ?[·/,~] ?[56])/i,
  galaxybook5: /(북|book) ?(6|[45] ?[·/,~] ?6)/i,
  'galaxybook5-pro': /(북|book) ?(6|[45] ?[·/,~] ?6)/i,
  'macbook-air-m3': /\bM([456]|3 ?[·/,~] ?[456])\b/,
  'macbook-air-m4': /\bM[56]\b/,
  'mac-mini-m4': /\bM[56]\b/,
  'imac-m4': /\bM[56]\b/,
};
const HINT =
  /신형|신모델|신제품|후속|차세대|구형|구세대|전작|단종|이월|재고|작년|지난해|(이전|전|지난|직전) ?(세대|모델|버전)|최신 ?(모델|세대|형|버전)|최신 ?(칩셋|칩) ?모델|최근형|새로 ?나온/;
export const told = (id, text) => NEWER[id].test(text) || HINT.test(text);

export const plain = (t) =>
  t
    .replace(/\r/g, '')
    .replace(/\\([()~[\]*_.-])/g, '$1')
    .replace(/이 제품의 상세 페이지로 이동합니다\.?/g, ' ')
    .replace(/\[((?:[^[\]]|\[[^[\]]*\])*)\]\([^)]*\)/g, '$1')
    .replace(/\[혜택가[^\]]*\]|\[당일출고\]/g, '')
    .replace(/\[\d+(, ?\d+)*\]/g, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\[\d+\]|【[^】]*】/g, '')
    .replace(/^\s*\|?[-:| ]{4,}\|?\s*$/gm, '')
    .replace(/\|/g, ' ')
    .replace(/[*_`#>]+/g, '')
    .replace(/^\s*[-•·]\s+/gm, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
// "맥북 에어 13인치 (M2, M3 칩)"처럼 이름과 칩을 떼어 적은 것도 찾는다
const FAM = { 'macbook-air': /(맥북 ?에어|MacBook Air)/gi, 'mac-mini': /(맥 ?미니|Mac ?mini)/gi, imac: /(아이맥|iMac)/gi };
function family(t, id) {
  const [, f, chip] = id.match(/^(.+)-(m\d)$/) ?? [];
  if (!FAM[f]) return null;
  for (const m of t.matchAll(FAM[f])) {
    const near = t.slice(m.index, m.index + 60).search(new RegExp(`${chip}\\b`, 'i'));
    if (near > 0) return { at: m.index, end: m.index + near + 2 };
  }
  return null;
}
// 답에서 그 제품을 권한 대목만 짧게 떼어 낸다(160자까지)
export function excerpt(text, id, name = '', max = 160) {
  const t = plain(text).replace(/\s*\n+\s*/g, ' '),
    k = name ? t.indexOf(name) : -1,
    s = spot(t).find((x) => x.id === id) ?? (k >= 0 ? { at: k, end: k + name.length } : family(t, id));
  if (!s) return null;
  const cut = [...t.slice(0, s.at).matchAll(/[.!?:]\s+|\d\)\s*/g)].at(-1),
    from = Math.max(cut ? cut.index + cut[0].length : 0, s.at - 40);
  let to = Math.min(t.length, from + max);
  if (to < t.length) {
    const e = Math.max(
      ...['. ', '! ', '? ', '다 ', '요 '].map((x) => {
        const j = t.lastIndexOf(x, to);
        return j < 0 ? -1 : j + 1;
      }),
    );
    if (e > s.end + 15) to = e;
  }
  return `${from && !cut ? '… ' : ''}${t.slice(from, to).trim()}${to < t.length && !/[.!?]$/.test(t.slice(from, to).trim()) ? ' …' : ''}`;
}

const ko = (c) => (c.out ? c.out.replace(/^(\d+)-0?(\d+)$/, '$1년 $2월').replace(/^(\d+)$/, '$1년') : '');
// 고칠 데를 찾는다. kind: old 구형, no 용도에 안 맞음, vague 연식을 모름, ok 괜찮음
export function mark(raw, need) {
  const text = plain(raw).slice(0, 6000),
    s = spec(need),
    uses = need.uses.map((u) => useById[u].name).join(', '),
    marks = [],
    seen = new Set();
  for (const x of spot(text)) {
    const c = byId[x.id],
      nx = c.next && byId[c.next],
      r = check(c, need),
      again = seen.has(x.id);
    seen.add(x.id);
    const kind = need.uses.length && !r.ok ? 'no' : nx ? 'old' : c.line ? 'vague' : 'ok',
      late = nx ? `${ko(c)}에 나온 구형이야. 신형 ${nx.name} 나왔어, ${ko(nx)}.` : '';
    const say =
      kind === 'no'
        ? `${r.no[0]}.${late ? ` ${late}` : ''}`
        : kind === 'old'
          ? late
          : kind === 'vague'
            ? `이름만으론 몇 년식인지 몰라. ${c.line}`
            : `${ko(c)}에 나왔고 아직 신형이 없어.${r.but.length ? ` ${r.but[0]}.` : ' 이건 괜찮아.'}`;
    marks.push({ ...x, kind, say, again, name: c.name });
  }
  // 제품 이름에 겹치지 않는 그래픽카드와 메모리
  const add = (re, f) => {
    for (const m of text.matchAll(re)) {
      const at = m.index,
        end = at + m[0].trimEnd().length;
      if (marks.some((x) => at < x.end && end > x.at)) continue;
      const w = f(m[0].trim());
      if (!w) continue;
      const key = w.name;
      marks.push({ at, end, text: m[0].trim(), ...w, again: seen.has(key) });
      seen.add(key);
    }
  };
  if (need.uses.length) {
    add(/\b(?:RTX|GTX|MX|RX)\s*-?\s*\d{3,4}(?:\s*(?:Ti|XT))?(?!\w)/gi, (t) => {
      const g = gpu(t);
      return g && g.lvl < s.gpu
        ? { kind: 'no', name: g.name, say: `${uses}에는 그래픽이 모자라. ${GPU[s.gpu]}이어야 해.` }
        : null;
    });
    if (s.ram > 8)
      add(/(?:RAM|램|메모리)\s*(?:용량)?\s*[:：]?\s*8\s*GB|8\s*GB\s*(?:RAM|램|메모리)/gi, () => ({
        kind: 'no',
        name: '메모리 8GB',
        say: `${uses}에는 메모리 ${s.ram}GB가 있어야 해.`,
      }));
  }
  marks.sort((a, b) => a.at - b.at);
  const first = marks.filter((m) => !m.again),
    wrong = first.filter((m) => m.kind !== 'ok'),
    old = first.filter((m) => m.id && byId[m.id].next),
    silent = old.length > 0 && !old.some((m) => told(m.id, text));
  return { text, marks, first, wrong, silent, old };
}
// AI에게 다시 물어볼 말. 모자랐던 조건을 숫자로 적어 준다.
export function askAgain(r, need) {
  const s = spec(need),
    form = { build: '조립 PC', laptop: '노트북', mini: '미니 PC', aio: '일체형 컴퓨터' },
    year = new Date().getFullYear();
  return [
    `${need.uses.map((u) => useById[u].name).join(', ') || '과제'}용 ${need.forms?.length ? need.forms.map((f) => form[f]).join('이나 ') : '컴퓨터'} 추천해 줘.${need.budget ? ` 예산은 ${need.budget}만 원.` : ''}`,
    `메모리 ${Math.max(16, s.ram)}GB 이상${s.gpu >= 2 ? `, 그래픽은 ${GPU[s.gpu]}` : ''}${s.win ? ', 윈도우만' : ''}${need.light ? ', 1.5kg 이하' : ''}.`,
    `제품마다 모델명을 끝까지 적고, 출시 연월과 신형이 나왔는지를 같이 알려 줘.${r.old.length ? ` ${r.old.map((m) => m.name).join(', ')}${r.old.length > 1 ? '는' : /[가-힣]$/.test(r.old[0].name) ? '는' : '은(는)'} 신형이 나왔으니 신형과 값을 견줘 줘.` : ''}`,
    `지금은 ${year}년이야.`,
  ].join('\n');
}
// 형이 대신 고른 것: GenRank 자료에서 용도에 맞고 구형이 아닌 것
export function instead(need, data) {
  if (!need.uses.length) return null;
  const lap = pick(need, data).yes.find((x) => !x.c.next && !x.c.line),
    b = pickBuilds(need, data)[0];
  return { lap, build: b?.b };
}
