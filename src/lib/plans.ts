import "server-only";
import { eq } from "drizzle-orm";
import { db, subscriptions } from "./db";
import { billingEnforced as isBillingEnforced } from "./billing-flag";
import type { Plan } from "./plan-config";

// A user's plan, read from the database. This module pulls in the database
// layer, so it must never be imported from a client component: the shape and
// pricing constants live in plan-config.ts for that.
//
// Rollout switch: while BILLING_ENFORCED is unset, accounts without a
// subscription run as early-access Starter (the promise on the pricing
// page). Set BILLING_ENFORCED=1 to require an active subscription for
// creating sites and crawling.

export * from "./plan-config";

// Subscription statuses that grant plan benefits. past_due keeps access
// during the dunning window; Stripe flips it to canceled/unpaid if payment
// never recovers, and the webhook records that.
const ACTIVE_STATUSES = new Set(["active", "trialing", "past_due"]);

export const billingEnforced = isBillingEnforced;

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
