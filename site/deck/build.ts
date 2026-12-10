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

// {{CROP file x y w h boxWidth}}: a screenshot cropped to one region (source pixels), shown boxWidth wide.
const pngWidth = (f: string) => readFileSync(path.join(ROOT, "docs", "deck-images", f)).readUInt32BE(16);
slides = slides.replace(/\{\{CROP (\S+) (\d+) (\d+) (\d+) (\d+) (\d+)\}\}/g, (_m, f: string, x: string, y: string, w: string, h: string, box: string) => {
  const k = Number(box) / Number(w);
  const alt = f.replace(/^\d+-|\.png$/g, "").replace(/-/g, " ");
  return `<div class="crop" style="width:${box}px;height:${Math.round(Number(h) * k)}px"><img src="img/${f}" alt="${alt}" style="width:${Math.round(pngWidth(f) * k)}px;left:${-Math.round(Number(x) * k)}px;top:${-Math.round(Number(y) * k)}px" /></div>`;
});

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
const blues = ["#5eb0ff", "#2f86e0", "#0066cc", "#7fa8d8", "#4b6f99", "#36506f", "#2a3a50"];
// Ring on the left, legend on the right (7 slices are too many to label around the ring). For a dark slide.
const cx = 190, cy = 215, R = 185, r = 118;
let a0 = -Math.PI / 2;
const arcs: string[] = [];
const legend: string[] = [];
uses.forEach((u, i) => {
  const a1 = a0 + u.share * 2 * Math.PI;
  const gap = 0.012;
  const s = a0 + gap, e = a1 - gap;
  const large = e - s > Math.PI ? 1 : 0;
  const p = (ang: number, rad: number) => `${(cx + rad * Math.cos(ang)).toFixed(1)} ${(cy + rad * Math.sin(ang)).toFixed(1)}`;
  arcs.push(`<path d="M${p(s, R)} A${R} ${R} 0 ${large} 1 ${p(e, R)} L${p(e, r)} A${r} ${r} 0 ${large} 0 ${p(s, r)} Z" fill="${blues[i]}"/>`);
  const y = 52 + i * 54;
  legend.push(`<rect x="420" y="${y - 11}" width="22" height="22" rx="6" fill="${blues[i]}"/><text x="456" y="${y}" dominant-baseline="middle" font-size="24" fill="#ffffff"><tspan font-weight="700">${Math.round(u.share * 100)}%</tspan><tspan dx="10" fill="#a1a1aa">${label(u.category)}</tspan></text>`);
  a0 = a1;
});
const donut = `<svg viewBox="0 0 840 430" role="img" aria-label="Use of funds: ${uses.map((u) => `${label(u.category)} ${Math.round(u.share * 100)}%`).join(", ")}">${arcs.join("")}${legend.join("")}<text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="22" fill="#a1a1aa">use of</text><text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="22" fill="#a1a1aa">funds</text></svg>`;

// Revenue against total costs, monthly for 60 months, with the break-even month marked (dark slide).
const rev: number[] = summary.monthly.revenue;
const cost: number[] = summary.monthly.totalCosts;
const be: number = summary.breakEvenMonth;
const CW = 1180, CH = 680, L = 110, Rr = 150, T = 30, B = 70;
const maxY = Math.ceil(Math.max(...rev, ...cost) / 100000) * 100000;
const X = (m: number) => L + ((m - 1) / (rev.length - 1)) * (CW - L - Rr);
const Y = (v: number) => T + (1 - v / maxY) * (CH - T - B);
const line = (d: number[]) => d.map((v, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)} ${Y(v).toFixed(1)}`).join(" ");
const grid: string[] = [];
for (let v = 0; v <= maxY; v += 100000) grid.push(`<line x1="${L}" x2="${CW - Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2a2d35" stroke-width="1.5"/><text x="${L - 18}" y="${Y(v)}" text-anchor="end" dominant-baseline="middle" font-size="20" fill="#6e717a">${v ? `$${v / 1000}K` : "$0"}</text>`);
const years = [2027, 2028, 2029, 2030, 2031].map((yr, k) => `<text x="${X(1 + 12 * k + 5.5)}" y="${CH - B + 40}" text-anchor="middle" font-size="22" fill="#a1a1aa">${yr}</text>`);
const bx = X(be), by = Y(rev[be - 1]!);
const revchart = `<svg viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Monthly revenue against total costs, January 2027 to December 2031; revenue passes costs in month ${be}, July 2030">
${grid.join("")}${years.join("")}
<line x1="${bx}" x2="${bx}" y1="${T}" y2="${CH - B}" stroke="#5eb0ff" stroke-width="2" stroke-dasharray="6 8" opacity=".7"/>
<path d="${line(cost)}" fill="none" stroke="#8e8e93" stroke-width="4" stroke-linejoin="round"/>
<path d="${line(rev)}" fill="none" stroke="#5eb0ff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="${bx}" cy="${by}" r="12" fill="#5eb0ff" stroke="#0a0b0f" stroke-width="4"/>
<text x="${bx - 20}" y="${T + 24}" text-anchor="end" font-size="26" font-weight="700" fill="#ffffff">Break-even · Jul 2030</text>
<text x="${X(rev.length) + 14}" y="${Y(rev[rev.length - 1]!)}" dominant-baseline="middle" font-size="24" font-weight="700" fill="#5eb0ff">Revenue</text>
<text x="${X(cost.length) + 14}" y="${Y(cost[cost.length - 1]!) + 6}" dominant-baseline="hanging" font-size="24" font-weight="600" fill="#a1a1aa">Total costs</text>
</svg>`;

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
slides = slides.replace(/<!--[\s\S]*?-->/, "").replace(/\{\{QR\}\}/g, () => qr).replace(/\{\{MARK\}\}/g, () => mark).replace(/\{\{DONUT\}\}/g, () => donut).replace(/\{\{REVCHART\}\}/g, () => revchart);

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
