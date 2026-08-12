"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Pricing tier button: signed-in users go straight to Stripe Checkout;
// signed-out users go to signup carrying the plan, and AuthForm resumes
// checkout after the account exists. Falls back to /signup while billing
// is not configured.
export function PlanCta({ plan, label, highlight }: { plan: string; label: string; highlight?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function click() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.url) {
          window.location.href = data.url;
          return;
        }
      }
    } catch {
      /* fall through to signup */
    }
    router.push(`/signup?plan=${plan}`);
    setBusy(false);
  }

  return (
    <button
      onClick={click}
      disabled={busy}
      className={`btn w-full justify-center ${highlight ? "btn-primary" : "btn-ghost"}`}
    >
      {busy ? "One moment..." : label}
    </button>
  );
}
