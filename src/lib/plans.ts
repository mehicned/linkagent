// Plan limits. There is no free hosted plan: hosted pricing is Starter
// $49/mo (biweekly re-crawls, 1 site), Pro $99/mo (weekly re-crawls,
// 5 sites), and Agency $249/mo (weekly re-crawls, 25 sites, larger crawls).
// Self-hosting is free under AGPL and ungated. Stripe is not wired up yet,
// so hosted accounts run as early-access Starter until checkout ships; the
// gates and UI are plan-aware so billing can slot in.

export type Plan = "starter" | "pro" | "agency";

export const PLAN_PRICING: Record<Plan, { monthlyUsd: number; label: string }> = {
  starter: { monthlyUsd: 49, label: "Starter" },
  pro: { monthlyUsd: 99, label: "Pro" },
  agency: { monthlyUsd: 249, label: "Agency" },
};

export const REFRESH_OPTIONS: { hours: number; label: string; minPlan: Plan }[] = [
  { hours: 168, label: "Weekly", minPlan: "pro" },
  { hours: 336, label: "Biweekly", minPlan: "starter" },
  { hours: 720, label: "Monthly", minPlan: "starter" },
];

const PLAN_RANK: Record<Plan, number> = { starter: 0, pro: 1, agency: 2 };

export function getUserPlan(_userId: string | null): Plan {
  // Early access until billing ships: everyone gets Starter behavior.
  return "starter";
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
