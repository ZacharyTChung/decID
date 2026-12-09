/**
 * npx tsx scripts/deck-layout-check.ts [deck URL]: checks that every slide of the deck fits the screen.
 *
 * At 1280x720, 1366x768, 1440x900, 1512x982, 1536x864, 1728x1117, 1920x1080, 2560x1440 and 1000x800,
 * in a normal window and in fullscreen (F), for each of the 14 slides: the slide is fully inside the
 * viewport, its centre is within 2 px of the viewport centre, it is letterboxed (fills the width or the
 * height), and the page has no scrollbars. Default URL: the local build in site/deck/dist (npm run deck).
 */
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const url = process.argv[2] ?? pathToFileURL(path.join(process.cwd(), "site", "deck", "dist", "index.html")).href;
const SIZES: [number, number][] = [[1280, 720], [1366, 768], [1440, 900], [1512, 982], [1536, 864], [1728, 1117], [1920, 1080], [2560, 1440], [1000, 800]];
const browser = await chromium.launch();
let failures = 0;
let checked = 0;
for (const [w, h] of SIZES) {
  for (const mode of ["window", "fullscreen"] as const) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(`${url}#1`);
    await page.evaluate(() => document.fonts.ready);
    if (mode === "fullscreen") {
      await page.keyboard.press("f");
      await page.waitForTimeout(400);
      if (!(await page.evaluate(() => !!document.fullscreenElement))) { console.log(`✘ ${w}x${h} fullscreen: could not enter fullscreen`); failures++; }
    }
    const n: number = await page.evaluate(() => (window as any).decidDeck.count);
    const bad: string[] = [];
    for (let i = 0; i < n; i++) {
      await page.evaluate((k) => (window as any).decidDeck.go(k, true), i);
      await page.waitForTimeout(420); // the slide transition is 0.35 s
      const r = await page.evaluate((k) => {
        const s = document.querySelectorAll<HTMLElement>(".slide")[k]!.getBoundingClientRect();
        const de = document.documentElement;
        return { l: s.left, t: s.top, r: s.right, b: s.bottom, cw: s.width, ch: s.height, vw: window.innerWidth, vh: window.innerHeight, sw: de.scrollWidth, sh: de.scrollHeight, bw: document.body.scrollWidth, bh: document.body.scrollHeight };
      }, i);
      const dx = Math.abs((r.l + r.r) / 2 - r.vw / 2), dy = Math.abs((r.t + r.b) / 2 - r.vh / 2);
      const inside = r.l >= -0.5 && r.t >= -0.5 && r.r <= r.vw + 0.5 && r.b <= r.vh + 0.5;
      const letterboxed = Math.abs(r.cw - r.vw) < 1.5 || Math.abs(r.ch - r.vh) < 1.5;
      const noScroll = r.sw <= r.vw && r.sh <= r.vh && r.bw <= r.vw && r.bh <= r.vh;
      checked++;
      if (!inside || dx > 2 || dy > 2 || !letterboxed || !noScroll) bad.push(`slide ${i + 1}: box ${r.l.toFixed(1)},${r.t.toFixed(1)}–${r.r.toFixed(1)},${r.b.toFixed(1)} off-centre ${dx.toFixed(1)},${dy.toFixed(1)} px${noScroll ? "" : " scrollbars"}`);
    }
    if (errors.length) bad.push(`page errors: ${errors.join("; ")}`);
    console.log(`${bad.length ? "✘" : "✔"} ${w}x${h} ${mode}: ${n} slides ${bad.length ? bad.join(" | ") : "inside, centred within 2 px, no scrollbars"}`);
    failures += bad.length;
    await page.close();
  }
}
await browser.close();
console.log(failures ? `\n✘ ${failures} problem(s)` : `\n✔ ${checked} slide placements checked, all fully visible and centred`);
process.exit(failures ? 1 : 0);
