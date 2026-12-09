"""The podcast episode script: two AI hosts tell the story of decID in the third person.

Every fact comes from the repo: docs/final/PODCAST.md (the question list and Zach's answer notes),
docs/PRODUCT-PLAN.md (build history), docs/final/REFLECTION.md, docs/final/PNL-SUMMARY.md, the midterm
feedback Zach shared (docs/final/PLAYBOOK.md §2) and the sources in PLAYBOOK §19. The hosts are
fictional AI voices; they never claim to be Zach or to have met him.

Each turn: (speaker, text, visual). Visuals:
  "studio"            the two-host studio view
  "slide:N"           deck slide N (from npm run deck:export)
  "clip:NAME"         a raw screen recording from docs/final/video/raw/NAME.mp4
  "img:PATH"          an image under the repo root
"""

HOSTS = {
    "maya": {"name": "Maya", "voice": "af_heart", "color": "#0066cc"},
    "leo": {"name": "Leo", "voice": "am_michael", "color": "#1f7a3d"},
}

TITLE = "Prove You're 21, Nothing Else"
SUBTITLE = "How one student built decID from a class comment, with an AI coding partner"

SEGMENTS = [
    ("Cold open", [
        ("maya", "Every time you buy a drink or walk into a bar, you hand a stranger your whole ID. Your name, your home address, your birth date, your licence number. All to prove one fact.", "studio"),
        ("leo", "Today's story is about a student who decided that was a bad trade, and spent a semester building the alternative. I'm Leo.", "studio"),
        ("maya", "I'm Maya. Quick note before we start: we're both AI voices. Everything we say comes from Zach Chung's own notes, his code, and his project documents. Let's get into it.", "studio"),
    ]),
    ("Where it came from", [
        ("leo", "So Zach Chung is a student at USC, studying computer science and business. The company is called decID. Where did it start?", "img:docs/deck-images/15-landing-hero.png"),
        ("maya", "In a classroom, actually. In his technology entrepreneurship class, BUAD 301, Professor Anthony Borquez mentioned that verifications could be put on a blockchain, as proof of records. That comment stuck with Zach.", "img:docs/deck-images/15-landing-hero.png"),
        ("leo", "He connected it to something every student over twenty-one does all the time.", "studio"),
        ("maya", "Right. Showing an ID at a bar or a liquor store. His first assignment was broad, decentralized identity in general. By the midterm he had narrowed it to one thing: age checks. They happen constantly, they're legally required at every alcohol sale, and the privacy cost is obvious.", "studio"),
        ("leo", "Okay, but I have to ask. Blockchain. People roll their eyes at that word.", "studio"),
        ("maya", "Fair. This is the part Zach is careful about. Nothing personal goes on the blockchain. Two things do: a code that says whether a Pass is still valid, and checkpoints of each business's receipt history. No tokens, no crypto wallet for users, no fees for them.", "slide:12"),
        ("leo", "So it's there to make the records tamper-proof.", "slide:12"),
        ("maya", "Exactly. In the demo you can play a dishonest operator and rewrite the history, and the on-chain checkpoint catches it. Not even decID can quietly edit the record.", "clip:scene-6-tamper"),
    ]),
    ("What it is", [
        ("leo", "Walk me through it like I'm standing at the door of a club.", "studio"),
        ("maya", "You get verified once, from the licence already in your phone's wallet or through a trusted issuer, into an app called decID Pass. At the door there's a code. You scan it, and before you share anything, your phone shows you what the bar will learn, twenty-one or older, and what it won't see: your name, address, birth date and photo.", "clip:scene-3-door"),
        ("leo", "Then the door turns green.", "clip:scene-3-door"),
        ("maya", "It turns green and shows a four-letter code, and the same code appears on your phone. That's so nobody can get in using a friend's phone from outside.", "clip:scene-3-door"),
        ("leo", "What if you're under twenty-one?", "clip:scene-4-underage"),
        ("maya", "Then the bar learns that you're not old enough, and nothing else about you. In the demo there's a sixteen-year-old named Sam, a made-up person, and the door just says do not admit.", "clip:scene-4-underage"),
        ("leo", "Is it the same idea online?", "clip:scene-1-consent"),
        ("maya", "Same Pass. An online liquor shop asks one question, you see what they will and won't learn, you tap share, and the shop gets a yes plus a signed receipt. The business stores nothing personal, so there's nothing to leak.", "clip:scene-2-checkout"),
        ("leo", "Who pays for this? Zach says it's free for people.", "slide:9"),
        ("maya", "Businesses pay. Fifteen cents a check on pay as you go, or a hundred and forty-nine dollars a month plus eight cents a check on the compliance plan. There's also a one-time dollar when a check activates a new Pass, which covers the ID check behind it.", "slide:9"),
        ("leo", "How does that compare with what's out there?", "slide:9"),
        ("maya", "The upload-and-selfie vendors publish prices from about eighty cents to almost two dollars a check. Zach is also firm on one thing: no ads, ever. It's a privacy product, so selling attention or data would break the whole promise.", "slide:9"),
    ]),
    ("Building it with an AI partner", [
        ("leo", "Here's what gets me. Zach is one person. How did he build all of this?", "studio"),
        ("maya", "With Claude Code, Anthropic's AI coding agent, as his engineering partner. He described what he wanted in plain English, and it wrote, tested and fixed the code with him. He made the product calls: who it's for, what to cut, what felt wrong.", "slide:13"),
        ("leo", "Did he just trust whatever the AI wrote?", "studio"),
        ("maya", "No, and this is my favourite part. His rule was that nothing counts as done until an automated test proves it. Today that's a hundred and seventy-eight unit tests, an eighty-three-check browser test of the whole prototype, and a red-team script that tries sixty-eight attacks, like forged credentials, replayed answers and borrowed phones.", "slide:13"),
        ("leo", "How many get through?", "slide:13"),
        ("maya", "None. Sixty-eight out of sixty-eight are blocked. Some of the best moments were the AI catching its own bugs in review, like a race condition when two servers revoked credentials at the same time.", "slide:13"),
        ("leo", "Okay, so what was the AI bad at?", "studio"),
        ("maya", "Taste. The first version looked obviously AI-generated: emoji icons, the same rounded white card everywhere, gradient blobs. People told him so, and he agreed. It took two full redesigns, first by studying real identity apps like Apple Wallet's ID flow, then a pass for simplicity.", "img:docs/deck-images/01-prototype-overview.png"),
        ("leo", "I'm guessing it over-builds too.", "studio"),
        ("maya", "His words, more or less. It will happily add features nobody asked for if you don't set limits.", "studio"),
    ]),
    ("What went wrong", [
        ("leo", "Let's talk about what went wrong, because Zach wrote a pretty honest reflection.", "studio"),
        ("maya", "He did. First, the product got too wide. Blockchain anchoring, government IDs, fraud detection, Face ID, even health records for schools. Each one worked, but together they made decID hard to explain in one sentence.", "studio"),
        ("leo", "The demo confused people too.", "studio"),
        ("maya", "Including him. There were several demo people and two different ways to add an ID. For the final, he sat down and watched it like a first-time user, and fixed every confusing spot. Now there's one button to use Alex's demo ID, and a guided path in two parts, customer first, then business.", "img:docs/deck-images/23-phone-add-id.png"),
        ("leo", "He also got real feedback from his professor at the midterm.", "studio"),
        ("maya", "He did, and it was direct. Professor Borquez ran the whole demo and liked the product thinking. But he pointed out that every number in the customer research came from someone else's study. Zach hadn't yet talked to a single bartender, store owner or delivery operator.", "slide:6"),
        ("leo", "That's a big one, because the business is the customer.", "slide:6"),
        ("maya", "Exactly what the professor said. The business pays, so the question is whether a bar manager actually feels pain about proving a check happened. He even pointed to a question Zach had written: if a regulator asked you to prove you checked a customer last Friday, what would you show? His advice was, go ask it, five to eight times.", "slide:6"),
        ("leo", "So what did Zach change?", "slide:6"),
        ("maya", "He was honest about it. The deck slide that used to be called what customers told us is now labelled as published research, not his own interviews, and the interviews are the next step. He cut the scope to alcohol online and at the door. Instead of asking for partners in general, the pitch now asks for one specific pilot.", "slide:14"),
        ("leo", "Which is?", "slide:14"),
        ("maya", "One online alcohol retailer and one bar in Los Angeles, for sixty days. The target is two thousand verified checks, at least eighty-five percent completion, and both on a paid plan at the end.", "slide:14"),
        ("leo", "Any other constraints that forced decisions?", "studio"),
        ("maya", "He ran low on AI credits late in the midterm, which forced him to prioritise. He says that turned out to be useful discipline, but it would have been better as a choice than a constraint. Next time, he'd talk to customers in week one, before building.", "studio"),
    ]),
    ("Where age checks are going", [
        ("leo", "Zoom out for me. Why does this matter beyond a class project?", "slide:2"),
        ("maya", "Because ID uploads keep leaking. About seventy thousand government ID photos were exposed through a vendor handling Discord's age appeals in October twenty twenty-five. In September twenty twenty-six, IDScan dot net, an ID scanner used by bars, confirmed a breach of its cloud systems.", "slide:2"),
        ("leo", "People don't love uploading IDs anyway.", "slide:2"),
        ("maya", "In a Carnegie Mellon field study, only twenty-two to twenty-eight percent of people finished a government ID upload. Ninety-nine percent finished a simple checkbox.", "slide:2"),
        ("leo", "Are these checks going to become more common?", "slide:3"),
        ("maya", "Yes. The Supreme Court upheld Texas's age verification law in June twenty twenty-five. The UK's Online Safety Act checks started in July twenty twenty-five. California's app store age signal law takes effect in January twenty twenty-seven.", "slide:3"),
        ("leo", "Meanwhile, phones are getting IDs.", "slide:3"),
        ("maya", "Driver's licences are in Apple Wallet in sixteen states plus Puerto Rico, and browsers can now ask a phone's wallet for a single fact. Zach's point is that's great for people, but a bar still needs a record it can show a regulator. decID builds on wallet IDs and adds that proof, including at the door.", "slide:8"),
        ("leo", "Does the business side add up?", "slide:11"),
        ("maya", "His model says revenue of about two point two million dollars in year three, gross margins above eighty percent, and break-even in month forty-three. He's raising a four point two five million dollar seed round to get there. He's also clear that in his conservative case it doesn't break even within five years.", "slide:11"),
    ]),
    ("Lightning round", [
        ("leo", "Lightning round. One thing Zach would tell a student starting a startup class?", "studio"),
        ("maya", "Pick the customer before the technology, and test your demo on someone who's never seen it.", "studio"),
        ("leo", "What's next for decID?", "slide:10"),
        ("maya", "The business interviews, then that sixty-day pilot, a security audit, and a native Pass app.", "slide:10"),
        ("leo", "Where can people try it?", "slide:5"),
        ("maya", "At zacharytchung dot github dot io slash decID. It runs in your browser with made-up people, so there's nothing to install.", "slide:5"),
        ("leo", "That's the story of decID. Prove you're twenty-one.", "studio"),
        ("maya", "Nothing else. Thanks for listening.", "studio"),
    ]),
]
