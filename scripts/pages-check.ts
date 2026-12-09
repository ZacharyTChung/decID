/**
 * npx tsx scripts/pages-check.ts [base URL]: checks every published URL at desktop (1440) and phone (390) widths.
 *
 * Default base: a local server for site/pages/dist mounted at /decID/ (run `npm run site:pages` first).
 * Live: npx tsx scripts/pages-check.ts https://zacharytchung.github.io/decID/
 *
 * For each page: HTTP 200, no console errors, no horizontal scrolling at phone width. The videos must
 * load with an audio track and play sound (decoded audio bytes > 0). The submission page must be noindex
 * and link the Trello board. Every file in /files/ must download with HTTP 200. Screenshots: .pages-check/.
 */
import { createServer } from "node:http";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = process.cwd();
const SHOTS = path.join(ROOT, ".pages-check");
mkdirSync(SHOTS, { recursive: true });
let base = process.argv[2];
let server: ReturnType<typeof createServer> | undefined;
if (!base) {
  const DIST = path.join(ROOT, "site", "pages", "dist");
  const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".woff2": "font/woff2", ".mp4": "video/mp4", ".pdf": "application/pdf", ".svg": "image/svg+xml", ".json": "application/json", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation" };
  server = createServer((req, res) => {
    const u = decodeURIComponent(new URL(req.url!, "http://x").pathname);
    if (u === "/decID") { res.writeHead(301, { location: "/decID/" }); return res.end(); }
    if (!u.startsWith("/decID/")) { res.writeHead(404); return res.end("not found"); } // like github.io: nothing else on the domain
    let f = path.join(DIST, u.slice("/decID/".length));
    if (existsSync(f) && statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!existsSync(f)) { res.writeHead(404); return res.end("not found"); }
    const size = statSync(f).size;
    const range = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
    const type = types[path.extname(f)] ?? "application/octet-stream";
    if (range) {
      const start = Number(range[1] || 0), end = range[2] ? Number(range[2]) : size - 1;
      res.writeHead(206, { "content-type": type, "content-range": `bytes ${start}-${end}/${size}`, "accept-ranges": "bytes", "content-length": end - start + 1 });
      return createReadStream(f, { start, end }).pipe(res);
    }
    res.writeHead(200, { "content-type": type, "content-length": size, "accept-ranges": "bytes" });
    createReadStream(f).pipe(res);
  });
  await new Promise<void>((r) => server!.listen(0, r));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}/decID/`;
}
if (!base.endsWith("/")) base += "/";

let failed = 0;
const check = (ok: boolean, msg: string) => { console.log(`${ok ? "✔" : "✘"} ${msg}`); if (!ok) failed++; };
// Google Chrome, not the bundled Chromium: Chromium has no H.264 decoder, so it can't play the MP4s visitors will.
const browser = await chromium.launch({ channel: process.env.PAGES_CHECK_CHANNEL ?? "chrome", args: ["--autoplay-policy=no-user-gesture-required"] });

const PAGES = ["", "deck/", "media/", "files/", "submission/", "script/"];
for (const [label, viewport] of [["desktop", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]] as const) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: label === "phone" ? 2 : 1 });
  for (const p of PAGES) {
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    const res = await page.goto(base + p, { waitUntil: "load", timeout: 60000 });
    await page.waitForTimeout(p === "" ? 2500 : 800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(res?.status() === 200, `${label} /${p}: HTTP ${res?.status()}`);
    check(errors.length === 0, `${label} /${p}: no console errors${errors.length ? ` (${errors[0]!.slice(0, 120)})` : ""}`);
    if (label === "phone") check(overflow <= 0, `${label} /${p}: no horizontal scrolling (${overflow}px)`);
    if (p === "") check(await page.getByTestId("start-demo").isVisible(), `${label} /: prototype landing loads (Start the demo)`);
    if (p === "script/") check((await page.locator('meta[name="robots"][content*="noindex"]').count()) === 1 && /NEXT SLIDE/.test(await page.locator("body").innerText()), `${label} /script/: noindex, with the script`);
    if (p === "deck/") check((await page.locator(".slide").count()) === 14, `${label} /deck/: 14 slides`);
    if (p === "submission/") {
      check((await page.locator('meta[name="robots"][content*="noindex"]').count()) === 1, `${label} /submission/: noindex`);
      check((await page.locator('a[href="https://trello.com/b/YbFHJeTH/decid"]').count()) === 1, `${label} /submission/: links the Trello board`);
      check(/Pitch video/.test(await page.locator("body").innerText()), `${label} /submission/: has the pitch video slot`);
      check((await page.locator('a[href*="script"]').count()) === 0, `${label} /submission/: does not link the private /script/ page`);
      const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => (a as HTMLAnchorElement).href));
      for (const h of hrefs.filter((h) => h.startsWith(base!))) {
        const r = await ctx.request.get(h, { maxRedirects: 3 });
        check(r.status() === 200, `${label} /submission/ link ${h.replace(base!, "/")}: HTTP ${r.status()}`);
      }
    }
    if (p === "media/" && label === "desktop") {
      const vids = await page.$$eval("video", (vs) => vs.map((v) => (v as HTMLVideoElement).currentSrc || (v as HTMLVideoElement).src));
      check(vids.length === 3, `/media/: 3 videos (${vids.length})`);
      for (const [i, src] of vids.entries()) {
        const r = await page.evaluate(async (k) => {
          const v = document.querySelectorAll("video")[k] as HTMLVideoElement & { webkitAudioDecodedByteCount?: number };
          v.muted = false;
          v.currentTime = 5;
          await v.play();
          await new Promise((res) => setTimeout(res, 4000));
          v.pause();
          return { t: v.currentTime, dur: v.duration, audio: v.webkitAudioDecodedByteCount ?? -1, w: v.videoWidth, h: v.videoHeight };
        }, i);
        check(r.t > 5.5 && r.audio > 0, `/media/ ${src.split("/").pop()}: plays (${r.dur.toFixed(1)} s, ${r.w}x${r.h}, reached ${r.t.toFixed(1)} s) with audio (${r.audio} bytes decoded)`);
      }
    }
    await page.screenshot({ path: path.join(SHOTS, `${label}-${p.replace(/\//g, "") || "root"}.png`), fullPage: p !== "" });
    await page.close();
  }
  if (label === "desktop") {
    for (const f of ["decID-Playbook.docx", "decID-Playbook.pdf", "decID-PnL.xlsx", "decID-Deck.pdf", "decID-Deck.pptx", "decID-Reflection.pdf", "decID-Reflection.docx"]) {
      const r = await ctx.request.get(`${base}files/${f}`);
      check(r.status() === 200 && (await r.body()).length > 1000, `/files/${f}: HTTP ${r.status()}, ${((await r.body()).length / 1e6).toFixed(1)} MB`);
    }
  }
  await ctx.close();
}
await browser.close();
server?.close();
console.log(failed ? `\n✘ ${failed} check(s) failed` : `\n✔ every page checked at ${base}`);
process.exit(failed ? 1 : 0);
