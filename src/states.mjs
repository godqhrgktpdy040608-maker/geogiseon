// 자료가 늦거나, 실패하거나, 비었을 때 방문자가 보는 화면. 정상일 때는 자료의 날짜를 보여 준다.
const G = 'https://www.genrank.com/ko-kr/';
export const STATES = {
  ok: (data, src) => `AI ${data.ais}곳의 추천은 ${src} 자료야. 월요일마다 새로 받아.`,
  slow: (data, src) => `AI 추천 자료가 늦게 오고 있어. 그동안 저장해 둔 ${src} 자료로 보여 줄게.`,
  fail: (data, src) =>
    `새 자료를 못 받았어. 인터넷 연결을 봐 줘. 지금은 저장해 둔 ${src} 자료야. <button type="button" class="plain" id="again">다시 받기</button>`,
  stale: (data, src) => `${data.failed}에 GenRank에서 새 자료를 못 받았어. 그래서 마지막으로 받은 ${src} 자료로 보여 주고 있어.`,
};
export const fresh = (data, state = 'ok') =>
  STATES[state === 'ok' && data.failed ? 'stale' : state](
    data,
    `<a href="${G}">GenRank.com</a> <span class="nb">${data.week}</span> 주`,
  );
export const EMPTY = {
  need: '<div class="empty"><h2>뭐 할 건지부터 알려 줘</h2><p>위에서 용도를 고르거나 “과제랑 롤, 100만 원”처럼 적으면 돼.</p></div>',
  use: '뭐 할 건지 못 알아들었어. 아래에서 골라 줘.',
  ad: '<p class="err">판매 글을 먼저 붙여 넣어 줘.</p>',
  ai: 'AI가 해 준 답을 먼저 붙여 넣어 줘.',
  names: '아는 제품 이름이 하나도 없어. 갤럭시북4, 맥북 에어 M4처럼 제품 이름이 들어간 답을 통째로 붙여 넣어 줘.',
};
// 새 자료 받기: 1.5초가 넘으면 늦다고, 10초가 넘거나 오류거나 비었으면 실패라고 알린다. 실패해도 이미 있는 자료로 계속 쓴다.
export async function load(url, show) {
  const slow = setTimeout(() => show('slow'), 1500);
  try {
    const res = await fetch(url, { cache: 'no-cache', signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(res.status);
    const next = await res.json();
    if (!next.week || !next.questions?.length) throw new Error('empty');
    clearTimeout(slow);
    return next;
  } catch {
    clearTimeout(slow);
    show('fail');
    return null;
  }
}
