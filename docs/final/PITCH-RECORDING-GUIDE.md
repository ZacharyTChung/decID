# Pitch recording guide (5 to 10 minutes, Zoom with screen share)

Target length is **about 8 minutes 30 seconds**: about 7 minutes of slides plus a 90-second live demo, which leaves room inside the 10-minute limit. The deck is https://zacharytchung.github.io/decID/deck/ (14 slides; source `site/deck/`). Press **F** for full screen and **N** for the presenter view, which shows these talking points, a timer and the next slide in a second window. Offline copies: `decID-Deck.pdf` and `decID-Deck.pptx` (notes in the notes pane). Talk from these bullets rather than reading a script. The **bold numbers** are the ones to say exactly, because they match the P&L, the playbook and the deck.

## Talking points by slide

| # | Slide | Time (running) | Points to hit | Numbers to say |
| --- | --- | --- | --- | --- |
| 1 | Title | 0:20 (0:20) | Who I am; the one-line promise; that this is a working product, not a mock-up | "Prove you're 21. Nothing else." |
| 2 | Problem | 0:35 (0:55) | You hand over your whole ID to prove one fact; those photos pile up and leak; customers quit at ID uploads | **~70,000** ID photos (Discord's vendor, Oct 2025); IDScan.net breach (Sep 2026); **fewer than 3 in 10** finish an ID upload (Carnegie Mellon, 2026) |
| 3 | Why now | 0:30 (1:25) | Laws require more checks every year; phones now hold IDs that can share one fact | Paxton (Jun 2025); UK checks (Jul 2025); licences in Apple Wallet in **16 states plus Puerto Rico** |
| 4 | Solution | 0:35 (2:00) | Verify once; one question; yes plus a signed receipt; the business stores nothing personal, so there is nothing to breach | none needed |
| 5 | Live demo | 1:30 (3:30) | Follow the click path below and narrate what each screen proves | The 4-letter codes match |
| 6 | Published research | 0:30 (4:00) | Say plainly that this is published research, not my own data yet; people want checks but not the ID handover; next step is 5 to 8 business interviews | **67%** prefer sharing only the age confirmation and **65%** want to verify once and reuse (Jumio, 2026); **52%** would abandon over a selfie check (LexisNexis, 2025); **83** end-to-end checks and **68 of 68** attacks blocked |
| 7 | Market | 0:30 (4:30) | Big market, focused wedge where checks are legally required at every sale; every merchant in the SOM comes from a named channel | TAM **$44.2B**, SAM about **$5.4B** growing about **17%** a year, year 3 revenue **$2.21M** from about **460** merchants (608 won in years 1 to 3: **288** partners, **222** direct, about **100** ads and shows) |
| 8 | Competition | 0:30 (5:00) | Upload vendors take everything; wallets and AgeKey share one fact but give a bar no record; decID gives both, at the door too | none needed |
| 9 | Business model | 0:35 (5:35) | Businesses pay per check plus an optional plan; a one-time fee covers the ID check behind a new Pass; people never pay; no ads because it's a privacy product | **$0.15**, **$149 + $0.08**, **$499 + $0.05**, **$1.00** per new Pass; published upload prices: Veriff **$0.80 to $1.89**, Persona **$1**, Yoti **£1.80 to £2.50** |
| 10 | Go-to-market | 0:40 (6:15) | Beachhead first; direct sales then POS and delivery partners; self-serve sign-up; the door and the invite are the consumer growth loop | Merchant CAC **$2,311**; LTV : CAC **8.1x** (year 3); payback **4.6 months** |
| 11 | Financials | 0:45 (7:00) | Revenue path, margins, when it turns profitable, how deep the cash dip goes | **$1.00M** (2028), **$2.21M** (2029), **$5.34M** (2031); **83%** gross margin in year 3; break-even **month 43 (July 2030)**; trough **$3.31M** |
| 12 | Technology and moat | 0:35 (7:35) | Receipts chained and anchored on a blockchain; regulators can verify without trusting us; open standards; analytics without personal data | none needed |
| 13 | Founder: why I'm building this | 0:30 (8:05) | Why I'm the person to build it (CS and business, systems research, iOS); I built it myself with Claude Code; the gaps (sales, compliance law), the first hires and the advisors I'm recruiting | **178** unit tests, **83** checks, **68 of 68**; founding engineer month 1, account executive month 4 |
| 14 | Ask | 0:30 (8:35) | What I'm raising, what it covers, where the money goes, and the one pilot I'm asking for | **$4.25M** seed; covers the **$3.31M** trough plus about **6 months** of buffer; **37%** go-to-market, **22%** buffer, **19%** product; pilot: one online alcohol retailer and one LA bar, **60 days**, target **2,000** verified checks and **85%** completion |

That runs to about 8:35 at a comfortable pace. If you're running long on the day, cut slide 12 to one sentence and slide 3 to two dates, which saves about 40 seconds. Don't go past 10:00.

## The live demo: 90 seconds, exact click path

**Before you start:** open https://zacharytchung.github.io/decID/#demo in a fresh Chrome window, sized to fill the shared screen, about 2 minutes before you begin so it has booted (you'll see the checkout on the left and the phone on the right). Zoom the browser to 90% if the phone is cut off. Close other tabs and silence notifications.

| Time | Click | Say |
| --- | --- | --- |
| 0:00 | Phone: **Add your ID**, then **Use Alex's demo ID** | "Alex gets verified once. It's a made-up person and a simulated ID office." |
| 0:10 | Website: **Verify age with decID**, then **Open on the demo phone** | "Hopline, an online drinks shop, asks one question." |
| 0:20 | Phone: point at "Not shared", then **Share with Hopline** | "Alex sees exactly what Hopline won't get." |
| 0:28 | Website: **What Hopline received** | "That's everything the shop got: a yes and a signed receipt. No name, no birth date." |
| 0:38 | Top tab **Venue entry**, then **Scan with the demo phone**, then on the phone **Share with Neon Hall** | "Same Pass at a club door." |
| 0:50 | Point at the code on the kiosk and the same code on the phone | "Both screens show the same four letters, so you can't get in on a friend's phone." |
| 1:00 | Walkthrough step **4 · Try Sam, who is 16** (wait about 3 s), then **Scan with the demo phone**, then **Share** | "Sam is sixteen. The phone warns him first." |
| 1:15 | Kiosk shows **DO NOT ADMIT · Not old enough** | "The bar learns he's not old enough, and nothing else about him." |
| 1:25 | Optional, if ahead of time: walkthrough step **5 · Sign up your business** | "Businesses can sign up and run a test check themselves in a few minutes." |

## If the demo breaks

1. **Don't debug live.** Say "Let me show you the recording instead," and switch to the backup.
2. **Backup:** keep `docs/final/video/raw/scene-1-consent.mp4` through `scene-4-underage.mp4` open in QuickTime in one window (or the 16:9 promo `docs/final/video/decID-promo-1920x1080.mp4` from 0:10.5 to 0:39.5, muted so your own voice carries it). Share that window and narrate the same lines.
3. **If the page won't load at all** (Wi-Fi): the same build runs offline. Run `npm run site:product` beforehand, then open `site/product/dist/local.html` through any local web server (for example `npx serve site/product/dist`).
4. Reload clears the demo, so if a step goes wrong mid-demo, reload and restart from the phone. It takes about 5 seconds.

## Recording checklist

**Zoom settings**
- Settings → Recording: **Record a separate audio file for each participant** off; **Optimize for third-party video editor** on; **Add a timestamp** off.
- Settings → Video: HD on, **Touch up my appearance** low, "Adjust for low light" auto.
- Settings → Audio: **Original sound for musicians** off; noise suppression **Medium**; turn off "Automatically adjust microphone volume" only if your level is steady.
- Share screen → **Advanced → Share a portion of screen** off; share the **Chrome window** (deck, then the demo) and tick **Optimize for video clip** only when playing the backup video.
- Record to **the cloud** if your USC account allows it (safer than local), otherwise locally to a folder with 5 GB free.

**Screen layout**
- Present the deck in full screen in one Chrome window and have the prototype ready in a second window. Use Zoom's **Share → New share** to switch, or share the whole display and use Mission Control.
- Hide the dock and the menu-bar clock, and turn on Do Not Disturb (Control Center → Focus).
- Keep your camera thumbnail on (Zoom's "Show my video in screen share", side-by-side or floating) so the judges see you while you present.

**Audio and camera**
- A wired headset or USB mic beats laptop speakers. Record a 10-second test and listen back.
- Quiet room, soft furnishings, laptop raised so the camera is at eye level, a light in front of you (a window or a lamp behind the laptop).

**Run-through**
- One full timed rehearsal, recorded, the day before. Check the length (8:00 to 9:00), the numbers you said against this page, and whether the demo fits in 90 seconds.
- On the day: restart the laptop, close everything except Chrome and Zoom, then open the prototype tab 2 minutes before recording.
- After recording: trim the start and end in QuickTime (Edit → Trim), upload to YouTube as **Unlisted**, and paste the link into the "Pitch video" line of `SUBMISSION.md` (the only placeholder left).
