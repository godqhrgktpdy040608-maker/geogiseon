# 컴잘알 형

**그래픽카드, 사기 전에 폰으로 끼워 봅니다.** 폰을 본체에 대면 자가 되어 들어가는 카드만 남기고, 폰을 카드처럼 눕혀 밀면 딸깍 소리가 나며 끼우는 순서를 몸으로 익힙니다. 첫 컴퓨터를 사거나 고치기 전날 밤, 물어볼 형이 없는 사람을 위한 웹입니다. 용도와 예산을 적으면 맞는 조립 PC와 노트북도 골라 줍니다.

- 바로 끼워 보기: https://godqhrgktpdy040608-maker.github.io/geogiseon/#fit (설치와 로그인 없음)
- 용도로 고르기: https://godqhrgktpdy040608-maker.github.io/geogiseon/

| 1. 학생증으로 크기 맞추기 | 2. 본체 안에서 재기 | 3. 들어가는 것만 남기기 | 4. 눕혀서 밀면 딸깍 | 자료를 못 받았을 때 |
| --- | --- | --- | --- | --- |
| ![학생증을 화면에 대는 단계](docs/phone-2.png) | ![폰을 눕혀 재는 단계](docs/phone-3.png) | ![들어가는 그래픽카드](docs/phone-4.png) | ![폰을 밀어 끼우는 단계](docs/phone-9.png) | ![다시 받기 버튼이 있는 화면](docs/phone-6.png) |

## 찾은 것: 사라고는 하는데, 끼우는 법은 72개 중 0개

GenRank 질문 "게이머에게 가성비가 가장 좋은 그래픽카드는?"에서 그래픽카드를 권한 AI 답 72개(2026-10-25 주부터 12-27 주까지 10주)를 읽었습니다.

| 답에 있던 것 | 72개 중 |
| --- | --- |
| 그래픽카드 이름 | 72 |
| 케이스나 본체 얘기 | 16 |
| 카드 길이(숫자) | **6** (모두 네이버 AI 탭) |
| 끼우는 법 | **0** |

그런데 이름이 같은 RTX 5060도 19.7cm와 30cm가 있습니다(차이 10.3cm). AI가 말한 이름만 보고 사면 안 들어갈 수 있고, 들어가도 처음이면 걸쇠에서 막힙니다. 이 웹은 그 두 빈칸을 폰으로 채웁니다. 질문이 길이나 설치를 물은 것은 아니니 AI가 틀렸다는 뜻은 아닙니다. GenRank의 발표가 아니라 직접 센 값입니다.

[근거 페이지](https://godqhrgktpdy040608-maker.github.io/geogiseon/fit/)에 8종의 길이와 출처, 길이를 말한 답 6개의 대목, AI마다 센 수가 있습니다. 세는 코드는 [`scripts/history.mjs`](scripts/history.mjs), 기준은 [`src/fit.mjs`](src/fit.mjs)의 `CASE`, `LEN`, `HOW`입니다.

## 폰이 자가 되고, 카드가 되는 방법

```js
// src/fit.mjs: 학생증(85.6×53.98mm)의 오른쪽 위 모서리 한 점만 끌면 두 가지가 같이 나온다
const ppm = (x - left) / 53.98;   // 화면에서 1mm가 몇 픽셀인지
const edge = y + 85.6 * ppm;      // 폰 끝이 화면 밖 어디인지. 테두리와 케이스 두께까지 빠진다

// src/plug.mjs: 폰이 수평이고, 옆으로 밀렸다가 멈추면 끼운 것으로 친다
const level = Math.abs(g.z) > 8.6, side = Math.hypot(a.x, a.y);
if (level && side > 3) shoved = t;
const push = shoved !== null && side < 1 && t - shoved < 900;   // 딸깍 소리와 진동
```

센서가 없거나 허락하지 않으면 버튼으로 넘어갑니다. 끼우는 순서는 [ASUS 설치 안내](https://www.asus.com/support/faq/1047391/)를 보고 정리했습니다. 잰 값은 몇 mm 틀릴 수 있어 1cm 넘게 남는 카드만 들어간다고 말합니다.

**다시 여는 날이 정해져 있습니다.** 사기 전날 재고, **카드가 온 날** 첫 화면의 "카드 왔어" 버튼으로 끼우는 순서를 다시 봅니다. 그 사이 월요일마다 내 본체에 들어가는 것 중 AI가 가장 많이 권한 카드가 바뀌면 알려 줍니다.

## 휴대폰 화면과 꾸밈 코드

본체에서 가져온 세 가지 색만 씁니다. 짙은 회색은 본체, 알루미늄은 바탕, 주황은 "여기를 봐"입니다. 그라데이션 배경, 이모지, 색 띠 두른 카드, 유리 상자는 없습니다.

```css
/* src/style.css */
:root { --steel: #26282c; --bg: #d6d9dd; --fire: #cd420d; }
.tape span, .stop b { writing-mode: vertical-rl; text-orientation: sideways; }  /* 폰을 눕히면 글자가 바로 선다 */
/* src/phone.css, 700px 이하 */
.tabs { position: fixed; inset: auto 0 0; grid-template-columns: repeat(6, auto); }  /* 할 일을 엄지가 닿는 아래에 */
.pick > div:first-child { display: grid; grid-template-columns: repeat(4, 1fr); }
@media (max-width: 392px) { .pick > div:first-child { grid-template-columns: repeat(3, 1fr); } }
```

글꼴은 둘입니다. AI가 한 말은 인쇄체(Pretendard), 형이 고친 말은 손글씨(나눔손글씨 펜). 본체 그림은 카드와 폰의 비율이 실제와 같습니다. 320~430px 7개 크기에서 가로 넘침 0, 버튼 44px 이상, 오류 0을 확인했습니다([점검 기록](docs/phone-check.md), [`scripts/phone.cjs`](scripts/phone.cjs)).

![PC 첫 화면: 상황 여섯 가지 중 하나를 고르면 그 기능만 열린다](docs/pc.png)

## 자료가 비거나, 늦거나, 실패했을 때

| 상황 | 방문자가 보는 화면 ([`src/states.mjs`](src/states.mjs)) |
| --- | --- |
| 1.5초 넘게 안 옴 | "AI 추천 자료가 늦게 오고 있어. 그동안 저장해 둔 자료로 보여 줄게." |
| 오류, 끊김, 10초 초과, 빈 응답 | "새 자료를 못 받았어. 인터넷 연결을 봐 줘." + **다시 받기** 버튼 |
| 이번 주 GenRank API 호출 실패 | "GenRank에서 새 자료를 못 받았어. 그래서 마지막으로 받은 자료로 보여 주고 있어." |
| 맞는 제품이 없음 / 못 알아들음 | 어떤 조건을 풀면 되는지, 무엇을 적으면 되는지 |

```js
// src/states.mjs에서 줄여 옮김
export async function load(url, show) {
  const slow = setTimeout(() => show('slow'), 1500);
  try {
    const res = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(10000) });
    const next = await res.json();
    if (!res.ok || !next.questions?.length) throw new Error('empty');
    clearTimeout(slow); return next;
  } catch { clearTimeout(slow); show('fail'); return null; }
}
```

## GenRank.com 자료: 쓴 경로, 링크, 매주 자동 갱신

| 경로 (`https://www.genrank.com/api/v2`) | 쓰는 곳 |
| --- | --- |
| `/models` | 답한 AI 목록 |
| `/categories/{key}/questions` | 컴퓨터, 게이밍 분야의 질문 찾기 |
| `/questions/results` | AI가 권한 노트북과 부품, 권한 횟수(4주) |
| `/questions/{slug}/results?week=` | 주마다 권한 제품, 길이와 끼우는 법과 신형 얘기가 있었는지 |

[`.github/workflows/pages.yml`](.github/workflows/pages.yml)이 매주 월요일 오전 9시에 새 주를 받아 `data/`에 저장하고 배포합니다. 방문자는 저장본을 보므로 방문할 때마다 API를 부르지 않습니다. 키는 GitHub Actions의 비밀 값에만 있습니다.

```yaml
on: { schedule: [{ cron: '0 0 * * 1' }] }   # 매주 월요일 09:00 KST
steps: [ npm test, npm run fetch, git commit data, npm run build, deploy-pages ]   # 줄인 것
```

추천 횟수마다 그 제품의 GenRank 페이지로, 구역 끝마다 쓴 질문의 GenRank 페이지로 링크합니다([`src/view.mjs`](src/view.mjs)의 `gen`, `ask`, `said`). 예: `AI 6곳이 추천` → `https://www.genrank.com/ko-kr/e/{제품}`.

## 실행

Node 22 이상이면 됩니다. 설치할 패키지가 없습니다.

```
git clone https://github.com/godqhrgktpdy040608-maker/geogiseon && cd geogiseon
npm run build                          # dist/에 모든 페이지를 만든다
python3 -m http.server 4173 -d dist    # http://localhost:4173 에서 본다
npm test
GENRANK_API_KEY=키 npm run fetch       # 새 자료를 받을 때만. 키 없이도 위 명령이 모두 된다
```

## 다른 할 일

상황을 고르면 그 기능만 열립니다([`src/jobs.mjs`](src/jobs.mjs)). 써 본 사람이 "밑에까지 다 볼 사람이 없다"고 해서 긴 한 페이지를 나눴습니다.

- **새로 살 거야:** "배그, 200만 원"처럼 적으면 AI 6곳이 권한 부품 중 맞는 것만 남기고 조립 PC와 노트북을 골라 줍니다.
- **지금 컴퓨터가 느려:** 부품을 갈아 끼워 보고, 안 사도 되면 "사지 마"라고 합니다.
- **AI가 골라 줬어:** AI 답을 붙여 넣으면 빨간펜으로 구형에 동그라미를 치고 신형 이름을 적습니다. 구형을 권한 AI 답 122개 중 63개에 신형 얘기가 없었습니다([근거](https://godqhrgktpdy040608-maker.github.io/geogiseon/old/)).
- **중고 글을 찾았어:** 판매 글을 뜯어 부품 나이만큼 먼지를 쌓아 보여 주고, 물어볼 말을 적어 줍니다.
- **요즘 뭐가 바뀌었어?:** 지난주와 달라진 AI 추천만 [매주 한 장](https://godqhrgktpdy040608-maker.github.io/geogiseon/week/)씩 쌓입니다.

## 따로 열리는 주소와 제목, 설명, 공유 그림

`scripts/build.mjs`가 95개 주소를 정적 HTML로 만들고, 주소마다 다른 `title`, `description`, `og:image`를 답니다.

| 주소 | 열어 보기 |
| --- | --- |
| `/fit/` | [그래픽카드 길이표](https://godqhrgktpdy040608-maker.github.io/geogiseon/fit/) |
| `/u/{용도}/` 10개 | [배틀그라운드](https://godqhrgktpdy040608-maker.github.io/geogiseon/u/pubg/), [코딩](https://godqhrgktpdy040608-maker.github.io/geogiseon/u/code/) |
| `/q/{GenRank 질문}/` 9개 | [대학생 노트북 추천해 줘](https://godqhrgktpdy040608-maker.github.io/geogiseon/q/electronics-computers-best-general/) |
| `/b/{브랜드}/` 5개 | [삼성](https://godqhrgktpdy040608-maker.github.io/geogiseon/b/samsung/), [애플](https://godqhrgktpdy040608-maker.github.io/geogiseon/b/apple/) |
| `/m/{제품}/` 32개 | [갤럭시북4](https://godqhrgktpdy040608-maker.github.io/geogiseon/m/galaxybook4/), [맥북 에어 M3](https://godqhrgktpdy040608-maker.github.io/geogiseon/m/macbook-air-m3/) |
| `/p/{그래픽카드}/` 21개 | [GTX 1060](https://godqhrgktpdy040608-maker.github.io/geogiseon/p/gtx-1060/), [RTX 3060](https://godqhrgktpdy040608-maker.github.io/geogiseon/p/rtx-3060/) |
| `/week/{날짜}/` 매주 한 장 | [2026-12-27](https://godqhrgktpdy040608-maker.github.io/geogiseon/week/2026-12-27/) |

나머지 기능, 데이터 출처, 코드 지도, 한계는 [docs/details.md](docs/details.md)에 있습니다.

## AI 사용 범위

기획의 출발점과 방향 결정은 사람이 했습니다. 첫 버전을 직접 써 보고 "노트북 말고"를 못 알아듣는 문제를 찾았고, 조립 PC 추천과 새 디자인도 사람이 요청했습니다. 이름은 Claude가 낸 후보에서 사람이 골랐고, 첫 화면을 용도 중심으로 두고 조립 PC를 앞세우는 것도 사람이 정했습니다. 아는 사람에게 보여 주고 눈이 부시다는 의견을 받아 온 것, 기본 바탕색을 고르고 네 색을 다 쓸 수 있게 하자고 한 것도 사람입니다. 긴 한 페이지를 끝까지 볼 사람이 없다며 기능을 골라서 쓰게 하자고 한 것도 사람입니다. 부품을 분해해 먼지로 나이를 보여 주는 화면, 가격 막대, 만나는 날 확인 목록, 그림 보내기, 부품 갈아 끼우기, 매주 월요일 소식, 신형 얘기가 있었는지 센 것, AI 답을 빨간펜으로 고치는 화면, 폰으로 재고 끼워 보는 화면과 길이, 끼우는 법을 말한 답을 센 것은 Claude가 제안했습니다. 자료 조사, 코드, 문구, 화면, 시연 영상은 Claude(Claude Code)로 만들었습니다. 웹이 답을 만들 때는 AI를 부르지 않고 정해 둔 규칙으로 계산합니다.
