import { eq } from "drizzle-orm";
import { db, subscriptions } from "./db";

// Plan limits. There is no free hosted plan: hosted pricing is Starter
// $29/mo (biweekly re-crawls, 1 site, 200 pages), Pro $99/mo (weekly
// re-crawls, 5 sites, 1,000 pages), and Agency $249/mo (weekly re-crawls,
// 25 sites, 5,000 pages). Self-hosting is free under AGPL and ungated.
//
// Rollout switch: while BILLING_ENFORCED is unset, accounts without a
// subscription run as early-access Starter (the promise on the pricing
// page). Set BILLING_ENFORCED=1 to require an active subscription for
// creating sites and crawling.

export type Plan = "starter" | "pro" | "agency";

export const PLAN_PRICING: Record<Plan, { monthlyUsd: number; label: string }> = {
  starter: { monthlyUsd: 29, label: "Starter" },
  pro: { monthlyUsd: 99, label: "Pro" },
  agency: { monthlyUsd: 249, label: "Agency" },
};

export const PLAN_LIMITS: Record<Plan, { sites: number; pagesPerSite: number }> = {
  starter: { sites: 1, pagesPerSite: 200 },
  pro: { sites: 5, pagesPerSite: 1000 },
  agency: { sites: 25, pagesPerSite: 5000 },
};

export const REFRESH_OPTIONS: { hours: number; label: string; minPlan: Plan }[] = [
  { hours: 168, label: "Weekly", minPlan: "pro" },
  { hours: 336, label: "Biweekly", minPlan: "starter" },
  { hours: 720, label: "Monthly", minPlan: "starter" },
];

const PLAN_RANK: Record<Plan, number> = { starter: 0, pro: 1, agency: 2 };

// Subscription statuses that grant plan benefits. past_due keeps access
// during the dunning window; Stripe flips it to canceled/unpaid if payment
// never recovers, and the webhook records that.
const ACTIVE_STATUSES = new Set(["active", "trialing", "past_due"]);

export function billingEnforced(): boolean {
  return process.env.BILLING_ENFORCED === "1";
}

export interface PlanState {
  plan: Plan;
  // Whether the user has an active paid subscription (vs early access).
  subscribed: boolean;
  // Whether the account is allowed to create sites / crawl right now.
  allowed: boolean;
}

export async function getPlanState(userId: string | null): Promise<PlanState> {
  if (userId) {
    const [row] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
    if (row && ACTIVE_STATUSES.has(row.status)) {
      return { plan: row.plan as Plan, subscribed: true, allowed: true };
    }
  }
  // No (active) subscription: early access on Starter terms until billing
  // is enforced, then locked.
  return { plan: "starter", subscribed: false, allowed: !billingEnforced() };
}

export async function getUserPlan(userId: string | null): Promise<Plan> {
  return (await getPlanState(userId)).plan;
}

export function planAllows(plan: Plan, minPlan: Plan): boolean {
  return PLAN_RANK[plan] >= PLAN_RANK[minPlan];
}

export function allowedRefreshHours(plan: Plan): number[] {
  return REFRESH_OPTIONS.filter((o) => planAllows(plan, o.minPlan)).map((o) => o.hours);
}

// Used to clamp stored values so a site never refreshes faster than its
// plan permits, even if the value predates a plan or cadence change. A
// stored value that is no longer offered (e.g. the retired daily option)
// falls back to the fastest cadence the plan allows, preserving the
// user's intent to refresh often.
export function clampRefreshHours(plan: Plan, hours: number): number {
  const allowed = allowedRefreshHours(plan);
  return allowed.includes(hours) ? hours : Math.min(...allowed);
}
