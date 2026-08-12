"use client";

import { useCallback, useEffect, useState } from "react";
import { PlanPicker } from "@/components/PlanPicker";
import { ReferralCard } from "@/components/ReferralCard";

interface BillingState {
  plan: string;
  subscribed: boolean;
  allowed: boolean;
}

const PLAN_LABEL: Record<string, string> = { starter: "Starter", pro: "Pro", agency: "Agency" };
const PLAN_LINE: Record<string, string> = {
  starter: "$29/month · 1 site · biweekly re-crawls · 200 pages",
  pro: "$99/month · 5 sites · weekly re-crawls · 1,000 pages per site",
  agency: "$249/month · 25 sites · weekly re-crawls · 5,000 pages per site",
};

export default function BillingPage() {
  const [state, setState] = useState<BillingState | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/billing/state");
    if (res.ok) setState(await res.json());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function openPortal() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          window.location.href = data.url;
          return;
        }
      }
    } catch {
      /* stay on page */
    }
    setBusy(false);
  }

  return (
    <div className="pt-10">
      <h1 className="text-[26px] font-semibold tracking-[-0.02em]">Billing</h1>
      <p className="mt-1 text-sm text-muted">Your plan, invoices, and payment details.</p>

      {state === null ? (
        <p className="mt-16 text-center text-sm text-faint">Loading...</p>
      ) : state.subscribed ? (
        <div className="card mt-8 max-w-xl p-6">
          <div className="flex items-center gap-2.5">
            <span className="chip border-accent/50 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Active
            </span>
            <h2 className="text-[17px] font-semibold">{PLAN_LABEL[state.plan] ?? state.plan} plan</h2>
          </div>
          <p className="mt-2 text-sm text-muted">{PLAN_LINE[state.plan]}</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Upgrades, downgrades, cancellation, invoices, and card changes all live in the secure Stripe
            portal.
          </p>
          <button onClick={openPortal} disabled={busy} className="btn btn-primary mt-5">
            {busy ? "Opening..." : "Manage subscription"}
          </button>
        </div>
      ) : (
        <div className="mt-12">
          <PlanPicker heading="Pick your plan" />
        </div>
      )}

      {state !== null && <ReferralCard />}
    </div>
  );
}
