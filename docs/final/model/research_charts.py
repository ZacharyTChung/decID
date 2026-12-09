"""Charts for PLAYBOOK §6: a synthesis of published research (not my own survey data).

    python3 docs/final/model/research_charts.py

Writes docs/final/charts/research-consumer-attitudes.png, research-completion.png and
research-business-risk.png, in the same style as the P&L charts. Every bar is a published figure;
the source is printed under each chart and listed in PLAYBOOK §19.
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib import font_manager  # noqa: E402

CHARTS = Path(__file__).resolve().parents[1] / "charts"
_have = {x.name for x in font_manager.fontManager.ttflist}
plt.rcParams["font.family"] = next((f for f in ["Helvetica Neue", "Helvetica", "Arial"] if f in _have), "DejaVu Sans")
INK12, INK10, INK6, INK3, ACCENT, WARM, SURFACE = "#171B20", "#5E6673", "#C9CED6", "#EEF1F5", "#3552BC", "#C2661A", "#FCFDFF"
plt.rcParams["text.parse_math"] = False
plt.rcParams.update({"axes.edgecolor": INK6, "axes.labelcolor": INK10, "xtick.color": INK10, "ytick.color": INK10, "axes.spines.top": False, "axes.spines.right": False, "font.size": 11})


def hbars(name, title, subtitle, rows, source, highlight=()):
    """rows: (label, value, display) with value in percent; one hue, the highlighted bars in the accent."""
    fig, ax = plt.subplots(figsize=(10, 1.4 + 0.72 * len(rows)), facecolor=SURFACE)
    ax.set_facecolor(SURFACE)
    labels = [r[0] for r in rows][::-1]
    vals = [r[1] for r in rows][::-1]
    shows = [r[2] for r in rows][::-1]
    colors = [ACCENT if (len(rows) - 1 - i) in highlight else "#8E9BC4" for i in range(len(rows))]
    bars = ax.barh(labels, vals, color=colors, height=0.56)
    for b, s in zip(bars, shows):
        ax.text(b.get_width() + 1.2, b.get_y() + b.get_height() / 2, s, va="center", fontsize=12, fontweight="bold", color=INK12)
    ax.set_xlim(0, 112)
    ax.xaxis.set_visible(False)
    ax.spines["bottom"].set_visible(False)
    ax.tick_params(axis="y", length=0, labelsize=11.5)
    fig.text(0.02, 0.965, title, fontsize=15, fontweight="bold", color=INK12, va="top")
    fig.text(0.02, 0.965 - 0.42 / fig.get_figheight(), subtitle, fontsize=10.5, color=INK10, va="top")
    fig.text(0.02, 0.02, source, fontsize=8.5, color=INK10)
    fig.tight_layout(rect=(0, 0.06, 1, 1 - 0.75 / fig.get_figheight()))
    fig.savefig(CHARTS / name, dpi=200, facecolor=SURFACE)
    plt.close(fig)
    print("wrote", (CHARTS / name).relative_to(CHARTS.parents[2]))


hbars("research-consumer-attitudes.png",
      "People accept age checks. They don't want to hand over the ID.",
      "Share of respondents, published surveys",
      [("Worry about privacy when verifying age (US, 2026)", 79, "79%"),
       ("More comfortable sharing only that they meet the age (2026)", 67, "67%"),
       ("Prefer to verify once and reuse it (2026)", 65, "65%"),
       ("Would abandon a purchase over a selfie or liveness check (UK, 2025)", 52, "52%")],
      "Sources: All About Cookies survey via Fortune (Mar 2026); Jumio Online Identity Study, 8,003 adults (2026); LexisNexis Risk Solutions (Jul 2025).",
      highlight=(1, 2))

hbars("research-completion.png",
      "Fewer than 3 in 10 finished an ID upload.",
      "Share of participants who completed each age check, field experiment with 1,635 people",
      [("Self-declare age with a checkbox", 99, "99%"),
       ("Upload a government ID (range across conditions)", 28, "22 to 28%")],
      "Source: Lin et al., Carnegie Mellon CyLab, USENIX Security 2026 (https://www.usenix.org/system/files/usenixsecurity26-lin-yanzi.pdf).",
      highlight=(1,))

hbars("research-business-risk.png",
      "Sellers still fail age checks, online and in person.",
      "Published compliance measurements (different studies and years; not directly comparable)",
      [("Online alcohol orders by minors that succeeded (US study, 2012)", 45, "45%"),
       ("California licensees that sold to an underage decoy, FY 2020-21", 23, "23%"),
       ("California licensees that sold to an underage decoy, FY 2022-23", 16, "16%")],
      "Sources: Williams and Ribisl, UNC Gillings School of Public Health (2012); California ABC, Minor Decoy Program (Apr 2024).",
      highlight=(0,))
