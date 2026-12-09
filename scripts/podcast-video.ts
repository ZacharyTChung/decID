/**
 * npm run podcast: produces the video podcast, docs/final/podcast/decID-podcast-1920x1080.mp4.
 *
 *   1. docs/final/model/podcast_audio.py voices docs/final/podcast/episode.py with two stock Kokoro
 *      voices and writes the soundtrack plus a timeline (PODCAST_PYTHON must have kokoro installed).
 *   2. This script renders, with Playwright, the opening card (the existing title card plus the notice
 *      "Voices are AI generated. Content is based on Zach's notes and build history."), a two-host studio
 *      view per speaker and chapter, speaker labels for cutaways, one caption PNG per line, and an end card.
 *   3. ffmpeg composes each turn (studio, deck slide, screenshot, or raw screen recording) with its
 *      captions (this ffmpeg has no drawtext, so captions are PNG overlays), then joins them with the audio.
 *
 * Cutaway sources: deck slides from `npm run deck:export` (.promo-work/deck), screen recordings in
 * docs/final/video/raw, screenshots in docs/deck-images.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const ROOT = process.cwd();
const WORK = path.join(ROOT, ".promo-work", "podcast");
const PNG = path.join(WORK, "png");
const SEG = path.join(WORK, "seg");
const OUT = path.join(ROOT, "docs", "final", "podcast", "decID-podcast-1920x1080.mp4");
const DECK = path.join(ROOT, ".promo-work", "deck");
const W = 1920, H = 1080;
const NOTICE = "Voices are AI generated. Content is based on Zach's notes and build history.";

if (!process.argv.includes("--video-only")) {
  const py = process.env.PODCAST_PYTHON || path.join(ROOT, ".promo-work", "tts-venv", "bin", "python");
  execFileSync(py, [path.join(ROOT, "docs", "final", "model", "podcast_audio.py")], { stdio: "inherit" });
}
if (!existsSync(path.join(DECK, "slide-14.png"))) throw new Error("run `npm run deck:export` first (the podcast cuts to deck slides)");

type Host = { name: string; voice: string; color: string };
type Turn = { speaker: string; visual: string; chapter: string; start: number; end: number };
type Caption = { speaker: string; text: string; start: number; end: number };
const tl = JSON.parse(readFileSync(path.join(WORK, "timeline.json"), "utf8")) as {
  duration: number; open: number; outroStart: number; hosts: Record<string, Host>; title: string; subtitle: string;
  chapters: { title: string; start: number }[]; turns: Turn[]; captions: Caption[];
};
for (const d of [PNG, SEG]) { rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); }

// ------------------------------------------------------------------ PNGs
const font = pathToFileURL(path.join(ROOT, "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")).href;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const base = (body: string, bg = "transparent") => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Inter;src:url(${font}) format("woff2");font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;overflow:hidden;background:${bg};font-family:Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased;color:#1d1d1f}
.pill{position:absolute;display:inline-flex;align-items:center;gap:14px;border-radius:999px;padding:12px 26px;font-size:28px;font-weight:650}
.cap{position:absolute;left:150px;right:150px;bottom:44px;background:rgba(17,17,20,.9);color:#fff;border-radius:22px;padding:22px 34px;font-size:40px;line-height:1.28;font-weight:550;letter-spacing:-.005em;text-align:center}
.cap b{font-size:24px;letter-spacing:.1em;text-transform:uppercase;display:block;margin-bottom:6px;font-weight:750}
</style></head><body>${body}</body></html>`;
const mark = (c: string) => `<svg width="40" height="40" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.25" fill="none" stroke="${c}" stroke-width="1.75"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="${c}"/></svg>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
async function shot(html: string, file: string, transparent = true) {
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file, omitBackground: transparent });
}

// Opening notice band (laid over the existing title card) and end-card band.
await shot(base(`<div style="position:absolute;left:0;right:0;bottom:0;height:150px;background:#1d1d1f;color:#fff;display:flex;align-items:center;justify-content:center;gap:22px;font-size:40px;font-weight:600">
  <span style="background:#ff9f0a;color:#1d1d1f;border-radius:10px;padding:6px 16px;font-size:28px;font-weight:800;letter-spacing:.06em">AI VOICES</span>${esc(NOTICE)}</div>`), path.join(PNG, "notice.png"));
await shot(base(`<div style="position:absolute;left:0;right:0;bottom:0;height:150px;background:#0066cc;color:#fff;display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:650">Try the prototype: zacharytchung.github.io/decID</div>`), path.join(PNG, "endband.png"));

// Studio: one per (speaker, chapter).
const hostIds = Object.keys(tl.hosts);
const tile = (id: string, active: boolean) => {
  const h = tl.hosts[id]!;
  return `<div style="width:760px;height:600px;border-radius:40px;background:${active ? "#fff" : "#ececf0"};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;
    box-shadow:${active ? `0 0 0 8px ${h.color}, 0 40px 80px -30px rgba(0,0,0,.35)` : "none"};opacity:${active ? 1 : 0.55}">
    <div style="width:230px;height:230px;border-radius:50%;background:${h.color};color:#fff;font-size:110px;font-weight:750;display:grid;place-items:center">${h.name[0]}</div>
    <div style="font-size:56px;font-weight:750;letter-spacing:-.02em">${h.name}</div>
    <div style="font-size:28px;color:#6e6e73;font-weight:600;letter-spacing:.08em">AI VOICE · HOST</div>
    <div style="display:flex;gap:10px;align-items:end;height:60px">${active ? [28, 52, 38, 60, 34, 48, 24].map((x) => `<i style="display:block;width:12px;height:${x}px;border-radius:6px;background:${h.color}"></i>`).join("") : ""}</div>
  </div>`;
};
const studios = new Map<string, string>();
for (const ch of tl.chapters) for (const id of hostIds) {
  const f = path.join(PNG, `studio-${id}-${tl.chapters.indexOf(ch)}.png`);
  await shot(base(`<div style="position:absolute;inset:0;background:radial-gradient(1200px 700px at 50% 40%,#ffffff,#eef0f4)"></div>
    <div style="position:absolute;left:70px;top:56px;display:flex;align-items:center;gap:16px;font-size:36px;font-weight:700">${mark("#1d1d1f")}decID podcast</div>
    <div class="pill" style="right:70px;top:52px;background:#1d1d1f;color:#fff">${esc(ch.title)}</div>
    <div style="position:absolute;left:0;right:0;top:170px;display:flex;justify-content:center;gap:80px">${hostIds.map((x) => tile(x, x === id)).join("")}</div>`, "#eef0f4"), f, false);
  studios.set(`${id}|${ch.title}`, f);
}
// Speaker label and chapter for cutaways.
for (const ch of tl.chapters) for (const id of hostIds) {
  const h = tl.hosts[id]!;
  await shot(base(`<div class="pill" style="left:40px;top:34px;background:${h.color};color:#fff"><span style="width:14px;height:14px;border-radius:50%;background:#fff"></span>${h.name} · AI voice</div>
    <div class="pill" style="right:40px;top:34px;background:rgba(255,255,255,.92);color:#1d1d1f">${esc(ch.title)}</div>`), path.join(PNG, `label-${id}-${tl.chapters.indexOf(ch)}.png`));
}
// Captions.
for (const [i, c] of tl.captions.entries()) {
  const h = tl.hosts[c.speaker]!;
  await shot(base(`<div class="cap"><b style="color:${h.color === "#1f7a3d" ? "#5fd38a" : "#7fb8ff"}">${h.name}</b>${esc(c.text)}</div>`), path.join(PNG, `cap-${i}.png`));
}
await browser.close();

// ------------------------------------------------------------------ video
const ff = (args: string[]) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
const ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p", "-r", "30", "-an"];
const parts: string[] = [];
const titleCard = path.join(ROOT, "docs", "final", "podcast", "podcast-title-card-1920x1080.png");

const open = path.join(SEG, "000-open.mp4");
ff(["-loop", "1", "-t", String(tl.open), "-i", titleCard, "-loop", "1", "-t", String(tl.open), "-i", path.join(PNG, "notice.png"), "-filter_complex", `[0:v]scale=${W}:${H}[a];[a][1:v]overlay=0:0,fade=t=in:st=0:d=0.5,fade=t=out:st=${tl.open - 0.4}:d=0.4,format=yuv420p`, ...ENC, open]);
parts.push(open);

const turns = tl.turns;
for (const [i, t] of turns.entries()) {
  const start = t.start;
  const end = i + 1 < turns.length ? turns[i + 1]!.start : tl.outroStart;
  const dur = +(end - start).toFixed(3);
  const ci = tl.chapters.findIndex((c) => c.title === t.chapter);
  const caps = tl.captions.map((c, k) => ({ ...c, k })).filter((c) => c.start >= start - 0.01 && c.start < end - 0.01);
  const inputs: string[] = [];
  let graph = "";
  if (t.visual === "studio") {
    inputs.push("-loop", "1", "-t", String(dur), "-i", studios.get(`${t.speaker}|${t.chapter}`)!);
    graph = `[0:v]scale=${W}:${H},setsar=1[v0]`;
  } else {
    const [kind, ref] = [t.visual.slice(0, t.visual.indexOf(":")), t.visual.slice(t.visual.indexOf(":") + 1)];
    const src = kind === "slide" ? path.join(DECK, `slide-${ref.padStart(2, "0")}.png`) : kind === "clip" ? path.join(ROOT, "docs", "final", "video", "raw", `${ref}.mp4`) : path.join(ROOT, ref);
    if (!existsSync(src)) throw new Error(`podcast: missing cutaway ${src}`);
    if (kind === "clip") inputs.push("-stream_loop", "-1", "-t", String(dur), "-i", src);
    else inputs.push("-loop", "1", "-t", String(dur), "-i", src);
    inputs.push("-loop", "1", "-t", String(dur), "-i", path.join(PNG, `label-${t.speaker}-${ci}.png`));
    // The cutaway sits in a 1600x900 frame on a dark stage, leaving room for the captions.
    graph = `color=c=0x1d1d1f:s=${W}x${H}:d=${dur}[bg];[0:v]scale=1600:900:force_original_aspect_ratio=decrease,setsar=1[fg];[bg][fg]overlay=(W-w)/2:32:shortest=1[b0];[b0][1:v]overlay=0:0[v0]`;
  }
  const firstCap = inputs.filter((x) => x === "-i").length;
  caps.forEach((c, j) => {
    inputs.push("-i", path.join(PNG, `cap-${c.k}.png`));
    const a = Math.max(0, c.start - start).toFixed(3);
    const b = Math.min(dur, c.end - start + 0.15).toFixed(3);
    graph += `;[v${j}][${firstCap + j}:v]overlay=0:0:enable='between(t,${a},${b})'[v${j + 1}]`;
  });
  graph += `;[v${caps.length}]trim=duration=${dur},format=yuv420p[out]`;
  const out = path.join(SEG, `${String(i + 1).padStart(3, "0")}.mp4`);
  ff([...inputs, "-filter_complex", graph, "-map", "[out]", ...ENC, out]);
  parts.push(out);
}

const endDur = +(tl.duration - tl.outroStart).toFixed(3);
const endCard = path.join(SEG, "999-end.mp4");
ff(["-loop", "1", "-t", String(endDur), "-i", titleCard, "-loop", "1", "-t", String(endDur), "-i", path.join(PNG, "endband.png"), "-filter_complex", `[0:v]scale=${W}:${H}[a];[a][1:v]overlay=0:0,fade=t=in:st=0:d=0.4,fade=t=out:st=${endDur - 1.2}:d=1.2,format=yuv420p`, ...ENC, endCard]);
parts.push(endCard);

const list = path.join(WORK, "list.txt");
writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n"));
ff(["-f", "concat", "-safe", "0", "-i", list, "-i", path.join(WORK, "podcast-mix.wav"), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-shortest", "-movflags", "+faststart", OUT]);
const secs = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", OUT]).toString().trim());
console.log(`decID-podcast-1920x1080.mp4: ${(secs / 60).toFixed(1)} min, ${(statSync(OUT).size / 1e6).toFixed(1)} MB, ${tl.captions.length} captions, ${turns.length} turns`);
