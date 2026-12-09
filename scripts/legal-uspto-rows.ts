/** npx tsx scripts/legal-uspto-rows.ts: loads USPTO tmsearch results for DECIDE, DECID and DEC ID, saves the rows
 * (wordmark, status, classes, serial, owner) to docs/final/legal/uspto-*.json and lists live DECIDE marks in classes 9, 42 and 45.
 * The site loads 50 rows per page in relevance order; rows beyond the first 50 are not read. Companion to scripts/legal-checks.ts. */
import { chromium } from "playwright";
import { writeFileSync } from "node:fs";
const OUT = "docs/final/legal";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 1400 } });
type Row = { wordmark: string; status: string; classes: string[]; serial: string; owner: string; goods: string };
async function run(q: string, slug: string) {
  await p.goto("https://tmsearch.uspto.gov/search/search-information", { waitUntil: "domcontentloaded", timeout: 45000 });
  await p.waitForTimeout(3000);
  const box = p.locator("input[type=search], input#searchbar, input[placeholder*='earch']").first();
  await box.fill(q); await box.press("Enter");
  await p.waitForTimeout(8000);
  await p.screenshot({ path: `${OUT}/uspto-${slug}.png` });
  let last = 0;
  for (let i = 0; i < 60; i++) {
    const n = await p.locator("text=Check to tag for").count();
    if (n === last && i > 3) break;
    last = n;
    await p.mouse.wheel(0, 20000);
    await p.waitForTimeout(1500);
  }
  const text = await p.locator("body").innerText();
  const total = text.match(/([\d,]+) results for/)?.[1];
  const rows: Row[] = text.split("Check to tag for").slice(1).map((r) => {
    const L = r.split("\n").map((x) => x.trim()).filter(Boolean);
    const at = (k: string) => L[L.indexOf(k) + 1] ?? "";
    return { wordmark: L[L.indexOf("wordmark") + 1] ?? "", status: at("Status"), classes: at("Class").split(/,\s*/), serial: at("Serial"), owner: at("Owners"), goods: at("Goods & services") };
  });
  writeFileSync(`${OUT}/uspto-${slug}.json`, JSON.stringify({ query: q, total, loaded: rows.length, rows }, null, 1));
  console.log(`== ${q}: total ${total}, loaded ${rows.length}`);
  return rows;
}
const decide = await run("DECIDE", "decide");
const hit = decide.filter((r) => r.status.startsWith("LIVE") && r.classes.some((c) => ["009", "042", "045"].includes(c)));
console.log("DECIDE live in 9/42/45:"); hit.forEach((r) => console.log(" ", r.wordmark, "|", r.status, "|", r.classes.join(","), "|", r.serial, "|", r.owner, "|", r.goods.slice(0, 70)));
const decid = await run("DECID", "decid");
console.log("DECID rows:", decid.length);
const decid2 = await run("DEC ID", "dec-id");
const exact = decid2.filter((r) => /^(DEC ?ID|DECID)\b/i.test(r.wordmark) || /\bDEC[ -]?ID\b/i.test(r.wordmark));
console.log("DEC ID exact-ish wordmarks:", exact.map((r) => `${r.wordmark} ${r.status} ${r.classes} ${r.serial}`));
await b.close();
