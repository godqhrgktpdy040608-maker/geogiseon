// 제품 사양과 출시일. 숫자는 src 주소에서 확인한 것만 적고, 확인하지 못한 값은 null로 둔다.
// gpu 등급: 0 기본 내장, 1 요즘 내장, 2 GTX 1650~RTX 3050, 3 RTX 4050~3060, 4 RTX 5050~4060, 5 RTX 5060 이상
const S = 'https://news.samsung.com/kr/';
const A = 'https://www.apple.com/kr/newsroom/';
const P = 'https://psref.lenovo.com/syspool/Sys/PDF/';
export const CATALOG = [
  { id: 'galaxybook6-new', name: 'New 갤럭시북6', m: /(new|뉴).*북 ?6/i, out: '2026-09', won: 119, ram: 8, fixed: true, gpu: 0, kg: 1.35, src: S + '삼성전자-new-갤럭시-북6-국내-출시', tip: '가장 최근에 나왔지만 갤럭시북6의 보급형이야. 이름만 보고 북6인 줄 알면 안 돼.' },
  { id: 'galaxybook6-ultra', name: '갤럭시북6 울트라', m: /북 ?6 ?울트라/, out: '2026-01', won: 462, ram: null, gpu: 5, kg: null, src: 'https://zdnet.co.kr/view/?no=20260126092132', tip: '그래픽은 RTX 5060이나 5070이 들어가.' },
  { id: 'galaxybook6-pro', name: '갤럭시북6 프로', m: /북 ?6 ?프로/, out: '2026-01', won: 260, ram: null, gpu: 1, kg: null, src: 'https://zdnet.co.kr/view/?no=20260126092132' },
  { id: 'galaxybook6', name: '갤럭시북6', m: /북 ?6(?!.*NT740)|Book ?6/i, out: '2026-04', won: 160, ram: null, gpu: 1, kg: 1.43, src: S + '삼성전자-갤럭시-북6-국내-출시', tip: '14형 1.43kg, 16형 1.74kg.' },
  { id: 'galaxybook5-pro', name: '갤럭시북5 프로', m: /북 ?5 ?프로/, out: '2025-01', won: 177, ram: null, gpu: 1, kg: null, next: 'galaxybook6-pro', src: S + '삼성전자-ai-pc-갤럭시-북5-pro-국내-출시' },
  { id: 'galaxybook5', name: '갤럭시북5', m: /북 ?5/, out: '2025', won: null, ram: 8, gpu: 1, kg: null, next: 'galaxybook6', src: 'https://www.compuzone.co.kr/product/product_detail.htm?ProductNo=1349263', tip: '8GB, 16GB, 32GB가 다 팔려. 글에 적힌 메모리를 꼭 봐.' },
  { id: 'galaxybook4', name: '갤럭시북4', m: /북 ?4(?! ?(울트라|ultra|엣지|프로))/i, out: '2024', won: null, ram: 16, gpu: 1, kg: null, next: 'galaxybook6', src: 'https://www.compuzone.co.kr/product/product_detail.htm?ProductNo=1130654', tip: '판매처에서 확인한 구성은 i5-1335U에 16GB야. 다른 구성도 있어.' },
  { id: 'macbook-neo', name: '맥북 네오', m: /네오 ?(\(|$)/, out: '2026-03', won: 99, ram: 8, fixed: true, gpu: 0, kg: 1.23, mac: true, src: A + '2026/03/say-hello-to-macbook-neo/', tip: '메모리를 나중에 늘릴 수 없어.' },
  { id: 'macbook-air-m5', name: '맥북 에어 M5', m: /에어.*M5(?!.*M4)|Air.*M5(?!.*M4)|M5.*에어/i, not: /M[34]/, out: '2026-03', won: 179, ram: 16, fixed: true, gpu: 1, kg: 1.24, mac: true, src: A + '2026/03/apple-introduces-the-new-macbook-air-with-m5/' },
  { id: 'macbook-air-m4', name: '맥북 에어 M4', m: /(에어|Air).*M4/i, not: /M[35]/, out: '2025-03', won: null, ram: 16, fixed: true, gpu: 1, kg: 1.24, mac: true, next: 'macbook-air-m5', src: 'https://www.apple.com/newsroom/' + '2025/03/apple-introduces-the-new-macbook-air-with-the-m4-chip-and-a-sky-blue-color/' },
  { id: 'macbook-air-m3', name: '맥북 에어 M3', m: /(에어|Air).*M3/i, not: /M[245]/, out: '2024-03', won: null, ram: 8, fixed: true, gpu: 1, kg: 1.24, mac: true, next: 'macbook-air-m5', src: 'https://www.apple.com/newsroom/' + '2024/03/apple-unveils-the-new-13-and-15-inch-macbook-air-with-the-powerful-m3-chip/', tip: '8GB로 산 사람이 많아. 중고면 16GB인지 먼저 물어봐.' },
  { id: 'macbook-pro-m6', name: '맥북 프로 14 M6', m: /Pro 14 M6|프로 14 M6/i, out: '2026-11', won: 329, ram: 16, fixed: true, gpu: 1, kg: null, mac: true, src: A + '2026/10/apple-introduces-the-new-14-inch-macbook-pro-with-m6/' },
  { id: 'macbook-pro-m5pro', name: '맥북 프로 M5 Pro', m: /(프로|Pro).*M5 (Pro|Max)/i, out: '2026-03', won: 349, ram: null, fixed: true, gpu: 3, kg: null, mac: true, src: A + '2026/03/apple-introduces-macbook-pro-with-all-new-m5-pro-and-m5-max/' },
  { id: 'gram-14-2026', name: 'LG 그램 14 (2026)', m: /그램.*14.*(2026|14Z9[05]U)|2026.*그램 14|14ZD?9[05]U/i, out: '2026-02', won: null, ram: 16, fixed: true, gpu: 1, kg: 1.12, src: 'https://www.lge.co.kr/product/notebook/14z90u-gs5hk' },
  { id: 'gram-pro-2026', name: 'LG 그램 프로 AI 16 (2026)', m: /그램 프로 AI 2026|그램 Pro AI 16|Gram Pro AI|16ZD?9[05]U/i, out: '2026-01', won: 364, ram: null, gpu: 1, kg: 1.2, src: 'https://www.ddaily.co.kr/page/view/2026021915282166185' },
  { id: 'x1-carbon-14', name: '씽크패드 X1 카본 Gen 14', m: /X1 Carbon Gen 14/i, out: '2026-03', won: null, ram: null, fixed: true, gpu: 1, kg: 1.0, src: 'https://www.notebookcheck.net/Now-available-to-order-in-many-countries-Panther-Lake-powered-Lenovo-ThinkPad-X1-Carbon-Gen-14-releases.1245998.0.html' },
  { id: 'loq-15ahp11', name: '레노버 LOQ 15AHP11', m: /LOQ 15AHP11/i, out: '2026', won: null, ram: null, gpu: 4, kg: 2.1, src: P + 'LOQ/LOQ_15AHP11/LOQ_15AHP11_Spec.pdf', tip: 'RTX 5050, 5060, 5070 모델이 있어. 메모리는 32GB까지 바꿔 끼울 수 있어.' },
  { id: 'loq-15irx10', name: '레노버 LOQ 15IRX10', m: /LOQ 15IRX10/i, out: '2025', won: null, ram: null, gpu: 4, kg: 2.4, next: 'loq-15ahp11', src: P + 'LOQ/LOQ_15IRX10/LOQ_15IRX10_Spec.PDF', tip: '한 세대 전이지만 그래픽은 똑같이 RTX 50 시리즈야. 싸면 살 만해.' },
  // 아래는 이름만으로 몇 년식인지 알 수 없는 제품군. line은 세대를 가르는 방법.
  { id: 'loq-15', name: '레노버 LOQ 15', m: /^(Lenovo|레노버) LOQ (15( 라인)?|시리즈)$|^LOQ$/i, line: '모델명 끝을 봐. AHP11은 2026년형, IRX10은 2025년형이고 둘 다 RTX 50 시리즈야.', out: null, won: null, ram: null, gpu: 3, gpuMax: 5, kg: 2.4, src: P + 'LOQ/LOQ_15AHP11/LOQ_15AHP11_Spec.pdf' },
  { id: 'victus-15', name: 'HP 빅터스 15', m: /^HP Victus 15$|^HP 빅터스 시리즈$|^빅터스$/i, line: '2022년형은 RTX 3050 Ti, 2025년 리뷰 모델은 RTX 5050이야. 그래픽 이름을 꼭 확인해.', out: null, won: null, ram: null, gpu: 2, gpuMax: 4, kg: 2.4, src: 'https://www.hp.com/kr-ko/gaming-pc/laptops.html' },
  { id: 'omen-16', name: 'HP 오멘 16', m: /^HP 오멘 (16|시리즈)$|^HP OMEN$/i, line: '2026년형은 이름이 하이퍼엑스 오멘 16으로 바뀌었어. 그냥 오멘 16이면 2025년형이나 그 전이야.', out: null, won: null, ram: null, gpu: 4, kg: 2.4, src: 'https://www.notebookcheck.net/The-best-budget-gamer-HP-Omen-16-laptop-review.1135455.0.html' },
  { id: 'slim3', name: '레노버 아이디어패드 슬림3', m: /아이디어패드 슬림 ?3( 15)?$|^Slim 3$/i, line: '모델명 끝 숫자가 세대야. 15ARP10처럼 10으로 끝나면 2025년에 나온 세대야.', out: null, won: null, ram: 8, gpu: 0, kg: 1.6, src: P + 'IdeaPad/IdeaPad_Slim_3_15ARP10/IdeaPad_Slim_3_15ARP10_Spec.html', tip: '15ARP10은 메모리 슬롯이 하나 있어서 24GB까지 늘릴 수 있어.' },
  { id: 'gram', name: 'LG 그램', m: /^LG ?(전자 )?그램( ?1[4-7])?( 올데이)?$|^그램1\d$/i, line: '모델명 끝 글자를 봐. 14Z90U처럼 U로 끝나면 2026년형, T면 2025년형이야.', out: null, won: null, ram: null, gpu: 1, kg: 1.12, src: 'https://www.lge.co.kr/product/notebook/14z90u-gs5hk' },
  { id: 'x1-carbon', name: '씽크패드 X1 카본', m: /^Lenovo ThinkPad X1 Carbon$|씽크패드 X1 카본$/i, line: '이름 뒤의 Gen 숫자가 세대야. 2026년형은 Gen 14야.', out: null, won: null, ram: null, fixed: true, gpu: 1, kg: 1.1, src: 'https://www.notebookcheck.net/Now-available-to-order-in-many-countries-Panther-Lake-powered-Lenovo-ThinkPad-X1-Carbon-Gen-14-releases.1245998.0.html' },
  // 미니 PC와 일체형
  { id: 'mac-mini-m6', form: 'mini', name: '맥미니 M6', m: /(맥 ?미니|mac mini).*M6/i, out: '2026-09', won: 150, ram: 16, fixed: true, gpu: 1, mac: true, src: 'https://byline.network/2026/08/mac-mini-2/' },
  { id: 'mac-mini-m4', form: 'mini', name: '맥미니 M4', m: /^(Apple |애플 )?(맥 ?미니|mac mini) \(?M4\)?$/i, out: '2024-11', won: null, ram: 16, fixed: true, gpu: 1, mac: true, next: 'mac-mini-m6', src: 'https://www.apple.com/newsroom/2024/10/apples-all-new-mac-mini-is-more-mighty-more-mini-and-built-for-apple-intelligence/' },
  { id: 'beelink-eq14', form: 'mini', name: '비링크 EQ14', m: /Beelink EQ14/i, out: '2025-01', won: null, ram: 16, gpu: 0, weak: true, src: 'https://www.notebookcheck.net/Beelink-EQ14-mini-PC-review-Ready-to-go-HTPC-for-under-200.939127.0.html', tip: 'CPU가 N150이야. 문서랑 영상 보는 용도로만 사.' },
  { id: 'beelink-ser8', form: 'mini', name: '비링크 SER8', m: /Beelink SER8/i, out: null, line: 'CPU가 8745HS인 모델도 있고 8845HS인 모델도 있어. 글에 적힌 CPU를 확인해.', won: null, ram: null, gpu: 1, src: 'https://www.bee-link.com/products/beelink-ser8-8745hs' },
  { id: 'imac-m6', form: 'aio', name: '아이맥 M6', m: /(아이맥|iMac).*M6/i, out: '2026-11', won: 249, ram: null, fixed: true, gpu: 1, mac: true, src: 'https://braindetox.kr/posts/apple_m6_imac_macbook_pro_2026.html' },
  { id: 'imac-m4', form: 'aio', name: '아이맥 M4', m: /(아이맥|iMac).*M4/i, out: '2024-11', won: null, ram: 16, fixed: true, gpu: 1, mac: true, next: 'imac-m6', src: 'https://www.apple.com/kr/newsroom/2024/10/apple-introduces-new-imac-supercharged-by-m4-and-apple-intelligence' },
  { id: 'lg-27v70t', form: 'aio', name: 'LG 일체형 27V70T', m: /27V70T/i, out: '2025-01', won: null, ram: 8, gpu: 0, src: 'https://www.lge.co.kr/all-in-one-pc-and-desktop/27v70t-gr50k', tip: 'GR50K 모델은 메모리 슬롯이 있어서 늘릴 수 있어.' },
  { id: 'samsung-aio-pro', form: 'aio', name: '삼성 올인원 프로 DM970AGA', m: /DM970AGA/i, out: '2024', won: null, ram: null, gpu: 1, src: 'https://www.compuzone.co.kr/product/product_detail.htm?ProductNo=1253932', tip: '코어 울트라 1세대가 들어가. 뒤에 붙은 글자마다 메모리가 달라.' },
];
export const byId = Object.fromEntries(CATALOG.map((c) => [c.id, c]));
export const find = (name) => CATALOG.find((c) => c.m.test(name) && !(c.not && c.not.test(name)));
// 노트북 제품이 아닌 이름
export const NOT_LAPTOP = /^(Xcode|WSL2?|애플스토어|Quick Share|LG전자 아카데미|삼성 갤럭시 캠퍼스.*|애플 교육 할인 스토어|Linux|윈도우|NVIDIA RTX|Lenovo|Framework|레노버)$/i;
// 이름 하나로 세대나 연식을 가릴 수 있는가
export const hasYear = (n) => !/M\d.*(\/|또는|,).*M?\d.*(모델|\))/.test(n)
  && /20(2\d)|\bM[1-9]\b|Gen ?\d|북 ?[3-6](?!\d)|Book ?[3-6]|네오|\b(V15|E1\d) G\d|\d{2}[A-Z]{1,4}\d{1,3}|A\d{3}-\d{2}|[A-Z]{1,2}\d{3,4}[A-Z]|\d{2}-[a-z]{2}\d{4}|N95|RTX ?\d{4}|GEN 2/.test(n);

// 조립 PC 부품. tier는 GPU 등급(catalog의 gpu와 같은 눈금에서 6, 7을 더 쓴다). psu는 MSI와 Corsair 안내를 본 값.
export const PARTS = [
  { id: 'rtx5050', kind: 'gpu', name: 'RTX 5050', m: /RTX ?5050/i, tier: 4 },
  { id: 'rtx5060', kind: 'gpu', name: 'RTX 5060', m: /RTX ?5060(?! ?Ti)/i, tier: 5 },
  { id: 'rx9060xt-16', kind: 'gpu', name: 'RX 9060 XT 16GB', m: /9060 ?XT.*(?<!\/ )16 ?G/i, not: /8GB/, tier: 5 },
  { id: 'rx9060xt-8', kind: 'gpu', name: 'RX 9060 XT 8GB', m: /9060 ?XT.*8GB/i, not: /16GB/, tier: 5 },
  { id: 'rtx5060ti-16', kind: 'gpu', name: 'RTX 5060 Ti 16GB', m: /5060 ?Ti.*16GB/i, not: /8GB/, tier: 5 },
  { id: 'rtx5070', kind: 'gpu', name: 'RTX 5070', m: /RTX ?5070(?! ?Ti)/i, tier: 6 },
  { id: 'rx9070', kind: 'gpu', name: 'RX 9070', m: /RX ?9070(?! ?(XT|GRE))/i, tier: 6 },
  { id: 'rx9070xt', kind: 'gpu', name: 'RX 9070 XT', m: /9070 ?XT/i, tier: 7 },
  { id: 'rtx5070ti', kind: 'gpu', name: 'RTX 5070 Ti', m: /5070 ?Ti/i, tier: 7 },
  { id: 'r5-7500f', kind: 'cpu', name: '라이젠 5 7500F', m: /7500F/i },
  { id: 'r5-9600x', kind: 'cpu', name: '라이젠 5 9600X', m: /9600X(?! 5060)/i },
  { id: 'r7-7800x3d', kind: 'cpu', name: '라이젠 7 7800X3D', m: /7800X3D/i },
  { id: 'r7-9800x3d', kind: 'cpu', name: '라이젠 7 9800X3D', m: /9800X3D/i },
  { id: 'r7-9850x3d', kind: 'cpu', name: '라이젠 7 9850X3D', m: /9850X3D/i },
  { id: 'u5-250k', kind: 'cpu', name: '코어 울트라 5 250K Plus', m: /250K/i },
  { id: 'u7-270k', kind: 'cpu', name: '코어 울트라 7 270K Plus', m: /270K/i },
];
export const partById = Object.fromEntries(PARTS.map((p) => [p.id, p]));
export const findPart = (n) => (/컴퓨터|조립PC|본체/.test(n) ? undefined : PARTS.find((p) => p.m.test(n) && !(p.not && p.not.test(n))));
// 다나와 조립PC 목록에 있던 구성과 최저가(2026년 10월 5일 확인, 모두 윈도우 미포함). find는 다나와에서 찾을 이름. 싼 순서로 적는다.
export const BUILDS = [
  { id: 'web', name: '제일 싼 문서용', find: '다나와표준PC 260201', cpu: '라이젠 5 5500GT', gpu: '내장 라데온', ram: 8, ssd: '512GB', won: 65, tier: 1, psu: '500W', say: '메모리가 8GB야. 창을 많이 띄우면 16GB로 늘려.' },
  { id: 'office', name: '넉넉한 문서·코딩용', find: '다나와표준PC 260404', cpu: '코어 i3-14100', gpu: '내장 UHD 730', ram: 16, ssd: '512GB', won: 92, tier: 0, psu: '600W', say: '그래픽카드를 빼서 싸. 나중에 꽂을 수도 있어.' },
  { id: 'entry', name: '가벼운 게임·설계용', find: '다나와표준PC 230214', cpu: '라이젠 5 5600X', gpu: 'RTX 3060', ram: 16, ssd: '500GB', won: 103, tier: 3, psu: '600W', say: '2023년에 올라온 구성이라 부품이 구형이야. 대신 싸. 재고부터 물어봐.' },
  { id: 'value', name: '가성비 게임용', find: '영웅 875 게이밍울트라560X', cpu: '라이젠 5 5600', gpuId: 'rtx5060', swap: ['rx9060xt-16'], ram: 32, ssd: '1TB', won: 154, tier: 5, psu: '600W', say: 'CPU를 구형으로 낮춰서 그래픽이랑 메모리에 돈을 쓴 구성이야.' },
  { id: 'fhd', name: '나중에 업그레이드할 게임용', find: '다나와표준PC 250810', cpuId: 'r5-7500f', gpuId: 'rtx5060', swap: ['rx9060xt-16'], ram: 16, ssd: '512GB', won: 179, tier: 5, psu: '750W', say: 'CPU 자리가 AM5라 나중에 더 좋은 CPU로 바꾸기 쉬워.' },
  { id: 'work', name: '게임·영상 편집 겸용', find: '영웅 게이밍울트라 7546GT', cpuId: 'r5-7500f', gpu: 'RTX 5060 Ti', ram: 32, ssd: '1TB', won: 193, tier: 5, psu: '700W', say: '메모리 32GB라 게임이랑 편집을 같이 할 때 좋아.' },
  { id: 'qhd', name: '고사양 게임용', find: '영웅 게이밍울트라 7857', cpuId: 'r7-7800x3d', gpuId: 'rtx5070', swap: ['rx9070'], ram: 32, ssd: '1TB', won: 281, tier: 6, psu: '800W', say: 'QHD 화면으로 최신 게임을 할 때 봐.' },
  { id: 'top', name: '4K 게임용', find: '다나와표준PC 250818', cpuId: 'r7-7800x3d', gpuId: 'rx9070xt', swap: ['r7-9800x3d', 'rtx5070ti'], ram: 16, ssd: '1TB', won: 314, tier: 7, psu: '850W', say: '4K나 높은 프레임을 노릴 때만 봐.' },
];
