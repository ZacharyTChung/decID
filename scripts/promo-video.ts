/**
 * npm run promo-video: records the real hosted prototype (site/product/dist; run
 * `npm run site:product` first) with Playwright, then edits it with ffmpeg into
 *
 *   docs/final/video/decID-promo-1920x1080.mp4   (16:9, 69.5 s, AI voiceover and original music)
 *   docs/final/video/decID-promo-1080x1920.mp4   (9:16 vertical cut for social)
 *   docs/final/video/raw/                        (the full screen recording plus one clean clip per scene, B-roll)
 *
 * Title cards and captions are HTML in decID's type and colours, rendered to PNG and overlaid.
 * Storyboard and voiceover timings: docs/final/video/PROMO-STORYBOARD.md. Demo data only.
 *
 *   npx tsx scripts/promo-video.ts            record + build
 *   npx tsx scripts/promo-video.ts --build    rebuild from the last recording
 */
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium, type Locator, type Page } from "playwright";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "site", "product", "dist");
const OUT = path.join(ROOT, "docs", "final", "video");
const RAW = path.join(OUT, "raw");
const WORK = path.join(ROOT, ".promo-work");
for (const d of [OUT, RAW, WORK]) mkdirSync(d, { recursive: true });
const W = 1920;
const H = 1080;
const ZOOM = 1.3333; // render the 1440-wide layout at 1920 px
const SCALE = 0.85; // the recording's size in the 16:9 edit, leaving a caption band underneath
const BAND = H - Math.round(H * SCALE) - 16;

type Box = { x: number; y: number; width: number; height: number };
type Mark = { id: string; start: number; end: number; phone?: Box; site?: Box };

/** The scenes, in order, with the caption shown over each and its length in the edit (seconds). */
const SCENES: { id: string; caption: string; seconds: number; vertical: "phone" | "site" | "stack" }[] = [
  { id: "consent", caption: "One question. You see what they learn, and what they don’t.", seconds: 9, vertical: "phone" },
  { id: "checkout", caption: "The shop gets a yes and a signed receipt. Never your ID.", seconds: 6, vertical: "stack" },
  { id: "door", caption: "Same Pass at the door. Matching codes stop borrowed phones.", seconds: 8, vertical: "stack" },
  { id: "underage", caption: "Under 21? The door only learns “Not old enough”.", seconds: 6, vertical: "stack" },
  { id: "fraud", caption: "Fake, borrowed and passed-back Passes get flagged.", seconds: 8, vertical: "site" },
  { id: "tamper", caption: "Receipts are anchored on a blockchain. Not even decID can rewrite them.", seconds: 7, vertical: "site" },
  { id: "onboarding", caption: "Businesses sign up, get a key and run a test check in minutes.", seconds: 10, vertical: "stack" },
];
const CARDS = {
  open: { seconds: 4, title: "Prove you’re 21.<br>Nothing else.", sub: "" },
  problem: { seconds: 6.5, title: "To prove one fact,<br>you hand over your whole ID.", sub: "About 70,000 government ID photos were exposed in one age-check breach (Discord, October 2025)." },
  end: { seconds: 5, title: "decID", sub: "Free for people. From $0.15 a check for businesses.<br>zacharytchung.github.io/decID" },
};

// ------------------------------------------------------------------ recording

async function record() {
  const server = createServer((req, res) => {
    const url = (req.url ?? "/").split("?")[0]!;
    const name = url === "/" ? "local.html" : path.normalize(url).replace(/^([/\\.])+/, "");
    try {
      res.writeHead(200, { "content-type": name.endsWith(".js") ? "text/javascript" : "text/html" }).end(readFileSync(path.join(DIST, name)));
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
  const browser = await chromium.launch();
  const vdir = path.join(WORK, "rec");
  rmSync(vdir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: vdir, size: { width: W, height: H } } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  const now = () => (Date.now() - t0) / 1000;
  const marks: Mark[] = [];
  const phone = page.getByTestId("phone");
  const siteSection = page.locator('section[aria-label="Business website"]');
  const box = async (l: Locator) => {
    const b = await l.boundingBox();
    return b ? { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) } : undefined;
  };
  const zoom = () => page.evaluate((z) => ((document.documentElement.style as CSSStyleDeclaration & { zoom: string }).zoom = String(z)), ZOOM);
  let open: Mark | undefined;
  const begin = async (id: string) => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    open = { id, start: now(), end: 0, phone: await box(phone), site: await box(siteSection) };
  };
  const finish = () => {
    open!.end = now();
    marks.push(open!);
  };
  const pause = (ms: number) => page.waitForTimeout(ms);
  try {
    await page.goto(`${base}#demo`);
    await zoom();
    await phone.getByTestId("add-id").waitFor({ timeout: 60_000 });
    await phone.getByTestId("add-id").click();
    await phone.getByTestId("quick-id").click();
    await phone.getByTestId("pass-status").getByText(/^Active/).waitFor({ timeout: 60_000 });
    await pause(600);

    // consent sheet at Hopline
    await page.getByTestId("verify-age").click();
    await page.getByRole("button", { name: "Open on the demo phone" }).click();
    await phone.getByTestId("share").waitFor();
    await pause(500);
    await begin("consent");
    await pause(4000);
    await phone.getByTestId("share").click();
    await page.getByTestId("age-verified").waitFor({ timeout: 15_000 });
    await pause(1500);
    finish();
    // checkout verified
    await begin("checkout");
    await page.getByTestId("place-order").click();
    await page.getByText("Order confirmed").waitFor();
    await pause(4500);
    finish();
    await phone.getByRole("button", { name: "Back to Hopline" }).click();

    // door
    await page.getByRole("navigation", { name: "Scenario" }).getByRole("button", { name: "Venue entry" }).click();
    await pause(800);
    await begin("door");
    await pause(1500);
    await page.getByRole("button", { name: "Scan with the demo phone" }).click();
    await pause(1200);
    await phone.getByTestId("share").click();
    await page.getByText("OK to enter").waitFor({ timeout: 15_000 });
    await pause(4500);
    finish();
    await page.getByRole("button", { name: "Codes match · next guest" }).click();
    await phone.getByRole("button", { name: "Back to Neon Hall" }).click();

    // under 21
    await page.locator('[data-tour="minor"]').click();
    await phone.getByRole("group", { name: /decID Pass for Sam/ }).waitFor({ timeout: 60_000 });
    await pause(500);
    await begin("underage");
    await page.getByRole("button", { name: "Scan with the demo phone" }).click({ timeout: 20_000 });
    await pause(1500);
    await phone.getByTestId("share").click();
    await page.getByText("Do not admit").waitFor({ timeout: 15_000 });
    await pause(3500);
    finish();
    await phone.getByRole("button", { name: "Back to Neon Hall" }).click();

    // dashboard: busy night and risk
    await page.getByRole("navigation", { name: "Scenario" }).getByRole("button", { name: "Business dashboard" }).click();
    await pause(600);
    await page.getByTestId("run-night").click();
    await page.getByTestId("run-night").getByText("Simulate a busy night").waitFor({ timeout: 120_000 });
    await pause(400);
    await begin("fraud");
    await pause(1500);
    await page.getByRole("navigation", { name: "Dashboard" }).getByRole("button", { name: "Risk" }).click();
    await pause(4500);
    finish();
    // tamper attempt
    await page.getByRole("navigation", { name: "Dashboard" }).getByRole("button", { name: "Receipts" }).click();
    await pause(500);
    await begin("tamper");
    await pause(1500);
    await page.getByRole("button", { name: /Rewrite history as the operator/ }).click();
    await page.getByTestId("anchor-status").getByText(/Doesn’t match the chain/).waitFor();
    await pause(4500);
    finish();
    await page.getByRole("button", { name: "Restore the receipts" }).click();

    // merchant onboarding
    await page.getByRole("navigation", { name: "Scenario" }).getByRole("button", { name: "Business sign-up" }).click();
    await pause(500);
    await begin("onboarding");
    await pause(1200);
    await page.getByTestId("onb-next-details").click();
    await pause(1200);
    await page.getByTestId("onb-plan-compliance").click();
    await pause(900);
    await page.getByTestId("onb-next-plan").click();
    await pause(2200);
    await page.getByTestId("onb-next-key").click();
    await page.getByTestId("onb-platform-shopify").click();
    await pause(1600);
    await page.getByTestId("onb-install").click();
    await pause(900);
    await page.getByTestId("onb-next-install").click();
    await page.getByTestId("onb-run-test").click();
    await phone.getByTestId("share").waitFor({ timeout: 30_000 });
    await pause(900);
    await phone.getByTestId("share").click();
    await page.getByTestId("onb-test-result").waitFor({ timeout: 15_000 });
    await pause(1500);
    await phone.getByRole("button", { name: /^Back to/ }).click();
    await page.getByTestId("onb-dashboard").click();
    await page.getByTestId("kpi-pass-rate").waitFor();
    await pause(3000);
    finish();
  } finally {
    await ctx.close();
    await browser.close();
    server.close();
  }
  const file = readdirSync(vdir).find((f) => f.endsWith(".webm"))!;
  renameSync(path.join(vdir, file), path.join(RAW, "decID-prototype-full-recording.webm"));
  writeFileSync(path.join(RAW, "marks.json"), JSON.stringify(marks, null, 1));
  console.log(`recorded ${now().toFixed(0)} s, ${marks.length} scenes`);
}

// ------------------------------------------------------------------ overlays (HTML → PNG)

const TOK = { ink12: "#1d1d1f", ink11: "#424245", ink10: "#636366", ink2: "#f5f5f7", accent: "#0066cc" };
const MARK = (s: number, c: string) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.25" fill="none" stroke="${c}" stroke-width="1.75"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="${c}"/></svg>`;
const doc = (w: number, h: number, body: string, bg = "transparent") => `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0;box-sizing:border-box}html,body{width:${w}px;height:${h}px;background:${bg};overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Inter",system-ui,sans-serif;-webkit-font-smoothing:antialiased;color:${TOK.ink12}}</style></head><body>${body}</body></html>`;

async function overlays() {
  const browser = await chromium.launch();
  const render = async (name: string, w: number, h: number, html: string) => {
    const p = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
    await p.setContent(html);
    await p.screenshot({ path: path.join(WORK, `${name}.png`), omitBackground: true });
    await p.close();
  };
  for (const [vert, w, h] of [[false, W, H], [true, 1080, 1920]] as const) {
    const sfx = vert ? "-v" : "";
    for (const [id, c] of Object.entries(CARDS)) {
      const big = id === "end";
      await render(
        `card-${id}${sfx}`,
        w,
        h,
        doc(
          w,
          h,
          `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 ${vert ? 90 : 160}px">
            <div style="display:flex;align-items:center;gap:18px;font-size:${vert ? 44 : 38}px;font-weight:600">${MARK(vert ? 50 : 44, TOK.ink12)}decID</div>
            <h1 style="margin-top:${big ? 0 : 40}px;font-size:${big ? 0 : vert ? 104 : 96}px;line-height:1.02;font-weight:800;letter-spacing:-0.035em;${big ? "display:none" : ""}">${c.title}</h1>
            ${c.sub ? `<p style="margin-top:32px;font-size:${vert ? 40 : 34}px;line-height:1.35;color:${TOK.ink11};max-width:1300px">${c.sub}</p>` : ""}
          </div>`,
          TOK.ink2,
        ),
      );
    }
    for (const s of SCENES) {
      await render(
        `cap-${s.id}${sfx}`,
        w,
        h,
        doc(
          w,
          h,
          vert
            ? `<div style="position:absolute;left:60px;right:60px;top:150px;background:rgba(29,29,31,.92);color:#fff;border-radius:28px;padding:34px 40px;font-size:46px;line-height:1.25;font-weight:600;letter-spacing:-0.01em">${s.caption}</div>
               <div style="position:absolute;left:0;right:0;bottom:30px;display:flex;justify-content:center;align-items:center;gap:14px;font-size:30px;font-weight:600;color:${TOK.ink12}">${MARK(34, TOK.ink12)}decID <span style="font-weight:400;color:${TOK.ink10}">· real prototype, demo data</span></div>`
            : `<div style="position:absolute;left:0;right:0;top:${H - BAND}px;height:${BAND}px;display:flex;align-items:center;justify-content:center;padding:0 290px">
                 <p style="font-size:40px;line-height:1.2;font-weight:700;letter-spacing:-0.015em;text-align:center">${s.caption}</p>
               </div>
               <div style="position:absolute;right:48px;top:${H - BAND}px;height:${BAND}px;display:flex;align-items:center;gap:10px;font-size:24px;font-weight:600">${MARK(26, TOK.ink12)}decID</div>
               <div style="position:absolute;left:48px;top:${H - BAND}px;height:${BAND}px;display:flex;align-items:center;font-size:20px;color:${TOK.ink10}">Real prototype<br>demo data</div>`,
        ),
      );
    }
  }
  await browser.close();
}

// ------------------------------------------------------------------ edit (ffmpeg)

const ff = (args: string[]) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
const ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-r", "30"];

function build() {
  const raw = path.join(RAW, "decID-prototype-full-recording.webm");
  const marks = JSON.parse(readFileSync(path.join(RAW, "marks.json"), "utf8")) as Mark[];
  const parts: Record<"h" | "v", string[]> = { h: [], v: [] };
  const card = (id: keyof typeof CARDS) => {
    for (const [k, sfx, w, h] of [["h", "", W, H], ["v", "-v", 1080, 1920]] as const) {
      const out = path.join(WORK, `p-card-${id}${sfx}.mp4`);
      ff(["-loop", "1", "-t", String(CARDS[id].seconds), "-i", path.join(WORK, `card-${id}${sfx}.png`), "-vf", `scale=${w}:${h},format=yuv420p,fade=t=in:st=0:d=0.4,fade=t=out:st=${CARDS[id].seconds - 0.4}:d=0.4`, ...ENC, out]);
      parts[k].push(out);
    }
  };
  card("open");
  card("problem");
  for (const s of SCENES) {
    const m = marks.find((x) => x.id === s.id);
    if (!m) throw new Error(`no recording for scene ${s.id}`);
    const len = m.end - m.start;
    const speed = len / s.seconds; // >1 speeds up, <1 slows down
    const clean = path.join(RAW, `scene-${SCENES.indexOf(s) + 1}-${s.id}.mp4`);
    ff(["-ss", m.start.toFixed(2), "-t", len.toFixed(2), "-i", raw, "-vf", `scale=${W}:${H}`, ...ENC, clean]);
    // 16:9 with the caption
    const h = path.join(WORK, `p-${s.id}.mp4`);
    const sw = Math.round((W * SCALE) / 2) * 2;
    const sh = Math.round((H * SCALE) / 2) * 2;
    ff(["-i", clean, "-i", path.join(WORK, `cap-${s.id}.png`), "-filter_complex", `color=c=0xf5f5f7:s=${W}x${H}:d=${s.seconds}[bg];[0:v]setpts=PTS/${speed.toFixed(4)},trim=duration=${s.seconds},scale=${sw}:${sh}[fg];[bg][fg]overlay=(W-w)/2:16:shortest=1[c];[c][1:v]overlay=0:0,fade=t=in:st=0:d=0.25,fade=t=out:st=${s.seconds - 0.25}:d=0.25`, ...ENC, h]);
    parts.h.push(h);
    // 9:16: the phone, the website, or the website stacked above the phone, on the product's background
    const pad = 12;
    const cropOf = (r?: Box) => {
      const b = r ?? { x: 0, y: 0, width: W, height: H };
      const x = Math.max(0, b.x - pad);
      const y = Math.max(0, b.y - pad);
      return `crop=${Math.min(W - x, b.width + 2 * pad)}:${Math.min(H - y, b.height + 2 * pad)}:${x}:${y}`;
    };
    const timed = `setpts=PTS/${speed.toFixed(4)},trim=duration=${s.seconds}`;
    const v = path.join(WORK, `p-${s.id}-v.mp4`);
    const graph =
      s.vertical === "stack"
        ? `color=c=0xf5f5f7:s=1080x1920:d=${s.seconds}[bg];[0:v]${timed},split[a][b];[a]${cropOf(m.site)},scale=1020:600:force_original_aspect_ratio=decrease[site];[b]${cropOf(m.phone)},scale=-2:850[ph];[bg][site]overlay=(W-w)/2:385:shortest=1[t];[t][ph]overlay=(W-w)/2:1005[c]`
        : `color=c=0xf5f5f7:s=1080x1920:d=${s.seconds}[bg];[0:v]${timed},${cropOf(s.vertical === "phone" ? m.phone : m.site)},scale=${s.vertical === "phone" ? "-2:1340" : "1020:-2"}[fg];[bg][fg]overlay=(W-w)/2:${s.vertical === "phone" ? 400 : "(H-h)/2+60"}:shortest=1[c]`;
    ff(["-i", clean, "-i", path.join(WORK, `cap-${s.id}-v.png`), "-filter_complex", `${graph};[c][1:v]overlay=0:0,fade=t=in:st=0:d=0.25,fade=t=out:st=${s.seconds - 0.25}:d=0.25`, ...ENC, v]);
    parts.v.push(v);
  }
  card("end");
  // Soundtrack: AI voiceover (Kokoro, stock voice) and an original music bed, mastered to -16 LUFS
  // by docs/final/model/promo_audio.py. Both cuts share it. PROMO_PYTHON must have kokoro installed.
  const total = [...Object.values(CARDS), ...SCENES].reduce((a, s) => a + s.seconds, 0);
  const mix = path.join(WORK, "audio", "promo-mix.wav");
  mkdirSync(path.dirname(mix), { recursive: true });
  const py = process.env.PROMO_PYTHON || path.join(WORK, "tts-venv", "bin", "python");
  execFileSync(py, [path.join(ROOT, "docs", "final", "model", "promo_audio.py"), String(total), mix], { stdio: "inherit" });
  for (const [k, name] of [["h", "decID-promo-1920x1080.mp4"], ["v", "decID-promo-1080x1920.mp4"]] as const) {
    const list = path.join(WORK, `list-${k}.txt`);
    writeFileSync(list, parts[k].map((p) => `file '${p}'`).join("\n"));
    const out = path.join(OUT, name);
    ff(["-f", "concat", "-safe", "0", "-i", list, "-i", mix, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", out]);
    const secs = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]).toString().trim());
    console.log(`${name}: ${secs.toFixed(1)} s, ${(statSync(out).size / 1e6).toFixed(1)} MB`);
  }
}

if (!process.argv.includes("--build") || !existsSync(path.join(RAW, "marks.json"))) await record();
await overlays();
build();
