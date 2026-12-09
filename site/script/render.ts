/**
 * Renders docs/final/PITCH-SCRIPT.md, the word-for-word pitch script, for three places:
 *   - the deck's presenter view and PPTX notes (one slide's section: slideScriptHtml),
 *   - the phone-readable /script/ page and PITCH-SCRIPT.pdf (the whole file: scriptPage).
 * The script uses a small Markdown subset (headings, paragraphs, bold, code, tables), so this is
 * a small renderer for exactly that subset rather than a dependency.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export const SCRIPT_PATH = path.join(process.cwd(), "docs", "final", "PITCH-SCRIPT.md");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s: string) =>
  esc(s)
    .replace(/\*\*\[NEXT SLIDE\]\*\*/g, '<span class="cue">[NEXT SLIDE]</span>')
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/(https:\/\/[^\s<)]+)/g, '<a href="$1">$1</a>');

export function mdToHtml(md: string): string {
  const out: string[] = [];
  const blocks = md.trim().split(/\n\s*\n/);
  for (const b of blocks) {
    const lines = b.split("\n");
    if (/^#{1,3} /.test(b)) {
      const level = b.match(/^#+/)![0].length;
      out.push(`<h${level}>${inline(b.replace(/^#+ /, ""))}</h${level}>`);
    } else if (lines[0]!.startsWith("|") && lines[1]?.startsWith("| ---")) {
      const cells = (l: string) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(lines[0]!).map((c) => `<th>${inline(c)}</th>`).join("");
      const rows = lines.slice(2).map((l) => `<tr>${cells(l).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("");
      out.push(`<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`);
    } else {
      out.push(`<p>${inline(lines.join(" "))}</p>`);
    }
  }
  return out.join("\n");
}

/** The script for slide n (1 to 14), without its heading, as HTML. */
export function slideScriptHtml(n: number, md = readFileSync(SCRIPT_PATH, "utf8")): { title: string; time: string; html: string } {
  const re = new RegExp(`^## ${n}\\. (.+?) · (\\d+:\\d+) \\((\\d+:\\d+)\\)\\n([\\s\\S]*?)(?=^## )`, "m");
  const m = md.match(re);
  if (!m) throw new Error(`PITCH-SCRIPT.md: no section for slide ${n}`);
  return { title: m[1]!, time: m[2]!, html: mdToHtml(m[4]!) };
}

/** The whole script as a standalone, phone-readable page (also printed to PITCH-SCRIPT.pdf). */
export function scriptPage(md = readFileSync(SCRIPT_PATH, "utf8")): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>decID Pitch Script</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.25" fill="none" stroke="#0066cc" stroke-width="1.75"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="#0066cc"/></svg>')}" />
<style>
:root{--bg:#fbfbfd;--ink:#1d1d1f;--ink2:#6e6e73;--line:#e5e5ea;--accent:#0066cc;--cue:#c4321f;--card:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#111114;--ink:#f5f5f7;--ink2:#a1a1a6;--line:#2c2c30;--accent:#4da3ff;--cue:#ff7a66;--card:#1c1c1f}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:20px/1.6 -apple-system,"SF Pro Text",Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:760px;margin:0 auto;padding:24px 16px 80px}
h1{font-size:30px;line-height:1.15;letter-spacing:-.02em;margin:8px 0 12px}
h2{font-size:22px;letter-spacing:-.01em;margin:44px 0 10px;padding-top:16px;border-top:1px solid var(--line);color:var(--accent)}
p{margin:0 0 14px}
.cue{display:inline-block;font-weight:750;color:var(--cue);letter-spacing:.04em;font-size:17px}
code{font-size:.8em;background:var(--card);border:1px solid var(--line);border-radius:6px;padding:1px 5px;word-break:break-all}
table{width:100%;border-collapse:collapse;font-size:17px;line-height:1.45;margin:8px 0 18px}
th,td{text-align:left;vertical-align:top;border-top:1px solid var(--line);padding:8px 6px}
th{color:var(--ink2);font-weight:600;font-size:14px;text-transform:uppercase;letter-spacing:.05em}
a{color:var(--accent);word-break:break-all}
@media (max-width:560px){table,thead,tbody,tr,th,td{display:block}thead{display:none}td{border:0;padding:2px 0}tr{border-top:1px solid var(--line);padding:10px 0}td:first-child{color:var(--ink2);font-size:15px}}
@media print{body{font-size:12pt;background:#fff;color:#000}main{max-width:none;padding:0}h2{break-after:avoid}table,tr{break-inside:avoid}.cue{color:#c4321f}}
</style></head><body><main>
${mdToHtml(md)}
</main></body></html>
`;
}
