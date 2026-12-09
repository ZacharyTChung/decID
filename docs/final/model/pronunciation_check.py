"""Prints the phonemes Kokoro produces for every promo and podcast line that names decID, a place,
a person or an acronym, exactly as the renders voice them (through audio_kit.say_name).

    .promo-work/tts-venv/bin/python docs/final/model/pronunciation_check.py
"""
import importlib.util
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import audio_kit as ak  # noqa: E402
import promo_audio  # noqa: E402
from kokoro import KPipeline  # noqa: E402

spec = importlib.util.spec_from_file_location("episode", HERE.parents[0] / "podcast" / "episode.py")
ep = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ep)

TERMS = ["decID", "Los Angeles", "Borquez", "Hopline", "Neon Hall", "USC", "SOC 2", "CAC", "LTV", "SD-JWT", "IDScan", "AgeKey", "Carnegie"]
pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
lines = [("promo", t) for _, _, t in promo_audio.lines()] + [("podcast", t) for _, turns in ep.SEGMENTS for _, t, _ in turns]
for term in TERMS:
    hits = [(src, t) for src, t in lines if term in t]
    print(f"\n== {term}: {len(hits)} line(s)")
    for src, t in hits[:3]:
        for r in pipe(ak.say_name(t), voice="af_heart"):
            if any(w in r.graphemes for w in term.split()):
                print(f"  [{src}] {r.graphemes[:70]}\n      -> {r.phonemes[:160]}")
                break
