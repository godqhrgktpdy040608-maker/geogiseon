// GenRank.com 읽기 API v2 클라이언트. 키는 환경변수로만 받는다.
const BASE = 'https://www.genrank.com/api/v2';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function client({ key = process.env.GENRANK_API_KEY, fetchFn = fetch, wait = sleep } = {}) {
  if (!key) throw new Error('GENRANK_API_KEY가 없습니다. 저장소 Settings > Secrets에 넣어 주세요.');
  return async function get(path, params = {}) {
    const url = new URL(BASE + path);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    for (let n = 1; ; n++) {
      let res;
      try {
        res = await fetchFn(url, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(30000) });
      } catch (e) {
        if (n >= 4) throw new Error(`${path}: 연결 실패 (${e.name})`);
        await wait(2000 * n);
        continue;
      }
      if (res.ok) return res.json();
      const body = await res.json().catch(() => ({}));
      const retry = (res.status === 429 && body.code === 'RATE_LIMITED') || res.status >= 500;
      if (!retry || n >= 4) throw new Error(`${path}: ${res.status} ${body.code ?? ''}`);
      await wait(Math.min(Number(res.headers.get('retry-after')) || 2 * n, 60) * 1000);
    }
  };
}
