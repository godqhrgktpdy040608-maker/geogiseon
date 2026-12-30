// 공유 이미지를 다시 만든다. Playwright가 있어야 한다: node scripts/og.mjs
import { createRequire } from 'node:module';
import { spec } from '../src/brain.mjs';
import { NAME } from '../src/name.mjs';
import { rig } from '../src/rig.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const css = process.env.FONT_CSS || 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
if (css.startsWith('file:')) await p.goto(css);
await p.setContent(`<meta charset="utf-8"><link rel="stylesheet" href="${css}"><style>body{margin:0;width:1200px;height:630px;background:#26282c;color:#f5f5f7;font:500 31px/1.5 "Pretendard Variable";position:relative;word-break:keep-all}h1{font-size:124px;font-weight:700;line-height:1.12;letter-spacing:-.045em;position:absolute;left:70px;top:190px;margin:0}p{position:absolute;left:76px;top:365px;margin:0;color:#c9ccd2}svg{position:absolute;right:20px;top:20px;height:590px}.rig text{fill:#f2f2f4;font-family:inherit}.k{font-size:15px}.v{font-size:18px;font-weight:600}.rig .hot{fill:#ff9a6e}.d{fill:#d3c8ae}</style><h1>${NAME}</h1><p>뭐 할 건지 말하면<br>맞는 컴퓨터를 찾아 줄게</p>${rig(spec({ uses: ['aaa'] }))}`, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
await p.screenshot({ path: 'public/og.png' }); await b.close();
