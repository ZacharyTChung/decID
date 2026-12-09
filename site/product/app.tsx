import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import QRCode from "qrcode";
import { ArrowRight, Check, Hand, HeartPulse, LayoutGrid, ShoppingBag, Stethoscope, Store, UserPlus } from "lucide-react";
import { DecidWordmark } from "../../src/components/product/brand";
import { ConsentSheet, Group, LargeTitle, PhoneButton, PhoneFrame, Row, ShareResult, SheetNotice } from "../../src/components/product/pass";
import { BrowserFrame, HOPLINE, NEON_HALL, brandFor, type MerchantBrand } from "../../src/components/product/merchant";
import { HoplineCheckout, type AgeCheck } from "../../src/components/product/checkout";
import { NeonHallDoor } from "../../src/components/product/door";
import { VerifyDashboard, type CheckDetail, type CheckRow, type DashboardPage } from "../../src/components/product/verify-dashboard";
import { AddIdFlow, SAMPLE_PEOPLE, WalletHome } from "../../src/components/product/wallet";
import type { CheckStatus } from "../../src/components/product/dashboard";
import { friendlyReason } from "../../src/lib/shared/policies";
import { decodeDisclosure } from "../../src/lib/shared/sd-jwt";
import { HEALTH_FACTS, HEALTH_FACT_NAMES, type HealthCheckResult, type HealthFact } from "../../src/lib/shared/health";
import type { PlanId } from "../../src/lib/shared/pricing";
import { DecidCloud, MERCHANTS, type MerchantId, type MerchantView, type Outcome, type Person, SessionError } from "./cloud";
import { InviteSheet } from "./growth";
import { useCloud, useTick } from "./hooks";
import { Landing } from "./landing";
import { Onboarding } from "./onboarding";

/**
 * decID, the hosted prototype. A landing page, then one guided demo in two parts:
 *   as a customer (get a Pass, check out at Hopline, get into Neon Hall, see a refusal), then
 *   as a business (sign up with a plan and a sandbox key, run a test check, read the KPIs).
 * A business's website (left, in a browser frame) and a phone running decID Pass (right) both talk
 * to DecidCloud (./cloud.ts), which runs decID's real issuance, registry contracts, verifier and
 * receipt code in this tab. Design: docs/DESIGN.md.
 */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const describe = (e: unknown) => (e instanceof Error ? e.message : String(e));
const brandOf = (id: MerchantId): MerchantBrand => (id === "hopline" ? HOPLINE : id === "neonhall" ? NEON_HALL : brandFor("sandbox", MERCHANTS.sandbox.name, MERCHANTS.sandbox.kind));
const brandByMerchantName = (name: string): MerchantBrand => (name === HOPLINE.name ? HOPLINE : name === NEON_HALL.name ? NEON_HALL : brandOf("sandbox"));

type View = "home" | "demo";
type Scene = "shop" | "door" | "business" | "dashboard" | "health";
const LAKESIDE: MerchantBrand = { id: "lakeside", name: "Lakeside College", domain: "lakeside.example", kind: "online" };
type PhoneScreen = { k: "home" } | { k: "health"; id: string } | { k: "health-result"; id: string; result: HealthCheckResult } | { k: "add"; back?: PhoneScreen } | { k: "request"; id: string } | { k: "result"; id: string; outcome: Outcome } | { k: "invite" };
/** Plans the two demo businesses are on (for their Analytics bill). */
const DEMO_PLANS: Record<"hopline" | "neonhall", PlanId> = { hopline: "compliance", neonhall: "scale" };

const ISSUE_STEPS = [
  { id: "applying", label: "Send details to the issuer", detail: "Only the issuer sees them." },
  { id: "issuing", label: "Receive your credential", detail: "Signed by the issuer, kept on this phone." },
  { id: "activating", label: "Activate", detail: "A random code goes on the public registry." },
];

const ID_STEPS = [
  { id: "asking-wallet", label: "Ask your wallet", detail: "It shares only “over 18” and “over 21”." },
  { id: "checking-id", label: "Check the state’s signature", detail: "And that this answer was made on your phone, for this request." },
  { id: "issuing", label: "Receive your Pass", detail: "Signed by decID’s issuer, kept on this phone." },
  { id: "activating", label: "Activate", detail: "A random code goes on the public registry." },
];

const SCENES: { id: Scene; label: string; short: string; icon: typeof ShoppingBag; url: string }[] = [
  { id: "shop", label: "Online checkout", short: "Checkout", icon: ShoppingBag, url: "hopline.example/checkout" },
  { id: "door", label: "Venue entry", short: "Venue", icon: Hand, url: "neonhall.example/door" },
  { id: "business", label: "Business sign-up", short: "Sign-up", icon: Store, url: "dashboard.decid.example/signup" },
  { id: "dashboard", label: "Business dashboard", short: "Dashboard", icon: LayoutGrid, url: "dashboard.decid.example" },
  { id: "health", label: "Health check", short: "Health", icon: HeartPulse, url: "lakeside.example/health-clearance" },
];

function readHash(): { view: View; scene?: Scene; pricing?: boolean } {
  const h = typeof location === "undefined" ? "" : location.hash.replace(/^#/, "");
  if (h === "demo") return { view: "demo", scene: "shop" };
  if (h === "business" || h === "signup") return { view: "demo", scene: "business" };
  if (h === "dashboard") return { view: "demo", scene: "dashboard" };
  if (h === "door") return { view: "demo", scene: "door" };
  if (h === "pricing") return { view: "home", pricing: true };
  return { view: "home" };
}
function writeHash(h: string) {
  try {
    history.replaceState(null, "", h ? `#${h}` : location.pathname + location.search);
  } catch {
    /* sandboxed frames may refuse; the page still works */
  }
}

// ================================================================ shell

function App() {
  const initial = useMemo(readHash, []);
  const [cloud, setCloud] = useState<DecidCloud>();
  const [bootError, setBootError] = useState<string>();
  const [view, setView] = useState<View>(initial.view);
  const [activeId, setActiveId] = useState<string>();
  const [screen, setScreen] = useState<PhoneScreen>({ k: "home" });
  const [scene, setScene] = useState<Scene>(initial.scene ?? "shop");
  const [mobile, setMobile] = useState<"site" | "phone">("site");
  const [dash, setDash] = useState<{ merchant: MerchantId; page: DashboardPage; key: number }>({ merchant: "neonhall", page: "overview", key: 0 });
  const [sawKpis, setSawKpis] = useState(false);
  const [creating, setCreating] = useState<string>();
  const [healthOn, setHealthOn] = useState(false);
  useCloud(cloud);

  useEffect(() => {
    DecidCloud.create()
      .then(setCloud)
      .catch((e) => setBootError(describe(e)));
  }, []);
  useEffect(() => {
    if (initial.pricing) setTimeout(() => document.getElementById("pricing")?.scrollIntoView(), 50);
  }, [initial.pricing]);
  // Links like #demo, #business, #dashboard and #pricing work while the page is open, too.
  useEffect(() => {
    const onHash = () => {
      const h = readHash();
      setView(h.view);
      if (h.scene) setScene(h.scene);
      if (h.pricing) setTimeout(() => document.getElementById("pricing")?.scrollIntoView(), 50);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const openOnPhone = useCallback((id: string) => {
    setScreen({ k: "request", id });
    setMobile("phone");
  }, []);
  const go = useCallback((s: Scene) => {
    setView("demo");
    setScene(s);
    setMobile("site");
    if (s === "health") setHealthOn(true);
    writeHash(s === "shop" ? "demo" : s === "business" ? "business" : s === "dashboard" ? "dashboard" : s === "door" ? "door" : "demo");
    window.scrollTo?.(0, 0);
  }, []);
  const openDashboard = useCallback(
    (merchant: MerchantId, page: DashboardPage) => {
      setDash((d) => ({ merchant, page, key: d.key + 1 }));
      if (merchant === "sandbox" && page === "analytics") setSawKpis(true);
      go("dashboard");
    },
    [go],
  );
  const onDashPage = useCallback((m: MerchantId, p: DashboardPage) => {
    if (m === "sandbox" && p === "analytics") setSawKpis(true);
  }, []);
  const home = () => {
    setView("home");
    writeHash("");
    window.scrollTo?.(0, 0);
  };
  /** One tap to a demo person: creates them through the real issuer if they don't exist yet. */
  const quickPerson = useCallback(
    async (key: "alex" | "sam") => {
      if (!cloud) return;
      const sample = SAMPLE_PEOPLE[key];
      const existing = cloud.people.find((p) => p.label === sample.label && p.status === "Active");
      if (existing) return setActiveId(existing.id);
      setCreating(sample.label);
      setScreen({ k: "home" });
      try {
        const p = await cloud.getVerified(sample.label, { dateOfBirth: sample.dateOfBirth, country: sample.country }, () => undefined);
        setActiveId(p.id);
      } finally {
        setCreating(undefined);
      }
    },
    [cloud],
  );

  if (view === "home") {
    return (
      <div className="min-h-dvh bg-white font-sans text-ink-12">
        <header className="sticky top-0 z-30 border-b border-ink-4 bg-white/85 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
            <DecidWordmark />
            <nav aria-label="Site" className="flex items-center gap-1 text-ui">
              <a href="#pricing" onClick={(e) => (e.preventDefault(), document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" }))} className="hidden h-9 items-center rounded-full px-3 text-ink-11 hover:bg-ink-2 sm:inline-flex">
                Pricing
              </a>
              <button onClick={() => go("business")} className="hidden h-9 items-center rounded-full px-3 text-ink-11 hover:bg-ink-2 sm:inline-flex">
                For businesses
              </button>
              <button onClick={() => go("shop")} className="press inline-flex h-9 items-center rounded-full bg-ink-12 px-4 font-medium text-white hover:bg-ink-11">
                Try the demo
              </button>
            </nav>
          </div>
        </header>
        <main>
          <Landing onStart={() => go("shop")} onBusiness={() => go("business")} />
        </main>
      </div>
    );
  }

  if (!cloud) return <Boot error={bootError} />;
  const active = cloud.people.find((p) => p.id === activeId);
  const url = SCENES.find((s) => s.id === scene)!.url;

  return (
    <div className="min-h-dvh bg-ink-2 font-sans text-ink-12">
      <header className="bg-ink-2/80">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-6 gap-y-3 px-4 pb-2 pt-5 sm:px-6">
          <button onClick={home} className="flex items-baseline gap-2.5" title="Back to the decID home page">
            <DecidWordmark />
            <span className="text-meta text-ink-10">Prototype</span>
          </button>
          <nav aria-label="Scenario" className="inline-flex max-w-full overflow-x-auto rounded-[10px] bg-ink-4 p-[2px]">
            {SCENES.map(({ id, label, short, icon: Icon }) => (
              <button
                key={id}
                onClick={() => (id === "dashboard" ? openDashboard(cloud.account && dash.merchant === "sandbox" ? "sandbox" : dash.merchant, "overview") : go(id))}
                aria-current={scene === id ? "page" : undefined}
                aria-label={label}
                className={cx("inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[8px] px-2.5 text-ui transition-colors sm:gap-2 sm:px-3", scene === id ? "bg-white font-medium text-ink-12 shadow-[0_1px_3px_rgb(0_0_0/0.12)]" : "text-ink-11 hover:text-ink-12", id === "health" && "border-l border-ink-6/0")}
              >
                <Icon size={15} strokeWidth={1.75} aria-hidden />
                <span className="hidden md:inline">{label}</span>
                <span className="md:hidden">{short}</span>
              </button>
            ))}
          </nav>
          <p className="ml-auto hidden max-w-xs text-meta text-ink-10 xl:block">Made-up people, a simulated ID issuer and a private test network, all in this tab. Reload to start over.</p>
        </div>
        <Walkthrough
          cloud={cloud}
          sawKpis={sawKpis}
          creating={creating}
          onStep={(id) => {
            if (id === "pass") {
              setMobile("phone");
              if (!cloud.people.length) setScreen({ k: "add" });
            } else if (id === "shop") go("shop");
            else if (id === "door") go("door");
            else if (id === "minor") {
              go("door");
              void quickPerson("sam");
            } else if (id === "signup" || id === "test") go("business");
            else if (id === "kpis") openDashboard(cloud.account ? "sandbox" : "neonhall", "analytics");
          }}
        />
      </header>

      <div className="sticky top-0 z-30 bg-ink-2/90 px-4 py-2 backdrop-blur-xl lg:hidden">
        <div role="tablist" aria-label="View" className="grid grid-cols-2 rounded-[10px] bg-ink-4 p-[2px]">
          {(["site", "phone"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={mobile === v} onClick={() => setMobile(v)} className={cx("h-8 rounded-[8px] text-ui transition-colors", mobile === v ? "bg-white font-medium text-ink-12 shadow-[0_1px_3px_rgb(0_0_0/0.12)]" : "text-ink-11")}>
              {v === "site" ? "Website" : "Phone"}
            </button>
          ))}
        </div>
      </div>

      <main className="mx-auto grid max-w-[1440px] items-start gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_392px]">
        <section className={cx("min-w-0", mobile === "phone" && "hidden lg:block")} aria-label="Business website">
          <BrowserFrame url={url}>
            {scene === "shop" && <Shop cloud={cloud} openOnPhone={openOnPhone} />}
            {scene === "door" && <Door cloud={cloud} openOnPhone={openOnPhone} />}
            {scene === "business" && <Business cloud={cloud} openOnPhone={openOnPhone} onDashboard={() => openDashboard("sandbox", "analytics")} onTestStart={() => quickPerson("alex")} />}
            {scene === "health" && (
              <HealthDesk
                cloud={cloud}
                onAsk={(id) => {
                  setScreen({ k: "health", id });
                  setMobile("phone");
                }}
              />
            )}
            {scene === "dashboard" && <Dashboard key={dash.key} cloud={cloud} initialMerchant={dash.merchant} initialPage={dash.page} onPage={onDashPage} onSignUp={() => go("business")} />}
          </BrowserFrame>
        </section>
        <section className={cx("min-w-0 lg:sticky lg:top-6", mobile === "site" && "hidden lg:block")} aria-label="Phone">
          <PhoneFrame>
            <PassApp cloud={cloud} active={active} setActive={setActiveId} screen={screen} setScreen={setScreen} creating={creating} healthOn={healthOn || !!active?.health} onQuickAlex={() => void quickPerson("alex")} onBackToSite={() => setMobile("site")} />
          </PhoneFrame>
        </section>
      </main>

      <footer className="mx-auto max-w-[1440px] px-4 pb-10 text-meta text-ink-10 sm:px-6">Prototype. Demo data only: the issuer is simulated, the people are made up and the network is private to this page. Not audited; it does not verify real identities. Source: github.com/ZacharyTChung/decID</footer>
    </div>
  );
}

function Boot({ error }: { error?: string }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-ink-2 px-4 font-sans text-ink-12">
      <div className="max-w-sm">
        <DecidWordmark />
        {error ? (
          <div className="mt-6" role="alert">
            <p className="text-body font-medium">decID couldn’t start in this browser.</p>
            <p className="mt-1 text-ui text-ink-10">{error}. It needs a recent Chrome, Edge, Safari or Firefox.</p>
          </div>
        ) : (
          <div className="mt-6 flex items-center gap-3 text-ui text-ink-10" role="status">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-[1.75px] border-ink-12 border-t-transparent" aria-hidden />
            Starting decID in this tab: deploying the registry to a private test network…
          </div>
        )}
      </div>
    </div>
  );
}

type StepId = "pass" | "shop" | "door" | "minor" | "signup" | "test" | "kpis";

function Walkthrough({ cloud, sawKpis, creating, onStep }: { cloud: DecidCloud; sawKpis: boolean; creating?: string; onStep: (id: StepId) => void }) {
  const hop = cloud.list("hopline");
  const door = cloud.list("neonhall");
  const sandbox = cloud.list("sandbox");
  const steps: { id: StepId; part: 1 | 2; label: string; hint: string; done: boolean }[] = [
    { id: "pass", part: 1, label: "Get Alex’s Pass", hint: "On the phone, tap “Add your ID”, then “Use Alex’s demo ID”.", done: cloud.people.some((p) => p.claims.ageOver21 === true) },
    { id: "shop", part: 1, label: "Buy beer at Hopline", hint: "Tap “Verify age with decID”, open it on the demo phone and share.", done: hop.some((s) => s.status === "verified") },
    { id: "door", part: 1, label: "Get into Neon Hall", hint: "Tap “Scan with the demo phone”, share, and compare the two codes.", done: door.some((s) => s.status === "verified") },
    { id: "minor", part: 1, label: "Try Sam, who is 16", hint: creating === "Sam" ? "Creating Sam’s demo Pass…" : "Click this step to switch the phone to Sam, then scan the door again.", done: [...hop, ...door].some((s) => s.failureCode === "POLICY_NOT_SATISFIED") },
    { id: "signup", part: 2, label: "Sign up your business", hint: "Name it, pick a plan and get a sandbox API key.", done: !!cloud.account },
    { id: "test", part: 2, label: "Run a test check", hint: "Send a test check to the demo phone and share it.", done: sandbox.some((s) => s.status === "verified") },
    { id: "kpis", part: 2, label: "Read your KPIs", hint: "Open the dashboard’s Analytics page: pass rate, drop-off, fraud, cost.", done: sawKpis },
  ];
  const next = steps.find((s) => !s.done);
  const n = next ? steps.indexOf(next) + 1 : steps.length;
  const stepButton = (s: (typeof steps)[number], i: number) => (
    <li key={s.id} className="shrink-0">
      <button onClick={() => onStep(s.id)} data-tour={s.id} data-done={s.done || undefined} className={cx("inline-flex items-center gap-2 py-1", s === next ? "font-medium text-ink-12" : s.done ? "text-ink-10" : "text-ink-9 hover:text-ink-12")}>
        <span className={cx("grid h-[18px] w-[18px] place-items-center rounded-full text-[11px]", s.done ? "bg-ok text-white" : s === next ? "bg-accent text-white" : "bg-ink-4 text-ink-10")} aria-hidden>
          {s.done ? <Check size={11} strokeWidth={2.5} /> : i + 1}
        </span>
        {s.label}
        <span className="sr-only">{s.done ? " (done)" : s === next ? " (next)" : ""}</span>
      </button>
    </li>
  );
  return (
    <nav aria-label="Walkthrough" className="mx-auto max-w-[1440px] px-4 sm:px-6">
      <div className="hidden flex-wrap items-center gap-x-8 gap-y-1 py-2 text-ui md:flex">
        {([1, 2] as const).map((part) => (
          <div key={part} className="flex items-center gap-4">
            <span className="text-meta font-medium uppercase tracking-[0.06em] text-ink-9">{part === 1 ? "As a customer" : "As a business"}</span>
            <ol className="flex flex-wrap gap-x-4">{steps.map((s, i) => (s.part === part ? stepButton(s, i) : null))}</ol>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3 py-2 md:hidden" data-testid="tour-compact">
        <span className="text-ui">
          <span className="text-ink-10">{next ? `Step ${n} of ${steps.length}: ` : "All steps done. "}</span>
          <span className="font-medium">{next?.label ?? "Explore freely"}</span>
        </span>
        {next && (
          <button onClick={() => onStep(next.id)} className="press ml-auto inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-ink-12 px-3 text-ui font-medium text-white">
            Go <ArrowRight size={14} aria-hidden />
          </button>
        )}
      </div>
      <p className="pb-1 text-meta text-ink-10" data-testid="tour-hint" aria-live="polite">
        {next ? next.hint : "That’s the whole product. Try the busy night and the tamper tests on Neon Hall’s dashboard, or the Health check."}
      </p>
    </nav>
  );
}

// ================================================================ decID Pass (phone)

const ISSUER = "Simulated Identity Office";

function PassApp({ cloud, active, setActive, screen, setScreen, creating, healthOn, onQuickAlex, onBackToSite }: { cloud: DecidCloud; active?: Person; setActive: (id: string) => void; screen: PhoneScreen; setScreen: (s: PhoneScreen) => void; creating?: string; healthOn: boolean; onQuickAlex: () => void; onBackToSite: () => void }) {
  const [step, setStep] = useState<string>();
  const [error, setError] = useState<string>();
  const [flow, setFlow] = useState<"form" | "id">("form");

  if (creating) {
    return (
      <div className="pb-10" role="status">
        <LargeTitle title="Verifying" subtitle={`${creating}’s demo Pass, from the simulated ID office`} />
        <p className="flex items-center gap-3 px-6 pt-2 text-ui text-ink-10">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-[1.75px] border-ink-12 border-t-transparent" aria-hidden />
          Issuing and activating on the registry…
        </p>
      </div>
    );
  }

  const submitForm = async (label: string, form: { dateOfBirth: string; country: string }) => {
    setError(undefined);
    setFlow("form");
    try {
      setStep("applying");
      await new Promise((r) => setTimeout(r, 300));
      const p = await cloud.getVerified(label, { dateOfBirth: form.dateOfBirth, country: form.country }, setStep);
      setActive(p.id);
      setScreen(screen.k === "add" && screen.back ? screen.back : { k: "home" });
    } catch (e) {
      setError(describe(e));
    } finally {
      setStep(undefined);
    }
  };

  if (screen.k === "add") {
    const hasAlex = cloud.people.some((p) => p.label === "Alex" && p.status === "Active");
    return (
      <AddIdFlow
        key={cloud.people.length}
        issuerName={ISSUER}
        steps={flow === "id" ? ID_STEPS : ISSUE_STEPS}
        quickStart={hasAlex ? undefined : { label: "Use Alex’s demo ID", detail: "Alex is made up (36). A simulated ID office verifies him once.", onClick: () => void submitForm("Alex", SAMPLE_PEOPLE.alex) }}
        governmentId={{
          browserSupport: false,
          realIssuers: [],
          testIds: true,
          onUseWallet: () => undefined,
          onUseTestWallet: async (label, birthDate) => {
            setError(undefined);
            setFlow("id");
            try {
              const { person } = await cloud.getVerifiedWithId(label, birthDate, setStep);
              setActive(person.id);
              setScreen(screen.back ?? { k: "home" });
            } catch (e) {
              setError(describe(e));
            } finally {
              setStep(undefined);
            }
          },
        }}
        step={step}
        error={error}
        canGoBack={cloud.people.length > 0 || !!screen.back}
        onBack={() => setScreen(screen.back ?? { k: "home" })}
        onSubmit={(label, form) => void submitForm(label, form)}
      />
    );
  }
  if (screen.k === "health-result") {
    const c = cloud.healthCheck(screen.id);
    const r = screen.result;
    return (
      <ShareResult
        ok={r.ok && r.answer === true}
        merchant={LAKESIDE}
        item={c.label}
        reason={r.ok ? `${c.label}: not on record` : "Could not be verified"}
        doneLabel="Back to Lakeside College"
        onDone={() => {
          setScreen({ k: "home" });
          onBackToSite();
        }}
      />
    );
  }
  if (screen.k === "result") {
    const req = cloud.walletRequest(screen.id);
    const m = brandOf(req.merchant.id);
    const ok = screen.outcome.status === "verified";
    return (
      <ShareResult
        ok={ok}
        merchant={m}
        item="21 or older"
        matchCode={screen.outcome.matchCode}
        reason={friendlyReason(screen.outcome.failureCode)}
        doneLabel={`Back to ${m.name}`}
        extra={
          ok && req.merchant.id === "neonhall" && active ? (
            <button type="button" onClick={() => setScreen({ k: "invite" })} data-testid="invite-open" className="press mt-4 flex w-full items-center gap-3 rounded-[14px] bg-white px-4 py-3 text-left shadow-card">
              <UserPlus size={20} strokeWidth={1.75} className="text-accent" aria-hidden />
              <span>
                <span className="block text-[16px] font-semibold text-ink-12">Bring friends, skip the ID line</span>
                <span className="block text-ui text-ink-10">Share an invite. No names in it.</span>
              </span>
            </button>
          ) : undefined
        }
        onDone={() => {
          setScreen({ k: "home" });
          onBackToSite();
        }}
      />
    );
  }
  const b = active?.holder.bundle;
  const beenToNeonHall = !!active?.history.some((h) => h.merchant === NEON_HALL.name && h.outcome === "verified");
  return (
    <>
      <WalletHome
        people={cloud.people.map((p) => ({ id: p.id, label: p.status === "Active" ? p.label : `${p.label} (revoked)` }))}
        activeId={active?.id}
        onSwitch={setActive}
        onAdd={() => setScreen({ k: "add" })}
        card={
          active && b
            ? {
                holder: active.label,
                ageOver18: active.claims.ageOver18 === true,
                ageOver21: active.claims.ageOver21 === true,
                issuer: active.issuerName.startsWith("Simulated") ? ISSUER : active.issuerName,
                validUntil: new Date(b.authorization.expiresAt * 1000),
                reference: b.commitment.slice(2, 10).toUpperCase(),
                status: active.status,
              }
            : undefined
        }
        activity={(active?.history ?? []).map((h) => {
          const m = brandByMerchantName(h.merchant);
          return {
            merchantId: m.id,
            merchantName: h.merchant,
            detail: `${h.outcome === "verified" ? "Shared “21 or older”" : friendlyReason(h.failureCode)} · ${new Date(h.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`,
            matchCode: h.matchCode,
          };
        })}
        tech={active && b ? { deviceKey: active.holder.wallet.address, registryEntry: b.commitment, hiddenClaims: b.disclosures.length } : undefined}
        onRevoke={active ? () => cloud.revoke(active) : undefined}
        unlock={active ? { enabled: !!active.unlock, available: true, simulated: true, onEnable: async () => cloud.enableUnlock(active) } : undefined}
        notice={
          active && (
            <>
              {beenToNeonHall && active.status === "Active" && (
                <Group title="Invite friends" className="mt-6" footer="Friends get their own Pass and skip the ID line next time.">
                  <Row icon={<UserPlus size={18} strokeWidth={1.75} />} label="Skip the ID line together" detail="Share a Neon Hall invite" chevron onClick={() => setScreen({ k: "invite" })} />
                </Group>
              )}
              {healthOn && <HealthRecordRow cloud={cloud} person={active} />}
            </>
          )
        }
      />
      {!active && cloud.people.length === 0 && screen.k === "home" && (
        <div className="px-4 pb-8">
          <PhoneButton variant="secondary" onClick={onQuickAlex} testId="quick-alex-home">
            Or skip ahead: use Alex’s demo ID
          </PhoneButton>
        </div>
      )}
      {screen.k === "invite" && active && <InviteSheet cloud={cloud} person={active} onClose={() => setScreen({ k: "home" })} />}
      {screen.k === "health" && <HealthRequest cloud={cloud} id={screen.id} person={active} onClose={() => setScreen({ k: "home" })} onAnswered={(result) => setScreen({ k: "health-result", id: screen.id, result })} />}
      {screen.k === "request" && <Request cloud={cloud} id={screen.id} person={active} onAdd={() => setScreen({ k: "add", back: screen })} onClose={() => setScreen({ k: "home" })} onAnswered={(o) => setScreen({ k: "result", id: screen.id, outcome: o })} />}
    </>
  );
}

// ================================================================ decID Health (synthetic, under "More demos")

function HealthRecordRow({ cloud, person }: { cloud: DecidCloud; person: Person }) {
  const [busy, setBusy] = useState(false);
  return (
    <Group title="Health record" className="mt-6" footer={person.health ? "Each fact is shared one at a time, only when you approve. Demo data." : "A clinic signs your record once; you share single facts, never the record."}>
      {person.health ? (
        <Row icon={<Stethoscope size={18} strokeWidth={1.75} />} label="Riverside Clinic (demo)" detail={`${HEALTH_FACT_NAMES.length} facts: ${HEALTH_FACT_NAMES.map((f) => HEALTH_FACTS[f].label.toLowerCase()).join(", ")}`} />
      ) : (
        <Row
          icon={<Stethoscope size={18} strokeWidth={1.75} />}
          label={busy ? "Adding…" : "Add a health record"}
          detail="From a demo clinic"
          onClick={async () => {
            setBusy(true);
            await cloud.addHealthRecord(person);
            setBusy(false);
          }}
        />
      )}
    </Group>
  );
}

function HealthRequest({ cloud, id, person, onClose, onAnswered }: { cloud: DecidCloud; id: string; person?: Person; onClose: () => void; onAnswered: (r: HealthCheckResult) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const c = cloud.healthCheck(id);
  if (c.result) return <SheetNotice onClose={onClose} title="Already answered" body="Each request can be answered once." />;
  if (!person?.health) {
    return (
      <SheetNotice onClose={onClose} merchant={LAKESIDE} title={`Lakeside College asks: ${c.question}`} body={person ? "Add a health record to answer. A clinic signs it once; you share single facts." : "Add your ID first (the walkthrough’s first step), then a health record."}>
        {person && (
          <PhoneButton testId="add-health" onClick={() => void cloud.addHealthRecord(person)}>
            Add a health record (demo clinic)
          </PhoneButton>
        )}
      </SheetNotice>
    );
  }
  const own = person.health.disclosures.map(decodeDisclosure).find((d) => d.name === c.fact)?.value === true;
  return (
    <ConsentSheet
      merchant={LAKESIDE}
      item={c.label}
      answer={own}
      expiresIn={300}
      purpose="Lakeside College has to confirm this before move-in. It asks one question, not for your health record."
      notShared="Your health record, other vaccinations, test results, diagnoses, dates, your name and your birth date."
      footnote="Lakeside keeps the yes/no answer. Your clinic isn’t told where you shared it."
      busy={busy}
      error={error}
      onCancel={onClose}
      onShare={async () => {
        setBusy(true);
        setError(undefined);
        try {
          onAnswered(await cloud.shareHealth(person, id));
        } catch (e) {
          setError(describe(e));
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}

/** Lakeside College's health office: asks one health question before move-in. */
function HealthDesk({ cloud, onAsk }: { cloud: DecidCloud; onAsk: (id: string) => void }) {
  useCloud(cloud);
  const [fact, setFact] = useState<HealthFact>("measlesImmune");
  const [id, setId] = useState<string>();
  const c = id ? cloud.healthCheck(id) : undefined;
  const r = c?.result;
  return (
    <div className="min-h-[640px] bg-white px-8 py-8">
      <p className="mb-5 inline-flex rounded-full bg-ink-3 px-3 py-1 text-meta text-ink-11">More demos · beyond age checks, a later vertical</p>
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-[#0f4c3a] text-white">
          <HeartPulse size={20} aria-hidden />
        </span>
        <div>
          <p className="text-ui text-ink-10">Lakeside College · Student Health</p>
          <h2 className="font-display text-h2 font-semibold">Move-in health clearance</h2>
        </div>
      </div>
      <p className="mt-5 max-w-xl text-body text-ink-11">Before move-in we need one yes/no answer from your clinic’s record. With decID you share just that answer. We never see or store your health record.</p>
      <label className="mt-6 block max-w-md text-ui font-medium" htmlFor="health-fact">
        What we need to confirm
      </label>
      <select id="health-fact" value={fact} onChange={(e) => setFact(e.target.value as HealthFact)} className="mt-1.5 h-10 w-full max-w-md rounded-[10px] border border-ink-6 bg-white px-3 text-body">
        {HEALTH_FACT_NAMES.map((f) => (
          <option key={f} value={f}>
            {HEALTH_FACTS[f].label}
          </option>
        ))}
      </select>
      <div className="mt-5">
        <button
          type="button"
          data-testid="health-ask"
          onClick={() => {
            const nid = cloud.createHealthCheck(fact);
            setId(nid);
            onAsk(nid);
          }}
          className="press inline-flex h-11 items-center gap-2 rounded-full bg-[#0f4c3a] px-5 text-body font-semibold text-white hover:bg-[#0c3d2e]"
        >
          Confirm with decID
        </button>
      </div>
      {c && (
        <div className={cx("mt-8 max-w-xl rounded-lg px-5 py-4", !r ? "bg-ink-2" : r.ok && r.answer ? "bg-ok-soft" : "bg-bad-soft")} data-testid="health-status" aria-live="polite">
          <p className="text-body font-semibold">{!r ? "Waiting for the student’s phone…" : r.ok ? (r.answer ? `${c.label}: confirmed` : `${c.label}: not on record`) : `Could not be verified (${r.reason})`}</p>
          {r && (
            <pre className="mt-3 overflow-x-auto rounded-[10px] bg-white p-3 font-mono text-meta text-ink-11" aria-label="What Lakeside received">
              {JSON.stringify({ question: c.fact, answer: r.ok ? r.answer : null, verified: r.ok, issuer: "Riverside Clinic (demo)" }, null, 2)}
            </pre>
          )}
        </div>
      )}
      <p className="mt-8 max-w-xl text-meta text-ink-10">Demo data. Real health data has legal duties (for example HIPAA in the US); this shows the data flow only.</p>
    </div>
  );
}

function Request({ cloud, id, person, onAdd, onClose, onAnswered }: { cloud: DecidCloud; id: string; person?: Person; onAdd: () => void; onClose: () => void; onAnswered: (o: Outcome) => void }) {
  useTick();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  let req: ReturnType<DecidCloud["walletRequest"]>;
  try {
    req = cloud.walletRequest(id);
  } catch (e) {
    return <SheetNotice onClose={onClose} title="Request not found" body={describe(e)} />;
  }
  const m = brandOf(req.merchant.id);
  if (req.status !== "pending") return <SheetNotice onClose={onClose} title={req.status === "expired" ? "This request expired" : "Already answered"} body={req.status === "expired" ? `Ask ${m.name} for a new one.` : "Each request can be answered once."} />;
  if (!person) {
    return (
      <SheetNotice onClose={onClose} title={`${m.name} asks if you’re 21 or older`} body="Add your ID to answer. It takes a few seconds, and you only do it once." merchant={m}>
        <PhoneButton onClick={onAdd}>Add your ID</PhoneButton>
      </SheetNotice>
    );
  }
  return (
    <ConsentSheet
      merchant={m}
      item="21 or older"
      answer={person.claims.ageOver21 === true}
      revoked={person.status !== "Active"}
      expiresIn={Math.max(0, req.expiresAt - cloud.now())}
      unlock={{ enabled: !!person.unlock, required: req.requireUnlock, onEnable: () => cloud.enableUnlock(person) }}
      busy={busy}
      error={error}
      onCancel={onClose}
      onShare={async () => {
        setBusy(true);
        setError(undefined);
        try {
          onAnswered(await cloud.share(person, id));
        } catch (e) {
          setError(e instanceof SessionError ? e.message : describe(e));
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}

// ================================================================ business side

/** A business's age check, backed by the in-page decID (the Next app backs the same UI over HTTP). */
function useAgeCheck(cloud: DecidCloud, merchant: MerchantId, openOnPhone: (id: string) => void, withQr = false): AgeCheck {
  const [id, setId] = useState<string>();
  const [view, setView] = useState<MerchantView>();
  const [qrSvg, setQr] = useState<string>();
  const [requireUnlock, setRequireUnlock] = useState(false);
  const version = useCloud(cloud);
  const tick = useTick();
  useEffect(() => {
    if (!id) return setView(undefined);
    let live = true;
    void cloud.getSession(merchant, id).then((v) => live && setView(v));
    return () => {
      live = false;
    };
  }, [cloud, merchant, id, version, tick]);
  useEffect(() => {
    if (!id || !withQr) return setQr(undefined);
    void QRCode.toString(`decid://request/${id}`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0E0B12", light: "#FFFFFF" } }).then(setQr);
  }, [id, withQr]);
  const start = useCallback((reference: string) => setId(cloud.createSession(merchant, "age_over_21", reference, { requireUnlock }).id), [cloud, merchant, requireUnlock]);
  // Cancelling an unanswered request counts as drop-off in the business's analytics.
  const reset = useCallback(() => {
    setId((cur) => {
      if (cur) cloud.cancelSession(merchant, cur);
      return undefined;
    });
  }, [cloud, merchant]);
  const v = view?.id === id ? view : undefined;
  const done = v && (v.status === "verified" || v.status === "rejected");
  return {
    id,
    status: v?.status,
    failureCode: v?.failureCode,
    matchCode: v?.matchCode,
    issuerName: v?.issuer?.name,
    userVerified: v?.userVerified,
    risk: v?.risk,
    ...(withQr ? { requireUnlock, setRequireUnlock } : {}),
    received: done ? { result: v.result, issuer: v.issuer, userVerified: v.userVerified, risk: v.risk.map((r) => r.title), receipt: v.receipt ? { valid: v.receipt.valid, policy: v.receipt.payload.policy, outcome: v.receipt.payload.outcome, seq: v.receipt.payload.seq } : null } : undefined,
    qrSvg,
    start,
    reset,
    open: () => id && openOnPhone(id),
  };
}

function Shop({ cloud, openOnPhone }: { cloud: DecidCloud; openOnPhone: (id: string) => void }) {
  return <HoplineCheckout check={useAgeCheck(cloud, "hopline", openOnPhone)} />;
}

function Door({ cloud, openOnPhone }: { cloud: DecidCloud; openOnPhone: (id: string) => void }) {
  return <NeonHallDoor check={useAgeCheck(cloud, "neonhall", openOnPhone, true)} />;
}

function Business({ cloud, openOnPhone, onDashboard, onTestStart }: { cloud: DecidCloud; openOnPhone: (id: string) => void; onDashboard: () => void; onTestStart: () => Promise<void> }) {
  return <Onboarding cloud={cloud} check={useAgeCheck(cloud, "sandbox", openOnPhone)} onDashboard={onDashboard} onTestStart={onTestStart} />;
}

const NIGHT_GUESTS = 12;
const toRow = (v: MerchantView): CheckRow => ({ id: v.id, reference: v.reference, status: v.status as CheckStatus, failureCode: v.failureCode, matchCode: v.matchCode, issuerName: v.issuer?.name ?? null, createdAt: v.createdAt, completedAt: v.completedAt });

function Dashboard({ cloud, initialMerchant, initialPage, onPage, onSignUp }: { cloud: DecidCloud; initialMerchant: MerchantId; initialPage: DashboardPage; onPage: (m: MerchantId, p: DashboardPage) => void; onSignUp: () => void }) {
  const [merchant, setMerchant] = useState<MerchantId>(initialMerchant === "sandbox" && !cloud.account ? "neonhall" : initialMerchant);
  const [chain, setChain] = useState<Awaited<ReturnType<DecidCloud["receiptChain"]>>>();
  const [night, setNight] = useState<{ done: number; total: number; lines: string[] } | null>(null);
  const version = useCloud(cloud);
  const tick = useTick(5000);
  useEffect(() => {
    let live = true;
    void cloud.receiptChain(merchant).then((c) => live && setChain(c));
    return () => {
      live = false;
    };
  }, [cloud, merchant, version]);
  useEffect(() => {
    onPage(merchant, initialPage);
  }, [merchant, initialPage, onPage]);
  const checks = useMemo(() => cloud.list(merchant).filter((r) => r.status !== "pending").map(toRow), [cloud, merchant, version, tick]);
  const tampered = cloud.tamperedReceipt;
  const plan = merchant === "sandbox" ? (cloud.account?.plan ?? "payg") : DEMO_PLANS[merchant];
  const bill = cloud.bill(merchant, plan);
  const merchants = [NEON_HALL, HOPLINE, ...(cloud.account ? [brandOf("sandbox")] : [])];
  const accountMenu: ReactNode = cloud.account ? null : (
    <button type="button" onClick={onSignUp} className="mt-3 inline-flex items-center gap-1 text-meta font-medium text-accent">
      Add your own business <ArrowRight size={12} aria-hidden />
    </button>
  );
  return (
    <VerifyDashboard
      merchant={brandOf(merchant)}
      merchants={merchants}
      onMerchant={(id) => setMerchant(id as MerchantId)}
      keyHint={merchant === "sandbox" && cloud.account ? `${cloud.account.apiKey.slice(0, 8)}••••${cloud.account.apiKey.slice(-4)}` : `dk_test_••••${merchant === "hopline" ? "h7Qa" : "n2Xe"}`}
      accountMenu={accountMenu}
      stats={cloud.stats(merchant)}
      checks={checks}
      chain={chain}
      storedFields={cloud.storedFields()}
      now={cloud.now()}
      receiptKeyId={cloud.receiptKid}
      initialPage={initialPage}
      analytics={{ kpis: cloud.analytics(merchant), plan: bill.plan, newPasses: bill.newPasses, issuanceFee: bill.issuanceFee }}
      loadCheck={async (id): Promise<CheckDetail> => {
        const v = await cloud.getSession(merchant, id);
        return { ...toRow(v), answer: v.result ? Object.values(v.result)[0]! : null, verifyMs: v.verifyMs, receipt: v.receipt ? { valid: v.receipt.valid, payload: v.receipt.payload as unknown as Record<string, unknown> } : null };
      }}
      receipts={cloud.receiptRows(merchant).map((r) => ({ seq: r.seq, hash: r.hash, prev: r.prev, outcome: r.body ? (r.body.outcome === "satisfied" ? "21 or older" : friendlyReason(r.body.failureCode)) : "Unreadable", signedAt: r.body?.iat ?? null }))}
      risk={cloud.risk(merchant)}
      assistant={{ ask: (q) => cloud.ask(merchant, q) }}
      integrity={{ tampered: tampered && tampered.merchantId === merchant ? { kind: tampered.kind, seq: tampered.seq } : null, tamper: (kind) => void cloud.tamper(merchant, kind), undo: () => cloud.undoTamper() }}
      simulate={
        merchant === "neonhall"
          ? {
              label: "Simulate a busy night",
              description: `${NIGHT_GUESTS} synthetic guests through the real flow, then trouble: two walk-aways, a Pass handed back, three fake Passes, a borrowed credential and a Pass reported lost.`,
              progress: night,
              run: () => {
                setNight({ done: 0, total: NIGHT_GUESTS + 8, lines: [] });
                void cloud.simulateNight(NIGHT_GUESTS, (done, total, line) => setNight((n) => ({ done, total, lines: [...(n?.lines ?? []), line] })));
              },
            }
          : undefined
      }
    />
  );
}

// ================================================================ start

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
