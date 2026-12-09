/**
 * npm run test:product-site: the hosted decID prototype (site/product/dist), driven in Chromium.
 *
 *   phone   : Alex gets verified (real issuance + on-chain activation in the page)
 *   Hopline : checkout → phone shares "21+" → order confirmed; Hopline received no personal data
 *   door    : phone shares → kiosk shows the same match code as the phone
 *   Sam (16): refused at the door, "Not old enough"; the tour marks all steps done
 *   dashboard: outcome and timing charts, intact receipt chain; an insider edit is detected and
 *              undone; a simulated busy night (real flow) blocks the borrowed and revoked passes
 *   phone width: no horizontal scrolling, Business/Phone switcher works
 *   final project additions:
 *     landing : one-line promise, pricing that matches src/lib/shared/pricing.json and the P&L summary
 *     tour    : one guided path in two parts (customer, then business), seven steps
 *     growth  : "Skip the ID line" invite in the Pass; a friend joins; the venue's analytics counts it
 *     signup  : business, plan, sandbox key, snippet, Shopify-style install, test check, dashboard
 *     KPIs    : pass rate, completion and drop-off, median time, fraud caught, bill on the plan
 *
 * Also runs axe (WCAG 2.1 A/AA) and fails on console errors. Screenshots: .product-site-test/.
 */
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { chromium, type Browser, type Page } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const DIST = path.join(process.cwd(), "site", "product", "dist");
const SHOTS = path.join(process.cwd(), ".product-site-test");
mkdirSync(SHOTS, { recursive: true });
const failures: string[] = [];
const check = (ok: boolean, name: string) => {
  console.log(`${ok ? "✔" : "✘"} ${name}`);
  if (!ok) failures.push(name);
};
const errors: string[] = [];
const watch = (p: Page, label: string) => {
  p.on("pageerror", (e) => errors.push(`${label}: ${e.message}`));
  p.on("console", (m) => m.type() === "error" && errors.push(`${label}: ${m.text()}`));
};
async function audit(p: Page, label: string) {
  const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const serious = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  for (const v of serious) console.log(`    axe ${v.id} (${v.impact}): ${v.help} → ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
  check(serious.length === 0, `accessibility (axe, serious/critical): ${label}`);
}

const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".woff2": "font/woff2" };
const server = createServer((req, res) => {
  const url = (req.url ?? "/").split("?")[0]!;
  const name = url === "/" ? "local.html" : path.normalize(url).replace(/^([/\\.])+/, "");
  try {
    const body = readFileSync(path.join(DIST, name));
    res.writeHead(200, { "content-type": TYPES[path.extname(name)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;

let browser: Browser | undefined;
try {
  browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  watch(page, "desktop");
  const phone = page.getByTestId("phone");
  const started = Date.now();
  await page.goto(base);

  // Landing page and pricing (one set of numbers: pricing.json = P&L summary = this page)
  await page.getByRole("heading", { name: "Prove you’re 21. Nothing else." }).waitFor({ timeout: 30_000 });
  check(true, "landing: the one-line promise is the first thing a visitor sees");
  const pricing = JSON.parse(readFileSync(path.join(process.cwd(), "src", "lib", "shared", "pricing.json"), "utf8")) as { issuanceFee: number; plans: { id: string; name: string; monthly: number; perCheck: number }[] };
  let pricesOk = true;
  for (const pl of pricing.plans) {
    const t = await page.getByTestId(`plan-${pl.id}`).innerText();
    pricesOk &&= t.includes(`$${pl.monthly}`) && t.includes(`$${pl.perCheck.toFixed(2)}`);
  }
  check(pricesOk && (await page.getByTestId("pricing").innerText()).includes(`$${pricing.issuanceFee.toFixed(2)}`), "landing: pricing shows every plan, per-check fee and the issuance fee from pricing.json");
  const pnlFile = path.join(process.cwd(), "docs", "final", "model", "pnl-summary.json");
  if (existsSync(pnlFile)) {
    const pnl = JSON.parse(readFileSync(pnlFile, "utf8")) as { pricing: { issuanceFee: number; plans: { id: string; monthly: number; perCheck: number }[] } };
    check(JSON.stringify(pnl.pricing.plans.map((x) => [x.id, x.monthly, x.perCheck])) === JSON.stringify(pricing.plans.map((x) => [x.id, x.monthly, x.perCheck])) && pnl.pricing.issuanceFee === pricing.issuanceFee, "landing: pricing matches the P&L summary (docs/final/model/pnl-summary.json)");
  }
  check(/No ads/.test(await page.getByTestId("pricing").innerText()), "landing: says decID has no ads");
  check((await page.getByTestId("open-deck").getAttribute("href")) === "deck/", "landing: links to the pitch deck at deck/");
  check((await page.locator("video").count()) === 0 && (await page.getByTestId("play-promo").isVisible()), "landing: the promo video loads nothing until play is pressed");
  await page.screenshot({ path: path.join(SHOTS, "00-landing.png"), fullPage: true });
  await audit(page, "landing");
  // On Pages the video sits next to the prototype at media/; here the test serves the committed file.
  await page.route("**/media/decID-promo-1920x1080.mp4", (r) => r.fulfill({ path: path.join(process.cwd(), "docs", "final", "video", "decID-promo-1920x1080.mp4"), contentType: "video/mp4" }));
  await page.getByTestId("play-promo").click();
  check((await page.getByTestId("promo-video").getAttribute("src")) === "media/decID-promo-1920x1080.mp4", "landing: play swaps in the promo video from media/");
  await page.reload();
  await page.waitForSelector('[data-testid="start-demo"]');
  await page.getByTestId("start-demo").click();
  await phone.getByTestId("add-id").waitFor({ timeout: 30_000 });
  check(/Add your ID/.test(await page.getByTestId("tour-hint").innerText()), "tour: the first hint tells a new visitor exactly what to tap");
  check(true, `the page boots: in-page chain, contracts deployed, issuer keys created (${((Date.now() - started) / 1000).toFixed(1)} s)`);
  check(await page.evaluate(async () => (await document.fonts.load("14px 'Inter Variable'")).length > 0), "the fallback UI font (Inter) is embedded and loads");
  await page.screenshot({ path: path.join(SHOTS, "01-start.png") });
  await audit(page, "start");

  // Alex adds an ID
  await phone.getByTestId("add-id").click();
  await phone.getByRole("button", { name: /Simulated Identity Office/ }).click();
  check((await phone.locator("#pass-dob").inputValue()) === "1990-04-04", "Alex is the default demo person");
  await page.screenshot({ path: path.join(SHOTS, "02-details.png") });
  await audit(page, "add ID: details");
  await phone.getByTestId("verify-me").click();
  await phone.getByRole("group", { name: "decID Pass for Alex: 21+" }).waitFor({ timeout: 30_000 });
  await phone.getByTestId("pass-status").getByText(/^Active/).waitFor();
  check(true, "Alex's credential is issued and active on the registry");
  await page.screenshot({ path: path.join(SHOTS, "03-wallet.png") });

  // Hopline
  await page.getByTestId("verify-age").click();
  await page.getByRole("button", { name: "Open on the demo phone" }).click();
  await phone.getByRole("dialog").getByText("Requested").waitFor();
  await page.waitForTimeout(400); // let the sheet finish sliding in
  await page.screenshot({ path: path.join(SHOTS, "04-consent.png") });
  await audit(page, "consent sheet");
  await phone.getByTestId("share").click();
  await phone.getByText("Shared with Hopline").waitFor({ timeout: 15_000 });
  await page.getByTestId("age-verified").waitFor({ timeout: 15_000 });
  await page.getByRole("button", { name: "What Hopline received" }).click();
  const received = await page.getByLabel("What Hopline received").innerText();
  check(received.includes('"ageOver21": true') && received.includes('"valid": true'), "Hopline received { ageOver21: true } and a receipt whose signature verified");
  check(!/Alex|1990|SYN-|did:pkh|0x[0-9a-fA-F]{40}/.test(received), "…and nothing personal");
  await page.screenshot({ path: path.join(SHOTS, "05-hopline-verified.png") });
  await page.getByTestId("place-order").click();
  await page.getByText("Order confirmed").waitFor();
  check(true, "the order can be placed once age is verified");
  await phone.getByRole("button", { name: "Back to Hopline" }).click();

  // Neon Hall
  await page.getByRole("button", { name: "Venue entry" }).click();
  await page.getByRole("button", { name: "Scan with the demo phone" }).click();
  await page.screenshot({ path: path.join(SHOTS, "06-door-idle.png") });
  await phone.getByTestId("share").click();
  await page.getByText("OK to enter").waitFor({ timeout: 15_000 });
  const phoneCode = (await phone.getByTestId("match-code").innerText()).trim();
  const doorCode = (await page.getByTestId("door-match-code").innerText()).trim();
  check(phoneCode.length === 4 && phoneCode === doorCode, `door and phone show the same match code (${doorCode})`);
  await page.screenshot({ path: path.join(SHOTS, "07-door-ok.png") });
  await audit(page, "door: admitted");
  await page.getByRole("button", { name: "Codes match · next guest" }).click();
  // Growth loop: "Skip the ID line" invite from the Pass after getting in.
  await phone.getByTestId("invite-open").click();
  await phone.getByTestId("invite-sheet").waitFor();
  check(/decid\.example\/i\/[0-9A-F]{8}/.test(await phone.getByTestId("invite-code").innerText()), "growth: the Pass shows a shareable invite with a random code (no name in it)");
  await page.waitForTimeout(400);
  await audit(page, "growth: invite sheet");
  await phone.getByTestId("invite-simulate").click();
  await phone.getByTestId("invite-joined").getByText("1").waitFor({ timeout: 30_000 });
  check(true, "growth: a friend opens the invite and gets their own Pass (real issuance)");
  await page.screenshot({ path: path.join(SHOTS, "07b-invite.png") });
  await phone.getByRole("button", { name: "Done" }).click();

  // decID Health: Lakeside College asks one health fact; the Pass adds a demo clinic record and shares only that.
  await page.getByRole("navigation", { name: "Scenario" }).getByRole("button", { name: /Health check/ }).click();
  await page.getByTestId("health-ask").click();
  await phone.getByTestId("add-health").click();
  await phone.getByRole("dialog").getByText("Measles (MMR) immunity").waitFor();
  check(await phone.getByText(/Your health record, other vaccinations/).isVisible(), "health: the sheet asks for one fact and lists what is not shared");
  await page.waitForTimeout(500); // let the sheet finish sliding in
  await page.screenshot({ path: path.join(SHOTS, "07a-health-consent.png") });
  await audit(page, "health: consent");
  await phone.getByTestId("share").click();
  await page.getByTestId("health-status").getByText("Measles (MMR) immunity: confirmed").waitFor({ timeout: 15_000 });
  const got = await page.getByLabel("What Lakeside received").innerText();
  check(/"answer": true/.test(got) && !/tbScreen|flu|sports|Alex|19\d\d-/.test(got), "health: Lakeside received one verified yes, nothing else from the record");
  await phone.getByRole("button", { name: "Back to Lakeside College" }).click();
  await page.getByRole("navigation", { name: "Scenario" }).getByRole("button", { name: /Venue entry/ }).click();

  // Sam
  await phone.locator("#pass-person").selectOption("__new");
  await phone.getByRole("button", { name: /Simulated Identity Office/ }).click();
  await phone.getByRole("radio", { name: "Sam" }).click();
  await phone.getByTestId("verify-me").click();
  await phone.getByRole("group", { name: "decID Pass for Sam: Under 18" }).waitFor({ timeout: 30_000 });
  check((await phone.locator("#pass-person").evaluate((s: HTMLSelectElement) => s.selectedOptions[0]?.text)) === "Sam", "the person menu reads “Sam”");
  await page.getByRole("button", { name: "Scan with the demo phone" }).click({ timeout: 20_000 });
  await phone.getByText(/Your ID says you are not 21 or older/).waitFor();
  check(true, "the sheet warns Sam before sharing");
  await phone.getByTestId("share").click();
  await page.getByText("Do not admit").waitFor({ timeout: 15_000 });
  check(/not old enough/i.test(await page.getByTestId("door-reason").innerText()), "Sam is refused: “Not old enough”");
  await page.screenshot({ path: path.join(SHOTS, "08-door-refused.png") });
  await audit(page, "door: refused");

  // Jo (19) uses the licence in the phone's wallet (test wallet, test DMV)
  await phone.getByRole("button", { name: "Back to Neon Hall" }).click();
  await phone.locator("#pass-person").selectOption("__new");
  await phone.getByRole("button", { name: /Demo driver’s licence/ }).click();
  await phone.getByRole("button", { name: /Jo Sample/ }).click();
  await phone.getByTestId("use-test-licence").click();
  check(await phone.getByText(/Not shared: name, birth date, photo, address, licence number/).isVisible(), "the wallet sheet asks only for “Over 18” and “Over 21”");
  await page.screenshot({ path: path.join(SHOTS, "08a-wallet-sheet.png") });
  await audit(page, "Pass: wallet sheet");
  await phone.getByTestId("wallet-share").click();
  await phone.getByRole("group", { name: "decID Pass for Jo: 18+" }).waitFor({ timeout: 30_000 });
  check(await phone.getByTestId("pass-status").getByText(/^Active/).isVisible(), "Jo's Pass comes from the (test) licence: 18+, not 21+, active");
  // The same licence used again for another Pass: the first one is revoked (one licence, one Pass).
  await phone.locator("#pass-person").selectOption("__new");
  await phone.getByRole("button", { name: /Demo driver’s licence/ }).click();
  await phone.getByRole("button", { name: /Jo Sample/ }).click();
  await phone.getByTestId("use-test-licence").click();
  await phone.getByTestId("wallet-share").click();
  await phone.getByRole("group", { name: "decID Pass for Jo: 18+" }).waitFor({ timeout: 30_000 });
  await phone.locator("#pass-person").selectOption({ label: "Jo (revoked)" });
  await phone.getByTestId("pass-status").getByText(/^Revoked/).waitFor({ timeout: 10_000 });
  check(await phone.getByTestId("replace-pass").isVisible(), "a revoked Pass offers “Get a new Pass” (no dead end)");
  check(true, "one licence backs one Pass: making a second Pass with Jo's licence revoked the first");
  await phone.locator("#pass-person").selectOption({ label: "Jo" });
  await phone.getByRole("button", { name: /Face ID \/ fingerprint/ }).click();
  await phone.getByTestId("unlock-status").getByText("On").waitFor();
  check(true, "Face ID / fingerprint can be turned on for a Pass (simulated in the hosted prototype)");

  // Dashboard
  await page.getByRole("button", { name: "Business dashboard" }).click();
  check((await page.locator("[data-tour][data-done]").count()) === 4, "tour: all four customer steps are done");
  check(await page.getByRole("img", { name: /Passed: 1, Not old enough: 1/ }).isVisible(), "outcome chart: 1 passed, 1 not old enough");
  check(await page.getByRole("img", { name: /Median verification time \d+ ms over 2 checks/ }).isVisible(), "timing chart over 2 checks");
  await page.screenshot({ path: path.join(SHOTS, "09-dashboard.png"), fullPage: true });
  await audit(page, "dashboard: overview");
  await page.getByRole("region", { name: "Checks table" }).getByRole("row").nth(1).click();
  await page.getByRole("dialog").getByText("Signature valid").waitFor();
  check(true, "a check opens in a drawer with its verified receipt");
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOTS, "10-drawer.png") });
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();

  await page.getByRole("button", { name: "Receipts" }).click();
  await page.getByTestId("chain-status").getByText("Chain intact · 2 signed receipts").waitFor();
  await page.getByTestId("anchor-status").getByText("Anchored on-chain · 2 receipts").waitFor();
  check(true, "both receipts are anchored on-chain (ReceiptAnchor contract on the in-page chain)");

  // Attack 1: an insider edits a receipt without decID's key → the signature check catches it.
  await page.getByRole("button", { name: /Edit a receipt as an insider/ }).click();
  await page.getByTestId("chain-status").getByText(/Tampering detected at receipt 1: signature does not verify/).waitFor();
  check(true, "an insider's edit is caught by the signature check");
  await page.screenshot({ path: path.join(SHOTS, "11-tamper.png") });
  await page.getByRole("button", { name: "Restore the receipts" }).click();
  await page.getByTestId("chain-status").getByText("Chain intact · 2 signed receipts").waitFor();

  // Attack 2: the operator re-signs and re-chains history → signatures pass, the chain disagrees.
  await page.getByRole("button", { name: /Rewrite history as the operator/ }).click();
  await page.getByTestId("anchor-status").getByText(/Doesn’t match the chain: entry \d differs from the hash anchored on-chain/).waitFor();
  check(await page.getByTestId("chain-status").getByText("Chain intact · 2 signed receipts").isVisible(), "an operator rewrite passes every signature and link check…");
  check(true, "…and is caught only by the on-chain checkpoints");
  await page.screenshot({ path: path.join(SHOTS, "11b-operator-rewrite.png") });
  await page.getByRole("button", { name: "Restore the receipts" }).click();

  // Attack 3: the newest receipt is deleted → a shorter chain is valid, the anchored count is not.
  await page.getByRole("button", { name: /Delete the newest receipt/ }).click();
  await page.getByTestId("anchor-status").getByText(/entries were removed: 2 were anchored on-chain, 1 remain/).waitFor();
  check(await page.getByTestId("chain-status").getByText("Chain intact · 1 signed receipt").isVisible(), "a truncated chain still passes the signature check…");
  check(true, "…and is caught only by the anchored count");
  await page.getByRole("button", { name: "Restore the receipts" }).click();
  await page.getByTestId("anchor-status").getByText("Anchored on-chain · 2 receipts").waitFor();
  check(true, "restoring the receipts makes both checks pass again");

  await page.getByTestId("run-night").click();
  await page.getByTestId("run-night").getByText("Simulate a busy night").waitFor({ timeout: 120_000 });
  const log = await page.getByTestId("night-log").innerText();
  check(/Borrowed credential: refused · credential belongs to someone else/.test(log), "busy night: the borrowed credential is refused");
  check(/Revoked Pass: refused · credential revoked/.test(log), "busy night: the revoked Pass is refused");
  check((log.match(/admitted ·/g) ?? []).length >= 8 && (log.match(/not old enough/g) ?? []).length >= 2, "busy night: adults admitted, under-21 guests refused");
  check(/Same Pass again: admitted · flagged as pass-back/.test(log) && (log.match(/Fake Pass \d: refused/g) ?? []).length === 3, "busy night: a Pass handed back and three fake Passes");
  await page.getByTestId("chain-status").getByText("Chain intact · 20 signed receipts").waitFor();
  await page.getByTestId("anchor-status").getByText("Anchored on-chain · 20 receipts").waitFor();
  check(true, "20 receipts, chain intact and all anchored on-chain");
  // Fraud signals
  await page.getByRole("button", { name: "Risk" }).click();
  const kinds = await page.getByTestId("risk-alert").evaluateAll((els) => els.map((e) => e.getAttribute("data-kind")));
  check(["pass_reuse", "forgery_probing", "borrowed_pass", "revoked_pass"].every((k) => kinds.includes(k)), `Risk page: pass-back, forgery probing, borrowed and revoked Passes flagged (${kinds.join(", ")})`);
  await page.screenshot({ path: path.join(SHOTS, "12a-risk.png"), fullPage: true });
  await audit(page, "dashboard: risk");
  // Compliance assistant
  await page.getByRole("button", { name: "Assistant" }).click();
  await page.getByTestId("assistant-input").fill("Anything suspicious?");
  await page.getByTestId("assistant-send").click();
  const answer = await page.getByTestId("assistant-answer").first().innerText();
  check(/Forged credentials being tried/.test(answer) && /receipt #\d+/.test(answer), "assistant: names the forgery probing and cites receipts");
  await page.getByTestId("assistant-suggestion").filter({ hasText: "Write this week’s compliance report" }).click();
  await page.getByTestId("assistant-answer").nth(1).waitFor();
  check(/5\. Personal data held: none/.test(await page.getByTestId("assistant-answer").nth(1).innerText()), "assistant: writes a compliance report from the records");
  await page.screenshot({ path: path.join(SHOTS, "12b-assistant.png"), fullPage: true });
  await audit(page, "dashboard: assistant");
  await page.getByRole("button", { name: "Overview" }).click();
  await page.screenshot({ path: path.join(SHOTS, "12-dashboard-night.png"), fullPage: true });
  await page.getByRole("button", { name: "Data & privacy" }).click();
  await audit(page, "dashboard: data & privacy");

  // KPIs on Neon Hall after the busy night (walk-aways, fraud, the invite).
  await page.getByRole("navigation", { name: "Dashboard" }).getByRole("button", { name: "Analytics" }).click();
  const completion = await page.getByTestId("kpi-completion").innerText();
  check(/^\d+(\.\d)?%$/.test(completion) && completion !== "100%", `analytics: completion below 100% because two guests walked away (${completion})`);
  check((await page.getByTestId("kpi-dropoff").innerText()).trim().endsWith("2"), "analytics: drop-off counts the two walk-aways");
  check(Number((await page.getByTestId("kpi-fraud").innerText()).trim().split(/\s+/).pop()) >= 5, "analytics: fraud caught counts the fake, borrowed and revoked Passes");
  check((await page.getByTestId("kpi-growth").innerText()).trim() === "1", "analytics: the venue sees one new Pass from its invites, without knowing who invited whom");
  check(/^\$[\d,]+\.\d\d$/.test((await page.getByTestId("bill-estimate").innerText()).trim()), "analytics: this month's bill on the venue's plan");
  await page.screenshot({ path: path.join(SHOTS, "12c-analytics.png"), fullPage: true });
  await audit(page, "dashboard: analytics");

  // Business self-serve onboarding
  await page.locator('[data-tour="signup"]').click();
  await page.locator("#biz-name").fill("Corner Cellar");
  await audit(page, "signup: business");
  await page.getByTestId("onb-next-details").click();
  await page.getByTestId("onb-plan-compliance").click();
  check(/\$389\.00 a month on Compliance/.test(await page.getByTestId("onb-estimate").innerText()), "signup: plan estimate uses the P&L pricing (3,000 checks on Compliance = $389.00)");
  await audit(page, "signup: plan");
  await page.getByTestId("onb-next-plan").click();
  const apiKey = (await page.getByTestId("onb-api-key").innerText()).trim();
  check(/^dk_test_[0-9a-f]{24}$/.test(apiKey), "signup: a sandbox API key is issued (dk_test_…)");
  check(/createVerification\(\{ policy: "age_over_21"/.test(await page.getByTestId("onb-snippet").innerText()), "signup: the integration snippet uses the real SDK call");
  await page.screenshot({ path: path.join(SHOTS, "15-signup-key.png") });
  await audit(page, "signup: key");
  await page.getByTestId("onb-next-key").click();
  await page.getByTestId("onb-platform-shopify").click();
  check(/won’t be able to[\s\S]*customer names/i.test(await page.getByTestId("onb-permissions").innerText()), "install: the Shopify-style permission screen lists what decID can't read");
  await page.screenshot({ path: path.join(SHOTS, "16-install.png") });
  await page.getByTestId("onb-install").click();
  await page.getByTestId("onb-installed").waitFor();
  await page.getByTestId("onb-next-install").click();
  await page.getByTestId("onb-run-test").click();
  await phone.locator("#consent-title").getByText("Corner Cellar").waitFor({ timeout: 30_000 });
  check(true, "signup: the test check opens on the phone, named after the new business");
  await page.waitForTimeout(400);
  await phone.getByTestId("share").click();
  await page.getByTestId("onb-test-result").getByText(/Test check passed/).waitFor({ timeout: 15_000 });
  const got2 = await page.getByLabel("What Corner Cellar received").innerText();
  check(got2.includes('"ageOver21": true') && !/Alex|1990|did:pkh|0x[0-9a-fA-F]{40}/.test(got2), "signup: the test check passes and the business receives nothing personal");
  await page.screenshot({ path: path.join(SHOTS, "17-signup-test.png") });
  await phone.getByRole("button", { name: "Back to Corner Cellar" }).click();
  await page.getByTestId("onb-dashboard").click();
  await page.getByTestId("kpi-pass-rate").getByText("100%").waitFor();
  check((await page.getByTestId("kpi-completed").innerText()).trim() === "1", "dashboard: the new business's Analytics shows its test check");
  // Alex's Pass already made its first check at Hopline, so Corner Cellar pays no issuance fee for it.
  check((await page.getByTestId("bill-estimate").innerText()).trim() === "$149.08", "dashboard: bill on the Compliance plan = $149 + 1 check × $0.08 (no new Pass, so no issuance fee)");
  await page.screenshot({ path: path.join(SHOTS, "18-signup-analytics.png"), fullPage: true });
  check((await page.locator("[data-tour][data-done]").count()) === 7, "tour: all seven steps done (customer, then business)");
  check((await page.locator("#biz-merchant").innerText()).includes("Corner Cellar"), "dashboard: the new business appears in the business menu");

  // Phone width
  const mobile = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  watch(mobile, "mobile");
  await mobile.goto(base);
  await mobile.getByTestId("start-demo").waitFor({ timeout: 30_000 });
  const landingOverflow = await mobile.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(landingOverflow <= 0, `phone width: landing page has no horizontal scrolling (overflow ${landingOverflow}px)`);
  await mobile.getByTestId("start-demo").click();
  await mobile.getByTestId("verify-age").waitFor({ timeout: 30_000 });
  check(await mobile.getByTestId("tour-compact").isVisible(), "phone width: the tour is a compact “Step n of 7” bar with a Go button");
  const overflow = await mobile.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  check(overflow <= 0, `no horizontal scrolling at phone width (overflow ${overflow}px)`);
  await mobile.getByRole("tab", { name: "Phone" }).click();
  const mp = mobile.getByTestId("phone");
  await mp.getByTestId("add-id").click();
  await mp.getByRole("button", { name: /Simulated Identity Office/ }).click();
  await mp.getByTestId("verify-me").click();
  await mp.getByTestId("pass-status").getByText(/^Active/).waitFor({ timeout: 30_000 });
  await mobile.getByRole("tab", { name: "Website" }).click();
  await mobile.getByTestId("verify-age").click();
  await mobile.getByRole("button", { name: "Open on the demo phone" }).click();
  await mp.getByTestId("share").click();
  await mp.getByRole("button", { name: "Back to Hopline" }).click();
  await mobile.getByTestId("age-verified").waitFor();
  check(true, "phone width: the whole checkout works with the Website / Phone switcher");
  // Ignore elements inside horizontal scrollers (they are meant to scroll).
  const offscreen = await mobile.evaluate(() =>
    Array.from(document.querySelectorAll("button, h1, h2")).filter((e) => {
      for (let p = e.parentElement; p; p = p.parentElement) if (["auto", "scroll"].includes(getComputedStyle(p).overflowX)) return false;
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.right > window.innerWidth + 1;
    }).length,
  );
  check(offscreen === 0, `phone width: nothing pushed off screen (${offscreen} element(s))`);
  await mobile.screenshot({ path: path.join(SHOTS, "13-mobile.png") });
  await mobile.evaluate(() => window.scrollTo(0, 0));
  await mobile.getByRole("tab", { name: "Phone" }).click();
  await mobile.screenshot({ path: path.join(SHOTS, "14-mobile-phone.png") });
  await audit(mobile, "phone width");
} catch (e) {
  failures.push(`crashed: ${(e as Error).message.split("\n")[0]}`);
  console.error(e);
  for (const [i, p] of (browser?.contexts().flatMap((c) => c.pages()) ?? []).entries()) await p.screenshot({ path: path.join(SHOTS, `failure-${i}.png`) }).catch(() => undefined);
} finally {
  await browser?.close();
  server.close();
}
check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 4).join(" | ")}` : ""}`);
console.log(failures.length ? `\n✘ HOSTED PROTOTYPE TEST FAILED: ${failures.length} check(s)` : "\n✔ HOSTED PROTOTYPE TEST PASSED (screenshots in .product-site-test/)");
process.exit(failures.length ? 1 : 0);
