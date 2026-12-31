# 컴잘알 형

**첫 컴퓨터를 사기 전날 밤, 물어볼 형이 없는 사람**을 위한 웹입니다. 용도와 예산을 적으면 맞는 조립 PC와 노트북을 찾아 줍니다. **AI가 골라 준 답을 붙여 넣으면 빨간펜으로 고쳐 주고**, 지금 쓰는 컴퓨터로 되면 사지 말라고 합니다.

써 보기: https://godqhrgktpdy040608-maker.github.io/geogiseon/ (설치와 로그인 없음)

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

`scripts/genrank.mjs`가 부르고 `.github/workflows/pages.yml`이 매주 월요일 오전 9시에 새로 받아 배포합니다. 키는 GitHub Actions의 비밀 값에만 있습니다.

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

## 찾은 것: AI는 구형을 권하면서 신형이 나왔다고 말해 주지 않는다

2026-10-25 주부터 2026-12-27 주까지 10주 동안, 이미 신형이 나온 컴퓨터를 권한 AI 답이 122개 있었습니다. 그중 **63개(52%)에는 신형이 나왔다는 말이 한마디도 없었습니다.**

| AI | 구형을 권한 답 | 신형 얘기가 없던 답 |
| --- | --- | --- |
| 네이버 AI 브리핑 | 15 | **14** |
| Claude Haiku 5.5 | 27 | **13** |
| 마이크로소프트 코파일럿 | 11 | **10** |
| Gemini 3.6 Flash | 8 | **8** |
| Google AI Overviews | 12 | **6** |
| Google AI 모드 | 10 | **5** |
| 네이버 AI 탭 | 29 | **5** |
| Gemini 3.5 Flash-Lite | 9 | **2** |
| GPT-6 Luna | 1 | **0** |

예: Claude Haiku 5.5, 2026-12-27 주. “삼성 갤럭시북4(i5-1335U, 16GB)는 알루미늄 몸체, 국내 AS, 갤럭시 폰 연동이 강점이며 80만~100만 원 안쪽에서 윈도우 포함 구성을 노릴 수 있습니다. 인강용으로는 ASUS 비보북 S14 모델이 100만 원 초반대 예산에서 추천되었습니다.”

[근거 페이지](https://godqhrgktpdy040608-maker.github.io/geogiseon/old/)에서 **AI가 실제로 한 말**, 주마다 센 숫자, 세는 방법, GenRank 원문 링크를 모두 볼 수 있습니다. 출시일(`src/catalog.mjs`)을 겹쳐 이 웹이 직접 센 값이고 GenRank의 발표가 아닙니다. 신형 이름이나 "최신 모델", "재고" 같은 말이 하나라도 있으면 말해 준 것으로 쳤습니다(`src/pen.mjs`의 `told`).

## 빨간펜: AI가 골라 준 답을 고쳐 준다

찾은 것을 누구나 자기 답에 써 볼 수 있게 했습니다. 챗GPT나 네이버 AI에게 받은 답을 붙여 넣으면 그 글 위에 표시합니다.

- **동그라미:** 구형. 신형 이름과 나온 달을 손글씨로 적습니다.
- **가운데 줄:** 내 용도에 안 맞는 것. "맥에서는 안 돼"처럼 이유를 적습니다.
- **점선:** 이름만으로 몇 년식인지 알 수 없는 것. 구별하는 법을 적습니다.

대신 살 것, AI에게 다시 물어볼 말, 친구에게 보낼 그림까지 이어집니다. AI를 부르지 않고 규칙으로 하며, 붙여 넣은 글은 기기 밖으로 나가지 않습니다.

## 화면

| 첫 화면 | 빨간펜 | AI가 권한 부품 중 맞는 것 | 부품 갈아 끼우기 | 중고 글 뜯어보기 |
| --- | --- | --- | --- | --- |
| ![휴대폰 첫 화면](docs/phone-1.png) | ![빨간펜](docs/phone-2.png) | ![맞는 부품](docs/phone-3.png) | ![부품 갈아 끼우기](docs/phone-4.png) | ![분해 그림](docs/phone-5.png) |

![PC 화면](docs/pc.png)

이 서비스를 위해 정한 것:

- **색:** 본체의 알루미늄 회색과 짙은 회색, 그리고 주황 하나. 주황은 "여기를 봐"라는 뜻으로만 씁니다. 바탕색은 눈이 부시다는 의견을 듣고 어둡게 바꿨고 네 가지 중에 고를 수 있습니다.
- **글꼴:** AI가 한 말은 인쇄체(Pretendard), 형이 고친 말은 손글씨(나눔손글씨 펜).
- **할 일부터 고르기:** 써 본 사람이 "밑에까지 다 볼 사람이 없다"고 해서, 기능을 한 줄로 늘어놓지 않고 상황을 고르면 그 화면만 열립니다([`src/jobs.mjs`](src/jobs.mjs)). 새로 살 거야, 지금 컴퓨터가 느려, AI가 골라 줬어, 중고 글을 찾았어, 요즘 뭐가 바뀌었어? 다섯 가지입니다. 할 일마다 주소(`#mine`, `#pen`, `#used`, `#news`)가 있어 뒤로 가기와 링크가 되고, 첫 칸에 AI 답이나 판매 글을 붙여 넣으면 맞는 화면으로 데려갑니다. 스크립트가 꺼져 있으면 모두 보입니다.
- **첫 화면:** 할 일 아래 왼쪽에서 용도를 묻고, 오른쪽에는 AI가 이번 주에 실제로 한 말을 형이 고친 종이 한 장을 놓았습니다. 큰 숫자나 장식 대신 이 웹만 할 수 있는 일을 먼저 보여 줍니다.
- **모서리:** 컴퓨터 본체를 뜻하는 짙은 판은 크게(28px), 읽는 카드는 작게(14px), AI의 말을 옮긴 종이는 거의 각지게(6px) 해서 무엇인지 모양으로 구별합니다. 장식용 그림자와 그라데이션은 쓰지 않습니다.
- **움직임:** 저절로 움직이는 것은 빨간펜이 그어지는 것과 부품이 분해되는 것뿐입니다. 움직임 줄이기 설정을 켜면 멈춥니다.
- **고른 결과:** 필요한 부품 그림을 먼저 보여 주고, 조립 PC, 노트북, 가격별을 하나씩 골라 봅니다. 조립 PC가 맨 앞입니다.
- **휴대폰:** [`src/phone.css`](src/phone.css). 엄지가 닿는 아래에 다섯 가지 할 일을 고정하고, 추천 카드는 옆으로 넘깁니다. 320~430px 7개 크기에서 가로 넘침 0, 버튼 44px 이상, 오류 0을 확인한 [점검 기록](docs/phone-check.md)이 있습니다.

## 따로 열리는 주소와 제목, 설명, 공유 그림

`scripts/build.mjs`가 94개 주소를 정적 HTML로 만들고, 주소마다 다른 `title`, `description`, `og:image`를 답니다.

```js
// scripts/build.mjs
const head = (title, desc, path, up) => `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
  <meta property="og:image" content="${SITE}/${ogFor(path)}"> …`;
for (const c of CATALOG) await writeFile(`dist/m/${c.id}/index.html`, head(`${c.name} 사도 될까? …`, …));
```

| 주소 | 열어 보기 |
| --- | --- |
| `/u/{용도}/` 10개 | [배틀그라운드](https://godqhrgktpdy040608-maker.github.io/geogiseon/u/pubg/), [코딩](https://godqhrgktpdy040608-maker.github.io/geogiseon/u/code/) |
| `/q/{GenRank 질문}/` 9개 | [대학생 노트북 추천해 줘](https://godqhrgktpdy040608-maker.github.io/geogiseon/q/electronics-computers-best-general/) |
| `/b/{브랜드}/` 5개 | [삼성](https://godqhrgktpdy040608-maker.github.io/geogiseon/b/samsung/), [애플](https://godqhrgktpdy040608-maker.github.io/geogiseon/b/apple/) |
| `/m/{제품}/` 32개 | [갤럭시북4](https://godqhrgktpdy040608-maker.github.io/geogiseon/m/galaxybook4/), [맥북 에어 M3](https://godqhrgktpdy040608-maker.github.io/geogiseon/m/macbook-air-m3/) |
| `/p/{그래픽카드}/` 21개 | [GTX 1060](https://godqhrgktpdy040608-maker.github.io/geogiseon/p/gtx-1060/), [RTX 3060](https://godqhrgktpdy040608-maker.github.io/geogiseon/p/rtx-3060/) |
| `/week/{날짜}/` 매주 한 장 | [2026-12-27](https://godqhrgktpdy040608-maker.github.io/geogiseon/week/2026-12-27/) |

나머지 기능, 데이터 출처, 코드 지도, 한계는 [docs/details.md](docs/details.md)에 있습니다.

## AI 사용 범위

기획의 출발점과 방향 결정은 사람이 했습니다. 첫 버전을 직접 써 보고 "노트북 말고"를 못 알아듣는 문제를 찾았고, 조립 PC 추천과 새 디자인도 사람이 요청했습니다. 이름은 Claude가 낸 후보에서 사람이 골랐고, 첫 화면을 용도 중심으로 두고 조립 PC를 앞세우는 것도 사람이 정했습니다. 아는 사람에게 보여 주고 눈이 부시다는 의견을 받아 온 것, 기본 바탕색을 고르고 네 색을 다 쓸 수 있게 하자고 한 것도 사람입니다. 긴 한 페이지를 끝까지 볼 사람이 없다며 기능을 골라서 쓰게 하자고 한 것도 사람입니다. 부품을 분해해 먼지로 나이를 보여 주는 화면, 가격 막대, 만나는 날 확인 목록, 그림 보내기, 부품 갈아 끼우기, 매주 월요일 소식, 신형 얘기가 있었는지 센 것, AI 답을 빨간펜으로 고치는 화면은 Claude가 제안했습니다. 자료 조사, 코드, 문구, 화면, 시연 영상은 Claude(Claude Code)로 만들었습니다. 웹이 답을 만들 때는 AI를 부르지 않고 정해 둔 규칙으로 계산합니다.
