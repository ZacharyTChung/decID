"""Builds docs/final/decID-Deck.pptx from the slide screenshots that scripts/deck-export.ts takes.

    npm run deck:export        (runs this at the end; needs python-pptx: pip install python-pptx)

Each slide is one full-bleed 1920x1080 image on a 13.333 x 7.5 in (16:9) slide, and the speaker notes
(the script, the talking points and the numbers to say, from docs/final/PITCH-RECORDING-GUIDE.md)
go in the notes pane.
"""
import json
from pathlib import Path

from pptx import Presentation
from pptx.util import Emu, Inches

ROOT = Path(__file__).resolve().parents[3]
SHOTS = ROOT / ".promo-work" / "deck"
OUT = ROOT / "docs" / "final" / "decID-Deck.pptx"

notes = json.loads((SHOTS / "notes.json").read_text())
prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
blank = prs.slide_layouts[6]
for i, n in enumerate(notes, start=1):
    s = prs.slides.add_slide(blank)
    s.shapes.add_picture(str(SHOTS / f"slide-{i:02d}.png"), Emu(0), Emu(0), prs.slide_width, prs.slide_height)
    body = [f"{n['title']} ({n['time']})", "", n["script"], ""]
    body += [f"- {p}" for p in n["points"]]
    if n["nums"]:
        body += ["", f"Numbers: {n['nums']}"]
    s.notes_slide.notes_text_frame.text = "\n".join(body)
prs.core_properties.title = "decID pitch deck"
prs.core_properties.author = "Zachary Chung"
prs.save(OUT)
print(f"wrote {OUT.relative_to(ROOT)}: {len(notes)} slides with notes")
