import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, Copy, Plug, ShieldCheck, Smartphone, Store, Wine } from "lucide-react";
import { DecidWordmark } from "../../src/components/product/brand";
import type { AgeCheck } from "../../src/components/product/checkout";
import { friendlyReason } from "../../src/lib/shared/policies";
import { ISSUANCE_FEE, PLANS, monthlyBill, usd, type PlanId } from "../../src/lib/shared/pricing";
import type { DecidCloud } from "./cloud";
import { copyText, useCloud } from "./hooks";

/**
 * Merchant self-serve onboarding: name the business, pick a plan (pricing.json, as in the P&L),
 * get a sandbox API key and an integration snippet, add decID to the checkout (a Shopify-style
 * install, simulated), run a test check on the demo phone, then open the dashboard.
 */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
type Step = "details" | "plan" | "key" | "install" | "test";
const STEPS: { id: Step; label: string }[] = [
  { id: "details", label: "Business" },
  { id: "plan", label: "Plan" },
  { id: "key", label: "API key" },
  { id: "install", label: "Checkout" },
  { id: "test", label: "Test check" },
];

export function Onboarding({ cloud, check, onDashboard, onTestStart }: { cloud: DecidCloud; check: AgeCheck; onDashboard: () => void; onTestStart?: () => Promise<void> | void }) {
  useCloud(cloud);
  const account = cloud.account;
  const [step, setStep] = useState<Step>(account ? "test" : "details");
  const [name, setName] = useState(account?.name ?? "Corner Cellar");
  const [kind, setKind] = useState<"online" | "venue">(account?.kind ?? "online");
  const [plan, setPlan] = useState<PlanId>(account?.plan ?? "compliance");
  const [volume, setVolume] = useState(3000);
  const idx = STEPS.findIndex((s) => s.id === step);
  // Sending a test check opens it on the demo phone straight away, as a customer's tap would.
  const [autoOpen, setAutoOpen] = useState(false);
  useEffect(() => {
    if (autoOpen && check.id && check.status === "pending") {
      setAutoOpen(false);
      check.open();
    }
  }, [autoOpen, check]);

  return (
    <div className="min-h-[720px] bg-ink-2 font-sans text-ink-12">
      <header className="flex h-14 items-center justify-between border-b border-ink-4 bg-white px-6">
        <DecidWordmark product="Verify" />
        <span className="text-meta text-ink-10">Sandbox · no real checks are billed</span>
      </header>
      <div className="mx-auto max-w-[760px] px-6 py-8">
        <ol className="flex flex-wrap gap-x-5 gap-y-2 text-ui" aria-label="Sign-up steps">
          {STEPS.map((s, i) => (
            <li key={s.id} className={cx("inline-flex items-center gap-2", i === idx ? "font-medium text-ink-12" : i < idx ? "text-ink-10" : "text-ink-9")} aria-current={i === idx ? "step" : undefined}>
              <span className={cx("grid h-5 w-5 place-items-center rounded-full text-[11px]", i < idx ? "bg-ok text-white" : i === idx ? "bg-accent text-white" : "bg-ink-4 text-ink-10")} aria-hidden>
                {i < idx ? <Check size={11} strokeWidth={2.5} /> : i + 1}
              </span>
              {s.label}
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-lg bg-white p-6 shadow-card sm:p-8">
          {step === "details" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setStep("plan");
              }}
            >
              <h2 className="font-display text-h2 font-semibold">Add decID to your business</h2>
              <p className="mt-1 text-body text-ink-11">Three minutes in the sandbox. No card needed.</p>
              <label htmlFor="biz-name" className="mt-6 block text-ui font-medium">
                Business name
              </label>
              <input id="biz-name" required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 h-11 w-full max-w-md rounded-[10px] border border-ink-6 px-3 text-body" />
              <fieldset className="mt-5">
                <legend className="text-ui font-medium">Where do you check age?</legend>
                <div className="mt-2 grid max-w-md gap-2 sm:grid-cols-2">
                  {(
                    [
                      ["online", "Online store or delivery", Store],
                      ["venue", "Bar, club or venue door", Wine],
                    ] as const
                  ).map(([k, label, Icon]) => (
                    <label key={k} className={cx("flex cursor-pointer items-center gap-2.5 rounded-[10px] border px-3 py-3 text-ui", kind === k ? "border-accent bg-accent-soft" : "border-ink-6")}>
                      <input type="radio" name="biz-kind" value={k} checked={kind === k} onChange={() => setKind(k)} className="accent-[var(--color-accent)]" />
                      <Icon size={16} strokeWidth={1.75} aria-hidden />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Primary type="submit" testId="onb-next-details">
                Continue <ArrowRight size={15} aria-hidden />
              </Primary>
            </form>
          )}

          {step === "plan" && (
            <div>
              <h2 className="font-display text-h2 font-semibold">Choose a plan</h2>
              <p className="mt-1 text-body text-ink-11">
                Your customers never pay. You pay per completed check, plus {usd(ISSUANCE_FEE, 2)} once when your check activates a new Pass. Change plans any time.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Plan">
                {PLANS.map((p) => (
                  <button key={p.id} type="button" role="radio" aria-checked={plan === p.id} data-testid={`onb-plan-${p.id}`} onClick={() => setPlan(p.id)} className={cx("rounded-[12px] border p-4 text-left", plan === p.id ? "border-accent ring-1 ring-accent" : "border-ink-6 hover:border-ink-8")}>
                    <span className="block text-ui font-semibold">{p.name}</span>
                    <span className="mt-2 block text-body">
                      <span className="num font-semibold">{usd(p.monthly)}</span>
                      <span className="text-ink-10">/mo</span> + <span className="num font-semibold">{usd(p.perCheck, 2)}</span>
                      <span className="text-ink-10">/check</span>
                    </span>
                    <span className="mt-1 block text-meta text-ink-10">{p.for}</span>
                  </button>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-3 text-ui">
                <label htmlFor="onb-volume" className="font-medium">
                  Expected checks a month
                </label>
                <input id="onb-volume" type="number" min={0} step={100} value={volume} onChange={(e) => setVolume(Math.max(0, Number(e.target.value) || 0))} className="h-9 w-28 rounded-[8px] border border-ink-6 px-2 text-right" />
                <span className="text-ink-11" data-testid="onb-estimate">
                  ≈ {usd(monthlyBill(plan, volume), 2)} a month on {PLANS.find((p) => p.id === plan)!.name}
                </span>
              </div>
              <Primary
                testId="onb-next-plan"
                onClick={() => {
                  cloud.onboard(name, kind, plan);
                  setStep("key");
                }}
              >
                Create sandbox account <ArrowRight size={15} aria-hidden />
              </Primary>
            </div>
          )}

          {step === "key" && account && <KeyStep apiKey={account.apiKey} onNext={() => setStep("install")} />}

          {step === "install" && account && <InstallStep name={account.name} kind={account.kind} onNext={() => setStep("test")} />}

          {step === "test" && account && (
            <div>
              <h2 className="font-display text-h2 font-semibold">Run a test check</h2>
              <p className="mt-1 text-body text-ink-11">This is what your customer sees. The demo phone answers as Alex (made-up, 36).</p>
              {!check.id || check.status === "expired" ? (
                <Primary
                  testId="onb-run-test"
                  onClick={async () => {
                    await onTestStart?.();
                    setAutoOpen(true);
                    check.start("test-1");
                  }}
                >
                  <Smartphone size={15} aria-hidden /> Send a test check to the demo phone
                </Primary>
              ) : check.status === "pending" || check.status === "processing" ? (
                <div className="mt-6 rounded-[12px] bg-ink-2 p-5" aria-live="polite">
                  <p className="flex items-center gap-2 text-body font-medium">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-[1.75px] border-ink-12 border-t-transparent" aria-hidden /> Waiting for the customer’s phone…
                  </p>
                  <button type="button" onClick={check.open} className="press mt-4 inline-flex h-10 items-center gap-2 rounded-full border border-ink-6 bg-white px-4 text-ui font-medium" data-testid="onb-open-phone">
                    <Smartphone size={15} aria-hidden /> Open on the demo phone
                  </button>
                </div>
              ) : (
                <div className={cx("mt-6 rounded-[12px] p-5", check.status === "verified" ? "bg-ok-soft" : "bg-bad-soft")} data-testid="onb-test-result" aria-live="polite">
                  <p className="text-body font-semibold">{check.status === "verified" ? `Test check passed · match code ${check.matchCode}` : `Test check refused: ${friendlyReason(check.failureCode)}`}</p>
                  {check.received !== undefined && (
                    <pre className="mt-3 overflow-x-auto rounded-[10px] bg-white p-3 font-mono text-meta text-ink-11" aria-label={`What ${account.name} received`}>
                      {JSON.stringify(check.received, null, 2)}
                    </pre>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Primary inline testId="onb-dashboard" onClick={onDashboard}>
                      See it in your dashboard <ArrowRight size={15} aria-hidden />
                    </Primary>
                    <button
                      type="button"
                      onClick={async () => {
                        await onTestStart?.();
                        setAutoOpen(true);
                        check.start(`test-${Date.now() % 10000}`);
                      }}
                      className="press inline-flex h-10 items-center rounded-full bg-white px-4 text-ui font-medium"
                    >
                      Run another
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <p className="mt-4 flex items-start gap-2 text-meta text-ink-10">
          <ShieldCheck size={14} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden />
          Sandbox keys start with dk_test_ and only work against this demo. decID never sends you a customer’s name, birth date or ID.
        </p>
      </div>
    </div>
  );
}

function Primary({ children, onClick, type = "button", testId, inline }: { children: ReactNode; onClick?: () => void; type?: "button" | "submit"; testId?: string; inline?: boolean }) {
  return (
    <button type={type} onClick={onClick} data-testid={testId} className={cx("press inline-flex h-11 items-center gap-2 rounded-full bg-ink-12 px-5 text-body font-semibold text-white hover:bg-ink-11", !inline && "mt-7")}>
      {children}
    </button>
  );
}

function CopyButton({ text, label, testId }: { text: string; label: string; testId?: string }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  return (
    <button
      type="button"
      data-testid={testId}
      onClick={async () => {
        setState((await copyText(text)) ? "ok" : "fail");
        setTimeout(() => setState("idle"), 2000);
      }}
      className="press inline-flex h-8 items-center gap-1.5 rounded-full bg-ink-3 px-3 text-meta font-medium hover:bg-ink-4"
    >
      {state === "ok" ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />}
      {state === "ok" ? "Copied" : state === "fail" ? "Select and copy" : label}
    </button>
  );
}

function KeyStep({ apiKey, onNext }: { apiKey: string; onNext: () => void }) {
  const [lang, setLang] = useState<"node" | "curl">("node");
  const node = `import { DecidVerify } from "@decid/verify";

const decid = new DecidVerify({ apiKey: process.env.DECID_KEY });

// At checkout: ask one question.
const check = await decid.createVerification({ policy: "age_over_21", reference: order.id });
// Send the customer to check.walletUrl (or show check.qr), then:
const result = await decid.getVerification(check.id);
if (result.result?.ageOver21) fulfil(order); // plus result.receipt for your records`;
  const curl = `curl https://api.decid.example/api/v1/verifications \\
  -H "authorization: Bearer ${apiKey}" \\
  -H "content-type: application/json" \\
  -d '{"policy":"age_over_21","reference":"order-1001"}'`;
  return (
    <div>
      <h2 className="font-display text-h2 font-semibold">Your sandbox key</h2>
      <p className="mt-1 text-body text-ink-11">Keep it on your server. It can create checks and read their answers, nothing else.</p>
      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-[10px] bg-ink-2 px-4 py-3">
        <code className="min-w-0 flex-1 break-all font-mono text-ui" data-testid="onb-api-key">
          {apiKey}
        </code>
        <CopyButton text={apiKey} label="Copy key" testId="onb-copy-key" />
      </div>
      <div className="mt-6 flex items-center justify-between gap-3">
        <div role="tablist" aria-label="Snippet language" className="inline-flex rounded-[10px] bg-ink-3 p-[2px] text-ui">
          {(["node", "curl"] as const).map((l) => (
            <button key={l} role="tab" aria-selected={lang === l} onClick={() => setLang(l)} className={cx("h-8 rounded-[8px] px-3", lang === l ? "bg-white font-medium shadow-[0_1px_3px_rgb(0_0_0/0.12)]" : "text-ink-11")}>
              {l === "node" ? "Node.js" : "cURL"}
            </button>
          ))}
        </div>
        <CopyButton text={lang === "node" ? node : curl} label="Copy snippet" testId="onb-copy-snippet" />
      </div>
      <pre className="mt-3 overflow-x-auto rounded-[10px] bg-ink-12 p-4 font-mono text-meta leading-5 text-white" data-testid="onb-snippet" tabIndex={0} aria-label="Integration snippet">
        {lang === "node" ? node : curl}
      </pre>
      <p className="mt-2 text-meta text-ink-10">The same calls as decID’s SDK and OpenAPI description (docs/openapi.json in the repo).</p>
      <Primary testId="onb-next-key" onClick={onNext}>
        Next: add decID to your checkout <ArrowRight size={15} aria-hidden />
      </Primary>
    </div>
  );
}

function InstallStep({ name, kind, onNext }: { name: string; kind: "online" | "venue"; onNext: () => void }) {
  const [platform, setPlatform] = useState<"shopify" | "woo" | "custom">();
  const [installed, setInstalled] = useState(false);
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "your-store";
  if (kind === "venue") {
    return (
      <div>
        <h2 className="font-display text-h2 font-semibold">Set up your door</h2>
        <p className="mt-1 text-body text-ink-11">Open the door screen on any tablet at the entrance. Guests scan its code with decID Pass; guests without a Pass get one from the same code and skip the ID line next time.</p>
        <div className="mt-5 rounded-[12px] border border-ink-6 p-4 text-ui">
          <p className="font-medium">Door screen link</p>
          <code className="mt-1 block break-all font-mono text-meta text-ink-11">https://door.decid.example/{slug}</code>
        </div>
        <Primary testId="onb-next-install" onClick={onNext}>
          Next: run a test check <ArrowRight size={15} aria-hidden />
        </Primary>
      </div>
    );
  }
  return (
    <div>
      <h2 className="font-display text-h2 font-semibold">Add decID to your checkout</h2>
      <p className="mt-1 text-body text-ink-11">Install the app on your store, or use the API from the last step.</p>
      {!platform && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {(
            [
              ["shopify", "Shopify", "App install, one click"],
              ["woo", "WooCommerce", "Plugin, one click"],
              ["custom", "Custom site", "Use the API snippet"],
            ] as const
          ).map(([id, label, detail]) => (
            <button key={id} type="button" data-testid={`onb-platform-${id}`} onClick={() => (id === "custom" ? onNext() : setPlatform(id))} className="rounded-[12px] border border-ink-6 p-4 text-left hover:border-ink-8">
              <Plug size={18} strokeWidth={1.75} className="text-accent" aria-hidden />
              <span className="mt-2 block text-ui font-semibold">{label}</span>
              <span className="block text-meta text-ink-10">{detail}</span>
            </button>
          ))}
        </div>
      )}
      {platform && !installed && (
        <div className="mt-5 overflow-hidden rounded-[12px] border border-ink-6" data-testid="onb-permissions">
          <div className="border-b border-ink-4 bg-ink-1 px-4 py-2 text-meta text-ink-10">
            {platform === "shopify" ? `${slug}.myshopify.example/admin` : `${slug}.example/wp-admin`} · simulated store admin
          </div>
          <div className="p-5">
            <p className="text-body font-semibold">Install decID Age Check on {name}?</p>
            <div className="mt-4 grid gap-4 text-ui sm:grid-cols-2">
              <div>
                <p className="font-medium">It will be able to</p>
                <ul className="mt-1.5 space-y-1 text-ink-11">
                  <li>Add a “Verify age with decID” step to checkout</li>
                  <li>Read order numbers, to label receipts</li>
                  <li>Hold orders with 21+ products until verified</li>
                </ul>
              </div>
              <div>
                <p className="font-medium">It won’t be able to</p>
                <ul className="mt-1.5 space-y-1 text-ink-11">
                  <li>Read customer names, emails or addresses</li>
                  <li>See payment details</li>
                  <li>Store any ID data</li>
                </ul>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <Primary inline testId="onb-install" onClick={() => setInstalled(true)}>
                Install app
              </Primary>
              <button type="button" onClick={() => setPlatform(undefined)} className="press h-11 rounded-full px-4 text-ui font-medium text-accent">
                Back
              </button>
            </div>
          </div>
        </div>
      )}
      {installed && (
        <div className="mt-5 rounded-[12px] bg-ok-soft p-5" data-testid="onb-installed">
          <p className="flex items-center gap-2 text-body font-semibold">
            <Check size={18} strokeWidth={2.25} aria-hidden /> Installed on {platform === "shopify" ? `${slug}.myshopify.example` : `${slug}.example`}
          </p>
          <p className="mt-1 text-ui text-ink-11">Products tagged 21+ now ask for decID at checkout. Everything else checks out as before.</p>
          <Primary testId="onb-next-install" onClick={onNext}>
            Next: run a test check <ArrowRight size={15} aria-hidden />
          </Primary>
        </div>
      )}
    </div>
  );
}
