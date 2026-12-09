"""Voiceover and music for the promo video (both cuts share one soundtrack).

    .promo-work/tts-venv/bin/python docs/final/model/promo_audio.py <duration_seconds> <out.wav>

Reads the voiceover from the timeline in docs/final/video/PROMO-STORYBOARD.md (the same lines and start
times), voices it with Kokoro's stock "af_heart" voice, lays an original 100 BPM track under it with a
lift at 0:54.5 when the business side starts, ducks the music under the voice, and masters to -16 LUFS.
Called by scripts/promo-video.ts after the picture is cut.
"""
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
import audio_kit as ak  # noqa: E402

VOICE = "af_heart"
LIFT = 54.5  # the business side starts (onboarding scene)
STORY = Path(__file__).resolve().parents[1] / "video" / "PROMO-STORYBOARD.md"


def lines():
    """(start, end, text) for every timeline row, parsed from the storyboard table."""
    out = []
    for row in STORY.read_text().splitlines():
        m = re.match(r"\|\s*(\d+):(\d+(?:\.\d+)?) to (\d+):(\d+(?:\.\d+)?)\s*\|.*\|\s*\"(.+)\"\s*\|\s*$", row)
        if m:
            a = int(m[1]) * 60 + float(m[2])
            b = int(m[3]) * 60 + float(m[4])
            out.append((a, b, m[5]))
    if len(out) != 10:
        raise SystemExit(f"expected 10 voiceover rows in the storyboard, found {len(out)}")
    return out


def main():
    duration = float(sys.argv[1])
    dest = Path(sys.argv[2])
    n = int(duration * ak.SR)
    voice = np.zeros(n, np.float32)
    report = []
    for a, b, text in lines():
        slot = b - a - 0.35
        speed = 1.0
        clip = ak.tts(text, VOICE, speed)
        while len(clip) / ak.SR > slot and speed < 1.12:
            speed += 0.05
            clip = ak.tts(text, VOICE, speed)
        # Lines start a beat after the cut; short lines are centred a little more.
        lead = min(0.35, max(0.2, (slot - len(clip) / ak.SR) / 3))
        ak.place(voice, clip, a + lead)
        report.append(f"{a:5.1f}s  {len(clip) / ak.SR:4.1f}s of {b - a:4.1f}s  speed {speed:.2f}  {text[:50]}")
    bed = ak.music(duration, bpm=100, lift_at=LIFT, intro_bars=1, level=0.55)
    bed = ak.duck(bed, voice, depth_db=13)
    mix = bed * 0.42 + np.stack([voice, voice], axis=1) * 0.9
    mix = ak.master(mix, -16.0)
    sf.write(dest, mix, ak.SR, subtype="PCM_16")
    sf.write(dest.with_name("promo-voiceover.wav"), voice, ak.SR, subtype="PCM_16")
    sf.write(dest.with_name("promo-music.wav"), ak.master(ak.music(duration, bpm=100, lift_at=LIFT, intro_bars=1), -18.0), ak.SR, subtype="PCM_16")
    print("\n".join(report))
    print(f"promo mix: {duration:.1f} s, {ak.loudness(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS")


if __name__ == "__main__":
    main()
