# 컴잘알 형

**첫 컴퓨터를 사기 전날 밤, 물어볼 형이 없는 사람**을 위한 웹입니다. 용도와 예산을 적으면 맞는 조립 PC와 노트북을 찾아 주고, **폰을 본체 안에 넣으면 폰이 자로 바뀌어 들어가는 그래픽카드만 남겨 줍니다.**

써 보기: https://godqhrgktpdy040608-maker.github.io/geogiseon/ (설치와 로그인 없음). 폰으로 재기: https://godqhrgktpdy040608-maker.github.io/geogiseon/#fit

| 첫 화면 | 1. 학생증으로 크기 맞추기 | 2. 본체 안에서 재기 | 3. 들어가는 것만 | 받기에 실패했을 때 |
| --- | --- | --- | --- | --- |
| ![휴대폰 첫 화면](docs/phone-1.png) | ![학생증을 화면에 대는 단계](docs/phone-2.png) | ![폰을 눕혀 재는 단계](docs/phone-3.png) | ![들어가는 그래픽카드](docs/phone-4.png) | ![실패했을 때의 화면](docs/phone-6.png) |

## 찾은 것: AI는 그래픽카드를 권하면서 길이를 말해 주지 않는다

GenRank 질문 "게이머에게 가성비가 가장 좋은 그래픽카드는?"에서 카드를 권한 답을 10주치(2026-10-25 주부터 12-27 주까지) 읽었습니다. **72개 중 카드 길이를 숫자로 알려 준 답은 6개였고, 6개 모두 네이버 AI 탭이었습니다.** 나머지 AI의 답 62개에는 하나도 없었습니다.

| 이름이 같은 카드 | 확인한 짧은 것 | 확인한 긴 것 | 차이 |
| --- | --- | --- | --- |
| RTX 5060 | 19.7cm | 30cm | **10.3cm** |
| RTX 5070 | 23.6cm | 33.8cm | **10.2cm** |
| RTX 5060 Ti | 22.7cm | 30cm | **7.3cm** |

이름만 듣고 사면 본체에 안 들어갈 수 있습니다. 8종의 길이와 출처, 길이를 알려 준 답 6개의 대목, AI마다 센 수는 [길이표 페이지](https://godqhrgktpdy040608-maker.github.io/geogiseon/fit/)에 있습니다. 세는 코드는 [`scripts/history.mjs`](scripts/history.mjs), 기준은 [`src/fit.mjs`](src/fit.mjs)의 `LEN`입니다. 질문이 길이를 물은 것은 아니라서 AI가 틀렸다는 뜻은 아닙니다. 사는 사람이 따로 재야 한다는 뜻입니다. 이 웹이 직접 센 값이고 GenRank의 발표가 아닙니다.

## 폰이 자가 되는 방법

줄자가 없는 사람도 학생증이나 신용카드는 있고, 둘은 크기가 똑같습니다(85.6×53.98mm). 카드를 세워 왼쪽은 화면의 선에, 아래는 폰 끝에 맞추고 **오른쪽 위 모서리 한 점만 끌면** 두 가지가 한꺼번에 나옵니다.

```js
// src/fit.mjs
const ppm = (x - left) / 53.98;   // 화면에서 1mm가 몇 픽셀인지
const edge = y + 85.6 * ppm;      // 폰 끝이 화면 밖 어디인지. 테두리와 케이스 두께까지 빠진다
```

그다음 폰을 눕혀 뒤판에 대고 막히는 곳까지 선을 끕니다. 화면에는 그래픽카드가 **실제 길이로** 그려지고, 카드마다 끝나는 자리에 선이 있습니다(진동이 되는 폰은 그 자리를 지날 때 톡 울립니다). 본체가 폰보다 길면 선이 있던 자리로 폰을 옮겨 이어서 잽니다([`src/ruler.mjs`](src/ruler.mjs)). 손으로 맞추는 거라 몇 mm 틀릴 수 있어 1cm 넘게 남는 카드만 들어간다고 말합니다.

결과에서 바로 가격 찾기, 판매자에게 물어볼 말 복사, 내 본체로 기억하기로 이어집니다. 기억해 두면 월요일마다 그 본체에 들어가는 것 중 AI가 가장 많이 권한 카드가 바뀌었는지 첫 화면에서 알려 줍니다. PC에서는 QR로 폰에서 열거나 막대로 길이를 넣습니다.

## 실행

Node 22 이상이면 됩니다. 설치할 패키지가 없습니다.

```
git clone https://github.com/godqhrgktpdy040608-maker/geogiseon && cd geogiseon
npm run build                          # dist/에 모든 페이지를 만든다
python3 -m http.server 4173 -d dist    # http://localhost:4173 에서 본다
npm test
GENRANK_API_KEY=키 npm run fetch       # 새 자료를 받을 때만. 키 없이도 저장된 자료로 위 명령이 모두 된다
```

## 쓴 GenRank.com API 경로

| 경로 (`https://www.genrank.com/api/v2`) | 쓰는 곳 |
| --- | --- |
| `/models` | 답한 AI 목록 |
| `/categories/{key}/questions` | 컴퓨터, 게이밍 분야의 질문 찾기 |
| `/questions/results` | AI가 권한 노트북과 부품, 권한 횟수(4주) |
| `/questions/{slug}/results?week=` | 주마다 권한 제품, 구형을 권한 대목, 신형 얘기가 있었는지 |
| `/questions/{slug}/results?week=` | 그래픽카드를 권한 답이 길이를 알려 줬는지 |

`scripts/genrank.mjs`가 부르고 [`.github/workflows/pages.yml`](.github/workflows/pages.yml)이 매주 월요일 오전 9시(`cron: '0 0 * * 1'`, 한국 시간)에 새로 받아 저장하고 배포합니다. 사람이 할 일은 없습니다. 키는 GitHub Actions의 비밀 값에만 있습니다.

## GenRank.com 자료 옆의 링크

추천 횟수가 나오는 자리마다 그 제품의 GenRank 페이지로 가는 링크가 붙고, 구역 끝에는 쓴 질문의 링크가 붙습니다([`src/view.mjs`](src/view.mjs)).

```js
export const gen = (slug) => `https://www.genrank.com/ko-kr/e/${encodeURIComponent(slug)}`;   // 제품
export const ask = (slug) => `https://www.genrank.com/ko-kr/q/${encodeURIComponent(slug)}`;   // 질문
export const said = (v) => `<a class="said" href="${gen(v.slug)}">AI ${v.ais}곳이 추천 GenRank</a>`;
```

## 자료가 비거나, 늦거나, 실패하면 화면에 나오는 말

모두 [`src/states.mjs`](src/states.mjs)에 있고 `test/all.test.mjs`가 늦음, 연결 끊김, 서버 오류, 빈 응답을 돌려 봅니다.

| 상황 | 방문자가 보는 화면 |
| --- | --- |
| 1.5초 넘게 안 옴 | "AI 추천 자료가 늦게 오고 있어. 그동안 저장해 둔 자료로 보여 줄게." |
| 오류, 연결 끊김, 10초 초과, 빈 응답 | "새 자료를 못 받았어. 인터넷 연결을 봐 줘." + **다시 받기** 버튼 |
| 이번 주 GenRank API 호출 실패 | "1월 4일에 GenRank에서 새 자료를 못 받았어. 그래서 마지막으로 받은 자료로 보여 주고 있어." |
| 조건에 맞는 제품이 없음 | "조건에 다 맞는 게 없어." + 무게 조건을 풀면 되는 것 |
| 용도, 판매 글, AI 답이 비었거나 못 알아들음 | 무엇을 적으면 되는지 |

```js
// src/states.mjs
export async function load(url, show) {
  const slow = setTimeout(() => show('slow'), 1500);
  try { /* 받기, 빈 응답이면 throw */ } catch { clearTimeout(slow); show('fail'); return null; }
}
```

## 찾은 것 둘: AI는 구형을 권하면서 신형이 나왔다고 말해 주지 않는다

2026-10-25 주부터 2026-12-27 주까지 10주 동안, 이미 신형이 나온 컴퓨터를 권한 AI 답이 122개 있었습니다. 그중 **63개(52%)에는 신형이 나왔다는 말이 한마디도 없었습니다.**

[근거 페이지](https://godqhrgktpdy040608-maker.github.io/geogiseon/old/)에서 **AI가 실제로 한 말**, 주마다 센 숫자, 세는 방법, GenRank 원문 링크를 모두 볼 수 있습니다. 출시일(`src/catalog.mjs`)을 겹쳐 이 웹이 직접 센 값이고 GenRank의 발표가 아닙니다. 신형 이름이나 "최신 모델", "재고" 같은 말이 하나라도 있으면 말해 준 것으로 쳤습니다(`src/pen.mjs`의 `told`).

## 빨간펜: AI가 골라 준 답을 고쳐 준다

두 번째로 찾은 것을 누구나 자기 답에 써 볼 수 있게 했습니다. 챗GPT나 네이버 AI에게 받은 답을 붙여 넣으면 그 글 위에 표시합니다.

- **동그라미:** 구형. 신형 이름과 나온 달을 손글씨로 적습니다.
- **가운데 줄:** 내 용도에 안 맞는 것. "맥에서는 안 돼"처럼 이유를 적습니다.
- **점선:** 이름만으로 몇 년식인지 알 수 없는 것. 구별하는 법을 적습니다.

대신 살 것, AI에게 다시 물어볼 말, 친구에게 보낼 그림까지 이어집니다. AI를 부르지 않고 규칙으로 하며, 붙여 넣은 글은 기기 밖으로 나가지 않습니다.

## 화면을 이렇게 정한 까닭

![PC 화면](docs/pc.png)

| 빨간펜 | 부품 갈아 끼우기 | 중고 글 뜯어보기 |
| --- | --- | --- |
| ![빨간펜](docs/phone-5.png) | ![부품 갈아 끼우기](docs/phone-7.png) | ![분해 그림](docs/phone-8.png) |

```css
/* src/style.css */  :root{--steel:#26282c;--fire:#cd420d;--bg:#d6d9dd}   /* 본체의 짙은 회색, 표시용 주황, 알루미늄 */
/* src/phone.css */  .tabs{position:fixed;inset:auto 0 0}  .cards{overflow-x:auto;scroll-snap-type:x mandatory}
```

- **색:** 알루미늄 회색과 짙은 회색, 그리고 주황 하나. 주황은 "여기를 봐"라는 뜻으로만 씁니다. 눈이 부시다는 의견을 듣고 바탕을 어둡게 바꿨고 네 가지 중에 고를 수 있습니다.
- **글꼴:** AI가 한 말은 인쇄체(Pretendard), 형이 고친 말은 손글씨(나눔손글씨 펜).
- **그림:** 첫 화면의 본체 그림은 본체, 그래픽카드, 폰의 비율이 실제와 같습니다(`inside`, [`src/fitview.mjs`](src/fitview.mjs)). 재는 화면의 글자는 폰을 눕혔을 때 바로 보이게 돌려 놓았습니다.
- **모서리:** 본체를 뜻하는 짙은 판은 28px, 읽는 카드는 14px, AI의 말을 옮긴 종이는 6px. 장식용 그림자와 그라데이션은 쓰지 않습니다.
- **할 일부터 고르기:** 써 본 사람이 "밑에까지 다 볼 사람이 없다"고 해서, 상황을 고르면 그 화면만 열립니다([`src/jobs.mjs`](src/jobs.mjs)). 할 일마다 주소(`#fit`, `#mine`, `#pen`, `#used`, `#news`)가 있어 뒤로 가기와 링크가 됩니다.
- **휴대폰:** [`src/phone.css`](src/phone.css). 할 일을 엄지가 닿는 아래에 고정합니다. 320~430px 7개 크기에서 가로 넘침 0, 버튼 44px 이상, 오류 0, 폰 자의 오차 2mm 이내(가상 화면에서 끌어 본 값)를 확인한 [점검 기록](docs/phone-check.md)이 있습니다.

## 따로 열리는 주소와 제목, 설명, 공유 그림

`scripts/build.mjs`가 95개 주소를 정적 HTML로 만들고, 주소마다 다른 `title`, `description`, `og:image`를 답니다.

```js
// scripts/build.mjs
const head = (title, desc, path, up) => `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}/${ogFor(path)}"> …`;
for (const c of CATALOG) await writeFile(`dist/m/${c.id}/index.html`, head(`${c.name} 사도 될까? …`, …));
```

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

기획의 출발점과 방향 결정은 사람이 했습니다. 첫 버전을 직접 써 보고 "노트북 말고"를 못 알아듣는 문제를 찾았고, 조립 PC 추천과 새 디자인도 사람이 요청했습니다. 이름은 Claude가 낸 후보에서 사람이 골랐고, 첫 화면을 용도 중심으로 두고 조립 PC를 앞세우는 것도 사람이 정했습니다. 아는 사람에게 보여 주고 눈이 부시다는 의견을 받아 온 것, 기본 바탕색을 고르고 네 색을 다 쓸 수 있게 하자고 한 것도 사람입니다. 긴 한 페이지를 끝까지 볼 사람이 없다며 기능을 골라서 쓰게 하자고 한 것도 사람입니다. 부품을 분해해 먼지로 나이를 보여 주는 화면, 가격 막대, 만나는 날 확인 목록, 그림 보내기, 부품 갈아 끼우기, 매주 월요일 소식, 신형 얘기가 있었는지 센 것, AI 답을 빨간펜으로 고치는 화면, 폰을 본체에 넣어 재는 화면과 길이를 알려 준 답을 센 것은 Claude가 제안했습니다. 자료 조사, 코드, 문구, 화면, 시연 영상은 Claude(Claude Code)로 만들었습니다. 웹이 답을 만들 때는 AI를 부르지 않고 정해 둔 규칙으로 계산합니다.
