# Prototype audit: first-time user (Phase 1)

Audited 2026-12-08 against the hosted prototype as it stood at the midterm (commit `57543f7`), built with `npm run site:product` and driven in Chromium with Playwright at 1440×900 (desktop) and 390×844 (phone, touch). Baseline `npm run test:product-site`: every check passed except one (`accessibility (axe, serious/critical): Pass: wallet sheet`). Re-running axe on the same screen after the sheet finished animating found no violations, so the failure is a contrast check that fires while the sheet is still fading in. No console errors at either width.

My midterm reflection already flagged two problems, and the audit confirms both: the product got too wide to explain simply, and the demo wallet with several demo people confused people.

## Confusing spots

| # | Where | What a first-time user hits | Severity | Fix (Phase 3) |
| --- | --- | --- | --- | --- |
| A1 | First screen | You land inside a two-pane demo (a shop website and a phone) with no sentence saying what decID is, who it is for or who pays. The one explanatory line ("a simulated ID issuer, decID's contracts on a private test network…") is hidden below 1280 px and is jargon. | High | A real landing page: one-line promise, a three-step "how it works", who pays, pricing, and one "Start the 2-minute demo" button. |
| A2 | Walkthrough | Six steps that mix the beachhead (checkout, door) with a side quest (health records). The path is consumer-only; nothing shows the business signing up or paying. | High | Two short parts. **Part 1, as a customer:** get a Pass, check out, get into the venue, see a refusal. **Part 2, as a business:** sign up, run a test check, read the KPIs. Health moves to "More demos". |
| A3 | Add your ID | Two routes on the first screen ("Demo driver's licence" and "Simulated Identity Office"), and the licence route then offers two more people (Alex Sample, Jo Sample) with Jo preselected. The walkthrough says "Add Alex's ID", but nothing on this screen says which route to pick. | High | The guided path uses one button, "Use Alex's demo ID". The two routes stay available under "Other ways to add an ID". |
| A4 | Your details form | "Country: ZZ", "ID number: SYN-ALEX0001", "Synthetic people only" and an Alex / Sam / Custom switch read as developer test data. | Medium | Plain copy ("Demo person · made-up details"), with the country and number labelled as demo values. |
| A5 | "Try Sam, who is 16" | Reaching Sam means opening the person menu, picking "Add another person", choosing the issuer and then the Sam radio. The walkthrough button only switches to the phone. | High | The walkthrough step opens the phone with a one-tap "Switch to Sam (16, demo)" that creates Sam directly. |
| A6 | Person menu | The menu shows every Pass created (Alex, Sam, Jo, Jo…), and revoked Passes look like live people. | Medium | The menu label becomes "Demo person", and revoked Passes are marked "(revoked)". |
| A7 | Health record row | Every Pass shows "Add a health record" on its home screen, which pulls attention away from the age check. | Medium | Shown only after the health demo is opened from "More demos". |
| A8 | Business dashboard | You arrive as Neon Hall with a test key hint. There's no way to be a new business, choose a plan, get a key or see what it costs. | High | Merchant self-serve onboarding with plan, sandbox key, code snippet, test check, and a dashboard that shows the new business. |
| A9 | Dashboard KPIs | Only counts, outcomes and timing. There's no completion or drop-off figure, no pass rate and no fraud-caught figure, although these are the GTM KPIs. | Medium | An Analytics page computed from receipts and sessions only. |
| A10 | Pricing | Nowhere in the product. | Medium | A pricing section on the landing page and in onboarding, matching the P&L. |
| A11 | Growth | Nothing in the Pass encourages anyone to bring a friend or a venue, so the growth hacking section would have no feature to point to. | Medium | "Skip the ID line" invite QR in the Pass and a "No Pass yet?" QR on the door kiosk, both attributed in the venue's analytics without personal data. |

## Rough UI

| # | Where | Issue | Fix |
| --- | --- | --- | --- |
| R1 | Phone width | The scenario tabs shorten to one word ("Online", "Venue", "Health", "Business"), and the walkthrough scrolls sideways, so only 2 of 6 steps are visible and the next step is often off screen. | A compact "Step 2 of 7: …" bar with Next and Back at phone width. |
| R2 | Phone width, first run | The first step is "Add Alex's ID on the phone", but you start on the Website tab, so the instruction points at something you can't see. | The guided step switches to the right tab itself. |
| R3 | Desktop, phone frame | The Face ID row and its footnote are cut off at the bottom of the phone, and nothing hints that the phone scrolls. | Spacing at the bottom of the scroll area. |
| R4 | Wallet sheet (axe) | A contrast check fails while the sheet is still fading in. | Fade only the backdrop, so text is full contrast from the first frame, and the test waits for the sheet to settle. |

## Dead ends

| # | Where | Dead end | Fix |
| --- | --- | --- | --- |
| D1 | Door after "Do not admit" | No pointer to what to do next in the tour. | The walkthrough moves on to Part 2 automatically. |
| D2 | Dashboard after the tour | Every step is ticked and nothing invites you to try the business side. | Part 2 of the tour, plus an "Add decID to your business" button. |
| D3 | Revoked Pass | You can still pick a revoked Pass, and every request just fails. | The Pass shows "Revoked. Get a new Pass" with a button. |

## Console errors

None at desktop or phone width during the full flow (baseline test and this audit).

## Kept working (regression list for Phase 3)

The guided tour, checkout, the door with its match code, the under-21 refusal, the Pass from a test licence (one licence, one Pass), Face ID (simulated), the health demo, the outcome and timing charts, the three tamper attacks with restore, the busy night simulation, the Risk page, the assistant, Data & privacy, and the phone-width checkout.
