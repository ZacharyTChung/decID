"""Gantt chart for the playbook's milestones section: docs/final/charts/gantt.png.

Dates for the next 24 months follow the P&L (month 1 = Jan 2027): hires, audits, pilots and
partnerships start in the months the workbook assumes. Run: python3 docs/final/model/gantt.py
"""
from datetime import date
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
from matplotlib import font_manager

OUT = Path(__file__).resolve().parents[1] / "charts" / "gantt.png"
have = {f.name for f in font_manager.fontManager.ttflist}
plt.rcParams["font.family"] = next((f for f in ["Helvetica Neue", "Helvetica", "Arial"] if f in have), "DejaVu Sans")
plt.rcParams["text.parse_math"] = False
INK12, INK10, INK3, DONE, NEXT, SURF = "#1d1d1f", "#636366", "#eeeef2", "#1e7a3c", "#0066cc", "#fbfbfd"

# (group, label, start, end, done)
ROWS = [
    ("Class", "Midterm: protocol, product, hosted prototype", date(2026, 10, 1), date(2026, 10, 28), True),
    ("Class", "Final: P&L, onboarding, KPIs, growth loop, media", date(2026, 11, 1), date(2026, 12, 15), True),
    ("Funding", "Seed round ($4.25M)", date(2026, 12, 15), date(2027, 2, 1), False),
    ("Security", "Security audit: contracts and app (month 3)", date(2027, 3, 1), date(2027, 4, 1), False),
    ("Security", "SOC 2: platform (m6), Type I (m9), Type II (m21)", date(2027, 6, 1), date(2028, 10, 1), False),
    ("Product", "Online retailer pilot (month 4)", date(2027, 4, 1), date(2027, 7, 1), False),
    ("Product", "LA venue pilot, door kit (month 6)", date(2027, 6, 1), date(2027, 9, 1), False),
    ("Product", "Native Pass app with Secure Enclave keys", date(2027, 7, 1), date(2027, 12, 31), False),
    ("Product", "Live with real mobile IDs (Apple and Google verifier)", date(2027, 9, 1), date(2028, 1, 31), False),
    ("Growth", "POS and delivery partnership (month 13)", date(2028, 1, 1), date(2028, 12, 31), False),
    ("Growth", "Later verticals: cannabis, vape, ticketing (month 19)", date(2028, 7, 1), date(2028, 12, 31), False),
    ("Funding", "Series A preparation", date(2028, 9, 1), date(2028, 12, 31), False),
]
fig, ax = plt.subplots(figsize=(11, 5.6), facecolor=SURF)
ax.set_facecolor(SURF)
for i, (g, label, s, e, done) in enumerate(ROWS):
    y = len(ROWS) - 1 - i
    ax.barh(y, mdates.date2num(e) - mdates.date2num(s), left=mdates.date2num(s), height=0.56, color=DONE if done else NEXT, edgecolor=SURF, linewidth=2)
ax.set_yticks(range(len(ROWS)))
ax.set_yticklabels([r[1] for r in ROWS][::-1], fontsize=9.5, color=INK12)
ax.tick_params(axis="y", length=0)
ax.xaxis_date()
ax.xaxis.set_major_locator(mdates.MonthLocator(bymonth=[1, 4, 7, 10]))
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %Y"))
ax.set_xlim(mdates.date2num(date(2026, 9, 1)), mdates.date2num(date(2029, 1, 15)))
ax.axvline(mdates.date2num(date(2026, 12, 8)), color=INK10, linewidth=1, linestyle=(0, (3, 3)))
ax.text(mdates.date2num(date(2026, 12, 12)), len(ROWS) - 0.4, "Today", fontsize=9, color=INK10)
for sp in ["top", "right", "left"]:
    ax.spines[sp].set_visible(False)
ax.spines["bottom"].set_color("#c7c7cc")
ax.tick_params(axis="x", colors=INK10, labelsize=9)
ax.grid(axis="x", color=INK3)
ax.set_axisbelow(True)
fig.text(0.02, 0.95, "decID: done and next 24 months", fontsize=15, fontweight="bold", color=INK12)
fig.text(0.02, 0.905, "Green: done. Blue: planned, timed to the P&L (month 1 = Jan 2027).", fontsize=10, color=INK10)
fig.subplots_adjust(left=0.36, right=0.98, top=0.86, bottom=0.08)
OUT.parent.mkdir(parents=True, exist_ok=True)
fig.savefig(OUT, dpi=200, facecolor=SURF)
print(f"wrote {OUT}")
