import { readFileSync } from 'node:fs';
import { jobOf } from '../src/jobs.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS, byId, find, findPart, hasYear } from '../src/catalog.mjs';
import {
  USES,
  age,
  agree,
  can,
  cheaperBetter,
  cheaperSame,
  meet,
  nextStep,
  check,
  formsOf,
  judge,
  money,
  pickBuilds,
  readListing,
  readNeed,
  usedSpec,
} from '../src/brain.mjs';
import { teardown } from '../src/rig.mjs';
import { MY_CPU, MY_GPU, MY_RAM, after, enough, plan, readMine, sayFor } from '../src/fix.mjs';
import { moves, shrink } from '../src/weekly.mjs';
import { askAgain, excerpt, mark, spot } from '../src/pen.mjs';
import { sheet } from '../src/penview.mjs';
import { STATES, fresh, load } from '../src/states.mjs';
import { isOld, told } from '../scripts/history.mjs';

const need = (t) => readNeed(t);
test('용도와 예산을 읽는다', () => {
  assert.deepEqual(need('과제랑 롤, 80만 원 가벼운 걸로'), {
    uses: ['doc', 'lol'],
    forms: ['laptop'],
    budget: 80,
    light: true,
    avoid: [],
  });
  assert.deepEqual(need('배그 게임용').uses, ['pubg']);
  assert.deepEqual(need('솔리드웍스 과제').uses, ['doc', 'solidworks']);
  assert.deepEqual(need('아무거나').uses, []);
  assert.equal(money('450,000원'), 45);
  assert.equal(money('전화 없음'), null);
});
test('이름이 비슷한 제품을 섞지 않는다', () => {
  assert.equal(find('New 갤럭시 북6 14형').id, 'galaxybook6-new');
  assert.equal(find('갤럭시 북6').id, 'galaxybook6');
  assert.equal(find('삼성 갤럭시북6 프로').id, 'galaxybook6-pro');
  assert.equal(find('삼성 갤럭시북4 Ultra'), undefined);
  assert.equal(find('Apple MacBook Air 13/15인치 (M3/M4)'), undefined);
  assert.equal(find('Lenovo LOQ 15').id, 'loq-15');
  assert.ok(hasYear('레노버 LOQ 15AHP11'));
  assert.ok(!hasYear('Lenovo LOQ 15'));
  assert.ok(!hasYear('ASUS ROG Zephyrus G14'));
});
test('안 맞는 제품을 이유와 함께 뺀다', () => {
  assert.match(check(byId['macbook-air-m5'], need('솔리드웍스')).no[0], /맥/);
  assert.match(check(byId['galaxybook6-new'], need('코딩')).no[0], /못 늘려/);
  assert.ok(check(byId['galaxybook4'], need('롤')).ok);
  assert.ok(check(byId['victus-15'], need('고사양 게임')).ok);
  assert.ok(!check(byId['loq-15'], need('과제 가벼운')).ok);
});
const read = (t) => {
  const l = readListing(t);
  return [l.cpu?.name, l.cpu?.year, l.gpu?.name, l.ram, l.ssd, l.won];
};
test('중고 판매 글을 읽는다', () => {
  assert.deepEqual(read('갤럭시북4 i5-1335U / 16GB / SSD 256GB 85만원'), ['i5-1335U (13세대)', 2023, undefined, 16, '256GB', 85]);
  assert.deepEqual(read('LOQ i7-13650HX RTX 4060 8GB 램 32기가 1TB 1,150,000원'), [
    'i7-13650HX (13세대)',
    2023,
    'RTX 4060',
    32,
    '1TB',
    115,
  ]);
  assert.deepEqual(read('맥북에어 M1 8/256 55만'), ['애플 M1', 2020, undefined, 8, '256GB', 55]);
  assert.deepEqual(read('그램 i5 8250U 8G 256GB 20만원'), ['i5-8250U (8세대)', 2017, undefined, 8, '256GB', 20]);
  assert.deepEqual(read('라이젠5 5600H RTX3060 16기가 512'), ['라이젠 5 5600H', 2021, 'RTX 3060', 16, '512GB', null]);
  assert.equal(readListing('갤럭시북5 울트라5 225U 16GB').cpu.year, 2025);
  assert.equal(readListing('i7 7700HQ GTX 1050 8GB').cpu.w11, false);
});
test('판정', () => {
  const j = (t, n) => judge(readListing(t), need(n), 2026);
  assert.equal(j('i5-7200U 8GB 256GB 15만원', '과제').level, 'no');
  assert.equal(j('맥북에어 M2 16GB 256GB 배터리 사이클 80', '솔리드웍스').level, 'no');
  assert.equal(j('갤럭시북4 i5-1335U 16GB 256GB 60만원', '과제 80만').level, 'ok');
  assert.equal(j('노트북 팝니다 상태 좋아요', '과제').level, 'empty');
  assert.equal(j('i5-1335U 16GB 256GB 액정 깨짐', '과제').level, 'ask');
  assert.equal(j('N95 16GB 512GB', '배그').level, 'no');
});

test('싫다고 한 것은 뺀다', () => {
  const f = (t) => formsOf(need(t));
  assert.deepEqual(f('노트북 말고 과제용'), ['build', 'mini', 'aio']);
  assert.deepEqual(f('노트북말고 조립 PC로 롤'), ['build']);
  assert.deepEqual(f('노트북은 싫고 데스크탑으로 배그'), ['build', 'mini']);
  assert.deepEqual(f('조립 말고 노트북'), ['laptop']);
  assert.deepEqual(f('롤 100만'), ['build', 'laptop']);
  assert.deepEqual(f('가벼운 걸로 과제'), ['laptop']);
  assert.deepEqual(f('노트북 과제'), ['laptop']);
  assert.deepEqual(need('게임은 안 해 과제만').uses, ['doc']);
  assert.deepEqual(need('맥북 말고 코딩').avoid, ['mac']);
  assert.deepEqual(need('노트북은 안 무거운 걸로 과제').forms, ['laptop']);
});
test('조립 PC 구성', () => {
  const b = (t) => pickBuilds(need(t), null).map((x) => x.b.id);
  assert.deepEqual(b('과제'), ['web', 'office']);
  assert.deepEqual(b('코딩'), ['office', 'value']);
  assert.deepEqual(b('배그'), ['entry']);
  assert.deepEqual(b('고사양 게임'), ['value', 'qhd']);
  assert.deepEqual(b('고사양 게임 100만'), ['value']);
  assert.ok(BUILDS.every((x, i) => !i || x.won >= BUILDS[i - 1].won));
  assert.equal(findPart('RTX 5060 Ti'), undefined);
  assert.equal(findPart('RTX 5060').id, 'rtx5060');
  assert.equal(findPart('AMD Radeon RX 9060 XT 16GB').id, 'rx9060xt-16');
  assert.equal(findPart('AMD 라데온 RX 9060 XT (8GB / 16GB)'), undefined);
  assert.equal(findPart('AMD RX 9070 XT').id, 'rx9070xt');
});
test('중고 본체 글', () => {
  const l = readListing('조립 본체 팝니다 7500F RTX4060 8GB 램 32기가 SSD 1TB 600W 95만원');
  assert.deepEqual(
    [l.desk, l.cpu.name, l.cpu.year, l.gpu.name, l.ram, l.watt, l.won],
    [true, '라이젠 7500F', 2022, 'RTX 4060', 32, 600, 95],
  );
  assert.ok(!judge(l, need('배그'), 2026).ask.some((a) => /배터리/.test(a)));
  assert.equal(readListing('i5-12400F RX 6600 16GB').gpu.lvl, 3);
  assert.equal(readListing('라이젠5 5600H RTX3060 16기가').desk, false);
});
test('뒤에 붙은 그래픽카드 이름을 CPU 이름으로 읽지 않는다', () => {
  assert.equal(readListing('본체 i7-8700 GTX 1060 6GB').cpu.name, 'i7-8700 (8세대)');
  assert.equal(readListing('본체 라이젠5 5600 RTX 3060 16GB').cpu.name, '라이젠 5 5600');
  assert.equal(readListing('본체 라이젠7 7800X3D RTX 4070').cpu.name, '라이젠 7 7800X3D');
  assert.equal(readListing('i7 7700HQ GTX 1050').cpu.name, 'i7-7700HQ (7세대)');
});
test('뜯은 그림: 오래된 부품에만 먼지가 쌓이고 모자란 부품을 가린다', () => {
  const n = (t) => (teardown(readListing(t), {}, 2026).match(/class="d"/g) ?? []).length;
  assert.ok(n('본체 i7-8700 GTX 1060 6GB 16GB') > n('본체 i5-12400F RTX 4060 8GB 램 16GB'));
  assert.equal(n('노트북 팝니다'), 0);
  const j = judge(readListing('본체 i7-8700 GTX 1060 6GB 램 8GB'), need('고사양 게임'), 2026);
  assert.deepEqual(j.weak, { gpu: true, cpu: false, ram: true });
});
test('중고로 찾으라고 한 그래픽카드는 그 용도에 충분하다고 판정된다', () => {
  for (const u of ['배그', '고사양 게임', '솔리드웍스', '영상 편집', '오토캐드'])
    for (const g of usedSpec(need(u)).gpu)
      assert.equal(judge(readListing(`본체 i5-10400 ${g} 램 16GB SSD 512GB`), need(u), 2026).weak.gpu, false, `${u} ${g}`);
});

test('만나서 볼 것은 글에 적힌 값을 넣는다', () => {
  const l = readListing('본체 i7-8700 GTX 1060 6GB 램 16GB 파워 600W 35만원');
  assert.match(meet(l)[0], /i7-8700.*GTX 1060.*16GB/);
  assert.ok(meet(l).some((t) => /600W/.test(t)));
  assert.ok(meet(readListing('맥북에어 M2 16GB')).some((t) => /Apple 계정/.test(t)));
  assert.equal(age(l, 2026), 10);
  assert.equal(age(readListing('노트북 팔아요')), null);
});
test('윈도우 정보에서 복사한 글도 읽는다', () => {
  const l = readListing(
    '장치 이름 DESKTOP-1\n프로세서 Intel(R) Core(TM) i5-10400 CPU @ 2.90GHz   2.90 GHz\n설치된 RAM 16.0GB(15.9GB 사용 가능)\n시스템 종류 64비트 운영 체제, x64 기반 프로세서',
  );
  assert.equal(l.cpu.year, 2019);
  assert.equal(l.ram, 16);
});
test('돈을 더 쓰면 되는 일이 줄지 않는지, 다음 단계가 맞는지', () => {
  const pubg = USES.find((u) => u.id === 'pubg');
  assert.equal(can(BUILDS[0], pubg), 0);
  BUILDS.forEach((b, i) => {
    const n = nextStep(i);
    if (n) {
      assert.ok(n.b.won > b.won);
      assert.ok(n.up.length);
    }
  });
  assert.equal(nextStep(BUILDS.length - 1), null);
  BUILDS.forEach((b, i) => {
    const c = cheaperBetter(i);
    if (c) {
      assert.ok(c.won < b.won);
      assert.ok(c.ram > b.ram);
    }
  });
  assert.equal(cheaperSame(BUILDS.findIndex((b) => b.id === 'work')).id, 'value');
});
test('여러 AI가 같이 권한 제품을 센다', () => {
  const q = (slug, items) => ({ slug, text: slug, trials: 24, items });
  const a = agree({
    questions: [
      q('electronics-computers-best-general', [{ slug: 'x', c: 'gram', by: { a: 1, b: 2 } }]),
      q('graphics-cards-offer-value-gamers-ko', [{ slug: 'y', c: 'rtx5060', by: { a: 1, b: 1, c: 1 } }]),
    ],
  });
  assert.equal(a.lap[0].v.ais, 2);
  assert.equal(a.part[0].v.ais, 3);
});

// 지금 컴퓨터 고쳐 쓰기
const DATA = JSON.parse(readFileSync('data/genrank.json', 'utf8')),
  HIST = JSON.parse(readFileSync('data/history.json', 'utf8'));
const small = {
  questions: [
    {
      slug: 'graphics-cards-offer-value-gamers-ko',
      trials: 24,
      items: [
        { slug: 'x', c: 'rtx5060', by: { a: 3, b: 2 } },
        { slug: 'y', c: 'rtx5050', by: { a: 1 } },
      ],
    },
  ],
};
const my = (o) => plan({ form: 'desk', cpu: 'i5-10400', gpu: 'GTX 1060', ram: 8, ...o }, { uses: o.uses ?? ['pubg'] }, small);
test('되는 컴퓨터는 사지 말라고 하고, 모자란 부품만 갈게 한다', () => {
  assert.equal(my({ ram: 16 }).kind, 'keep');
  assert.equal(my({}).kind, 'ram');
  assert.equal(my({ ram: 16, uses: ['aaa'] }).kind, 'gpu');
  assert.equal(my({ uses: ['aaa'] }).kind, 'both');
  assert.equal(my({ cpu: 'i5-6500' }).kind, 'new');
  assert.equal(my({ form: 'lap', gpu: '', uses: ['aaa'] }).kind, 'new');
  assert.equal(my({ uses: ['aaa'] }).card.p.id, 'rtx5060');
});
test('부품을 갈면 되는 일이 줄지 않고, 모자란데 사지 말라고 하지 않는다', () => {
  for (const [cpu] of MY_CPU)
    for (const gpu of ['', ...MY_GPU])
      for (const ram of MY_RAM)
        for (const u of USES) {
          const need = { uses: [u.id] },
            p = plan({ form: 'desk', cpu, gpu, ram }, need, small),
            r = after(p, p.swaps);
          assert.ok(
            r.list.every((x) => x.b >= x.a),
            `${cpu} ${gpu} ${ram}`,
          );
          if (p.kind !== 'new') assert.ok(enough(r, need), `${cpu} ${gpu} ${ram} ${u.id} ${p.kind}`);
          if (!enough(after(p, { gpu: false, ram: false }), need) && p.kind !== 'new')
            assert.equal(sayFor(p, { gpu: false, ram: false }, false), '이대로는 모자라.');
        }
});
test('고르는 부품은 모두 이름을 읽을 수 있다', () => {
  for (const [c] of MY_CPU) assert.ok(readMine({ form: 'desk', cpu: c, gpu: '', ram: 8 }).cpu?.year, c);
  for (const g of MY_GPU) assert.equal(readMine({ form: 'desk', cpu: 'i5-10400', gpu: g, ram: 8 }).gpu?.name, g);
  assert.equal(readMine({ form: 'desk', cpu: '라이젠 5 2600', gpu: '', ram: 8 }).cpu.w11, true);
  assert.equal(readMine({ form: 'desk', cpu: '라이젠 5 1600', gpu: '', ram: 8 }).cpu.w11, false);
});
test('신형 얘기를 했는지는 넓게 봐준다', () => {
  assert.equal(told('galaxybook4', '갤럭시북4는 가성비가 좋습니다'), false);
  assert.equal(told('galaxybook4', '갤럭시북4, 갤럭시북6 프로'), true);
  assert.equal(told('macbook-air-m3', '맥북 에어 M3는 이전 세대라 저렴합니다'), true);
  assert.equal(isOld(byId['imac-m4'], '2026-11-29'), false); // 신형이 나온 달은 세지 않는다
  assert.equal(isOld(byId['imac-m4'], '2026-12-06'), true);
});
test('주간 기록의 합이 맞고, 물어본 AI가 다른 주끼리는 견주지 않는다', () => {
  const h = shrink(HIST, DATA.models),
    s = h.silent;
  assert.equal(
    s.by.reduce((a, m) => a + m.all, 0),
    s.all,
  );
  assert.equal(s.rows.length, s.none);
  assert.ok(s.none <= s.all);
  h.panel.forEach((ok, i) => {
    if (!ok) assert.deepEqual(moves(h, i), []);
  });
  for (const v of Object.values(h.part)) v.forEach((n, i) => assert.ok(n <= h.ais[i]));
});
test('네 가지 바탕색 모두 글자가 또렷하다', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
  const tones = [...css.matchAll(/^:root[^{]*\{([^}]*)\}/gm)].map((t) =>
    Object.fromEntries([...t[1].matchAll(/--(\w+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]])),
  );
  const light = (h) => {
    const [r, g, b] = [1, 3, 5]
      .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [x, y] = [light(a), light(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  assert.equal(tones.length, 4);
  for (const t of tones)
    for (const on of ['bg', 'card'])
      for (const c of ['ink', 'soft', 'hot', 'good', 'bad', 'warn'])
        assert.ok(ratio(t[c], t[on]) >= 4.5, `${c} ${t[c]} / ${on} ${t[on]}: ${ratio(t[c], t[on]).toFixed(2)}`);
  for (const t of tones) assert.ok(ratio(t.ink, t.fill) >= 4.5 && ratio(t.soft, t.fill) >= 4.5, `fill ${t.fill}`);
  assert.ok(ratio('#ffffff', tones[0].fire) >= 4.5);
});

test('빨간펜: 이름을 섞지 않고, 구형과 용도에 안 맞는 것을 가린다', () => {
  const ids = (t) => spot(t).map((x) => x.id);
  assert.deepEqual(ids('삼성 갤럭시북4와 갤럭시 북6 프로, 맥북 에어 13 M5'), [
    'galaxybook4',
    'galaxybook6-pro',
    'macbook-air-m5',
  ]);
  assert.deepEqual(ids('갤럭시북4 프로, 갤럭시북5 프로 360, 맥북 에어(M3/M4), 무게는 990그램, LG 그램 프로 16'), []);
  const r = mark('**갤럭시북4**가 좋습니다.\n맥북 에어 M3 (8GB 램)', need('배그'));
  assert.deepEqual(
    r.first.map((m) => m.kind),
    ['no', 'no', 'no'],
  );
  assert.ok(r.silent);
  assert.equal(mark('갤럭시북4, 신형은 갤럭시북6', need('과제')).silent, false);
  assert.equal(mark('갤럭시북4', need('과제')).first[0].kind, 'old');
  assert.equal(mark('맥북 에어 M5', need('과제')).first[0].kind, 'ok');
  assert.match(askAgain(r, need('배그')), /16GB 이상[\s\S]*갤럭시북4/);
  assert.ok(!sheet(mark('<img onerror=1> 갤럭시북4', need('과제'))).includes('<img'));
});
test('근거로 남기는 대목은 짧고, 그 제품 이름이 들어 있다', () => {
  const s = excerpt(
    `${'앞말입니다. '.repeat(40)}가성비로는 [갤럭시북4](https://a.b)를 추천합니다. ${'뒷말입니다. '.repeat(40)}`,
    'galaxybook4',
  );
  assert.ok(s.length <= 170 && s.startsWith('가성비로는 갤럭시북4'), s);
  for (const w of HIST.weeks) for (const o of w.old) if (o.s) assert.ok(o.s.length <= 170);
});
test('자료가 늦거나, 실패하거나, 비면 화면에 알린다', async () => {
  const was = globalThis.fetch,
    run = async (f) => {
      const seen = [];
      globalThis.fetch = f;
      const r = await load('x', (s) => seen.push(s));
      return [r, seen];
    };
  try {
    assert.deepEqual(
      await run(async () => {
        throw new Error('offline');
      }),
      [null, ['fail']],
    );
    assert.deepEqual(await run(async () => ({ ok: false, status: 500 })), [null, ['fail']]);
    assert.deepEqual(await run(async () => ({ ok: true, json: async () => ({ week: 'x', questions: [] }) })), [null, ['fail']]);
    const good = { week: '2026-12-27', questions: [1] };
    assert.deepEqual(await run(() => new Promise((ok) => setTimeout(() => ok({ ok: true, json: async () => good }), 1600))), [
      good,
      ['slow'],
    ]);
  } finally {
    globalThis.fetch = was;
  }
  const d = { ais: 6, week: '2026-12-27', failed: null };
  for (const k of Object.keys(STATES)) assert.match(fresh(d, k), /GenRank/);
  assert.match(fresh(d, 'fail'), /다시 받기/);
  assert.match(fresh({ ...d, failed: '1월 4일' }), /1월 4일에/);
});

test('구형을 권한 대목: 나란히 적은 신형과 떼어 적은 칩 이름을 알아본다', () => {
  assert.equal(told('galaxybook5', '갤럭시북5·6 등'), true);
  assert.equal(told('galaxybook5', '갤럭시북4 / 갤럭시북5'), false);
  assert.match(
    excerpt('추천은 이래요. 맥북 에어 13인치 (M2, M3 칩) 가벼워요.', 'macbook-air-m3', 'MacBook Air M3') ?? '',
    /^맥북 에어/,
  );
  assert.equal(
    excerpt('[[혜택가 131만] 삼성전자 갤럭시북5 NT750]( https://a.b/c ) 좋아요.', 'galaxybook5').includes('혜택가'),
    false,
  );
});

test('할 일: 안쪽 자리로 들어와도 맞는 화면을 열고, 모르는 #은 첫 화면이다', () => {
  assert.deepEqual(['#pen', '#fix', '#tear', '#money', '', '#nope'].map(jobOf), ['pen', 'mine', 'used', 'need', 'need', 'need']);
});

test('폰을 자로 쓰기: 학생증 모서리 한 점에서 크기와 폰 끝을 되찾는다', async () => {
  const { CARD, calibrate, mmAt, yAt } = await import('../src/fit.mjs');
  // 1mm가 5.8픽셀이고 폰 끝이 화면 아래로 14mm 더 내려간 폰
  const ppm = 5.8,
    height = 700,
    left = 12,
    edge = height + 14 * ppm,
    c = calibrate({ left, x: left + CARD.w * ppm, y: edge - CARD.h * ppm, height });
  assert.ok(Math.abs(c.ppm - ppm) < 1e-9 && Math.abs(c.edge - edge) < 1e-9 && !c.why);
  assert.ok(Math.abs(mmAt(yAt(197, 110, c), 110, c) - 197) < 1e-9);
  assert.ok(calibrate({ left, x: 100, y: 300, height }).why, '카드 너비가 안 맞으면 다시 재라고 한다');
  assert.ok(calibrate({ left, x: left + CARD.w * ppm, y: 20, height }).why, '폰 끝이 화면 안쪽이면 다시 재라고 한다');
});
test('들어가는 그래픽카드: 1cm 넘게 남는 것만 들어간다고 한다', async () => {
  const { SIZE, best, fits, lineup } = await import('../src/fit.mjs'),
    s = SIZE.rtx5060;
  assert.deepEqual(
    [196, 200, 207, 309, 310].map((r) => fits(r, s)),
    ['no', 'tight', 'short', 'short', 'all'],
  );
  for (const [id, x] of Object.entries(SIZE)) assert.ok(x.s[0] < x.l[0] && [x.s, x.l].every((v) => /^https:/.test(v[2])), id);
  assert.equal(best(lineup(130, { uses: [] }, { questions: [] })), null);
});
test('길이를 알려 준 답: 센 수와 남긴 대목이 맞는다', async () => {
  const { LEN, sentence } = await import('../src/fit.mjs'),
    { size } = await import('../src/weekly.mjs');
  const h = JSON.parse(await (await import('node:fs/promises')).readFile('data/history.json', 'utf8')),
    z = size(h);
  assert.equal(z.told, z.rows.length);
  assert.ok(z.all >= z.told && z.rows.every((r) => LEN.test(r.s) && !r.s.includes('tr=aitab')));
  assert.ok(!LEN.test('케이스는 300mm 이상을 지원해야 해요'));
  assert.ok(LEN.test('길이가 21.1센티미터로 짧아요'));
  assert.equal(sentence('값이 싸요. 길이가 197mm라서 좋아요. 파워는 550W예요.'), '길이가 197mm라서 좋아요.');
});

test('끼우는 연습: 눕힌 채 밀고 멈춰야 끼운 것으로 친다', async () => {
  const { motion } = await import('../src/plug.mjs'),
    g = { x: 0, y: 0, z: 9.8 },
    a = (x) => ({ x, y: 0, z: 0 });
  const m = motion();
  assert.ok(!m({ g, a: a(0), t: 0 }).flat);
  assert.ok(m({ g, a: a(0), t: 700 }).flat);
  m({ g, a: a(5), t: 800 });
  assert.ok(m({ g, a: a(0.2), t: 950 }).push);
  assert.ok(!m({ g, a: a(0), t: 1000 }).push, '한 번 밀면 한 번만');
  const up = motion(),
    s = { x: 0, y: 9.8, z: 0 };
  up({ g: s, a: a(6), t: 0 });
  assert.ok(!up({ g: s, a: a(0), t: 200 }).push, '세운 채 흔들면 안 친다');
});
