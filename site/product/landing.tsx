import { useState } from "react";
import { ArrowRight, Check, EyeOff, Landmark, Play, ReceiptText, Store } from "lucide-react";
import { DecidWordmark } from "../../src/components/product/brand";
import { Credential } from "../../src/components/product/credential";
import { ISSUANCE_FEE, PLANS, cheapestPlan, monthlyBill, usd } from "../../src/lib/shared/pricing";

/**
 * The prototype's front door: what decID is in one line, how it works in three steps, who pays,
 * and pricing (src/lib/shared/pricing.json, the same numbers as the P&L). One button starts the
 * guided demo; one starts business sign-up.
 */

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function Landing({ onStart, onBusiness }: { onStart: () => void; onBusiness: () => void }) {
  return (
    <div className="bg-white">
      <section className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:pt-16">
        <div>
          <p className="text-ui font-medium text-accent">Reusable age verification</p>
          <h1 className="mt-3 font-display text-[44px] font-bold leading-[1.05] tracking-[-0.03em] text-ink-12 sm:text-[64px]">Prove you’re 21. Nothing else.</h1>
          <p className="mt-5 max-w-xl text-[18px] leading-[28px] text-ink-11">
            Get verified once into decID Pass on your phone. After that, a shop or a venue asks one question and gets one signed answer: yes or no. It never sees your name, birth date, address or ID photo, so it has nothing to leak.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button onClick={onStart} data-testid="start-demo" className="press inline-flex h-12 items-center gap-2 rounded-full bg-ink-12 px-6 text-[16px] font-semibold text-white hover:bg-ink-11">
              <Play size={16} strokeWidth={2} aria-hidden /> Start the 2-minute demo
            </button>
            <button onClick={onBusiness} data-testid="start-business" className="press inline-flex h-12 items-center gap-2 rounded-full bg-ink-3 px-6 text-[16px] font-semibold text-ink-12 hover:bg-ink-4">
              <Store size={16} strokeWidth={2} aria-hidden /> Add decID to your business
            </button>
          </div>
          <p className="mt-4 text-meta text-ink-10">Working prototype. Everything runs in this tab with made-up people and a private test network. Nothing to install.</p>
        </div>
        <div className="mx-auto w-full max-w-[420px]">
          <div className="rounded-[28px] bg-ink-2 p-5 shadow-float">
            <Credential holder="Alex (demo)" ageOver18 ageOver21 issuer="Simulated Identity Office" validUntil={new Date(Date.UTC(2027, 11, 1))} documentRef="7F3A21C9" />
            <div className="mt-4 rounded-[14px] bg-white px-4 py-3 text-ui">
              <p className="text-ink-10">Hopline asks</p>
              <p className="mt-0.5 font-medium text-ink-12">Are you 21 or older?</p>
              <div className="mt-3 flex items-center justify-between border-t border-ink-4 pt-3">
                <span className="text-ink-10">They learn</span>
                <span className="font-medium text-ink-12">Yes</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-ink-10">They don’t see</span>
                <span className="text-right text-ink-12">Name, birth date, address, photo</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-ink-4 bg-ink-1" aria-labelledby="how-title">
        <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6">
          <h2 id="how-title" className="font-display text-h1 font-semibold tracking-[-0.02em]">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              [Landmark, "1. Verify once", "Use the driver’s licence already in Apple or Google Wallet, or a trusted issuer. decID keeps the yes/no answers (18+, 21+), not your birth date."],
              [EyeOff, "2. Tap to answer", "A checkout or a door asks one question. Your phone shows who is asking and what they will and won’t see. You approve with one tap."],
              [ReceiptText, "3. The business gets proof", "A yes or no, a 4-letter match code for the door, and a signed receipt it can show a regulator. No ID data to store or lose."],
            ].map(([Icon, title, body]) => {
              const I = Icon as typeof Landmark;
              return (
                <li key={title as string} className="rounded-lg bg-white p-6 shadow-card">
                  <I size={22} strokeWidth={1.75} className="text-accent" aria-hidden />
                  <h3 className="mt-4 text-lead font-semibold">{title as string}</h3>
                  <p className="mt-2 text-body text-ink-11">{body as string}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]" aria-labelledby="watch-title" data-testid="watch">
        <PromoVideo />
        <div>
          <h2 id="watch-title" className="font-display text-h1 font-semibold tracking-[-0.02em]">See it in 70 seconds</h2>
          <p className="mt-3 text-body text-ink-11">The promo video is recorded from this prototype: a checkout, a club door, a 16-year-old turned away, and a business signing up. AI voiceover, original music, demo data.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="deck/" data-testid="open-deck" className="press inline-flex h-11 items-center gap-2 rounded-full bg-ink-12 px-5 text-[15px] font-semibold text-white hover:bg-ink-11">
              Open the pitch deck <ArrowRight size={16} strokeWidth={2} aria-hidden />
            </a>
            <a href="media/" className="press inline-flex h-11 items-center gap-2 rounded-full bg-ink-3 px-5 text-[15px] font-semibold text-ink-12 hover:bg-ink-4">
              Videos and podcast
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6" aria-labelledby="why-title">
        <h2 id="why-title" className="font-display text-h1 font-semibold tracking-[-0.02em]">Why now</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <figure className="rounded-lg border border-ink-4 p-6">
            <p className="num font-display text-[44px] font-bold leading-none tracking-[-0.02em]">~70,000</p>
            <figcaption className="mt-3 text-body text-ink-11">
              government ID photos were exposed when a support vendor handling Discord’s age appeals was breached.
              <span className="mt-2 block text-meta text-ink-10">Discord, October 2025</span>
            </figcaption>
          </figure>
          <figure className="rounded-lg border border-ink-4 p-6">
            <p className="num font-display text-[44px] font-bold leading-none tracking-[-0.02em]">22–28%</p>
            <figcaption className="mt-3 text-body text-ink-11">
              of people finished a government-ID upload in a 1,635-person field experiment. 99% finished a checkbox.
              <span className="mt-2 block text-meta text-ink-10">Carnegie Mellon CyLab, USENIX Security 2026</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <Pricing onBusiness={onBusiness} />

      <footer className="border-t border-ink-4 bg-ink-1">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-meta text-ink-10 sm:px-6">
          <DecidWordmark />
          <p className="max-w-2xl">Prototype for a USC BUAD 301 project. The issuer is simulated, every person is made up and the network is private to this page. Not audited; it does not verify real identities. Source: github.com/ZacharyTChung/decID</p>
        </div>
      </footer>
    </div>
  );
}

/**
 * The promo video (published next to the prototype at media/ on GitHub Pages). Nothing loads until
 * the visitor presses play, so the prototype stays light and works where the file isn't deployed.
 */
function PromoVideo() {
  const [playing, setPlaying] = useState(false);
  if (playing)
    return (
      <video className="aspect-video w-full rounded-lg bg-ink-12 shadow-float" src="media/decID-promo-1920x1080.mp4" controls autoPlay playsInline data-testid="promo-video">
        <track kind="captions" />
      </video>
    );
  return (
    <button
      onClick={() => setPlaying(true)}
      data-testid="play-promo"
      className="press group relative flex aspect-video w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-lg bg-ink-12 text-white shadow-float"
    >
      <span className="absolute inset-0 bg-[radial-gradient(60%_80%_at_30%_70%,rgba(0,102,204,.45),transparent),radial-gradient(50%_60%_at_85%_20%,rgba(255,62,165,.25),transparent)]" aria-hidden />
      <span className="relative grid size-16 place-items-center rounded-full bg-white text-ink-12 transition-transform group-hover:scale-105">
        <Play size={26} strokeWidth={2} className="translate-x-[2px]" aria-hidden />
      </span>
      <span className="sr-only">Play the promo video: </span>
      <span className="relative font-display text-[22px] font-semibold tracking-[-0.01em] sm:text-[28px]">Prove you’re 21. Nothing else.</span>
      <span className="relative text-meta text-white/70">1:10 · with sound</span>
    </button>
  );
}

/** Pricing: the three plans and the issuance fee, with a monthly estimate for a given volume. */
export function Pricing({ onBusiness, compact }: { onBusiness?: () => void; compact?: boolean }) {
  const [checks, setChecks] = useState(2000);
  const best = cheapestPlan(checks);
  return (
    <section id="pricing" className={cx("border-t border-ink-4", compact ? "" : "bg-ink-1")} aria-labelledby="pricing-title" data-testid="pricing">
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6">
        <h2 id="pricing-title" className="font-display text-h1 font-semibold tracking-[-0.02em]">Pricing</h2>
        <p className="mt-2 max-w-2xl text-body text-ink-11">
          Free for people, always. Businesses pay per completed check, and a one-time {usd(ISSUANCE_FEE, 2)} when their check activates a new Pass, which covers the ID check behind it. No ads: decID doesn’t sell data or attention.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => (
            <article key={p.id} className={cx("flex flex-col rounded-lg bg-white p-6 shadow-card", p.id === best.id && "ring-2 ring-accent")} data-testid={`plan-${p.id}`}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lead font-semibold">{p.name}</h3>
                {p.id === best.id && <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-meta font-medium text-accent">Best at {checks.toLocaleString("en-US")} checks</span>}
              </div>
              <p className="mt-1 text-ui text-ink-10">{p.for}</p>
              <p className="mt-5">
                <span className="num font-display text-[36px] font-bold tracking-[-0.02em]">{usd(p.monthly)}</span>
                <span className="text-ui text-ink-10"> / month</span>
              </p>
              <p className="text-body text-ink-12">
                + <span className="num font-semibold">{usd(p.perCheck, 2)}</span> per check
              </p>
              <ul className="mt-5 space-y-2 text-ui text-ink-11">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check size={15} strokeWidth={2} className="mt-0.5 shrink-0 text-ok" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg bg-white p-5 shadow-card">
          <label htmlFor="price-checks" className="text-ui font-medium">
            Checks a month
          </label>
          <input id="price-checks" type="range" min={100} max={30000} step={100} value={checks} onChange={(e) => setChecks(Number(e.target.value))} className="w-56 accent-[var(--color-accent)]" />
          <span className="num text-ui text-ink-11">{checks.toLocaleString("en-US")}</span>
          <span className="text-ui text-ink-11" data-testid="price-estimate">
            Cheapest: <strong className="font-semibold text-ink-12">{best.name}</strong>, {usd(monthlyBill(best.id, checks), 2)} a month
          </span>
          {onBusiness && (
            <button onClick={onBusiness} className="press ml-auto inline-flex h-10 items-center gap-1.5 rounded-full bg-ink-12 px-5 text-ui font-semibold text-white hover:bg-ink-11">
              Start free in the sandbox <ArrowRight size={15} aria-hidden />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
