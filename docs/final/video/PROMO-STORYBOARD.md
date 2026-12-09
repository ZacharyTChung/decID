# decID promotional video: storyboard and voiceover

**Files** (in this folder):

| File | What it is |
| --- | --- |
| `decID-promo-1920x1080.mp4` | 16:9 cut, 69.5 s, with voiceover and music, for the company website, a Kickstarter page or the pitch |
| `decID-promo-1080x1920.mp4` | 9:16 vertical cut, the same timeline, for Instagram Reels, TikTok and Stories |
| `raw/decID-prototype-full-recording.webm` | The full, unedited screen recording of the prototype (backup B-roll for the pitch) |
| `raw/scene-1-consent.mp4` … `raw/scene-7-onboarding.mp4` | One clean clip per scene without captions, for re-editing or the pitch's backup demo |

**How it was made.** `npm run promo-video` (`scripts/promo-video.ts`) drives the real hosted prototype in Chromium with Playwright and records it at 1920×1080. The title cards and captions are HTML in decID's own type and colours (system SF Pro or Inter, ink #1d1d1f on #f5f5f7, the decID mark), rendered to PNG and laid over the footage with ffmpeg. Every screen is the working product with made-up people, and the video says so on screen ("Real prototype, demo data"). Run it again after any product change and both cuts rebuild.

**Audio.** Both cuts share one soundtrack, built by `docs/final/model/promo_audio.py` (called from `npm run promo-video`):
- **Voiceover:** the script in the table below, read by an AI voice, Kokoro-82M's stock `af_heart` voice (open source, Apache 2.0). It is a generic synthetic voice and does not imitate me or anyone else. "decID" is voiced "dess I D" through an inline pronunciation override (`audio_kit.PRONOUNCE`), checked by printing Kokoro's phonemes with `model/pronunciation_check.py`. Every line plays at natural speed inside its shot; the voice starts about 0.3 s after each cut.
- **Music:** an original track generated in Python (`audio_kit.music`: soft Am–F–C–G pad, sine bass, plucked arpeggio and a light kick at 100 BPM, with hi-hats and a brighter pad from 0:54.5, when the business side starts). Nothing is sampled, so there is no third-party copyright.
- **Mix:** the music is ducked about 13 dB under the voice (16 dB below it while speaking), then the mix is normalised to **−16 LUFS** integrated with peaks under −1 dBFS (measured with ffmpeg's EBU R128 meter: −16.0 LUFS, −0.9 dBFS peak), AAC 192 kb/s stereo at 48 kHz.
- When posting, say in the description that the narration is AI-generated.

## Timeline (both cuts)

| Time | Shot | On screen (caption or card) | Voiceover (read at a relaxed pace, about 2.5 words a second) |
| --- | --- | --- | --- |
| 0:00 to 0:04 | Title card | "Prove you're 21. Nothing else." | "What if you could prove you're twenty-one, and nothing else?" |
| 0:04 to 0:10.5 | Problem card | "To prove one fact, you hand over your whole ID." with the Discord breach source line | "Right now you hand a stranger your whole ID, and those ID photos get stored and leaked." |
| 0:10.5 to 0:19.5 | Phone: Hopline asks "21 or older?" on the consent sheet, then Share | "One question. You see what they learn, and what they don't." | "With decID Pass, a shop asks one question. Your phone shows exactly what they'll learn, and what they won't, before you tap share." |
| 0:19.5 to 0:25.5 | Checkout: order confirmed, with the JSON the shop received; phone shows the match code | "The shop gets a yes and a signed receipt. Never your ID." | "The shop gets a yes and a signed receipt. No name, no birth date, nothing to leak." |
| 0:25.5 to 0:33.5 | Neon Hall door: Scan, share, green "OK TO ENTER" with the 4-letter code; the same code on the phone | "Same Pass at the door. Matching codes stop borrowed phones." | "The same Pass works at the door. The kiosk and your phone show the same code, so nobody gets in on a friend's phone." |
| 0:33.5 to 0:39.5 | Door: Sam, who is 16, scans; red "DO NOT ADMIT · Not old enough" | "Under 21? The door only learns "Not old enough"." | "Under twenty-one? The bar learns that, and only that." |
| 0:39.5 to 0:47.5 | Business dashboard after a busy night; the Risk page | "Fake, borrowed and passed-back Passes get flagged." | "For businesses, decID flags fake, borrowed and passed-back Passes, without storing anything personal." |
| 0:47.5 to 0:54.5 | Receipts: "Rewrite history as the operator", and the blockchain check catches it | "Receipts are anchored on a blockchain. Not even decID can rewrite them." | "Every check leaves a receipt anchored on a blockchain, so not even we can rewrite the record." |
| 0:54.5 to 1:04.5 | Business sign-up: plan, sandbox key, Shopify-style install, a test check on the phone, then Analytics | "Businesses sign up, get a key and run a test check in minutes." | "A store or a bar can sign up, get a key and run its first check in minutes, starting at fifteen cents a check." |
| 1:04.5 to 1:09.5 | End card | "decID. Free for people. From $0.15 a check for businesses. zacharytchung.github.io/decID" | "decID. Prove you're twenty-one. Nothing else." |

The voiceover runs to about 150 words in a 69.5-second cut. The title card, the problem card, the consent scene and the fraud scene were lengthened by 4 seconds in total so every line fits at natural speed. To make a 90-second version, lengthen the scene clips (each scene's `seconds` in `scripts/promo-video.ts`), add a line to the problem row of the table ("In one Carnegie Mellon study, fewer than three in ten people even finished an ID upload.") and run `npm run promo-video -- --build`.

## Storyboard notes

- **Story arc:** the problem (two cards), the consumer experience (four scenes, online then in person), the business value (two scenes), then how a business starts (one scene), so the video follows the same customer-then-business path as the prototype's guided demo.
- **Claims check:** every claim on screen is either shown working in the footage or sourced. The Discord figure is on the problem card with its source and date, and the price matches the P&L (`docs/final/PNL-SUMMARY.md`). There are no testimonials, user counts or ratings.
- **Vertical cut:** captions move to the top third, and the website panel sits above the phone so both screens of the door check show at once. The bottom 150 px stay clear of platform buttons.
- **Thumbnail:** use a frame from 0:30 (the green "OK TO ENTER" with the code), or the title card.

## Upload

- **Live:** https://zacharytchung.github.io/decID/media/ plays both cuts (direct file: https://zacharytchung.github.io/decID/media/decID-promo-1920x1080.mp4), and the prototype's landing page embeds the 16:9 cut.
- Optional: post `decID-promo-1080x1920.mp4` as a Reel to test the hooks from `ads/AB-TEST-PLAN.md` organically before paying for them.
