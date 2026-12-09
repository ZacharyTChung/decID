# Final project plan: decID Technology Playbook

BUAD 301, Technology Entrepreneurship (USC, Dr. Anthony Borquez). Individual project; Zachary Chung is the only founder. All deliverables live in `docs/final/`. This file is updated at the end of every phase.

Status key: **Done**, **In progress**, **Not started**, **Needs Zach** (only the founder can supply it; the section is fully written and carries an **[INSERT: …]** with exact steps).

## Rubric map

Points are given where the assignment brief states them. Items the brief lists without points are marked "–".

| Rubric item | Pts | File and section | Status |
| --- | --- | --- | --- |
| High level overview | – | `PLAYBOOK.md` §1 | Done |
| Overview and industry research (updated) | – | `PLAYBOOK.md` §2 | Done |
| Competitive analysis | – | `PLAYBOOK.md` §3 | Done |
| SWOT (updated) | – | `PLAYBOOK.md` §4 | Done |
| Team overview | – | `PLAYBOOK.md` §5 | Done |
| Focus group (updated) | – | `PLAYBOOK.md` §6, `model/survey_charts.py` | Survey, guide and chart script done; results: Needs Zach (no data in `docs/final/inputs/`) |
| Product plan, features and user stories | – | `PLAYBOOK.md` §7 | Done |
| Milestones and timeline, with a Gantt chart | – | `PLAYBOOK.md` §8, `charts/gantt.png` | Done |
| Trello board | – | `PLAYBOOK.md` §9, `TRELLO.md` | Cards written; board link: Needs Zach |
| Prototype (updated) | **125** | hosted prototype, `PROTOTYPE-CHANGELOG.md`, `PLAYBOOK.md` §10 | Done (83 checks passing; playbook §10) |
| Legal (updated) | – | `PLAYBOOK.md` §11 | Done |
| Business model (narrative) | **50** | `PLAYBOOK.md` §12 | Done |
| Marketing plan and go-to-market | **125** | `PLAYBOOK.md` §13, `ads/` | Done |
| A/B testable ads (at least 2) | part of GTM | `ads/*.png`, `ads/AB-TEST-PLAN.md` | Done (2 pairs, 6 PNGs, test plan) |
| Profit and loss | **100** | `decID-PnL.xlsx`, `PNL-SUMMARY.md`, `PLAYBOOK.md` §14 | Done (8,516 formulas, 0 errors; playbook §14) |
| Technology due diligence | **50** | `PLAYBOOK.md` §15 | Done |
| Investor presentation (deck and pitch video) | – | `PITCH-DECK-UPDATE-PROMPT.md`, `PITCH-RECORDING-GUIDE.md`, `PLAYBOOK.md` §16 | Deck prompt done; Zach pastes it into Lovable (deck link and video: Needs Zach) |
| Promotional video | – | `video/`, `PLAYBOOK.md` §17 | Video produced (16:9 and 9:16, 65.5 s) with storyboard and voiceover; music, voiceover recording and upload link: Needs Zach |
| Video podcast | – | `PODCAST.md`, `PLAYBOOK.md` §18 | Run of show, questions, answer notes, thumbnail and title card done; recording: Needs Zach |
| Sources | – | `PLAYBOOK.md` §19 | Done |
| Playbook as .docx | – | `decID-Playbook.docx` | Done (46 pages, 19 sections, 22 tables, 11 images; checked by rendering in LibreOffice) |
| Individual reflection | – | `REFLECTION.md` | Done |
| Submission email and checklist | – | `SUBMISSION.md` | Done (email, checklist, "only Zach" steps, final QA) |

## Phases

| Phase | Output | Status |
| --- | --- | --- |
| 1. Plan and audit | `PLAN.md`, `PROTOTYPE-AUDIT.md` | Done |
| 2. P&L model | `decID-PnL.xlsx`, `PNL-SUMMARY.md`, `charts/` | Done |
| 3. Prototype update | `site/product/`, `src/components/product/`, tests, `PROTOTYPE-CHANGELOG.md` | Done |
| 4. Screenshots, A/B ads, deck prompt | `docs/deck-images/`, `ads/`, `PITCH-DECK-UPDATE-PROMPT.md` | Done |
| 5. Videos | `video/`, `PITCH-RECORDING-GUIDE.md`, `PODCAST.md` | Done |
| 6. Playbook | `PLAYBOOK.md`, `decID-Playbook.docx` | Done |
| 7. Reflection and submission | `REFLECTION.md`, `SUBMISSION.md` | Done |

## Inputs and what was missing

| Input | What I found | What I did |
| --- | --- | --- |
| Class time | Placeholder not filled in | `[INSERT: class time]` in the email subject and title pages |
| Midterm feedback from Professor Borquez | Placeholder not filled in, and no feedback file in the repo | Treated as **not received**. Every place that addresses feedback has an `[INSERT: midterm feedback]` block, and in the meantime addresses the self-identified feedback in `docs/REFLECTION.md` (too wide; the demo wallet and the multiple demo people were confusing) |
| Submitted midterm document (`docs/final/inputs/midterm-submitted.*`) | Not present | `docs/MIDTERM.md` (a draft with placeholders) is used as the midterm baseline. If the submitted version is added later, re-check §2–§4 of the playbook against it |
| Survey and focus group data | `docs/final/inputs/` doesn't exist | No results are invented. The playbook includes the full survey, focus group guide, an analysis template and the chart script, with `[INSERT]` steps |
| Deck link | Placeholder | `[INSERT: deck link]` |
| Trello link | Placeholder | `[INSERT: public Trello link]`; `TRELLO.md` holds the cards to paste in |
| Lecture notes (audience targeting, growth hacking, P&L) | Placeholder | Standard frameworks: STP and personas, Holiday's *Growth Hacker Marketing*, AARRR, and a standard three-statement-lite startup P&L |
| End of the brief | The pasted brief stops partway through Phase 7, item 2 ("a…") | `SUBMISSION.md` gets the checklist and email, plus my best reading of the cut-off item: a final "only Zach can do this" list with exact steps and a pre-submission QA list |

## Decisions log

1. **Midterm baseline is `docs/MIDTERM.md`**, because the submitted file isn't in the repo.
2. **Scope down the demo.** Health records stay in the prototype, out of the guided path, under "More demos". The beachhead (online alcohol and delivery, then bars and venues) is the only story in the tour, the deck and the ads. This answers the reflection's "too wide" point.
3. **One guided path in two parts**: customer, then business (see `PROTOTYPE-AUDIT.md`, A2).
4. **The self-serve merchant is a third demo business slot ("sandbox")** named at sign-up, so the receipt chain, anchoring, risk and assistant code paths all work for it unchanged.
5. **The P&L is the single source of truth.** The pricing page in the prototype, the playbook, the deck prompt, the pitch guide and the ads plan all read from `PNL-SUMMARY.md`, which is generated from the same Python inputs that write the workbook.
6. **No ads in the business model.** decID is a privacy product, so selling attention or data would contradict the promise. Paid ads appear only as a marketing cost.
7. **Research runs in parallel** (cost and ad benchmarks; market, legal and trends) into `docs/final/research/`, with publisher, year and URL for every number. Anything unverifiable is labelled as my assumption, with the reasoning.
8. **P&L structure.** 60 monthly columns on the build sheets (so years 4 and 5 are real sums), shown monthly for 36 months on the P&L sheet with months 37 to 60 grouped, plus annual columns. Month 1 = Jan 2027, when the seed round is assumed to close.
9. **Issuance fee reading.** The midterm's "issuer fees (about $1 per Pass)" is modelled as a $1.00 issuance fee per new Pass, billed to the business whose check activates it (85% billable). decID pays the one-time ID check out of it (free for mobile-wallet IDs, $0.80 through a partner ID check), so the fee covers a real cost instead of charging consumers.
10. **New Passes follow checks.** New Passes are a declining share of checks (12% in year 1, falling to 1.8% by year 5 as more people already hold a Pass), plus paid social, search and referrals. An earlier version used a fixed number per merchant and produced an implausible 17 checks per Pass in early months.
11. **Result.** Break-even in month 43 (Jul 2030), cash trough $3.31M in month 42, seed ask **$4.25M**, month 36 run-rate ARR $2.83M, and year 3 revenue $2.21M (the midterm SOM was about $2.4M ARR by year 3; `PNL-SUMMARY.md` explains the gap). The conservative scenario doesn't break even within 60 months, and the playbook says so.
12. **Prototype additions.** In priority order: audit fixes and the two-part guided path; landing page with pricing; merchant onboarding; Analytics page; the "Skip the ID line together" invite. The roadmap extra is the Shopify-style "Add decID to your checkout" install inside onboarding. The full Next.js product shares the changed components and still passes `test:product`.
13. **Next.js security notice.** `next build` printed a SecurityFatalError recommending a Next.js upgrade, then built on retry. I didn't upgrade, because changing the framework version mid-project risks the test suites; it's recorded here and in the final report for Zach to decide.
14. **Hosting.** GitHub Pages had never been enabled, and every deploy since the workflow was added had failed. I enabled it (source: GitHub Actions), pinned the runners to Ubuntu 24.04 because Playwright 1.56 doesn't support 26.04, and made Pages serve the full HTML document. The live site is https://zacharytchung.github.io/decID/, and the claude.ai artifact was republished with the same build (it is private until Zach shares it).
15. **Deck.** 14 slides: "demo" and "in-person checks" share slide 5 (a live demo of both), to stay within 12 to 14. The SAM was refreshed from Marketintelo's $1.8B (a secondary source) to Mordor Intelligence's $5.4B (2025, about 17% CAGR), and the SOM is now the P&L's year 3 revenue.
16. **Video pipeline.** The promo is generated, not hand-edited. `npm run promo-video` records the real prototype with Playwright and cuts both versions with ffmpeg. This ffmpeg build has no `drawtext` filter, so captions and cards are HTML rendered to PNG in the product's type and colours. Pitch timing is about 8:30 (the slide notes add up to 8:35).
17. **Playbook export.** `model/export_playbook.py` runs pandoc (images embedded, table of contents) and then python-docx for Arial, table borders and a refresh of the table of contents when Word opens the file. Word may ask to update fields on first open; answer Yes.
18. **Final state (Dec 8, 2026).** All seven phases are done. typecheck, test:app (178 passed), test:product and test:product-site (83 checks) pass. What remains is founder-only work, listed step by step in `SUBMISSION.md`: class time, midterm feedback, survey and interviews, USPTO, domains and handles, the Lovable deck, recording the three videos, the Trello board, and sharing the artifact.

## Final follow-up (Dec 9, 2026)

Zach's follow-up brief (in `PLAYBOOK.md` §10) handed me everything on the "only you" list except recording the pitch. Class time: **6pm**. Midterm feedback: received (387/425); it is quoted in `PLAYBOOK.md` §2 with where each point is addressed.

19. **Trello.** The board is public at https://trello.com/b/YbFHJeTH/decid (checked through its public JSON: Sprint 5 has 18 cards, Sprint 6 has 8). `TRELLO.md` and §9 now describe the real board instead of instructions for building it.
20. **Deck built in the repo, not Lovable.** `site/deck/` is a static page (no framework) so it deploys next to the prototype at `/deck/`: arrow keys, clicks and swipes, F for full screen, N for a presenter window (talking points, timer, next slide) kept in sync with a BroadcastChannel, and a notes drawer if the pop-up is blocked. On a phone in portrait the slides stack and scroll. `npm run deck:export` screenshots every slide with Playwright, fails on any element that leaves the slide or clipped text, prints a vector PDF and builds the PPTX (full-bleed images, notes in the notes pane) with python-pptx.
21. **Deck changes from the midterm feedback.** Slide 6 is labelled "Published research, not yet my own interviews"; slide 7 ties the SOM to channels using the P&L (608 merchants won in years 1 to 3: 288 partners, 222 direct, about 100 from LinkedIn ads and trade shows; about 460 active at the end of year 3); slide 9 adds a price-per-check comparison from published price lists (Veriff, Persona; Yoti in the footnote because it is in pounds); slide 13 is a founder slide; slide 14 makes the ask specific.
22. **The pilot target is my call.** One online alcohol retailer and one LA bar for 60 days, targeting 2,000 verified checks, at least 85% completion and both on a paid plan at the end. Reasoning: the P&L assumes about 2,000 entries a month for a venue and 6,000 checks a month for an online merchant, so 2,000 over 60 days is deliberately reachable during a ramp; 85% sits well above the 22 to 28% completion Carnegie Mellon measured for ID uploads and below the 99% for a checkbox. The P&L's timing is unchanged (pilots earn no revenue in the model).
23. **No email address on the public deck.** The old spec had `[EMAIL]` on the last slide. The deck is public on Pages, so it shows the prototype link and QR code instead.
24. **Promo voice.** Kokoro installed cleanly (Python 3.11 venv in `.promo-work/tts-venv`, plus spaCy's `en_core_web_sm`, which Kokoro's G2P fetches with pip and failed to under uv), so Piper and edge-tts weren't needed. The stock `af_heart` voice reads the storyboard script; it is a generic synthetic voice, not a clone of Zach. "decID" is voiced as "deck I D".
25. **Promo length 65.5 s → 69.5 s.** At natural speed, two lines didn't fit their shots (one needed a 25% speed-up). I lengthened the title card (+0.5 s), the problem card (+1.5 s), the consent scene (+1 s) and the fraud scene (+1 s) instead of rushing the voice. Still inside 60 to 90 s.
26. **Music is generated, not licensed.** `audio_kit.music` synthesises the whole bed (pad, bass, plucks, kick, hats) with numpy, so it is original and copyright-free. Mix: ducked 13 dB under the voice, mastered to −16.0 LUFS, −0.9 dBFS peak (ffmpeg EBU R128).
27. **Podcast voices and hosts.** Two fictional AI hosts, Maya (Kokoro `af_heart`) and Leo (`am_michael`), chosen for a clearly distinct female and male pair. They tell the story in the third person, say they are AI voices in the cold open, and the opening card carries the required notice. The script (`podcast/episode.py`) only uses facts already in the repo plus the midterm feedback Zach shared; I left out his grade.
28. **Podcast length.** 11:09 (11.1 min) at Kokoro speed 1.05, inside 8 to 12 minutes. The script is written as spoken ("twenty-one"), and captions are converted back to numerals ("21", "$2.2 million"). Cumulative picture/sound drift across the 65 turn segments is at most 0.13 s.
29. **Focus group (§6) without inventing data.** Three labelled parts: (1) a synthesis of published research with three charts (`model/research_charts.py`), adding two business-side sources because Professor Borquez noted all the evidence was consumer-side: California ABC's minor decoy violation rate (23% → 16%) and the UNC study of online alcohol orders by minors (45% succeeded, 2012, flagged as old); (2) a simulated persona panel of six roles, boxed as "not real people, not data", phrased as hypotheses, never as quotes, and used for nothing in the P&L or deck; (3) the interview guide rewritten around his question, interviews before the survey. The section says plainly that no published source measures whether a business would pay to prove a check.
30. **Legal checks run directly.** The USPTO's own search (tmsearch.uspto.gov) was reachable from Playwright: DECID returns no results; DEC ID is a broad token match with no DECID or DEC ID mark in its first 50 rows; DECIDE has 509 results, and the live ones in classes 9 and 42 are listed in §11 with serials and owners. The site loads 50 rows at a time, so §11 says only the first 50 of 509 were read. RDAP at the .com registry: getdecid.com and decidpass.com return 404 (not registered), and decid.com has been registered since 1997. Handles can't be checked without signed-in accounts, so §11 says so in one line and picks decidpass.com plus @decidpass as the set to use, which is the "choose the name and handles" part of the feedback. I didn't buy anything, because that needs Zach's payment details.
31. **Placeholders filled.** Class time 6pm (playbook title page, reflection, email). §2 now summarises Professor Borquez's feedback point by point with where each is addressed; I left his grade out of the public documents. Advisors use the recruiting line from the brief. For the two influencer categories I couldn't verify (campus creators, hospitality operators), §13 gives selection criteria instead of names. The A/B plan's two placeholders became honest lines (no ads have run).
32. **Where the briefs live.** The brief asked for both final briefs word for word in §10. They contain template text such as "[INSERT …]", which would make the "only the pitch video link is left" check meaningless, so they live in the prompt log (`docs/PROMPTS.md`, prompts 19 and 20), and `export_playbook.py` inlines them into §10 of the Word and PDF playbook. The Markdown §10 points to them.
33. **One push publishes everything.** `npm run site:pages` (`site/pages/build.ts`) assembles the Pages artifact: the prototype at `/` (unchanged), `/deck/`, `/media/` (both promo cuts, the podcast, the six ads; every file checked under 90 MB), `/files/` (playbook .docx and .pdf, P&L, deck .pdf and .pptx, reflection .pdf) and `/submission/` (noindex). The workflow now runs `deck` and `site:pages` and uploads `site/pages/dist`. The pitch video link is the one hand-edited value, in `site/pages/links.json`. GitHub Pages project sites can't serve a root `robots.txt`, so the submission page relies on its noindex meta tag.
34. **Landing page.** A "See it in 70 seconds" section with the promo video and a link to the deck. The video loads nothing until play is pressed, so the prototype stays light and the claude.ai artifact (which has no `media/`) doesn't error. Three new product-site checks cover it (87 checks).
35. **PDF exports.** LibreOffice doesn't fill Word's table-of-contents field, so the playbook PDF is made from a copy with a static 19-item contents list; the Word file keeps the live field. The reflection PDF uses the playbook's styles.
36. **Live checks use Google Chrome.** `scripts/pages-check.ts` checks every URL at 1440 and 390 px. Playwright's bundled Chromium has no H.264 decoder, so it can't play the MP4s; the check runs in installed Chrome and confirms each video advances and decodes audio.
