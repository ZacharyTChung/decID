/**
 * npm run site:product: builds the hosted decID prototype into site/product/dist/:
 *
 *   index.html   the page as published (an Artifact: body content only, CSS inlined)
 *   app.js       the bundle: React UI + decID's own src/ modules + the compiled contracts
 *   fonts/       the woff2 files (Inter and IBM Plex Mono as fallbacks for SF Pro / SF Mono; Archivo; Big Shoulders Display), also embedded in the CSS
 *   local.html   the same page with a document skeleton, for local testing (npm run test:product-site)
 *
 * Needs `npm run compile` first (the contracts' bytecode is bundled).
 */
import { build } from "esbuild";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";

const ROOT = process.cwd();
const HERE = path.join(ROOT, "site", "product");
const DIST = path.join(HERE, "dist");
const STUBS = path.join(ROOT, "site", "stubs");
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

const unavailable = path.join(STUBS, "node-unavailable.js");
const result = await build({
  entryPoints: [path.join(HERE, "app.tsx")],
  bundle: true,
  format: "esm",
  platform: "browser",
  target: ["chrome120", "firefox121", "safari17"],
  jsx: "automatic",
  minify: true,
  sourcemap: false,
  outfile: path.join(DIST, "app.js"),
  inject: [path.join(STUBS, "buffer-global.js")],
  alias: {
    "server-only": path.join(STUBS, "server-only.js"),
    "next/link": path.join(HERE, "stubs", "next-link.tsx"),
    "next/navigation": path.join(HERE, "stubs", "next-navigation.ts"),
    "node:fs": unavailable,
    "node:path": unavailable,
  },
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "none",
  metafile: true,
  logLevel: "warning",
});

// Fonts are self-hosted next to the page (the CSS refers to fonts/*.woff2).
const FONTS: [string, string][] = [
  ["@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "inter.woff2"],
  ["@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2", "ibm-plex-mono-400.woff2"],
  ["@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2", "ibm-plex-mono-500.woff2"],
  ["@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2", "archivo-wdth.woff2"],
  ["@fontsource-variable/big-shoulders-display/files/big-shoulders-display-latin-wght-normal.woff2", "big-shoulders-display.woff2"],
];
mkdirSync(path.join(DIST, "fonts"));
for (const [from, to] of FONTS) copyFileSync(path.join(ROOT, "node_modules", from), path.join(DIST, "fonts", to));

const cssIn = path.join(HERE, "styles.css");
const compiled = (await postcss([tailwind({ base: ROOT, optimize: { minify: true } })]).process(readFileSync(cssIn, "utf8"), { from: cssIn })).css;
// Embed the fonts as data: URIs so the published page makes no font requests at all.
const css = compiled.replace(/url\((?:["']?)fonts\/([a-z0-9-]+\.woff2)(?:["']?)\)/g, (_, f: string) => `url(data:font/woff2;base64,${readFileSync(path.join(DIST, "fonts", f)).toString("base64")})`);
if (/url\(["']?fonts\//.test(css)) throw new Error("a font was not embedded");

const head = `<title>decID</title>
<meta name="description" content="Prove you're 21. Nothing else. A working prototype of reusable, privacy-preserving age verification.">
<style>${css}</style>`;
const body = `<div id="root"></div>
<noscript>decID needs JavaScript: the whole prototype runs in this page.</noscript>
<script type="module" src="app.js"></script>`;
writeFileSync(path.join(DIST, "index.html"), `${head}\n${body}\n`);
// The full document (served at / on GitHub Pages) declares an inline icon, so browsers don't request a missing /favicon.ico.
const icon = `<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.25" fill="none" stroke="#0066cc" stroke-width="1.75"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="#0066cc"/></svg>')}">`;
writeFileSync(path.join(DIST, "local.html"), `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${icon}${head}</head><body>${body}</body></html>\n`);

const kb = (n: number) => `${(n / 1024).toFixed(0)} KB`;
const js = Object.values(result.metafile.outputs).reduce((a, o) => a + o.bytes, 0);
console.log(`site/product/dist built: app.js ${kb(js)}, CSS ${kb(css.length)}`);
