---
title: "decID Technology Playbook"
subtitle: "Prove you're 21. Nothing else."
author: "Zachary Chung · BUAD 301 Technology Entrepreneurship · Dr. Anthony Borquez · 6pm"
date: "December 2026"
---

# decID Technology Playbook

**Prove you're 21. Nothing else.**

Zachary Chung, founder · BUAD 301 Technology Entrepreneurship, USC · Dr. Anthony Borquez · 6pm · December 2026

| | |
| --- | --- |
| Live prototype | https://zacharytchung.github.io/decID/ |
| Source code | https://github.com/ZacharyTChung/decID |
| P&L workbook | `decID-PnL.xlsx` (attached; also https://zacharytchung.github.io/decID/files/) |
| Pitch deck | https://zacharytchung.github.io/decID/deck/ (PDF and PowerPoint in https://zacharytchung.github.io/decID/files/) |
| Trello board | https://trello.com/b/YbFHJeTH/decid |
| Promo video · Podcast · A/B ads | https://zacharytchung.github.io/decID/media/ |
| Every deliverable, including the pitch video | https://zacharytchung.github.io/decID/submission/ |

Everything in the prototype uses demo data: the people are made up, the ID issuer is simulated and the blockchain runs privately inside the page. Every market figure and benchmark below has a source in §19. Where a number is my own assumption, I say so and explain the reasoning.

---

## 1. High Level Overview

decID is reusable, privacy-preserving age verification. A person gets verified once, from the driver's licence already in Apple or Google Wallet or through a trusted issuer, into **decID Pass** on their phone. After that, any online shop, delivery driver or venue door can ask one question, "are you 21 or older?", and get a signed yes or no. The business never receives a name, birth date, address, ID number or photo, so it has nothing to store and nothing to leak, and it gets a signed compliance receipt that a regulator can check without trusting decID or the business.

The problem is that age checks are now mandatory in more places every year, and the usual way to comply is to collect a photo of someone's ID. Those photos pile up and get breached. About 70,000 government ID photos were exposed through a vendor handling Discord's age appeals in October 2025, and in September 2026 IDScan.net, a scanner used by bars and dispensaries, confirmed that its cloud systems were breached. Customers dislike the process too: in a 1,635-person Carnegie Mellon field experiment, only 22 to 28% of people finished a government-ID upload, while 99% finished a checkbox.

decID's first market is the one where a check is legally required on every sale: **online alcohol retailers and delivery, then bars, clubs and venues**, with cannabis, vape and ticketing as later verticals. Businesses pay per completed check ($0.15 on Pay as you go, or $0.08 or $0.05 on the monthly Compliance and Scale plans) plus a one-time $1.00 when their check activates a new Pass. People never pay, and decID will never run ads or sell data, because that would contradict the whole promise.

The prototype works end to end today, and every automated test passes. My P&L model breaks even in **month 43 (July 2030)**, reaches **$2.21M of revenue in year 3** and **$5.34M in year 5**, and needs a **$4.25M seed round** to cover a $3.31M cash trough plus about six months of buffer.

---

## 2. Overview and Industry Research

### What changed since the midterm

**Midterm feedback from Professor Borquez.** He ran the demo end to end and called narrowing identity down to one sharp problem "excellent product thinking". His points for the final, and where each one is addressed:

| His point | What changed | Where |
| --- | --- | --- |
| Customer feedback: every number came from someone else's study; no conversations yet with a bartender, store owner or delivery operator, and nothing showing a business would pay to prove a check | The research is now labelled as published research everywhere, with business-side sources added. A simulated persona panel, clearly marked as not data, sharpened the questions. The interview guide now opens with his question, "If a regulator asked you to prove you checked a customer last Friday, what would you show?", and the interviews come before the survey. The real interviews are still to do, and I say so | §6; deck slide 6 |
| Industry research: tie the SOM's merchant counts to a channel | The SOM now comes from the P&L's channel model: 608 merchants won in years 1 to 3 (288 through POS and delivery partners, 222 through direct sales, about 100 through LinkedIn ads and trade shows), about 460 active at the end of year 3 | §2, §14; deck slide 7 |
| Industry research: replace my "$1 or more" estimate with published Persona, Veriff or Yoti pricing | Veriff $0.80 to $1.89 a check (pricing page), Persona $1 a check after 500 (startup program), Yoti £1.80 to £2.50 (UK G-Cloud) | §3, §12; deck slide 9 |
| Legal: finish the domain and handle check, choose the name and handles, and search the USPTO site directly | USPTO search run on tmsearch.uspto.gov with screenshots; RDAP lookups for the domains; decidpass.com and @decidpass chosen | §11 |
| Prototype: the prompt log summarised the first and most important prompt | The prompts appendix now has the original final-project brief and the follow-up brief word for word | §10 |
| Deck: rename "What customers told us" until there is my own data; add a founder slide; make the ask specific (one delivery retailer and one bar, a 60-day pilot, a number); add richer imagery | All four done: slide 6 is "Published research, not yet my own interviews"; slide 13 is "Why I'm building this"; slide 14 asks for one online alcohol retailer and one LA bar for 60 days, targeting 2,000 verified checks and 85% completion; full-bleed product screenshots, a dark demo slide and an ID-card illustration | §16; `decID-Deck.pdf` |
| Next steps: interview five to eight businesses, cut the scope, find one pilot partner | Scope is cut to alcohol online and at the door (health records left the deck and the story). The interviews and the pilot are the first two items on the roadmap; neither has happened yet | §6, §8 |

My own reflection on the midterm said two things were wrong. The product had become too wide to explain in a sentence, and the demo wallet with several demo people confused anyone seeing it for the first time. This final version answers both. The story is now only age checks for alcohol online and at the door, with health records moved to a "later vertical". The prototype got a first-time-user audit and one guided path (§10). I also refreshed every market statistic that might be stale as of December 2026, replaced a secondary market-size source with primary research firms, and built the business side the midterm didn't have: pricing, a go-to-market plan with acquisition costs, and a P&L.

| Midterm statement | Updated for the final | Why |
| --- | --- | --- |
| SAM ≈ $1.8B (age-verification software, Marketintelo) | **About $5.4B in 2025, growing about 17% a year** (Mordor Intelligence, 2026). Estimates range widely by definition: Liminal puts age assurance at $5.7B growing to $10.4B by 2029 | Marketintelo is a secondary source; Mordor and Liminal are primary research firms with consistent scopes |
| SOM ≈ $2.4M ARR in three years, from a bottom-up estimate | **$2.21M of revenue in year 3, with a $2.83M run rate at month 36**, from the P&L | The P&L is now the single source of truth, and it explains the gap (§14) |
| Breaches: Discord (Oct 2025) and Tea (Jul 2025) | Adds **IDScan.net (Sep 2026)**, an ID scanner used by venues, whose cloud breach the company confirmed | It is the closest possible example to decID's own customers |
| Consumer research: Fortune (2026), LexisNexis UK (2025), YouGov (2022) | Adds the **Jumio 2026 study** (8,003 adults) and the **Carnegie Mellon 2026 field experiment**, which measured real completion rates | Newer, larger and closer to the behaviour that matters |
| Mobile IDs in Apple and Google Wallet "in several states" | **Apple Wallet in 16 states plus Puerto Rico** as of December 2026, Apple's passport-based Digital ID since November 2025, and the Digital Credentials API in Chrome 141 and Safari 26 | Exact current counts |

### The industry

decID sits where two markets meet. **Digital identity** is the broad market: MarketsandMarkets puts it at $44.2B in 2025 growing at 20% a year to $132.1B by 2031, and other firms put the 2025 base anywhere from about $28B (Frost & Sullivan) to $51B (Juniper), depending on scope. **Age verification and age assurance** is the narrower market decID competes in directly. The broad definitions cluster around 16 to 18% annual growth: Mordor Intelligence estimates $5.37B in 2025 growing to $13.37B by 2031.

The first customer segment is **US online alcohol**. IBISWorld sizes US online beer, wine and liquor sales at $4.4B for 2026. IWSR expects online to hold about 3.5% of global alcohol value, growing to 3.8% by 2029, and its latest US figures (2024) show online at 3.2% of US alcohol in 2022, rising to a forecast 3.9% by 2027, with wine making up 45% of online sales. Direct-to-consumer wine shipping fell in 2025, by 15% in volume and 6% in value (Sovos ShipCompliant, January 2026), which is a reminder that decID's growth should come from venues and new verticals rather than assuming online alcohol grows on its own. The second segment is **venues**: the Census counts 40,835 US drinking places (NAICS 722410, 2023), and IBISWorld counts 69,587 bars and nightclubs in 2025.

### Market size

| Layer | Definition | Size | Source |
| --- | --- | --- | --- |
| **TAM** | Global digital identity solutions | **$44.2B (2025) → $132.1B (2031), 20% CAGR** | MarketsandMarkets, 2025/2026 |
| **SAM** | Age verification and age assurance | **About $5.4B (2025), about 17% CAGR** | Mordor Intelligence, 2026 (Liminal: $5.7B → $10.4B by 2029) |
| **SOM** | US online alcohol sellers and 21+ venues, then cannabis, vape and ticketing | **$2.21M revenue in year 3; $2.83M run-rate ARR at month 36; 463 merchants** | decID P&L (§14) |

### Why now

Three trends are arriving at the same time.

- **The law requires more checks.** The US Supreme Court upheld Texas's age-verification law in *Free Speech Coalition v. Paxton* (June 2025). About 27 states now have adult-site age laws (secondary trackers). The UK's Online Safety Act checks began in July 2025, Australia's under-16 social media rule took effect in December 2025, and app-store age laws are rolling in: Texas SB 2420 (in effect since June 2026), California AB 1043 (January 2027), and Utah and Louisiana in 2027. US states that allow alcohol delivery already require a check at sale and at delivery.
- **The way businesses comply is breaking.** Every ID upload creates a stockpile someone has to protect, and the breaches above show how often they don't.
- **The technology to do it privately just shipped.** Licences are in Apple Wallet in 16 states plus Puerto Rico, Apple added a passport-based Digital ID in November 2025, Google Wallet supports zero-knowledge age proofs, and Chrome 141 and Safari 26 let a website ask a phone's wallet for a single fact. decID uses that standard (ISO 18013-7 over the Digital Credentials API) to create a Pass from the licence already on the phone.

### Customer evidence from published research

- People want age checks but don't want to hand over the ID. In Jumio's 2026 study of 8,003 adults, **67% would be more comfortable sharing only confirmation that they meet the age requirement**, and **65% prefer to verify once and reuse it**, which is exactly what decID does.
- **79%** of Americans worry about privacy and data security when verifying their age (All About Cookies survey reported by Fortune, March 2026), and in a September 2026 follow-up, 72% said they don't trust the companies verifying their age.
- **52%** of UK adults would abandon an online purchase if asked for a selfie or liveness check (LexisNexis Risk Solutions, July 2025).
- **Only 22 to 28%** finished a government-ID upload in Carnegie Mellon's field experiment, compared with 99% for a checkbox (USENIX Security 2026). For an online liquor store, that drop-off is lost revenue on every checkout.

My own survey and interviews are in §6.

---

## 3. Competitive Analysis

decID doesn't try to replace identity-proofing vendors or phone wallets. It reuses their one-time verification so that the frequent part, the *checks*, stops moving personal data, and it adds the record a business needs.

| Competitor | How it works | Pricing (public where known) | Where decID is different |
| --- | --- | --- | --- |
| **Persona, Veriff, Jumio, Onfido, Yoti** (ID upload and selfie) | A document photo plus a face match at each check | Veriff: $0.80, $1.39 or $1.89 per verification with monthly minimums; Persona is not public (raised $200M at a $2B valuation, April 2025) | Each check moves an ID image to a vendor, which is the honeypot behind the Discord leak. decID shares one fact, at a fraction of the price, and these vendors could become decID *issuers* |
| **Facial age estimation** (Yoti, Privately, Incode) | A model guesses age from a selfie | Not public | Probabilistic and weakest near the 21 threshold; needs a camera every time |
| **AgeChecker.net** | Online age verification app for Shopify and BigCommerce | $25 a month plus $0.50 per accepted check | Data-based or ID-upload checks with no reusable credential and nothing for the door |
| **TruAge** (NACS, convenience stores) | The cashier scans a licence or a TruAge mobile ID; four fields become a token in the store's transaction log | Free to retailers; now reaches about 75% of the convenience market through NCR Voyix | Built for the register. The licence scan still reads the birth date and licence number, and it isn't built for online checkout or club doors |
| **ID scanners** (IDScan.net, Intellicheck) | Door staff scan the licence barcode | IDScan VeriScan $33 a month per device; Intellicheck about $1.47 a check at volume | They read and often store the whole licence. IDScan's 2026 breach is the risk in one sentence |
| **Apple and Google Wallet IDs** | ISO mobile licences with selective disclosure; Apple's Verify with Wallet lists alcohol ordering as an approved use | Free to developers, with an entitlement | Great for people, but the business gets an answer and no record it can show a regulator, and coverage varies by state and phone. decID builds on them: a Pass can be created from the wallet licence |
| **k-ID AgeKey / OpenAge** | A free, reusable age credential built on passkeys, launched November 2025; more than 5 million uses in testing | Free for users | The closest competitor to decID Pass, built for online platforms (Discord uses k-ID). decID's difference is the business side: signed, independently checkable receipts, fraud signals at the door, and match codes for in-person checks |

**Positioning.** The table sorts into a simple 2×2. On one axis, does the business learn one fact or the whole ID? On the other, does the business get proof it can show a regulator? ID uploads and scanners share the whole ID and give weak proof. Wallet IDs and AgeKey share one fact but give no business record. decID is the only option in the corner that shares one fact *and* gives proof, online and at the door.

**Biggest competitive threat.** Apple and Google could add receipts and dashboards themselves, since they own the wallets. My answer is to be the neutral layer that works across both wallets and every issuer, with receipts anchored on a public blockchain so no single company (including decID) controls the record. If the platforms do move, decID becomes the compliance layer on top of their signals rather than a competitor to them.

---

## 4. SWOT (updated)

| **Strengths** | **Weaknesses** |
| --- | --- |
| Shares one fact instead of the whole ID, so the business has nothing to breach. | Two-sided cold start: businesses want customers with Passes, and customers want places that accept them. The door QR and the invite loop (§13) are built to break it. |
| Signed receipts anchored on a blockchain, so a regulator can verify the record without trusting decID. Shown working in the prototype. | Solo founder, with no sales or compliance-law experience yet. The hiring plan fills these first (§5). |
| One Pass for online checkout, delivery and the door, with match codes and fraud signals. | No real issuer or wallet-verifier registration yet: the prototype uses a simulated issuer and a test DMV. |
| **New:** self-serve onboarding and pricing that match the P&L, so a business can start without a sales call. | Not independently audited yet. A security audit is the first use of funds (month 3). |
| **New:** KPIs computed without personal data, which keeps the promise even in analytics. | **New:** the P&L depends on assumptions I haven't validated with customers yet, especially checks per merchant and pass-rate economics. |
| Working prototype with 178 unit tests, an 87-check end-to-end browser test and 68 of 68 security attacks blocked. | |
| **Opportunities** | **Threats** |
| Laws keep creating forced demand: alcohol delivery, adult sites, app stores, social media. | Apple and Google could add receipts and dashboards to their wallets. |
| Mobile IDs are spreading (Apple Wallet in 16 states plus Puerto Rico) and the EU wallet must be accepted by businesses from December 2027. | **New:** k-ID's AgeKey is a free, reusable credential with backing from Discord. Incode and Yoti are moving into reusable tokens. |
| POS and delivery platforms can bring hundreds of merchants at once. | Regulatory fragmentation: each state and country defines acceptable methods differently. |
| **New:** ID-scanner breaches (IDScan.net, 2026) give venues a reason to switch now. | Public scepticism of "blockchain", and of age-verification mandates in general. |
| Later verticals: cannabis, vape, ticketing, car rental, health clearances (built in the prototype). | **New:** a breach anywhere in the category lowers trust in all of it, even in products that store nothing. |

---

## 5. Team Overview

### Me, as the solo founder

I'm Zachary Chung, a junior at USC in a dual degree program: a BS in Computer Science at Viterbi and a BS in Business Administration at Marshall. I'm an undergraduate researcher at USC's Networked Systems Lab, which is where I got comfortable reading protocols and thinking about how systems fail. I'm also an indie iOS developer, which matters because the next big build is a native Pass app. Outside class I co-founded CodeCanBridge, a nonprofit that teaches coding to students with special needs, and I'm the Operations Chair for ACM at USC. Those two roles taught me how to run things with volunteers and limited budgets, and how to explain technical ideas to people who don't care about the technology, which is most of decID's customers.

### How I used Claude Code as my build partner

I built decID with Claude Code, Anthropic's AI coding agent, as my engineering partner. I wrote the specifications and pushed back when something felt wrong, and it wrote, tested and reviewed the code with me. Every prompt is recorded (Appendix in §10). The working rule was that a feature didn't count as done until an automated test proved it, which is why the repository has 178 unit tests, an 87-check end-to-end test of the hosted prototype, a red-team script with 68 attacks and an independent-evaluation pass. The most useful moments were when it caught its own mistakes, for example a race condition where two servers revoking credentials at once left some active (now covered by `npm run test:multi-instance`). The least useful moments were matters of taste. The first interface looked obviously AI generated, and it took two redesigns based on real identity products before it looked like something a person designed (`docs/DESIGN.md`).

### Gaps, hiring plan and advisors

The honest gaps are **sales** (I've never sold to a bar owner or a liquor retailer), **compliance law** (state alcohol rules and privacy law) and **enough engineering capacity** to build a native app while running pilots. The P&L's headcount plan fills them in this order:

| Role | Start | Loaded cost basis | Why then |
| --- | --- | --- | --- |
| Founder and CEO (me) | Month 1 | $90K salary, held below market | |
| Founding engineer | Month 1 | $185K (Pave: $187K to $250K) | Production backend, security audit fixes |
| Account executive 1 | Month 4 | $130K expected pay (RepVue: $95K base, $180K OTE) | The online retailer pilot starts in month 4 |
| Growth marketing manager | Month 7 | $120K | Paid tests and the venue launch |
| iOS engineer | Month 7 | $140K (Indeed: about $137K) | Native Pass app with Secure Enclave keys |
| Customer success manager | Month 10 | $100K | Retention once merchants are live |
| Account executive 2, software engineer 2 | Month 13 | $130K, $170K | Partnerships begin |
| Partnerships lead, support specialist | Month 16 | $140K, $65K | POS and delivery partners |
| Account executive 3 | Month 19 | $130K | Later verticals |
| Compliance and legal counsel | Month 25 | $180K (SpotDraft: about $180K) | Outside counsel until then |
| Software engineer 3, customer success manager 2 | Months 25 and 31 | $170K, $100K | Scale |

Payroll burden is 22% on top of salary (my assumption, below the BLS all-employer figure of about 30% of compensation for a lean startup). The team is 6 people at the end of year 1, 11 at year 2 and 14 at year 3.

**Advisors:** Recruiting: a compliance advisor with alcohol beverage control experience, and an operator from an alcohol delivery or venue group. I plan to offer advisors standard equity (0.25 to 0.5% over two years) and to ask Professor Borquez for introductions.

---

## 6. Focus Group (updated)

**Where this stands.** I haven't run my own survey or interviews yet, and Professor Borquez's midterm feedback named that as the biggest gap: every number came from someone else's study, and nothing yet showed that a bar manager or a delivery company would pay to prove a check happened. This section has three parts, kept clearly separate:

1. **Published research**, synthesised: real data from other people's studies, with sources.
2. **A simulated persona panel**: AI-written personas used to sharpen my questions. **It is not research, not real people and not data**, and no number in this playbook comes from it.
3. **The next round**: the survey and the interview guide I'll run first, built around Professor Borquez's question.

### 6.1 What published research says

| Side | Finding | Source | What it means for decID |
| --- | --- | --- | --- |
| Consumers | **79%** of Americans worry about privacy when verifying their age; 72% don't trust the companies doing it | All About Cookies via Fortune, Mar and Sep 2026 | The objection is to the ID handover, not to the check |
| Consumers | **67%** would be more comfortable sharing only that they meet the age requirement; **65%** prefer to verify once and reuse it | Jumio Online Identity Study, 8,003 adults, 2026 | Two-thirds describe decID's two core features unprompted |
| Consumers | **52%** would abandon a purchase over a selfie or liveness check | LexisNexis Risk Solutions, UK, Jul 2025 | Upload checks cost sellers sales |
| Consumers | Only **22 to 28%** finished a government ID upload, against **99%** for a checkbox | Carnegie Mellon CyLab, 1,635-person field experiment, USENIX Security 2026 | Behaviour, not just attitudes: the drop-off is real |
| Businesses | **16%** of California licensees sold alcohol to an underage decoy in FY 2022-23 (23% in FY 2020-21) | California ABC, Minor Decoy Program, Apr 2024 | Checks fail at the counter, and the state tests for it |
| Businesses | Minors who ordered alcohol online succeeded **45%** of the time; only 28% of orders were rejected by an age check | Williams and Ribisl, UNC Gillings School of Public Health, 2012 | Online sellers have a documented weak spot at checkout and delivery (the study is old, which is a reason to ask, not a conclusion) |
| Businesses | ID scanner vendor IDScan.net confirmed a cloud breach in Sep 2026 | TechCrunch, Sep 2026 | The tool many venues use to "prove" checks is itself a liability |

![Consumer attitudes to age checks, published surveys](charts/research-consumer-attitudes.png)

![Completion of an ID upload against a checkbox, Carnegie Mellon field experiment](charts/research-completion.png)

![Published measurements of failed age checks, online and in person](charts/research-business-risk.png)

**What the research does and doesn't show.** The consumer side is strong and consistent across four sources: people accept the check, dislike handing over the ID, and abandon when asked for it. The business side shows that checks fail and that regulators test for it, but **no published source I found measures whether a business would pay to prove a check happened**. That is the claim the business model rests on, and it is the first thing the interviews below have to test.

### 6.2 Simulated persona panel (not real people, not data)

> **Simulated.** These six personas were written with an AI model from the published research above and general knowledge of each role. They are not real people, nothing here is a quote, and none of it is evidence. I use them only to stress-test my questions before the real interviews, and every "possible answer" below is a hypothesis for those interviews to confirm or reject.

| Persona (simulated) | Situation | Possible reaction to decID | Hypothesis to test in real interviews |
| --- | --- | --- | --- |
| **Bartender** at a busy LA bar | Checks IDs at the door on weekends; worries about fake IDs and lines | Likes the matching 4-letter code and a fast green or red screen; doubts guests will install anything on a Friday night | Door staff will use it only if it is faster than reading a licence and works for guests who don't have a Pass yet |
| **Owner of a small liquor delivery business** | Drivers check ID at the door; an underage sale risks the licence | Cares most about a record that protects the licence; cost per order matters more than design | Delivery operators value the receipt as proof more than consumers value privacy, and will pay per check if it costs less than one lost order |
| **Compliance officer** at a multi-store alcohol retailer | Prepares for audits and decoy operations | Wants an auditor export and to know who is liable if decID fails; will ask about legal acceptance of mobile IDs in each state | The Compliance plan sells on audit readiness, and state-by-state acceptance is a gating question |
| **Student over 21** (social, goes out weekly) | Has been carded constantly; has used a phone wallet | Would try it to skip a line; privacy is a bonus, not the reason | Convenience beats privacy as the consumer hook (matches ad variant B in §13) |
| **Student over 21** (shops online for drinks) | Has abandoned a checkout that asked for an ID photo | Would use it if a store offered it at checkout; wouldn't download an app on spec | The online checkout, not the app store, is where consumers adopt |
| **Privacy-sceptical adult** | Avoids ID uploads; distrusts "blockchain" | Wants to know exactly what is stored and who can see it; the word blockchain is a negative | Lead with "nothing personal stored" and explain the blockchain only as tamper-proof receipts |

**What the panel changed.** Writing these made three questions sharper: whether door staff will accept a guest without a Pass (the door QR onboarding exists for this), whether proof for the licence is worth money to a delivery operator, and whether "blockchain" helps or hurts with sceptical adults. All three are in the guide below. Nothing in the P&L or the deck was changed because of the panel.

### 6.3 Next round: survey and interviews

**Interviews first (5 to 8 businesses, 20 minutes each)**, following Professor Borquez's advice: businesses legally required to check age, asked about their last audit or fine, what they use today, what it costs and who decides what to buy, with decID described only at the end.

**Who:** two or three bar managers or door leads in Los Angeles; two owners or managers of a liquor store or alcohol delivery business; one compliance lead at a multi-store retailer.

**Business questions, in order:**
1. "If a regulator asked you to prove you checked a customer last Friday, what would you show?"
2. "When were you last audited, visited by a decoy operation or fined? What happened?"
3. "What do you use to check ages today, and what does it cost in money, time and lost customers?"
4. "Who decides what you buy for this, and how did you choose what you have now?"
5. "What would make you switch?"
6. Only now: show the prototype's door, dashboard and Analytics page. "Which of these would you look at weekly? Which plan would you pick, and at what price would you say no?"

**Consumer questions (two or three students over 21, one sceptical adult):** "Walk me through the last time you showed an ID." · Show the consent sheet: "What do you think the bar learns?" (tests whether the screen is clear) · "Would you send the invite to friends before a night out?" · "Does the word blockchain make you trust it more or less?"

**Survey (Google Forms, target n ≥ 30, adults 21+), after the interviews:**
1. In the last 12 months, how often were you asked for ID to buy alcohol, enter a venue or use an age-restricted site? (Never / 1 to 5 / 6 to 20 / 20+)
2. How comfortable are you uploading a photo of your driver's licence to a website? (1 to 5)
3. Have you ever abandoned an online purchase because of an ID or selfie check? (Yes / No)
4. Would you use an app that proves "21+" without sharing your name, birth date or photo? (1 to 5)
5. Which matters most: privacy, speed, or not carrying a physical ID?
6. Would you be more comfortable if every check left a record you could see on your phone? (1 to 5)
7. Which would make you try it first: skipping the line at a bar, or never uploading your ID to a store again? (This mirrors the A/B ad test in §13.)

When the responses are in, `docs/final/model/survey_charts.py` reads `docs/final/inputs/survey.csv` and prints n and the percentages with charts. Interview notes go in `docs/final/inputs/interviews.md`.

**What I'll do with the answers.** If businesses can't name a time they had to prove a check, the business pitch moves from audit proof to conversion (fewer abandoned checkouts) and the Compliance plan's share in the P&L comes down. If they care more about lost checkouts than audits, the business ads lead with conversion (variant B in §13). If consumers pick skipping the line over privacy, the consumer brand leads with convenience. If bar owners won't pay a monthly fee, more of them stay on Pay as you go, and I'll rerun the P&L with that plan mix.

---

## 7. Product Plan

### Core features

| Feature | For | What it does | New in the final |
| --- | --- | --- | --- |
| **Verify once** | Consumers | Get a Pass from the licence in the phone's wallet or through a trusted issuer. The credential holds yes/no answers (18+, 21+), not a birth date | One-tap "Use Alex's demo ID" in the prototype |
| **One-tap answer with consent** | Consumers | Shows who is asking, what they'll learn and what they won't see; reveals only the requested answer, signed for that request | |
| **Online checkout** | Online sellers | "Verify age with decID" at checkout; the backend reads `{ ageOver21: true }` and a receipt | |
| **Venue door** | Bars, clubs, venues | A kiosk that turns green or red, with a 4-letter match code on both screens | |
| **Business dashboard** | Compliance and operations | Checks, outcomes, timing, receipts, Risk, the assistant, Data & privacy | |
| **Analytics** | Owners and managers | Pass rate, completion and drop-off, median time to verify, fraud caught, Passes from invites, this month's bill | **New** |
| **Self-serve onboarding** | New businesses | Plan, sandbox API key, code snippet, Shopify-style install, test check | **New** |
| **Pricing** | Everyone | Three plans and the issuance fee, matching the P&L | **New** |
| **"Skip the ID line together"** | Consumers and venues | Shareable invite QR; a friend gets a Pass; the venue counts Passes per code | **New** |
| **Fraud signals** | Venues | Pass handed back, fake, borrowed and revoked Passes, unusual rates | |
| **Receipts anchored on a blockchain** | Compliance | Every check is a signed receipt in a hash chain whose head is checkpointed on-chain | |
| **Compliance assistant** | Compliance | "Was order HL-4821 age-checked?" answered from signed receipts, computed rather than generated | |

### User stories with acceptance criteria

Each story lists the automated test that checks it.

**Consumers**

1. *As a 21-year-old buying beer online, I want to prove I'm 21 without uploading my licence, so my ID can't end up in a breach.* The shop receives only `ageOver21: true`, a match code and a receipt, with no name, birth date, ID number or wallet address. Test: `test:product-site` ("Hopline received { ageOver21: true }…and nothing personal").
2. *As a customer, I want to see exactly what a business will learn before I share.* The consent sheet lists "Requested" and "Not shared" before anything is sent, and declining sends nothing. Test: `test:product-site` consent-sheet checks.
3. *As a guest at a club, I want to get in by tapping my phone, so I don't hand my licence (with my home address) to a stranger.* The door turns green and shows the same 4-letter code as the phone. Test: "door and phone show the same match code".
4. *As a 16-year-old, I want to know before I share that the answer will be no.* The Pass warns first, and the door learns only "Not old enough". Test: "the sheet warns Sam before sharing", "Sam is refused".
5. *As someone who lost their phone, I want my Pass revoked, and a way to get a new one.* Every later check is refused with "Credential revoked", and the revoked Pass offers "Get a new Pass". Test: busy night "the revoked Pass is refused"; "a revoked Pass offers Get a new Pass".
6. **New:** *As a guest who got in, I want to invite friends so they skip the ID line too, without the venue learning who invited whom.* The invite carries a random code; a friend gets a real Pass; the venue's Analytics shows one new Pass. Test: "growth: …" and "analytics: the venue sees one new Pass from its invites".

**Businesses**

7. *As an online alcohol seller, I want a few lines of code that tell me "21+: yes/no".* The SDK's `createVerification` and `getVerification` calls work as shown in the onboarding snippet. Test: `test:product`, `verify-api.test.ts`, "signup: the integration snippet uses the real SDK call".
8. **New:** *As a store owner, I want to sign up, pick a plan and get an API key myself.* The plan estimate uses the P&L prices (3,000 checks on Compliance = $389.00), the key starts with `dk_test_`, and a test check lands in the dashboard. Test: "signup: …" checks.
9. **New:** *As a Shopify merchant, I want to install decID like an app and see what it can't read.* The permission screen lists that decID can't read customer names, emails, addresses or payment details. Test: "install: the Shopify-style permission screen…".
10. **New:** *As a venue manager, I want pass rate, drop-off, time to verify and fraud caught, computed without personal data.* Completion shows 90.9% after two walk-aways, fraud blocked is 5 or more after the busy night, and the bill matches the plan. Test: `pricing-analytics.test.ts` and "analytics: …" checks.
11. *As a bar manager, I want an alert when the same Pass comes back through the line.* The second admission carries a pass-back warning on the door and the Risk page. Test: "busy night: a Pass handed back…", Risk page check.
12. *As a compliance officer, I want proof we checked every customer, which a regulator can verify without our database.* Each check is an Ed25519-signed receipt in a hash chain anchored on-chain; an insider edit, an operator rewrite and a truncation are each caught. Test: the three tamper checks in `test:product-site`; `npm run verify-receipts`.

**Issuers**

13. *As an issuer, I want to vouch for a person once without tracking where they go.* Businesses check validity on the public registry, never by calling the issuer. Test: architecture review plus red-team privacy probes E1 to E6.

---

## 8. Major Milestones and Timeline

![decID milestones: done and the next 24 months](charts/gantt.png)

| When | Milestone | Status |
| --- | --- | --- |
| Early fall 2026 | **Assignment 1**: the idea (decentralized identity) | Done |
| Oct 22 to 27, 2026 | **Midterm**: protocol, smart contracts, decID Pass and Verify, demo businesses, dashboard, hosted prototype, receipts anchored on-chain, government-ID onboarding, fraud signals, assistant | Done |
| Nov to Dec 2026 | **Final**: audit and guided path, landing and pricing, merchant onboarding, Analytics, invite loop, P&L, ads, videos, this playbook | Done |
| Jan 2027 (month 1) | Close the **$4.25M seed round**; founding engineer starts | Next |
| Mar 2027 (month 3) | **Security audit** of the contracts and the app ($40K budgeted) | Planned |
| Apr 2027 (month 4) | **Pilot with one online alcohol retailer**; first account executive; first paid A/B tests | Planned |
| Jun 2027 (month 6) | **LA venue pilot** with the door kit; SOC 2 compliance platform | Planned |
| Jul to Dec 2027 | **Native decID Pass app** with Secure Enclave keys; growth marketer | Planned |
| Sep 2027 (month 9) | **SOC 2 Type I** | Planned |
| Sep 2027 to Jan 2028 | **Live with real mobile IDs**: Apple Verify with Wallet entitlement and Google Wallet verifier registration | Planned |
| Jan 2028 (month 13) | **POS or delivery platform partnership** | Planned |
| Jul 2028 (month 19) | **Later verticals**: cannabis, vape, ticketing | Planned |
| Sep 2028 (month 21) | **SOC 2 Type II** | Planned |
| Late 2028 | **Series A preparation**, with year 2 at $1.00M of revenue and 216 merchants | Planned |
| Jul 2030 (month 43) | **Break-even** | Planned |

---

## 9. Trello Board

**Link:** https://trello.com/b/YbFHJeTH/decid

I ran the project in short sprints with Claude Code. Each sprint ended with the automated tests passing and a pushed commit, so `git log` is the real record of what happened when. The public board has one list per sprint (Sprint 1: Core protocol, Sprint 2: Product, Sprint 3: Feedback driven, Sprint 4: Depth, Sprint 5: Final project, Sprint 6: Finish and submit), plus Product Backlog, Testing and Done. Every card's description has a user story, acceptance criteria and a "Verified by" line naming the test that proves it, because a card only counts as done when its test passes.

The semester ran in three phases. **Assignment 1** was the idea. The **midterm** ran as sprints 1 to 4 in late October: a working core, hardening, proving it works (fuzzing, a red team, accessibility), selective disclosure, turning it into a product and a shareable hosted prototype, then feedback-driven work on the redesign, on-chain anchoring, government ID and fraud signals. **Sprint 5** (Dec 8) had 18 cards, from the first-time-user audit to this playbook, all done. **Sprint 6** (Dec 9) has 8 cards: the deck built in the repo, the promo voiceover and music, the podcast episode, the focus group update, the legal checks, the submission page, recording the pitch and sending the email. The Sprint 5 cards, with stories, acceptance criteria and tests, are also in `TRELLO.md`.

---

## 10. Prototype (updated)

**Link:** https://zacharytchung.github.io/decID/ (`#demo` starts the guided demo, `#business` opens sign-up, `#pricing` jumps to pricing). It runs entirely in the browser, so there's nothing to install. The same build is also published as a claude.ai artifact: https://claude.ai/artifact/SE7SVzFQFUQpWQJm4su763 (private until I share it).

![Landing page with the one-line promise](../deck-images/15-landing-hero.png)

### Core mechanics

The prototype runs decID's real code inside the page: the issuer's credential signing, the Solidity registry and receipt-anchor contracts on a private in-page blockchain, the wallet's signed answer, the production verifier and the receipt chain. The only stand-ins are the simulated issuer, the test DMV and the made-up people.

1. **User authentication without accounts.** The Pass creates its own device key, the issuer signs a W3C Verifiable Credential bound to that key, and every later answer is a signature for one request. The verifier checks the issuer's signature, that the answer came from the credential's owner, that the request is fresh and single-use, and the live registry status.
2. **The verification flow with signed receipts.** A business creates a request, the person approves it on the phone, and the business gets the answer plus a signed receipt chained to the previous one and anchored on-chain. Three live attacks show which layer catches what.
3. **Data visualization.** Outcome and timing charts, and the new Analytics page with the go-to-market KPIs.
4. **Chat interface.** The compliance assistant answers questions from the business's own signed records and cites the receipts. It computes answers rather than generating them, so it can't make up a number.
5. **New: the business side.** Self-serve onboarding with pricing, a sandbox key and a test check, plus a Shopify-style install.
6. **New: a growth loop.** "Skip the ID line together" invites, counted per random code.

![The Analytics page after a busy night at Neon Hall](../deck-images/21-dashboard-analytics.png)

### What changed since the midterm

The full list is in `PROTOTYPE-CHANGELOG.md`. In short, I audited the prototype as a first-time user (`PROTOTYPE-AUDIT.md`) and fixed every confusing spot: a landing page that says what decID is and who pays, one guided path in two parts, one-tap demo people, plain demo labels, a compact step bar at phone width, and an accessibility fix for the one check that failed at the midterm. I then added merchant onboarding, pricing that matches the P&L, the Analytics page, the invite loop and the Shopify-style install. The hosted-prototype test grew from 53 checks to **83**, and they all pass, alongside the full product's end-to-end test, 178 unit tests and the typecheck.

![Merchant onboarding: the sandbox key and the integration snippet](../deck-images/18-onboarding-key.png)

### Appendix: exact prompts used (Claude Code)

**Midterm prompts**, in order (short messages like "continue" are left out; the full early list is in `docs/PROMPTS.md`):

1. *[Initial specification: a decentralized identity prototype with holder, issuer and verifier roles, Next.js, a local blockchain and verifiable credentials, with security constraints: synthetic data only, no real keys or funds.]* Full text in `docs/PROMPTS.md`.
2. "dont build it in the wandr repo create a new repo and work there"
3. "you can push it and keep building using the cloud credits. you can name it decid"
4. "keep going on roadmap items and just building and improving"
5. "run your own version of a mock test and find different ways to test the identity verification"
6. "run tests yourself determine the actual functionality and if it could actual be used in the real world and actually work. maybe build out some sort of interface or site in which all of this can be seen"
7. "if this had to be presented and shown as a startup idea, how would you make it unique and an actual product. … I dont want you to build the presentation itself but the product and make sure its demonstrable"
8. "okay my only issue with this right now is that you can just instantly tell from the ui and ux that this is ai generated. work way harder and search for good ui/ux examples for products like this as well as ui/ux for products in general"
9. "get the ui to look a bit better such as matching a bit of apple's simplicity a bit more … also just keep building and improving the overall workings of this and its ability on the blockchain and such."
10. "okay if you were to buy alcohol online and you had to be present with id for the pickup, how could this solve that … does decid solve issues like this parallel to other fields/areas."
11. "so how does decid differ from lets say truage or other existing apps … also I would like it to actually work with your government id or things of sort"
12. "for door checks how does decid defend against fakes and how can it use things like biometrics to determine that it is in fact you"
13. "what are the clear benefits of this over just using traditional ids and verifications. how is decid revolutionary and how does it take advantage of the blockchain and ai"
14. "continue building and improving decid. how can decid already prevent fraud detection and utilize biometrics and compliance assistance. build those things"
15. "… the test wallet thing doesn't work so I dont get what im supposed to do. maybe find a way to get this to work for health records as well? maybe touch up on the ui a little bit more as well?"
16. "okay do ui first and then health records"
17. "okay can you get a fully complete version that would work well and good for a demo"
18. "get decid absolutely finished and ready for a demonstration …"

**Final-phase prompts, word for word.** The two briefs I gave Claude Code for the final are in the prompt log, `docs/PROMPTS.md` ("Final project prompts"), exactly as received: prompt 19, the final-project brief of Dec 8, 2026 (my paste was cut off mid-item in Phase 7, at "- a"), and prompt 20, the follow-up brief of Dec 9, 2026, after which I sent the class time and Professor Borquez's feedback. The Word and PDF versions of this playbook include both in full at this point.

<!-- include-final-prompts -->

---

## 11. Legal (updated)

### Trademark, domain and social handle checks (checked December 9, 2026)

Professor Borquez's midterm feedback asked for two things here: run the search on the USPTO's own site, not only through Justia, and finish the domain and handle check by choosing the name and handles I'll actually use. Below is exactly what was verified and how. The scripts are `scripts/legal-checks.ts` and `scripts/legal-uspto-rows.ts`; the screenshots and saved results are in `docs/final/legal/`.

**USPTO trademark search (tmsearch.uspto.gov, run with Playwright on Dec 9, 2026).**

| Query | Result on the USPTO site | Screenshot |
| --- | --- | --- |
| DECID | **No results found** (0 live, 0 dead) | `legal/uspto-decid.png` |
| DEC ID | 3,747 results (1,043 live), because the search matches "DEC" and "ID" separately. None of the first 50 rows (relevance order) is a DECID or DEC ID mark; they are marks such as DEC, EASI-DEC and DEC LOC | `legal/uspto-dec-id.png` |
| DECIDE | 509 results (125 live, 384 dead) | `legal/uspto-decide.png` |

Live DECIDE marks in the classes that matter (9 software, 42 SaaS, 45 identity services), from the first 50 rows of the DECIDE search:

| Mark | Status | Class | Serial | Owner |
| --- | --- | --- | --- | --- |
| DECIDE | Live, registered | 042 | 90156382 | Norwich University Applied Research Institutes |
| DECIDE | Live, registered | 009 | 87102006 | Norwich University Applied Research Institutes |
| DECIDE | Live, registered | 042 | 90980776 and 90980775 | Intuitive Research and Technology Corporation |
| DECIDE | Live, registered | 042 | 97182755 | LockerDome, Inc. |
| DECIDE | Live, registered | 009 (with 016, 041, 044) | 97822318 and 97822336 | Northwell Health, Inc. |
| TRY AND DECIDE | Live, registered | 009 | 77335743 | Acronis International GmbH |
| LEARN. DECIDE. PROSPER. | Live, pending | 042 | 50137078 | Olyvanta LLC |

No live DECIDE mark appeared in class 45 in those rows. Earlier DECIDE filings in classes 9 and 45 (eBay, DUA Corp) are dead. The site loads results 50 at a time, so rows beyond the first 50 of 509 were not read; a trademark attorney's full clearance search is still the right step before filing.

**What it means.** DECID itself is clear on the USPTO register. The risk is the sound: most people will hear "decide", and live DECIDE registrations exist in classes 9 and 42 for software, so an examiner could raise likelihood of confusion. My plan is to file for the **DECID** word mark with a design (the half-filled circle) in classes 9, 42 and 45, describe the goods narrowly as age and identity verification, and keep **PassProof** and **OneFact ID** as backups if counsel advises against it. The earlier Trademarkia check (0 results for "decid") agrees with the USPTO result.

**Domains (RDAP, the registries' official lookup service, Dec 9, 2026).**

| Domain | RDAP result (rdap.verisign.com) | Decision |
| --- | --- | --- |
| getdecid.com | **Not registered** (HTTP 404 from the .com registry) | Buy as a redirect |
| decidpass.com | **Not registered** (HTTP 404) | **Primary domain** |
| decid.com | Registered since May 18, 1997 (HTTP 200) | Not available |
| decid.io, decid.app | Taken (from the Dec 8 web and DNS check: decid.io redirects to Decidio, decid.app shows a paused hosting page) | Not available |

RDAP confirms a name is unregistered at the registry; it doesn't show the retail price, and a name can be registered by someone else at any time until it's bought. I didn't buy either domain, because that takes Zach's payment details.

**Social handles.** I couldn't verify handle availability directly: Instagram, TikTok, X and LinkedIn need a signed-in account to check or claim a handle, and their public pages don't give a reliable answer to automated requests. The Dec 8 web check found @decid taken on Instagram, TikTok and X, and @decidpass apparently free on TikTok and X, but that is indicative only. **Chosen name and handles:** decID, at **decidpass.com**, with **@decidpass** on every platform, because it is the one set that is unregistered as a domain and consistent across platforms. Backups if a platform has it taken: @decidpass.app, then @getdecid.

Backup names if counsel advises against decID: **PassProof**, **OneFact ID**.

### What the privacy policy needs to cover

Even a product that stores no personal data at the business still processes some data during issuance, so the privacy policy needs to be specific:

- **What decID processes at issuance:** the details the issuer needs to vouch for someone (in the prototype, birth date and country), or the "over 18 / over 21" answers from a wallet licence. The policy should say these are used only to issue the Pass and aren't kept by decID afterwards.
- **What a business receives:** the yes/no answer, a match code, a signed receipt and the 16 non-personal fields listed on the dashboard's Data & privacy page.
- **What sits on a blockchain:** a random-looking commitment and its valid or revoked status, and checkpoint hashes of receipt chains. Nothing personal, and the policy should say plainly that on-chain data can't be deleted.
- **The fraud pseudonym:** a per-business, per-day tag used to spot a Pass handed back, deleted after 48 hours.
- **Device unlock:** Face ID or fingerprint stays on the phone; businesses learn only that the person unlocked.
- **Analytics:** cookieless and aggregate (§13), with no tracking pixels on decID's pages.
- **Rights and laws:** CCPA/CPRA for California residents (access, deletion and the right to know), state biometric laws such as Illinois BIPA if face matching is ever added, GDPR and UK GDPR if offered abroad, and HIPAA if the health vertical ever runs with real covered entities.
- **Children:** the Pass is for adults verifying age. Under-21 people can hold a Pass that answers "no", so the policy must address COPPA (under 13) and state rules for minors.

### What the terms of service need to cover

- **Reliance and liability:** businesses rely on decID's answer, so the terms need clear limits of liability, what decID warrants (that it ran the checks it describes) and what it doesn't (that a person is who they appear to be in person; the match code and door staff cover that).
- **Business obligations:** businesses stay responsible for complying with their own licence conditions; decID is a tool, not a legal opinion.
- **Issuer agreements:** standards issuers must meet, and what happens when an issuer is removed.
- **Acceptable use:** no attempts to re-identify people from receipts, and no use for surveillance.
- **Data processing agreement** for businesses, describing decID as a processor and listing sub-processors.
- **Service levels and pricing** for each plan, including the 99.9% uptime commitment on Scale.

### What can be trademarked, copyrighted or patented

- **Trademark:** the name "decID", "decID Pass" and "decID Verify", the tagline "Prove you're 21. Nothing else.", and the half-filled seal logo. Filing in classes 9, 42 and 45 costs $350 per class at the USPTO (since January 18, 2025), so $1,050 plus about $1,500 for an attorney, both in the P&L for month 2.
- **Copyright:** the source code, the UI designs, the documentation, and the receipt and auditor-export formats. Copyright covers the expression, not the idea, and it exists automatically, although registering the code makes it enforceable in US courts.
- **Patent** (talk to an attorney first; software patents are hard to get after *Alice*). Possible claims:
  - anchoring per-business, signed age-check receipt chains on a blockchain so the operator itself can't rewrite them;
  - "one licence, one active Pass", using a keyed hash of the mobile licence's device key so a licence can't be lent out;
  - detecting a Pass handed back through a queue with a per-business, per-day pseudonym that can't be linked across businesses;
  - a door match code derived from the holder's signature and shown on both the kiosk and the phone;
  - growth attribution per invite code, with no record of who invited whom.

  A provisional application (a small USPTO fee for a micro entity, plus attorney fees; check the current fee schedule) would hold a priority date for 12 months while I decide.

### Other legal considerations

Alcohol rules vary by state: states that allow delivery require an age check at sale and at delivery, and decID's receipts should be reviewed by an alcohol-regulation lawyer to confirm they satisfy each state's record-keeping rules. There are no tokens and no money handled on-chain, so there are no securities or money-transmission issues, and decID pays the network fees.

---

## 12. Business Model

decID makes money from the businesses that are legally required to check age, and it makes the check cheaper, faster and safer for them than what they do today. That is the core of the model: **the business pays, because the business has the legal obligation and the business captures most of the value**, while the person proving their age pays nothing.

Value moves through three groups. **Issuers**, meaning the state DMV behind a wallet licence or a trusted identity provider, vouch for a person once. **Consumers** carry that vouching in decID Pass and answer a business's question with one tap, without handing over anything else. **Businesses** get the answer, a 4-letter match code for the door and a signed receipt they can show a regulator, without storing a single ID. The consumer gains privacy and skips the line. The business gains compliance proof, fewer lost checkouts and no breach liability. The issuer is never told where the Pass is used, because businesses check its status on a public registry instead of calling the issuer, so the issuer doesn't become a tracking hub.

**Consumers are free on purpose.** Every extra step at checkout costs a sale, and the Carnegie Mellon experiment showed what friction does: fewer than three in ten people finished an ID upload. A consumer fee would recreate that friction and slow the network effect that makes decID valuable, since every new Pass makes the next business integration more useful. It's the same reason shoppers don't pay for Apple Pay. The merchant does, because the merchant gets the conversion.

**Pricing follows the customer's volume and their compliance needs.** A single bar or a small online shop can start on **Pay as you go: no monthly fee and $0.15 per completed check**. A licensed seller that needs proof for a regulator moves to **Compliance at $149 a month plus $0.08 per check**, which adds the auditor export anchored on-chain, fraud signals and the compliance assistant. The midterm's "compliance subscription of about $150 a month" became this tier. Multi-location venues, delivery fleets and platforms take **Scale at $499 a month plus $0.05 per check**, with door kits, POS integrations and a 99.9% uptime commitment. The plans cross over at sensible volumes: Compliance becomes cheaper than Pay as you go at about 2,100 checks a month, and Scale beats Compliance above about 11,700. When a business's check is a person's *first* check, decID charges a one-time **$1.00 issuance fee**, which covers the ID check behind the new Pass (free for wallet licences, about $0.80 through a partner identity vendor). That's my updated reading of the midterm's "issuer fee of about $1 per Pass". It stays with the party who benefits from the new customer, instead of being charged to the person. For comparison, Veriff's public pricing is $0.80 to $1.89 per verification, and AgeChecker.net charges $25 a month plus $0.50 per accepted check, so decID is cheaper on every plan while giving more proof.

**Channels.** Merchants come through direct sales (one account executive at first, five by year 5), POS and delivery platform partnerships from year 2, LinkedIn and trade shows, and the self-serve sandbox built into the prototype. Consumers mostly arrive through the businesses themselves: the door QR at venues, the checkout at online shops, and invites from friends. Paid social is a small supplement.

**Key partners** are the issuers and wallets (state DMVs through Apple and Google Wallet, and identity vendors for people without a wallet licence), the POS and delivery platforms that can list decID to hundreds of merchants at once, an L2 blockchain network for the registry and receipt anchoring, and a security auditor and SOC 2 auditor whose reports make the compliance pitch credible.

**Cost drivers.** Checks are very cheap to serve: hosting, receipt anchoring and payment processing come to well under a cent per check, which is why the gross margin per check is about 96%. The larger variable cost is the one-time ID check for new Passes without a wallet licence, and that falls as more states put licences in phones. The big costs are people (engineering, sales and customer success) and customer acquisition, followed by security audits, SOC 2, legal work and insurance.

**Why decID doesn't use ads.** decID is a privacy product. Its whole promise is that a business learns one fact and nothing else. An ad-supported model would need exactly what decID refuses to collect, namely who someone is, where they go and what they buy, and it would make the user the product. Ads would also put a third party into a compliance flow that regulators need to trust. So decID earns money only from the businesses that use it, and the only role ads play in this plan is as a *marketing cost* for reaching customers (§13).

**The P&L in one paragraph.** On these prices the model reaches **$1.00M of revenue in 2028, $2.21M in 2029 and $5.34M in 2031**, with gross margin rising from 50% in year 1, when issuance costs dominate, to 83% in year 3. It turns profitable in **month 43 (July 2030)**. A merchant costs **$2,311** to acquire over years 1 to 3 and is worth **$16,088** in lifetime gross profit by year 3, an **8.1x** LTV to CAC with a **4.6-month** payback. The deepest point of the cash curve is **$3.31M** in month 42, so decID needs a **$4.25M seed round**, which covers that trough plus about six months of buffer. The full numbers are in §14 and the attached workbook.

---

## 13. Marketing Plan and Go-To-Market

decID has to win two audiences at once: **businesses**, who pay and who decide whether a check is offered at all, and **consumers**, who need a Pass for the check to work. The plan is to land where the law forces a check (online alcohol retailers, then bars and clubs in Los Angeles), use each business as the channel to its own customers, and build the sharing into the product so consumer growth costs almost nothing.

### Organic vs paid traffic

The mix is mostly organic from the start, and it stays that way, because decID's best channel is the business itself. In the P&L, **96% of new Passes in year 1 come from organic sources** (the venue door QR, the checkout and referrals: 83,652 of 87,022), and the share stays at 96% in year 3 (447,395 of 465,497). Paid consumer ads are a supplement for launch cities and for testing messages, at $31,500 in year 1, rising to $174,000 in year 3.

On the merchant side, the paid share is small too. Year 1 merchants come mainly from direct sales (24 of 32), with LinkedIn ads bringing 4 and trade shows 4. From year 2, POS and delivery partnerships become the largest source (96 of 222 in year 2, 192 of 354 in year 3), which is organic in the sense that partners list decID to their merchants for a referral fee rather than decID buying impressions.

The mix shifts over time in three stages. **Year 1 is founder-led and paid-assisted**: direct sales, paid tests to learn which message works, and PR around launch. **Year 2 is partnership-led**: POS and delivery partners and the venue network effect do most of the work. **Year 3 onwards is network-led**: referrals and invites ($96,600 of rewards bringing 96,600 Passes in year 3), self-serve sign-ups and content, with paid ads used mostly for retargeting and new-city launches.

### Social strategy by platform

| Platform | Audience | Why this platform | Content pillars | Cadence |
| --- | --- | --- | --- | --- |
| **Instagram** (Reels, Stories, feed) | Consumers 21 to 34 who go out | Nightlife lives here; Meta allows alcohol-related ads targeted at 21+ | "Skip the ID line" moments at partner venues; "What the bar actually learns" explainers; new venue announcements | 4 posts and daily Stories a week in launch cities |
| **TikTok** | Consumers 21 to 30, students | Short demos of the door turning green travel well; cheap reach | 15-second demos; myth-busting ("No, they don't need your address"); creator collaborations (below) | 5 short videos a week |
| **Reddit** | Privacy-minded consumers; city communities | Where breach news gets discussed; honest feedback | Founder AMAs after breaches; posts in r/privacy-adjacent and city subreddits, following each community's rules | 2 a month, plus replies |
| **X** | Press, regulators, the privacy and identity community | Where breach stories break | Commentary on breaches and new laws, with data; launch announcements | 3 to 5 posts a week |
| **LinkedIn** | Business owners, compliance and operations managers, partners | B2B decision makers; job and industry targeting | Compliance explainers ("What a regulator will ask you"); pilot results; the founder's build story | 3 posts a week from the founder, 1 from the company page |
| **YouTube** | Both | Search for "how age verification works"; the long-form demo | The promo video, the full demo walkthrough, the podcast | 2 a month |

### Other organic sources

- **PR around breaches and new laws.** Every ID breach and every new age law is a news hook. I'll keep a short, data-backed response ready, along the lines of "Here's how this breach couldn't happen with one-fact checks", and pitch it to tech and privacy reporters within 24 hours. IDScan.net's 2026 breach and California's AB 1043 (January 2027) are the first two hooks.
- **Partnerships.** POS systems (venue POS and door systems) and delivery platforms list decID in their marketplaces, and alcohol trade associations host webinars.
- **Campus and venue presence.** USC and LA nightlife: table tents and door stickers with the "skip the ID line" QR (budgeted at $25 per new venue), launch nights at pilot venues, and student ambassadors.
- **Developer docs.** A public quick-start, the OpenAPI description (already generated in `docs/openapi.json`) and the sandbox, so developers at online shops can integrate without a sales call.
- **Product Hunt and Hacker News.** A "Show HN" post about anchoring compliance receipts on a blockchain, and a Product Hunt launch for the self-serve sandbox.
- **Compliance content.** A content hub with state-by-state guides to alcohol delivery age checks and what records regulators expect. It is search traffic with buying intent (SEO below).

### Growth hacking (Ryan Holiday's *Growth Hacker Marketing*)

Holiday's argument in *Growth Hacker Marketing* (Portfolio/Penguin, 2014) is that marketing starts inside the product, in a cycle: get to **product-market fit**, find **the growth hack** that reaches the right early users, build **virality** into the product, then **retain and optimize**, and repeat. Here is how each step maps to features that already exist in the prototype.

1. **Product-market fit first.** The audit and the guided path exist because a confusing product can't grow. The beachhead is narrow on purpose, where a check is required on every sale. The Analytics page measures fit directly: completion and pass rate show whether customers actually get through, and the self-serve sandbox lets a merchant test fit without a sales call. Before spending on growth, the pilot needs completion meaningfully above an ID upload's 22 to 28%, and a merchant who renews.
2. **Find the growth hack: the venue door.** The highest-leverage moment in the product is a guest without a Pass standing at a door that only accepts decID. The door QR gets them a Pass in about a minute, and they skip the ID line next time. One venue brings its whole crowd, which is the pattern CLEAR used to grow from airports to stadiums (38 million members by the end of 2025). In the P&L, door QR and checkout bring about 79,000 of the year-1 Passes at almost no cost.
3. **Build virality into the product: "Skip the ID line together".** After getting in, the Pass offers an invite QR and link with a random code. A friend gets their own Pass, and the venue's Analytics counts Passes per code. Nights out are a group activity, so this is a two-sided invite (like Dropbox's referral scheme, which permanently lifted sign-ups by 60%), and the reward is a venue perk such as skipping the line or a drink voucher rather than cash, which keeps it consistent with a privacy product. The P&L assumes 2% of active Passes bring a new one each month (a k-factor around 0.2 over a Pass's life, inside the 0.15 to 0.25 range Saxifrage calls good).
4. **Retention and optimization.** A Pass is reused at every visit, and the Pass's activity list shows people their own history. For businesses, the compliance assistant's weekly report and the Analytics page give a reason to log in, and A/B tests (below) keep optimizing the message. Churn assumptions are 2 to 3% a month for merchants and 5% a month for Passes, and cutting them is the main lever in the plan.

### Influencers

| Category | Why | Verified example (checked Dec 8, 2026) | Approach |
| --- | --- | --- | --- |
| Privacy and cybersecurity explainers | They already explain breaches to large audiences, and decID gives them a positive "what to do instead" | **Mental Outlaw**, YouTube @MentalOutlaw, 800K subscribers; **The Hated One**, YouTube @TheHatedOne, 497K; **Naomi Brockwell**, TikTok @naomibrockwell, 148.8K followers | A technical walkthrough of the receipt chain; offer the open source code for review rather than a scripted sponsorship |
| Bartending and cocktail creators | Trusted by bar staff and by people who go out; can show the door from the staff side | **The Educated Barfly**, YouTube @TheEducatedBarfly, 552K (TikTok 89.3K); **Anders Erickson**, YouTube @AndersErickson, 654K; **Kevin Kos**, YouTube @KevinKos, 215K | "A night behind the door" video at a pilot venue |
| Wine education | Reaches wine buyers and direct-to-consumer wine retailers, decID's online customers | **Wine Folly**, YouTube @WineFolly, about 146K (lower confidence), TikTok @winefolly, 17.1K | Co-branded guide to buying wine online legally |
| College-life creators | Students over 21 are the earliest adopters at venues | None named: I couldn't verify a specific handle and follower count, so I give criteria instead | Selection criteria: based at USC or another LA campus; audience mostly 21 to 24 (check the creator's own audience insights before any deal); 5K to 50K followers, where engagement is highest and rates are affordable; already posts about nightlife or going out; no history of promoting fake IDs or underage drinking |
| Small-business and hospitality operators | Bar owners trust other owners | None named, for the same reason | Selection criteria: owns or runs a bar, liquor store or delivery business; posts about operations (staffing, compliance, margins) on LinkedIn or YouTube; audience of owners and managers, not consumers; willing to try the door kit on camera before talking about it |

Every partnership is disclosed under the FTC's endorsement guides, and creators must be 21 or older and target 21+ audiences for anything alcohol-related.

### ASO for the decID Pass app and SEO for the website

**App Store Optimization**

| Field | Draft |
| --- | --- |
| Name (30 characters) | decID Pass: Prove You're 21 |
| Subtitle (30 characters) | Age check without showing ID |
| Keyword field (100 characters) | `age verification,id wallet,21+,bar,club,id check,skip line,alcohol,digital id,privacy,mobile id` |
| Screenshot 1 | "Prove you're 21. Nothing else." (the Pass card) |
| Screenshot 2 | "See exactly what they learn." (the consent sheet) |
| Screenshot 3 | "Skip the ID line." (the door turning green with the match code) |
| Screenshot 4 | "Bring friends in faster." (the invite) |
| Screenshot 5 | "Your ID never leaves your phone." (the activity list) |
| Ratings prompt | Ask only after a successful door check or checkout, at most once every 120 days, using Apple's `requestReview` and never after a refusal. |
| Privacy label | "Data not collected" for analytics; issuance data described honestly |

**SEO.** The website targets merchant-intent keywords, because businesses are the paying customers: "age verification for alcohol delivery", "online alcohol age verification", "ID scanner alternative for bars", "age verification API", "Shopify age verification app", and "alcohol delivery ID check requirements [state]". The content hub has one guide per state on alcohol delivery age checks, a "How to prove you checked ID to a regulator" pillar page, breach explainers, and comparison pages (decID vs ID scanners, decID vs upload-and-selfie). Consumer pages target "prove age without ID", "digital ID for bars" and "is it safe to upload my ID". Google's average cost per click is $5.26 across industries (WordStream, 2025), so ranking organically for these terms saves real money.

### Traffic acquisition plan and channel budget (from the P&L)

| Channel | Year 1 | Year 2 | Year 3 | New customers in year 3 |
| --- | --- | --- | --- | --- |
| Merchants: direct sales (AE pay and travel) | $132,450 | $441,500 | $529,800 | 108 merchants |
| Merchants: delivery and POS partnerships | $0 | $24,000 | $48,000 | 192 merchants |
| Merchants: LinkedIn ads | $9,000 | $36,000 | $60,000 | 30 merchants |
| Merchants: trade shows | $11,250 | $45,000 | $60,000 | 24 merchants |
| Merchants: venue QR kits | $350 | $3,497 | $5,306 | (enables the door QR) |
| Consumers: Instagram and Facebook | $13,500 | $48,000 | $72,000 | 8,100 Passes |
| Consumers: TikTok | $9,000 | $36,000 | $48,000 | 7,200 Passes |
| Consumers: Reddit | $4,500 | $18,000 | $24,000 | 2,160 Passes |
| Consumers: Google search | $4,500 | $18,000 | $30,000 | 642 Passes |
| Consumers: referral rewards | $4,275 | $38,408 | $96,600 | 96,600 Passes |
| Venue door QR and checkout (organic) | in the merchant costs | | | 350,795 Passes |

Paid campaigns start in month 4 (April 2027) with the online pilot. Launch geography is Los Angeles first (USC and nearby nightlife), then other cities with pilot venues.

### Audience targeting

**Segmentation and personas.** I used standard STP (segmentation, targeting, positioning) because no lecture notes on targeting were provided.

| Persona | Demographic | Psychographic | Behavioral | Targeting |
| --- | --- | --- | --- | --- |
| **Maya, 23, USC senior** | 21 to 25, student, LA | Values convenience and privacy; annoyed by lines; wary of uploading IDs | Goes out 2 to 4 nights a month; orders drinks for parties online | Instagram and TikTok, 21 to 25 within 15 miles of partner venues, interests in nightlife and live music; lookalikes of people who activated a Pass; retargeting of visitors who started but didn't finish activation |
| **Chris, 31, young professional** | 26 to 35, urban | Privacy-aware after breach news; buys wine and spirits online | Orders alcohol delivery monthly | Meta and Reddit, interests in wine, craft beer and privacy; Google search on "prove age without ID" |
| **Dana, 42, owns an online wine and spirits shop** | 10 to 50 employees | Worried about compliance and chargebacks; hates losing checkouts | Uses Shopify or WooCommerce; already pays for age verification | LinkedIn by job function (owner, e-commerce, compliance) and industry (wine and spirits); Google merchant-intent keywords; the Shopify App Store |
| **Marcus, 35, runs the door at an LA club** | Venue manager | Wants faster lines and fewer fake IDs; worried about liability after a fight or an incident | Uses an ID scanner today | Trade shows, LinkedIn, direct sales, POS partner marketplaces; retargeting of visitors to the "ID scanner alternative" page |

**Lookalikes and retargeting.** Seed lookalike audiences with hashed lists of merchants who signed up for the sandbox (on LinkedIn and Meta, with consent in the sign-up terms), never with consumer data, since decID doesn't hold consumer identities. Retarget website visitors through platform pixels on decID's *marketing* site only, never inside the Pass or the verification flow, and say so in the privacy policy.

**Positioning statement.** For adults who buy alcohol or go out, and for the businesses that must check their age, decID is the age check that shares one fact instead of your whole ID, unlike uploads and scanners that keep everything.

### User acquisition costs (from the P&L)

| | Year 1 | Year 2 | Year 3 | Years 1 to 3 |
| --- | --- | --- | --- | --- |
| Merchant CAC | $4,644 | $2,479 | $1,988 | **$2,311** |
| Consumer CAC, blended (all channels) | $0.41 | $0.48 | $0.58 | **$0.53** |
| Consumer CAC, paid channels only | $9.35 | $9.37 | $9.61 | **$9.50** |
| Blended CAC per paying customer (all acquisition ÷ new merchants) | $5,730 | $3,194 | $2,753 | **$3,075** |

The inputs behind these numbers are cited benchmarks. LinkedIn cost per lead is $202 (Metadata.io 2025, spend-weighted B2B) with a 10% lead-to-customer rate (my assumption). Meta cost per install is $4.00 and TikTok $3.00 (my assumptions, raised from Singular's Q2 2026 iOS figure of $3.03 because of 21+ targeting). Reddit's cost per click is $1.00 (agency estimates of $0.50 to $2.00), and Google search $5.26 per click (WordStream 2025). Install to activated Pass is 45% (my assumption, below Adapty's 65 to 90% onboarding completion because of the ID step). Paid consumer acquisition is expensive at $9.50 per Pass, which is why the plan leans on the door, the checkout and invites, where the blended cost is $0.53. Merchant CAC falls from $4,644 to $1,988 as partnerships take over from direct sales, which is in line with B2B SaaS benchmarks. The "blended per paying customer" row loads every consumer dollar onto merchants, since consumers don't pay, and the LTV to CAC on that strict basis is still **5.8x** in year 3.

### The A/B ads and the test plan

There are two pairs of ads, each changing only the hook. The full test plan, with hypotheses, audiences, budgets from the P&L, sample sizes and decision rules, is in `ads/AB-TEST-PLAN.md`.

**Consumer pair (Instagram, 1080×1350 feed plus 1080×1920 story versions):** A leads with privacy ("Prove you're 21. Nothing else."), and B with convenience ("Skip the ID line."). The test runs over 14 days with $1,000 from the year-1 Meta budget. The primary metric is link click-through rate, against a baseline of 1.71%, needing about 16,200 impressions per variant to detect a 25% lift. The guardrail is cost per activated Pass.

![Consumer ad A: privacy hook](ads/consumer-A-privacy-feed-1080x1350.png){ width=48% } ![Consumer ad B: convenience hook](ads/consumer-B-convenience-feed-1080x1350.png){ width=48% }

**Business pair (LinkedIn, 1200×627):** A leads with compliance proof ("A signed receipt for every age check."), and B with conversion and cost ("No ID uploads. No lost customers."). The test runs over 6 weeks with $1,500 from the year-1 LinkedIn budget. The primary metric is click-through rate, against a baseline of 0.67%, powered for a 50% lift. The guardrail is sandbox sign-up rate.

![Business ad A: compliance hook](ads/business-A-compliance-linkedin-1200x627.png)

![Business ad B: conversion hook](ads/business-B-conversion-linkedin-1200x627.png)

### Analytics: north star and KPIs, measured without personal data

**North star metric: verified checks per month.** It moves only when both sides are working: businesses are integrated and people have Passes they actually use. It's also the revenue driver, since most revenue is per check.

| Stage | KPI | Target | How it's measured |
| --- | --- | --- | --- |
| **Reach** | Website visitors; impressions and click-through rate per ad variant | 25,000 visitors a month by month 12; CTR at or above the benchmarks (Meta 1.71%, LinkedIn 0.67%) | Plausible (cookieless, aggregate) on the marketing site; platform reports for ads; UTM codes per variant |
| **Activation** | Consumers: install to activated Pass. Businesses: sandbox sign-up to first live check | Passes: 45% (the P&L assumption); merchants: 50% within 14 days | Activation counted per campaign code in the install link (no identity); onboarding events counted in aggregate per business account |
| **Retention** | Pass churn; merchant churn; checks per active Pass | Pass churn at or below 5% a month; merchant churn at or below 2 to 3% a month; 1.5 or more checks per Pass per month | Monthly counts from the registry (active commitments, which contain nothing personal) and from merchant billing |
| **Revenue** | Revenue; ARPA; average fee per check; LTV to CAC; payback | Year 1 $155,957, year 3 $2.21M; LTV to CAC at least 3x (the plan says 8.1x); payback under 12 months (the plan says 4.6) | Stripe billing and the P&L, reconciled monthly |
| **Product quality** (for each business) | Pass rate; completion and drop-off; median time to verify; fraud caught | Completion well above an ID upload's 22 to 28%; median time to verify under 10 seconds | The Analytics page, computed from check records only (status, outcome code, timestamps) |

**Keeping the "no personal data" promise.** decID's own analytics use no cookies, no fingerprinting and no third-party trackers inside the Pass or the verification flow. The marketing site uses Plausible ($9 a month for 10,000 page views, no cookies, EU-hosted), or a self-hosted PostHog if more detail is needed. App analytics come only from Apple's opt-in App Analytics. Growth is attributed per random invite or campaign code, never per person, and the business KPIs are computed from the same non-personal check records the dashboard lists. If a metric would need personal data to compute, decID doesn't compute it.

---

## 14. Profit and Loss

The full model is in the attached workbook, **`decID-PnL.xlsx`**. It has eight sheets: Assumptions (every input in blue, with a source or a rationale), Revenue Build, User Acquisition, Costs, P&L (monthly for 36 months, months 37 to 60 grouped, plus annual years 1 to 5), Unit Economics, Break-even & Funding, and Charts. Everything is a live Excel formula (8,516 of them, with zero errors after recalculation), so changing an assumption changes every number. Month 1 is January 2027, when the seed round is assumed to close.

### Summary

| | Year 1 (2027) | Year 2 (2028) | Year 3 (2029) | Year 4 (2030) | Year 5 (2031) |
| --- | --- | --- | --- | --- | --- |
| Per-check fees | $70,779 | $546,329 | $1.27M | $2.12M | $2.98M |
| Compliance subscriptions | $11,209 | $172,462 | $545,186 | $1.09M | $1.61M |
| Issuance fees | $73,970 | $281,431 | $395,673 | $563,073 | $750,722 |
| **Total revenue** | **$155,957** | **$1.00M** | **$2.21M** | **$3.77M** | **$5.34M** |
| COGS | $78,526 | $271,934 | $383,286 | $547,148 | $710,280 |
| Gross margin | 50% | 73% | 83% | 85% | 87% |
| Operating expenses | $840,008 | $2.07M | $2.85M | $3.28M | $3.56M |
| **Net income** | **-$762,577** | **-$1.34M** | **-$1.02M** | **-$56,764** | **$1.07M** |
| Cumulative cash from operations (year end) | -$762,577 | -$2.10M | -$3.12M | -$3.18M | -$2.10M |
| Active merchants (year end) | 30 | 216 | 463 | 771 | 1,082 |
| Active Passes (year end) | 76,335 | 311,409 | 535,406 | 807,774 | 1,123,499 |
| Run-rate ARR (year end) | $371,492 | $1.61M | $2.83M | $4.52M | $6.07M |
| Employees (year end) | 6 | 11 | 14 | 15 | 16 |

![Revenue vs total costs, with break-even marked](charts/revenue-vs-costs.png)

### Break-even and funding

| | |
| --- | --- |
| Break-even (first month of positive net income) | **Month 43 (July 2030)** |
| Cumulative cash trough | **$3.31M**, in month 42 |
| Peak monthly net burn | $138,832 |
| Funding ask (trough plus about 6 months of peak burn, rounded up) | **$4.25M seed** |
| Lowest cash balance with the round | $935,052 (about 6.7 months of peak burn) |

![Cumulative cash and the seed round](charts/cumulative-cash.png)

**Use of funds.** The $3.31M trough is split by gross spending up to the trough month, and the rest is buffer: go-to-market (sales, marketing and acquisition) $1.55M (37%); product and engineering, including the native Pass app, $804,953 (19%); G&A, insurance and tools $435,853 (10%); cost of service $388,022 (9%); security audits and SOC 2 $78,514 (2%); legal, compliance and trademark $55,979 (1%); and a runway buffer of $935,052 (22%).

### CAC and unit economics

Merchant CAC is **$2,311** over years 1 to 3 (**$1,988** in year 3), and blended consumer CAC is **$0.53** per Pass ($9.50 on paid channels alone). Revenue per merchant is **$517** a month in year 3, and merchant lifetime gross profit is **$16,088**, giving an **LTV to CAC of 8.1x** (5.8x if all consumer acquisition is charged to merchants) and a **4.6-month payback**. The average fee per check is $0.091 in year 3, with about 96% gross margin per check.

![Revenue by stream](charts/revenue-mix.png)

### Key assumptions

| Assumption | Value | Basis |
| --- | --- | --- |
| Checks per online merchant per month | 6,000 | Half the midterm's 12,500 for large retailers, to allow for smaller shops |
| Checks per venue per month | 2,000 | The midterm's 25,000 entries a year |
| Merchant churn per month | 2% online, 3% venues, 2.5% later verticals | SMB SaaS benchmarks of 3 to 7%, adjusted for a compliance tool |
| Plan mix in year 3 | 45% Pay as you go, 42% Compliance, 13% Scale | Assumption; larger merchants carry more checks |
| First-time Pass share of checks | 12% in year 1, falling to 1.8% by year 5 | Assumption: most customers are new early on, fewer as Passes spread |
| Issuance fee billable | 85% of new Passes | Assumption: some Passes start from invites |
| New Passes with a wallet licence (no ID-check cost) | 30% in year 1, rising to 60% | Apple and Google list no verifier fee; state coverage is growing |
| Partner ID check | $0.80 per new Pass otherwise | Veriff's public entry price |
| Hosting and on-chain | $600 a month base plus $0.0004 a check; L2 fee $0.005 per transaction, 50 checks per anchor | AWS RDS pricing; growthepie median L2 fee about $0.0015, with a 3x buffer |
| Payments | 3.2% of revenue | Stripe card, ACH and Billing fees, blended |
| Salaries and burden | §5 table; 22% burden | Pave, RepVue, Indeed, Salary.com, SpotDraft, BLS |
| Security and compliance | Audit $40K (month 3), re-audits $15K a year; SOC 2 platform $10K a year, Type I $12K, Type II $35K | Sherlock 2026; Vanta, Drata and SOC 2 auditor benchmarks |
| Tax | 21% federal once cumulative profit is positive | Federal corporate rate |

**Compared with the midterm.** The midterm SOM was about $2.4M of ARR by year 3, built bottom-up from 40 online retailers, 600 venues, 300 compliance subscribers and 100,000 Passes. The model's year-3 revenue of $2.21M is close to that. Its month-36 run rate of $2.83M is higher even though it ends year 3 with fewer merchants (463 rather than 640), because 55% of merchants are on paid plans and issuance fees follow first-time users rather than a flat 100,000 Passes.

**Conservative scenario.** Switching `Assumptions!B6` to "Conservative" applies 30% fewer merchant wins, 20% fewer checks per merchant, 1.5 times the churn and 30% costlier ads. Year-3 revenue falls to $1.16M, the business **doesn't break even within 60 months**, and the cash need doubles to about $8.0M. I'm not hiding that. It's why the plan sets a checkpoint at month 18: if pilots convert at the conservative rate, I'd slow hiring (the second and third account executives and the partnerships lead move out by six months) and either raise a bridge or narrow to whichever segment performs best.

---

## 15. Technology Due Diligence

### The core technology

decID is a W3C Verifiable Credential issued to a key that lives on the person's phone, presented with selective disclosure so a business learns only the one claim it asks for, and checked against a public registry on a blockchain so status can be confirmed without calling the issuer. Every check produces an Ed25519-signed receipt, chained to the one before it per business and checkpointed on-chain, which is what makes the record tamper-evident even to decID. A Pass can be created from a mobile driver's licence using the ISO 18013-7 standard over the browser's Digital Credentials API, asking the wallet only for "over 18" and "over 21".

### Features and the technology each needs

| Feature or user story | Technology |
| --- | --- |
| Verify once (stories 1, 13) | W3C VC 2.0 as SD-JWT (RFC 9901), Ed25519 issuer keys (`did:key`), a salted commitment registered on `CredentialRegistry` (Solidity) with an EIP-712 authorization |
| Pass from a wallet licence | ISO 18013-7 Annex C request, HPKE encryption, `@auth0/mdl` licence verification plus decID's checks, "one licence, one Pass" binding |
| One-tap answer with consent (stories 2, 4) | Selective disclosure of exactly the requested claims; an EIP-712 presentation proof binding nonce, audience, claims and expiry |
| Online checkout and the SDK (stories 1, 7) | decID Verify REST API (`/api/v1/*`), bearer API keys stored hashed, a TypeScript SDK, OpenAPI 3.1 generated from zod schemas |
| Venue door and match code (story 3) | A single-use session with a QR code; a match code derived from the holder's signature, shown on both screens |
| Device unlock | WebAuthn passkeys with user verification (`@simplewebauthn`) |
| Fraud signals (story 11) | A rules engine plus Poisson tests over check records; a per-business, per-day pseudonym deleted after 48 hours |
| Signed receipts and the auditor export (story 12) | Ed25519 JWS receipts, a SHA-256 hash chain per merchant, `ReceiptAnchor` contract checkpoints, a public JWKS, `verify-receipts` CLI |
| Compliance assistant | Pattern-matched intents with answers computed from receipts (no LLM, so no invented numbers) |
| Revocation (story 5) | Issuer revocation on the registry; account recovery that supersedes the lost wallet |
| **New:** onboarding, pricing, Analytics (stories 8 to 10) | `pricing.json` shared with the P&L; a sandbox merchant with `dk_test_` keys; `analytics.ts` computing KPIs from non-personal records |
| **New:** invite loop (story 6) | Random invite codes, issuance for the friend, attribution counted per code |

### The tech stack as it exists in the repository

| Layer | Today (prototype) | Production change |
| --- | --- | --- |
| Web app and API | Next.js 16 (App Router, route handlers), React 19, TypeScript 5.9, Tailwind 4, a strict nonce-based CSP | Same, deployed on managed containers (AWS Fargate or Vercel) behind a CDN |
| Database | SQLite (`better-sqlite3`) with a cross-process lease for issuer transactions | **Postgres** (AWS RDS), with the challenge store and leases moved there so many instances can share them |
| Blockchain | Hardhat 3 local chain; `CredentialRegistry`, `DemoGate`, `ReceiptAnchor` in Solidity 0.8.37 with OpenZeppelin; ethers 6 and viem | An **L2** (Base, Optimism or Arbitrum) for the registry and batched receipt anchoring, with gas sponsored by decID; possibly a privacy-preserving status list instead of per-credential records |
| Credentials and crypto | SD-JWT VC, Ed25519 (jose), EIP-712 and SIWE, HPKE, ISO mDL, passkeys | Keys in an HSM or KMS; real IACA trust roots (the AAMVA Digital Trust Service) for wallet licences |
| Wallet | An embedded web wallet in IndexedDB, encrypted with a passphrase | A **native iOS and Android Pass app with Secure Enclave or StrongBox keys**, plus Apple Verify with Wallet and Google Wallet verifier registration |
| Hosted prototype | The whole stack in one browser tab (esbuild bundle, an in-page EVM), deployed to GitHub Pages | Stays as the public demo and sales tool |
| Testing | Vitest (178 tests), Hardhat contract and fuzz tests (100% contract coverage), Playwright end-to-end, axe accessibility, a 68-attack red team, a multi-instance test, CI on GitHub Actions | Adds load tests against the L2 and Postgres, plus the external audit and SOC 2 controls |

### Intellectual property created

The original source code (contracts, credential profile, verifier core, receipt chain and anchoring, fraud engine, assistant, Pass and dashboard UI, hosted-prototype runtime and the analytics), the design system (`docs/DESIGN.md`), the credential profile and receipt formats, the brand (name, tagline, logo), and the patentable methods listed in §11 (anchored per-business receipt chains, one licence one Pass, the per-day pass-back pseudonym, signature-derived match codes, per-code growth attribution). It is all copyrighted, and the brand and possibly the methods can be protected further as described in §11.

### Scale plan (from `docs/PERFORMANCE.md` and the multi-instance test)

Measured on a 4-core machine shared by the benchmark client, the app and the chain, one verification takes **20.5 ms at p50** (28.2 ms at p95), after a fix that cut it from 51 ms by removing a 10 ms batching delay in the RPC client and a third sequential round trip. Under load, throughput levels off at **about 80 verifications per second** (77.1 at 8 concurrent clients, 85.1 at 32). That limit is the machine's CPU, not lock contention: latency grows linearly and nothing fails. The verifier is stateless apart from the single-row, atomic challenge consumption, so it scales horizontally. `npm run test:multi-instance` runs two app instances sharing one database and issuer key: **60 of 60** cross-instance presentations and **8 of 8** concurrent cross-instance revocations succeeded, with an intact audit chain. Before the lease fix, 2 of 4 revocations failed.

The P&L's peak is about **35 million checks in year 5**, or about 1.1 checks per second on average and perhaps 50 per second on a busy Saturday night. At 80 per second per small instance, two or three instances behind a load balancer handle that, so the scaling work is moving the challenge store and leases to Postgres, batching on-chain writes (one registry write per new Pass and one anchor per 50 checks is already in the cost model), and running a dedicated transaction signer.

### Security evidence

- **68 of 68** red-team attacks blocked against a live local stack: credential forgery, impersonation and replay, registry and chain attacks, API abuse, selective-disclosure attacks, privacy probes, audit-trail attacks, device unlock and fraud, and forged or relayed government IDs (`docs/REDTEAM-REPORT.md`). The harness itself is mutation-tested.
- **Contracts:** 37 tests, 8 fuzz properties with 1,000 runs each, 4 stateful invariants, and 100% line coverage.
- **178 unit and integration tests**, including interoperability with independent libraries and W3C conformance, an OpenAPI conformance test, and a chain-outage test showing the verifier fails closed.
- **End to end:** the full product test and the 87-check hosted-prototype test, both with axe accessibility audits.
- **Privacy regression:** every transaction and event is scanned for sample personal values, and none appear.

### What isn't production-ready yet

- No external security audit (budgeted for month 3) and no SOC 2 (months 6 to 21).
- No real issuer, and no real Apple or Google Wallet licence tested end to end. The government-ID flow is proven with a test DMV and a test wallet.
- The wallet is a web wallet. Production needs the native app with hardware-backed keys.
- SQLite and a local chain, not Postgres and an L2.
- Presentations are linkable across businesses (same credential, same commitment). Unlinkable presentations (BBS-style signatures or batch issuance) and a privacy-preserving status list are on the roadmap.
- Key rotation works, but it isn't yet published through an updatable DID method.
- No legal review of whether receipts satisfy each state's alcohol record-keeping rules.

### Funding needed to build it

The technology budget inside the $4.25M round is about **$805,000 of product and engineering** up to the trough (founding engineer, iOS engineer, two more engineers over time), **$78,514 of security audits and SOC 2**, and hosting, on-chain fees and the ID checks behind new Passes inside cost of service ($388,022). Engineering payroll runs at $311,100 in year 1, rising to $707,600 in year 3 (P&L).

---

## 16. Investor Presentation

**Deck:** https://zacharytchung.github.io/decID/deck/ (14 slides in the browser: arrow keys or clicks to move, F for full screen, N for the presenter view with the talking points and a timer). Downloads: `decID-Deck.pdf` and `decID-Deck.pptx` (speaker notes in the notes pane) at https://zacharytchung.github.io/decID/files/. I built it in the repo (`site/deck/`) instead of Lovable, following the spec in `PITCH-DECK-UPDATE-PROMPT.md` and the midterm feedback (§2).
**Pitch video:** linked on the submission page, https://zacharytchung.github.io/decID/submission/, and in the submission email. It is recorded with `PITCH-RECORDING-GUIDE.md`.

**Storyline (14 slides, about 8 minutes 15 seconds; word-for-word script in `PITCH-SCRIPT.md`):**

1. **Title.** "Prove you're 21. Nothing else."
2. **Problem.** You hand over everything to prove one fact; ID photos leak; customers quit.
3. **Why now.** Laws require checks, and phones can now share one fact.
4. **Solution.** Verify once, answer with one tap, the business gets yes plus a receipt.
5. **Live demo.** Checkout, the door with matching codes, the under-21 refusal.
6. **Published research.** Labelled as published research, not yet my own interviews: 67% would rather share only the age confirmation and 65% want to verify once (Jumio 2026), 52% would abandon over a selfie check (LexisNexis 2025), plus 87 checks and 68 attacks blocked. The business interviews are named as the next step.
7. **Market.** TAM $44.2B, SAM about $5.4B, year-3 revenue $2.21M from about 460 merchants, each tied to a channel.
8. **Competition.** The only option that shares one fact *and* gives proof.
9. **Business model.** Businesses pay, people don't, no ads; the three plans against published Veriff, Persona and Yoti prices.
10. **Go-to-market.** The 60-day pilot, partnerships, self-serve, the door and invite loop; CAC $2,311, LTV to CAC 8.1x.
11. **Financials.** Revenue to $5.34M, break-even in month 43, trough $3.31M.
12. **Technology and moat.** Receipts anchored on a blockchain, open standards.
13. **Founder.** Why I'm the person to build this, Claude Code as my build partner, the hiring plan and the advisors I'm recruiting.
14. **Ask.** $4.25M seed, use of funds, and one specific pilot: an online alcohol retailer and an LA bar for 60 days, targeting 2,000 verified checks and 85% completion.

---

## 17. Promotional Video

**Watch:** https://zacharytchung.github.io/decID/media/ (the landing page of the prototype embeds it too). Files: `video/decID-promo-1920x1080.mp4` and the vertical `video/decID-promo-1080x1920.mp4`, 69.5 seconds each.

The video was produced from real screen recordings of the prototype, cut with title cards and captions in decID's type and colours (`video/PROMO-STORYBOARD.md`). It runs: the promise; the problem (with the Discord breach figure); the consent sheet; the checkout getting a yes and a receipt; the door turning green with matching codes; an under-21 guest refused; fraud flagged on the dashboard; an operator's attempt to rewrite history caught by the blockchain; and a business signing up and running a test check; then an end card with the price and the link. The voiceover is an AI voice (a stock Kokoro voice, not mine) reading the storyboard script, over original music generated for it, mastered to −16 LUFS.

---

## 18. Video Podcast

**Watch:** https://zacharytchung.github.io/decID/media/#podcast (11:09). Script, chapters and how it was made: `PODCAST.md`; thumbnail: `podcast/podcast-thumbnail-1280x720.png`.

*Prove You're 21, Nothing Else: how one student built decID from a class comment, with an AI coding partner.* Two AI hosts, Maya and Leo, tell the story in the third person from my notes and build history, and the opening card says so. It covers where the idea came from (Professor Borquez mentioning in class that verifications could be put on a blockchain as proof of records), what decID does at a checkout and a door, building it with Claude Code and testing everything, what went wrong (the UI that looked AI generated, the confusing demo, a product grown too wide, running low on AI credits, and the midterm feedback that I hadn't yet talked to a single business), and where age checks are going: ID-upload breaches, new age-verification laws and IDs moving into phone wallets. Captions run throughout, and the picture cuts to the deck and the prototype recordings whenever the hosts mention them.

---

## 19. Sources

**Market and industry**
- MarketsandMarkets, Digital Identity Solutions Market (2025/2026): https://www.marketsandmarkets.com/PressReleases/digital-identity-solutions.asp
- Mordor Intelligence, Age Verification Market (2026): https://www.mordorintelligence.com/industry-reports/age-verification-market
- Liminal, age assurance market (PR Newswire, 2024): https://prnewswire.com/news-releases/liminal-report-projects-10-4-billion-global-market-for-age-assurance-by-2029--302303085.html
- Juniper Research via TechRepublic: https://www.techrepublic.com/de/article/news-digital-identity-market-growth/ ; Frost & Sullivan: https://store.frost.com/digital-id-solutions-market-global-2025-2030.html
- IBISWorld, Online Beer, Wine and Liquor Sales (2026): https://www.ibisworld.com/united-states/industry/online-beer-wine-liquor-sales/5087/ ; Bars and Nightclubs, number of businesses (2025): https://www.ibisworld.com/united-states/number-of-businesses/bars-nightclubs/1685/
- US Census, NAICS 722410 Drinking Places (2023): https://data.census.gov/profile/72241_-_Drinking_places_(alcoholic_beverages)
- IWSR, ecommerce outlook (Dec 2025): https://www.theiwsr.com/insight/resilient-ecommerce-channel-poised-for-renewed-growth/ ; US ecommerce (Mar 2024): https://www.theiwsr.com/insight/from-necessity-to-novelty-us-beverage-alcohol-ecommerce-is-evolving/
- Sovos ShipCompliant, 2026 DtC Wine Shipping Report: https://sovos.com/press-releases/2026-direct-to-consumer-wine-shipping-report-reveals-record-declines-as-market-downturn-deepens/

**Laws and platforms**
- *Free Speech Coalition v. Paxton*, Supreme Court opinion (2025): https://www.supremecourt.gov/opinions/24pdf/606us2r62_986b.pdf
- Ofcom, age checks in force (2025): https://www.ofcom.org.uk/online-safety/protecting-children/online-age-checks-must-be-in-force-from-tomorrow
- State adult-site laws (secondary tracker, 2026): https://www.recordinglaw.com/us-laws/age-verification-laws/
- App store age laws: Loeb & Loeb (2026) https://www.loeb.com/en/insights/publications/2026/06/childrens-online-privacy-2026-state-app-store-design-code-and-social-media-laws ; McDermott on California AB 1043: https://www.mcdermottlaw.com/insights/app-store-accountability-acts/
- eSafety Australia (2026): https://esafety.gov.au/newsroom/media-releases/platforms-restrict-access-to-47-million-under-16-accounts-across-australia
- EU age verification and EUDI Wallet: https://www.insideprivacy.com/minors/eu-sets-the-clock-on-age-verification-rollout-urged-by-end%E2%80%912026/ ; https://www.garrigues.com/en_GB/garrigues-digital/european-digital-identity-wallet-now-has-timetable-tasks-be-completed-december
- Apple Wallet ID states (MacRumors, Dec 2026): https://www.macrumors.com/2026/12/05/apple-wallet-ids-coming-to-these-states/
- Apple Digital ID (Apple Newsroom, 2025): https://www.apple.com/newsroom/2025/11/apple-introduces-digital-id-a-new-way-to-create-and-present-an-id-in-apple-wallet/
- Apple Verify with Wallet: https://developer.apple.com/wallet/get-started-with-verify-with-wallet/ ; Google Wallet identity verification: https://developers.google.com/wallet/identity/verify ; Google ZKP (2025): https://blog.google/technology/safety-security/opening-up-zero-knowledge-proof-technology-to-promote-privacy-in-age-assurance/
- Chrome Digital Credentials API (2025): https://developer.chrome.com/blog/digital-credentials-api-shipped

**Breaches**
- Discord (2025): https://discord.com/press-releases/update-on-security-incident-involving-third-party-customer-service ; TechCrunch: https://techcrunch.com/2025/10/09/discord-suffers-data-breach-impacting-at-least-70000-users
- Tea app (NBC News, 2025): https://www.nbcnews.com/tech/social-media/tea-app-hacked-13000-photos-leaked-4chan-call-action-rcna221139
- IDScan.net (TechCrunch, Sep 2026): https://techcrunch.com/2026/09/10/id-verification-giant-idscan-confirms-data-breach-with-more-than-150-million-drivers-licenses-stolen/

**Consumer research**
- Carnegie Mellon CyLab, age verification field experiment (USENIX Security 2026): https://www.usenix.org/system/files/usenixsecurity26-lin-yanzi.pdf
- Jumio 2026 Online Identity Study: https://www.jumio.com/about/press-releases/identity-study-age-assurance-pressure/
- Fortune / All About Cookies (2026): https://fortune.com/2026/03/27/age-verification-laws-americans-survey-easily-circumventable ; https://allaboutcookies.org/age-verification-checks-survey
- LexisNexis Risk Solutions UK (2025): https://lexisnexisrisk.com/en-gb/business-services/press-room/2025/idv-checks-concerns
- California ABC, Minor Decoy Program, violation rate FY 2020-21 and FY 2022-23 (Apr 2024): https://www.abc.ca.gov/april-is-alcohol-awareness-month-spotlight-on-minor-decoy-program/
- Williams and Ribisl, internet alcohol sales to minors (UNC Gillings School of Public Health, 2012): https://sph.unc.edu/?p=61464

**Competitors**
- Veriff pricing: https://www.veriff.com/pricing ; AgeChecker.net pricing: https://agechecker.net/pricing ; IDScan pricing: https://idscan.net/pricing
- Persona Series D (2025): https://withpersona.com/blog/series-d ; Vendr on Persona: https://www.vendr.com/marketplace/persona
- TruAge and NCR Voyix (NACS, 2026): https://www.convenience.org/stay-current/news/2026/october/6/truage%C2%AE-age-verification-solution-integrated-across-ncr-voyix-point-of-sale-portfolio
- k-ID OpenAge and AgeKey (Business Wire, 2025): https://www.businesswire.com/news/home/20251110709762/en/Newly-Launched-OpenAge-Initiative-Introduces-AgeKey
- Yoti (2026): https://www.globaldatinginsights.com/featured/yoti-uk-fastest-growing-companies/ ; Incode (2026): https://www.businesswire.com/news/home/20260731130229/en/Incode-Named-a-Leader-in-the-2026-Gartner-Magic-Quadrant-for-Identity-Verification-for-the-Third-Consecutive-Year

**Marketing benchmarks and costs** (full table in `research/costs-and-benchmarks.md`)
- WordStream, Facebook ads benchmarks (2025): https://www.wordstream.com/blog/facebook-ads-benchmarks-2025 ; Google Ads benchmarks (2025): https://www.wordstream.com/blog/google-ads-benchmarks-2025
- Affect Group, Meta CPM (2025): https://affectgroup.com/blog/meta-ads-cpm-in-the-us-2025-benchmarks-for-facebook-and-instagram/ ; Reddit CPC (2025): https://affectgroup.com/blog/reddit-ads-average-cpc-2025/
- Triple Whale, TikTok benchmarks (2025): https://www.triplewhale.com/reports-guides/tiktok-benchmarks ; WebFX: https://webfx.com/blog/social-media/tiktok-benchmarks
- Metadata.io, LinkedIn ad benchmarks (2025): https://metadata.io/resources/blog/linkedin-ad-benchmarks/
- Singular, Q2 2026 quarterly report: https://www.singular.net/quarterly-report-2026-q2/
- Adapty, State of Onboarding: https://adapty.io/state-of-onboarding/report/ ; GrowSurf referral benchmarks: https://growsurf.com/statistics/referral-program-benchmarks/ ; Saxifrage k-factor: https://www.saxifrage.xyz/post/k-factor-benchmarks
- Cvent, trade show statistics: https://cvent.com/en/blog/events/trade-show-statistics ; WSWA Access LIVE: https://accesslive.wswa.org/exhibit
- Pave, founding engineer pay: https://pave.com/blog-posts/how-much-comp-should-the-first-engineer-get ; Carta (2025): https://carta.com/data/startup-compensation-h1-2025/ ; RepVue: https://repvue.com/salaries/account-executive ; BLS ECEC (2026): https://www.bls.gov/news.release/ecec.nr0.htm
- SOC 2: https://www.vanta.com/collection/soc-2/audit/soc-2-audit-cost ; https://soc2auditors.org/insights/soc-2-type-2-audit-cost/ ; Sherlock audit pricing (2026): https://sherlock.xyz/post/smart-contract-audit-pricing-a-market-reference-for-2026
- USPTO 2025 fee changes: https://www.uspto.gov/trademarks/fees-payment-information/summary-2025-trademark-fee-changes
- AWS RDS pricing: https://www.bytebase.com/dbcost/rds/instance/db.t4g.medium/ ; growthepie L2 fees: https://www.growthepie.com/fundamentals/transaction-costs ; Stripe pricing: https://stripe.com/pricing
- Meta alcohol ad policy: https://transparency.meta.com/policies/ad-standards/restricted-goods-services/alcohol/ ; LinkedIn ads policy: https://www.linkedin.com/legal/ads-policy

**Growth and analytics**
- Holiday, R. (2014). *Growth Hacker Marketing* (revised ed.). Portfolio/Penguin. ISBN 9781591847380: https://www.penguinrandomhouse.com/books/315135/growth-hacker-marketing-by-ryan-holiday/
- CLEAR Q4 2025 results: https://ir.clearme.com/news-events/press-releases/detail/177 ; Dropbox "Startup Lessons Learned" (2010): https://www.slideshare.net/slideshow/dropbox-startup-lessons-learned-3836587/3836587
- Plausible: https://plausible.io/ ; PostHog pricing: https://posthog.com/pricing ; Apple App Analytics opt-in: https://developer.apple.com/help/app-store-connect-analytics/engagement/app-usage

**Name checks (Dec 8, 2026)**
- USPTO Trademark Search, queries DECID, DEC ID and DECIDE (Dec 9, 2026): https://tmsearch.uspto.gov/search/search-information (screenshots and saved rows in docs/final/legal/)
- RDAP .com registry lookups for getdecid.com, decidpass.com and decid.com (Dec 9, 2026): https://rdap.verisign.com/com/v1/domain/decidpass.com
- Trademarkia "decid": https://www.trademarkia.com/search/trademarks?q=decid ; DECIDE Reg. No. 7310971: https://gleanmark.com/trademark/uspto-90980776 ; DECIDE Serial 90156382: https://trademarkdir.com/trademark/decide-90156382

**decID's own evidence** (in the repository)
- `docs/PERFORMANCE.md`, `docs/REDTEAM-REPORT.md`, `docs/SECURITY.md`, `docs/ARCHITECTURE.md`, `docs/final/PROTOTYPE-CHANGELOG.md`, `docs/final/PNL-SUMMARY.md`, `docs/final/decID-PnL.xlsx`
