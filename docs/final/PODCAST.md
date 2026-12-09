# Video podcast: "Prove You're 21, Nothing Else"

**Episode title:** *Prove You're 21, Nothing Else: how one student built decID from a class comment, with an AI coding partner*

**Watch:** https://zacharytchung.github.io/decID/media/ (file: `podcast/decID-podcast-1920x1080.mp4`, 1920×1080, 11:09, about 26 MB). **Thumbnail:** `podcast/podcast-thumbnail-1280x720.png`. **Opening card:** `podcast/podcast-title-card-1920x1080.png` with the notice "Voices are AI generated. Content is based on Zach's notes and build history."

## How it was made

The episode is fully produced from the repo, with no recording session:

- **Script:** `podcast/episode.py`. Two fictional hosts, Maya and Leo, tell Zach's story in the third person. Every fact comes from the answer notes below, the build history (`docs/PRODUCT-PLAN.md`), the reflection, the P&L summary, Professor Borquez's midterm feedback (`PLAYBOOK.md` §2) and the sources in `PLAYBOOK.md` §19. The hosts say on air that they are AI voices and never claim to be Zach or to have spoken with him.
- **Voices:** Kokoro-82M stock voices (open source, Apache 2.0): `af_heart` for Maya and `am_michael` for Leo. Neither imitates Zach or any real person.
- **Picture:** a two-host studio view with the active speaker highlighted, speaker labels, a chapter label, captions on every line (rendered as PNG overlays, because this ffmpeg has no `drawtext`), and cutaways to the deck slides, the raw screen recordings in `video/raw/` and the prototype screenshots whenever the hosts mention them.
- **Sound:** an original intro and outro generated in Python (`model/audio_kit.py`), ducked under the voices; the episode is mastered to −16 LUFS.
- **Rebuild:** `npm run deck:export`, then `npm run podcast` (`scripts/podcast-video.ts`, which runs `model/podcast_audio.py`). Change the script in `podcast/episode.py` and rebuild; captions and timings follow automatically.

## Chapters

| Time | Chapter | Cutaways |
| --- | --- | --- |
| 0:00 | Opening card (title, AI-voice notice) | Title card |
| 0:06 | Cold open | Studio |
| 0:43 | Where it came from | Landing page; deck slide 12; the tamper recording |
| 2:20 | What it is | Door, underage, consent and checkout recordings; deck slide 9 (pricing) |
| 4:11 | Building it with an AI partner | Deck slide 13 (tests and attacks); the prototype overview |
| 5:52 | What went wrong | The "Add your ID" screen; deck slides 6 and 14 (the midterm feedback and the pilot ask) |
| 8:28 | Where age checks are going | Deck slides 2, 3, 8 and 11 |
| 10:19 | Lightning round and close | Deck slides 10 and 5 |
| 11:02 | End card | Prototype link |

## Source notes: questions and answer notes

These are Zach's own answer notes, the source the episode script was written from. They also work as a question list for a live episode later.

### 1. Where it came from

**Q1. Where did the idea for decID come from?**
- Professor Borquez said in BUAD 301 that verifications could be put on a blockchain as proof of records. That stuck with me.
- I connected it to something everyone my age does constantly: showing an ID to buy a drink or get into a bar, and handing over your address and birth date to a stranger to prove one fact.
- Assignment 1 started as broad "decentralized identity". By the midterm it was narrowed to age checks.
- *Follow-up: why age checks and not identity in general?* Age checks are frequent, legally required at every alcohol sale, and the privacy cost is obvious. A clear customer with a clear pain beats a big vague idea.

**Q2. What does "on the blockchain" actually mean here? People roll their eyes at that word.**
- Nothing personal goes on a blockchain. Two things do: a random-looking code that says a Pass is valid or revoked, and checkpoints of each business's receipt history.
- The point is proof that nobody can quietly rewrite, not even decID. In the demo I "rewrite history as the operator", and the blockchain checkpoint catches it.
- No tokens, no crypto wallet for users, no fees for them. decID pays the network fees, fractions of a cent on a layer-2 network.

### 2. What it is

**Q3. Explain decID like I'm at the door of a bar.**
- You get verified once, from the licence already in Apple or Google Wallet or through a trusted issuer, into decID Pass on your phone.
- The door shows a code, you scan it, and your phone shows what the bar will learn ("21 or older") and what it won't see (your name, address, birth date, photo).
- You tap share. The door turns green and shows a 4-letter code, and the same code is on your phone, so you can't use a friend's phone.
- The bar gets a yes and a signed receipt. It stores nothing personal, so there's nothing to leak.

**Q4. Who pays? You said it's free for people.**
- Businesses pay per check: $0.15 on Pay as you go, or $149 a month plus $0.08 a check on the Compliance plan, or $499 plus $0.05 on Scale. There's also a one-time $1 when a check activates a new Pass, which covers the ID check behind it.
- Upload-and-selfie vendors charge around $0.80 to $1.89 a check (Veriff's public pricing), so this is a fraction of that.
- No ads, ever. It's a privacy product, so selling attention or data would break the whole promise.
- *Follow-up: does that make money?* My model breaks even in month 43 (July 2030), with $2.2 million in revenue in year three, on a $4.25 million seed round.

### 3. Building it with Claude Code

**Q5. You're one person. How did you build all of this?**
- Claude Code, Anthropic's AI coding agent, was my engineering partner. I described what I wanted in plain English and it wrote, tested and fixed the code with me.
- I made the product calls: who it's for, what to cut, what felt wrong. It did a lot of the typing and the testing.
- Every prompt I used is written down in `docs/PROMPTS.md`, from the first "build a decentralized identity prototype" to "make the UI not look AI generated".

**Q6. Did you just trust what the AI wrote?**
- No. The rule was that a feature isn't done until there's an automated test that proves it.
- Today that's 178 unit tests, an 83-check browser test of the whole prototype and a red-team script that tries 68 attacks (forged credentials, replayed answers, borrowed phones). All 68 are blocked.
- Some of the best moments were the AI finding its own bugs in review, like a race condition when two servers revoked credentials at the same time.

**Q7. What's something AI was surprisingly bad at?**
- Taste. The first UI was obviously AI generated: emoji icons, the same rounded white card everywhere, gradient blobs.
- It also over-builds if you let it. It will happily add features nobody asked for.
- *Follow-up: how did you fix the design?* I told it to study real identity products (Apple Wallet's ID flow, the EU wallet, Stripe's dashboard), and it rebuilt the design system from those. The decisions are written down in `docs/DESIGN.md`.

### 4. What went wrong

**Q8. Tell me about "it looks AI generated".**
- That was real feedback from people seeing it, and from me.
- It took two full redesigns: first from research into real identity apps, then an "Apple simplicity" pass.
- Lesson: AI makes building fast, so taste and judgment become the scarce thing.

**Q9. People got confused by the demo wallet?**
- Yes, me included. There were several demo people and two different ways to add an ID, and the walkthrough said "Add Alex" while the screen offered Jo.
- For the final I watched it as a first-time user and fixed every confusing spot: one button ("Use Alex's demo ID"), one click to switch to Sam, a guided path in two parts, customer then business.

**Q10. You said the product got too wide. What does that mean?**
- I chased interesting directions: blockchain anchoring, government IDs, fraud detection, Face ID, even health records for schools.
- Each one worked, but it got hard to explain decID in one sentence.
- For the final I scoped down. The story is age checks for alcohol online and at the door, and health records are a "later vertical" in the demo.
- *Follow-up: was it wasted work?* Not really. It's the roadmap, but it shouldn't have been in the pitch.

**Q11. Any constraints that forced decisions?**
- I ran low on AI credits late in the midterm and had to prioritize, which honestly helped me cut.
- I also did the user research later than I should have, after a lot of building.
- Next time: talk to five to ten bartenders, store owners and students in week one.

### 5. Where this is going

**Q12. Why does this matter beyond one class project?**
- ID uploads keep leaking. About 70,000 government ID photos were exposed through a vendor handling Discord's age appeals (October 2025). The Tea app leaked about 13,000 IDs and selfies (July 2025). IDScan.net, an ID scanner used by venues and dispensaries, confirmed a breach in September 2026.
- Every one of those is a stockpile that only exists because a business had to check age.

**Q13. Are age checks going to become more common?**
- Yes. The Supreme Court upheld Texas's age-verification law in June 2025 (Free Speech Coalition v. Paxton). The UK's Online Safety Act checks started in July 2025. Australia's under-16 social media rule started in December 2025.
- App store age laws are coming in: Texas (in effect since June 2026), California's AB 1043 (January 2027), and Utah and Louisiana in 2027.
- The question isn't whether people get checked but whether the check leaks their whole ID.

**Q14. What happens when everyone has their ID on their phone?**
- It's happening. Driver's licences are in Apple Wallet in 16 states plus Puerto Rico, Apple added a passport-based Digital ID in November 2025, and Chrome and Safari can ask a phone's wallet for an ID.
- That's great for users, but businesses still need a record they can show a regulator. decID builds on wallet IDs and adds that proof.
- The competition is real too: k-ID's AgeKey is a free, reusable age credential for online platforms. decID's angle is proof for the business and checks at the door.

### Lightning round

**Q15. One thing you'd tell a student starting a startup class?** Pick the customer before the technology, and test your demo on someone who's never seen it.

**Q16. What's next for decID?** Five to eight interviews with businesses that must check age, a 60-day pilot with one online alcohol retailer and one LA bar, a security audit, then a native Pass app.

**Q17. Where can people try it?** zacharytchung.github.io/decID. It runs in the browser with made-up people, so there's nothing to install.

**Outro (host):** "Prove you're 21. Nothing else. Thanks, Zach."

## Posting

Upload `podcast/decID-podcast-1920x1080.mp4` with the thumbnail, the chapter list above and this line in the description: "Voices are AI generated. Content is based on Zach Chung's notes and build history."
