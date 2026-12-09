# Final submission

Everything is built, published and checked. **What's left: record the pitch, paste its link, send.**

## The three steps

1. **Record the pitch.** Read `PITCH-SCRIPT.md` word for word (about 8:15; on your phone at https://zacharytchung.github.io/decID/script/; setup and Zoom settings in `PITCH-RECORDING-GUIDE.md`; the deck is https://zacharytchung.github.io/decID/deck/, press F for full screen and N for the presenter view with your talking points). Upload it to YouTube as **Unlisted**.
2. **Paste its link** in two places:
   - the email below, on the "Pitch video" line;
   - `site/pages/links.json`, as the value of `"pitchVideo"`, then commit and push. The submission page picks it up on the next deploy (about two minutes).
3. **Send two emails** to buad301ab@gmail.com: the final project email below (attach `docs/final/decID-Playbook.docx` and `docs/final/decID-PnL.xlsx`), and the reflection on its own in a separate email (attach `docs/final/decID-Reflection.docx`). Both are written out below.

## Email

**To:** buad301ab@gmail.com
**Subject:** Zachary Chung Final 6pm
**Attachments:** `decID-Playbook.docx`, `decID-PnL.xlsx` (the reflection goes in its own email, below)

> Hi Professor Borquez,
>
> Attached is my final project for decID: the Technology Playbook (decID-Playbook.docx) and the P&L model (decID-PnL.xlsx, with live formulas and every assumption sourced on the Assumptions sheet).
>
> Everything is on one page: https://zacharytchung.github.io/decID/submission/
>
> - Pitch video: [INSERT: pitch video link]
> - Pitch deck: https://zacharytchung.github.io/decID/deck/ (PDF and PowerPoint at https://zacharytchung.github.io/decID/files/)
> - Prototype (updated since the midterm, runs in the browser with demo data): https://zacharytchung.github.io/decID/
> - Promotional video, video podcast and A/B ads: https://zacharytchung.github.io/decID/media/
> - Trello board: https://trello.com/b/YbFHJeTH/decid
> - Source code: https://github.com/ZacharyTChung/decID
>
> The headline numbers: break-even in month 43 (July 2030), $2.21M of revenue in year 3, and a $4.25M seed ask covering a $3.31M cash trough plus about six months of buffer.
>
> Your midterm feedback shaped this version. The research slide is now labelled as published research, the SOM is tied to channels, the pricing comparison uses published Veriff, Persona and Yoti prices, the USPTO and domain checks are done, the deck has a founder slide and a specific ask (one online alcohol retailer and one LA bar for a 60-day pilot), and the scope is cut to alcohol online and at the door. The business interviews are the one thing I haven't done yet; the playbook says so and has the interview guide built around your regulator question.
>
> Thank you for a great semester, and for the comment in class about putting verifications on a blockchain, which is where decID started.
>
> Best,
> Zachary Chung

## Reflection email (separate)

**To:** buad301ab@gmail.com
**Subject:** Zachary Chung Reflection 6pm
**Attachment:** `decID-Reflection.docx` (a PDF copy is at https://zacharytchung.github.io/decID/files/decID-Reflection.pdf)

The assignment doesn't give a subject format for the reflection, so this one follows the final's ("Zachary Chung Final 6pm"). Change it if Professor Borquez specified something else.

> Hi Professor Borquez,
>
> Attached is my individual reflection for the decID final project.
>
> Best,
> Zachary Chung

## Deliverables

| Deliverable | Where | Status |
| --- | --- | --- |
| Submission page (noindex) | https://zacharytchung.github.io/decID/submission/ | Live; shows "Link coming" for the pitch video until `links.json` has it |
| Technology Playbook | `decID-Playbook.docx` (attach) · PDF at https://zacharytchung.github.io/decID/files/ | Done; 19 sections |
| P&L model | `decID-PnL.xlsx` (attach) · `PNL-SUMMARY.md` | Done (8,516 formulas, 0 errors) |
| Prototype | https://zacharytchung.github.io/decID/ | Live; landing page now plays the promo and links the deck |
| Pitch deck | https://zacharytchung.github.io/decID/deck/ · `decID-Deck.pdf` · `decID-Deck.pptx` | Done; 14 slides with speaker notes |
| Pitch video | YouTube (unlisted) | **You: record it** |
| Promotional video | https://zacharytchung.github.io/decID/media/ | Done; 69.5 s, 16:9 and 9:16, AI voiceover, original music |
| Video podcast | https://zacharytchung.github.io/decID/media/#podcast | Done; 11:09, two AI hosts, captions |
| A/B ads | https://zacharytchung.github.io/decID/media/#ads · `ads/AB-TEST-PLAN.md` | Done |
| Trello board | https://trello.com/b/YbFHJeTH/decid | Done (public) |
| Individual reflection | `decID-Reflection.docx` (attach, separate email) · PDF at https://zacharytchung.github.io/decID/files/decID-Reflection.pdf | Done; read it once and change anything that doesn't sound like you, then run `python3 docs/final/model/export_playbook.py` |

## Already checked for you

- A search of `docs/final` for open placeholders finds only the pitch video line in the email above.
- typecheck, `test:app`, `test:product` and `test:product-site` pass.
- Every live URL loads at desktop and phone widths with no console errors, and both promo cuts and the podcast play with sound in Chrome (`npx tsx scripts/pages-check.ts https://zacharytchung.github.io/decID/`).
- The deck PDF has 14 pages and the PowerPoint has 14 slides with notes; the playbook PDF has a contents list and the Word file refreshes its table of contents when opened (answer **Yes** if Word asks to update fields).
- The numbers in the pitch guide match `PNL-SUMMARY.md`: $4.25M, month 43, $3.31M, $2.21M, $2,311, 8.1x.

## Good to know before you send

- **AI voices.** The promo and the podcast use AI voices (stock Kokoro voices, not yours); the podcast says so on its opening card, and the media page says so too.
- **Simulated personas.** Playbook §6 has a simulated persona panel. It is labelled as not real people and not data, and nothing in the P&L or the deck depends on it.
- **Domains and handles.** decidpass.com and getdecid.com were unregistered on Dec 9 (RDAP). Nothing was bought; register decidpass.com and @decidpass when you're ready.
