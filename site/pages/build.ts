/**
 * npm run site:pages: assembles everything GitHub Pages serves into site/pages/dist/.
 *
 *   /             the prototype (site/product/dist; run `npm run site:product` first), unchanged
 *   /deck/        the pitch deck (site/deck/dist; run `npm run deck` first)
 *   /media/       both promo cuts, the video podcast, the A/B ad images and the podcast thumbnail
 *   /files/       playbook (.docx, .pdf), P&L (.xlsx), deck (.pdf, .pptx), reflection (.pdf)
 *   /submission/  one noindex page for Professor Borquez that links every deliverable
 *
 * Links that change by hand (the recorded pitch video) live in site/pages/links.json.
 * Every published file must be under 90 MB (GitHub's hard limit is 100 MB).
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { scriptPage } from "../script/render";

const ROOT = process.cwd();
const FINAL = path.join(ROOT, "docs", "final");
const DIST = path.join(ROOT, "site", "pages", "dist");
const MAX = 90e6;
const links = JSON.parse(readFileSync(path.join(ROOT, "site", "pages", "links.json"), "utf8")) as { pitchVideo: string; trello: string; repo: string };
const SITE = "https://zacharytchung.github.io/decID/";

for (const need of ["site/product/dist/local.html", "site/deck/dist/index.html"]) {
  if (!existsSync(path.join(ROOT, need))) throw new Error(`site:pages: ${need} is missing (run npm run site:product and npm run deck)`);
}
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

// Prototype at the root (index.html is the full document; the body-only Artifact page is not needed here).
cpSync(path.join(ROOT, "site", "product", "dist"), DIST, { recursive: true });
copyFileSync(path.join(DIST, "local.html"), path.join(DIST, "index.html"));
cpSync(path.join(ROOT, "site", "deck", "dist"), path.join(DIST, "deck"), { recursive: true });

const put = (from: string, toDir: string, as?: string) => {
  const src = path.join(ROOT, from);
  if (!existsSync(src)) throw new Error(`site:pages: missing ${from}`);
  const size = statSync(src).size;
  if (size > MAX) throw new Error(`site:pages: ${from} is ${(size / 1e6).toFixed(1)} MB (limit 90 MB)`);
  mkdirSync(path.join(DIST, toDir), { recursive: true });
  const name = as ?? path.basename(src);
  copyFileSync(src, path.join(DIST, toDir, name));
  return { name, mb: size / 1e6 };
};

const media = {
  promoH: put("docs/final/video/decID-promo-1920x1080.mp4", "media"),
  promoV: put("docs/final/video/decID-promo-1080x1920.mp4", "media"),
  podcast: put("docs/final/podcast/decID-podcast-1920x1080.mp4", "media"),
  thumb: put("docs/final/podcast/podcast-thumbnail-1280x720.png", "media"),
  ads: [
    "consumer-A-privacy-feed-1080x1350.png", "consumer-B-convenience-feed-1080x1350.png",
    "consumer-A-privacy-story-1080x1920.png", "consumer-B-convenience-story-1080x1920.png",
    "business-A-compliance-linkedin-1200x627.png", "business-B-conversion-linkedin-1200x627.png",
  ].map((f) => put(`docs/final/ads/${f}`, "media/ads")),
};
const files = [
  { ...put("docs/final/decID-Playbook.docx", "files"), label: "Technology Playbook", kind: "Word" },
  { ...put("docs/final/decID-Playbook.pdf", "files"), label: "Technology Playbook", kind: "PDF" },
  { ...put("docs/final/decID-PnL.xlsx", "files"), label: "P&L model (live formulas)", kind: "Excel" },
  { ...put("docs/final/decID-Deck.pdf", "files"), label: "Pitch deck", kind: "PDF" },
  { ...put("docs/final/decID-Deck.pptx", "files"), label: "Pitch deck, with speaker notes", kind: "PowerPoint" },
  { ...put("docs/final/decID-Reflection.pdf", "files"), label: "Individual reflection", kind: "PDF" },
  { ...put("docs/final/decID-Reflection.docx", "files"), label: "Individual reflection", kind: "Word" },
];

// ------------------------------------------------------------------ pages
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const mark = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" stroke-width="1.75"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="currentColor"/></svg>`;
const page = (title: string, body: string, opts: { noindex?: boolean; up?: string } = {}) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>${opts.noindex ? '\n<meta name="robots" content="noindex, nofollow" />' : ""}
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(mark.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/currentColor/g, "#0066cc"))}" />
<style>
@font-face{font-family:Inter;src:url("${opts.up ?? "../"}deck/fonts/inter.woff2") format("woff2");font-weight:100 900;font-display:swap}
:root{--bg:#fbfbfd;--card:#fff;--ink:#1d1d1f;--ink2:#6e6e73;--line:#e5e5ea;--accent:#0066cc}
@media (prefers-color-scheme:dark){:root{--bg:#111114;--card:#1c1c1f;--ink:#f5f5f7;--ink2:#a1a1a6;--line:#2c2c30;--accent:#4da3ff}}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--ink);font:16px/1.55 Inter,-apple-system,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
.wrap{max-width:1040px;margin:0 auto;padding:40px 16px 80px}
header{display:flex;align-items:center;gap:10px;font-weight:650;font-size:17px;margin-bottom:36px}
header a{color:var(--ink)}
h1{font-size:clamp(32px,5vw,48px);line-height:1.08;letter-spacing:-.03em;font-weight:750}
.lede{color:var(--ink2);font-size:18px;margin-top:12px;max-width:720px}
h2{font-size:22px;letter-spacing:-.015em;margin:44px 0 14px}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px}
.card b{display:block;font-size:16px}.card span{color:var(--ink2);font-size:14px}
.card.big{padding:22px 24px}.card.pending{border-style:dashed}
video{width:100%;border-radius:14px;background:#000;display:block}
.two{display:grid;gap:20px;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);align-items:start}
@media (max-width:760px){.two{grid-template-columns:1fr}}
.ads{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))}
.ads img{width:100%;border-radius:12px;border:1px solid var(--line);display:block}
.ads figcaption{font-size:13px;color:var(--ink2);margin-top:6px}
.row{display:flex;justify-content:space-between;gap:12px;align-items:baseline;flex-wrap:wrap}
.tag{font-size:12px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--ink2)}
footer{margin-top:56px;color:var(--ink2);font-size:14px}
</style></head><body><div class="wrap">
<header>${mark}<a href="${opts.up ?? "../"}">decID</a></header>
${body}
<footer>decID is a USC BUAD 301 project by Zachary Chung. The prototype uses made-up people and a simulated issuer.</footer>
</div></body></html>
`;

const mb = (x: { mb: number }) => `${x.mb.toFixed(1)} MB`;
const adCards = media.ads.map((a) => `<figure><a href="ads/${a.name}"><img src="ads/${a.name}" alt="A/B ad ${esc(a.name.replace(/\.png$/, ""))}" loading="lazy" /></a><figcaption>${esc(a.name.replace(/-/g, " ").replace(/\.png$/, ""))}</figcaption></figure>`).join("");
writeFileSync(path.join(DIST, "media", "index.html"), page("decID Media", `
<h1>Videos, podcast and ads</h1>
<p class="lede">The promo video is recorded from the working prototype with demo data. Voices in both videos are AI generated; the music is original.</p>
<h2 id="promo">Promo video, 1:10</h2>
<div class="two">
  <div><video controls preload="metadata" src="${media.promoH.name}"></video><p class="row" style="margin-top:8px"><span class="tag">16:9</span><a href="${media.promoH.name}" download>Download (${mb(media.promoH)})</a></p></div>
  <div><video controls preload="metadata" src="${media.promoV.name}" style="max-height:560px;width:auto;margin:0 auto"></video><p class="row" style="margin-top:8px"><span class="tag">9:16 for Reels and TikTok</span><a href="${media.promoV.name}" download>Download (${mb(media.promoV)})</a></p></div>
</div>
<h2 id="podcast">Video podcast, 11:09</h2>
<p class="lede" style="margin:0 0 14px">"Prove You're 21, Nothing Else." Two AI hosts tell the story of decID from Zach's notes and build history.</p>
<video controls preload="metadata" poster="${media.thumb.name}" src="${media.podcast.name}"></video>
<p class="row" style="margin-top:8px"><span class="tag">1920×1080 · captions burned in</span><a href="${media.podcast.name}" download>Download (${mb(media.podcast)})</a></p>
<h2 id="ads">A/B ads</h2>
<p class="lede" style="margin:0 0 14px">Two pairs that change only the hook: privacy against convenience for consumers, compliance against conversion for businesses.</p>
<div class="ads">${adCards}</div>
`));

writeFileSync(path.join(DIST, "files", "index.html"), page("decID Files", `
<h1>Files</h1>
<p class="lede">Downloads for the decID final submission.</p>
<div class="grid" style="margin-top:28px">${files.map((f) => `<a class="card" href="${f.name}" download><b>${esc(f.label)}</b><span>${f.kind} · ${mb(f)}</span></a>`).join("")}</div>
`));

const pitch = links.pitchVideo
  ? `<a class="card big" href="${esc(links.pitchVideo)}"><span class="tag">Watch first</span><b>Pitch video</b><span>Recorded investor pitch, about 8½ minutes</span></a>`
  : `<div class="card big pending"><span class="tag">Watch first</span><b>Pitch video</b><span>Link coming: the recorded pitch is being added.</span></div>`;
const card = (href: string, title: string, sub: string, dl = false) => `<a class="card" href="${href}"${dl ? " download" : ""}><b>${esc(title)}</b><span>${esc(sub)}</span></a>`;
writeFileSync(path.join(DIST, "submission", "index.html"), (mkdirSync(path.join(DIST, "submission"), { recursive: true }), page("decID Final Submission", `
<h1>decID final submission</h1>
<p class="lede">Zachary Chung · BUAD 301 Technology Entrepreneurship · Dr. Anthony Borquez · 6pm · December 2026</p>
<h2>Presentation</h2>
<div class="grid">
${pitch}
${card("../deck/", "Pitch deck", "14 slides in the browser (N for speaker notes)")}
${card("../files/decID-Deck.pdf", "Pitch deck (PDF)", "Also as PowerPoint with notes, in Files")}
</div>
<h2>Product</h2>
<div class="grid">
${card("../", "Live prototype", "Runs in the browser with demo data; start the 2-minute demo")}
${card(links.repo, "Source code", "GitHub repository, with tests and build history")}
${card(links.trello, "Trello board", "Sprints 1 to 6 and the backlog")}
</div>
<h2>Documents</h2>
<div class="grid">
${card("../files/decID-Playbook.docx", "Technology Playbook (Word)", "19 sections", true)}
${card("../files/decID-Playbook.pdf", "Technology Playbook (PDF)", "Same content as the Word file")}
${card("../files/decID-PnL.xlsx", "P&L model (Excel)", "Live formulas; every assumption sourced", true)}
${card("../files/decID-Reflection.pdf", "Individual reflection (PDF)", "What went right, what went wrong, what I'd do better")}
${card("../files/decID-Reflection.docx", "Individual reflection (Word)", "Same content as the PDF", true)}
</div>
<h2>Media</h2>
<div class="grid">
${card("../media/#promo", "Promotional video", "1:10, 16:9 and 9:16, AI voiceover and original music")}
${card("../media/#podcast", "Video podcast", "11:09, two AI hosts, captions")}
${card("../media/#ads", "A/B ads", "Instagram and LinkedIn pairs")}
</div>
`, { noindex: true })));

// The pitch script for Zach to read while recording: phone-readable, noindex, linked from nowhere.
mkdirSync(path.join(DIST, "script"), { recursive: true });
writeFileSync(path.join(DIST, "script", "index.html"), scriptPage());
const total = [media.promoH, media.promoV, media.podcast, ...files].reduce((a, f) => a + f.mb, 0);
console.log(`site:pages: prototype, deck, media (3 videos, 6 ads), ${files.length} files, submission → site/pages/dist (${total.toFixed(1)} MB of media and files); pitch video ${links.pitchVideo ? "linked" : "pending"}; live at ${SITE}`);
