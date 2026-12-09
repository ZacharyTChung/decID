# Prototype changelog: midterm to final

**Live prototype:** https://zacharytchung.github.io/decID/ (GitHub Pages, rebuilt on every push to `main`). Useful deep links: `#demo` starts the guided demo, `#business` opens business sign-up, `#dashboard` opens the dashboard and `#pricing` jumps to pricing.

The midterm prototype proved the protocol worked: a Pass, a checkout, a door, a dashboard, receipts anchored on a blockchain, a tamper demo and a busy night simulation. My own reflection said what was wrong with it, which was that it had grown too wide to explain simply and that the demo wallet with several demo people confused anyone seeing it for the first time. The final version keeps everything that worked, cuts the story down to one guided path, and adds the business side of the company, so the prototype now shows how decID makes money and grows rather than only how the cryptography works.

## What a first-time visitor sees now

1. **A landing page** with the one-line promise ("Prove you're 21. Nothing else."), a three-step "how it works", two sourced "why now" facts and **pricing that matches the P&L exactly**. Prices live in one file, `src/lib/shared/pricing.json`, which both the P&L builder and the prototype read, and the automated test fails if the two ever disagree.
2. **One guided demo in two parts**, shown as seven numbered steps with a plain hint under them that says exactly what to tap next.
   - *As a customer:* get Alex's Pass, buy beer at Hopline, get into Neon Hall, try Sam (16).
   - *As a business:* sign up your business, run a test check, read your KPIs.

## New since the midterm

| Feature | What it does | Why it matters for the pitch |
| --- | --- | --- |
| **Merchant self-serve onboarding** | Name a business and choose online or venue. Pick a plan (Pay as you go, Compliance or Scale, priced from the P&L) with a live monthly estimate. Get a `dk_test_` sandbox API key and a copyable Node.js or cURL snippet using the real SDK call. Then run a test check that opens on the demo phone under the new business's name, and see it land in the dashboard. | Shows that a business can adopt decID in minutes without a sales call. That is the self-serve channel in the go-to-market plan. |
| **"Add decID to your checkout" install** | A Shopify-style (or WooCommerce) app install screen that lists what decID can do in the store and, more importantly, what it can't: no customer names, emails, addresses, payment details or ID data. Venues get a door-screen link instead. | Makes the platform partnership and the Shopify plugin on the roadmap concrete. |
| **Pricing on the landing page** | Three plans, the $1.00 issuance fee, "free for people" and "no ads", with a volume slider that picks the cheapest plan. | One set of numbers across the prototype, playbook, deck and P&L. |
| **Analytics (KPI) page on the business dashboard** | Checks completed, pass rate, completion and drop-off, median time to verify, fraud caught, new Passes from the growth loop, and this month's bill on the business's plan. It is computed from the check records only (status, outcome code, timestamps) by `src/lib/shared/analytics.ts`, with unit tests. | These are the same KPIs as the marketing plan, measured without breaking the "no personal data" promise. |
| **Growth loop in the Pass: "Skip the ID line together"** | After getting into Neon Hall, the Pass offers a shareable invite QR and link. The link carries a random code, never a name. "Demo: a friend opens it" runs a real issuance for the friend, and the venue's Analytics counts Passes per invite code, never who invited whom. | The product-built virality from Ryan Holiday's *Growth Hacker Marketing* that the playbook's growth section points to. |
| **Drop-off is real now** | Cancelling an unanswered checkout request, or walking away at the door, counts as drop-off. The busy night simulation now includes two walk-aways, so completion shows 90.9% instead of an implausible 100%. | Lets me talk about the completion advantage over ID uploads with a working metric. |

## Fixed from the first-time-user audit (`PROTOTYPE-AUDIT.md`)

| Audit item | Fix |
| --- | --- |
| A1 No explanation of what decID is, who it's for or who pays | Landing page with promise, how it works, who pays and pricing |
| A2 Six steps mixing the beachhead with health records | Seven steps in two parts: customer, then business. Health moved out of the tour and labelled "More demos · a later vertical" |
| A3 Two ID routes and two licence people on the first screen | One primary button, "Use Alex's demo ID"; the other routes sit under "Other ways to add an ID" |
| A4 "Country: ZZ", "ID number: SYN-…" read as test data | "Demo person. All details are made up."; the fields are labelled "(demo)" |
| A5 Reaching Sam took five hidden steps | Clicking "Try Sam, who is 16" creates Sam and switches the phone to him |
| A6 Revoked Passes looked like live people | The person menu marks them "(revoked)" |
| A7 Health record row on every Pass | Only shown once the health demo is opened |
| A8, A10 No way to be a new business, choose a plan or see the cost | Self-serve onboarding with plan, key, snippet, install and test check |
| A9 No completion, drop-off, pass-rate or fraud KPI | Analytics page |
| A11 Nothing for growth to point to | "Skip the ID line together" invite and venue attribution |
| R1, R2 Phone width: one-word tabs, tour scrolled sideways, first step pointed off screen | Compact "Step n of 7" bar with a Go button that switches to the right tab |
| R3 Phone content clipped at the bottom | Extra bottom spacing on the Pass home |
| R4 Accessibility failure on the wallet sheet | The sheets no longer fade their own content in (only the backdrop fades), so text is full contrast from the first frame. This fixed the one check that failed at the midterm baseline |
| D1, D2 No next step after the tour | Part 2 of the tour, and a closing hint pointing to the busy night, tamper tests and health demo |
| D3 A revoked Pass was a dead end | "Get a new Pass" button on a revoked Pass |
| Deep links | `#demo`, `#business`, `#dashboard`, `#door` and `#pricing` work on load and while the page is open |

## Kept working

The guided tour, Hopline checkout, the Neon Hall door with matching codes, the under-21 refusal, a Pass from a test licence (one licence, one Pass), simulated Face ID, the health demo, the outcome and timing charts, all three tamper attacks with restore, the busy night simulation, the Risk page, the compliance assistant and Data & privacy. All of these are still covered by `npm run test:product-site`.

## Evidence

| Suite | Result |
| --- | --- |
| `npm run test:product-site` (hosted prototype, Chromium) | **Passed: 87 checks**, up from 53 at the midterm (one of which failed then). New checks cover the landing page and pricing against the P&L, the invite loop, every onboarding step, the Analytics numbers after the busy night, the new business's bill, the seven-step tour, phone width and axe on every new screen |
| `npm run test:product` (full Next.js product, Chromium) | Passed. The shared components changed, so this proves the server product still works |
| `npm run test:app` | 178 passed (7 new pricing and analytics tests) |
| `npm run typecheck` | Clean |

## Files

- `site/product/app.tsx`: shell, landing route, the two-part tour, phone app.
- `site/product/landing.tsx`: landing page and pricing.
- `site/product/onboarding.tsx`: business sign-up, key and snippet, install, test check.
- `site/product/growth.tsx`: the invite sheet.
- `site/product/cloud.ts`: sandbox merchant, onboarding, drop-off, invites, KPIs, billing.
- `src/components/product/analytics.tsx`: the Analytics page.
- `src/lib/shared/analytics.ts`: KPI engine.
- `src/lib/shared/pricing.json` and `src/lib/shared/pricing.ts`: pricing.

## Dec 9 follow-up

- **Landing page: "See it in 70 seconds."** A click-to-play promo video (nothing loads until play is pressed) and links to the pitch deck (`deck/`) and the media page (`media/`). Checks: "landing: links to the pitch deck", "the promo video loads nothing until play is pressed", "play swaps in the promo video from media/" (87 checks in total).
- **Favicon.** The full page declares the decID mark as an inline icon, so browsers no longer request a missing `/favicon.ico` (it was a 404 on GitHub Pages).
