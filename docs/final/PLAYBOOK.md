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
| Pitch deck | https://zacharytchung.github.io/decID/deck/ |
| P&L workbook | `decID-PnL.xlsx` (attached) |
| Promo video, podcast and ads | https://zacharytchung.github.io/decID/media/ |
| Trello board | https://trello.com/b/YbFHJeTH/decid |
| Everything, including the pitch video | https://zacharytchung.github.io/decID/submission/ |
| Source code | https://github.com/ZacharyTChung/decID |

The prototype runs on demo data: the people are made up, the ID issuer is simulated, and the blockchain runs privately inside the page. Every outside number in this document has a source in §19, and when a number is my own assumption I say so.

---

## 1. High Level Overview

Every time you buy a drink or walk into a bar, you hand a stranger your whole ID, with your name, address, birth date and licence number on it, just to prove one fact. decID fixes that. You get verified once, from the licence already in your phone's wallet or through a trusted issuer, and you get a **decID Pass**. After that, an online shop, a delivery driver or a bar door asks one question, "are you 21 or older?", and gets a signed yes or no. The business never sees anything else, so it has nothing to store and nothing to leak, and it gets a signed receipt that a regulator can check without trusting decID or the business.

The problem is real and getting bigger. Age checks are required in more places every year, and the usual way to comply is to collect ID photos, which pile up and get breached: a vendor handling Discord's age appeals exposed about 70,000 government ID photos in October 2025, and IDScan.net, a scanner that bars use at the door, confirmed a breach in September 2026. People hate the process too. In a Carnegie Mellon field study, only 22 to 28% of people finished an ID upload, compared with 99% for a checkbox.

I'm starting where a check is legally required on every sale: online alcohol sellers and delivery, then bars and venues in Los Angeles. Businesses pay per check (from $0.15, or $0.08 and $0.05 on the monthly plans) plus a one-time $1.00 when their check activates a new Pass. People never pay, and decID will never run ads or sell data. In my model, decID reaches **$2.21M of revenue in year 3**, breaks even in **month 43 (July 2030)**, and needs a **$4.25M seed round**.

---

## 2. Overview and Industry Research

### What changed since the midterm

Professor Borquez ran my demo end to end and liked the product thinking, and he was direct about what was missing. Here is what he asked for and what I did:

- **Real customer evidence.** Every number I had came from someone else's study, and I hadn't talked to a single business. I relabelled the research as published research everywhere, added business-side sources, and rebuilt my interview guide around his question: "If a regulator asked you to prove you checked a customer last Friday, what would you show?" I haven't run those interviews yet, and I say so in §6.
- **Tie the SOM to channels.** The SOM now comes straight from the P&L: 608 merchants won in years 1 to 3 (288 through POS and delivery partners, 222 through direct sales, about 100 through LinkedIn ads and trade shows), about 460 still active at the end of year 3.
- **Use published competitor prices.** Veriff publishes $0.80 to $1.89 a check, Persona charges $1 a check after 500 on its startup program, and Yoti lists £1.80 to £2.50 on the UK G-Cloud.
- **Finish the legal checks.** I searched the USPTO's own site, looked up the domains at the registry, and picked a name and handles (§11).
- **Include the original prompt.** The appendix in §10 now has the full prompts, word for word.
- **Fix the deck.** The research slide is labelled honestly, there's a founder slide, and the ask is one specific 60-day pilot with a target.
- **Cut the scope and find a pilot.** The story is now only alcohol, online and at the door. The pilot is the first thing on the roadmap.

My own takeaway from the midterm was similar: the product had become too wide to explain in a sentence, and the demo confused people. So I narrowed the story, rebuilt the demo around one guided path, and built the business side the midterm didn't have.

### The industry and the market

decID sits where two markets meet. Digital identity is the broad one, at **$44.2B in 2025** growing about 20% a year (MarketsandMarkets). Age verification is the part I compete in directly, at **about $5.4B in 2025**, growing about 17% a year (Mordor Intelligence). My first customers are US online alcohol sellers, a $4.4B channel in 2026 (IBISWorld), and the country's roughly 40,000 drinking places (US Census).

| Layer | What it is | Size |
| --- | --- | --- |
| TAM | Global digital identity | $44.2B (2025), 20% a year |
| SAM | Age verification | About $5.4B (2025), about 17% a year |
| SOM | US online alcohol and 21+ venues, then cannabis, vape and ticketing | $2.21M revenue in year 3, about 460 merchants (my P&L) |

### Why now

The law and the phone are moving in the same direction. The Supreme Court upheld Texas's age verification law in June 2025, the UK started enforcing age checks in July 2025, and California's app store age signal law takes effect in January 2027. Meanwhile, driver's licences are already in Apple Wallet in 16 states plus Puerto Rico, Apple added a passport-based Digital ID in November 2025, and Chrome and Safari can now ask a phone's wallet for a single fact. For the first time, a private age check is something a normal person can actually do.

---

## 3. Competitive Analysis

I'm not trying to replace ID vendors or phone wallets. decID reuses their one-time verification so that the frequent part, the checks, stops moving personal data around, and it adds the record a business needs.

| Competitor | How it works | Where decID is different |
| --- | --- | --- |
| Persona, Veriff, Jumio, Yoti (ID upload and selfie) | A document photo and a face match every time; Veriff publishes $0.80 to $1.89 a check | Every check moves an ID image to a vendor. decID shares one fact, for a fraction of the price |
| ID scanners (IDScan.net, Intellicheck) | Door staff scan the licence barcode | They read and often store the whole licence, and IDScan's 2026 breach shows the risk |
| TruAge | A licence scan at convenience store registers | Built for the register, not for online checkout or a club door |
| Apple and Google Wallet IDs | The phone shares one fact from a licence | Great for people, but the business gets no record it can show a regulator. decID builds on them |
| k-ID AgeKey | A free, reusable age credential for online platforms | The closest competitor. decID adds signed receipts for the business and works at the door |

If you put these on a 2×2, with "shares one fact or the whole ID" on one axis and "gives the business proof or not" on the other, decID is the only one in the corner that shares one fact and gives proof. The biggest threat is Apple or Google adding receipts themselves. My answer is to be the neutral layer across both wallets, with receipts anchored on a public blockchain that no single company controls, including mine.

---

## 4. SWOT (updated)

| Strengths | Weaknesses |
| --- | --- |
| Shares one fact, so the business has nothing to breach | A two-sided cold start: businesses want customers with Passes, and customers want places that accept them |
| Signed receipts anchored on a blockchain that a regulator can check | I'm a solo founder with no sales or compliance law experience yet |
| One Pass for checkout, delivery and the door | No real issuer or wallet registration yet, and no outside security audit |
| A working prototype with 178 unit tests, 87 end-to-end checks and 68 of 68 attacks blocked | The P&L rests on assumptions I haven't tested with real businesses |
| **Opportunities** | **Threats** |
| New age laws keep creating required demand | Apple or Google could add receipts to their wallets |
| Mobile IDs are spreading fast | k-ID's AgeKey is free and backed by Discord |
| POS and delivery platforms can bring hundreds of merchants at once | Every state defines acceptable checks differently |
| ID scanner breaches give venues a reason to switch now | People are sceptical of "blockchain" and of age checks in general |

---

## 5. Team Overview

This is a solo project, so the team today is me. I'm a junior at USC in a dual degree, computer science at Viterbi and business administration at Marshall. I do undergraduate research in USC's Networked Systems Lab, which is where I learned to read protocols and think about how systems fail, and I build iOS apps on my own, which matters because the next big piece of decID is a native Pass app. I also co-founded CodeCanBridge, a nonprofit that teaches coding to students with special needs, and I'm Operations Chair for ACM at USC. Both taught me how to get things done with a small budget and how to explain technical ideas to people who don't care about the technology, which describes most bar owners.

I built the prototype myself using Claude Code as a coding tool. My rule was that nothing counted as done until an automated test proved it, which is why the repository has 178 unit tests, an 87-check end-to-end test and a 68-attack red team. The prompts I used are in §10.

My gaps are sales and compliance law, so the P&L hires to fill them: a founding engineer in month 1, an account executive in month 4 (when the first pilot starts), an iOS engineer and a growth marketer in month 7, and compliance counsel in year 3, with outside counsel before that. That's 6 people at the end of year 1 and 14 by year 3. I'm also recruiting two advisors: a compliance advisor with alcohol beverage control experience, and an operator from an alcohol delivery or venue group.

---

## 6. Focus Group (updated)

I want to be upfront here. I haven't run my own survey or interviews yet, and that was the biggest gap in Professor Borquez's feedback. So this section has three clearly separate parts: what published research says, a simulated persona panel that I used only to sharpen my questions, and the interviews I'll run next.

### What published research says

The consumer side is strong and consistent. In Jumio's 2026 study of 8,003 adults, 67% said they'd be more comfortable sharing only that they meet the age requirement, and 65% would rather verify once and reuse it, which is exactly what decID does. 79% of Americans worry about privacy when verifying their age (All About Cookies via Fortune, 2026), 52% of UK adults would abandon a purchase over a selfie check (LexisNexis, 2025), and in Carnegie Mellon's field study only 22 to 28% finished an ID upload.

![Consumer attitudes to age checks, published surveys](charts/research-consumer-attitudes.png)

The business side is thinner. Sellers do fail checks: 16% of California licensees sold to an underage decoy in 2022-23 (California ABC), and a 2012 UNC study found minors succeeded 45% of the time when ordering alcohol online. What I couldn't find is any study showing that a business would pay to prove it checked. That is the claim my business model rests on, so it's the first thing the interviews have to test.

![Published measurements of failed age checks](charts/research-business-risk.png)

### A simulated persona panel (not real people, not data)

> These six personas were written with an AI model from the research above. They aren't real people, nothing here is a quote, and nothing in the P&L or the deck depends on them. I used them only to stress-test my interview questions.

| Persona | Likely reaction | What I need to find out |
| --- | --- | --- |
| Bartender at a busy LA bar | Likes the fast green screen; doubts guests will install anything on a Friday night | Will door staff use it if some guests don't have a Pass yet? |
| Owner of a small delivery business | Cares most about protecting the licence; cost per order matters more than design | Is proof of the check worth paying for? |
| Compliance officer at a multi-store retailer | Wants an auditor export and to know who's liable if decID gets it wrong | Does audit readiness sell the Compliance plan? |
| Student over 21 who goes out | Would try it to skip a line; privacy is a bonus | Does convenience beat privacy as the hook? |
| Student over 21 who orders online | Would use it at a checkout, but wouldn't download an app on spec | Is the checkout where people adopt? |
| Privacy-sceptical adult | Wants to know exactly what's stored; "blockchain" is a turn-off | Does the word blockchain help or hurt? |

### Next: interviews first, then the survey

I'll talk to five to eight businesses that are legally required to check age: two or three LA bar managers, two liquor store or delivery owners, and a compliance lead at a multi-store retailer. Following Professor Borquez's advice, I'll ask about their last audit or fine, what they use today, what it costs and who decides what to buy, and I won't describe decID until the end. The first question is his: "If a regulator asked you to prove you checked a customer last Friday, what would you show?"

After that comes a seven-question survey for at least 30 adults over 21, covering how often they get carded, how comfortable they are uploading a licence, whether they've abandoned a purchase over an ID check, and whether they'd use a Pass. A script in the repo turns the responses into charts. If businesses can't name a time they had to prove a check, I'll pitch decID on fewer lost checkouts instead of audits and lower the Compliance plan's share in the P&L.

---

## 7. Product Plan

decID has two sides. **decID Pass** is the consumer app: you get verified once, and when a business asks a question, your phone shows exactly what they'll learn and what they won't before you share. **decID Verify** is the business side: a few lines of code for an online checkout, a door kiosk that turns green or red with a four-letter match code, and a dashboard with receipts, fraud alerts and analytics.

The features that matter most:

- **Verify once.** A Pass from the licence in your phone's wallet or a trusted issuer. It holds yes or no answers (18+, 21+), not your birth date.
- **One-tap answer with consent.** You see who's asking and what they won't see, then tap share.
- **Online checkout and the door.** The same Pass works at Hopline's checkout and at Neon Hall's door, where matching codes on both screens stop people from using a friend's phone.
- **Signed receipts anchored on a blockchain.** Every check leaves a receipt that even decID can't rewrite.
- **Fraud signals.** Passes handed back through the line, fakes, borrowed and revoked Passes are flagged.
- **New for the final:** self-serve sign-up with a plan, a test API key and a test check; pricing that matches the P&L; an analytics page computed without personal data; and a "Skip the ID line together" invite loop.

### User stories

1. As a 21-year-old buying beer online, I want to prove I'm 21 without uploading my licence, so my ID can't end up in a breach. *Done when the shop receives only "21 or older: yes" and a receipt.*
2. As a guest at a club, I want to get in by tapping my phone, so I don't hand my licence to a stranger. *Done when the door turns green and shows the same code as my phone.*
3. As a 16-year-old, I want to know before I share that the answer will be no. *Done when the phone warns me and the door learns only "not old enough".*
4. As a store owner, I want to sign up, pick a plan and get an API key myself. *Done when I can run a test check without talking to anyone.*
5. As a venue manager, I want pass rate, drop-off and fraud caught without anyone's personal data. *Done when the analytics page shows them from check records alone.*
6. As a compliance officer, I want proof we checked every customer that a regulator can verify without our database. *Done when an edited receipt is caught by the blockchain checkpoint.*

Each story has an automated test in the repo that proves it.

---

## 8. Major Milestones and Timeline

![decID milestones: done and the next 24 months](charts/gantt.png)

| When | Milestone |
| --- | --- |
| Fall 2026 | Assignment 1, the idea; the midterm prototype; the final (done) |
| Jan 2027 (month 1) | Close the $4.25M seed round; hire a founding engineer |
| Early 2027 | Five to eight business interviews; security audit (month 3) |
| Apr 2027 (month 4) | 60-day pilot with one online alcohol retailer and one LA bar; first account executive |
| Jul to Dec 2027 | Native Pass app; SOC 2 Type I (month 9) |
| Late 2027 | Live with real mobile IDs in Apple and Google Wallet |
| Jan 2028 (month 13) | First POS or delivery platform partnership |
| Jul 2028 (month 19) | Later verticals: cannabis, vape, ticketing |
| Jul 2030 (month 43) | Break-even |

---

## 9. Trello Board

**Link:** https://trello.com/b/YbFHJeTH/decid

I ran the project in short sprints, and each sprint ended with the tests passing and the work pushed to GitHub. The board has a list for each sprint, from Sprint 1 (the core protocol) to Sprint 6 (finishing and submitting), plus a backlog. Every card has a user story, acceptance criteria and the test that proves it, because a card only counts as done when its test passes.

---

## 10. Prototype (updated)

**Link:** https://zacharytchung.github.io/decID/ (nothing to install; it runs in the browser)

![The landing page](../deck-images/15-landing-hero.png)

The prototype runs decID's real code inside the page: the issuer's signing, the smart contracts on a private blockchain, the phone's signed answer, the verifier and the receipt chain. The only stand-ins are the simulated ID office and the made-up people.

The core mechanics are user authentication without accounts (the Pass creates its own key, and every answer is a signature for one request), the verification flow with signed receipts, data visualization on the dashboard and the analytics page, and a chat-style compliance assistant that answers questions like "Was order HL-4821 age-checked?" from the business's own receipts.

Since the midterm, I watched the prototype as a first-time user and fixed everything that confused me: there's now a landing page that says what decID is and who pays, one guided path (customer first, then business), one-tap demo people, and an accessibility fix. Then I added business sign-up, pricing, the analytics page, the invite loop and a Shopify-style install. The end-to-end test grew from 53 checks to 87, and they all pass.

![The analytics page after a busy night at Neon Hall](../deck-images/21-dashboard-analytics.png)

### Appendix: the prompts I used

**Midterm prompts**, in order. Short messages like "continue" are left out; the first prompt's full text is in `docs/PROMPTS.md`.

1. *[Initial specification: a decentralized identity prototype with holder, issuer and verifier roles, Next.js, a local blockchain and verifiable credentials, with synthetic data only and no real keys or funds.]*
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

**Final project prompts, word for word.** The briefs I wrote for the final are in `docs/PROMPTS.md` exactly as I sent them, and the Word and PDF versions of this playbook include them in full here.

<!-- include-final-prompts -->

---

## 11. Legal (updated)

**Trademark.** I searched the USPTO's own trademark site on December 9, 2026. "DECID" returned no results at all. "DECIDE" has 125 live marks, and several of them are registered for software in classes 9 and 42, including ones held by Norwich University Applied Research Institutes, Intuitive Research and Technology, and LockerDome. People will hear "decID" as "decide", so an examiner could raise likelihood of confusion. I plan to file the DECID word mark with the logo in classes 9, 42 and 45 ($350 per class, so $1,050 plus about $1,500 for an attorney), describe it narrowly as age and identity verification, and keep **PassProof** and **OneFact ID** as backup names. Screenshots of the searches are in `docs/final/legal/`.

**Domains and handles.** The .com registry shows decidpass.com and getdecid.com as unregistered (decid.com has been taken since 1997). I'm going with **decidpass.com** and **@decidpass** everywhere, with getdecid.com as a redirect. I couldn't confirm social handles without signed-in accounts, so I'll claim them when I register the domain.

**Privacy policy.** Even though businesses store nothing personal, decID still handles some data when a Pass is issued, so the policy has to be specific: what's used at issuance and not kept afterwards, the yes or no answer and receipt that a business receives, what sits on the blockchain (nothing personal, but it can't be deleted), the short-lived tag used to catch a Pass handed back (deleted after 48 hours), and the fact that Face ID stays on the phone. It also has to cover California's privacy law, Illinois's biometric law if face matching is ever added, and rules for minors, since under-21s can hold a Pass that answers "no".

**Terms of service.** They need to say what decID promises (that it ran the checks it describes) and what it doesn't (that the person at the door is who they appear to be, which is what the match code and door staff cover), that businesses stay responsible for their own licence conditions, and that nobody may use receipts to re-identify people.

**What I can protect.** The name, tagline and logo can be trademarked. The code, designs and documentation are copyrighted automatically. A few methods might be patentable, such as anchoring a business's signed receipt chain on a blockchain so the operator itself can't rewrite it, or the door match code derived from the holder's signature, though software patents are hard to get, so I'd talk to an attorney and consider a provisional application first. Because there are no tokens and no money moving on-chain, there are no securities or money-transmission issues.

---

## 12. Business Model

decID makes money from the businesses that are legally required to check age. The business has the legal obligation and gets most of the value, so the business pays, and the person proving their age pays nothing.

Value moves through three groups. Issuers, like the state DMV behind a wallet licence, vouch for a person once. The person carries that in their Pass and answers a business's question with one tap. The business gets the answer, a match code for the door and a signed receipt, without storing a single ID. The issuer is never told where the Pass is used, because businesses check its status on a public registry instead of calling the issuer.

**People are free on purpose.** Every extra step at checkout costs a sale, which is the whole lesson of the Carnegie Mellon study, and every new Pass makes decID more valuable to the next business. It's the same reason shoppers don't pay for Apple Pay.

**Pricing.**

| Plan | Price | Who it's for |
| --- | --- | --- |
| Pay as you go | $0.15 a check, no monthly fee | A single bar or a small online shop |
| Compliance | $149 a month plus $0.08 a check | Licensed sellers who need proof for a regulator: auditor export, fraud alerts, the assistant |
| Scale | $499 a month plus $0.05 a check | Multi-location venues, delivery fleets and platforms |

When a business's check is someone's first ever, decID charges a one-time **$1.00**, which covers the ID check behind the new Pass. Even the most expensive plan costs far less per check than Veriff's published $0.80 to $1.89.

**Channels and partners.** Merchants come through direct sales, then POS and delivery platform partnerships from year 2, plus LinkedIn, trade shows and self-serve sign-up. Consumers mostly arrive through the businesses themselves: the door QR, the checkout and invites from friends.

**Costs.** Serving a check costs well under a cent, so the gross margin per check is about 96%. The big costs are people and customer acquisition, followed by security audits, SOC 2, legal and insurance.

**No ads, ever.** decID's whole promise is that a business learns one fact. Ads would need exactly what decID refuses to collect, and would turn the user into the product, so ads only show up in this plan as a marketing cost.

---

## 13. Marketing Plan and Go-To-Market

decID has to win two audiences at once: businesses, who pay, and people, who need a Pass for the check to work. My plan is to land where the law forces a check, use each business as the channel to its own customers, and build sharing into the product so that consumer growth costs almost nothing.

### Organic vs paid

Most growth is organic, because the best channel is the business itself. In the P&L, 96% of new Passes in years 1 and 3 come from the venue door QR, the checkout and referrals, and paid consumer ads are a small supplement for launch cities and message tests ($31,500 in year 1, $174,000 in year 3). On the merchant side, year 1 is mostly direct sales, and from year 2, POS and delivery partners become the biggest source. So the plan moves from founder-led sales with paid tests in year 1, to partnerships in year 2, to referrals and self-serve from year 3.

### Social strategy

| Platform | Who's there | What I post |
| --- | --- | --- |
| Instagram | People 21 to 34 who go out | "Skip the ID line" moments at partner venues, short explainers on what the bar actually learns |
| TikTok | Students and young adults | 15-second demos of the door turning green, myth-busting |
| LinkedIn | Bar owners, compliance and operations managers | Compliance explainers, pilot results, my build story |
| Reddit and X | Privacy-minded people, press and regulators | Data-backed responses whenever an ID breach or a new age law makes the news |
| YouTube | Both | The promo video, the full demo and the podcast |

Beyond social, I'll pitch reporters within 24 hours of every ID breach, put table tents and door stickers with the QR code at pilot venues around USC and LA, publish developer docs and a sandbox so online shops can integrate without a sales call, and write state-by-state guides to alcohol delivery age checks, which bring in search traffic from businesses ready to buy.

### Growth hacking

Ryan Holiday's *Growth Hacker Marketing* argues that marketing starts inside the product: get product-market fit, find the growth hack, build in virality, then retain and optimize. For decID that means:

1. **Fit first.** The beachhead is narrow on purpose, and the pilot has to beat an ID upload's 22 to 28% completion by a wide margin before I spend on growth.
2. **The growth hack is the venue door.** A guest without a Pass at a door that only takes decID gets one in about a minute, and one venue brings its whole crowd. CLEAR grew from airports to stadiums the same way.
3. **Virality is built in.** After getting in, the Pass offers a "Skip the ID line together" invite. Nights out are group activities, and the reward is a venue perk rather than cash, which fits a privacy product.
4. **Retention.** A Pass gets reused at every visit, and businesses come back for the analytics and the weekly compliance report.

### Influencers

I'd start with creators who already explain breaches or bar life: privacy channels like Mental Outlaw (800K YouTube subscribers) and Naomi Brockwell (148.8K on TikTok), and bartending channels like The Educated Barfly (552K on YouTube) and Anders Erickson (654K), all checked on December 8, 2026. For campus creators and bar owners, I couldn't verify specific accounts, so I'd pick by criteria instead: based in LA, with an audience mostly over 21, 5K to 50K followers, and no history of promoting fake IDs. Every partnership is disclosed under the FTC's rules and aimed only at people over 21.

### ASO and SEO

In the App Store, the Pass would be **"decID Pass: Prove You're 21"** with the subtitle "Age check without showing ID", keywords like age verification, ID wallet, bar, club and skip line, and five screenshots that each make one promise ("Prove you're 21. Nothing else.", "See exactly what they learn.", "Skip the ID line."). It would only ask for a rating after a successful check. The website targets business searches like "age verification for alcohol delivery", "ID scanner alternative for bars" and "Shopify age verification app", since businesses are the paying customers, and ranking for them saves the $5.26 average Google cost per click (WordStream, 2025).

### Targeting and acquisition costs

| Persona | Where I reach them |
| --- | --- |
| A 23-year-old USC senior who goes out a few nights a month | Instagram and TikTok, ages 21 to 25 near partner venues |
| A 31-year-old who orders wine online and worries about breaches | Meta and Reddit, plus Google searches like "prove age without ID" |
| The owner of an online wine shop on Shopify | LinkedIn by job title and industry, and the Shopify App Store |
| A club's door manager who uses an ID scanner today | Trade shows, LinkedIn and direct sales |

Lookalike audiences are seeded only with businesses that signed up for the sandbox, never with consumer data. In the P&L, winning a merchant costs **$2,311** over years 1 to 3, falling to $1,988 in year 3 as partnerships take over. A Pass costs $0.53 on average across all channels, but $9.50 through paid ads alone, which is exactly why the plan leans on the door, the checkout and invites.

### The A/B ads

I made two pairs of ads, and each pair changes only the hook. The full test plan is in `ads/AB-TEST-PLAN.md`.

**For consumers on Instagram,** ad A leads with privacy ("Prove you're 21. Nothing else.") and ad B with convenience ("Skip the ID line."). It runs for 14 days on $1,000, measured on click-through rate against Meta's 1.71% benchmark.

![Consumer ad A: privacy](ads/consumer-A-privacy-feed-1080x1350.png){ width=48% } ![Consumer ad B: convenience](ads/consumer-B-convenience-feed-1080x1350.png){ width=48% }

**For businesses on LinkedIn,** ad A leads with compliance ("A signed receipt for every age check.") and ad B with conversion ("No ID uploads. No lost customers."). It runs for six weeks on $1,500, measured on click-through rate against LinkedIn's 0.67%, with sandbox sign-ups as the check that the winner brings real customers.

![Business ad A: compliance](ads/business-A-compliance-linkedin-1200x627.png)

### Analytics

My north star metric is **verified checks per month**, because it only grows when both sides are working, and most revenue is per check. Under it I track reach (site visitors and ad click-through rates), activation (installs that become a Pass, sandbox sign-ups that run a live check), retention (Pass and merchant churn), revenue (against the P&L) and product quality for each business (pass rate, drop-off and time to verify, all shown on the analytics page). Everything is measured without personal data: no cookies or trackers in the Pass or the check, cookieless analytics on the website, and growth counted per random invite code rather than per person.

---

## 14. Profit and Loss

The full model is in the attached workbook, `decID-PnL.xlsx`. Every input is on the Assumptions sheet with a source or my reasoning, and every number is a live formula, so changing an assumption changes everything downstream. Month 1 is January 2027.

| | Year 1 (2027) | Year 2 (2028) | Year 3 (2029) | Year 4 (2030) | Year 5 (2031) |
| --- | --- | --- | --- | --- | --- |
| **Revenue** | $155,957 | $1.00M | $2.21M | $3.77M | $5.34M |
| Gross margin | 50% | 73% | 83% | 85% | 87% |
| Operating expenses | $840,008 | $2.07M | $2.85M | $3.28M | $3.56M |
| **Net income** | -$762,577 | -$1.34M | -$1.02M | -$56,764 | $1.07M |
| Active merchants (year end) | 30 | 216 | 463 | 771 | 1,082 |
| Employees (year end) | 6 | 11 | 14 | 15 | 16 |

![Revenue against total costs, with break-even marked](charts/revenue-vs-costs.png)

**Break-even and the ask.** decID turns profitable in **month 43 (July 2030)**. The deepest point of the cash curve is **$3.31M** in month 42, so I'm raising **$4.25M**, which covers that plus about six months of buffer. The money goes mostly to winning merchants (37%) and building the product, including the native Pass app (19%), with 22% held as runway buffer and the rest on G&A, cost of service, security audits and legal.

**Unit economics.** A merchant costs $2,311 to win and brings $16,088 in lifetime gross profit by year 3, an **8.1x** LTV to CAC with a **4.6-month** payback. Gross margin starts at 50% in year 1, because the ID checks behind new Passes are expensive early on, and climbs to 83% by year 3.

**The assumptions that matter most** are 6,000 checks a month for an online merchant and 2,000 for a venue (both from my midterm estimates), monthly churn of 2 to 3% for merchants and 5% for Passes, and new Passes falling from 12% of checks in year 1 to under 2% by year 5 as more people already have one.

**The conservative case.** With 30% fewer merchant wins, 20% fewer checks, 50% more churn and 30% costlier ads, year 3 revenue falls to $1.16M, decID doesn't break even within five years, and it would need about $8M. I'm not hiding that. It's why I've set a checkpoint at month 18: if the pilots convert at the conservative rate, I slow hiring and narrow to whichever segment is working best.

---

## 15. Technology Due Diligence

**The core technology.** A Pass is a W3C Verifiable Credential tied to a key on the person's phone. When a business asks a question, the phone reveals only that one answer (selective disclosure), and the business checks the credential's status on a public blockchain registry instead of calling the issuer. Every check produces a signed receipt, chained to the one before it and checkpointed on the blockchain, which is what makes the record tamper-proof, even against decID. A Pass can be created straight from a mobile driver's licence using the ISO standard browsers now support, asking the wallet only for "over 18" and "over 21".

**The stack today and in production.**

| Layer | In the prototype | In production |
| --- | --- | --- |
| App and API | Next.js, React and TypeScript | The same, on managed hosting behind a CDN |
| Database | SQLite | Postgres |
| Blockchain | A local chain with three Solidity contracts | A low-cost layer 2 network, with decID paying the fees |
| Credentials | SD-JWT credentials, Ed25519 signatures, passkeys | Keys in a hardware security module, real state trust roots for wallet licences |
| Wallet | A web wallet in the browser | Native iOS and Android apps with hardware-backed keys |

**Intellectual property.** The source code, the design system, the credential and receipt formats, the brand, and the possibly patentable methods in §11.

**Scale.** One verification takes about 20 milliseconds, and a small server handles about 80 a second. At the P&L's peak of 35 million checks a year, that's about one check a second on average and maybe 50 on a busy Saturday night, so two or three servers are enough. The verifier is stateless, and I've tested two servers sharing one database with no failures.

**Security evidence.** 68 of 68 simulated attacks blocked, including forged credentials, replayed answers, borrowed phones and forged government IDs; 100% test coverage on the smart contracts; 178 unit tests; the 87-check end-to-end test; and a scan confirming no personal data ever appears in a transaction.

**What isn't ready yet.** No outside security audit or SOC 2 yet, no real issuer or real wallet licence tested end to end, a web wallet instead of a native app, and no lawyer's review of whether the receipts satisfy every state's record-keeping rules. All of these are in the plan and the budget.

**Funding the build.** About $805,000 of the round goes to product and engineering, $78,514 to security audits and SOC 2, and hosting and the ID checks behind new Passes sit in cost of service.

---

## 16. Investor Presentation

**Deck:** https://zacharytchung.github.io/decID/deck/ (14 slides; PDF and PowerPoint versions are at https://zacharytchung.github.io/decID/files/)
**Pitch video:** linked on https://zacharytchung.github.io/decID/submission/ and in my submission email.

The pitch runs about 8 minutes and tells one story: the problem (you hand over everything to prove one fact), why now, the solution, a live demo at a checkout and a club door, the published research, the market, the competition, the business model, go-to-market, the financials, the technology, why I'm the one building it, and the ask, which is $4.25M plus one 60-day pilot with an online alcohol retailer and an LA bar, targeting 2,000 verified checks and at least 85% completion.

---

## 17. Promotional Video

**Watch:** https://zacharytchung.github.io/decID/media/ (also embedded on the prototype's landing page)

A 70-second video made from real screen recordings of the prototype, in 16:9 for the web and 9:16 for Reels and TikTok. It goes from the promise, to the problem, to a checkout getting a yes and a receipt, to the door turning green with matching codes, to a 16-year-old being turned away, to fraud being flagged and a fake edit being caught by the blockchain, to a business signing up, and ends with the price and the link. The voiceover is an AI voice reading my script, over original music made for the video.

---

## 18. Video Podcast

**Watch:** https://zacharytchung.github.io/decID/media/#podcast (11 minutes)

*Prove You're 21, Nothing Else.* Two AI hosts tell the story of decID from my notes and build history, and the episode says that clearly on its opening card. It covers where the idea came from (Professor Borquez mentioning in class that verifications could live on a blockchain as proof of records), what decID does at a checkout and a door, how I built and tested it, what went wrong (a UI that looked AI generated, a confusing demo, a product that got too wide, running low on AI credits, and not having talked to a single business yet), and where age checks are going. It has captions throughout and cuts to the deck and the prototype whenever they come up.

---

## 19. Sources

**Market and industry**
- MarketsandMarkets, Digital Identity Solutions Market (2025/2026): https://www.marketsandmarkets.com/PressReleases/digital-identity-solutions.asp
- Mordor Intelligence, Age Verification Market (2026): https://www.mordorintelligence.com/industry-reports/age-verification-market
- IBISWorld, Online Beer, Wine and Liquor Sales (2026): https://www.ibisworld.com/united-states/industry/online-beer-wine-liquor-sales/5087/
- US Census, NAICS 722410 Drinking Places (2023): https://data.census.gov/profile/72241_-_Drinking_places_(alcoholic_beverages)

**Laws and platforms**
- *Free Speech Coalition v. Paxton* (2025): https://www.supremecourt.gov/opinions/24pdf/606us2r62_986b.pdf
- Ofcom, UK age checks in force (2025): https://www.ofcom.org.uk/online-safety/protecting-children/online-age-checks-must-be-in-force-from-tomorrow
- California AB 1043 (McDermott, 2026): https://www.mcdermottlaw.com/insights/app-store-accountability-acts/
- Apple Wallet ID states (MacRumors, Dec 2026): https://www.macrumors.com/2026/12/05/apple-wallet-ids-coming-to-these-states/
- Apple Digital ID (2025): https://www.apple.com/newsroom/2025/11/apple-introduces-digital-id-a-new-way-to-create-and-present-an-id-in-apple-wallet/
- Chrome Digital Credentials API (2025): https://developer.chrome.com/blog/digital-credentials-api-shipped

**Breaches**
- Discord (2025): https://discord.com/press-releases/update-on-security-incident-involving-third-party-customer-service
- IDScan.net (TechCrunch, Sep 2026): https://techcrunch.com/2026/09/10/id-verification-giant-idscan-confirms-data-breach-with-more-than-150-million-drivers-licenses-stolen/

**Customer research**
- Carnegie Mellon CyLab, age verification field experiment (USENIX Security 2026): https://www.usenix.org/system/files/usenixsecurity26-lin-yanzi.pdf
- Jumio 2026 Online Identity Study: https://www.jumio.com/about/press-releases/identity-study-age-assurance-pressure/
- Fortune and All About Cookies (2026): https://fortune.com/2026/03/27/age-verification-laws-americans-survey-easily-circumventable
- LexisNexis Risk Solutions UK (2025): https://lexisnexisrisk.com/en-gb/business-services/press-room/2025/idv-checks-concerns
- California ABC, Minor Decoy Program (2024): https://www.abc.ca.gov/april-is-alcohol-awareness-month-spotlight-on-minor-decoy-program/
- Williams and Ribisl, internet alcohol sales to minors (UNC, 2012): https://sph.unc.edu/?p=61464

**Competitors**
- Veriff pricing: https://www.veriff.com/pricing ; Persona: https://www.vendr.com/marketplace/persona ; IDScan pricing: https://idscan.net/pricing
- TruAge (NACS, 2026): https://www.convenience.org/stay-current/news/2026/october/6/truage%C2%AE-age-verification-solution-integrated-across-ncr-voyix-point-of-sale-portfolio
- k-ID OpenAge and AgeKey (2025): https://www.businesswire.com/news/home/20251110709762/en/Newly-Launched-OpenAge-Initiative-Introduces-AgeKey

**Marketing and costs** (the full table is in `research/costs-and-benchmarks.md`)
- WordStream, Facebook and Google ads benchmarks (2025): https://www.wordstream.com/blog/facebook-ads-benchmarks-2025 ; https://www.wordstream.com/blog/google-ads-benchmarks-2025
- Metadata.io, LinkedIn ad benchmarks (2025): https://metadata.io/resources/blog/linkedin-ad-benchmarks/
- Holiday, R. (2014). *Growth Hacker Marketing*. Portfolio/Penguin: https://www.penguinrandomhouse.com/books/315135/growth-hacker-marketing-by-ryan-holiday/
- CLEAR Q4 2025 results: https://ir.clearme.com/news-events/press-releases/detail/177
- USPTO trademark fees (2025): https://www.uspto.gov/trademarks/fees-payment-information/summary-2025-trademark-fee-changes

**Name checks (Dec 9, 2026)**
- USPTO Trademark Search: https://tmsearch.uspto.gov/search/search-information
- .com registry lookup (RDAP): https://rdap.verisign.com/com/v1/domain/decidpass.com
