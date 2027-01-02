import { BUILDS, CATALOG, PARTS, byId } from './catalog.mjs';

const RIOT = 'https://support.riotgames.com/';
// ram은 최소, comfy는 편하게 쓰는 양(우리 기준). src가 있으면 공식 요구 사양을 확인한 용도.
export const USES = [
  {
    id: 'doc',
    name: '과제·인강·문서',
    re: /과제|인강|문서|한글|워드|엑셀|ppt|피피티|레포트|리포트|강의|필기|사무|인터넷|유튜브 ?(시청|보)|넷플/i,
    ram: 8,
    comfy: 16,
    gpu: 0,
    say: '웬만한 컴퓨터면 다 돼. 노트북으로 살 거면 무게랑 배터리를 봐.',
    q: ['electronics-computers-best-general', 'laptops-everyday-productivity-ko'],
  },
  {
    id: 'lol',
    name: '롤',
    re: /롤(?!링|렉)|리그 ?오브|lol\b|전략적 ?팀|롤토/i,
    ram: 8,
    comfy: 16,
    gpu: 0,
    say: '공식 권장이 내장 그래픽(UHD 630)이라 비싼 게이밍 컴퓨터는 필요 없어.',
    src: RIOT + 'en-us/league-of-legends/performance/minimum-and-recommended-system-requirements-league-of-legends',
    q: ['electronics-computers-best-general', 'budget-laptops-strong-performance-ko'],
  },
  {
    id: 'valorant',
    name: '발로란트',
    re: /발로|valorant/i,
    ram: 8,
    comfy: 16,
    gpu: 0,
    like: 2,
    win: true,
    say: '60프레임은 내장으로도 되지만 144프레임은 공식 기준이 GTX 1050 Ti야. 공식 사양에 맥은 없어.',
    src: RIOT + 'ko-kr/valorant/support-tools/minimum-recommended-pc-specs',
    q: ['electronics-computers-best-general-2', 'budget-laptops-strong-performance-ko'],
  },
  {
    id: 'pubg',
    name: '배틀그라운드',
    re: /배그|배틀 ?그라운드|pubg/i,
    ram: 16,
    comfy: 16,
    gpu: 2,
    like: 3,
    win: true,
    say: '공식 권장이 GTX 1060에 메모리 16GB야. 외장 그래픽이 있어야 해.',
    src: 'https://store.steampowered.com/app/578080/PUBG_BATTLEGROUNDS/',
    q: ['electronics-computers-best-general-2', 'budget-laptops-strong-performance-ko'],
  },
  {
    id: 'aaa',
    name: '고사양 게임',
    re: /고사양|스팀|steam|사이버펑크|몬헌|몬스터 ?헌터|엘든|gta|게이밍|게임(?!은 안)/i,
    ram: 16,
    comfy: 32,
    gpu: 4,
    win: true,
    say: '최신 대작은 RTX 5050이나 4060부터 보는 게 마음 편해.',
    q: ['electronics-computers-best-general-2'],
  },
  {
    id: 'code',
    name: '코딩',
    re: /코딩|개발|프로그래밍|파이썬|자바|컴공|vs ?code/i,
    ram: 16,
    comfy: 32,
    gpu: 0,
    say: '그래픽보다 메모리야. 16GB 밑으로는 가지 마.',
    q: ['laptops-software-development-ko'],
  },
  {
    id: 'video',
    name: '영상 편집',
    re: /영상|프리미어|에펙|애프터|다빈치|유튜브 ?편집|편집/i,
    ram: 16,
    comfy: 32,
    gpu: 1,
    like: 3,
    say: '짧은 영상은 16GB로 되고, 4K로 오래 작업하면 32GB랑 외장 그래픽을 봐.',
    q: ['laptops-software-development-ko', 'budget-laptops-strong-performance-ko'],
  },
  {
    id: 'photo',
    name: '포토샵·디자인',
    re: /포토샵|일러스트|디자인|피그마|라이트룸/i,
    ram: 16,
    comfy: 16,
    gpu: 0,
    say: '그래픽보다 화면 색이랑 메모리를 봐.',
    q: ['electronics-computers-best-general', 'laptops-software-development-ko'],
  },
  {
    id: 'cad',
    name: '오토캐드',
    re: /오토 ?캐드|autocad|캐드|cad\b/i,
    ram: 16,
    comfy: 32,
    gpu: 1,
    like: 4,
    noArm: true,
    say: '공식 권장은 메모리 32GB에 그래픽 8GB, 기본은 8GB에 2GB야. 과제용은 그 사이로 잡으면 돼.',
    src: 'https://graitec.com/us/blog/system-requirements-autocad-2026/',
    q: ['budget-laptops-strong-performance-ko', 'laptops-software-development-ko'],
  },
  {
    id: 'solidworks',
    name: '솔리드웍스',
    re: /솔리드 ?웍스|솔웍|solidworks|카티아|catia|인벤터/i,
    ram: 16,
    comfy: 32,
    gpu: 2,
    win: true,
    say: '맥은 안 되고, 윈도우 홈도 공식 지원이 아니야. 메모리는 16GB가 최소야.',
    src: 'https://www.solidworks.com/support/system-requirements',
    q: ['budget-laptops-strong-performance-ko', 'electronics-computers-best-general-2'],
  },
];
export const useById = Object.fromEntries(USES.map((u) => [u.id, u]));

export function money(t) {
  let m = t.match(/(\d{2,3}(?:\.\d)?)\s*만/);
  if (m) return +m[1];
  m = t.match(/(\d{1,3}(?:,\d{3})+|\d{6,7})\s*원?/);
  if (m) {
    const v = +m[1].replace(/,/g, '') / 1e4;
    if (v >= 5 && v <= 900) return Math.round(v);
  }
  return null;
}
export const FORMS = [
  { id: 'build', name: '조립 PC', re: /조립|데스크 ?(탑|톱)|본체|desktop/i },
  { id: 'laptop', name: '노트북', re: /노트북|랩탑|laptop/i },
  { id: 'mini', name: '미니 PC', re: /미니 ?(pc|피씨|컴퓨터)|맥 ?미니|데스크 ?(탑|톱)/i },
  { id: 'aio', name: '일체형', re: /일체형|올인원|아이맥/i },
];
const BRANDS = [
  ['mac', /맥북|애플|아이맥|맥(?!북)|apple|mac/i],
  ['삼성', /삼성|갤럭시 ?북/],
  ['LG', /lg|엘지|그램/i],
  ['레노버', /레노버|lenovo|씽크패드/i],
  ['HP', /hp|오멘|빅터스/i],
];
export const BRAND_PAGES = [
  ['samsung', '삼성', '삼성'],
  ['apple', 'mac', '애플'],
  ['lg', 'LG', 'LG'],
  ['lenovo', '레노버', '레노버'],
  ['hp', 'HP', 'HP'],
]; // 주소, brandOf 값, 이름
export const brandOf = (c) =>
  c.mac
    ? 'mac'
    : /갤럭시북|삼성/.test(c.name)
      ? '삼성'
      : /LG/.test(c.name)
        ? 'LG'
        : /레노버|씽크패드/.test(c.name)
          ? '레노버'
          : /^HP/.test(c.name)
            ? 'HP'
            : null;
// "노트북 말고", "게임은 안 해"처럼 싫다고 한 말을 떼어 낸다
const NOT =
  /([^\s,.]+(?:\s?(?:pc|피씨|컴퓨터))?)\s*(?:은|는|이|가|을|를|도)?\s*(?:말고|빼고|제외|아닌|아니고|아니라|싫\S*|필요\s*없\S*|안\s*(?:해|하|함|할|살|사|돼|되|쓰|써|쓸|봐|볼)\S*)/gi;
export function readNeed(t) {
  const off = [];
  const yes = t.replace(NOT, (_, w) => {
    off.push(w);
    return ' ';
  });
  const no = off.join(' ');
  let uses = USES.filter((u) => u.re.test(yes)).map((u) => u.id);
  // "배그 게임"처럼 이름을 말한 게임이 있으면 뭉뚱그린 '게임'은 뺀다
  const named = uses.some((u) => ['lol', 'valorant', 'pubg'].includes(u));
  if (named && !/고사양|스팀|steam|사이버|몬헌|몬스터|엘든|gta/i.test(yes)) uses = uses.filter((u) => u !== 'aaa');
  const light = /가벼|가볍|무게|들고 ?다|휴대/.test(yes);
  let forms = FORMS.filter((f) => f.re.test(yes)).map((f) => f.id);
  const notForms = FORMS.filter((f) => f.re.test(no)).map((f) => f.id);
  if (!forms.length && notForms.length) forms = FORMS.map((f) => f.id).filter((f) => !notForms.includes(f));
  if (!forms.length && light) forms = ['laptop'];
  return { uses, forms, budget: money(t), light, avoid: BRANDS.filter(([, re]) => re.test(no)).map(([b]) => b) };
}
// 아무 말이 없으면 조립 PC부터, 노트북도 같이 보여 준다
export const formsOf = (need) => (need.forms?.length ? need.forms : need.light ? ['laptop'] : ['build', 'laptop']);
export function spec(need) {
  const us = need.uses.map((u) => useById[u]);
  const max = (k) => Math.max(0, ...us.map((u) => u[k] ?? 0));
  return {
    ram: max('ram'),
    comfy: max('comfy'),
    gpu: max('gpu'),
    like: Math.max(max('like'), max('gpu')),
    win: us.some((u) => u.win),
    noArm: us.some((u) => u.noArm),
  };
}
export const GPU = [
  '내장 그래픽이면 충분',
  '요즘 내장 그래픽',
  'GTX 1650이나 RTX 3050 이상',
  'RTX 4050이나 3060 이상',
  'RTX 5050이나 4060 이상',
  'RTX 5060 이상',
];

export function check(c, need) {
  const s = spec(need),
    no = [],
    but = [];
  if (c.weak && need.uses.some((u) => u !== 'doc')) no.push('CPU가 문서랑 영상 보는 용도야');
  if (s.win && c.mac) no.push('맥에서는 안 돼');
  else if (s.noArm && c.mac) but.push('윈도우용이랑 달라서 학교 프로그램이 맞는지 확인해야 해');
  if (c.gpu < s.gpu && c.gpuMax >= s.gpu) but.push(`연식마다 그래픽이 달라. ${GPU[s.gpu]}인지 꼭 확인해`);
  else if (c.gpu < s.gpu) no.push(`그래픽이 모자라. ${GPU[s.gpu]}이어야 해`);
  else if (c.gpu < s.like) but.push('돌아는 가는데 옵션을 낮춰야 할 수 있어');
  if (c.ram && c.ram < s.ram)
    (c.fixed ? no : but).push(c.fixed ? `메모리가 ${c.ram}GB인데 나중에 못 늘려` : `${c.ram}GB로도 팔아. ${s.ram}GB인지 확인해`);
  else if (c.ram && c.ram < s.comfy && c.ram === 8)
    but.push(c.fixed ? '메모리 8GB에 못 늘려서 창을 많이 띄우면 답답해' : '기본이 8GB야. 16GB로 골라');
  else if (!c.ram) but.push(`메모리가 ${Math.max(16, s.ram)}GB인지 확인해`);
  if (need.light && !c.form && c.kg > 1.5) no.push(`${c.kg}kg이라 들고 다니기엔 무거워`);
  if (need.budget && c.won) {
    if (c.won > need.budget * 1.6) no.push(`새 제품이 ${c.won}만 원부터라 예산이랑 너무 멀어`);
    else if (c.won > need.budget) but.push(`새 제품은 ${c.won}만 원부터라 예산을 넘어. 중고로 봐`);
  }
  return { ok: !no.length, no, but };
}
// GenRank 집계에서 이 제품을 권한 횟수. 한 답에 별칭이 같이 나올 수 있어 가장 많이 나온 이름 하나로 세고 "적어도"로 말한다.
export const FORM_Q = {
  mini: ['electronics-computers-best-general-4'],
  aio: ['electronics-computers-best-general-3'],
  part: ['graphics-cards-offer-value-gamers-ko', 'electronics-gaming-best-general-3'],
};
export function votes(c, data, slugs) {
  const by = {};
  let trials = 0,
    slug = null,
    top = 0;
  for (const q of data?.questions ?? []) {
    if (slugs && !slugs.includes(q.slug)) continue;
    trials += q.trials;
    for (const it of q.items) {
      if (it.c !== c.id) continue;
      const sum = Object.values(it.by).reduce((a, b) => a + b, 0);
      if (sum > top) {
        top = sum;
        slug = it.slug;
      }
      for (const [m, n] of Object.entries(it.by)) (by[m] ??= {})[q.slug] = Math.max(by[m][q.slug] ?? 0, n);
    }
  }
  const per = Object.fromEntries(Object.entries(by).map(([m, o]) => [m, Object.values(o).reduce((a, b) => a + b, 0)]));
  return { per, ais: Object.keys(per).length, n: Object.values(per).reduce((a, b) => a + b, 0), trials, slug };
}
export function pick(need, data, form = 'laptop') {
  const slugs = FORM_Q[form] ?? [...new Set(need.uses.flatMap((u) => useById[u].q))];
  const all = CATALOG.filter((c) => (c.form ?? 'laptop') === form && !need.avoid?.includes(brandOf(c)))
    .map((c) => ({ c, v: votes(c, data, slugs), r: check(c, need) }))
    .filter((x) => x.v.n);
  const score = (x) =>
    x.v.n +
    x.v.ais * 2 -
    x.r.but.length * 3 -
    (x.c.next ? 4 : 0) -
    (x.c.mac && need.uses.some((u) => useById[u].noArm) ? 8 : 0) -
    (x.c.line ? 12 : 0);
  return {
    slugs,
    yes: all.filter((x) => x.r.ok).sort((a, b) => score(b) - score(a)),
    no: all.filter((x) => !x.r.ok).sort((a, b) => b.v.n - a.v.n),
  };
}
// 조립 PC를 최대 세 개 고른다: 되는 것 중 제일 싼 것, 편하게 쓸 것, AI가 부품을 가장 많이 추천한 것
export function pickBuilds(need, data) {
  const s = spec(need),
    out = [];
  const can = BUILDS.filter((b) => b.tier >= s.gpu && b.ram >= s.ram),
    inB = can.filter((b) => !need.budget || b.won <= need.budget);
  const add = (b, why) => {
    if (b && !out.some((x) => x.b === b)) out.push({ b, why });
  };
  if (!inB.length) {
    add(can[0], '되는 것 중 제일 싼 구성');
    return out;
  }
  add(inB[0], '되는 것 중 제일 싼 구성');
  add(
    inB.find((b) => b.tier >= s.like && b.ram >= s.comfy),
    '넉넉하게 쓸 구성',
  );
  if (need.uses.includes('aaa'))
    add(
      inB.find((b) => b.tier >= 6),
      '화면이 QHD 이상이면',
    );
  if (s.like >= 2) {
    const n = (b) => [b.cpuId, b.gpuId].reduce((a, id) => a + (id ? votes({ id }, data, FORM_Q.part).ais : 0), 0);
    const best = inB
      .filter((b) => n(b) > 0 && b.tier >= s.like && b.tier <= Math.max(5, s.gpu))
      .sort((a, b) => n(b) - n(a) || a.won - b.won)[0];
    add(best, 'AI가 많이 추천한 부품으로 짠 구성');
  }
  return out.slice(0, 3).sort((a, b) => a.b.won - b.b.won);
}
// 이 구성으로 되는 일: 2 편하게, 1 되긴 함, 0 모자람
export const can = (b, u) =>
  b.tier < u.gpu || b.ram < u.ram ? 0 : b.tier >= Math.max(u.like ?? 0, u.gpu) && b.ram >= u.comfy ? 2 : 1;
// 돈을 더 쓰면 되는 일이 늘거나 편해지는 다음 구성. 없으면 null
export function nextStep(i) {
  for (let k = i + 1; k < BUILDS.length; k++) {
    const up = USES.filter((u) => can(BUILDS[k], u) > can(BUILDS[i], u));
    if (up.length) return { b: BUILDS[k], up };
  }
  return null;
}
// 더 싼데 되는 일이 더 많거나 편한 구성. 비싸다고 늘 더 되는 것은 아니다.
export const cheaperBetter = (i) =>
  BUILDS.slice(0, i).find(
    (b) => USES.every((u) => can(b, u) >= can(BUILDS[i], u)) && USES.some((u) => can(b, u) > can(BUILDS[i], u)),
  ) ?? null;
// 할 수 있는 일이 똑같은 더 싼 구성
export const cheaperSame = (i) => BUILDS.slice(0, i).find((b) => USES.every((u) => can(b, u) === can(BUILDS[i], u))) ?? null;
// 같은 용도를 중고 본체로 살 때 찾을 부품. 그래픽 이름은 gpu()의 등급과 같다.
const USED_GPU = {
  2: ['GTX 1660', 'RTX 3050'],
  3: ['RTX 2060', 'RTX 3060', 'RX 6600'],
  4: ['RTX 3070', 'RTX 4060', 'RX 6700 XT'],
  5: ['RTX 4070', 'RTX 5060'],
};
export function usedSpec(need) {
  const s = spec(need),
    g = Math.min(Math.max(s.gpu, s.like), 5);
  return {
    gpu: g >= 2 ? USED_GPU[g] : [],
    cpu: g >= 2 ? '인텔 10세대 i5나 라이젠 5 3600 이상' : '인텔 8세대나 라이젠 3000번대 이상',
    ram: Math.max(s.ram, 16),
    search: g >= 2 ? USED_GPU[g].map((x) => `${x} 본체`) : ['i5 10400 본체', '라이젠 5600G 본체'],
  };
}
const INTEL = { 3: 2012, 4: 2013, 5: 2015, 6: 2015, 7: 2016, 8: 2017, 9: 2019, 10: 2019, 11: 2020, 12: 2022, 13: 2023, 14: 2024 };
const RYZEN = { 1: 2017, 2: 2018, 3: 2019, 4: 2020, 5: 2021, 6: 2022, 7: 2023, 8: 2024, 9: 2024 };
const DESK = { 1: 2017, 2: 2018, 3: 2019, 4: 2022, 5: 2020, 7: 2022, 8: 2024, 9: 2024 }; // 라이젠 데스크톱
// 라이젠 2000번대는 그래픽이 없는 데스크톱 모델만 윈도우 11 지원 목록에 있다(learn.microsoft.com, 2026-12-29 확인).
const ZEN2000 = /^2(300x|500x|600[xe]?|700[xe]?)$/i;
const MAC = { 1: 2020, 2: 2022, 3: 2023, 4: 2024, 5: 2025, 6: 2026 };
export function cpu(t) {
  let m;
  if ((m = t.match(/(?:울트라|ultra)\s*[- ]?([579])\s*(?:프로세서\s*)?[- ]?(\d)(\d{2})/i)))
    return { name: `코어 울트라 ${m[1]} ${m[2]}${m[3]}`, year: { 1: 2024, 2: 2025, 3: 2026 }[m[2]] ?? null, w11: true, lvl: 1 };
  if ((m = t.match(/\bi([3579])\s*[- ]?\s*(\d{4,5})(?:\s?(kf|ks|k|f|t|u|p|hq|hk|hs|hx|h|g\d|y|s)\b)?/i))) {
    const d = m[2],
      g = d.length === 5 ? +d.slice(0, 2) : d[0] === '1' ? +d.slice(0, 2) : +d[0];
    return {
      name: `i${m[1]}-${d}${(m[3] ?? '').toUpperCase()} (${g}세대)`,
      year: INTEL[g] ?? null,
      w11: g >= 8,
      lvl: g >= 11 ? 1 : 0,
    };
  }
  if ((m = t.match(/\bi([3579])\D{0,8}(\d{1,2})\s*세대|(\d{1,2})\s*세대\D{0,8}\bi([3579])/i))) {
    const g = +(m[2] ?? m[3]);
    return { name: `i${m[1] ?? m[4]} ${g}세대`, year: INTEL[g] ?? null, w11: g >= 8, lvl: g >= 11 ? 1 : 0 };
  }
  if ((m = t.match(/(?:라이젠|ryzen)\s*ai\s*(?:max\+?\s*)?[3579]\s*(?:hx\s*)?(\d)\d{2}/i)))
    return { name: '라이젠 AI ' + m[1] + '00 시리즈', year: m[1] === '4' ? 2026 : 2024, w11: true, lvl: 1 };
  if (
    (m = t.match(/(?:라이젠|ryzen|\br)\s*-?\s*([3579])\s*[- ]?\s*(?:pro\s*)?(\d{4})(?:\s?(x3d|xt|x|ge|gt|g|f|hs|hx|h|u|e)\b)?/i))
  )
    return {
      name: `라이젠 ${m[1]} ${m[2]}${(m[3] ?? '').toUpperCase()}`,
      year: RYZEN[m[2][0]] ?? null,
      w11: +m[2][0] >= 3 || ZEN2000.test(m[2] + (m[3] ?? '')),
      lvl: +m[2][0] >= 6 ? 1 : 0,
    };
  if ((m = t.match(/(?:라이젠|ryzen)\s*([3579])\s*(2\d{2})\b/i)))
    return { name: `라이젠 ${m[1]} ${m[2]}`, year: 2025, w11: true, lvl: 1 };
  if ((m = t.match(/(?:코어|core)\s*([3579])\s*[- ]?\s*([123])(\d{2})\s*[uh]?/i)))
    return { name: `코어 ${m[1]} ${m[2]}${m[3]}`, year: { 1: 2024, 2: 2025, 3: 2026 }[m[2]], w11: true, lvl: 0 };
  if (
    (m = t.match(/(?:맥북|macbook|애플|apple)[\s\S]*?\bm([1-6])\b\s*(pro|max|프로|맥스)?/i)) ||
    (m = t.match(/\bm([1-6])\b\s*(pro|max|프로|맥스)?[\s\S]*?(?:맥북|macbook)/i))
  )
    return { name: `애플 M${m[1]}${m[2] ? ' ' + m[2] : ''}`, year: MAC[m[1]], w11: true, lvl: m[2] ? 3 : 1, mac: true };
  if ((m = t.match(/(?:라이젠\s*\d?\s*[- ]?\s*)?(?<!\d)([1-57-9])([4-9]\d0)\s?(x3d|xt|x|gt|g|f)(?![a-z])/i)))
    return {
      name: `라이젠 ${m[1]}${m[2]}${m[3].toUpperCase()}`,
      year: DESK[m[1]] ?? null,
      w11: +m[1] >= 3 || ZEN2000.test(m[1] + m[2] + m[3]),
      lvl: 0,
      desk: true,
    };
  if ((m = t.match(/\b(n(?:95|97|100|150|200|4\d{3}|5\d{3}|6000))\b|셀러론|celeron|펜티엄|pentium/i)))
    return { name: m[1]?.toUpperCase() ?? '셀러론·펜티엄급', year: null, w11: null, lvl: 0, weak: true };
  return null;
}
export function gpu(t) {
  const a = t.match(/\brx\s*-?\s*(\d{3,4})\s*(xt)?/i);
  if (a) {
    const n = +a[1];
    return {
      name: `RX ${n}${a[2] ? ' XT' : ''}`,
      lvl: n >= 9000 ? 5 : n >= 7700 ? 5 : n >= 7600 || (n >= 6700 && n < 7000) ? 4 : n >= 6600 && n < 6700 ? 3 : 2,
      year: n >= 9000 ? 2025 : n >= 7000 ? 2023 : n >= 6000 ? 2021 : n >= 5000 ? 2019 : 2017,
    };
  }
  const m = t.match(/\b(rtx|gtx|mx)\s*-?\s*(\d{3,4})\s*(ti)?/i);
  if (!m) return null;
  const k = m[1].toUpperCase(),
    n = +m[2],
    x = n % 100;
  const lvl =
    k === 'MX'
      ? 1
      : k === 'GTX'
        ? n >= 1650 || n === 1060 || (n >= 1070 && n < 1100)
          ? 2
          : n >= 1050
            ? 2
            : 1
        : n >= 5060 && n < 6000
          ? 5
          : n === 5050 || n === 4060 || n === 3070 || n === 3080
            ? 4
            : n >= 4070 && n < 5000
              ? 5
              : n === 4050 || n === 3060 || (n >= 2060 && n < 3000)
                ? 3
                : 2;
  const year =
    n === 3050
      ? 2022
      : k === 'RTX'
        ? { 2: 2019, 3: 2021, 4: 2023, 5: 2025 }[Math.floor(n / 1000)]
        : k === 'GTX' && n >= 1600
          ? 2019
          : k === 'GTX'
            ? 2016
            : null;
  return { name: `${k} ${n}${m[3] ? ' Ti' : ''}`, lvl, year, x };
}
export function readListing(raw) {
  const t = raw.replace(/[·|]/g, ' ');
  const g = gpu(t),
    noV = t.replace(/(rtx|gtx|mx|rx)\s*-?\s*\d{3,4}\s*(ti|xt)?[\s(]*(2|4|6|8|12)\s*(gb|g|기가)\)?/gi, ' ');
  const R = '(4|6|8|12|16|18|20|24|32|36|40|48|64)';
  const m =
    noV.match(new RegExp(`(?:램|ram|메모리)\\s*(?:용량)?\\s*[:：]?\\s*${R}(?!\\d)`, 'i')) ||
    noV.match(new RegExp(`(?<!\\d)${R}\\s*(?:gb|g|기가)?\\s*(?:램|ram|메모리|ddr|lpddr)`, 'i')) ||
    noV.match(new RegExp(`(?<!\\d)${R}\\s*(?:gb|g|기가)?\\s*[/+]\\s*(?:ssd\\s*)?(?:128|256|500|512|1\\s*tb|1\\s*테라)`, 'i')) ||
    noV.match(new RegExp(`(?<!\\d)${R}\\s*(?:gb|기가|g(?![a-z]))`, 'i'));
  const d = noV.match(/(?<!\d)(128|240|256|500|512)\s*(?:gb|g|기가)?|(\d)\s*(?:tb|테라)/i);
  const model = CATALOG.find((c) => !c.line && listingName(c).test(t)) ?? null;
  const c = cpu(t);
  const desk =
    !!c?.desk ||
    /본체|조립|데스크|케이스|파워|메인보드|미들 ?타워/.test(t) ||
    /\bi[3579]\s*-?\s*\d{4,5}\s*(kf|k|f|ks)\b/i.test(t);
  return {
    desk,
    watt: +(t.match(/(\d{3,4})\s*w\b/i)?.[1] ?? 0) || null,
    cpu: c,
    gpu: g,
    ram: m ? +m[1] : null,
    ssd: d ? (d[1] ? `${d[1]}GB` : `${d[2]}TB`) : null,
    won: money(t),
    model,
    kg: +(t.match(/(\d\.\d{1,2})\s*kg/i)?.[1] ?? 0) || null,
    battery: /배터리|사이클|성능 ?상태/.test(t),
    bought: +(t.match(/(20[12]\d)년?\s*\S{0,6}\s*(?:구매|구입|개봉|산)/)?.[1] ?? 0) || null,
    flags: [
      [/채굴/, '채굴에 쓴 그래픽카드면 오래 혹사당한 거야. 많이 싸지 않으면 넘겨.'],
      [/부품용|고장|전원.{0,6}안|부팅.{0,6}안/, '고장 난 물건 같아. 고칠 생각이 아니면 넘겨.'],
      [/액정.{0,10}(깨|파손|줄|멍)|화면.{0,8}줄/, '화면에 문제가 있어. 수리비부터 알아봐.'],
      [/침수|물.{0,4}쏟/, '물이 들어갔던 물건은 나중에 고장 날 수 있어.'],
      [/선입금|택배만|직거래 ?(불가|x|안)/i, '직접 만나서 켜 볼 수 없는 거래야. 할 거면 안전결제로만 해.'],
      [/배터리.{0,12}(교체 ?(필요|요망)|수명|광탈|부풀|안 ?좋)/, '배터리 교체비를 가격에서 빼 달라고 해.'],
    ]
      .filter(([r]) => r.test(t))
      .map((x) => x[1]),
  };
}
const NAMES = {
  'macbook-air-m5': /(맥북|macbook)\s*(에어|air)[\s\S]*\bm5\b/i,
  'macbook-air-m4': /(맥북|macbook)\s*(에어|air)[\s\S]*\bm4\b/i,
  'macbook-air-m3': /(맥북|macbook)\s*(에어|air)[\s\S]*\bm3\b/i,
  'macbook-neo': /맥북 ?네오|macbook neo/i,
  'gram-14-2026': /14zd?9[05]u/i,
  'gram-pro-2026': /16zd?9[05]u/i,
  galaxybook6: /갤럭시 ?북 ?6/,
  galaxybook5: /갤럭시 ?북 ?5/,
  galaxybook4: /갤럭시 ?북 ?4(?! ?(울트라|ultra|엣지|프로))/i,
};
const listingName = (c) => NAMES[c.id] ?? c.m;

export function judge(l, need, now = new Date().getFullYear()) {
  const s = spec(need),
    year = Math.max(l.cpu?.year ?? 0, l.gpu?.year ?? 0) || null,
    bad = [...l.flags],
    good = [],
    ask = [];
  let hard = l.flags.some((f) => /넘겨/.test(f));
  const lvl = Math.max(l.gpu?.lvl ?? 0, l.cpu?.lvl ?? 0),
    mac = l.cpu?.mac || l.model?.mac;
  if (year) {
    const a = now - year;
    (a >= 6 ? bad : good).push(
      a <= 0 ? `부품이 ${year}년에 나온 거라 최신이야.` : `부품이 ${year}년에 나온 거야. ${a}년 된 셈이야.`,
    );
  }
  if (l.cpu && l.cpu.w11 === false) {
    bad.push('윈도우 11 공식 지원 목록에 없는 CPU야. 윈도우 10은 2025년 10월에 지원이 끝났어.');
    hard = true;
  }
  if (l.desk && l.watt && l.gpu?.lvl >= 4 && l.watt < 550) bad.push(`파워가 ${l.watt}W라 ${l.gpu.name}에는 모자랄 수 있어.`);
  if (l.cpu?.weak) {
    bad.push('문서랑 영상 시청용 CPU야. 그 이상은 기대하지 마.');
    if (need.uses.some((u) => u !== 'doc')) hard = true;
  }
  if (need.uses.length) {
    const names = need.uses.map((u) => useById[u].name).join(', ');
    if (s.win && mac) {
      bad.push(
        `맥에서는 안 돌아가: ${need.uses
          .filter((u) => useById[u].win)
          .map((u) => useById[u].name)
          .join(', ')}.`,
      );
      hard = true;
    }
    if (l.gpu || l.cpu) {
      if (lvl < s.gpu) {
        if (!l.gpu && !mac) ask.push('그래픽카드 모델명이 뭔가요? 내장 그래픽인가요?');
        bad.push(
          l.gpu || mac
            ? `${names}에는 그래픽이 모자라. ${GPU[s.gpu]}이어야 해.`
            : `글에 외장 그래픽이 없어. ${names}에는 ${GPU[s.gpu]}이어야 해.`,
        );
        if (l.gpu) hard = true;
      } else if (lvl < s.like) good.push('돌아는 가는데 옵션을 낮춰야 할 수 있어.');
      else good.push(`${names} 하기에 그래픽은 충분해.`);
    }
  }
  const want = Math.max(s.ram, 8);
  if (l.ram) {
    if (l.ram < want) {
      bad.push(`메모리가 ${l.ram}GB야. ${want}GB는 있어야 해.`);
      if (l.model?.fixed || mac) hard = true;
      else ask.push('메모리를 추가할 수 있는 모델인가요?');
    } else if (l.ram < s.comfy && l.ram === 8) bad.push('메모리 8GB는 돌아가긴 하는데 빠듯해.');
    else good.push(`메모리 ${l.ram}GB면 충분해.`);
  } else ask.push('메모리(램)가 몇 GB인가요?');
  if (need.light && !l.desk && l.kg > 1.5) bad.push(`${l.kg}kg이라 들고 다니기엔 무거워.`);
  if (l.won && need.budget)
    (l.won > need.budget ? bad : good).push(
      l.won > need.budget ? `예산보다 ${l.won - need.budget}만 원 비싸.` : '예산 안에 들어와.',
    );
  const m = l.model,
    nx = m?.next && byId[m.next];
  if (nx) good.push(`신형이 있어: ${nx.name}${nx.won ? `, 출시 때 ${nx.won}만 원부터` : ''}.`);
  if (m?.won && l.won && l.won > m.won * 0.85) bad.push(`새 제품이 ${m.won}만 원부터 나왔어. 중고치고 비싸.`);
  if (m?.tip) good.push(m.tip);
  if (!l.cpu) ask.unshift('CPU 정확한 모델명이 뭔가요? (예: i5-1335U)');
  if (!l.ssd) ask.push('저장 공간(SSD)이 몇 GB인가요?');
  if (l.desk) {
    if (!l.watt) ask.push('파워가 정격 몇 W이고 제조사가 어디인가요?');
    ask.push('윈도우 정품과 모니터가 포함인가요?');
  } else if (!l.battery)
    ask.push(
      mac
        ? '배터리 사이클 수와 성능 최대치가 얼마인가요?'
        : '배터리 상태가 어떤가요? powercfg /batteryreport 결과를 보여 주실 수 있나요?',
    );
  if (!l.bought) ask.push('언제 구매하셨고 보증 기간이 남았나요?');
  ask.push(
    mac
      ? '만났을 때 Apple 계정에서 로그아웃하고 초기화해 주실 수 있나요?'
      : l.desk
        ? '켜서 게임이나 영상을 10분쯤 돌려 봐도 될까요?'
        : '만나서 전원, 화면, 키보드, 충전을 확인해도 될까요?',
  );
  const read = !!(l.cpu || l.gpu || l.ram);
  const level = !read ? 'empty' : hard ? 'no' : !l.cpu || !l.ram || bad.length ? 'ask' : 'ok';
  const weak = {
    gpu: need.uses.length > 0 && !!(l.gpu || l.cpu) && lvl < s.gpu,
    cpu: l.cpu?.w11 === false || !!l.cpu?.weak,
    ram: !!l.ram && l.ram < want,
  };
  return { level, year, good, bad, weak, ask: [...new Set(ask)] };
}

// 직거래하는 날 그 자리에서 볼 것. 글에 적힌 값을 넣어서 견줄 수 있게 한다.
export function meet(l) {
  const mac = l.cpu?.mac,
    said = [l.cpu?.name, l.gpu?.name, l.ram && `메모리 ${l.ram}GB`].filter(Boolean).join(', ');
  const same = said ? `글에 적힌 ${said}, 이대로인지 보기` : 'CPU와 메모리 이름 적어 두기';
  if (mac)
    return [
      `애플 메뉴의 이 Mac에 관하여: ${same}`,
      '시스템 설정의 배터리에서 성능 상태 보기',
      'Apple 계정에서 로그아웃하고 나의 Mac 찾기를 껐는지 보기',
      '흰 화면을 띄워 줄이나 멍이 있는지 보기',
      '메모장을 열고 키를 하나씩 다 눌러 보기',
      '충전기를 꽂아 충전되는지 보기',
    ];
  if (l.desk)
    return [
      `작업 관리자(Ctrl+Shift+Esc)의 성능 탭: ${same}`,
      '게임이나 영상을 10분 돌려서 꺼지지 않는지 보기',
      '그래픽카드와 케이스 팬이 다 도는지 보기',
      l.watt ? `파워 스티커에 정격 ${l.watt}W라고 적혀 있는지 보기` : '파워 스티커에서 정격 몇 W인지 보기',
      '설정의 정품 인증에서 윈도우 상태 보기',
      'USB와 랜선 단자에 하나씩 꽂아 보기',
    ];
  return [
    `작업 관리자(Ctrl+Shift+Esc)의 성능 탭: ${same}`,
    '흰 화면을 띄워 줄이나 멍이 있는지 보기',
    '메모장을 열고 키를 하나씩 다 눌러 보기',
    '충전기를 꽂아 충전되는지 보기',
    '와이파이, 카메라, 소리 켜 보기',
    '설정의 정품 인증에서 윈도우 상태 보기',
  ];
}
// 가장 오래된 부품의 나이
export const age = (l, now = new Date().getFullYear()) => {
  const y = [l.cpu?.year, l.gpu?.year].filter(Boolean);
  return y.length ? Math.max(0, now - Math.min(...y)) : null;
};
// AI 여러 곳이 같이 권했는지 센다. 노트북은 노트북 질문 전부, 부품은 부품 질문에서 센다.
export function agree(data) {
  const lap = [...new Set(USES.flatMap((u) => u.q))],
    count = (list, slugs) =>
      list
        .map((c) => ({ c, v: votes(c, data, slugs) }))
        .filter((x) => x.v.n)
        .sort((a, b) => b.v.ais - a.v.ais || b.v.n - a.v.n);
  return {
    lap: count(
      CATALOG.filter((c) => !c.form),
      lap,
    ),
    part: count(PARTS, FORM_Q.part),
    lapQ: lap,
  };
}
