import pricing from "./pricing.json";

/**
 * decID pricing (src/lib/shared/pricing.json). The same file feeds the P&L model
 * (docs/final/model/build_pnl.py), so the prototype's pricing page and the financials can't drift.
 * Consumers never pay; businesses pay per completed check, optionally with a monthly plan, plus a
 * one-time issuance fee when their check creates a new Pass.
 */

export type PlanId = "payg" | "compliance" | "scale";
export interface Plan {
  id: PlanId;
  name: string;
  monthly: number;
  perCheck: number;
  for: string;
  features: string[];
}

export const PLANS = pricing.plans as Plan[];
export const ISSUANCE_FEE: number = pricing.issuanceFee;
export const CONSUMER_PRICE: number = pricing.consumerPrice;

export const planById = (id: PlanId): Plan => {
  const p = PLANS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown plan ${id}`);
  return p;
};

/** A business's monthly bill: subscription + completed checks + new Passes its checks created. */
export function monthlyBill(id: PlanId, checks: number, newPasses = 0): number {
  const p = planById(id);
  return Math.round((p.monthly + p.perCheck * Math.max(0, checks) + ISSUANCE_FEE * Math.max(0, newPasses)) * 100) / 100;
}

/** The cheapest plan for a monthly volume (issuance fees are the same on every plan). */
export function cheapestPlan(checks: number): Plan {
  return PLANS.reduce((best, p) => (monthlyBill(p.id, checks) < monthlyBill(best.id, checks) ? p : best));
}

export const usd = (n: number, digits = n % 1 === 0 ? 0 : 2) => `$${n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
