"""Charts the decID survey once real responses exist.

1. Export the Google Form responses as CSV (Responses tab -> Sheets icon -> File -> Download -> CSV).
2. Save it as docs/final/inputs/survey.csv (keep the question text as the column headers).
3. Run: python3 docs/final/model/survey_charts.py

It finds the six questions from PLAYBOOK.md section 6 by keywords in the headers, prints the
numbers the playbook asks for, and writes docs/final/charts/survey-*.png. With no CSV it does
nothing, because no results are invented.
"""
import csv
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSV = ROOT / "inputs" / "survey.csv"
if not CSV.exists():
    sys.exit(f"No survey data yet: add {CSV.relative_to(ROOT.parents[1])} (see the docstring).")

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

rows = list(csv.DictReader(CSV.open(encoding="utf-8-sig")))
headers = rows[0].keys() if rows else []
find = lambda *words: next((h for h in headers if all(w.lower() in h.lower() for w in words)), None)
Q = {
    "frequency": find("how often", "id"),
    "upload_comfort": find("comfortable", "upload"),
    "abandoned": find("abandoned"),
    "would_use": find("would you use"),
    "priority": find("matters most"),
    "record_comfort": find("record"),
}
n = len(rows)
print(f"n = {n}")
CHARTS = ROOT / "charts"
CHARTS.mkdir(exist_ok=True)
ACCENT, INK10 = "#0066cc", "#636366"


def bar(key: str, title: str, order=None):
    h = Q[key]
    if not h:
        print(f"  (no column found for {key})")
        return
    c = Counter(r[h].strip() for r in rows if r[h].strip())
    labels = order or sorted(c)
    vals = [c.get(l, 0) for l in labels]
    fig, ax = plt.subplots(figsize=(8, 4))
    ax.barh(labels[::-1], vals[::-1], color=ACCENT)
    for i, v in enumerate(vals[::-1]):
        ax.text(v + 0.2, i, f"{v} ({v / n:.0%})", va="center", fontsize=10)
    ax.set_title(f"{title} (n = {n})", loc="left", fontsize=13, fontweight="bold")
    for s in ["top", "right"]:
        ax.spines[s].set_visible(False)
    fig.tight_layout()
    fig.savefig(CHARTS / f"survey-{key}.png", dpi=200)
    plt.close(fig)


def top2(key: str) -> str:
    h = Q[key]
    if not h:
        return "n/a"
    vals = [r[h].strip() for r in rows if r[h].strip()]
    return f"{sum(v in ('4', '5') for v in vals) / max(1, len(vals)):.0%}"


scale = ["1", "2", "3", "4", "5"]
bar("frequency", "Asked for ID in the last 12 months", ["Never", "1-5", "6-20", "20+"])
bar("upload_comfort", "Comfortable uploading a licence photo (1-5)", scale)
bar("abandoned", "Abandoned a purchase over an ID or selfie check", ["Yes", "No"])
bar("would_use", "Would use an app that proves 21+ without sharing details (1-5)", scale)
bar("priority", "What matters most")
bar("record_comfort", "More comfortable if every check left a record on your phone (1-5)", scale)
print(f"% comfortable uploading ID (4-5): {top2('upload_comfort')}")
print(f"% likely to use decID (4-5): {top2('would_use')}")
if Q["abandoned"]:
    yes = sum(r[Q['abandoned']].strip().lower() == "yes" for r in rows)
    print(f"% abandoned a purchase: {yes / n:.0%}")
print("charts written to docs/final/charts/survey-*.png")
