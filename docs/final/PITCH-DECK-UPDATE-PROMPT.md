# Lovable follow-up prompt: update the decID deck for the final pitch

> **Superseded (Dec 9, 2026).** The final deck was built in the repo instead of in Lovable: `site/deck/` (web deck at https://zacharytchung.github.io/decID/deck/, with `npm run deck`), exported to `docs/final/decID-Deck.pdf` and `docs/final/decID-Deck.pptx` (`npm run deck:export`). It follows this spec, with five changes from Professor Borquez's midterm feedback: slide 6 is titled as published research (not "what customers told us") and names the business interviews as the next step; slide 7 ties the SOM to channels; slide 9 compares published Veriff, Persona and Yoti prices; slide 13 is a founder slide ("Why I'm building this"); and slide 14 asks for one specific 60-day pilot with a target. The health-records line on the market slide was cut. This file is kept as the record of the original spec.

This is a **follow-up message for the existing Lovable deck project** (the one built from `docs/PITCH-DECK-PROMPT.md`). It keeps the midterm deck's style and grows it to **14 slides for a 5 to 10 minute fundraising competition pitch**. Every number comes from `docs/final/PNL-SUMMARY.md`, which is generated from the P&L workbook, so the deck, the playbook and the prototype's pricing page all agree.

## Before you paste

1. Download the screenshots from `docs/deck-images/` (on GitHub: open each file, then **Download raw file**). They were re-shot at 2x for the final version, so attach the new copies even for file names the deck already uses.
2. Download the three charts from `docs/final/charts/`.
3. Open your Lovable deck project and attach these **19 files** to one message, then paste the prompt below:
   - Screenshots: `01-prototype-overview.png`, `03-phone-pass-card.png`, `04-phone-consent-sheet.png`, `05-checkout-verified.png`, `06-door-ok-to-enter.png`, `07-phone-match-code.png`, `08-door-refused-underage.png`, `09-door-fraud-warning.png`, `10-dashboard-overview.png`, `14-tamper-caught-by-blockchain.png`, `15-landing-hero.png`, `16-pricing.png`, `18-onboarding-key.png`, `21-dashboard-analytics.png`, `22-phone-invite.png`, `02-phone-wallet-share-sheet.png`.
   - Charts: `revenue-vs-costs.png`, `cumulative-cash.png`, `revenue-mix.png`.
4. Fill in the brackets before sending: `[NAME]` (Zachary Chung), `[EMAIL]`, and `[MIDTERM FEEDBACK]` (paste Professor Borquez's comments, or delete that block if none were received). The prototype link is already filled in.

## How this deck answers the feedback

- **Midterm feedback from Professor Borquez** (deck, 112/125): rename the "What customers told us" slide until there is my own data (slide 6); add a slide on me and why I'm the person to build this (slide 13); make the ask specific, one delivery retailer and one bar for a 60-day pilot with a number (slide 14); add richer imagery (full-bleed product screenshots, a dark demo slide, an ID-card illustration). His other points are covered too: SOM tied to channels (slide 7), published competitor pricing (slide 9), and a narrower scope (health records cut from the deck).
- **My own feedback from the midterm reflection:** the product had become too wide to explain, and the demo confused people. This version tells one story, age checks for online alcohol and venues, and moves health records off the main slides (they are one line on the market slide, as a later vertical). The live demo follows the same guided path the prototype now has.
- **New for the final:** the business side. Pricing, go-to-market with customer acquisition cost, a P&L with break-even, and an ask with use of funds.

---

## Prompt (paste everything below this line, with the 19 files attached)

Update this deck for my **final fundraising pitch**. Keep the existing visual style exactly as it is: the colours, type, spacing, layout, transitions, presenter controls (arrow keys, the N key for notes, Present and PDF export) and the "one idea per slide, at most three short lines" rule. Change the deck to **exactly 14 slides** in the order below, replacing any old slides. I re-attached higher-resolution screenshots: **use the newly attached files wherever a file name matches**, and use the new screenshots and charts where listed. Never redraw, invent or alter the inside of any screenshot or chart. Crop, scale, round the corners (16 px) and add a soft shadow only.

Make `PROTOTYPE_URL = "https://zacharytchung.github.io/decID/"` a single constant used for every link and QR code. Speaker notes go on every slide, written to the timings given (total about 8 minutes 30 seconds).

### Slide 1. Title (0:20)
- "decID", tagline **"Prove you're 21. Nothing else."**, subtitle "Reusable, private age verification for alcohol sellers and venues."
- Visual: `15-landing-hero.png`, large, on the right.
- Footer: "[NAME] · Founder · USC · BUAD 301 Final".
- Notes: "Hi, I'm Zach. Every time you buy a drink or get into a bar, you hand a stranger your whole ID to prove one fact. decID lets you prove that one fact and nothing else."

### Slide 2. The problem (0:35)
- Headline: "To prove one fact, you hand over everything."
- Left, typographic: Name · Address · Birth date · ID number · Photo, all highlighted.
- Right, three stats with a tiny source line under each:
  - "~70,000 government ID photos exposed through a vendor handling Discord's age appeals" (Discord, Oct 2025)
  - "IDScan.net, an ID scanner used by venues, confirmed a breach of its cloud systems" (Sep 2026)
  - "Only 22 to 28% of people finished a government-ID upload" (Carnegie Mellon CyLab, USENIX Security 2026)
- Notes: "Businesses have to check age, and the usual way is to collect an ID photo. Those photos pile up and leak: Discord's vendor exposed about 70,000 of them, and this year a scanner company used by bars confirmed a breach. Customers hate it too. In a Carnegie Mellon field study, fewer than three in ten people finished an ID upload."

### Slide 3. Why now (0:30)
- Headline: "Checks are mandatory. Private checks just became possible."
- Horizontal timeline, five dots:
  - "Jun 2025: Supreme Court upholds Texas age verification (Free Speech Coalition v. Paxton)"
  - "Jul 2025: UK Online Safety Act age checks begin"
  - "Nov 2025: Apple adds passport-based Digital ID to Wallet"
  - "Jan 2027: California AB 1043 age signals take effect"
  - "Dec 2027: EU businesses must accept the EU digital identity wallet"
- Small line: "Driver's licences are in Apple Wallet in 16 states plus Puerto Rico, and browsers can now ask a phone's wallet for one fact."
- Notes: "Two things changed at once, and the law and the phone both point the same way. More places require age checks every year, and phones can now share a single fact from a government ID. decID sits right where those meet."

### Slide 4. The solution (0:35)
- Headline: "Verify once. Answer with one tap."
- Three steps left to right, each with a screenshot:
  1. `02-phone-wallet-share-sheet.png`: "Get a Pass once, from the ID already in your phone"
  2. `04-phone-consent-sheet.png`: "A business asks one question"
  3. `05-checkout-verified.png`: "It gets yes, plus a signed receipt. Never your ID."
- Notes: "You verify once and the Pass lives on your phone. A checkout asks one question, and you see exactly what they will and won't learn. The business gets a yes and a signed receipt, and it never stores anything personal, so there is nothing to breach."

### Slide 5. Demo: online and at the door (1:30, live)
- Headline: "Live demo."
- Left: `06-door-ok-to-enter.png` with `07-phone-match-code.png` overlapping its lower right corner. Caption: "Same 4-letter code on the door and the phone."
- Right, small: `08-door-refused-underage.png`, caption "Under 21? The door learns only 'Not old enough'."
- A QR code to `PROTOTYPE_URL`, labelled "Try it: no install."
- Notes: "Let me show you instead. [Live demo, 90 seconds: start the demo, use Alex's demo ID, buy beer at Hopline, scan the Neon Hall door and point out that the codes match, then switch to Sam who is 16 and get refused.] If the Wi-Fi fails, I play the recording."

### Slide 6. Validation (0:30)
- Headline: "People want the check. They don't want to hand over the ID."
- Three numbers:
  - "67% would be more comfortable sharing only confirmation they meet the age requirement" (Jumio Online Identity Study, 8,003 adults, Aug 2026)
  - "65% prefer to verify once and reuse it" (same study)
  - (survey tile; the built deck uses the published-stat fallback: "52% would abandon a purchase over a selfie or liveness check", LexisNexis UK, Jul 2025)
- Under it, one line: "Prototype: 83 automated end-to-end checks and 68 of 68 security attacks blocked."
- Notes: "The research says people support age checks but don't want to give up their ID. Two-thirds would rather share only the yes, and two-thirds want to verify once and reuse it, which is exactly the product. [If run: in my own survey of __ people, __% said they'd use it.]"

### Slide 7. Market (0:30)
- Headline: "A large market with a clear first wedge."
- Three nested circles:
  - **TAM $44.2B**: digital identity solutions (2025), 20% a year to $132B by 2031 (MarketsandMarkets)
  - **SAM about $5.4B**: age verification (2025), about 17% a year (Mordor Intelligence 2026)
  - **SOM $2.2M revenue in year 3**: US online alcohol sellers and 21+ venues, then cannabis, vape and ticketing
- Tiny line: "Later verticals include health clearances for schools (built in the prototype)."
- Notes: "Digital identity is a forty-four-billion-dollar market, and age verification alone is about five billion and growing seventeen percent a year. We start where a check is legally required at every sale, online alcohol and venues, and that gets us to about 2.2 million dollars of revenue in year three."

### Slide 8. Competition (0:30)
- Headline: "The only one that shares one fact and gives the business proof."
- A 2×2. X axis: "Shares one fact ← → Shares the whole ID". Y axis: "Business gets proof ↑ / No proof ↓".
  - **decID**: top left, the larger blue dot.
  - Bottom right: "ID upload + selfie (Persona, Veriff, Yoti)", "Bouncer looks at a plastic ID", "ID scanners (IDScan.net)".
  - Bottom middle: "TruAge (licence scan at the register)".
  - Bottom left: "Apple / Google Wallet ID", "k-ID AgeKey (reusable, online platforms)".
- Caption: "We build on wallet IDs. We add signed, independently checkable receipts and checks at the door."
- Notes: "Upload vendors take the whole ID. Wallet IDs and newer reusable credentials like k-ID's AgeKey share one fact, but they are built for online platforms and don't give a bar or a liquor store a record it can show a regulator. decID does both, and it works at the door."

### Slide 9. Business model (0:35)
- Headline: "Businesses pay. People never do. No ads, ever."
- Left: `16-pricing.png`, cropped to the three plan cards.
- Right, three short lines:
  - "Pay as you go $0.15 a check · Compliance $149/month + $0.08 · Scale $499/month + $0.05"
  - "$1.00 once when a check activates a new Pass"
  - "ID-upload checks cost $0.80 to $1.89 each" (Veriff pricing page, 2026)
- Small chart: `revenue-mix.png`.
- Notes: "The business pays per check, at a fraction of what upload vendors charge, and a compliance plan adds the auditor export, fraud alerts and the assistant. A one-time dollar covers the ID check behind a new Pass. People never pay, and because this is a privacy product we will never sell ads or data."

### Slide 10. Go-to-market (0:40)
- Headline: "Land where the law forces a check. Grow through the door."
- Left column, three steps: "1. Pilot: one online retailer, then LA bars" · "2. Channels: direct sales, then POS and delivery partners" · "3. Self-serve: sign up, key, test check in minutes", with `18-onboarding-key.png` small beside step 3.
- Right: `22-phone-invite.png` (phone) with the caption "Built-in growth loop: 'Skip the ID line together'".
- Bottom strip, three numbers: "Merchant CAC $2,311 (years 1 to 3)" · "LTV : CAC 8.1x (year 3)" · "Payback 4.6 months".
- Notes: "We start with online alcohol retailers and Los Angeles bars, where a check is required on every sale. Sales and POS partnerships bring merchants, and every venue door brings consumers: a guest without a Pass gets one from the door code, and the Pass invites friends to skip the line. A merchant costs us about 2,300 dollars to win and pays that back in under five months."

### Slide 11. Financials (0:45)
- Headline: "Break-even in month 43."
- Large: `revenue-vs-costs.png`.
- Right, five rows:
  - "Revenue: $1.00M (2028) → $2.21M (2029) → $5.34M (2031)"
  - "Run-rate ARR at month 36: $2.83M"
  - "Gross margin 83% in year 3"
  - "Break-even: month 43 (Jul 2030)"
  - "Cash trough: $3.31M"
- Notes: "Revenue reaches about one million in year two, 2.2 million in year three and 5.3 million in year five, with gross margins above eighty percent because a check costs us a fraction of a cent. We turn profitable in month 43, and the most cash we burn along the way is 3.3 million."

### Slide 12. Technology and moat (0:35)
- Headline: "Proof that even we can't rewrite."
- Two screenshots: `14-tamper-caught-by-blockchain.png` ("Receipts anchored on a blockchain catch an operator rewriting history") and `21-dashboard-analytics.png` ("KPIs from records with no personal data").
- Footer: "Open standards: W3C Verifiable Credentials · SD-JWT · ISO mobile licence · passkeys"
- Notes: "Every check produces a signed receipt chained to the one before it and anchored on a public blockchain, so a regulator can verify the record without trusting us, and we can't quietly edit it. It's built on open standards, the network of businesses and receipts compounds, and the analytics never touch personal data."

### Slide 13. Team (0:30)
- Headline: "Founder-led, built with AI, hiring to the plan."
- Left: "Zachary Chung, founder. USC dual degree in Computer Science (Viterbi) and Business Administration (Marshall). Undergraduate researcher, USC Networked Systems Lab. Indie iOS developer. Co-founder, CodeCanBridge (coding for students with special needs). Operations Chair, ACM at USC."
- Middle: "Built with Claude Code as my engineering partner: 178 unit tests, 83 end-to-end prototype checks, 68 of 68 attacks blocked."
- Right, hiring plan: "Month 1: founding engineer · Month 4: account executive · Month 7: iOS engineer, growth marketer · Year 2: partnerships, compliance counsel". Advisors: "Recruiting: a compliance advisor with alcohol beverage control experience, and an operator from an alcohol delivery or venue group".
- Notes: "I'm a USC junior studying computer science and business, a researcher in the Networked Systems Lab and an iOS developer. I built this with Claude Code as my engineering partner. The gaps are sales and compliance law, so the first hires are a founding engineer and an account executive, with compliance counsel in year two."

### Slide 14. The ask (0:30)
- Headline: **"Raising $4.25M seed."**
- Left: a simple donut chart, drawn as a native chart from these numbers (labels outside): Go-to-market 37% · Runway buffer 22% · Product and engineering 19% · G&A 10% · Cost of service 9% · Security and SOC 2 2% · Legal 1%.
- Right: "Gets us to break-even in month 43, with about 6 months of buffer" · "Pilots: one online retailer and three LA venues" · `cumulative-cash.png`, small.
- Footer: QR to `PROTOTYPE_URL` · [EMAIL] · "Prove you're 21. Nothing else."
- Notes: "We're raising 4.25 million dollars. That covers the 3.3 million cash trough plus about six months of buffer, and it carries us to break-even. Most of it goes to getting merchants and building the native Pass. I'm also looking for pilot partners, a delivery platform and three venues in LA. Prove you're 21, nothing else. Thank you."

### Final checks
- Exactly 14 slides, at most three short lines of body text on each, every screenshot and chart from the attached files and sharp on a projector.
- Every dollar figure must match the text above exactly: $4.25M, $3.31M, month 43, Jul 2030, $2.83M, $2.21M, $5.34M, $2,311, 8.1x, 4.6 months, 83%, $0.15, $0.08, $0.05, $149, $499, $1.00.
- Total speaker-note time is about 8 minutes 30 seconds.

---

## After Lovable finishes

- Present it once with the speaker notes and time yourself (target about 8 minutes 30 seconds, inside the 5 to 10 minute window).
- The deck link is https://zacharytchung.github.io/decID/deck/ (in `SUBMISSION.md` and `PLAYBOOK.md` §16).
- The talking points and the live demo click path are in `docs/final/PITCH-RECORDING-GUIDE.md`.
