// 할 일 고르기: 고른 일의 화면만 보여 준다. 주소의 #이 할 일을 정해서, 뒤로 가기와 링크가 그대로 된다.
export const JOBS = [
  { id: 'need', tab: '골라 줘', name: '새로 살 거야', say: '용도랑 예산에 맞게 골라 줄게' },
  { id: 'fit', tab: '끼워 보기', name: '그래픽카드가 들어갈까?', say: '사기 전에 폰으로 재고 끼워 봐' },
  { id: 'mine', tab: '갈아 쓰기', name: '지금 컴퓨터가 느려', say: '부품만 갈면 되는지 봐 줄게' },
  { id: 'pen', tab: '빨간펜', name: 'AI가 골라 줬어', say: '그 답을 빨간펜으로 고쳐 줄게' },
  { id: 'used', tab: '중고 확인', name: '중고 글을 찾았어', say: '사도 충분한지 봐 줄게' },
  { id: 'news', tab: '이번 주', name: '요즘 뭐가 바뀌었어?', say: 'AI 추천에서 달라진 것만' },
];
// 화면 안쪽 자리(#money 같은)로 들어와도 그 자리가 있는 할 일을 연다
const INSIDE = { room: 'fit', fix: 'mine', sheet: 'pen', fixed: 'pen', seen: 'used', tear: 'used', agree: 'news' };
export const jobOf = (hash) => {
  const h = hash.replace('#', '');
  return INSIDE[h] ?? (JOBS.some((j) => j.id === h) ? h : 'need');
};
export const jobNav = `<nav class="jobs" aria-label="할 일 고르기">${JOBS.map((j) => `<a href="#${j.id}"><b>${j.name}</b><span>${j.say}</span></a>`).join('')}</nav>`;
export const jobTabs = `<nav class="tabs" aria-label="할 일 바꾸기">${JOBS.map((j) => `<a href="#${j.id}">${j.tab}</a>`).join('')}</nav>`;
// 첫 그림이 그려지기 전에 정해 두면 화면이 번쩍이지 않는다. 스크립트가 꺼져 있으면 모두 보인다.
export const jobFirst = `<script>(()=>{const h=location.hash.slice(1),m=${JSON.stringify(INSIDE)};document.documentElement.dataset.job=m[h]??(${JSON.stringify(JOBS.map((j) => j.id))}.includes(h)?h:'need')})()</script>`;
