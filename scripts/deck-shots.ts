/**
 * npm run deck-shots: drives the hosted prototype (site/product/dist; run `npm run site:product`
 * first) in Chromium and saves 2x screenshots for the pitch deck to docs/deck-images/.
 * The first 14 names are the midterm deck's; 15 onwards are the final project's new features.
 * Demo data only: every person is made up and the network is private to the page.
 */
import { createServer } from "node:http";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium, type Locator, type Page } from "playwright";

const DIST = path.join(process.cwd(), "site", "product", "dist");
const OUT = path.join(process.cwd(), "docs", "deck-images");
mkdirSync(OUT, { recursive: true });

const server = createServer((req, res) => {
  const url = (req.url ?? "/").split("?")[0]!;
  const name = url === "/" ? "local.html" : path.normalize(url).replace(/^([/\\.])+/, "");
  try {
    res.writeHead(200, { "content-type": name.endsWith(".js") ? "text/javascript" : name.endsWith(".woff2") ? "font/woff2" : "text/html" }).end(readFileSync(path.join(DIST, name)));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
const browser = await chromium.launch();
const saved: string[] = [];

async function shot(target: Page | Locator, name: string, opts: { fullPage?: boolean } = {}) {
  const file = path.join(OUT, `${name}.png`);
  await (target as Page).screenshot({ path: file, animations: "disabled", ...opts });
  saved.push(name);
}

try {
  // Wide viewport so the business website pane is about 1280 px, like the midterm images.
  const ctx = await browser.newContext({ viewport: { width: 1752, height: 1000 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const phone = page.getByTestId("phone");
  const site = page.locator('section[aria-label="Business website"] div.min-h-0.flex-1').first();
  const settle = () => page.waitForTimeout(450);

  // Landing page and pricing (1440 wide, like a laptop).
  const lp = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })).newPage();
  await lp.goto(base);
  await lp.getByTestId("start-demo").waitFor();
  await shot(lp, "15-landing-hero");
  await shot(lp.getByTestId("pricing"), "16-pricing");

  await page.goto(`${base}#demo`);
  await phone.getByTestId("add-id").waitFor({ timeout: 30_000 });
  await phone.getByTestId("add-id").click();
  await settle();
  await shot(phone, "23-phone-add-id");
  await phone.getByTestId("quick-id").click();
  await phone.getByTestId("pass-status").getByText(/^Active/).waitFor({ timeout: 30_000 });
  await settle();
  await shot(phone, "03-phone-pass-card");

  // Hopline checkout
  await page.getByTestId("verify-age").click();
  await page.getByRole("button", { name: "Open on the demo phone" }).click();
  await phone.getByTestId("share").waitFor();
  await settle();
  await shot(phone, "04-phone-consent-sheet");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await settle();
  await shot(page, "01-prototype-overview");
  await page.setViewportSize({ width: 1752, height: 1000 });
  await phone.getByTestId("share").click();
  await page.getByTestId("age-verified").waitFor({ timeout: 15_000 });
  await page.getByTestId("place-order").click();
  await page.getByText("Order confirmed").waitFor();
  await settle();
  await shot(site, "05-checkout-verified");
  await phone.getByRole("button", { name: "Back to Hopline" }).click();

  // Neon Hall: admitted, match code, invite
  const door = () => page.getByRole("navigation", { name: "Scenario" }).getByRole("button", { name: "Venue entry" }).click();
  await door();
  await page.getByRole("button", { name: "Scan with the demo phone" }).click();
  await phone.getByTestId("share").click();
  await page.getByText("OK to enter").waitFor({ timeout: 15_000 });
  await settle();
  await shot(site, "06-door-ok-to-enter");
  await shot(phone, "07-phone-match-code");
  await phone.getByTestId("invite-open").click();
  await phone.getByTestId("invite-sheet").waitFor();
  await settle();
  await shot(phone, "22-phone-invite");
  await phone.getByTestId("invite-simulate").click();
  await phone.getByTestId("invite-joined").getByText("1").waitFor({ timeout: 30_000 });
  await phone.getByRole("button", { name: "Done" }).click();
  // Same Pass again at the door: the pass-back warning.
  await page.getByRole("button", { name: "Codes match · next guest" }).click();
  await page.getByRole("button", { name: "Scan with the demo phone" }).click({ timeout: 20_000 });
  await phone.getByTestId("share").click();
  await page.getByTestId("door-risk").waitFor({ timeout: 15_000 });
  await settle();
  await shot(site, "09-door-fraud-warning");
  await phone.getByRole("button", { name: "Back to Neon Hall" }).click();
  await page.getByRole("button", { name: "Codes match · next guest" }).click();

  // Sam (16) refused
  await page.locator('[data-tour="minor"]').click();
  await phone.getByRole("group", { name: /decID Pass for Sam/ }).waitFor({ timeout: 30_000 });
  await page.getByRole("button", { name: "Scan with the demo phone" }).click({ timeout: 20_000 });
  await phone.getByTestId("share").click();
  await page.getByText("Do not admit").waitFor({ timeout: 15_000 });
  await settle();
  await shot(site, "08-door-refused-underage");
  await phone.getByRole("button", { name: "Back to Neon Hall" }).click();

  // Pass from the demo licence (wallet share sheet)
  await phone.locator("#pass-person").selectOption("__new");
  await phone.getByRole("button", { name: /Demo driver’s licence/ }).click();
  await phone.getByRole("button", { name: /Jo Sample/ }).click();
  await phone.getByTestId("use-test-licence").click();
  await settle();
  await shot(phone, "02-phone-wallet-share-sheet");
  await phone.getByTestId("wallet-share").click();
  await phone.getByRole("group", { name: /decID Pass for Jo/ }).waitFor({ timeout: 30_000 });

  // Health (More demos)
  await page.getByRole("navigation", { name: "Scenario" }).getByRole("button", { name: /Health check/ }).click();
  await phone.locator("#pass-person").selectOption({ label: "Alex" });
  await page.getByTestId("health-ask").click();
  await phone.getByTestId("add-health").click();
  await phone.getByTestId("share").click();
  await page.getByTestId("health-status").getByText(/confirmed/).waitFor({ timeout: 15_000 });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await settle();
  await shot(page, "13-health-check");
  await phone.getByRole("button", { name: "Back to Lakeside College" }).click();

  // Business onboarding (new)
  await page.setViewportSize({ width: 1752, height: 1000 });
  await page.locator('[data-tour="signup"]').click();
  await page.getByTestId("onb-next-details").click();
  await page.getByTestId("onb-plan-compliance").click();
  await settle();
  await shot(site, "17-onboarding-plan");
  await page.getByTestId("onb-next-plan").click();
  await settle();
  await shot(site, "18-onboarding-key");
  await page.getByTestId("onb-next-key").click();
  await page.getByTestId("onb-platform-shopify").click();
  await settle();
  await shot(site, "19-install-permissions");
  await page.getByTestId("onb-install").click();
  await page.getByTestId("onb-next-install").click();
  await page.getByTestId("onb-run-test").click();
  await phone.getByTestId("share").waitFor({ timeout: 30_000 });
  await settle();
  await phone.getByTestId("share").click();
  await page.getByTestId("onb-test-result").waitFor({ timeout: 15_000 });
  await settle();
  await shot(site, "20-onboarding-test-passed");
  await phone.getByRole("button", { name: /^Back to/ }).click();
  await page.getByTestId("onb-dashboard").click();
  await page.getByTestId("kpi-pass-rate").waitFor();

  // Neon Hall dashboard after a busy night
  await page.locator("#biz-merchant").selectOption("neonhall");
  await page.getByTestId("run-night").click();
  await page.getByTestId("run-night").getByText("Simulate a busy night").waitFor({ timeout: 120_000 });
  const nav = (name: string) => page.getByRole("navigation", { name: "Dashboard" }).getByRole("button", { name }).click();
  await nav("Overview");
  await settle();
  await shot(site, "10-dashboard-overview");
  await nav("Analytics");
  await settle();
  await shot(site, "21-dashboard-analytics");
  await nav("Risk");
  await settle();
  await shot(site, "11-dashboard-risk");
  await nav("Assistant");
  await page.getByTestId("assistant-input").fill("Anything suspicious?");
  await page.getByTestId("assistant-send").click();
  await page.getByTestId("assistant-answer").first().waitFor();
  await settle();
  await shot(site, "12-dashboard-assistant");
  await nav("Receipts");
  await page.getByRole("button", { name: /Rewrite history as the operator/ }).click();
  await page.getByTestId("anchor-status").getByText(/Doesn’t match the chain/).waitFor();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await settle();
  await shot(page, "14-tamper-caught-by-blockchain");
} finally {
  await browser.close();
  server.close();
}
console.log(`saved ${saved.length} screenshots to docs/deck-images/: ${saved.sort().join(", ")}`);
