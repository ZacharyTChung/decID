/**
 * npm run deck: builds the pitch deck into site/deck/dist/ (published at /deck/ on GitHub Pages).
 *
 *   index.html   the 14 slides (slides.html) in a page with deck.css and deck.js inlined
 *   img/         the screenshots (docs/deck-images) and charts (docs/final/charts) the slides use
 *   fonts/       Inter
 *
 * The QR code points at the live prototype, and the use-of-funds donut is drawn from
 * docs/final/model/pnl-summary.json, so the deck can't drift from the P&L.
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import QRCode from "qrcode";
import { slideScriptHtml } from "../script/render";

const ROOT = process.cwd();
const HERE = path.join(ROOT, "site", "deck");
const DIST = path.join(HERE, "dist");
export const PROTOTYPE_URL = "https://zacharytchung.github.io/decID/";

rmSync(DIST, { recursive: true, force: true });
mkdirSync(path.join(DIST, "img"), { recursive: true });
mkdirSync(path.join(DIST, "fonts"), { recursive: true });

let slides = readFileSync(path.join(HERE, "slides.html"), "utf8");

// Images: copy exactly the files the slides reference.
const used = new Set([...slides.matchAll(/src="img\/([^"]+)"/g)].map((m) => m[1]!));
for (const f of used) {
  const from = [path.join(ROOT, "docs", "deck-images", f), path.join(ROOT, "docs", "final", "charts", f)].find((p) => {
    try { readFileSync(p); return true; } catch { return false; }
  });
  if (!from) throw new Error(`deck: missing image ${f}`);
  copyFileSync(from, path.join(DIST, "img", f));
}
copyFileSync(path.join(ROOT, "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"), path.join(DIST, "fonts", "inter.woff2"));

const qr = await QRCode.toString(PROTOTYPE_URL, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#1d1d1fff", light: "#ffffffff" } });
const mark = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.25" fill="none" stroke="currentColor" stroke-width="1.75"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="currentColor"/></svg>`;

// Use-of-funds donut from the P&L summary, largest slice first, labels outside.
type Use = { category: string; amount: number; share: number };
const summary = JSON.parse(readFileSync(path.join(ROOT, "docs/final/model/pnl-summary.json"), "utf8"));
const ask: number = summary.fundingAsk;
const short: Record<string, string> = {
  "Go-to-market": "Go-to-market",
  "Runway buffer": "Runway buffer",
  "Product and engineering": "Product and engineering",
  "G&A": "G&A, insurance, tools",
  "Cost of service": "Cost of service",
  "Security audits": "Security and SOC 2",
  "Legal": "Legal and trademark",
};
const label = (c: string) => Object.entries(short).find(([k]) => c.startsWith(k))?.[1] ?? c;
const uses: Use[] = [...summary.useOfFunds].sort((a: Use, b: Use) => b.share - a.share);
const blues = ["#0066cc", "#2f86e0", "#5aa2f0", "#86bdf5", "#a9cff7", "#c4ddf9", "#dbe9fb"];
// Ring on the left, legend on the right (7 slices are too many to label around the ring).
const cx = 215, cy = 280, R = 205, r = 128;
let a0 = -Math.PI / 2;
const arcs: string[] = [];
const legend: string[] = [];
uses.forEach((u, i) => {
  const a1 = a0 + u.share * 2 * Math.PI;
  const gap = 0.01;
  const s = a0 + gap, e = a1 - gap;
  const large = e - s > Math.PI ? 1 : 0;
  const p = (ang: number, rad: number) => `${(cx + rad * Math.cos(ang)).toFixed(1)} ${(cy + rad * Math.sin(ang)).toFixed(1)}`;
  arcs.push(`<path d="M${p(s, R)} A${R} ${R} 0 ${large} 1 ${p(e, R)} L${p(e, r)} A${r} ${r} 0 ${large} 0 ${p(s, r)} Z" fill="${blues[i]}"/>`);
  const y = 96 + i * 62;
  legend.push(`<rect x="470" y="${y - 13}" width="26" height="26" rx="6" fill="${blues[i]}"/><text x="510" y="${y}" dominant-baseline="middle" font-size="25" fill="#1d1d1f"><tspan font-weight="700">${Math.round(u.share * 100)}%</tspan><tspan dx="10" fill="#6e6e73">${label(u.category)}</tspan></text>`);
  a0 = a1;
});
const donut = `<svg viewBox="0 0 900 560" role="img" aria-label="Use of funds: ${uses.map((u) => `${label(u.category)} ${Math.round(u.share * 100)}%`).join(", ")}">${arcs.join("")}${legend.join("")}<text x="${cx}" y="${cy - 12}" text-anchor="middle" font-size="50" font-weight="750" fill="#1d1d1f" letter-spacing="-1">$${(ask / 1e6).toFixed(2)}M</text><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="22" fill="#6e6e73">use of funds</text></svg>`;

// Speaker notes: each slide's word-for-word script from docs/final/PITCH-SCRIPT.md (presenter view and PPTX notes),
// and its target time from the same file, so the deck and the script can't drift apart.
{
  const parts = slides.split('<section class="slide');
  slides = parts[0] + parts.slice(1).map((part, i) => {
    const sc = slideScriptHtml(i + 1);
    return part
      .replace(/data-time="[^"]*"/, `data-time="${sc.time}"`)
      .replace(/<p class="script">[\s\S]*?<\/p>/, `<div class="script">${sc.html}</div>`);
  }).map((x) => '<section class="slide' + x).join("");
}
slides = slides.replace(/\{\{QR\}\}/g, qr).replace(/\{\{MARK\}\}/g, mark).replace("{{DONUT}}", donut);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>decID Pitch Deck</title>
<meta name="description" content="decID: prove you're 21, nothing else. 14-slide investor pitch for BUAD 301." />
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(mark.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace(/currentColor/g, "#0066cc"))}" />
<style>${readFileSync(path.join(HERE, "deck.css"), "utf8")}</style>
</head>
<body>
<p class="sr" id="live" aria-live="polite"></p>
<div class="stack-head">decID pitch deck, 14 slides. On a larger screen it runs as a presentation (arrow keys, N for the presenter view). <a href="../">Open the live prototype</a> · <a href="../files/decID-Deck.pdf">PDF</a></div>
<main id="stage" aria-label="Pitch deck"><div id="deck">
${slides}
</div></main>
<nav id="bar" aria-label="Deck controls">
  <button data-act="prev" aria-label="Previous slide">←</button>
  <span class="count" id="count">1 / 14</span>
  <button data-act="next" aria-label="Next slide">→</button>
  <button data-act="present" title="Full screen (F)">Present</button>
  <button data-act="notes" title="Presenter view (N)">Notes</button>
  <a data-act="pdf" href="../files/decID-Deck.pdf" style="color:#fff;text-decoration:none;padding:8px 14px">PDF</a>
  <a href="../" style="color:#fff;text-decoration:none;padding:8px 14px">Prototype</a>
</nav>
<aside id="drawer" aria-label="Speaker notes"></aside>
<script>${readFileSync(path.join(HERE, "deck.js"), "utf8")}</script>
</body>
</html>
`;
writeFileSync(path.join(DIST, "index.html"), html);
const count = (slides.match(/<section class="slide/g) || []).length;
if (count !== 14) throw new Error(`deck: expected 14 slides, found ${count}`);
console.log(`deck: ${count} slides, ${used.size} images → site/deck/dist/`);
