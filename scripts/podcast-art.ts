/**
 * npx tsx scripts/podcast-art.ts: renders the podcast thumbnail (1280x720) and title card
 * (1920x1080) to docs/final/podcast/, in decID's type and colours, with a real prototype screenshot.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const OUT = path.join(process.cwd(), "docs", "final", "podcast");
mkdirSync(OUT, { recursive: true });
const mark = (s: number) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.25" fill="none" stroke="#1d1d1f" stroke-width="1.75"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="#1d1d1f"/></svg>`;
const art = (w: number, h: number, k: number) => `<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:#f5f5f7;color:#1d1d1f;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.wrap{position:absolute;inset:0;display:grid;grid-template-columns:1fr ${Math.round(380 * k)}px;gap:${Math.round(40 * k)}px;align-items:center;padding:0 ${Math.round(70 * k)}px}
.tag{display:inline-flex;align-items:center;gap:${Math.round(10 * k)}px;background:#1d1d1f;color:#fff;border-radius:999px;padding:${Math.round(8 * k)}px ${Math.round(18 * k)}px;font-size:${Math.round(22 * k)}px;font-weight:700;letter-spacing:.02em}
.dot{width:${Math.round(10 * k)}px;height:${Math.round(10 * k)}px;border-radius:50%;background:#d70015}
h1{margin-top:${Math.round(22 * k)}px;font-size:${Math.round(84 * k)}px;line-height:1;font-weight:800;letter-spacing:-.035em}
p{margin-top:${Math.round(20 * k)}px;font-size:${Math.round(30 * k)}px;line-height:1.25;color:#424245;font-weight:500}
.word{margin-top:${Math.round(30 * k)}px;display:flex;align-items:center;gap:${Math.round(12 * k)}px;font-size:${Math.round(28 * k)}px;font-weight:600}
.phone{height:${Math.round(620 * k)}px;aspect-ratio:744/1560;border-radius:${Math.round(44 * k)}px;border:${Math.round(9 * k)}px solid #1d1d1f;overflow:hidden;background:#fff;box-shadow:0 30px 60px -24px rgba(0,0,0,.35);justify-self:center}
.phone img{width:100%;height:100%;object-fit:contain;display:block}
</style></head><body><div class="wrap"><div>
<span class="tag"><span class="dot"></span>PODCAST</span>
<h1>Prove you’re 21.<br>Nothing else.</h1>
<p>Building decID from a class comment,<br>with an AI coding partner</p>
<div class="word">${mark(Math.round(32 * k))}decID <span style="font-weight:400;color:#636366">· Zachary Chung · USC BUAD 301</span></div>
</div><div class="phone"><img src="${pathToFileURL(path.join(process.cwd(), "docs", "deck-images", "07-phone-match-code.png")).href}"></div></div></body></html>`;

const browser = await chromium.launch();
for (const [name, w, h, k] of [["podcast-thumbnail-1280x720", 1280, 720, 1], ["podcast-title-card-1920x1080", 1920, 1080, 1.5]] as const) {
  const file = path.join(OUT, `${name}.html`);
  writeFileSync(file, art(w, h, k));
  const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
  await p.goto(pathToFileURL(file).href);
  await p.waitForLoadState("networkidle");
  await p.screenshot({ path: path.join(OUT, `${name}.png`) });
  await p.close();
}
await browser.close();
console.log("podcast art written to docs/final/podcast/");
