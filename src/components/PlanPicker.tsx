"use client";

import { useState } from "react";

// In-app plan selection: three cards that go straight to Stripe Checkout.
// Display data mirrors PLAN_PRICING/PLAN_LIMITS (kept inline because the
// plans module is server-only).
const TIERS = [
  {
    plan: "starter",
    name: "Starter",
    price: "$29",
    line: "1 site · biweekly re-crawls · 200 pages",
    highlight: false,
  },
  {
    plan: "pro",
    name: "Pro",
    price: "$99",
    line: "5 sites · weekly re-crawls · 1,000 pages per site",
    highlight: true,
  },
  {
    plan: "agency",
    name: "Agency",
    price: "$249",
    line: "25 sites · weekly re-crawls · 5,000 pages per site",
    highlight: false,
  },
];

export function PlanPicker({ heading = "Choose your plan" }: { heading?: string }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function choose(plan: string) {
    if (busy) return;
    setBusy(plan);
    setError("");
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error ?? "Could not start checkout. Try again.");
    } catch {
      setError("Could not start checkout. Try again.");
    }
    setBusy(null);
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="text-center text-[22px] font-semibold tracking-[-0.02em]">{heading}</h2>
      <p className="mt-1.5 text-center text-sm text-muted">
        Every plan includes the full engine: crawling, AI review, content edits, and the review queue.
      </p>
      <div className="mt-8 grid gap-3 md:grid-cols-3">
        {TIERS.map((t) => (
          <div key={t.plan} className={`card flex flex-col p-5 ${t.highlight ? "border-accent/60" : ""}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold">{t.name}</h3>
              {t.highlight && <span className="chip border-accent/50 text-accent">Popular</span>}
            </div>
            <p className="mt-2">
              <span className="num text-2xl font-semibold tracking-tight">{t.price}</span>
              <span className="ml-1 text-sm text-faint">/month</span>
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{t.line}</p>
            <button
              onClick={() => choose(t.plan)}
              disabled={busy !== null}
              className={`btn mt-5 w-full justify-center ${t.highlight ? "btn-primary" : "btn-ghost"}`}
            >
              {busy === t.plan ? "One moment..." : `Choose ${t.name}`}
            </button>
          </div>
        ))}
      </div>
      {error && <p className="mt-4 text-center text-sm text-bad">{error}</p>}
      <p className="mt-5 text-center text-[13px] text-faint">
        Cancel anytime · 14-day money-back on your first payment
      </p>
    </div>
  );
}
