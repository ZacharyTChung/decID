# A/B test plan: two pairs of decID ads

Each pair changes **one variable, the hook** (the headline and its supporting line). The layout, the visual (a real screenshot of the prototype), the body copy and the call to action are identical, so any difference in results comes from the hook. The ads are built as HTML from one template per pair (`scripts/render-ads.ts`, output in `html/`) and rendered to PNG. They contain no testimonials, ratings or user counts, and every screen shown is demo data from the working prototype.

| File | Platform and size | Variant |
| --- | --- | --- |
| `consumer-A-privacy-feed-1080x1350.png` | Instagram feed, 4:5 | A: privacy |
| `consumer-B-convenience-feed-1080x1350.png` | Instagram feed, 4:5 | B: convenience |
| `consumer-A-privacy-story-1080x1920.png` | Instagram Stories and Reels, 9:16 (top 250 px and bottom 330 px kept clear for the platform's UI) | A: privacy |
| `consumer-B-convenience-story-1080x1920.png` | Instagram Stories and Reels, 9:16 | B: convenience |
| `business-A-compliance-linkedin-1200x627.png` | LinkedIn single image | A: compliance proof |
| `business-B-conversion-linkedin-1200x627.png` | LinkedIn single image | B: conversion and cost |

## Test 1: consumers on Instagram (decID Pass)

| | |
| --- | --- |
| **Hypothesis** | 21 to 34 year olds who go out respond more to convenience ("Skip the ID line.") than to privacy ("Prove you're 21. Nothing else."), because the line at the door is a weekly annoyance and a breach feels abstract. If privacy wins instead, that tells me the breach story is strong enough to lead the brand. |
| **The one variable** | The hook. A: "Prove you're 21. Nothing else." with "Your ID shouldn't end up in someone's data breach." B: "Skip the ID line." with "Tap your phone at the door. Walk in." |
| **Held constant** | The consent-sheet screenshot, the decID wordmark, the body line ("decID Pass shares one yes or no. Never your name, birth date, address or photo."), the CTA ("Get decID Pass. It's free.") and the landing page. |
| **Audience** | US, ages 21 to 34 (Meta requires alcohol-related ads to target 21+), within 15 miles of the pilot venues in Los Angeles. Interests: nightlife, live music, craft beer, concerts. One ad set per variant with identical targeting and placements (Feed, Stories, Reels), and Meta's A/B test tool splitting the audience so nobody sees both. |
| **Platform** | Meta Ads Manager (Instagram placements only). |
| **Budget and duration** | **$1,000 over 14 days** ($500 per variant, about $36 a day each), in month 4 (April 2027). That comes out of the P&L's year 1 Instagram and Facebook line of $1,500 a month from month 4. Fourteen days covers two weekends, which matters for a nightlife audience. |
| **Primary metric** | Link click-through rate (link clicks / impressions). It's the earliest signal that's dense enough to measure at this budget. |
| **Guardrail metrics** | Cost per activated Pass (spend / Passes that finish the one-time ID check), which must not be more than 20% worse for the winner. Landing-page bounce rate must not be more than 10 points worse. |
| **Sample size** | Baseline link CTR of 1.71% (WordStream 2025 Facebook traffic campaigns). To detect a 25% relative lift (1.71% to 2.14%) at 95% confidence and 80% power, a two-proportion test needs **about 16,200 impressions per variant** (about 277 clicks each). At a $15 US CPM (Affect Group 2025, which puts the range at $10 to $21), that's about $243 per variant, so $500 per variant gives roughly twice the minimum and room for a higher CPM. |
| **Decision rule** | After 14 days, and only once both variants have at least 16,200 impressions: if one variant's CTR is higher with p < 0.05 (two-proportion z-test) **and** its guardrails hold, it becomes the default hook for consumer creative, and the next test varies the visual. If the difference isn't significant, keep both in rotation, run the same test again on TikTok (where the P&L budgets $1,000 a month in year 1), and choose by cost per activated Pass at the end of month 6. |

## Test 2: businesses on LinkedIn (decID Verify)

| | |
| --- | --- |
| **Hypothesis** | Owners and compliance managers at online alcohol retailers respond more to conversion and cost ("No ID uploads. No lost customers.") than to compliance proof ("A signed receipt for every age check."), because lost checkouts show up in revenue every day while an audit is occasional. Venues may be the opposite, so results are also read by segment. |
| **The one variable** | The hook. A: "A signed receipt for every age check." with "Show a regulator proof of every check, without storing a single ID." B: "No ID uploads. No lost customers." with "Fewer than 3 in 10 people finish an ID upload. decID asks one question instead." (source on the ad: Carnegie Mellon CyLab field experiment, 1,635 people, USENIX Security 2026). |
| **Held constant** | The dashboard screenshot, the body ("decID Verify: age checks for online alcohol sellers and venues. Pay as you go from $0.15 a check."), the CTA ("Start free in the sandbox") and the landing page (the prototype's business sign-up). |
| **Audience** | US. Job functions: owner, operations, compliance, e-commerce. Industries: wine and spirits, beverage manufacturing, retail, food and beverage services, entertainment. Company size 2 to 500 employees. A matched audience from the trade show lead list is excluded so the test reaches new people. |
| **Platform** | LinkedIn Campaign Manager, single-image ads, with LinkedIn's A/B test feature (an even split, and each person sees one variant). LinkedIn routes alcohol-related advertisers through its ad sales team, so the account approval is started in month 3. |
| **Budget and duration** | **$1,500 over 6 weeks** ($750 per variant), months 4 and 5. The P&L's year 1 LinkedIn line is $1,000 a month from month 4, so this uses the first six weeks of it. |
| **Primary metric** | Click-through rate to the sign-up page. |
| **Guardrail metrics** | Sandbox sign-up rate (sign-ups / clicks), which must not be more than 20% worse for the winner. Cost per qualified lead, which must stay under the P&L's $202 cost per lead assumption (Metadata.io 2025, spend-weighted B2B). |
| **Sample size** | Baseline CTR of 0.67% (Metadata.io 2025, B2B, spend-weighted). B2B impressions are expensive ($63 CPM), so this test is powered for a large effect: a **50% relative lift** (0.67% to 1.0%) at 95% confidence and 80% power needs **about 11,600 impressions per variant**, about $732 each at $63 CPM. A smaller lift would need far more money than year 1 has, and a hook that only moves CTR by 10% isn't worth choosing a brand message over. |
| **Decision rule** | After 6 weeks, and once both variants have at least 11,600 impressions: if one variant's CTR is higher with p < 0.05 and its sign-up rate holds, it becomes the lead message in LinkedIn ads, the sales deck's first slide and the trade show booth. If neither wins, use A for venues and B for online retailers, since that matches how each segment talks about the problem in interviews (`[INSERT: confirm with interview notes in docs/final/inputs/]`). |

## How results are measured without breaking the privacy promise

- The ad platforms report impressions and clicks on their side. decID's own site uses cookieless, aggregate analytics (Plausible) with UTM parameters per variant (`utm_content=hook-a` / `hook-b`), so no tracking pixel lands on decID's pages.
- Pass activations are counted per variant by a campaign code carried in the install link, the same way the in-app invite counts Passes per code without knowing who used it.
- Results go in a short table: variant, impressions, clicks, CTR, activations or sign-ups, spend, cost per result and p-value. **[INSERT: results after the test runs. Nothing has been run yet, so there are no results to report.]**
