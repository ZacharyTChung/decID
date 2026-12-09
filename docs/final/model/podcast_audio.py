"""Voices the podcast episode (docs/final/podcast/episode.py) and writes its soundtrack and timeline.

    .promo-work/tts-venv/bin/python docs/final/model/podcast_audio.py

Writes to .promo-work/podcast/:
  podcast-mix.wav   two Kokoro stock voices (af_heart as Maya, am_michael as Leo), an original music
                    intro and outro from audio_kit.music, mastered to -16 LUFS
  timeline.json     every caption (speaker, text, start, end), every turn's visual, and the chapters,
                    which scripts/podcast-video.ts turns into the picture
"""
import importlib.util
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
sys.path.insert(0, str(HERE))
import audio_kit as ak  # noqa: E402

spec = importlib.util.spec_from_file_location("episode", ROOT / "docs/final/podcast/episode.py")
ep = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ep)

OUT = ROOT / ".promo-work" / "podcast"
OUT.mkdir(parents=True, exist_ok=True)
SPEED = 1.05
OPEN = 6.0       # opening card (title plus the AI-voice notice), music only
OUTRO = 7.0      # end card, music only
GAP_SENTENCE = 0.22
GAP_TURN = 0.45
GAP_CHAPTER = 1.2


# The script is written the way it is spoken; captions show numbers the way they are read.
WRITTEN = [
    ("a hundred and forty-nine dollars a month plus eight cents a check", "$149 a month plus 8 cents a check"),
    ("a hundred and seventy-eight", "178"), ("eighty-three-check", "83-check"),
    ("Sixty-eight out of sixty-eight", "68 out of 68"), ("sixty-eight", "68"),
    ("two point two million dollars", "$2.2 million"), ("four point two five million dollar", "$4.25 million"),
    ("twenty-two to twenty-eight percent", "22 to 28%"), ("Ninety-nine percent", "99%"),
    ("eighty-five percent", "85%"), ("eighty percent", "80%"), ("seventy thousand", "70,000"),
    ("two thousand", "2,000"), ("month forty-three", "month 43"), ("sixty-day", "60-day"), ("sixty days", "60 days"),
    ("Fifteen cents", "15 cents"), ("eighty cents to almost two dollars", "80 cents to almost $2"),
    ("one-time dollar", "one-time $1"), ("four-letter", "4-letter"), ("sixteen-year-old", "16-year-old"),
    ("sixteen states", "16 states"), ("five to eight", "5 to 8"),
    ("twenty twenty-five", "2025"), ("twenty twenty-six", "2026"), ("twenty twenty-seven", "2027"),
    ("twenty-one", "21"), ("IDScan dot net", "IDScan.net"),
    ("zacharytchung dot github dot io slash decID", "zacharytchung.github.io/decID"),
]


def written(text):
    for a, b in WRITTEN:
        text = text.replace(a, b)
    return text


def sentences(text):
    return [s for s in re.split(r"(?<=[.?!])\s+", text.strip()) if s]


def caption_chunks(sentence, max_words=15):
    """Split a long sentence at commas (or evenly) so each caption stays within two lines."""
    words = sentence.split()
    if len(words) <= max_words:
        return [sentence]
    parts, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= 7 and (w.endswith(",") or w.endswith(":")) or len(cur) >= max_words:
            parts.append(" ".join(cur))
            cur = []
    if cur:
        if len(cur) < 4 and parts:
            parts[-1] += " " + " ".join(cur)
        else:
            parts.append(" ".join(cur))
    return parts


def main():
    t = OPEN
    clips, captions, turns, chapters = [], [], [], []
    for ci, (chapter, lines) in enumerate(ep.SEGMENTS):
        if ci:
            t += GAP_CHAPTER
        chapters.append({"title": chapter, "start": round(t, 3)})
        for speaker, text, visual in lines:
            voice = ep.HOSTS[speaker]["voice"]
            turn_start = t
            for s in sentences(text):
                a = ak.tts(s, voice, SPEED)
                clips.append((t, a))
                dur = len(a) / ak.SR
                chunks = caption_chunks(written(s))
                total_chars = sum(len(c) for c in chunks)
                c0 = t
                for c in chunks:
                    d = dur * len(c) / total_chars
                    captions.append({"speaker": speaker, "text": c, "start": round(c0, 3), "end": round(c0 + d, 3)})
                    c0 += d
                t += dur + GAP_SENTENCE
            t += GAP_TURN - GAP_SENTENCE
            turns.append({"speaker": speaker, "visual": visual, "chapter": chapter, "start": round(turn_start, 3), "end": round(t, 3)})
            print(f"{turn_start:7.1f}s  {speaker:4}  {visual:28}  {text[:60]}")
    speech_end = t
    total = speech_end + OUTRO
    n = int(total * ak.SR)
    voice = np.zeros(n, np.float32)
    for start, a in clips:
        ak.place(voice, a, start)
    # Music: full under the opening card, ducked under the cold open and gone by the first chapter;
    # back in for the outro. One generated track, sliced.
    bed = ak.music(total, bpm=96, lift_at=None, intro_bars=1, level=0.55, seed=11)
    tt = np.arange(n) / ak.SR
    first_chapter = chapters[1]["start"]
    env = np.clip(1 - (tt - OPEN) / max(1.0, first_chapter - OPEN), 0, 1) * np.where(tt < OPEN, 1.0, 0.45)
    env = np.maximum(env, np.clip((tt - (speech_end - 6)) / 6, 0, 1) * np.where(tt < speech_end, 0.45, 1.0))
    bed = ak.duck(bed * env[:, None], voice, depth_db=12)
    mix = bed * 0.5 + np.stack([voice, voice], axis=1) * 0.9
    mix = ak.master(mix, -16.0)
    sf.write(OUT / "podcast-mix.wav", mix, ak.SR, subtype="PCM_16")
    timeline = {
        "duration": round(total, 3), "open": OPEN, "outroStart": round(speech_end, 3),
        "hosts": ep.HOSTS, "title": ep.TITLE, "subtitle": ep.SUBTITLE,
        "chapters": chapters, "turns": turns, "captions": captions,
    }
    (OUT / "timeline.json").write_text(json.dumps(timeline, indent=1))
    words = sum(len(x[1].split()) for _, ls in ep.SEGMENTS for x in ls)
    print(f"podcast: {total / 60:.1f} min ({total:.0f} s), {words} words, {len(turns)} turns, {len(captions)} captions, {ak.loudness(mix):.1f} LUFS")


if __name__ == "__main__":
    main()
