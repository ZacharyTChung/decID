# decID pitch script

Word for word, about **8 minutes** (8:15 at a calm pace, inside the 5 to 10 minute limit). Times are targets per slide, with the running total in brackets. **[NEXT SLIDE]** means press the right arrow. Every number matches `PNL-SUMMARY.md`.

Before you start: open the deck at https://zacharytchung.github.io/decID/deck/ and press F, and open the prototype at https://zacharytchung.github.io/decID/#demo in a second window so it has booted. In the deck, N opens the presenter view with this script.

## 1. Title · 0:25 (0:25)

Hi, I'm Zach Chung, and this is decID. Every time you buy a drink or walk into a bar, you hand a stranger your whole ID, with your name, your home address and your birth date on it, just to prove one fact. decID lets you prove that one fact and nothing else, and what I'm going to show you today is a working product, not a mock-up.

**[NEXT SLIDE]**

## 2. The problem · 0:35 (1:00)

Businesses have to check age, and the usual way to do it is to collect a photo of your ID. Those photos pile up, and they leak: a vendor handling Discord's age appeals exposed about seventy thousand government ID photos last year, and this September IDScan.net, a scanner a lot of bars use at the door, confirmed a breach. Customers don't like it either, because in a Carnegie Mellon field study fewer than three in ten people even finished an ID upload.

**[NEXT SLIDE]**

## 3. Why now · 0:30 (1:30)

What's changed is that the law and the phone now point in the same direction. Age checks are required in more places every year, from the Supreme Court's Texas decision in 2025 to California's new age signal law next month, and at the same time driver's licences are already in Apple Wallet in sixteen states plus Puerto Rico. decID sits right where those two trends meet.

**[NEXT SLIDE]**

## 4. The solution · 0:30 (2:00)

Here's how it works. You verify once, from the ID that's already in your phone, and you get a decID Pass. When a checkout or a door needs to know your age, it asks one question, and your phone shows you exactly what they'll learn and what they won't before you share. The business gets a yes and a signed receipt, and since it never stores anything personal, there's nothing to breach.

**[NEXT SLIDE]**

## 5. Live demo · 1:40 (3:40)

Rather than describe it, let me show you the real prototype, running in the browser with made-up people and a simulated ID office.

Switch to the prototype window (Command+Tab), then follow this exactly:

| Click | Say while you click |
| --- | --- |
| On the phone, **Add your ID**, then **Use Alex's demo ID** | "This is Alex, a made-up person. Alex gets verified once, and that's the only time an ID is ever looked at." |
| On the website, **Verify age with decID**, then **Open on the demo phone** | "Hopline is an online drinks shop, and it asks Alex one question: are you twenty-one or older?" |
| Point at the **Not shared** list on the phone, then tap **Share with Hopline** | "Before Alex shares anything, the phone shows what Hopline won't get: no name, no birth date, no address and no photo." |
| On the website, open **What Hopline received** | "This is everything the shop received, a yes and a signed receipt, and nothing about who Alex is." |
| Top tab **Venue entry**, then **Scan with the demo phone**, then on the phone **Share with Neon Hall** | "The same Pass works at the door of a club." |
| Point at the four-letter code on the kiosk, then the same code on the phone | "The door and the phone show the same four letters, so you can't get in using a friend's phone from outside." |
| In the walkthrough bar, **4 · Try Sam, who is 16**, wait about three seconds, then **Scan with the demo phone** and **Share** | "Sam is sixteen. The phone warns him first, and if he shares anyway..." |
| The kiosk turns red: **Not old enough** | "...the bar learns that he's not old enough, and nothing else about him." |

Switch back to the deck. If anything goes wrong during the demo, say "Let me show you the recording instead" and play `docs/final/video/raw/scene-1-consent.mp4` to `scene-4-underage.mp4` with the sound off, saying the same lines.

**[NEXT SLIDE]**

## 6. Published research · 0:30 (4:10)

I want to be upfront that this slide is published research, not my own interviews yet. It's consistent, though: in Jumio's study of eight thousand adults, sixty-seven percent would rather share only that they meet the age requirement, and sixty-five percent want to verify once and reuse it, which is exactly what decID does. My next step is sitting down with five to eight businesses that have to check age and asking what they'd show a regulator who wanted proof.

**[NEXT SLIDE]**

## 7. Market · 0:30 (4:40)

Digital identity is a forty-four billion dollar market, and age verification alone is about five point four billion, growing around seventeen percent a year. I'm starting where a check is required on every sale, online alcohol and twenty-one plus venues, and in my model that's about four hundred and sixty merchants and two point two one million dollars of revenue in year three, each merchant tied to a named sales channel.

**[NEXT SLIDE]**

## 8. Competition · 0:30 (5:10)

The ID upload vendors take your whole ID to answer one question. Wallet IDs and reusable credentials like k-ID's AgeKey share a single fact, but they're built for online platforms and don't give a bar a record it can show a regulator. decID is the only option here that shares one fact and gives the business proof, at the door as well as online.

**[NEXT SLIDE]**

## 9. Business model · 0:30 (5:40)

Businesses pay and people never do. A check costs fifteen cents on pay as you go, or a hundred and forty-nine dollars a month plus eight cents a check on the compliance plan, and there's a one-time dollar when a check activates a new Pass, which covers the ID check behind it. Veriff publishes prices from eighty cents to a dollar eighty-nine per check, and because this is a privacy product, decID will never sell ads or data.

**[NEXT SLIDE]**

## 10. Go-to-market · 0:30 (6:10)

I'll start with a sixty-day pilot with one online alcohol retailer and one bar in Los Angeles. After that, direct sales and point of sale and delivery partners bring in merchants, and every venue door brings in consumers, since a guest without a Pass gets one at the door and can invite friends. A merchant costs about two thousand three hundred and eleven dollars to win, is worth about eight times that, and pays back in about four and a half months.

**[NEXT SLIDE]**

## 11. Financials · 0:35 (6:45)

In my model, revenue reaches one million dollars in 2028, two point two one million in 2029 and five point three four million in 2031, with gross margins of eighty-three percent by year three, because a check costs us a fraction of a cent to run. The company turns profitable in month forty-three, which is July 2030, and the deepest point of cash burn along the way is three point three one million dollars.

**[NEXT SLIDE]**

## 12. Technology and moat · 0:20 (7:05)

Every check produces a signed receipt that's chained to the one before it and anchored on a public blockchain, so a regulator can verify the record without trusting us, and we can't quietly change it either.

**[NEXT SLIDE]**

## 13. Founder · 0:30 (7:35)

I'm a USC student in computer science and business, I do research in the Networked Systems Lab, and I build iOS apps, so I can build the protocol, the product and the business case myself. I built decID with Claude Code as my engineering partner, with a hundred and seventy-eight unit tests and all sixty-eight simulated attacks blocked. What I don't have yet is sales and compliance law experience, so my first hires are a founding engineer and an account executive.

**[NEXT SLIDE]**

## 14. The ask · 0:40 (8:15)

I'm raising a four point two five million dollar seed round. It covers the three point three one million dollar cash trough plus about six months of buffer and carries the company to break-even, with thirty-seven percent going to winning merchants, nineteen percent to the product and twenty-two percent held as runway. The one thing I'm asking for today is a pilot partner: an online alcohol retailer and a bar in LA for sixty days, where my target is two thousand verified checks with at least eighty-five percent completion. Prove you're twenty-one, nothing else. Thank you.

## Timing

| Slide | Target | Running |
| --- | --- | --- |
| 1 Title | 0:25 | 0:25 |
| 2 Problem | 0:35 | 1:00 |
| 3 Why now | 0:30 | 1:30 |
| 4 Solution | 0:30 | 2:00 |
| 5 Live demo | 1:40 | 3:40 |
| 6 Published research | 0:30 | 4:10 |
| 7 Market | 0:30 | 4:40 |
| 8 Competition | 0:30 | 5:10 |
| 9 Business model | 0:30 | 5:40 |
| 10 Go-to-market | 0:30 | 6:10 |
| 11 Financials | 0:35 | 6:45 |
| 12 Technology and moat | 0:20 | 7:05 |
| 13 Founder | 0:30 | 7:35 |
| 14 The ask | 0:40 | 8:15 |

If you're running long, skip the Sam step in the demo (about 20 seconds) and say only the first half of slide 12. If you're short, there's room to slow down: the hard limit is 10 minutes.
