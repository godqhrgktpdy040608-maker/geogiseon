# 컴잘알 형

첫 컴퓨터를 사기 전날 밤, 물어볼 형이 없는 사람을 위한 웹입니다. 용도와 예산을 적으면 맞는 조립 PC와 노트북을 찾아 주고, **지금 쓰는 컴퓨터로 되면 사지 말라고 합니다.** 컴잘알은 '컴퓨터를 잘 아는 사람'의 줄임말입니다.

써 보기: https://godqhrgktpdy040608-maker.github.io/geogiseon/

만든 이유: 컴퓨터를 살 때 뭐가 뭔지 몰라 잘 아는 형에게 부탁하고, 중고장터에서도 골랐던 경험에서 시작했습니다.

## 찾은 것: AI는 구형을 권하면서 신형이 나왔다고 말해 주지 않는다

2026-10-25 주부터 2026-12-27 주까지 10주 동안, 이미 신형이 나온 컴퓨터를 권한 AI 답이 122개 있었습니다. 그중 **65개(53%)에는 신형이 나왔다는 말이 한마디도 없었습니다.**

| AI | 구형을 권한 답 | 신형 얘기가 없던 답 |
| --- | --- | --- |
| 네이버 AI 브리핑 | 15 | 14 |
| 마이크로소프트 코파일럿 | 11 | 10 |
| Claude Haiku 5.5 | 27 | 13 |
| 네이버 AI 탭 | 29 | 5 |

갤럭시북4를 권한 답은 58개였고 33개에 신형 얘기가 없었습니다. 65개 답의 주, AI, 질문, 제품은 [근거 페이지](https://godqhrgktpdy040608-maker.github.io/geogiseon/old/)에 모두 펼쳐 두었습니다.

세는 방법(`scripts/history.mjs`의 `told`, `isOld`): GenRank.com API로 노트북, 미니 PC, 일체형 질문 7개의 답을 주마다 읽고, `src/catalog.mjs`에 정리한 출시일과 겹칩니다. 신형이 나온 달의 다음 달부터 구형으로 봅니다. 답에 신형 이름이나 "최신 모델", "이전 세대", "재고" 같은 말이 하나라도 있으면 말해 준 것으로 쳤으므로 실제보다 적게 잡혔을 수 있습니다. GenRank가 발표한 숫자가 아니라 이 웹이 직접 센 값입니다.

그래서 이 웹은 구형마다 **구형** 표시와 신형 이름, 신형이 나온 달을 붙입니다.

하나 더: AI 6곳이 다 같이 권한 노트북은 24개 중 LG 그램 하나였는데, 조립 PC 부품은 16개 중 6개였습니다. 노트북보다 부품에서 의견이 모여서 조립 PC부터 보여 줍니다(`src/brain.mjs`의 `agree`).

## 사지 말라고 하는 컴퓨터 추천

게임이 버벅거린다고 꼭 새로 살 필요는 없습니다. **지금 컴퓨터, 부품 하나만 갈면 되지 않아?**에서 CPU, 그래픽, 메모리를 고르면:

1. 내 컴퓨터가 부품별로 분해되고, 오래된 부품일수록 먼지가 쌓입니다.
2. "사지 마. 메모리만 더 꽂아."처럼 한 줄로 답합니다. 그냥 써도 되면 그렇다고, 부품 하나로 안 끝나면 보내 주라고 합니다.
3. **그래픽카드 갈기**, **메모리 더 꽂기**를 누르면 헌 부품이 빠지고 새 부품이 들어가면서, 할 수 있는 일 10가지가 "모자라"에서 "돼"로 바뀝니다.
4. 갈아 끼울 그래픽카드는 용도에 되는 것 중 AI가 가장 많이 권한 것을 고르고, 필요한 파워를 엔비디아 안내로 알려 줍니다.
5. **내 그래픽카드를 아직 권하는 AI가 몇 곳인지** 10주치를 보여 줍니다. GTX 1060은 2016년 제품인데 2026-12-27 주에도 1곳이 권했습니다.
6. 판정을 그림 한 장으로 친구에게 보냅니다.

판단은 `src/fix.mjs`의 `plan`, 그림은 `src/rig.mjs`의 `swapRig`가 합니다. `test/all.test.mjs`가 고를 수 있는 조합 14,080개를 모두 돌려, 모자란데 사지 말라고 하는 경우가 없는지 확인합니다.

## 누가 언제 여나, 왜 다시 오나

| 순간 | 이 웹에서 하는 일 |
| --- | --- |
| 게임이 버벅거려서 새로 살까 싶을 때 | 지금 컴퓨터를 고르면 고쳐 쓸지 새로 맞출지 정해 줍니다. |
| 사기 전날 밤 | "배그, 200만 원"처럼 적으면 맞는 조립 PC를 싼 것부터 보여 줍니다. "노트북 말고"도 알아듣고, AI가 추천했어도 안 맞으면 이유와 함께 뺍니다. 가격 막대를 옮기면 부품과 할 수 있는 일이 바뀝니다. |
| 중고 글을 찾았을 때 | 판매 글을 붙여 넣으면 분해해서 충분한지 봐 주고, 판매자에게 보낼 질문을 써 줍니다. |
| 직거래하는 날 | 그 글의 부품 이름이 들어간 확인 목록을 담아 두고, 만난 자리에서 하나씩 표시합니다. |
| **매주 월요일** | [이번 주](https://godqhrgktpdy040608-maker.github.io/geogiseon/week/)에 권한 AI가 늘고 준 제품이 새로 올라옵니다. 기억해 둔 내 컴퓨터와 찜한 제품은 달라진 것만 맨 위에 나옵니다. [달력 알림](https://godqhrgktpdy040608-maker.github.io/geogiseon/monday.ics)(8주 뒤 저절로 끝남)과 [RSS](https://godqhrgktpdy040608-maker.github.io/geogiseon/feed.xml)로도 받습니다. |

내 컴퓨터, 담아 둔 목록, 찜, 붙여 넣은 글은 모두 이 기기에만 남습니다.

## 화면

| 첫 화면 | 부품 갈아 끼우기 | 되는 일이 바뀐다 | 이번 주 | 중고 글 뜯어보기 |
| --- | --- | --- | --- | --- |
| ![휴대폰 첫 화면](docs/phone-1.png) | ![부품 갈아 끼우기](docs/phone-2.png) | ![되는 일](docs/phone-3.png) | ![이번 주 소식](docs/phone-4.png) | ![분해 그림](docs/phone-5.png) |

![PC 화면](docs/pc.png)

휴대폰 배치는 [`src/phone.css`](src/phone.css) 한 파일에 모았고, 휴대폰 7개 크기(320~430px)와 주소 9개에서 가로 넘침, 44px보다 작은 버튼, 스크립트 오류가 없는지 확인한 결과를 [docs/phone-check.md](docs/phone-check.md)에 남깁니다.

- 자주 가는 네 곳을 엄지가 닿는 아래쪽에 고정하고, 지금 보는 곳을 주황 선으로 표시합니다.
- 추천 카드는 옆으로 넘겨 견줍니다. 다음 카드가 조금 보여서 더 있다는 걸 알 수 있습니다.
- 부품은 글로 치지 않고 고릅니다. 휴대폰의 기본 고르기 화면이 뜹니다.
- 분해 그림 바로 아래에 부품 단추가 있어, 누르면서 그림이 바뀌는 걸 봅니다.
- 움직임을 줄이도록 설정한 기기에서는 부품이 움직이지 않고 바로 바뀝니다.

색은 본체의 짙은 회색과 주황 하나입니다. 주황은 "여기를 봐"라는 뜻으로만 씁니다: 모자란 부품, 새로 끼운 부품, 신형 얘기가 없던 답, 추천한 AI 수.

## 따로 열리는 주소

모두 첫 HTML에 내용이 들어 있고, 주소마다 제목, 설명, 공유 그림(`og:image`)이 다릅니다. `scripts/build.mjs`의 `head`와 `ogFor`가 붙이고 `sitemap.xml`에 싣습니다. 공유 그림 84장은 `scripts/og.mjs`가 [public/og](public/og)에 만듭니다. 지난주들은 이번 주와 같은 그림을 씁니다.

| 주소 | 내용 | 열어 보기 |
| --- | --- | --- |
| `/u/{용도}/` | 용도 10개 | [배틀그라운드](https://godqhrgktpdy040608-maker.github.io/geogiseon/u/pubg/), [코딩](https://godqhrgktpdy040608-maker.github.io/geogiseon/u/code/), [솔리드웍스](https://godqhrgktpdy040608-maker.github.io/geogiseon/u/solidworks/) |
| `/p/{그래픽카드}/` | 그래픽카드 21개, 아직 쓸 만한지 | [GTX 1060](https://godqhrgktpdy040608-maker.github.io/geogiseon/p/gtx-1060/), [RTX 3060](https://godqhrgktpdy040608-maker.github.io/geogiseon/p/rtx-3060/), [RX 580](https://godqhrgktpdy040608-maker.github.io/geogiseon/p/rx-580/) |
| `/m/{제품}/` | 제품 32개 | [갤럭시북4](https://godqhrgktpdy040608-maker.github.io/geogiseon/m/galaxybook4/), [맥북 에어 M3](https://godqhrgktpdy040608-maker.github.io/geogiseon/m/macbook-air-m3/) |
| `/b/{브랜드}/` | 브랜드 5개 | [삼성](https://godqhrgktpdy040608-maker.github.io/geogiseon/b/samsung/), [애플](https://godqhrgktpdy040608-maker.github.io/geogiseon/b/apple/) |
| `/q/{질문}/` | GenRank 질문 9개 | [대학생 노트북 추천해 줘](https://godqhrgktpdy040608-maker.github.io/geogiseon/q/electronics-computers-best-general/) |
| `/week/{날짜}/` | 주마다 한 장씩 쌓임 | [2026-12-27](https://godqhrgktpdy040608-maker.github.io/geogiseon/week/2026-12-27/), [2026-12-20](https://godqhrgktpdy040608-maker.github.io/geogiseon/week/2026-12-20/) |
| `/old/` | 찾은 것의 근거 | [AI가 말 안 해 준 신형](https://godqhrgktpdy040608-maker.github.io/geogiseon/old/) |

## 데이터

- AI 추천: [GenRank.com](https://www.genrank.com/ko-kr) API의 컴퓨터, 그래픽카드, 게임용 CPU 질문 9개. 제품 이름과 횟수, 신형 얘기가 있었는지만 저장합니다. 답 원문은 저장하지 않습니다.
- 제품 사양과 출시일: `src/catalog.mjs`에 제품마다 출처 주소를 적었습니다. 확인하지 못한 값은 비워 두었습니다.
- 조립 PC 구성: `src/catalog.mjs`의 `BUILDS`. 구성과 가격은 2026년 10월 5일에 저장된 다나와 조립PC 목록에서 골랐습니다.
- 용도별 요구 사양: `src/brain.mjs`. 롤, 발로란트, 배틀그라운드, 솔리드웍스는 공식 사양을, 오토캐드는 Graitec의 안내를 봤습니다. 나머지 용도의 기준과 그래픽 등급은 직접 정한 값입니다.
- 윈도우 11을 쓸 수 있는 CPU: 마이크로소프트의 지원 목록. 그래픽카드에 필요한 파워: 엔비디아 제품 안내.

### 자동 갱신

`.github/workflows/pages.yml`이 **매주 월요일 오전 9시(`cron: '0 0 * * 1'`)**에 API를 불러 `data/genrank.json`과 `data/history.json`에 쌓고, 커밋하고, 모든 페이지를 다시 만들어 배포합니다. 방문자는 저장된 파일만 봅니다. API 키는 GitHub Actions의 비밀 값에만 있고 저장소와 화면 코드에는 없습니다.

| API 경로 | 쓰는 곳 |
| --- | --- |
| `/models` | 답한 AI 목록 |
| `/categories/{key}/questions` | 컴퓨터, 게이밍 분야의 질문 찾기 |
| `/questions/results` | 질문마다 AI가 추천한 제품과 횟수(4주) |
| `/questions/{slug}/results?week=` | 주마다 AI가 권한 제품, 신형 얘기가 있었는지 |

### 출처 링크

추천한 AI 수 옆에는 그 제품의 GenRank 페이지(`/ko-kr/e/...`)로, 추천이 나오는 묶음마다 바로 아래에 그 답이 나온 GenRank 질문 페이지(`/ko-kr/q/...`)로 가는 링크와 측정 주를 답니다. `src/view.mjs`의 `said`와 `from`이 만듭니다.

### 자료가 없거나 늦거나 실패할 때 화면에 나오는 말

| 상황 | 화면 | 코드 |
| --- | --- | --- |
| 자료가 1.5초 넘게 안 옴 | "AI 추천 자료가 늦게 오고 있어. 그동안 저장해 둔 자료로 보여 줄게." | `src/app.mjs`의 `refresh` |
| 자료 요청 실패, 연결 끊김, 10초 초과 | "새 자료를 못 받았어." 문구와 **다시 받기** 버튼 | `src/app.mjs`의 `refresh` |
| 주간 GenRank API 호출 실패 | "1월 4일에 GenRank에서 새 자료를 못 받았어." 문구와 마지막으로 받은 주 | `scripts/fetch.mjs`가 `data/status.json`에 기록 |
| 조건에 맞는 제품 없음 | "조건에 다 맞는 게 없어."와 조건을 풀었을 때 되는 것 | `src/view.mjs`의 `answer` |
| 용도를 못 알아들음, 빈 판매 글, 사양 없는 글 | 무엇을 적어야 하는지 안내 | `src/app.mjs`, `verdict` |

GenRank API 요청은 막히거나 느리면 네 번까지 시도합니다. 새 주 자료가 나오면 열려 있던 화면도 새 자료로 다시 그립니다. 갱신 일정은 `.github/workflows/pages.yml`에 있습니다(매주 월요일 오전 9시).

## 코드 지도

| 파일 | 하는 일 |
| --- | --- |
| `src/brain.mjs` | 용도와 판매 글 읽기, 필요한 사양, 추천, 중고 판정 |
| `src/fix.mjs`, `src/fixview.mjs` | 고쳐 쓸지 새로 맞출지, 갈아 끼우기 화면, 그래픽카드 페이지 |
| `src/weekly.mjs`, `src/weekview.mjs` | 지난주와 견주기, 이번 주 페이지, 근거 페이지 |
| `src/rig.mjs` | 부품 분해 그림(SVG) |
| `src/view.mjs`, `src/app.mjs` | 추천 화면, 누를 때의 동작, 자료가 늦거나 실패할 때 |
| `src/phone.css` | 휴대폰 배치 |
| `scripts/fetch.mjs`, `scripts/history.mjs` | GenRank API 받기, 주마다 쌓기 |
| `scripts/build.mjs` | 페이지, sitemap, RSS, 달력 파일 만들기 |

## 한계

- 신형 얘기가 있었는지는 정해 둔 낱말로 찾습니다. 출시 달을 확인한 제품만 셌습니다. 값이 싸서 일부러 구형을 권한 답도 있을 수 있습니다.
- 한 답에 같은 제품이 다른 이름으로 나올 수 있어서, 제품별 횟수는 가장 많이 나온 이름 기준의 최솟값입니다.
- 지금 가격과 중고 시세는 모으지 않습니다. 완제품은 출시 때 가격, 조립 PC는 2026년 10월 초 가격만 보여 주고 다나와, 중고나라, 번개장터 검색으로 연결합니다.
- 케이스 크기와 파워는 볼 수 없어서 사기 전에 확인하라고 알려 줍니다. 판매 글에 적히지 않은 고장은 알 수 없습니다.

## 실행

Node 22 이상이면 설치할 패키지가 없습니다.

```
npm test
npm run build            # dist/ 생성
npm run fetch            # GENRANK_API_KEY 환경 변수 필요
```

## AI 사용 범위

기획의 출발점과 방향 결정은 사람이 했습니다. 첫 버전을 직접 써 보고 "노트북 말고"를 못 알아듣는 문제를 찾았고, 조립 PC 추천과 새 디자인도 사람이 요청했습니다. 이름은 Claude가 낸 후보에서 사람이 골랐고, 첫 화면을 용도 중심으로 두고 조립 PC를 앞세우는 것도 사람이 정했습니다. 부품을 분해해 먼지로 나이를 보여 주는 화면, 가격 막대, 만나는 날 확인 목록, 그림 보내기, 부품 갈아 끼우기, 매주 월요일 소식, 신형 얘기가 있었는지 센 것은 Claude가 제안했습니다. 자료 조사, 코드, 문구, 화면, 시연 영상은 Claude(Claude Code)로 만들었습니다. 웹이 답을 만들 때는 AI를 부르지 않고 정해 둔 규칙으로 계산합니다.
