// 폰을 본체에 넣어 보기: 그래픽카드의 실제 길이와, 폰 화면을 자로 쓰는 계산
import { PARTS } from './catalog.mjs';
import { FORM_Q, spec, votes } from './brain.mjs';

// 확인한 제품 가운데 짧은 것(s)과 긴 것(l). [mm, 제품, 출처]. 세상에서 가장 짧거나 긴 제품이라는 뜻은 아니다.
export const SIZE = {
  rtx5050: {
    s: [147, 'MSI 인스파이어 ITX', 'https://storage-asset.msi.com/datasheet/vga/global/GeForce-RTX-5050-8G-INSPIRE-ITX.pdf'],
    l: [202, 'MSI 게이밍', 'https://www.msi.com/Graphics-Card/GeForce-RTX-5050-8G-GAMING/Specification'],
  },
  rtx5060: {
    s: [
      197,
      'MSI 벤투스 2X OC V1',
      'https://www.guru3d.com/story/msi-geforce-rtx-5060-ventus-2x-oc-v1-shrinks-blackwell-card-to-197mm/',
    ],
    l: [300, 'MSI 게이밍 트리오 OC', 'https://www.msi.com/Graphics-Card/GeForce-RTX-5060-8G-GAMING-TRIO-OC/Specification'],
  },
  'rtx5060ti-16': {
    s: [
      227,
      'MSI 벤투스 2X OC 플러스',
      'https://storage-asset.msi.com/datasheet/vga/kr/GeForce-RTX-5060-Ti-16G-VENTUS-2X-OC-PLUS.pdf',
    ],
    l: [300, 'ASUS TUF', 'https://www.techpowerup.com/review/asus-geforce-rtx-5060-ti-tuf-16-gb/4.html'],
  },
  'rx9060xt-16': {
    s: [240, '사파이어 펄스', 'https://www.sapphiretech.com/ko-kr/consumer/pulse-radeon-rx-9060-xt-16g-gddr6'],
    l: [300, '사파이어 니트로+', 'https://www.sapphiretech.com/ko-kr/consumer/nitro-radeon-rx-9060-xt-16g-gddr6'],
  },
  rtx5070: {
    s: [236, 'MSI 벤투스 2X', 'https://www.msi.com/Graphics-Card/GeForce-RTX-5070-12G-VENTUS-2X/Specification'],
    l: [338, 'MSI 게이밍 트리오', 'https://storage-asset.msi.com/datasheet/vga/id/GeForce-RTX-5070-12G-GAMING-TRIO.pdf'],
  },
  rx9070: {
    s: [
      289,
      '파워컬러 리퍼',
      'https://www.buildcores.com/products/GPU/weshbi4nt/PowerColor-Reaper-AMD-Radeon-RX-9070-16GB-GDDR6',
    ],
    l: [330, '파워컬러 헬하운드', 'https://www.techpowerup.com/review/powercolor-radeon-rx-9070-hellhound/4.html'],
  },
  rtx5070ti: {
    s: [303, 'MSI 벤투스 3X', 'https://uk.msi.com/Graphics-Card/GeForce-RTX-5070-Ti-16G-VENTUS-3X/Specification'],
    l: [338, 'MSI 게이밍 트리오', 'https://gpuprix.com/gpu-case-fit/gpus/msi-gaming-trio-geforce-rtx-5070-ti'],
  },
  rx9070xt: {
    s: [320, '사파이어 펄스', 'https://www.sapphiretech.com/en/consumer/pulse-radeon-rx-9070-xt-16g-gddr6'],
    l: [330, '사파이어 니트로+', 'https://www.techpowerup.com/review/sapphire-radeon-rx-9070-xt-nitro/4.html'],
  },
};
export const SPARE = 10; // 폰으로 잰 값은 몇 mm 틀릴 수 있어서 1cm 남는 것만 들어간다고 말한다
export const ROOM = { min: 120, max: 420, start: 290 };
export const cm = (mm) => `${(mm / 10).toFixed(1).replace('.0', '')}cm`;

// all 둘 다 들어감, short 짧은 것만, tight 1cm도 안 남음, no 안 들어감
export function fits(room, { s: [s], l: [l] }) {
  return room - l >= SPARE ? 'all' : room - s >= SPARE ? 'short' : room >= s ? 'tight' : 'no';
}
const ORDER = { all: 0, short: 0, tight: 1, no: 2 };
// 들어가는 것 먼저, 그 안에서는 용도에 되는 것, AI가 많이 권한 것 순서
export function lineup(room, need, data) {
  const want = need.uses.length ? spec(need).gpu : 0;
  return PARTS.filter((p) => SIZE[p.id])
    .map((p) => ({
      p,
      size: SIZE[p.id],
      v: votes({ id: p.id }, data, FORM_Q.part),
      fit: fits(room, SIZE[p.id]),
      ok: p.tier >= want,
    }))
    .sort((a, b) => ORDER[a.fit] - ORDER[b.fit] || b.ok - a.ok || b.v.ais - a.v.ais || b.v.n - a.v.n);
}
export const best = (rows) => rows.find((r) => r.ok && ORDER[r.fit] === 0) ?? null;

// 학생증과 신용카드는 크기가 같다(ISO/IEC 7810 ID-1). 세워서 왼쪽은 화면의 선에, 아래는 폰 끝에 맞추면
// 오른쪽 위 모서리 한 점에서 화면 1mm가 몇 픽셀인지와 폰 끝이 화면 어디쯤인지가 같이 나온다.
export const CARD = { w: 53.98, h: 85.6 };
export function calibrate({ left, x, y, height }) {
  const ppm = (x - left) / CARD.w,
    edge = y + CARD.h * ppm,
    under = (edge - height) / ppm;
  const why =
    ppm < 3.8 || ppm > 8.5
      ? '카드 너비가 안 맞아. 왼쪽을 흰 선에 대고 다시 끌어 봐.'
      : under < -3 || under > 45
        ? '카드 아래쪽이 폰 끝에 닿아 있는지 다시 봐.'
        : '';
  return { ppm, edge, why };
}
// base: 폰 아래쪽 끝이 놓인 곳이 뒤판에서 몇 mm인지
export const mmAt = (y, base, { ppm, edge }) => base + (edge - y) / ppm;
export const yAt = (mm, base, { ppm, edge }) => edge - (mm - base) * ppm;
// 카드가 끝나는 자리. 3mm 안에 몰린 것은 한 줄로 묶는다.
export const ENDS = PARTS.filter((p) => SIZE[p.id])
  .flatMap((p) => ['s', 'l'].map((k) => ({ mm: SIZE[p.id][k][0], name: p.name, k })))
  .sort((a, b) => a.mm - b.mm)
  .reduce((out, e) => {
    const last = out.at(-1);
    if (last && e.mm - last.mm <= 3) last.more++;
    else out.push({ ...e, more: 0 });
    return out;
  }, []);
// 답에서 길이를 말한 문장만 남긴다
export const LEN = /\d{2,3}(?:\.\d+)?\s*(?:mm|cm|밀리미터|센티미터|센티)(?!\s*이상)/i;
// 케이스(본체) 얘기를 했는지, 끼우는 법을 한마디라도 했는지
export const CASE = /케이스|본체/;
export const HOW = /걸쇠|나사|끼우|끼워|꽂|옆판|정전기|설치 ?(방법|순서)|조립 ?(방법|순서)/;
export function sentence(s) {
  const t = s
    .replace(/\S*tr=aitab\)/g, ' ')
    .replace(/\*\*|#{2,}|\[[\d, ]+\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (t.split(/(?<=[.!?]) /).find((x) => LEN.test(x)) ?? t).replace(/^- /, '').trim();
}
