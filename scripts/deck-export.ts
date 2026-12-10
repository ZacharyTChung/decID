/**
 * npm run deck:export: screenshots every slide of the built deck (site/deck/dist) with Playwright,
 * checks for overflow, and writes docs/final/decID-Deck.pdf and docs/final/decID-Deck.pptx
 * (each slide a full-bleed image, speaker notes in the notes pane; built by docs/final/model/export_deck.py).
 *
 * Overflow check: any element whose box leaves the 1920×1080 canvas, or text that is clipped
 * inside its own box, fails the export with the slide number and the element.
 */
import { chromium } from "playwright";
import { scriptPage } from "../site/script/render";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const OUT = path.join(ROOT, ".promo-work", "deck");
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const url = pathToFileURL(path.join(ROOT, "site", "deck", "dist", "index.html")).href;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
await page.goto(`${url}#1`);
await page.evaluate(() => document.fonts.ready);
await page.addStyleTag({ content: "#bar,#drawer{display:none!important} .slide{transition:none!important}" });
const n: number = await page.evaluate(() => (window as any).decidDeck.count);

const notes: { title: string; time: string; script: string; points: string[]; nums: string }[] = [];
const problems: string[] = [];
for (let i = 0; i < n; i++) {
  await page.evaluate((k) => (window as any).decidDeck.go(k, true), i);
  await page.waitForTimeout(150);
  await page.evaluate(() => Promise.all([...document.images].map((im) => (im.complete ? 0 : new Promise((r) => (im.onload = im.onerror = r))))));
  const found = await page.evaluate((k) => {
    const s = document.querySelectorAll<HTMLElement>(".slide")[k]!;
    const box = s.getBoundingClientRect();
    const out: string[] = [];
    s.querySelectorAll<HTMLElement>("*").forEach((el) => {
      if (el.closest(".notes") || el.closest("svg") || el.parentElement?.classList.contains("crop")) return; // a cropped screenshot is clipped by its frame on purpose
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      const name = `${el.tagName.toLowerCase()}.${[...el.classList].join(".")} "${(el.textContent || el.getAttribute("alt") || "").trim().slice(0, 40)}"`;
      const allowBleed = el.classList.contains("hero-shot"); // the title screenshot bleeds off the right edge on purpose
      if (!allowBleed && (r.right > box.right + 1 || r.bottom > box.bottom + 1 || r.left < box.left - 1 || r.top < box.top - 1)) out.push(`outside the slide: ${name}`);
      if (el.children.length === 0 && el.textContent?.trim() && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) && getComputedStyle(el).overflow !== "visible") out.push(`clipped text: ${name}`);
    });
    return out;
  }, i);
  problems.push(...found.map((f) => `slide ${i + 1}: ${f}`));
  await page.screenshot({ path: path.join(OUT, `slide-${String(i + 1).padStart(2, "0")}.png`) });
  notes.push(await page.evaluate((k) => {
    const s = document.querySelectorAll<HTMLElement>(".slide")[k]!;
    const nn = s.querySelector(".notes")!;
    return {
      title: s.dataset.title || "",
      time: s.dataset.time || "",
      // The script as plain text: paragraphs, then each demo row as "Click … / Say …".
      script: [...(nn.querySelector(".script")?.children ?? [])].map((el) => el.tagName === "TABLE"
        ? [...el.querySelectorAll("tbody tr")].map((tr) => { const td = tr.querySelectorAll("td"); return `CLICK: ${td[0]?.textContent?.trim()}\nSAY: ${td[1]?.textContent?.trim()}`; }).join("\n\n")
        : (el.textContent || "").trim()).join("\n\n"),
      points: [...nn.querySelectorAll("li")].map((li) => li.textContent!.trim()),
      nums: nn.querySelector(".nums")?.textContent?.trim() || "",
    };
  }, i));
}
// Vector PDF (selectable text) from the print stylesheet: one 1920×1080 page per slide.
const printPage = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await printPage.goto(`${url}#1`);
await printPage.evaluate(() => document.fonts.ready);
await printPage.pdf({ path: path.join(ROOT, "docs", "final", "decID-Deck.pdf"), width: "1920px", height: "1080px", printBackground: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } });
// The word-for-word pitch script as a PDF (same page as /script/ on the site).
const scriptHtml = path.join(OUT, "pitch-script.html");
writeFileSync(scriptHtml, scriptPage());
const sp = await browser.newPage();
await sp.goto(pathToFileURL(scriptHtml).href);
await sp.emulateMedia({ media: "print", colorScheme: "light" });
await sp.pdf({ path: path.join(ROOT, "docs", "final", "PITCH-SCRIPT.pdf"), format: "Letter", margin: { top: "0.7in", bottom: "0.7in", left: "0.75in", right: "0.75in" }, printBackground: false });
await browser.close();
writeFileSync(path.join(OUT, "notes.json"), JSON.stringify(notes, null, 2));
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
if (problems.length) { console.error(`overflow:\n${problems.join("\n")}`); process.exit(1); }
console.log(`deck-export: ${n} slides screenshotted, no overflow, no console errors`);
// python-pptx: set DECK_PYTHON to an interpreter that has it (default: python3).
execFileSync(process.env.DECK_PYTHON || "python3", [path.join(ROOT, "docs", "final", "model", "export_deck.py")], { stdio: "inherit" });
