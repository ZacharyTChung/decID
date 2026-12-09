"""
Recalculates docs/final/decID-PnL.xlsx with LibreOffice and writes, from the computed values:

    docs/final/model/pnl-summary.json   key numbers (read by the prototype test and the docs)
    docs/final/PNL-SUMMARY.md           the one table every other document reuses
    docs/final/charts/*.png             revenue vs costs with break-even, cumulative cash, revenue mix

Run after build_pnl.py:  python3 docs/final/model/summarize_pnl.py
"""
import json
import subprocess
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
XLSX = ROOT / "docs" / "final" / "decID-PnL.xlsx"
CHARTS = ROOT / "docs" / "final" / "charts"
RECALC = Path.home() / ".claude/skills/synced/81ce21d6-e1c8-4854-8e54-af766220df10_b32d8d69-2dc6-42cf-950f-c12f472786c7/xlsx/scripts/recalc.py"

if "--no-recalc" not in sys.argv:
    out = subprocess.run([sys.executable, str(RECALC), str(XLSX), "180"], capture_output=True, text=True)
    res = json.loads(out.stdout)
    if res.get("status") != "success" or res.get("total_errors"):
        sys.exit(f"recalc failed: {out.stdout}")
    print(f"recalc: {res['total_formulas']} formulas, {res['total_errors']} errors")

rm = json.loads((HERE / "rowmap.json").read_text())
wb = load_workbook(XLSX, data_only=True)
P, UE, BF, UAS, RB = wb["P&L"], wb["Unit Economics"], wb["Break-even & Funding"], wb["User Acquisition"], wb["Revenue Build"]
PL, UER, BFR, UA, RV, ANN, FIRST, MONTHS = rm["PL"], rm["UER"], rm["BFR"], rm["UA"], rm["RV"], rm["ANN"], rm["FIRST"], rm["MONTHS"]
mcol = lambda m: get_column_letter(FIRST + m - 1)
annual = lambda key: [P[f"{c}{PL[key]}"].value or 0 for c in ANN]
monthly = lambda ws, r: [ws[f"{mcol(m)}{r}"].value or 0 for m in range(1, MONTHS + 1)]
ue = lambda key, col: UE[f"{col}{UER[key]}"].value or 0
bf = lambda key: BF[f"B{BFR[key]}"].value


def by_year(ws, r):
    vals = monthly(ws, r)
    return [sum(vals[12 * y:12 * (y + 1)]) for y in range(5)]


pricing = json.loads((ROOT / "src/lib/shared/pricing.json").read_text())
uof_first, uof_last, uof_total, uof_buffer = rm["UOF"]
use_of_funds = [{"category": BF[f"A{r}"].value, "amount": BF[f"B{r}"].value, "share": BF[f"C{r}"].value} for r in list(range(uof_first, uof_last + 1)) + [uof_buffer]]
use_of_funds[-1]["category"] = "Runway buffer (about 6 months of peak burn)"

channels = {
    "merchant": {k: by_year(UAS, UA[r]) for k, r in [("Direct sales (AE pay + travel)", "s_direct"), ("Delivery and POS partnerships", "s_partner"), ("LinkedIn ads", "s_linkedin"), ("Trade shows", "s_shows"), ("Venue QR kits", "s_qr")]},
    "consumer": {k: by_year(UAS, UA[r]) for k, r in [("Instagram and Facebook", "c_meta"), ("TikTok", "c_tt"), ("Reddit", "c_rd"), ("Google search", "c_gg"), ("Referral rewards", "c_ref")]},
}
new_merchants = {k: by_year(UAS, UA[r]) for k, r in [("Direct sales", "n_direct"), ("Partnerships", "n_partner"), ("LinkedIn", "n_linkedin"), ("Trade shows", "n_shows")]}
new_passes = {k: by_year(UAS, UA[r]) for k, r in [("Venue door QR", "p_qr"), ("Checkout", "p_checkout"), ("Instagram and Facebook", "p_meta"), ("TikTok", "p_tt"), ("Reddit", "p_rd"), ("Google search", "p_gg"), ("Referrals", "p_ref")]}

S = {
    "generatedFrom": "docs/final/decID-PnL.xlsx (recalculated)",
    "month1": "Jan 2027",
    "pricing": {"issuanceFee": pricing["issuanceFee"], "consumerPrice": pricing["consumerPrice"], "plans": [{"id": p["id"], "name": p["name"], "monthly": p["monthly"], "perCheck": p["perCheck"]} for p in pricing["plans"]]},
    "annual": {k: annual(v) for k, v in [("revenue", "rev"), ("perCheckFees", "fees"), ("subscriptions", "subs"), ("issuanceFees", "issue"), ("cogs", "cogs"), ("grossProfit", "gp"), ("grossMargin", "gm"), ("opex", "opex"), ("salesMarketing", "o_sm"), ("engineering", "o_eng"), ("ebitda", "ebitda"), ("netIncome", "ni"), ("cumulativeCash", "cum_cash"), ("checks", "k_chk"), ("activeMerchants", "k_merch"), ("activePasses", "k_pass"), ("runRateArr", "k_arr"), ("employees", "k_heads")]},
    "breakEvenMonth": bf("be"),
    "breakEvenLabel": bf("be_label"),
    "cashTrough": bf("trough"),
    "troughMonth": bf("trough_m"),
    "peakMonthlyBurn": bf("peak_burn"),
    "fundingAsk": bf("ask"),
    "arrMonth36": bf("y3_arr"),
    "useOfFunds": use_of_funds,
    "unitEconomics": {col_name: {k: ue(k, col) for k in UER} for col_name, col in [("y1", "B"), ("y2", "C"), ("y3", "D"), ("y1to3", "E"), ("y5", "F")]},
    "channelSpendByYear": channels,
    "newMerchantsByYear": new_merchants,
    "newPassesByYear": new_passes,
    "monthly": {"revenue": monthly(P, PL["rev"]), "totalCosts": monthly(P, PL["total_costs"]), "netIncome": monthly(P, PL["ni"]), "cumulativeCash": monthly(P, PL["cum_cash"])},
}
(HERE / "pnl-summary.json").write_text(json.dumps(S, indent=1))

# ------------------------------------------------------------------ charts
CHARTS.mkdir(parents=True, exist_ok=True)
_have = {x.name for x in font_manager.fontManager.ttflist}
plt.rcParams["font.family"] = next((f for f in ["Helvetica Neue", "Helvetica", "Arial"] if f in _have), "DejaVu Sans")
INK12, INK10, INK6, INK3, ACCENT, WARM, SURFACE = "#171B20", "#5E6673", "#C9CED6", "#EEF1F5", "#3552BC", "#C2661A", "#FCFDFF"
plt.rcParams["text.parse_math"] = False
plt.rcParams.update({"axes.edgecolor": INK6, "axes.labelcolor": INK10, "xtick.color": INK10, "ytick.color": INK10, "axes.spines.top": False, "axes.spines.right": False, "font.size": 11})
months = list(range(1, MONTHS + 1))
be, trough_m, ask = S["breakEvenMonth"], S["troughMonth"], S["fundingAsk"]


def money(x, _=None):
    a = abs(x)
    s = (f"${a/1e6:.2f}".rstrip("0").rstrip(".") + "M") if a >= 1e6 else f"${a/1e3:.0f}K" if a >= 1e3 else f"${a:.0f}"
    return f"-{s}" if x < 0 else s


def finish(fig, ax, name, title, subtitle):
    ax.yaxis.set_major_formatter(money)
    ax.grid(axis="y", color=INK3, linewidth=1)
    ax.set_axisbelow(True)
    ax.set_xlabel("Month (month 1 = Jan 2027)")
    fig.text(0.06, 0.95, title, fontsize=15, fontweight="bold", color=INK12)
    fig.text(0.06, 0.905, subtitle, fontsize=10.5, color=INK10)
    fig.text(0.06, 0.02, "Source: decID-PnL.xlsx, base scenario. Projections, not results.", fontsize=8.5, color=INK10)
    fig.subplots_adjust(top=0.84, bottom=0.16, left=0.1, right=0.97)
    fig.savefig(CHARTS / name, dpi=200, facecolor=SURFACE)
    plt.close(fig)


fig, ax = plt.subplots(figsize=(10, 5.4), facecolor=SURFACE)
ax.set_facecolor(SURFACE)
ax.plot(months, S["monthly"]["revenue"], color=ACCENT, linewidth=2.2, label="Revenue")
ax.plot(months, S["monthly"]["totalCosts"], color=WARM, linewidth=2.2, label="Total costs")
if isinstance(be, (int, float)):
    ax.axvline(be, color=INK10, linewidth=1, linestyle=(0, (3, 3)))
    ax.annotate(f"Break-even: month {be} ({S['breakEvenLabel']})", xy=(be, S["monthly"]["revenue"][be - 1]), xytext=(be - 25, max(S["monthly"]["revenue"]) * 0.92), color=INK12, fontsize=10, arrowprops=dict(arrowstyle="-", color=INK10, lw=1))
ax.text(months[-1] + 0.6, S["monthly"]["revenue"][-1], "Revenue", color=INK12, va="center", fontsize=10)
ax.text(months[-1] + 0.6, S["monthly"]["totalCosts"][-1], "Total costs", color=INK12, va="center", fontsize=10)
ax.legend(frameon=False, loc="upper left", bbox_to_anchor=(0, 1.02), ncol=2)
ax.set_xlim(1, MONTHS + 9)
finish(fig, ax, "revenue-vs-costs.png", "Revenue vs total costs", f"Monthly, 60 months. First month of positive net income: month {be}.")

fig, ax = plt.subplots(figsize=(10, 5.4), facecolor=SURFACE)
ax.set_facecolor(SURFACE)
cc = S["monthly"]["cumulativeCash"]
ax.fill_between(months, cc, 0, where=[c < 0 for c in cc], color=ACCENT, alpha=0.12, linewidth=0)
ax.plot(months, cc, color=ACCENT, linewidth=2.2, label="Cumulative cash from operations")
ax.axhline(0, color=INK10, linewidth=1)
ax.axhline(-ask, color=WARM, linewidth=1.6, linestyle=(0, (5, 3)), label=f"Seed round: {money(ask)}")
ax.scatter([trough_m], [S["cashTrough"]], s=64, color=ACCENT, edgecolor=SURFACE, linewidth=2, zorder=5)
ax.annotate(f"Trough {money(S['cashTrough'])} in month {trough_m}", xy=(trough_m, S["cashTrough"]), xytext=(trough_m - 32, S["cashTrough"] * 1.12), color=INK12, fontsize=10, arrowprops=dict(arrowstyle="-", color=INK10, lw=1))
ax.legend(frameon=False, loc="lower left", ncol=2)
ax.set_ylim(-ask * 1.18, ask * 0.08)
finish(fig, ax, "cumulative-cash.png", "Cumulative cash", f"The {money(ask)} ask covers the {money(S['cashTrough'])} trough plus about 6 months of peak burn.")

fig, ax = plt.subplots(figsize=(10, 5.4), facecolor=SURFACE)
ax.set_facecolor(SURFACE)
years = [f"Year {i}\n{2027+i-1}" for i in range(1, 6)]
streams = [("Per-check fees", S["annual"]["perCheckFees"], ACCENT), ("Subscriptions", S["annual"]["subscriptions"], "#7B8FD6"), ("Issuance fees", S["annual"]["issuanceFees"], WARM)]
bottom = [0] * 5
for label, vals, color in streams:
    ax.bar(years, vals, bottom=bottom, color=color, width=0.55, label=label, edgecolor=SURFACE, linewidth=2)
    bottom = [b + v for b, v in zip(bottom, vals)]
for i, t in enumerate(bottom):
    ax.text(i, t * 1.02, money(t), ha="center", va="bottom", color=INK12, fontsize=10)
ax.legend(frameon=False, loc="upper left", bbox_to_anchor=(0, 1.02), ncol=3)
ax.set_xlabel("")
ax.yaxis.set_major_formatter(money)
ax.grid(axis="y", color=INK3, linewidth=1)
ax.set_axisbelow(True)
fig.text(0.06, 0.95, "Revenue by stream", fontsize=15, fontweight="bold", color=INK12)
fig.text(0.06, 0.905, "Businesses pay; consumers never do. No advertising revenue.", fontsize=10.5, color=INK10)
fig.text(0.06, 0.02, "Source: decID-PnL.xlsx, base scenario. Projections, not results.", fontsize=8.5, color=INK10)
fig.subplots_adjust(top=0.84, bottom=0.14, left=0.1, right=0.97)
fig.savefig(CHARTS / "revenue-mix.png", dpi=200, facecolor=SURFACE)
plt.close(fig)

# ------------------------------------------------------------------ conservative scenario (a recalculated copy)
import shutil, tempfile
_tmp = Path(tempfile.mkdtemp()) / "cons.xlsx"
_wbf = load_workbook(XLSX)
_wbf["Assumptions"]["B6"] = "Conservative"
_wbf.save(_tmp)
_o = subprocess.run([sys.executable, str(RECALC), str(_tmp), "180"], capture_output=True, text=True)
assert json.loads(_o.stdout).get("status") == "success", _o.stdout
_c = load_workbook(_tmp, data_only=True)
_cb = _c["Break-even & Funding"]
CONS = {"y3rev": _c["P&L"][f"{ANN[2]}{PL['rev']}"].value, "arr36": _cb[f"B{BFR['y3_arr']}"].value, "be": _cb[f"B{BFR['be']}"].value, "be_label": _cb[f"B{BFR['be_label']}"].value, "trough": _cb[f"B{BFR['trough']}"].value, "ask": _cb[f"B{BFR['ask']}"].value}
S["conservative"] = CONS
(HERE / "pnl-summary.json").write_text(json.dumps(S, indent=1))
print("conservative:", CONS)

# ------------------------------------------------------------------ PNL-SUMMARY.md
def M(x):
    """Exact for documents: $1,234 under a million, $4.25M above."""
    a = abs(x)
    s = f"${a/1e6:,.2f}M" if a >= 1e6 else f"${a:,.0f}"
    return f"-{s}" if x < 0 else s

A = S["annual"]
u3, u13 = S["unitEconomics"]["y3"], S["unitEconomics"]["y1to3"]
pct = lambda x: f"{x*100:.0f}%"
num = lambda x: f"{x:,.0f}"
plans = " · ".join(f"{p['name']}: ${p['monthly']}/mo + ${p['perCheck']:.2f}/check" for p in S["pricing"]["plans"])
row = lambda label, vals, f=M: f"| {label} | " + " | ".join(f(v) for v in vals) + " |"
md = f"""# P&L summary: the one set of numbers

Generated by `docs/final/model/summarize_pnl.py` from the recalculated `docs/final/decID-PnL.xlsx` (base scenario). Every other deliverable (playbook, deck prompt, pitch guide, A/B test plan, prototype pricing page) uses these numbers. To change them, edit the blue inputs (or `src/lib/shared/pricing.json` for prices), then run `python3 docs/final/model/build_pnl.py && python3 docs/final/model/summarize_pnl.py`.

## Headline

| Metric | Value |
| --- | --- |
| Pricing | Consumers free. {plans}. Issuance fee ${S['pricing']['issuanceFee']:.2f} per new Pass. No advertising revenue. |
| Break-even (first month of positive net income) | **Month {be} ({S['breakEvenLabel']})** |
| Cumulative cash trough | **{M(S['cashTrough'])}** in month {trough_m} |
| Peak monthly net burn | {M(S['peakMonthlyBurn'])} |
| Funding ask (trough + about 6 months of peak burn, rounded up) | **{M(ask)} seed**, closing in month 1 (Jan 2027) |
| Run-rate ARR at month 36 | {M(S['arrMonth36'])} |
| Year 3 revenue | {M(A['revenue'][2])} (midterm SOM: about $2.4M ARR by year 3) |
| Merchant CAC (years 1 to 3) | {M(u13['cac_m'])} |
| Consumer CAC, blended (years 1 to 3) | ${u13['cac_c']:.2f} per activated Pass (paid channels only: ${u13['cac_paid']:.2f}) |
| Blended CAC per paying customer (both sides, years 1 to 3) | {M(u13['cac_b'])} |
| Merchant LTV (gross profit, year 3) | {M(u3['ltv'])} |
| LTV : merchant CAC (year 3) | {u3['ltv_cac']:.1f}x (blended, both sides: {u3['ltv_cac_b']:.1f}x) |
| CAC payback (year 3) | {u3['payback']:.1f} months (blended: {u3['payback_b']:.1f} months) |
| Average fee per check (year 3) | ${u3['price_chk']:.3f}; gross margin per check {pct(u3['gm_chk'])} |
| Gross margin (year 3 / year 5) | {pct(A['grossMargin'][2])} / {pct(A['grossMargin'][4])} |

## Annual P&L (USD)

| | Year 1 (2027) | Year 2 (2028) | Year 3 (2029) | Year 4 (2030) | Year 5 (2031) |
| --- | --- | --- | --- | --- | --- |
{row("Per-check fees", A['perCheckFees'])}
{row("Compliance subscriptions", A['subscriptions'])}
{row("Issuance fees", A['issuanceFees'])}
{row("**Total revenue**", A['revenue'])}
{row("COGS", A['cogs'])}
{row("Gross profit", A['grossProfit'])}
{row("Gross margin", A['grossMargin'], pct)}
{row("Operating expenses", A['opex'])}
{row("  of which sales and marketing", A['salesMarketing'])}
{row("  of which engineering and product", A['engineering'])}
{row("**EBITDA**", A['ebitda'])}
{row("**Net income**", A['netIncome'])}
{row("Cumulative cash from operations (year end)", A['cumulativeCash'])}
{row("Completed checks", A['checks'], num)}
{row("Active merchants (year end)", A['activeMerchants'], num)}
{row("Active Passes (year end)", A['activePasses'], num)}
{row("Run-rate ARR (year end)", A['runRateArr'])}
{row("Employees (year end)", A['employees'], num)}

## Acquisition budget by channel (USD per year, from the User Acquisition sheet)

| Channel | Year 1 | Year 2 | Year 3 |
| --- | --- | --- | --- |
""" + "\n".join(f"| Merchants: {k} | " + " | ".join(M(v) for v in vals[:3]) + " |" for k, vals in channels["merchant"].items()) + "\n" + "\n".join(f"| Consumers: {k} | " + " | ".join(M(v) for v in vals[:3]) + " |" for k, vals in channels["consumer"].items()) + f"""

| New merchants by channel | Year 1 | Year 2 | Year 3 |
| --- | --- | --- | --- |
""" + "\n".join(f"| {k} | " + " | ".join(num(v) for v in vals[:3]) + " |" for k, vals in new_merchants.items()) + f"""

| New activated Passes by channel | Year 1 | Year 2 | Year 3 |
| --- | --- | --- | --- |
""" + "\n".join(f"| {k} | " + " | ".join(num(v) for v in vals[:3]) + " |" for k, vals in new_passes.items()) + f"""

## Unit economics

| | Year 1 | Year 2 | Year 3 | Years 1 to 3 | Year 5 |
| --- | --- | --- | --- | --- | --- |
""" + "\n".join(
    f"| {label} | " + " | ".join(f(S['unitEconomics'][p][k]) for p in ["y1", "y2", "y3", "y1to3", "y5"]) + " |"
    for label, k, f in [
        ("Merchant CAC", "cac_m", M), ("Consumer CAC, blended", "cac_c", lambda v: f"${v:.2f}"), ("Consumer CAC, paid only", "cac_paid", lambda v: f"${v:.2f}"), ("Blended CAC per paying customer", "cac_b", M),
        ("Revenue per merchant per month", "arpa", M), ("Monthly merchant churn", "churn", lambda v: f"{v*100:.1f}%"), ("Merchant LTV (gross profit)", "ltv", M), ("LTV : merchant CAC", "ltv_cac", lambda v: f"{v:.1f}x"),
        ("LTV : blended CAC", "ltv_cac_b", lambda v: f"{v:.1f}x"), ("Payback, merchant CAC (months)", "payback", lambda v: f"{v:.1f}"), ("Average fee per check", "price_chk", lambda v: f"${v:.3f}"), ("Gross margin per check", "gm_chk", pct),
    ]
) + f"""

## Use of funds ({M(ask)})

| Category | Amount | Share |
| --- | --- | --- |
""" + "\n".join(f"| {u['category']} | {M(u['amount'])} | {pct(u['share'])} |" for u in use_of_funds) + f"""

## Charts

- `charts/revenue-vs-costs.png`: monthly revenue vs total costs, with break-even marked.
- `charts/cumulative-cash.png`: cumulative cash from operations, the trough and the seed round.
- `charts/revenue-mix.png`: annual revenue by stream.

## How this compares with the midterm

The midterm SOM was a bottom-up **about $2.4M ARR by year 3** (40 online retailers, 600 venues, 300 compliance subscribers, 100,000 Passes). The model's year 3 revenue is {M(A['revenue'][2])}, close to that figure. Its month 36 run-rate is {M(S['arrMonth36'])}, higher than the SOM although the model ends year 3 with fewer merchants ({num(A['activeMerchants'][2])} active, against 640 in the SOM), because:

- 55% of merchants are on a paid plan by year 3, so subscriptions are a bigger stream than the midterm's 300 x $150 a month;
- issuance fees follow first-time Pass users rather than a flat 100,000 Passes, which adds about {M(A['issuanceFees'][2])} in year 3.

## Scenario

Switch `Assumptions!B6` to **Conservative**: 30% fewer merchant wins, 20% fewer checks per merchant, 1.5x churn and 30% costlier ads.

| | Base | Conservative |
| --- | --- | --- |
| Year 3 revenue | {M(A['revenue'][2])} | {M(CONS['y3rev'])} |
| Run-rate ARR at month 36 | {M(S['arrMonth36'])} | {M(CONS['arr36'])} |
| Break-even month | {be} ({S['breakEvenLabel']}) | {CONS['be']} |
| Cash trough (lowest point within 60 months) | {M(S['cashTrough'])} | {M(CONS['trough'])} |
| Funding needed (same rule) | {M(ask)} | {M(CONS['ask'])} |

If the conservative case happens, the plan is the same seed round with hiring held back: the second and third account executives and the partnerships lead move out by six months, and the bridge decision is made at month 18 against the KPI targets in the playbook.
"""
(ROOT / "docs" / "final" / "PNL-SUMMARY.md").write_text(md)
print("wrote pnl-summary.json, PNL-SUMMARY.md and charts")
