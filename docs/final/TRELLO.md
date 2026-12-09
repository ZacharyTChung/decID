# Trello board

**Board link:** https://trello.com/b/YbFHJeTH/decid (public; checked Dec 9, 2026). Lists: Sprint 1 to Sprint 6, Product Backlog, Testing and Done. **Sprint 5: Final project (Dec 8)** holds the 18 cards below, all done. **Sprint 6: Finish and submit (Dec 9)** holds the 8 cards for the final follow-up (deck, promo audio, podcast, focus group, legal checks, submission page, the pitch recording and the email).

**Card format:** every card's description has the user story, the acceptance criteria and a "Verified by" line naming the test or file that proves it.

## Sprint 5 cards (all done)

| # | Card | User story | Acceptance criteria | Test that proves it |
| --- | --- | --- | --- | --- |
| F1 | First-time user audit | As the founder, I want to watch the prototype through a stranger's eyes, so I fix what actually confuses people. | Every confusing spot, rough edge, dead end and console error is listed with a fix. | `docs/final/PROTOTYPE-AUDIT.md`; Playwright audit at 1440 px and 390 px |
| F2 | P&L model | As an investor, I want a P&L built from stated assumptions, so I can check the break-even and the ask myself. | Live formulas; every input blue with a source; 0 formula errors; break-even month, trough and ask computed; base and conservative scenarios. | `python3 docs/final/model/summarize_pnl.py` (LibreOffice recalculation, 0 errors in 8,516 formulas) |
| F3 | One set of numbers | As a reader, I want every document and the product to quote the same prices, so nothing contradicts. | Prices live in `pricing.json`, which both the P&L and the prototype read. | `test/unit/pricing-analytics.test.ts` ("matches the P&L summary"); `test:product-site` ("pricing matches the P&L summary") |
| F4 | Landing page and pricing | As a first-time visitor, I want to know what decID is, who pays and what it costs before the demo. | One-line promise; how it works; two sourced facts; three plans plus the issuance fee; "no ads". | `test:product-site`: "landing: …" checks and axe |
| F5 | Guided path, customer then business | As a first-time visitor, I want one clear path through the demo, so I understand it in two minutes. | Seven steps in two parts; a hint for the next step; a compact step bar at phone width; health moved to "More demos". | `test:product-site`: "tour: all four customer steps", "all seven steps done", "compact Step n of 7 bar" |
| F6 | One-tap demo people | As a first-time visitor, I want to start without choosing between ID routes and people. | "Use Alex's demo ID" button; the Sam step creates Sam; revoked Passes are labelled and offer "Get a new Pass". | `test:product-site`: "a revoked Pass offers Get a new Pass"; walkthrough Sam step in `scripts/deck-shots.ts` |
| F7 | Merchant onboarding | As a store owner, I want to sign up, pick a plan and get an API key myself, so I can try decID without a sales call. | Name and type; plan with an estimate from the P&L prices; `dk_test_` key; Node.js and cURL snippets; test check on the phone; lands in the dashboard. | `test:product-site`: "signup: …" checks (estimate $389.00 for 3,000 checks on Compliance; key format; real SDK call; nothing personal received) |
| F8 | Add decID to your checkout | As a Shopify merchant, I want to install decID like an app and see what it can't read. | Permission screen lists what decID can and can't do; install succeeds; venues get a door link. | `test:product-site`: "install: the Shopify-style permission screen lists what decID can't read" |
| F9 | Analytics (KPIs) | As a venue manager, I want pass rate, drop-off, time to verify and fraud caught, without anyone's personal data. | Computed from status, outcome code and timestamps only; bill on the plan; drop-off counts walk-aways. | `test/unit/pricing-analytics.test.ts`; `test:product-site`: "analytics: …" (completion 90.9% after two walk-aways, fraud ≥ 5, growth 1, bill format) |
| F10 | Growth loop: Skip the ID line together | As a guest who got in, I want to invite friends so they skip the ID line too; as the venue, I want to see how many Passes my door brought. | Invite QR and link with a random code; a friend's real Pass; the venue counts per code, not per person. | `test:product-site`: "growth: …" and "analytics: the venue sees one new Pass from its invites" |
| F11 | Accessibility and the sheet fix | As a user of assistive technology, I want every screen to pass WCAG 2.1 AA checks. | No serious or critical axe violations on any audited screen, including the wallet sheet that failed at the midterm. | `test:product-site`: every "accessibility (axe, serious/critical)" check |
| F12 | Hosting | As a judge, I want a link that just works. | GitHub Pages enabled; the deploy workflow passes; the live site boots, issues a Pass and opens onboarding. | Pages workflow run passing on `main`; live check with Playwright (recorded in `PROTOTYPE-CHANGELOG.md`) |
| F13 | Deck screenshots | As the presenter, I want sharp, current screenshots of every flow. | 23 images at 2x, with the midterm file names kept. | `npm run deck-shots` |
| F14 | A/B ads | As the marketer, I want two A/B testable ad pairs that change only the hook. | Instagram feed and story pair; LinkedIn pair; real screenshots; no fake social proof; a test plan with budget from the P&L. | `npm run ads`; `docs/final/ads/AB-TEST-PLAN.md` |
| F15 | Promo video | As a visitor to the website or a Kickstarter page, I want a 60 to 90 second video that shows the product working. | 16:9 and 9:16 cuts from real screen recordings; captions in the product's type; a voiceover script with timings; raw B-roll kept. | `npm run promo-video` (writes both MP4s, about 65 s each) |
| F16 | Pitch kit | As the presenter, I want talking points, a demo click path and a backup plan. | Per-slide points with numbers; a 90-second click path; a fallback recording; a Zoom checklist. | `docs/final/PITCH-RECORDING-GUIDE.md`, rehearsed against a timer |
| F17 | Podcast kit | As the guest, I want questions, follow-ups and answer notes, plus artwork. | Run of show with timings; 17 questions; thumbnail and title card. | `docs/final/PODCAST.md`; `docs/final/podcast/*.png` |
| F18 | Playbook | As the grader, I want one document with every rubric section. | 19 sections matching the rubric headings; images embedded; exported to .docx and checked. | `docs/final/PLAYBOOK.md`, `docs/final/decID-Playbook.docx` |

## Backlog (after the class, timed to the P&L)

| Card | When | Done when |
| --- | --- | --- |
| Close the $4.25M seed round | Month 1 (Jan 2027) | Funds in the bank |
| Security audit of the contracts and the app | Month 3 | Audit report with every high finding fixed and re-tested |
| Pilot with one online alcohol retailer | Month 4 | 30 days live; completion rate measured against their ID-upload baseline |
| LA venue pilot with the door kit | Month 6 | Three venues; pass-back alerts reviewed with door staff |
| SOC 2 Type I | Month 9 | Report issued |
| Native decID Pass app (Secure Enclave keys) | Months 7 to 12 | In TestFlight, then the App Store |
| Live with real mobile IDs | Months 9 to 13 | Apple Verify with Wallet and Google Wallet verifier registration approved; one real licence verified end to end |
| POS or delivery platform partnership | Month 13 | Signed, and listed in the partner's app marketplace |
| Later verticals (cannabis, vape, ticketing) | Month 19 | First paying merchant in a new vertical |
| SOC 2 Type II | Month 21 | Report issued |

## Sprint 6 cards (Dec 9)

| # | Card | Done when | Verified by |
| --- | --- | --- | --- |
| S6-1 | Final pitch deck built in the repo (web, PDF, PowerPoint) | 14 slides at /deck/ with presenter view; PDF and PPTX with notes; feedback changes on slides 6, 7, 9, 13 and 14 | `npm run deck:export` (no overflow, no console errors); `scripts/pages-check.ts` |
| S6-2 | Promo video: voiceover and original music | Both cuts play with an AI voiceover and generated music at −16 LUFS | ffmpeg EBU R128 (−16.0 LUFS); `scripts/pages-check.ts` decodes audio |
| S6-3 | Video podcast episode | 8 to 12 minutes, two AI voices, AI notice on the opening card, captions, cutaways | `npm run podcast` (11:09); drift ≤ 0.13 s; plays with audio live |
| S6-4 | Focus group update: research synthesis and persona panel | §6 has sourced findings with 3 charts, a labelled simulated panel and the next-round guide | `model/research_charts.py`; no survey or interview number in the playbook |
| S6-5 | Legal checks: trademark, domains and handles | USPTO searched directly with screenshots; RDAP for the domains; name and handles chosen | `docs/final/legal/` |
| S6-6 | Submission page and final playbook | /submission/, /media/ and /files/ live; playbook .docx and .pdf re-exported | `scripts/pages-check.ts` at 1440 and 390 px |
| S6-7 | Record the pitch presentation (5 to 10 min) | Unlisted YouTube link in the email and `site/pages/links.json` | Zach |
| S6-8 | Send the final submission email | Sent with the playbook and P&L attached | Zach |
