# Final submission: checklist and email

## Deliverables

| Deliverable | File or link | Status |
| --- | --- | --- |
| Technology Playbook (Markdown) | `docs/final/PLAYBOOK.md` | Done |
| Technology Playbook (Word) | `docs/final/decID-Playbook.docx` (46 pages, attach to the email) | Done; fill the `[INSERT]` items first (below), then re-export |
| P&L model | `docs/final/decID-PnL.xlsx` (attach) and `docs/final/PNL-SUMMARY.md` | Done (8,516 formulas, 0 errors) |
| Prototype (updated) | https://zacharytchung.github.io/decID/ | Done and live; changes in `PROTOTYPE-CHANGELOG.md` |
| Prototype artifact (same build) | https://claude.ai/artifact/SE7SVzFQFUQpWQJm4su763 | Republished; **private until you share it** (Share menu → anyone with the link) |
| Source code | https://github.com/ZacharyTChung/decID | Done |
| A/B ads (two pairs) | `docs/final/ads/*.png` and `ads/AB-TEST-PLAN.md` | Done |
| Pitch deck | [INSERT: Lovable deck link] | **You:** paste `PITCH-DECK-UPDATE-PROMPT.md` into the Lovable project with the 19 attachments |
| Pitch video (5 to 10 min) | [INSERT: YouTube link] | **You:** record with `PITCH-RECORDING-GUIDE.md` |
| Promotional video | `docs/final/video/decID-promo-1920x1080.mp4`, [INSERT: YouTube link] | Video produced; **you:** add music and voiceover (`video/PROMO-STORYBOARD.md`), then upload |
| Video podcast (5 to 15 min) | [INSERT: YouTube link] | **You:** record with a friend using `PODCAST.md`; thumbnail ready |
| Trello board | [INSERT: public Trello link] | **You:** create the cards from `TRELLO.md` and set the board to public |
| Focus group and survey | `PLAYBOOK.md` §6 | **You:** run the survey and interviews, then `model/survey_charts.py` |
| Individual reflection | `docs/final/REFLECTION.md` | Done; read it once and change anything that doesn't sound like you |

## Email

**To:** buad301ab@gmail.com
**Subject:** Zachary Chung Final [INSERT: class time]
**Attachments:** `decID-Playbook.docx`, `decID-PnL.xlsx`

> Hi Professor Borquez,
>
> Attached is my final project for decID: the Technology Playbook (decID-Playbook.docx) and the P&L model (decID-PnL.xlsx, with live formulas and every assumption sourced on the Assumptions sheet).
>
> Links:
> - Prototype (updated since the midterm, runs in the browser with demo data): https://zacharytchung.github.io/decID/
> - Pitch deck: [INSERT: Lovable deck link]
> - Pitch video: [INSERT: YouTube link]
> - Promotional video: [INSERT: YouTube link]
> - Video podcast: [INSERT: YouTube link]
> - Trello board: [INSERT: public Trello link]
> - Source code: https://github.com/ZacharyTChung/decID
>
> The headline numbers: break-even in month 43 (July 2030), $2.21M of revenue in year 3, and a $4.25M seed ask covering a $3.31M cash trough plus about six months of buffer. Since the midterm the prototype gained merchant self-serve onboarding with pricing that matches the P&L, an analytics page, a built-in referral loop and a guided path for first-time users.
>
> Thank you for a great semester, and for the comment in class about putting verifications on a blockchain, which is where decID started.
>
> Best,
> Zachary Chung

## Only you can do these (exact steps)

1. **Class time.** Replace `[INSERT: class time]` in `PLAYBOOK.md` (front matter and title line), `REFLECTION.md` and the email subject.
2. **Midterm feedback.** If Professor Borquez gave written feedback, paste it into `PLAYBOOK.md` §2 ("What changed since the midterm") and `PITCH-DECK-UPDATE-PROMPT.md`, with one line on where each point is addressed. If there was none, use the sentence already provided in §2.
3. **Submitted midterm.** If the version you submitted differs from `docs/MIDTERM.md`, drop it into `docs/final/inputs/midterm-submitted.pdf` (or .docx) and check §2 to §4 against it.
4. **Survey and interviews.** Build the Google Form from §6 (seven questions), get at least 30 responses, export the CSV to `docs/final/inputs/survey.csv`, and run `python3 docs/final/model/survey_charts.py`. Paste n and the percentages into §6, add the `charts/survey-*.png` images, and add 3 to 5 real interview quotes. If you get survey numbers, also update slide 6 of the deck.
5. **USPTO search.** At https://tmsearch.uspto.gov, search DECID, DEC ID and DECIDE (live marks, classes 9, 42 and 45), screenshot the results into `docs/final/inputs/`, and add one line to §11.
6. **Domains and handles.** Check getdecid.com and decidpass.com at a registrar, try to register @decidpass on Instagram, TikTok, X and LinkedIn, and update §11.
7. **Advisors and influencers.** Add advisor names (or keep "Recruiting…") in §5, and any verified college-life or operator creators in §13.
8. **Deck.** Download the 19 files listed in `PITCH-DECK-UPDATE-PROMPT.md`, paste the prompt into your Lovable deck project, check the 14 slides against the "Final checks", and copy the share link into §16 and the email.
9. **Videos.** Record the pitch (`PITCH-RECORDING-GUIDE.md`), add music and voiceover to the promo (`video/PROMO-STORYBOARD.md`), record the podcast (`PODCAST.md`), upload all three to YouTube as Unlisted, and paste the links into §16, §17, §18 and the email.
10. **Trello.** Create the board from `TRELLO.md`, set it to public and paste the link into §9 and the email.
11. **Final-phase prompts.** Paste the final-project prompt (and any follow-ups) into the prompts appendix in §10.
12. **Share the artifact** if you want the claude.ai link to work for others (Share → anyone with the link). Otherwise the Pages link is the one to submit, and it's what the email uses.
13. **Re-export the Word file** after the edits: `python3 docs/final/model/export_playbook.py`. When Word opens it, answer **Yes** to "update fields" so the table of contents fills in.

## Final check before sending

- [ ] Search the playbook, the reflection and the email for `[INSERT` and replace every one (`grep -n "\[INSERT" docs/final/*.md`).
- [ ] Open the live prototype in a private window, click "Start the 2-minute demo" and run all seven steps.
- [ ] Open `decID-PnL.xlsx` in Excel: the break-even is month 43 and the ask is $4,250,000 on the "Break-even & Funding" sheet.
- [ ] Open `decID-Playbook.docx` in Word: the table of contents has 19 entries and the images show.
- [ ] Every link in the email opens while signed out (YouTube unlisted, Trello public, the deck shared).
- [ ] The numbers you say in the pitch match `PNL-SUMMARY.md`: $4.25M, month 43, $3.31M, $2.21M, $2,311, 8.1x.
- [ ] Attach both files, send, then forward yourself a copy.
