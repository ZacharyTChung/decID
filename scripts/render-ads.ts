/**
 * npm run ads: builds the A/B test ads as HTML (docs/final/ads/html/) from one template per pair,
 * then renders them to PNG with Playwright (docs/final/ads/). Within a pair only the hook (headline
 * and its supporting line) changes; layout, visual, body and call to action are identical.
 * Visuals are real screenshots of the prototype (docs/deck-images/, made by `npm run deck-shots`).
 * No testimonials, ratings or user counts. Test plan: docs/final/ads/AB-TEST-PLAN.md.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "docs", "final", "ads");
const HTML = path.join(OUT, "html");
mkdirSync(HTML, { recursive: true });

// decID design tokens (src/styles/product-theme.css)
const T = { ink12: "#1d1d1f", ink11: "#424245", ink10: "#636366", ink4: "#e8e8ed", ink2: "#f5f5f7", ink1: "#fbfbfd", accent: "#0066cc", ok: "#1e7a3c" };
const mark = (size: number, color = T.ink12) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.25" fill="none" stroke="${color}" stroke-width="1.75"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="${color}"/></svg>`;
const img = (name: string) => `../../../deck-images/${name}`;
const page = (title: string, w: number, h: number, body: string, css: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden}
body{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter",system-ui,sans-serif;color:${T.ink12};background:${T.ink2};-webkit-font-smoothing:antialiased}
.word{display:inline-flex;align-items:center;gap:14px;font-weight:600;letter-spacing:-0.01em}
${css}
</style></head><body>${body}</body></html>`;

// ------------------------------------------------------------------ consumer pair (Instagram)
const CONSUMER = {
  A: { id: "consumer-A-privacy", headline: "Prove you’re 21.<br>Nothing else.", support: "Your ID shouldn’t end up in someone’s data breach." },
  B: { id: "consumer-B-convenience", headline: "Skip the<br>ID line.", support: "Tap your phone at the door. Walk in." },
};
const consumerBody = "decID Pass shares one yes or no. Never your name, birth date, address or photo.";
const consumerCta = "Get decID Pass. It’s free.";

function consumer(v: (typeof CONSUMER)["A"], format: "feed" | "story") {
  const story = format === "story";
  const [w, h] = story ? [1080, 1920] : [1080, 1350];
  const css = `
  .wrap{position:absolute;inset:0;display:flex;flex-direction:column;padding:${story ? "250px 84px 330px" : "76px 84px 72px"}}
  .word{font-size:40px}
  h1{margin-top:${story ? 56 : 44}px;font-size:${story ? 112 : 96}px;line-height:1.0;font-weight:800;letter-spacing:-0.035em}
  .support{margin-top:22px;font-size:${story ? 40 : 36}px;line-height:1.25;color:${T.ink11};max-width:880px}
  .stage{position:relative;flex:1;margin-top:${story ? 56 : 40}px;display:flex;justify-content:center;align-items:flex-start;min-height:0}
  .phone{height:100%;max-height:${story ? 820 : 640}px;aspect-ratio:744/1560;border-radius:54px;border:10px solid ${T.ink12};overflow:hidden;background:#fff;box-shadow:0 30px 60px -24px rgba(0,0,0,.35)}
  .phone img{width:100%;height:100%;object-fit:contain;display:block}
  .foot{margin-top:${story ? 52 : 36}px;display:flex;align-items:center;justify-content:space-between;gap:32px}
  .body{font-size:${story ? 32 : 28}px;line-height:1.3;color:${T.ink11};max-width:560px}
  .cta{flex-shrink:0;background:${T.ink12};color:#fff;font-size:${story ? 34 : 30}px;font-weight:700;padding:${story ? "30px 40px" : "26px 34px"};border-radius:999px;letter-spacing:-0.01em}
  .note{position:absolute;left:84px;right:84px;bottom:${story ? 280 : 28}px;font-size:20px;color:${T.ink10}}`;
  const body = `<div class="wrap">
  <span class="word">${mark(44)}decID</span>
  <h1>${v.headline}</h1>
  <p class="support">${v.support}</p>
  <div class="stage"><div class="phone"><img src="${img("04-phone-consent-sheet.png")}" alt="decID Pass consent screen"></div></div>
  <div class="foot"><p class="body">${consumerBody}</p><span class="cta">${consumerCta}</span></div>
</div>
<p class="note">Screen from the working decID prototype, with a made-up person. 21+ only.</p>`;
  return { name: `${v.id}-${format === "feed" ? "feed-1080x1350" : "story-1080x1920"}`, w, h, html: page(`decID ad ${v.id} ${format}`, w, h, body, css) };
}

// ------------------------------------------------------------------ business pair (LinkedIn)
const BUSINESS = {
  A: { id: "business-A-compliance", headline: "A signed receipt for every age check.", support: "Show a regulator proof of every check, without storing a single ID." },
  B: { id: "business-B-conversion", headline: "No ID uploads. No lost customers.", support: "Fewer than 3 in 10 people finish an ID upload. decID asks one question instead." },
};
const businessBody = "decID Verify: age checks for online alcohol sellers and venues. Pay as you go from $0.15 a check.";
const businessCta = "Start free in the sandbox";

function business(v: (typeof BUSINESS)["A"]) {
  const [w, h] = [1200, 627];
  const css = `
  body{background:${T.ink1}}
  .wrap{position:absolute;inset:0;display:grid;grid-template-columns:560px 1fr;gap:28px;padding:48px 0 40px 56px}
  .word{font-size:24px}
  .word span{font-weight:400;color:${T.ink10}}
  h1{margin-top:26px;font-size:50px;line-height:1.05;font-weight:800;letter-spacing:-0.03em}
  .support{margin-top:16px;font-size:22px;line-height:1.35;color:${T.ink11}}
  .body{margin-top:18px;font-size:17px;line-height:1.4;color:${T.ink10}}
  .cta{display:inline-block;margin-top:24px;background:${T.ink12};color:#fff;font-size:20px;font-weight:700;padding:16px 26px;border-radius:999px}
  .shot{position:relative;align-self:center;height:470px;border-radius:16px 0 0 16px;overflow:hidden;box-shadow:0 24px 50px -20px rgba(0,0,0,.3);border:1px solid ${T.ink4};border-right:0}
  .shot img{height:100%;display:block}
  .note{position:absolute;left:56px;bottom:16px;font-size:12px;color:${T.ink10}}`;
  const src = v.id.includes("conversion") ? "Fewer than 3 in 10: Carnegie Mellon CyLab field experiment, 1,635 people, USENIX Security 2026. " : "";
  const body = `<div class="wrap">
  <div>
    <span class="word">${mark(28)}decID <span>Verify</span></span>
    <h1>${v.headline}</h1>
    <p class="support">${v.support}</p>
    <p class="body">${businessBody}</p>
    <span class="cta">${businessCta}</span>
  </div>
  <div class="shot"><img src="${img("10-dashboard-overview.png")}" alt="decID business dashboard"></div>
</div>
<p class="note">${src}Dashboard from the working decID prototype, demo data.</p>`;
  return { name: `${v.id}-linkedin-1200x627`, w, h, html: page(`decID ad ${v.id}`, w, h, body, css) };
}

const ads = [consumer(CONSUMER.A, "feed"), consumer(CONSUMER.B, "feed"), consumer(CONSUMER.A, "story"), consumer(CONSUMER.B, "story"), business(BUSINESS.A), business(BUSINESS.B)];
const browser = await chromium.launch();
try {
  for (const ad of ads) {
    const file = path.join(HTML, `${ad.name}.html`);
    writeFileSync(file, ad.html);
    const p = await (await browser.newContext({ viewport: { width: ad.w, height: ad.h }, deviceScaleFactor: 1 })).newPage();
    await p.goto(pathToFileURL(file).href);
    await p.waitForLoadState("networkidle");
    await p.screenshot({ path: path.join(OUT, `${ad.name}.png`) });
    await p.close();
    console.log(`ads/${ad.name}.png`);
  }
} finally {
  await browser.close();
}
