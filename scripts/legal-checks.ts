/**
 * npx tsx scripts/legal-checks.ts: records the trademark and domain checks for PLAYBOOK §11.
 *
 *   - USPTO trademark search (tmsearch.uspto.gov) for DECID, DEC ID and DECIDE, driven with Playwright:
 *     a screenshot and the visible result text per query go to docs/final/legal/.
 *   - RDAP lookups (the registry's official WHOIS replacement) for getdecid.com and decidpass.com:
 *     404 from the .com registry means the name is not registered.
 *
 * Writes docs/final/legal/checks.json with what was reached and what wasn't.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const OUT = path.join(process.cwd(), "docs", "final", "legal");
mkdirSync(OUT, { recursive: true });
const checkedAt = new Date().toISOString();
const result: Record<string, unknown> = { checkedAt, uspto: [], rdap: [] };

// ---------------------------------------------------------------- RDAP
for (const domain of ["getdecid.com", "decidpass.com", "decid.com"]) {
  const url = `https://rdap.verisign.com/com/v1/domain/${domain}`;
  try {
    const r = await fetch(url, { headers: { accept: "application/rdap+json" } });
    const body = r.status === 200 ? ((await r.json()) as { events?: { eventAction: string; eventDate: string }[]; status?: string[] }) : null;
    const reg = body?.events?.find((e) => e.eventAction === "registration")?.eventDate;
    (result.rdap as unknown[]).push({ domain, url, httpStatus: r.status, registered: r.status === 200, registeredOn: reg ?? null, status: body?.status ?? null });
    console.log(`RDAP ${domain}: HTTP ${r.status}${reg ? `, registered ${reg}` : r.status === 404 ? ", not registered" : ""}`);
  } catch (e) {
    (result.rdap as unknown[]).push({ domain, url, error: String(e) });
    console.log(`RDAP ${domain}: unreachable (${e})`);
  }
}

// ---------------------------------------------------------------- USPTO
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 }, userAgent: undefined });
for (const q of ["DECID", "DEC ID", "DECIDE"]) {
  const slug = q.toLowerCase().replace(/\s+/g, "-");
  const entry: Record<string, unknown> = { query: q };
  try {
    await page.goto("https://tmsearch.uspto.gov/search/search-information", { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(4000);
    const box = page.locator("input[type=search], input#searchbar, input[placeholder*='earch']").first();
    await box.waitFor({ timeout: 20000 });
    await box.fill(q);
    await box.press("Enter");
    await page.waitForTimeout(9000);
    const text = (await page.locator("body").innerText()).replace(/\n{3,}/g, "\n\n");
    await page.screenshot({ path: path.join(OUT, `uspto-${slug}.png`), fullPage: false });
    writeFileSync(path.join(OUT, `uspto-${slug}.txt`), text);
    entry.url = page.url();
    entry.reached = true;
    entry.excerpt = text.slice(0, 1500);
    console.log(`USPTO ${q}: ${page.url()}\n${text.slice(0, 600)}\n---`);
  } catch (e) {
    entry.reached = false;
    entry.error = String(e).slice(0, 300);
    try { await page.screenshot({ path: path.join(OUT, `uspto-${slug}-failed.png`) }); } catch {}
    console.log(`USPTO ${q}: failed (${String(e).slice(0, 200)})`);
  }
  (result.uspto as unknown[]).push(entry);
}
await browser.close();
writeFileSync(path.join(OUT, "checks.json"), JSON.stringify(result, null, 2));
