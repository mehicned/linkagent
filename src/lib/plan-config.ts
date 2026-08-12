// Plan shape and pricing, with no database import, so client components can
// read it. Anything that needs to know a *user's* plan lives in plans.ts,
// which is server only.
//
// There is no free hosted plan: Starter $29/mo (1 site, biweekly re-crawls,
// 200 pages), Pro $99/mo (5 sites, weekly, 1,000 pages), Agency $249/mo
// (25 sites, weekly, 5,000 pages). Self-hosting is free under AGPL.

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

export function planAllows(plan: Plan, minPlan: Plan): boolean {
  return PLAN_RANK[plan] >= PLAN_RANK[minPlan];
}

export function allowedRefreshHours(plan: Plan): number[] {
  return REFRESH_OPTIONS.filter((o) => planAllows(plan, o.minPlan)).map((o) => o.hours);
}

// Clamps a stored value so a site never refreshes faster than its plan
// permits, even if the value predates a plan or cadence change. A stored
// value that is no longer offered (the retired daily option, say) falls back
// to the fastest cadence the plan allows, preserving the intent to refresh
// often.
export function clampRefreshHours(plan: Plan, hours: number): number {
  const allowed = allowedRefreshHours(plan);
  return allowed.includes(hours) ? hours : Math.min(...allowed);
}
