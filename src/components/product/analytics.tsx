"use client";

import { ShieldCheck } from "lucide-react";
import { pct, type Kpis } from "../../lib/shared/analytics";
import { usd } from "../../lib/shared/pricing";
import { KpiStrip, Panel } from "./dashboard";

/**
 * The business dashboard's Analytics page: the go-to-market KPIs (checks, pass rate, completion and
 * drop-off, median time to verify, fraud caught, Passes from the growth loop) and this month's bill.
 * Everything is computed from the check records alone (shared/analytics.ts); nothing personal.
 */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface AnalyticsData {
  kpis: Kpis;
  plan?: { name: string; monthly: number; perCheck: number };
  /** New Passes this business's checks activated (billed at the issuance fee). */
  newPasses?: number;
  issuanceFee?: number;
}

function Bar({ label, n, of, tone = "accent", testId }: { label: string; n: number; of: number; tone?: "accent" | "ok" | "bad" | "muted"; testId?: string }) {
  const w = of > 0 ? Math.max(2, Math.round((n / of) * 100)) : 0;
  return (
    <div className="grid grid-cols-[150px_minmax(0,1fr)_56px] items-center gap-3 text-ui" data-testid={testId}>
      <span className="text-ink-11">{label}</span>
      <span className="h-2.5 overflow-hidden rounded-full bg-ink-3" aria-hidden>
        <span className={cx("block h-full rounded-full", tone === "ok" ? "bg-ok" : tone === "bad" ? "bg-bad" : tone === "muted" ? "bg-ink-7" : "bg-accent")} style={{ width: `${w}%` }} />
      </span>
      <span className="num text-right font-medium text-ink-12">{n}</span>
    </div>
  );
}

export function AnalyticsPage({ data }: { data: AnalyticsData }) {
  const k = data.kpis;
  const median = k.medianSecondsToVerify === null ? "–" : k.medianSecondsToVerify < 60 ? `${Math.round(k.medianSecondsToVerify)} s` : `${(k.medianSecondsToVerify / 60).toFixed(1)} min`;
  const bill = data.plan ? data.plan.monthly + data.plan.perCheck * k.completed + (data.issuanceFee ?? 0) * (data.newPasses ?? 0) : null;
  return (
    <div className="space-y-6">
      <KpiStrip
        items={[
          { label: "Checks completed", value: <span data-testid="kpi-completed">{k.completed}</span>, hint: `${k.started} started` },
          { label: "Pass rate", value: <span data-testid="kpi-pass-rate">{pct(k.passRate)}</span>, hint: "Passed / completed" },
          { label: "Completion", value: <span data-testid="kpi-completion">{pct(k.completionRate)}</span>, hint: `Drop-off ${pct(k.dropOffRate)}` },
          { label: "Median time to verify", value: <span data-testid="kpi-median">{median}</span>, hint: "Request to answer" },
        ]}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Funnel" description="Every request you created, and where it ended.">
          <div className="space-y-2.5" aria-label="Verification funnel">
            <Bar label="Requests started" n={k.started} of={k.started} />
            <Bar label="Answered" n={k.completed} of={k.started} />
            <Bar label="Passed (21 or older)" n={k.passed} of={k.started} tone="ok" />
            <Bar label="Dropped off" n={k.droppedOff} of={k.started} tone="muted" testId="kpi-dropoff" />
            {k.inFlight > 0 && <Bar label="Waiting now" n={k.inFlight} of={k.started} tone="muted" />}
          </div>
          <p className="mt-4 text-meta text-ink-10">Drop-off counts requests nobody answered before they expired, or that the customer cancelled. ID-upload checks lose far more customers at this step.</p>
        </Panel>
        <Panel title="Fraud caught" description="Refusals that weren’t about age, plus signals on admitted guests.">
          <div className="space-y-2.5">
            <Bar label="Blocked" n={k.fraudBlocked} of={Math.max(k.completed, 1)} tone="bad" testId="kpi-fraud" />
            <Bar label="Under 21, refused" n={k.underAge} of={Math.max(k.completed, 1)} tone="muted" />
            <Bar label="Fraud signals raised" n={k.fraudFlagged} of={Math.max(k.completed, 1)} tone="bad" />
          </div>
          <p className="mt-4 text-meta text-ink-10">Blocked means forged, borrowed, revoked or replayed Passes. Details are on the Risk page, each with its signed receipt.</p>
        </Panel>
        <Panel title="Growth" description="Passes your venue brought to decID.">
          <p className="num font-display text-h1 font-semibold" data-testid="kpi-growth">
            {k.passesFromGrowthLoop}
          </p>
          <p className="mt-1 text-ui text-ink-10">New Passes from “Skip the ID line” invites shared after a check at your door. Counted by a random invite code, never by who invited whom.</p>
        </Panel>
        {data.plan && bill !== null && (
          <Panel title="This month’s bill" description={`${data.plan.name} plan`}>
            <p className="num font-display text-h1 font-semibold" data-testid="bill-estimate">
              {usd(bill, 2)}
            </p>
            <p className="mt-1 text-ui text-ink-10">
              {usd(data.plan.monthly)} a month + {k.completed} check{k.completed === 1 ? "" : "s"} × {usd(data.plan.perCheck, 2)}
              {data.newPasses ? ` + ${data.newPasses} new Pass${data.newPasses === 1 ? "" : "es"} × ${usd(data.issuanceFee ?? 0, 2)}` : ""}. Sandbox checks are free; this shows what live checks would cost.
            </p>
          </Panel>
        )}
      </div>
      <p className="flex items-start gap-2 text-meta text-ink-10">
        <ShieldCheck size={14} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden />
        Computed from your check records only: status, outcome code and timestamps. No names, birth dates, wallet addresses or Pass identifiers are read, and decID uses no tracking cookies.
      </p>
    </div>
  );
}
