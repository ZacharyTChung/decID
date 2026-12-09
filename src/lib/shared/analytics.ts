/**
 * Business KPIs computed from a merchant's check records only (the same non-personal fields the
 * dashboard lists). No names, birth dates, wallet addresses or Pass identifiers are read, so the
 * analytics keep decID's "no personal data" promise. Used by the hosted prototype's Analytics page.
 */

export interface KpiRecord {
  status: "pending" | "processing" | "verified" | "rejected" | "expired";
  failureCode: string | null;
  createdAt: number;
  completedAt: number | null;
}

export interface Kpis {
  started: number;
  completed: number;
  passed: number;
  underAge: number;
  /** Refused for a reason other than age: forged, borrowed, revoked, replayed… */
  fraudBlocked: number;
  /** Requests nobody answered before they expired, or that the customer cancelled. */
  droppedOff: number;
  inFlight: number;
  /** passed / completed */
  passRate: number | null;
  /** completed / (completed + droppedOff) */
  completionRate: number | null;
  dropOffRate: number | null;
  /** Median seconds from the business's request to the customer's answer. */
  medianSecondsToVerify: number | null;
  /** Fraud signals raised on the business's checks (for example a Pass handed back). */
  fraudFlagged: number;
  /** New Passes attributed to this business's invites (growth loop, counted without identity). */
  passesFromGrowthLoop: number;
}

const median = (xs: number[]): number | null => {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const ratio = (a: number, b: number): number | null => (b > 0 ? a / b : null);

export function computeKpis(records: KpiRecord[], opts: { fraudFlagged?: number; passesFromGrowthLoop?: number } = {}): Kpis {
  const done = records.filter((r) => r.status === "verified" || r.status === "rejected");
  const passed = done.filter((r) => r.status === "verified").length;
  const underAge = done.filter((r) => r.failureCode === "POLICY_NOT_SATISFIED").length;
  const fraudBlocked = done.filter((r) => r.status === "rejected" && r.failureCode !== "POLICY_NOT_SATISFIED" && r.failureCode !== "USER_NOT_VERIFIED").length;
  const droppedOff = records.filter((r) => r.status === "expired").length;
  const inFlight = records.filter((r) => r.status === "pending" || r.status === "processing").length;
  return {
    started: records.length,
    completed: done.length,
    passed,
    underAge,
    fraudBlocked,
    droppedOff,
    inFlight,
    passRate: ratio(passed, done.length),
    completionRate: ratio(done.length, done.length + droppedOff),
    dropOffRate: ratio(droppedOff, done.length + droppedOff),
    medianSecondsToVerify: median(done.filter((r) => r.completedAt !== null).map((r) => Math.max(0, r.completedAt! - r.createdAt))),
    fraudFlagged: opts.fraudFlagged ?? 0,
    passesFromGrowthLoop: opts.passesFromGrowthLoop ?? 0,
  };
}

export const pct = (x: number | null) => (x === null ? "–" : `${Math.round(x * 1000) / 10}%`);
