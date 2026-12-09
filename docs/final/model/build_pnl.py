"""
Builds docs/final/decID-PnL.xlsx: the decID financial model with live Excel formulas.

    python3 docs/final/model/build_pnl.py          # write the workbook (formulas only)
    python3 docs/final/model/summarize_pnl.py      # recalc with LibreOffice, then write the summary, JSON and charts

Every input is a blue cell on the Assumptions sheet with a source or rationale beside it. Pricing
comes from src/lib/shared/pricing.json, the same file the prototype's pricing page reads.
Month 1 = January 2027 (the seed round closes and the pilot starts).
"""
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.chart import LineChart, Reference
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "docs" / "final" / "decID-PnL.xlsx"
PRICING = json.loads((ROOT / "src" / "lib" / "shared" / "pricing.json").read_text())
PLAN = {p["id"]: p for p in PRICING["plans"]}

MONTHS = 60
FONT = "Arial"
BLUE = Font(name=FONT, color="0000FF")
BLACK = Font(name=FONT, color="000000")
GREEN = Font(name=FONT, color="008000")
BOLD = Font(name=FONT, bold=True)
TITLE = Font(name=FONT, bold=True, size=14)
HEAD = Font(name=FONT, bold=True, color="FFFFFF")
HEAD_FILL = PatternFill("solid", fgColor="1F2A44")
SECTION_FILL = PatternFill("solid", fgColor="E8ECF4")
KEY_FILL = PatternFill("solid", fgColor="FFFF00")
THIN = Side(style="thin", color="B7BDC8")
USD = '$#,##0;($#,##0);"-"'
USD2 = '$#,##0.00;($#,##0.00);"-"'
USD4 = '$#,##0.0000;($#,##0.0000);"-"'
NUM = '#,##0;(#,##0);"-"'
NUM1 = '#,##0.0;(#,##0.0);"-"'
PCT = '0.0%;(0.0%);"-"'
MULT = '0.0"x";(0.0"x");"-"'

wb = Workbook()
A = wb.active
A.title = "Assumptions"

# ------------------------------------------------------------------ Assumptions
# Columns: A label | B Y1 | C Y2 | D Y3 | E Y4 | F Y5 | G unit | H source / rationale
CELL = {}  # key -> absolute reference on Assumptions (scalar: $B$r; yearly: row range $B$r:$F$r)
YEARLY = {}
r = 1


def put(ws, ref, value, font=BLACK, fmt=None, fill=None, bold=False):
    c = ws[ref]
    c.value = value
    c.font = Font(name=FONT, color=font.color, bold=bold or font.bold)
    if fmt:
        c.number_format = fmt
    if fill:
        c.fill = fill
    return c


def section(title):
    global r
    r += 1
    for col in "ABCDEFGH":
        A[f"{col}{r}"].fill = SECTION_FILL
    put(A, f"A{r}", title, bold=True)
    r += 1


def scalar(key, label, value, unit, source, fmt=NUM, key_assumption=False):
    global r
    put(A, f"A{r}", label)
    put(A, f"B{r}", value, BLUE, fmt, KEY_FILL if key_assumption else None)
    put(A, f"G{r}", unit)
    put(A, f"H{r}", source)
    CELL[key] = f"Assumptions!$B${r}"
    r += 1


def yearly(key, label, values, unit, source, fmt=NUM, key_assumption=False):
    global r
    put(A, f"A{r}", label)
    for i, v in enumerate(values):
        put(A, f"{'BCDEF'[i]}{r}", v, BLUE, fmt, KEY_FILL if key_assumption else None)
    put(A, f"G{r}", unit)
    put(A, f"H{r}", source)
    YEARLY[key] = f"Assumptions!$B${r}:$F${r}"
    r += 1


put(A, "A1", "decID financial model: assumptions", TITLE)
put(A, "A2", "Blue = input (edit these). Black = formula. Green = link from another sheet. Yellow fill = key assumption. Month 1 = Jan 2027. All figures USD. Pricing mirrors src/lib/shared/pricing.json.")
r = 3
for i, h in enumerate(["Input", "Year 1 / value", "Year 2", "Year 3", "Year 4", "Year 5", "Unit", "Source or rationale"]):
    c = A[f"{'ABCDEFGH'[i]}{r}"]
    c.value = h
    c.font = HEAD
    c.fill = HEAD_FILL
r += 1

section("Scenario")
put(A, f"A{r}", "Active scenario (choose Base or Conservative)")
put(A, f"B{r}", "Base", BLUE, fill=KEY_FILL)
put(A, f"H{r}", "Conservative applies the multipliers below to acquisition, volume, churn and ad costs.")
SCEN = f"Assumptions!$B${r}"
dv = DataValidation(type="list", formula1='"Base,Conservative"', allow_blank=False)
A.add_data_validation(dv)
dv.add(f"B{r}")
r += 1
put(A, f"A{r}", "Multiplier", bold=True)
put(A, f"B{r}", "Base", bold=True)
put(A, f"C{r}", "Conservative", bold=True)
put(A, f"D{r}", "Active", bold=True)
r += 1


def mult(key, label, base, cons, source):
    global r
    put(A, f"A{r}", label)
    put(A, f"B{r}", base, BLUE, MULT)
    put(A, f"C{r}", cons, BLUE, MULT)
    put(A, f"D{r}", f'=IF({SCEN}="Base",B{r},C{r})', BLACK, MULT)
    put(A, f"H{r}", source)
    CELL[key] = f"Assumptions!$D${r}"
    r += 1


mult("m_acq", "New merchants from every channel", 1.0, 0.7, "Assumption: 30% fewer wins if pilots convert slower.")
mult("m_vol", "Checks per merchant", 1.0, 0.8, "Assumption: 20% lower volume per merchant.")
mult("m_churn", "Merchant and Pass churn", 1.0, 1.5, "Assumption: churn half again as high.")
mult("m_ads", "Paid ad costs (CPI, CPC, CPL)", 1.0, 1.3, "Assumption: 30% costlier ads (alcohol-adjacent targeting is restricted to 21+).")

section("Pricing (from src/lib/shared/pricing.json; consumers pay nothing; no advertising revenue)")
scalar("p_payg_m", "Pay as you go: monthly fee", PLAN["payg"]["monthly"], "$/merchant/month", "decID pricing. Free to start so a single bar can try it.", USD)
scalar("p_payg_c", "Pay as you go: per completed check", PLAN["payg"]["perCheck"], "$/check", "Midterm range $0.05 to $0.15. ID-upload vendors charge $0.80 to $1.89 (Veriff 2026 pricing page, https://www.veriff.com/pricing); AgeChecker.net $0.50 (https://agechecker.net/pricing).", USD2, True)
scalar("p_comp_m", "Compliance: monthly fee", PLAN["compliance"]["monthly"], "$/merchant/month", "Midterm compliance subscription of about $150 a month: receipts export, fraud signals, assistant.", USD, True)
scalar("p_comp_c", "Compliance: per completed check", PLAN["compliance"]["perCheck"], "$/check", "decID pricing (volume discount for subscribers).", USD2)
scalar("p_scale_m", "Scale: monthly fee", PLAN["scale"]["monthly"], "$/merchant/month", "decID pricing: multi-location, POS integrations, SLA.", USD)
scalar("p_scale_c", "Scale: per completed check", PLAN["scale"]["perCheck"], "$/check", "Bottom of the midterm range.", USD2)
scalar("p_issue", "Issuance fee per new Pass (billed to the business whose check activates it)", PRICING["issuanceFee"], "$/new Pass", "Midterm issuer fee of about $1 per Pass. Covers the one-time ID check (COGS below).", USD2, True)
scalar("issue_billable", "Share of new Passes whose first check is at a paying business", 0.85, "%", "Assumption: some Passes are created from invites before any business check.", PCT)
yearly("mix_payg", "Merchant plan mix: Pay as you go", [0.60, 0.50, 0.45, 0.40, 0.40], "% of active merchants", "Assumption: most venues start free; plan mix shifts as compliance features prove value.", PCT)
yearly("mix_comp", "Merchant plan mix: Compliance", [0.35, 0.40, 0.42, 0.45, 0.45], "% of active merchants", "Assumption.", PCT)
yearly("mix_scale", "Merchant plan mix: Scale", [0.05, 0.10, 0.13, 0.15, 0.15], "% of active merchants", "Assumption. Mix rows must sum to 100% (checked on Revenue Build).", PCT)
yearly("chk_payg", "Share of checks on Pay as you go", [0.45, 0.35, 0.28, 0.25, 0.22], "% of checks", "Assumption: larger merchants sit on paid plans, so they carry more checks.", PCT)
yearly("chk_comp", "Share of checks on Compliance", [0.40, 0.42, 0.42, 0.42, 0.42], "% of checks", "Assumption.", PCT)
yearly("chk_scale", "Share of checks on Scale", [0.15, 0.23, 0.30, 0.33, 0.36], "% of checks", "Assumption.", PCT)

section("Merchants by segment")
scalar("start_online", "Online alcohol retailers and delivery: first month", 4, "month #", "Pilot with one online retailer after the security audit (roadmap).")
scalar("start_venue", "Bars, clubs and venues: first month", 6, "month #", "Door kit follows the online pilot.")
scalar("start_vert", "Later verticals (cannabis, vape, ticketing): first month", 19, "month #", "Year 2 expansion once two segments work.")
scalar("chk_online", "Checks per online merchant per month", 6000, "checks", "Midterm SOM: 150,000 checks a year per retailer (12,500/month) for large retailers; halved for a mix with smaller shops. US online beer, wine and liquor sales $4.4B (IBISWorld 2026, https://www.ibisworld.com/united-states/industry/online-beer-wine-liquor-sales/5087/).", NUM, True)
scalar("chk_venue", "Checks (entries) per venue per month", 2000, "checks", "Midterm SOM: 25,000 entries a year per venue (about 2,083/month). 40,835 US drinking places (Census 2023, NAICS 722410).", NUM, True)
scalar("chk_vert", "Checks per later-vertical merchant per month", 3000, "checks", "Assumption: dispensaries and vape shops check every sale.")
scalar("churn_online", "Monthly churn: online merchants", 0.02, "%/month", "SMB SaaS monthly churn 3 to 7% (B2B SaaS benchmarks, research file); compliance tools are sticky, so 2%.", PCT)
scalar("churn_venue", "Monthly churn: venues", 0.03, "%/month", "Bars open and close often; low end of the 3 to 7% SMB range.", PCT, True)
scalar("churn_vert", "Monthly churn: later verticals", 0.025, "%/month", "Assumption between the two.", PCT)
yearly("seg_online", "New-merchant mix: online", [0.50, 0.30, 0.20, 0.18, 0.15], "% of new merchants", "Assumption: online first, then venues dominate by count.", PCT)
yearly("seg_venue", "New-merchant mix: venues", [0.50, 0.60, 0.60, 0.57, 0.55], "% of new merchants", "Assumption.", PCT)
yearly("seg_vert", "New-merchant mix: later verticals", [0.00, 0.10, 0.20, 0.25, 0.30], "% of new merchants", "Assumption. Rows must sum to 100%.", PCT)

section("Merchant acquisition channels")
yearly("aes", "Account executives (average headcount)", [1, 2, 3, 4, 5], "people", "Matches the headcount plan below.")
scalar("ae_close", "New merchants closed per AE per month (fully ramped)", 3, "merchants", "Assumption: SMB venue and shop deals close in weeks; 3 a month per rep.")
scalar("ae_travel", "Sales travel and demos per AE per month", 1500, "$/AE/month", "Assumption.", USD)
scalar("partner_start", "Delivery platform and POS partnerships: first month", 13, "month #", "Assumption: one partnership signed in year 2.")
yearly("partner_new", "Partner-sourced new merchants per month", [0, 8, 16, 25, 30], "merchants", "Assumption: a POS or delivery partner lists decID to its merchants.")
scalar("partner_fee", "Partner referral fee per merchant", 250, "$/merchant", "Assumption: one-time bounty to the partner.", USD)
yearly("li_spend", "LinkedIn ads spend per month", [1000, 3000, 5000, 6000, 7000], "$/month", "Plan.", USD)
scalar("li_cpl", "LinkedIn cost per lead (B2B, spend-weighted)", 202, "$/lead", "Metadata.io 2025 LinkedIn ad benchmarks, https://metadata.io/resources/blog/linkedin-ad-benchmarks/", USD)
scalar("li_close", "LinkedIn lead to customer rate", 0.10, "%", "Assumption: 1 in 10 compliance leads signs up (self-serve sandbox helps).", PCT)
yearly("shows", "Trade shows per year", [1, 3, 4, 4, 4], "shows", "Nightclub & Bar Show, Bar Convent Brooklyn, NACS, WSWA Access.")
scalar("show_cost", "All-in cost per trade show", 15000, "$/show", "WSWA Access LIVE 10x10 booth $4,900 (https://accesslive.wswa.org/exhibit); NACS $39/sq ft (2026); plus travel and materials. Assumption $15K all-in.", USD)
scalar("show_leads", "Qualified leads per show", 60, "leads", "Assumption; trade show cost per lead is about $112 to $231 (Cvent, https://cvent.com/en/blog/events/trade-show-statistics).")
scalar("show_close", "Trade show lead to customer rate", 0.10, "%", "Assumption.", PCT)
scalar("qr_kit", "Venue QR kit (table tents, door sticker) per new venue", 25, "$/venue", "Assumption: printed materials.", USD)

section("Consumer (decID Pass) acquisition")
yearly("first_share", "Share of checks made by a first-time Pass user (Pass created at the door QR or checkout)", [0.12, 0.05, 0.025, 0.02, 0.018], "% of checks", "Assumption: early on most customers are new to decID; the share falls as more people already hold a Pass (network effect).", PCT, True)
scalar("ref_rate", "New Passes from referrals per active Pass per month", 0.02, "Passes", "k-factor 0.15 to 0.25 is 'good' (Saxifrage, https://www.saxifrage.xyz/post/k-factor-benchmarks); 19.2% of referral participants refer successfully (GrowSurf, https://growsurf.com/statistics/referral-program-benchmarks/). 2% a month is about 0.2 over a 10-month life.", PCT)
scalar("ref_reward", "Referral reward cost per successful referral", 1.0, "$/referral", "Assumption: a venue perk, not cash (privacy product: no data or cash bounties).", USD2)
yearly("meta_spend", "Instagram and Facebook spend per month", [1500, 4000, 6000, 8000, 8000], "$/month", "Plan. Meta requires alcohol-related US ads to target 21+ (https://transparency.meta.com/policies/ad-standards/restricted-goods-services/alcohol/).", USD)
scalar("meta_cpi", "Instagram and Facebook cost per install", 4.0, "$/install", "Singular Q2 2026 iOS CPI $3.03 global (https://www.singular.net/quarterly-report-2026-q2/), raised for US 21+ targeting. Assumption.", USD2)
yearly("tt_spend", "TikTok spend per month", [1000, 3000, 4000, 5000, 5000], "$/month", "Plan.", USD)
scalar("tt_cpi", "TikTok cost per install", 3.0, "$/install", "TikTok CPM $9 to $13 (WebFX; Triple Whale 2025); assumption $3 CPI.", USD2)
yearly("rd_spend", "Reddit spend per month", [500, 1500, 2000, 2000, 2000], "$/month", "Plan: r/privacy-adjacent and city subreddits.", USD)
scalar("rd_cpc", "Reddit cost per click", 1.00, "$/click", "Reddit CPC $0.50 to $2.00 (Affect Group 2025, https://affectgroup.com/blog/reddit-ads-average-cpc-2025/).", USD2)
scalar("rd_cti", "Reddit click to install", 0.20, "%", "Assumption.", PCT)
yearly("gg_spend", "Google search spend per month (consumer)", [500, 1500, 2500, 3000, 3000], "$/month", "Plan: 'skip ID line app', 'prove age without ID'.", USD)
scalar("gg_cpc", "Google search cost per click", 5.26, "$/click", "WordStream Google Ads benchmarks 2025, all-industry average CPC (https://www.wordstream.com/blog/google-ads-benchmarks-2025).", USD2)
scalar("gg_cti", "Google search click to install", 0.25, "%", "Assumption: high-intent app searches.", PCT)
scalar("activation", "Install to activated Pass (finished one-time ID check)", 0.45, "%", "Onboarding completion 65 to 90% (Adapty State of Onboarding, https://adapty.io/state-of-onboarding/report/), lowered for an ID step. Assumption.", PCT, True)
scalar("churn_pass", "Monthly Pass churn (no longer used)", 0.05, "%/month", "Assumption; iOS day-30 retention is about 4% for typical apps, but a Pass is used at every venue visit.", PCT)

section("Cost of goods sold (per unit)")
scalar("host_base", "Cloud hosting and database base cost", 600, "$/month", "AWS RDS Postgres db.t4g.medium about $47/month (https://www.bytebase.com/dbcost/rds/instance/db.t4g.medium/), Fargate, Vercel Pro $20/seat, monitoring; HA pair and staging.", USD)
scalar("host_check", "Hosting cost per check", 0.0004, "$/check", "Assumption: compute and storage per verification.", USD4)
scalar("l2_tx", "L2 transaction fee", 0.005, "$/tx", "Median L2 fee about $0.0015 on Arbitrum, Base, Optimism (growthepie, https://www.growthepie.com/fundamentals/transaction-costs); 3x buffer.", USD4)
scalar("anchor_batch", "Checks per receipt-anchoring transaction", 50, "checks/tx", "Design: receipt heads anchored in batches.")
scalar("idv_cost", "Partner ID check cost per new Pass (no mobile ID)", 0.80, "$/Pass", "Veriff self-serve from $0.80 per verification (https://www.veriff.com/pricing).", USD2)
yearly("mdl_share", "Share of new Passes from a mobile ID in Apple or Google Wallet", [0.30, 0.40, 0.50, 0.55, 0.60], "%", "Apple and Google list no fee for Verify with Wallet / Google Wallet ID (https://developer.apple.com/wallet/get-started-with-verify-with-wallet/; https://developers.google.com/wallet/identity/verify); state coverage growing.", PCT)
scalar("wallet_fixed", "Wallet verifier registration and developer accounts", 25, "$/month", "Apple Developer Program $99/year (https://developer.apple.com/support/enrollment/) plus Google Play $25 one-time; rounded.", USD)
scalar("pay_pct", "Payment processing and billing", 0.032, "% of revenue", "Stripe: cards 2.9% + $0.30, ACH 0.8% capped at $5, Billing 0.7% (https://stripe.com/pricing; https://stripe.com/billing/pricing). Blended assumption.", PCT)
scalar("tix_merchant", "Support tickets per active merchant per month", 1.0, "tickets", "Assumption.", NUM1)
scalar("tix_pass", "Support tickets per new Pass", 0.03, "tickets", "Assumption.", '0.00')
scalar("tix_cost", "Cost per support ticket", 6.0, "$/ticket", "Gartner median $13.50 assisted, $1.84 self-service (https://www.gartner.com/en/documents/6408575); blended assumption.", USD2)

section("People (start month, fully loaded = salary x (1 + burden))")
scalar("burden", "Payroll burden (taxes and benefits)", 0.22, "% of salary", "BLS ECEC June 2026: benefits are 30% of compensation (https://www.bls.gov/news.release/ecec.nr0.htm); lean startup assumption 22%.", PCT)
HEADCOUNT = [
    # key, role, start month, salary, function, source
    ("h_ceo", "Founder and CEO (Zachary Chung)", 1, 90000, "G&A", "Founder salary held below market. Assumption."),
    ("h_eng1", "Founding engineer", 1, 185000, "Engineering", "Pave founding engineer cash $187K to $250K (https://pave.com/blog-posts/how-much-comp-should-the-first-engineer-get)."),
    ("h_ae1", "Account executive 1", 4, 130000, "Sales", "RepVue AE median base $95K, OTE $180K (https://repvue.com/salaries/account-executive); early-stage expected pay."),
    ("h_mkt", "Growth marketing manager", 7, 120000, "Marketing", "BLS marketing managers $166,790 median (https://www.bls.gov/ooh/management/advertising-promotions-and-marketing-managers.htm); early-stage generalist."),
    ("h_ios", "iOS engineer (native Pass app)", 7, 140000, "Engineering", "Indeed iOS developer about $137K (https://www.indeed.com/salaries/iOS-Developer-Salaries)."),
    ("h_csm1", "Customer success manager", 10, 100000, "Sales", "Salary.com CSM $94K to $114K (https://salary.com/research/salary/benchmark/customer-success-manager-salary)."),
    ("h_ae2", "Account executive 2", 13, 130000, "Sales", "As AE 1."),
    ("h_eng2", "Software engineer 2", 13, 170000, "Engineering", "Carta new startup engineering hires about $189K (https://carta.com/data/startup-compensation-h1-2025/); BLS median $135,980."),
    ("h_part", "Partnerships lead (POS and delivery)", 16, 140000, "Sales", "Assumption, between AE and manager pay."),
    ("h_sup", "Support specialist", 16, 65000, "Operations", "Assumption."),
    ("h_legal", "Compliance and legal counsel", 25, 180000, "G&A", "SpotDraft compliance counsel about $180K (https://www.spotdraft.com/blog/compliance-counsel-salary-report)."),
    ("h_ae3", "Account executive 3", 19, 130000, "Sales", "As AE 1."),
    ("h_eng3", "Software engineer 3", 31, 170000, "Engineering", "As engineer 2."),
    ("h_csm2", "Customer success manager 2", 25, 100000, "Sales", "As CSM 1."),
    ("h_ae4", "Account executive 4", 37, 130000, "Sales", "As AE 1."),
    ("h_ae5", "Account executive 5", 49, 130000, "Sales", "As AE 1."),
]
put(A, f"A{r}", "Role", bold=True)
put(A, f"B{r}", "Start month", bold=True)
put(A, f"C{r}", "Annual salary", bold=True)
put(A, f"D{r}", "Function", bold=True)
r += 1
HC_ROWS = []
for key, role, start, salary, fn, src in HEADCOUNT:
    put(A, f"A{r}", role)
    put(A, f"B{r}", start, BLUE, NUM)
    put(A, f"C{r}", salary, BLUE, USD)
    put(A, f"D{r}", fn, BLUE)
    put(A, f"H{r}", src)
    HC_ROWS.append((key, role, r, fn))
    r += 1

section("Operating expenses (non-payroll)")
scalar("sec_audit", "Security audit: contracts and app penetration test (month 3)", 40000, "$", "Smart contract audits $8K to $30K for small contracts (Sherlock 2026, https://sherlock.xyz/post/smart-contract-audit-pricing-a-market-reference-for-2026); web pen test $5K to $30K (https://www.strac.io/blog/penetration-testing-cost).", USD)
scalar("sec_reaudit", "Annual re-audit (months 15, 27, 39, 51)", 15000, "$/year", "Re-audits $5K to $20K (Sherlock 2026).", USD)
scalar("soc_platform", "SOC 2 compliance platform (Vanta or Drata), from month 6", 10000, "$/year", "Vanta/Drata about $7.5K to $15K a year (https://soc2auditors.org/insights/best-soc-2-software-startups/).", USD)
scalar("soc_t1", "SOC 2 Type I audit (month 9)", 12000, "$", "Type I $7.5K to $15K (https://www.vanta.com/collection/soc-2/audit/soc-2-audit-cost).", USD)
scalar("soc_t2", "SOC 2 Type II audit (month 21, then yearly)", 35000, "$/year", "Type II $15K to $70K at specialist firms (https://soc2auditors.org/insights/soc-2-type-2-audit-cost/).", USD)
scalar("formation", "Company formation (month 1)", 500, "$", "Stripe Atlas Delaware C-corp $500 (https://www.rho.co/blog/stripe-atlas-vs-clerky).", USD)
scalar("tm_fee", "Trademark filing: USPTO fee per class", 350, "$/class", "USPTO base application $350 per class from Jan 18, 2025 (https://www.uspto.gov/trademarks/fees-payment-information/summary-2025-trademark-fee-changes).", USD)
scalar("tm_classes", "Trademark classes (9, 42, 45)", 3, "classes", "Software, SaaS and identity verification services.")
scalar("tm_attorney", "Trademark attorney (month 2)", 1500, "$", "Attorney fees about $650 to $2,000 (UpCounsel, https://www.upcounsel.com/trademark-lawyer-cost).", USD)
yearly("legal", "Outside legal: contracts, privacy policy, state alcohol rules", [3000, 4000, 3000, 3000, 3000], "$/month", "Assumption; drops when in-house counsel starts in month 25.", USD)
scalar("insurance", "Insurance: cyber, tech E&O, D&O", 9000, "$/year", "Small business cyber about $1,552 to $1,740 a year (Insureon, https://www.insureon.com/small-business-insurance/cyber-liability/cost); higher for an identity company plus E&O and D&O. Assumption.", USD)
scalar("tools", "Software and tools per employee", 150, "$/person/month", "Assumption: workspace, GitHub, design, CRM.", USD)
scalar("workspace", "Coworking per employee (from month 13)", 300, "$/person/month", "Assumption: remote first, then a Los Angeles coworking membership.", USD)
scalar("content", "Organic content, PR and community (from month 4)", 1500, "$/month", "Assumption: content production, PR wire releases, campus events.", USD)

section("Finance")
scalar("tax", "Income tax rate (once cumulative profit is positive)", 0.21, "%", "US federal corporate rate 21% (IRC section 11); state tax ignored for simplicity.", PCT)
scalar("buffer_months", "Funding buffer beyond the cash trough", 6, "months of peak burn", "Brief: trough plus about 6 months of buffer.")
scalar("round_to", "Round the funding ask up to the nearest", 250000, "$", "Presentation.", USD)

A.column_dimensions["A"].width = 62
for col in "BCDEF":
    A.column_dimensions[col].width = 13
A.column_dimensions["G"].width = 20
A.column_dimensions["H"].width = 120
A.freeze_panes = "B4"

# ------------------------------------------------------------------ time-series helpers
FIRST = 3  # column C = month 1


def mcol(m):
    return get_column_letter(FIRST + m - 1)


LAST = mcol(MONTHS)


def timeline(ws, title):
    put(ws, "A1", title, TITLE)
    put(ws, "A3", "Month #", bold=True)
    put(ws, "A4", "Year", bold=True)
    put(ws, "A5", "Month", bold=True)
    for m in range(1, MONTHS + 1):
        c = mcol(m)
        put(ws, f"{c}3", m, fmt=NUM, bold=True)
        put(ws, f"{c}4", f"=ROUNDUP({c}3/12,0)", fmt=NUM)
        put(ws, f"{c}5", f'="{["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][(m-1)%12]} "&(2026+{c}4)')
        ws.column_dimensions[c].width = 11
        for rr in (3, 4, 5):
            ws[f"{c}{rr}"].fill = SECTION_FILL
    ws.column_dimensions["A"].width = 52
    ws.column_dimensions["B"].width = 16
    ws.freeze_panes = "C6"


def yr(ws_ref_col):
    """Index into a yearly input for this column's year."""
    return f"{ws_ref_col}$4"


def row(ws, rr, label, fn, fmt=NUM, bold=False, unit=""):
    """fn(m, col) -> formula string for month m."""
    put(ws, f"A{rr}", label, bold=bold)
    put(ws, f"B{rr}", unit)
    for m in range(1, MONTHS + 1):
        c = mcol(m)
        f = str(fn(m, c))
        put(ws, f"{c}{rr}", f if f.startswith("=") else "=" + f, fmt=fmt, bold=bold)


def head(ws, rr, text):
    put(ws, f"A{rr}", text, bold=True)
    for col in ["A", "B"] + [mcol(m) for m in range(1, MONTHS + 1)]:
        ws[f"{col}{rr}"].fill = SECTION_FILL


def Y(key, c):
    return f"INDEX({YEARLY[key]},1,{c}$4)"


def prev(c):
    return get_column_letter(FIRST + (ord(c[-1]) and 0) - 1)  # unused


def prevcol(m):
    return mcol(m - 1)


# ------------------------------------------------------------------ User Acquisition
U = wb.create_sheet("User Acquisition")
timeline(U, "User acquisition: both sides of the market (monthly)")
UA = {}
rr = 7
head(U, rr, "Merchants: spend by channel ($)"); rr += 1
UA["ae_active"] = rr
row(U, rr, "Account executives on staff", lambda m, c: "+".join(f"IF({c}$3>=Assumptions!$B${hr},1,0)" for k, _, hr, fn in HC_ROWS if k.startswith("h_ae")), NUM, unit="people"); rr += 1
UA["s_direct"] = rr
row(U, rr, "Direct sales (AE pay, loaded, plus travel)", lambda m, c: "+".join(f"IF({c}$3>=Assumptions!$B${hr},Assumptions!$C${hr}/12*(1+{CELL['burden']}),0)" for k, _, hr, fn in HC_ROWS if k.startswith("h_ae")) + f"+{c}{UA['ae_active']}*{CELL['ae_travel']}", USD, unit="$"); rr += 1
UA["n_partner"] = rr  # computed below; spend references it
rr_partner_spend = rr + 1
UA["s_partner"] = rr_partner_spend
UA["s_linkedin"] = rr_partner_spend + 1
UA["s_shows"] = rr_partner_spend + 2
UA["s_qr"] = rr_partner_spend + 3
UA["s_merch_total"] = rr_partner_spend + 4
# placeholder rows filled after merchant counts exist (they reference new-merchant rows below)
rr = UA["s_merch_total"] + 2

head(U, rr, "Merchants: new merchants by channel"); rr += 1
UA["n_direct"] = rr
row(U, rr, "From direct sales", lambda m, c: f"{c}{UA['ae_active']}*{CELL['ae_close']}*MIN(1,MAX(0,({c}$3-{CELL['start_online']}+1)/3))*{CELL['m_acq']}*IF({c}$3>={CELL['start_online']},1,0)", NUM1, unit="merchants"); rr += 1
UA["n_partner"] = rr
row(U, rr, "From delivery platform and POS partnerships", lambda m, c: f"IF({c}$3>={CELL['partner_start']},{Y('partner_new', c)},0)*{CELL['m_acq']}", NUM1, unit="merchants"); rr += 1
UA["n_linkedin"] = rr
row(U, rr, "From LinkedIn ads", lambda m, c: f"IF({c}$3>={CELL['start_online']},{Y('li_spend', c)}/({CELL['li_cpl']}*{CELL['m_ads']})*{CELL['li_close']},0)*{CELL['m_acq']}", NUM1, unit="merchants"); rr += 1
UA["n_shows"] = rr
row(U, rr, "From trade shows", lambda m, c: f"IF({c}$3>={CELL['start_online']},{Y('shows', c)}/12*{CELL['show_leads']}*{CELL['show_close']},0)*{CELL['m_acq']}", NUM1, unit="merchants"); rr += 1
UA["n_merch"] = rr
row(U, rr, "New merchants, all channels", lambda m, c: f"SUM({c}{UA['n_direct']}:{c}{UA['n_linkedin'] + 1})", NUM1, True, unit="merchants"); rr += 1
UA["n_online"] = rr
row(U, rr, "  of which online retailers and delivery", lambda m, c: f"IF({c}$3>={CELL['start_online']},{c}{UA['n_merch']}*{Y('seg_online', c)}/({Y('seg_online', c)}+IF({c}$3>={CELL['start_venue']},{Y('seg_venue', c)},0)+IF({c}$3>={CELL['start_vert']},{Y('seg_vert', c)},0)),0)", NUM1, unit="merchants"); rr += 1
UA["n_venue"] = rr
row(U, rr, "  of which bars, clubs and venues", lambda m, c: f"IF({c}$3>={CELL['start_venue']},{c}{UA['n_merch']}*{Y('seg_venue', c)}/({Y('seg_online', c)}+{Y('seg_venue', c)}+IF({c}$3>={CELL['start_vert']},{Y('seg_vert', c)},0)),0)", NUM1, unit="merchants"); rr += 1
UA["n_vert"] = rr
row(U, rr, "  of which later verticals", lambda m, c: f"IF({c}$3>={CELL['start_vert']},{c}{UA['n_merch']}*{Y('seg_vert', c)}/({Y('seg_online', c)}+{Y('seg_venue', c)}+{Y('seg_vert', c)}),0)", NUM1, unit="merchants"); rr += 1

# now the deferred merchant spend rows
row(U, UA["s_partner"], "Partnerships (referral fee per partner-sourced merchant)", lambda m, c: f"{c}{UA['n_partner']}*{CELL['partner_fee']}", USD, unit="$")
row(U, UA["s_linkedin"], "LinkedIn ads", lambda m, c: f"IF({c}$3>={CELL['start_online']},{Y('li_spend', c)},0)", USD, unit="$")
row(U, UA["s_shows"], "Trade shows", lambda m, c: f"IF({c}$3>={CELL['start_online']},{Y('shows', c)}/12*{CELL['show_cost']},0)", USD, unit="$")
row(U, UA["s_qr"], "Venue QR kits", lambda m, c: f"{c}{UA['n_venue']}*{CELL['qr_kit']}", USD, unit="$")
row(U, UA["s_merch_total"], "Merchant acquisition spend", lambda m, c: f"SUM({c}{UA['s_direct']}:{c}{UA['s_qr']})", USD, True, unit="$")

rr += 1
head(U, rr, "Active merchants (end of month)"); rr += 1


def active(key_new, churn_key):
    return lambda m, c: (f"{c}{UA[key_new]}" if m == 1 else f"{prevcol(m)}{U_ROW}*(1-MIN(1,{CELL[churn_key]}*{CELL['m_churn']}))+{c}{UA[key_new]}")


for seg, nkey, ckey, label in [("a_online", "n_online", "churn_online", "Online retailers and delivery"), ("a_venue", "n_venue", "churn_venue", "Bars, clubs and venues"), ("a_vert", "n_vert", "churn_vert", "Later verticals")]:
    UA[seg] = rr
    U_ROW = rr
    row(U, rr, label, (lambda nk, ck, R: (lambda m, c: f"{c}{UA[nk]}" if m == 1 else f"{prevcol(m)}{R}*(1-MIN(1,{CELL[ck]}*{CELL['m_churn']}))+{c}{UA[nk]}"))(nkey, ckey, rr), NUM1, unit="merchants")
    rr += 1
UA["a_total"] = rr
row(U, rr, "Active merchants, total", lambda m, c: f"SUM({c}{UA['a_online']}:{c}{UA['a_vert']})", NUM1, True, unit="merchants"); rr += 1

rr += 1
head(U, rr, "Consumers (decID Pass): spend by channel ($)"); rr += 1
UA["c_meta"] = rr; row(U, rr, "Instagram and Facebook", lambda m, c: f"IF({c}$3>={CELL['start_online']},{Y('meta_spend', c)},0)", USD, unit="$"); rr += 1
UA["c_tt"] = rr; row(U, rr, "TikTok", lambda m, c: f"IF({c}$3>={CELL['start_online']},{Y('tt_spend', c)},0)", USD, unit="$"); rr += 1
UA["c_rd"] = rr; row(U, rr, "Reddit", lambda m, c: f"IF({c}$3>={CELL['start_online']},{Y('rd_spend', c)},0)", USD, unit="$"); rr += 1
UA["c_gg"] = rr; row(U, rr, "Google search", lambda m, c: f"IF({c}$3>={CELL['start_online']},{Y('gg_spend', c)},0)", USD, unit="$"); rr += 1
UA["c_ref"] = rr  # referral rewards: filled after referral Passes row
rr_ref_spend = rr; rr += 1
UA["c_total"] = rr; rr_c_total = rr; rr += 2

head(U, rr, "Consumers: new activated Passes by channel"); rr += 1
UA["p_qr"] = rr; row(U, rr, "Venue door QR ('skip the ID line')", lambda m, c: f"{c}{UA['a_venue']}*{CELL['chk_venue']}*{CELL['m_vol']}*{Y('first_share', c)}", NUM, unit="Passes"); rr += 1
UA["p_checkout"] = rr; row(U, rr, "Online and vertical checkout", lambda m, c: f"({c}{UA['a_online']}*{CELL['chk_online']}+{c}{UA['a_vert']}*{CELL['chk_vert']})*{CELL['m_vol']}*{Y('first_share', c)}", NUM, unit="Passes"); rr += 1
UA["p_meta"] = rr; row(U, rr, "Instagram and Facebook", lambda m, c: f"{c}{UA['c_meta']}/({CELL['meta_cpi']}*{CELL['m_ads']})*{CELL['activation']}", NUM, unit="Passes"); rr += 1
UA["p_tt"] = rr; row(U, rr, "TikTok", lambda m, c: f"{c}{UA['c_tt']}/({CELL['tt_cpi']}*{CELL['m_ads']})*{CELL['activation']}", NUM, unit="Passes"); rr += 1
UA["p_rd"] = rr; row(U, rr, "Reddit", lambda m, c: f"{c}{UA['c_rd']}/({CELL['rd_cpc']}*{CELL['m_ads']})*{CELL['rd_cti']}*{CELL['activation']}", NUM, unit="Passes"); rr += 1
UA["p_gg"] = rr; row(U, rr, "Google search", lambda m, c: f"{c}{UA['c_gg']}/({CELL['gg_cpc']}*{CELL['m_ads']})*{CELL['gg_cti']}*{CELL['activation']}", NUM, unit="Passes"); rr += 1
UA["p_ref"] = rr; rr_p_ref = rr; rr += 1
UA["p_new"] = rr; row(U, rr, "New activated Passes, all channels", lambda m, c: f"SUM({c}{UA['p_qr']}:{c}{UA['p_ref']})", NUM, True, unit="Passes"); rr += 1
UA["p_active"] = rr
row(U, rr, "Active Passes (end of month)", lambda m, c: f"{c}{UA['p_new']}" if m == 1 else f"{prevcol(m)}{UA['p_active']}*(1-MIN(1,{CELL['churn_pass']}*{CELL['m_churn']}))+{c}{UA['p_new']}", NUM, True, unit="Passes"); rr += 1
row(U, rr_p_ref, "Referrals (shareable invite QR in the Pass)", lambda m, c: "0" if m == 1 else f"{prevcol(m)}{UA['p_active']}*{CELL['ref_rate']}", NUM, unit="Passes")
row(U, rr_ref_spend, "Referral rewards (venue perks)", lambda m, c: f"{c}{UA['p_ref']}*{CELL['ref_reward']}", USD, unit="$")
row(U, rr_c_total, "Consumer acquisition spend", lambda m, c: f"SUM({c}{UA['c_meta']}:{c}{UA['c_ref']})", USD, True, unit="$")

rr += 1
head(U, rr, "CAC (monthly)"); rr += 1
UA["cac_m"] = rr; row(U, rr, "Merchant CAC (merchant spend / new merchants)", lambda m, c: f"IFERROR({c}{UA['s_merch_total']}/{c}{UA['n_merch']},0)", USD, unit="$/merchant"); rr += 1
UA["cac_c"] = rr; row(U, rr, "Consumer CAC, blended (consumer spend / new Passes)", lambda m, c: f"IFERROR({c}{UA['c_total']}/{c}{UA['p_new']},0)", USD2, unit="$/Pass"); rr += 1
UA["cac_paid"] = rr; row(U, rr, "Consumer CAC, paid channels only", lambda m, c: f"IFERROR(SUM({c}{UA['c_meta']}:{c}{UA['c_gg']})/SUM({c}{UA['p_meta']}:{c}{UA['p_gg']}),0)", USD2, unit="$/Pass"); rr += 1
UA["cac_b"] = rr; row(U, rr, "Blended CAC per paying customer (all acquisition spend / new merchants)", lambda m, c: f"IFERROR(({c}{UA['s_merch_total']}+{c}{UA['c_total']})/{c}{UA['n_merch']},0)", USD, unit="$/merchant"); rr += 1
UA["spend_total"] = rr; row(U, rr, "Total acquisition spend", lambda m, c: f"{c}{UA['s_merch_total']}+{c}{UA['c_total']}", USD, True, unit="$"); rr += 1

# ------------------------------------------------------------------ Revenue Build
R = wb.create_sheet("Revenue Build", 1)
timeline(R, "Revenue build (monthly)")
RV = {}
ua = lambda key, c: f"'User Acquisition'!{c}{UA[key]}"
rr = 7
head(R, rr, "Volume"); rr += 1
RV["chk_online"] = rr; row(R, rr, "Checks: online retailers and delivery", lambda m, c: f"{ua('a_online', c)}*{CELL['chk_online']}*{CELL['m_vol']}", NUM, unit="checks"); rr += 1
RV["chk_venue"] = rr; row(R, rr, "Checks: bars, clubs and venues", lambda m, c: f"{ua('a_venue', c)}*{CELL['chk_venue']}*{CELL['m_vol']}", NUM, unit="checks"); rr += 1
RV["chk_vert"] = rr; row(R, rr, "Checks: later verticals", lambda m, c: f"{ua('a_vert', c)}*{CELL['chk_vert']}*{CELL['m_vol']}", NUM, unit="checks"); rr += 1
RV["chk"] = rr; row(R, rr, "Completed checks, total", lambda m, c: f"SUM({c}{RV['chk_online']}:{c}{RV['chk_vert']})", NUM, True, unit="checks"); rr += 1
RV["merch"] = rr; row(R, rr, "Active merchants", lambda m, c: ua("a_total", c), NUM1, unit="merchants"); rr += 1
for col in [mcol(m) for m in range(1, MONTHS + 1)]:
    R[f"{col}{RV['merch']}"].font = GREEN
RV["passes"] = rr; row(R, rr, "New activated Passes", lambda m, c: ua("p_new", c), NUM, unit="Passes"); rr += 1
for col in [mcol(m) for m in range(1, MONTHS + 1)]:
    R[f"{col}{RV['passes']}"].font = GREEN
RV["chk_per_pass"] = rr; row(R, rr, "Sanity check: checks per active Pass per month", lambda m, c: f"IFERROR({c}{RV['chk']}/{ua('p_active', c)},0)", NUM1, unit="checks/Pass"); rr += 1
RV["mixcheck"] = rr; row(R, rr, "Sanity check: plan, check and segment mixes each sum to 100% (1 = OK)", lambda m, c: f"IF(AND(ABS({Y('mix_payg', c)}+{Y('mix_comp', c)}+{Y('mix_scale', c)}-1)<0.0001,ABS({Y('chk_payg', c)}+{Y('chk_comp', c)}+{Y('chk_scale', c)}-1)<0.0001,ABS({Y('seg_online', c)}+{Y('seg_venue', c)}+{Y('seg_vert', c)}-1)<0.0001),1,0)", NUM, unit="flag"); rr += 1
rr += 1
head(R, rr, "Per-check fees ($)"); rr += 1
RV["f_payg"] = rr; row(R, rr, "Pay as you go", lambda m, c: f"{c}{RV['chk']}*{Y('chk_payg', c)}*{CELL['p_payg_c']}", USD, unit="$"); rr += 1
RV["f_comp"] = rr; row(R, rr, "Compliance", lambda m, c: f"{c}{RV['chk']}*{Y('chk_comp', c)}*{CELL['p_comp_c']}", USD, unit="$"); rr += 1
RV["f_scale"] = rr; row(R, rr, "Scale", lambda m, c: f"{c}{RV['chk']}*{Y('chk_scale', c)}*{CELL['p_scale_c']}", USD, unit="$"); rr += 1
RV["fees"] = rr; row(R, rr, "Per-check fee revenue", lambda m, c: f"SUM({c}{RV['f_payg']}:{c}{RV['f_scale']})", USD, True, unit="$"); rr += 1
rr += 1
head(R, rr, "Compliance subscriptions by tier ($)"); rr += 1
RV["s_payg"] = rr; row(R, rr, "Pay as you go ($0)", lambda m, c: f"{c}{RV['merch']}*{Y('mix_payg', c)}*{CELL['p_payg_m']}", USD, unit="$"); rr += 1
RV["s_comp"] = rr; row(R, rr, "Compliance", lambda m, c: f"{c}{RV['merch']}*{Y('mix_comp', c)}*{CELL['p_comp_m']}", USD, unit="$"); rr += 1
RV["s_scale"] = rr; row(R, rr, "Scale", lambda m, c: f"{c}{RV['merch']}*{Y('mix_scale', c)}*{CELL['p_scale_m']}", USD, unit="$"); rr += 1
RV["subs"] = rr; row(R, rr, "Subscription revenue", lambda m, c: f"SUM({c}{RV['s_payg']}:{c}{RV['s_scale']})", USD, True, unit="$"); rr += 1
RV["n_comp"] = rr; row(R, rr, "Merchants on a paid plan (Compliance or Scale)", lambda m, c: f"{c}{RV['merch']}*({Y('mix_comp', c)}+{Y('mix_scale', c)})", NUM1, unit="merchants"); rr += 1
rr += 1
head(R, rr, "Issuance fees ($)"); rr += 1
RV["issue"] = rr; row(R, rr, "Issuance fees (new Passes x billable share x fee)", lambda m, c: f"{c}{RV['passes']}*{CELL['issue_billable']}*{CELL['p_issue']}", USD, True, unit="$"); rr += 1
rr += 1
RV["rev"] = rr; row(R, rr, "Total revenue", lambda m, c: f"{c}{RV['fees']}+{c}{RV['subs']}+{c}{RV['issue']}", USD, True, unit="$"); rr += 1
RV["mrr"] = rr; row(R, rr, "Run-rate ARR (revenue x 12)", lambda m, c: f"{c}{RV['rev']}*12", USD, unit="$"); rr += 1
RV["arpa"] = rr; row(R, rr, "Revenue per active merchant", lambda m, c: f"IFERROR({c}{RV['rev']}/{c}{RV['merch']},0)", USD, unit="$/merchant"); rr += 1

# ------------------------------------------------------------------ Costs
C = wb.create_sheet("Costs", 3)
timeline(C, "Costs: COGS and operating expenses (monthly)")
CO = {}
rv = lambda key, c: f"'Revenue Build'!{c}{RV[key]}"
rr = 7
head(C, rr, "Cost of goods sold ($)"); rr += 1
CO["host"] = rr; row(C, rr, "Cloud hosting and database", lambda m, c: f"{CELL['host_base']}+{rv('chk', c)}*{CELL['host_check']}", USD, unit="$"); rr += 1
CO["chain"] = rr; row(C, rr, "On-chain fees: Pass registry and receipt anchoring on an L2", lambda m, c: f"({rv('passes', c)}+{rv('chk', c)}/{CELL['anchor_batch']})*{CELL['l2_tx']}", USD, unit="$"); rr += 1
CO["idv"] = rr; row(C, rr, "ID verification for new Passes (mobile ID free; partner ID check otherwise)", lambda m, c: f"{rv('passes', c)}*(1-{Y('mdl_share', c)})*{CELL['idv_cost']}", USD, unit="$"); rr += 1
CO["wallet"] = rr; row(C, rr, "Wallet verifier registration and developer accounts", lambda m, c: CELL["wallet_fixed"], USD, unit="$"); rr += 1
CO["pay"] = rr; row(C, rr, "Payment processing and billing", lambda m, c: f"{rv('rev', c)}*{CELL['pay_pct']}", USD, unit="$"); rr += 1
CO["support"] = rr; row(C, rr, "Customer support", lambda m, c: f"({rv('merch', c)}*{CELL['tix_merchant']}+{rv('passes', c)}*{CELL['tix_pass']})*{CELL['tix_cost']}", USD, unit="$"); rr += 1
CO["cogs"] = rr; row(C, rr, "Total COGS", lambda m, c: f"SUM({c}{CO['host']}:{c}{CO['support']})", USD, True, unit="$"); rr += 1
rr += 1
head(C, rr, "Headcount plan (fully loaded $)"); rr += 1
HC_COST_ROWS = []
for key, role, hr, fn in HC_ROWS:
    HC_COST_ROWS.append((rr, fn))
    row(C, rr, f"{role} ({fn})", (lambda H: (lambda m, c: f"IF({c}$3>=Assumptions!$B${H},Assumptions!$C${H}/12*(1+{CELL['burden']}),0)"))(hr), USD, unit="$")
    rr += 1
CO["hc_first"], CO["hc_last"] = HC_COST_ROWS[0][0], HC_COST_ROWS[-1][0]
CO["heads"] = rr; row(C, rr, "Employees on staff", lambda m, c: "+".join(f"IF({c}$3>=Assumptions!$B${hr},1,0)" for _, _, hr, _ in HC_ROWS), NUM, unit="people"); rr += 1
rr += 1
head(C, rr, "Operating expenses by category ($)"); rr += 1


def by_fn(fns):
    return lambda m, c: "+".join(f"{c}{cr}" for cr, fn in HC_COST_ROWS if fn in fns) or "0"


CO["o_eng"] = rr; row(C, rr, "Engineering and product payroll", by_fn({"Engineering"}), USD, unit="$"); rr += 1
CO["o_sales"] = rr; row(C, rr, "Sales and customer success payroll", by_fn({"Sales"}), USD, unit="$"); rr += 1
CO["o_mktpay"] = rr; row(C, rr, "Marketing payroll", by_fn({"Marketing"}), USD, unit="$"); rr += 1
CO["o_ga"] = rr; row(C, rr, "G&A and operations payroll", by_fn({"G&A", "Operations"}), USD, unit="$"); rr += 1
ua_sheet = "'User Acquisition'"
CO["o_acq"] = rr; row(C, rr, "Acquisition spend excluding AE pay (ads, shows, partners, QR, referrals, travel)", lambda m, c: f"{ua_sheet}!{c}{UA['spend_total']}-({ua_sheet}!{c}{UA['s_direct']}-{ua_sheet}!{c}{UA['ae_active']}*{CELL['ae_travel']})", USD, unit="$"); rr += 1
CO["o_content"] = rr; row(C, rr, "Organic content, PR and community", lambda m, c: f"IF({c}$3>={CELL['start_online']},{CELL['content']},0)", USD, unit="$"); rr += 1
CO["o_sec"] = rr; row(C, rr, "Security audits", lambda m, c: f"IF({c}$3=3,{CELL['sec_audit']},0)+IF(OR({c}$3=15,{c}$3=27,{c}$3=39,{c}$3=51),{CELL['sec_reaudit']},0)", USD, unit="$"); rr += 1
CO["o_soc"] = rr; row(C, rr, "SOC 2 (platform and audits)", lambda m, c: f"IF({c}$3>=6,{CELL['soc_platform']}/12,0)+IF({c}$3=9,{CELL['soc_t1']},0)+IF(OR({c}$3=21,{c}$3=33,{c}$3=45,{c}$3=57),{CELL['soc_t2']},0)", USD, unit="$"); rr += 1
CO["o_legal"] = rr; row(C, rr, "Legal, compliance and trademark", lambda m, c: f"{Y('legal', c)}+IF({c}$3=1,{CELL['formation']},0)+IF({c}$3=2,{CELL['tm_fee']}*{CELL['tm_classes']}+{CELL['tm_attorney']},0)", USD, unit="$"); rr += 1
CO["o_ins"] = rr; row(C, rr, "Insurance", lambda m, c: f"{CELL['insurance']}/12", USD, unit="$"); rr += 1
CO["o_tools"] = rr; row(C, rr, "Software, tools and workspace", lambda m, c: f"{c}{CO['heads']}*({CELL['tools']}+IF({c}$3>=13,{CELL['workspace']},0))", USD, unit="$"); rr += 1
CO["opex"] = rr; row(C, rr, "Total operating expenses", lambda m, c: f"SUM({c}{CO['o_eng']}:{c}{CO['o_tools']})", USD, True, unit="$"); rr += 1
CO["total"] = rr; row(C, rr, "Total costs (COGS + OpEx)", lambda m, c: f"{c}{CO['cogs']}+{c}{CO['opex']}", USD, True, unit="$"); rr += 1

# ------------------------------------------------------------------ P&L
P = wb.create_sheet("P&L", 4)
put(P, "A1", "Profit and loss: monthly (months 1 to 36 shown; 37 to 60 grouped) and annual years 1 to 5", TITLE)
put(P, "A2", "Annual columns sum the monthly columns by year. Expand the grouped columns (+) to see months 37 to 60.")
timeline(P, P["A1"].value)
ANN = [get_column_letter(FIRST + MONTHS + 1 + i) for i in range(5)]  # one blank column, then Y1..Y5
for i, c in enumerate(ANN):
    put(P, f"{c}3", f"Year {i+1}", HEAD)
    P[f"{c}3"].fill = HEAD_FILL
    put(P, f"{c}4", i + 1, fmt=NUM)
    put(P, f"{c}5", f"{2027+i}")
    P.column_dimensions[c].width = 14
PL = {}
co = lambda key, c: f"Costs!{c}{CO[key]}"
rr = 7


def plrow(label, fn, fmt=USD, bold=False, stock=False, ratio=None):
    """stock=True: annual column takes the year-end value instead of the sum. ratio=(num_row, den_row)."""
    global rr
    row(P, rr, label, fn, fmt, bold)
    for i, c in enumerate(ANN):
        if ratio:
            put(P, f"{c}{rr}", f"=IFERROR({c}{ratio[0]}/{c}{ratio[1]},0)", fmt=fmt, bold=bold)
        elif stock:
            put(P, f"{c}{rr}", f"INDEX(${mcol(1)}{rr}:${LAST}{rr},1,{12*(i+1)})".join(["=", ""]), fmt=fmt, bold=bold)
        else:
            put(P, f"{c}{rr}", f"=SUMIF(${mcol(1)}$4:${LAST}$4,{c}$4,${mcol(1)}{rr}:${LAST}{rr})", fmt=fmt, bold=bold)
    rr += 1
    return rr - 1


def link(fn):
    return lambda m, c: "=" + fn(m, c)


head(P, rr, "Revenue"); rr += 1
PL["fees"] = plrow("Per-check fees", link(lambda m, c: rv("fees", c)))
PL["subs"] = plrow("Compliance subscriptions", link(lambda m, c: rv("subs", c)))
PL["issue"] = plrow("Issuance fees", link(lambda m, c: rv("issue", c)))
PL["rev"] = plrow("Total revenue", lambda m, c: f"=SUM({c}{PL['fees']}:{c}{PL['issue']})", bold=True)
head(P, rr, "Cost of goods sold"); rr += 1
PL["c_host"] = plrow("Hosting and database", link(lambda m, c: co("host", c)))
PL["c_chain"] = plrow("On-chain fees (L2)", link(lambda m, c: co("chain", c)))
PL["c_idv"] = plrow("ID verification and wallet registration", link(lambda m, c: f"{co('idv', c)}+{co('wallet', c)}"))
PL["c_pay"] = plrow("Payment processing", link(lambda m, c: co("pay", c)))
PL["c_sup"] = plrow("Customer support", link(lambda m, c: co("support", c)))
PL["cogs"] = plrow("Total COGS", lambda m, c: f"=SUM({c}{PL['c_host']}:{c}{PL['c_sup']})", bold=True)
PL["gp"] = plrow("Gross profit", lambda m, c: f"={c}{PL['rev']}-{c}{PL['cogs']}", bold=True)
PL["gm"] = plrow("Gross margin %", lambda m, c: f"=IFERROR({c}{PL['gp']}/{c}{PL['rev']},0)", PCT, ratio=(PL["gp"], PL["rev"]))
head(P, rr, "Operating expenses"); rr += 1
PL["o_eng"] = plrow("Engineering and product", link(lambda m, c: co("o_eng", c)))
PL["o_sm"] = plrow("Sales and marketing (payroll, acquisition, content)", link(lambda m, c: f"{co('o_sales', c)}+{co('o_mktpay', c)}+{co('o_acq', c)}+{co('o_content', c)}"))
PL["o_sec"] = plrow("Security and SOC 2", link(lambda m, c: f"{co('o_sec', c)}+{co('o_soc', c)}"))
PL["o_legal"] = plrow("Legal, compliance and trademark", link(lambda m, c: co("o_legal", c)))
PL["o_ga"] = plrow("G&A (payroll, insurance, tools, workspace)", link(lambda m, c: f"{co('o_ga', c)}+{co('o_ins', c)}+{co('o_tools', c)}"))
PL["opex"] = plrow("Total operating expenses", lambda m, c: f"=SUM({c}{PL['o_eng']}:{c}{PL['o_ga']})", bold=True)
PL["ebitda"] = plrow("EBITDA", lambda m, c: f"={c}{PL['gp']}-{c}{PL['opex']}", bold=True)
PL["cum_ebitda"] = plrow("Cumulative EBITDA", lambda m, c: f"={c}{PL['ebitda']}" if m == 1 else f"={prevcol(m)}{rr}+{c}{PL['ebitda']}", stock=True)
PL["tax"] = plrow("Income tax", lambda m, c: f"=IF({c}{PL['cum_ebitda']}>0,MAX(0,MIN({c}{PL['ebitda']},{c}{PL['cum_ebitda']}))*{CELL['tax']},0)")
PL["ni"] = plrow("Net income", lambda m, c: f"={c}{PL['ebitda']}-{c}{PL['tax']}", bold=True)
PL["total_costs"] = plrow("Total costs (COGS + OpEx + tax)", lambda m, c: f"={c}{PL['cogs']}+{c}{PL['opex']}+{c}{PL['tax']}")
PL["cum_cash"] = plrow("Cumulative cash from operations (before funding)", lambda m, c: f"={c}{PL['ni']}" if m == 1 else f"={prevcol(m)}{rr}+{c}{PL['ni']}", bold=True, stock=True)
head(P, rr, "Operating metrics"); rr += 1
PL["k_chk"] = plrow("Completed checks", link(lambda m, c: rv("chk", c)), NUM)
PL["k_merch"] = plrow("Active merchants (end of period)", link(lambda m, c: rv("merch", c)), NUM, stock=True)
PL["k_pass"] = plrow("Active Passes (end of period)", link(lambda m, c: f"{ua_sheet}!{c}{UA['p_active']}"), NUM, stock=True)
PL["k_arr"] = plrow("Run-rate ARR (end of period)", link(lambda m, c: rv("mrr", c)), USD, stock=True)
PL["k_heads"] = plrow("Employees (end of period)", link(lambda m, c: co("heads", c)), NUM, stock=True)
for m in range(37, MONTHS + 1):
    P.column_dimensions[mcol(m)].outlineLevel = 1
    P.column_dimensions[mcol(m)].hidden = True
P.column_dimensions[get_column_letter(FIRST + MONTHS)].width = 3

# ------------------------------------------------------------------ Unit Economics
UE = wb.create_sheet("Unit Economics")
put(UE, "A1", "Unit economics", TITLE)
put(UE, "A2", "Cumulative over the period shown, from the User Acquisition, Revenue Build, Costs and P&L sheets.")
for i, h in enumerate(["Metric", "Year 1", "Year 2", "Year 3", "Years 1-3", "Year 5", "How it is calculated"]):
    put(UE, f"{'ABCDEFG'[i]}4", h, HEAD)
    UE[f"{'ABCDEFG'[i]}4"].fill = HEAD_FILL
UE.column_dimensions["A"].width = 58
UE.column_dimensions["G"].width = 90
for col in "BCDEF":
    UE.column_dimensions[col].width = 14
PERIODS = {"B": (1, 1), "C": (2, 2), "D": (3, 3), "E": (1, 3), "F": (5, 5)}


def span(sheet, rownum, y0, y1):
    return f"SUMPRODUCT(({sheet}!${mcol(1)}$4:${LAST}$4>={y0})*({sheet}!${mcol(1)}$4:${LAST}$4<={y1})*{sheet}!${mcol(1)}${rownum}:${LAST}${rownum})"


def endval(sheet, rownum, y1):
    return f"INDEX({sheet}!${mcol(1)}${rownum}:${LAST}${rownum},1,{12*y1})"


UER = {}
ur = 5


def uerow(key, label, fn, fmt, how):
    global ur
    put(UE, f"A{ur}", label)
    for col, (y0, y1) in PERIODS.items():
        put(UE, f"{col}{ur}", "=" + fn(y0, y1, col), fmt=fmt)
    put(UE, f"G{ur}", how)
    UER[key] = ur
    ur += 1


uas, rvs, cos, pls = "'User Acquisition'", "'Revenue Build'", "Costs", "'P&L'"
uerow("m_spend", "Merchant acquisition spend", lambda a, b, c: span(uas, UA["s_merch_total"], a, b), USD, "AE pay (loaded) and travel, partner fees, LinkedIn, trade shows, QR kits.")
uerow("m_new", "New merchants", lambda a, b, c: span(uas, UA["n_merch"], a, b), NUM, "All merchant channels.")
uerow("cac_m", "Merchant CAC", lambda a, b, c: f"IFERROR({c}{UER['m_spend']}/{c}{UER['m_new']},0)", USD, "Merchant spend / new merchants.")
uerow("c_spend", "Consumer acquisition spend", lambda a, b, c: span(uas, UA["c_total"], a, b), USD, "Paid social, Google, referral rewards.")
uerow("c_new", "New activated Passes", lambda a, b, c: span(uas, UA["p_new"], a, b), NUM, "All consumer channels, including free venue QR and checkout.")
uerow("cac_c", "Consumer CAC, blended", lambda a, b, c: f"IFERROR({c}{UER['c_spend']}/{c}{UER['c_new']},0)", USD2, "Consumer spend / new Passes.")
uerow("cac_paid", "Consumer CAC, paid channels only", lambda a, b, c: f"IFERROR(({span(uas, UA['c_meta'], a, b)}+{span(uas, UA['c_tt'], a, b)}+{span(uas, UA['c_rd'], a, b)}+{span(uas, UA['c_gg'], a, b)})/({span(uas, UA['p_meta'], a, b)}+{span(uas, UA['p_tt'], a, b)}+{span(uas, UA['p_rd'], a, b)}+{span(uas, UA['p_gg'], a, b)}),0)", USD2, "Paid spend / Passes from paid channels.")
uerow("cac_b", "Blended CAC per paying customer", lambda a, b, c: f"IFERROR(({c}{UER['m_spend']}+{c}{UER['c_spend']})/{c}{UER['m_new']},0)", USD, "All acquisition spend (both sides) / new merchants, because consumers don't pay.")
uerow("rev", "Revenue", lambda a, b, c: span(pls, PL["rev"], a, b), USD, "P&L.")
uerow("gm", "Gross margin %", lambda a, b, c: f"IFERROR(({c}{UER['rev']}-{span(pls, PL['cogs'], a, b)})/{c}{UER['rev']},0)", PCT, "(Revenue - COGS) / revenue.")
uerow("merch_months", "Merchant-months", lambda a, b, c: span(rvs, RV["merch"], a, b), NUM, "Sum of active merchants per month.")
uerow("arpa", "Revenue per merchant per month (ARPA)", lambda a, b, c: f"IFERROR({c}{UER['rev']}/{c}{UER['merch_months']},0)", USD, "Revenue / merchant-months (issuance fees included).")
uerow("churn", "Blended monthly merchant churn", lambda a, b, c: f"IFERROR((Assumptions!$B${CELL['churn_online'].split('$')[-1]}*{endval(uas, UA['a_online'], b)}+Assumptions!$B${CELL['churn_venue'].split('$')[-1]}*{endval(uas, UA['a_venue'], b)}+Assumptions!$B${CELL['churn_vert'].split('$')[-1]}*{endval(uas, UA['a_vert'], b)})/{endval(uas, UA['a_total'], b)}*{CELL['m_churn']},0)", PCT, "Segment churn weighted by year-end active merchants.")
uerow("ltv", "Merchant LTV (gross profit)", lambda a, b, c: f"IFERROR({c}{UER['arpa']}*{c}{UER['gm']}/{c}{UER['churn']},0)", USD, "ARPA x gross margin / monthly churn.")
uerow("ltv_cac", "LTV : merchant CAC", lambda a, b, c: f"IFERROR({c}{UER['ltv']}/{c}{UER['cac_m']},0)", MULT, "Rule of thumb: 3x or better.")
uerow("ltv_cac_b", "LTV : blended CAC (both sides)", lambda a, b, c: f"IFERROR({c}{UER['ltv']}/{c}{UER['cac_b']},0)", MULT, "The stricter test: consumer acquisition charged to merchants.")
uerow("payback", "CAC payback (months), merchant CAC", lambda a, b, c: f"IFERROR({c}{UER['cac_m']}/({c}{UER['arpa']}*{c}{UER['gm']}),0)", NUM1, "Merchant CAC / monthly gross profit per merchant.")
uerow("payback_b", "CAC payback (months), blended CAC", lambda a, b, c: f"IFERROR({c}{UER['cac_b']}/({c}{UER['arpa']}*{c}{UER['gm']}),0)", NUM1, "Blended CAC / monthly gross profit per merchant.")
uerow("chk", "Completed checks", lambda a, b, c: span(rvs, RV["chk"], a, b), NUM, "Revenue Build.")
uerow("price_chk", "Average per-check fee", lambda a, b, c: f"IFERROR({span(rvs, RV['fees'], a, b)}/{c}{UER['chk']},0)", USD4, "Per-check revenue / checks.")
uerow("cogs_chk", "Variable COGS per check", lambda a, b, c: f"IFERROR(({span(cos, CO['host'], a, b)}-{CELL['host_base']}*12*({b}-{a}+1)+{span(cos, CO['chain'], a, b)}-{span(rvs, RV['passes'], a, b)}*{CELL['l2_tx']}+{span(rvs, RV['fees'], a, b)}*{CELL['pay_pct']})/{c}{UER['chk']},0)", USD4, "Per-check hosting + receipt anchoring + payment processing on the fee.")
uerow("gm_chk", "Gross margin per check", lambda a, b, c: f"IFERROR(({c}{UER['price_chk']}-{c}{UER['cogs_chk']})/{c}{UER['price_chk']},0)", PCT, "(Fee - variable COGS) / fee.")
uerow("gp_chk", "Gross profit per check", lambda a, b, c: f"{c}{UER['price_chk']}-{c}{UER['cogs_chk']}", USD4, "Fee - variable COGS.")

# ------------------------------------------------------------------ Break-even and Funding
BF = wb.create_sheet("Break-even & Funding")
put(BF, "A1", "Break-even and funding", TITLE)
BF.column_dimensions["A"].width = 60
BF.column_dimensions["B"].width = 18
BF.column_dimensions["C"].width = 90
plm = lambda key: f"'P&L'!${mcol(1)}${PL[key]}:${LAST}${PL[key]}"
months_row = f"'P&L'!${mcol(1)}$3:${LAST}$3"
BFR = {}
br = 3


def bfrow(key, label, formula, fmt, how):
    global br
    put(BF, f"A{br}", label)
    put(BF, f"B{br}", formula, fmt=fmt, bold=key in ("be", "ask"), fill=KEY_FILL if key in ("be", "ask") else None)
    put(BF, f"C{br}", how)
    BFR[key] = br
    br += 1


bfrow("be", "Break-even month (first month of positive net income)", f"=IFERROR(INDEX({months_row},1,MATCH(TRUE,INDEX({plm('ni')}>0,0),0)),\"Not within 60 months\")", NUM, "First month where net income > 0.")
bfrow("be_label", "Break-even calendar month", f"=IFERROR(INDEX('P&L'!${mcol(1)}$5:${LAST}$5,1,B{BFR['be']}),\"-\")", None, "Month 1 = Jan 2027.")
bfrow("trough", "Cumulative cash trough (lowest cumulative cash from operations)", f"=MIN({plm('cum_cash')})", USD, "The most cash the company has burned before it turns around.")
bfrow("trough_m", "Trough month", f"=INDEX({months_row},1,MATCH(B{BFR['trough']},{plm('cum_cash')},0))", NUM, "Month of the trough.")
bfrow("peak_burn", "Peak monthly net burn", f"=-MIN({plm('ni')})", USD, "Largest monthly loss.")
bfrow("buffer", "Buffer (peak burn x buffer months)", f"=B{BFR['peak_burn']}*{CELL['buffer_months']}", USD, "Brief: about 6 months of buffer on top of the trough.")
bfrow("need", "Cash needed (trough + buffer)", f"=-B{BFR['trough']}+B{BFR['buffer']}", USD, "")
bfrow("ask", "Funding ask (rounded up)", f"=CEILING(B{BFR['need']},{CELL['round_to']})", USD, "Seed round. Closes in month 1.")
bfrow("min_cash", "Lowest cash balance with the round", f"=B{BFR['ask']}+B{BFR['trough']}", USD, "Should be about the buffer.")
bfrow("y3_arr", "Run-rate ARR at month 36", f"=INDEX('P&L'!${mcol(1)}${PL['k_arr']}:${LAST}${PL['k_arr']},1,36)", USD, "Compare with the midterm SOM of about $2.4M ARR by year 3.")
br += 1
put(BF, f"A{br}", "Use of funds: the trough is split in proportion to gross spending from month 1 to the trough month (revenue funds the rest)", BOLD); br += 1
put(BF, f"A{br}", "Category", HEAD); put(BF, f"B{br}", "Amount", HEAD); put(BF, f"C{br}", "Share of spend", HEAD)
for col in "ABC":
    BF[f"{col}{br}"].fill = HEAD_FILL
br += 1
tm = f"$B${BFR['trough_m']}"


def upto(key):
    return f"SUMPRODUCT(({months_row}<={tm})*{plm(key)})"


UOF = [
    ("Product and engineering (incl. native Pass app)", upto("o_eng")),
    ("Go-to-market: sales, marketing and acquisition", upto("o_sm")),
    ("Security audits and SOC 2", upto("o_sec")),
    ("Legal, compliance and trademark", upto("o_legal")),
    ("G&A, insurance and tools", upto("o_ga")),
    ("Cost of service (COGS)", upto("cogs")),
]
put(BF, f"D{br-1}", "Gross spend to trough", HEAD); BF[f"D{br-1}"].fill = HEAD_FILL
BF.column_dimensions["D"].width = 22
uof_first = br
gross_total = f"SUM(D{uof_first}:D{uof_first + len(UOF) - 1})"
for label, f in UOF:
    put(BF, f"A{br}", label)
    put(BF, f"D{br}", "=" + f, fmt=USD)
    put(BF, f"B{br}", f"=-$B${BFR['trough']}*D{br}/{gross_total}", fmt=USD)
    br += 1
uof_last = br - 1
put(BF, f"A{br}", "Spend to the trough (equals the trough)", BOLD)
put(BF, f"B{br}", f"=SUM(B{uof_first}:B{uof_last})", fmt=USD, bold=True)
uof_total = br
br += 1
put(BF, f"A{br}", "Buffer (runway reserve)")
put(BF, f"B{br}", f"=B{BFR['ask']}-B{uof_total}", fmt=USD)
uof_buffer = br
br += 1
for rrr in list(range(uof_first, uof_last + 1)) + [uof_buffer]:
    put(BF, f"C{rrr}", f"=IFERROR(B{rrr}/$B${BFR['ask']},0)", fmt=PCT)
put(BF, f"A{br}", "Total = funding ask", BOLD)
put(BF, f"B{br}", f"=B{uof_total}+B{uof_buffer}", fmt=USD, bold=True)

# ------------------------------------------------------------------ Charts (native Excel)
CH = wb.create_sheet("Charts")
put(CH, "A1", "Charts (PNG versions for the playbook and deck are in docs/final/charts/)", TITLE)
put(CH, "A3", "Month", bold=True); put(CH, "B3", "Revenue", bold=True); put(CH, "C3", "Total costs", bold=True); put(CH, "D3", "Cumulative cash", bold=True)
for m in range(1, MONTHS + 1):
    c = mcol(m)
    put(CH, f"A{3+m}", m)
    put(CH, f"B{3+m}", f"='P&L'!{c}{PL['rev']}", GREEN, USD)
    put(CH, f"C{3+m}", f"='P&L'!{c}{PL['total_costs']}", GREEN, USD)
    put(CH, f"D{3+m}", f"='P&L'!{c}{PL['cum_cash']}", GREEN, USD)
for col, title, cols, anchor in [("rev", "Revenue vs total costs (monthly)", (2, 3), "F3"), ("cash", "Cumulative cash from operations", (4, 4), "F22")]:
    ch = LineChart()
    ch.title = title
    ch.y_axis.title = "USD"
    ch.x_axis.title = "Month"
    ch.height, ch.width = 9, 18
    data = Reference(CH, min_col=cols[0], max_col=cols[1], min_row=3, max_row=3 + MONTHS)
    ch.add_data(data, titles_from_data=True)
    ch.set_categories(Reference(CH, min_col=1, min_row=4, max_row=3 + MONTHS))
    ch.roundedCorners = False
    ch.legend.overlay = False
    ch.title.overlay = False
    ch.x_axis.delete = False
    ch.y_axis.delete = False
    CH.add_chart(ch, anchor)

for ws in wb.worksheets:
    ws.sheet_view.zoomScale = 90
    for rowc in ws.iter_rows():
        for cell in rowc:
            if cell.font and cell.font.name != FONT:
                cell.font = Font(name=FONT, color=cell.font.color, bold=cell.font.bold, size=cell.font.size)

# order: Assumptions, Revenue Build, User Acquisition, Costs, P&L, Unit Economics, Break-even & Funding, Charts
wb._sheets = [wb["Assumptions"], wb["Revenue Build"], wb["User Acquisition"], wb["Costs"], wb["P&L"], wb["Unit Economics"], wb["Break-even & Funding"], wb["Charts"]]
OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)

# Row map for summarize_pnl.py
(Path(__file__).parent / "rowmap.json").write_text(json.dumps({"PL": PL, "UER": UER, "BFR": BFR, "RV": RV, "UA": UA, "CO": CO, "ANN": ANN, "FIRST": FIRST, "MONTHS": MONTHS, "UOF": [uof_first, uof_last, uof_total, uof_buffer]}, indent=1))
print(f"wrote {OUT}")
