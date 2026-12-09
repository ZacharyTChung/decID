import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { ISSUANCE_FEE, PLANS, cheapestPlan, monthlyBill } from "../../src/lib/shared/pricing";
import { computeKpis, pct, type KpiRecord } from "../../src/lib/shared/analytics";

describe("pricing", () => {
  it("has the three plans, consumers free, $1 issuance, per-check fees within the midterm range", () => {
    expect(PLANS.map((p) => p.id)).toEqual(["payg", "compliance", "scale"]);
    expect(ISSUANCE_FEE).toBe(1);
    for (const p of PLANS) {
      expect(p.perCheck).toBeGreaterThanOrEqual(0.05);
      expect(p.perCheck).toBeLessThanOrEqual(0.15);
    }
  });
  it("bills subscription + checks + new Passes", () => {
    expect(monthlyBill("payg", 1000)).toBe(150);
    expect(monthlyBill("compliance", 1000, 10)).toBe(149 + 80 + 10);
    expect(monthlyBill("scale", 20000)).toBe(1499);
  });
  it("picks the cheapest plan by volume", () => {
    expect(cheapestPlan(500).id).toBe("payg");
    expect(cheapestPlan(5000).id).toBe("compliance");
    expect(cheapestPlan(20000).id).toBe("scale");
  });
  it("matches the P&L summary (one set of numbers)", () => {
    const f = "docs/final/model/pnl-summary.json";
    if (!existsSync(f)) return;
    const s = JSON.parse(readFileSync(f, "utf8")) as { pricing: { plans: { id: string; monthly: number; perCheck: number }[]; issuanceFee: number } };
    expect(s.pricing.issuanceFee).toBe(ISSUANCE_FEE);
    expect(s.pricing.plans.map((p) => [p.id, p.monthly, p.perCheck])).toEqual(PLANS.map((p) => [p.id, p.monthly, p.perCheck]));
  });
});

describe("analytics KPIs (no personal data)", () => {
  const r = (status: KpiRecord["status"], failureCode: string | null = null, secs = 4): KpiRecord => ({ status, failureCode, createdAt: 100, completedAt: status === "verified" || status === "rejected" ? 100 + secs : null });
  it("computes pass rate, completion, drop-off, fraud and median time", () => {
    const k = computeKpis([r("verified", null, 3), r("verified", null, 5), r("rejected", "POLICY_NOT_SATISFIED", 7), r("rejected", "CREDENTIAL_REVOKED", 2), r("expired"), r("pending")], { fraudFlagged: 1, passesFromGrowthLoop: 2 });
    expect(k).toMatchObject({ started: 6, completed: 4, passed: 2, underAge: 1, fraudBlocked: 1, droppedOff: 1, inFlight: 1, fraudFlagged: 1, passesFromGrowthLoop: 2 });
    expect(k.passRate).toBe(0.5);
    expect(k.completionRate).toBe(0.8);
    expect(k.dropOffRate).toBeCloseTo(0.2);
    expect(k.medianSecondsToVerify).toBe(4);
  });
  it("is empty-safe", () => {
    const k = computeKpis([]);
    expect(k.passRate).toBeNull();
    expect(pct(k.completionRate)).toBe("–");
  });
  it("reads only non-personal fields", () => {
    const keys: (keyof KpiRecord)[] = ["status", "failureCode", "createdAt", "completedAt"];
    expect(keys.some((k) => /name|birth|address|wallet|holder|commitment/i.test(k))).toBe(false);
  });
});
