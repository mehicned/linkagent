"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Favicon } from "@/components/Sidebar";
import { PlanPicker } from "@/components/PlanPicker";
import { trackPurchase } from "@/lib/analytics";
import { PLAN_PRICING, type Plan } from "@/lib/plan-config";

interface BillingState {
  plan: string;
  subscribed: boolean;
  allowed: boolean;
}

interface SiteRow {
  id: number;
  url: string;
  host: string;
  name: string;
  status: string;
  pagesFound: number;
  pages: number;
  suggested: number;
  approved: number;
  orphans: number;
  existingLinks: number;
  clicks30d: number;
  createdAt: number;
}

const STATUS_LABEL: Record<string, string> = {
  new: "Setup",
  queued: "Queued",
  crawling: "Crawling",
  analyzing: "Analyzing",
  ready: "Ready",
  error: "Error",
};

export default function DashboardPage() {
  const router = useRouter();
  const [sites, setSites] = useState<SiteRow[] | null>(null);
  const [billing, setBilling] = useState<BillingState | null>(null);
  const [fromCheckout, setFromCheckout] = useState(false);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const purchaseTracked = useRef(false);
  const intentHandled = useRef(false);

  const load = useCallback(async () => {
    const [sitesRes, billingRes] = await Promise.all([fetch("/api/sites"), fetch("/api/billing/state")]);
    if (sitesRes.ok) setSites(await sitesRes.json());
    if (billingRes.ok) setBilling(await billingRes.json());
  }, []);

  useEffect(() => {
    // Arrived back from Stripe Checkout: the webhook may land a second or
    // two after the redirect, so show an activating state while polling.
    setFromCheckout(new URLSearchParams(window.location.search).get("billing") === "success");
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  // Landed here straight from the email-verification link, carrying whatever
  // they were doing before signup: a scan to claim, or a plan to pay for.
  useEffect(() => {
    if (intentHandled.current) return;
    const params = new URLSearchParams(window.location.search);
    const claim = params.get("claim");
    const checkout = params.get("checkout");
    if (!claim && !checkout) return;
    intentHandled.current = true;
    window.history.replaceState({}, "", "/dashboard");

    (async () => {
      if (claim) {
        const res = await fetch(`/api/scan/${claim}/claim`, { method: "POST" });
        if (res.ok) {
          const data = await res.json();
          router.push(`/sites/${data.siteId}`);
          return;
        }
      }
      if (checkout) {
        const res = await fetch("/api/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan: checkout }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.url) window.location.href = data.url;
        }
      }
    })().catch(() => {
      /* fall through to the normal dashboard */
    });
  }, [router]);

  // Attribute the sale once, when the webhook has landed after checkout.
  useEffect(() => {
    if (!fromCheckout || purchaseTracked.current || !billing?.subscribed) return;
    purchaseTracked.current = true;
    trackPurchase(billing.plan, PLAN_PRICING[billing.plan as Plan]?.monthlyUsd ?? 0);
  }, [fromCheckout, billing]);

  async function addSite(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim() || busy) return;
    setBusy(true);
    setError("");
    const res = await fetch("/api/sites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Something went wrong.");
      return;
    }
    router.push(`/sites/${data.id}`);
  }

  // Billing gate: no active subscription means the dashboard is the plan
  // picker (or a brief activating state right after checkout).
  if (billing && !billing.allowed && !billing.subscribed) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col justify-center pt-10">
        {fromCheckout ? (
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-line2 border-t-accent" />
            <h1 className="mt-5 text-[20px] font-semibold tracking-[-0.02em]">Activating your plan...</h1>
            <p className="mt-1.5 text-sm text-muted">Payment received. This usually takes a few seconds.</p>
          </div>
        ) : (
          <PlanPicker heading="Pick a plan to get started" />
        )}
      </div>
    );
  }

  // First-site onboarding: one input, front and center.
  if (sites !== null && sites.length === 0) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] flex-col justify-center pt-10">
        <div className="mx-auto w-full max-w-xl text-center">
          <h1 className="text-[30px] font-semibold tracking-[-0.02em]">
            Let&apos;s link <span className="text-accent">your site</span>.
          </h1>
          <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">
            Paste your URL. Linkagent reads the structure first and lets you choose what gets linked before
            the full crawl runs.
          </p>
          <form onSubmit={addSite} className="mx-auto mt-7 flex max-w-md gap-2">
            <input
              autoFocus
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="yoursite.com"
              className="card flex-1 rounded-lg px-3.5 py-2.5 text-[15px] outline-none placeholder:text-faint focus:border-line2"
              spellCheck={false}
            />
            <button type="submit" disabled={busy || !url.trim()} className="btn btn-primary px-5">
              {busy ? "One moment..." : "Analyze"}
            </button>
          </form>
          {error && <p className="mt-3 text-sm text-bad">{error}</p>}
          <div className="mx-auto mt-10 flex max-w-lg items-start justify-between gap-4 text-left">
            {[
              ["01", "Scan", "We map your sitemap and sections in seconds."],
              ["02", "Review", "Approve suggested links with real anchors from your copy."],
              ["03", "Ship", "One 2 KB script or the WordPress plugin puts them live."],
            ].map(([n, title, body]) => (
              <div key={n} className="flex-1">
                <div className="mono text-xs text-faint">{n}</div>
                <div className="mt-1 text-[13.5px] font-medium">{title}</div>
                <div className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{body}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.02em]">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">All your sites and their link maps in one place.</p>
        </div>
        <form onSubmit={addSite} className="flex w-full max-w-md gap-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Add a site: yoursite.com"
            className="card flex-1 rounded-lg px-3.5 py-2.5 text-sm outline-none placeholder:text-faint focus:border-line2"
            spellCheck={false}
          />
          <button type="submit" disabled={busy || !url.trim()} className="btn btn-primary">
            {busy ? "Adding..." : "Analyze"}
          </button>
        </form>
      </div>
      {error && <p className="mt-3 text-sm text-bad">{error}</p>}

      {sites !== null && sites.length > 0 && <OverviewStats sites={sites} />}

      {sites === null ? (
        <p className="mt-16 text-center text-sm text-faint">Loading...</p>
      ) : (
        <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {sites.map((s) => (
            <Link key={s.id} href={`/sites/${s.id}`} className="card card-hover block p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2.5">
                  <Favicon host={s.host} className="h-5 w-5" />
                  <span className="font-medium text-[15px] truncate">{s.name}</span>
                </span>
                <StatusChip status={s.status} />
              </div>
              <p className="mt-0.5 text-xs text-faint truncate mono">{s.url}</p>
              <div className="mt-5 flex items-end justify-between gap-3">
                <div className="flex gap-6">
                  <Stat label="Pages" value={s.status === "crawling" ? s.pagesFound : s.pages} />
                  <Stat label="Suggested" value={s.suggested} />
                  <Stat label="Approved" value={s.approved} />
                </div>
                {s.status === "ready" && <ShareSiteButton siteId={s.id} />}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// Copies a shareable report link for an already-crawled site, right from
// its dashboard card.
function ShareSiteButton({ siteId }: { siteId: number }) {
  const [state, setState] = useState<"idle" | "busy" | "copied">("idle");
  return (
    <button
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (state === "busy") return;
        setState("busy");
        try {
          const res = await fetch(`/api/sites/${siteId}/share-report`, { method: "POST" });
          const data = await res.json();
          if (res.ok) {
            await navigator.clipboard.writeText(`${window.location.origin}/scan/${data.token}`);
            setState("copied");
            setTimeout(() => setState("idle"), 1800);
            return;
          }
        } catch {
          /* fall through */
        }
        setState("idle");
      }}
      className="btn btn-ghost btn-sm shrink-0"
      title="Copy a shareable report link"
    >
      {state === "copied" ? "Copied" : "Share"}
    </button>
  );
}

// Account-wide analytics across every site, in the same stat-card language
// as the per-site header.
function OverviewStats({ sites }: { sites: SiteRow[] }) {
  const total = (pick: (s: SiteRow) => number) => sites.reduce((sum, s) => sum + pick(s), 0);
  const cards: { label: string; value: number; dot?: string; hint?: string }[] = [
    { label: "Pages tracked", value: total((s) => s.pages) },
    { label: "In-text links", value: total((s) => s.existingLinks), hint: "Contextual links found in your copy" },
    { label: "Links added", value: total((s) => s.approved), dot: "bg-good", hint: "Approved and shipped by Linkagent" },
    { label: "Awaiting review", value: total((s) => s.suggested), dot: "bg-accent" },
    { label: "Orphan pages", value: total((s) => s.orphans), dot: total((s) => s.orphans) > 0 ? "bg-warn" : undefined },
    { label: "Clicks · 30 days", value: total((s) => s.clicks30d), dot: total((s) => s.clicks30d) > 0 ? "bg-good" : undefined, hint: "Visitors who followed an added link" },
  ];
  return (
    <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {cards.map((c) => (
        <div key={c.label} className="card p-4" title={c.hint}>
          <div className="num text-[22px] font-semibold">{c.value.toLocaleString()}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider text-faint">
            {c.dot && <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />}
            {c.label}
          </div>
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="num text-lg font-semibold">{value}</div>
      <div className="text-[10.5px] uppercase tracking-wider text-faint">{label}</div>
    </div>
  );
}

function StatusChip({ status }: { status: string }) {
  const dot: Record<string, string> = {
    new: "bg-warn",
    ready: "bg-good",
    error: "bg-bad",
    crawling: "bg-accent pulse",
    analyzing: "bg-accent pulse",
    queued: "bg-faint",
  };
  return (
    <span className="chip">
      <span className={`h-1.5 w-1.5 rounded-full ${dot[status] ?? "bg-faint"}`} />
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}
