import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db, subscriptions } from "./db";
import type { Plan } from "./plans";

// Stripe client and plan<->price mapping. Price IDs come from the Stripe
// dashboard (Products -> each price's ID) via env vars, so test and live
// modes are just different env sets.

let client: Stripe | null | undefined;
export function getStripe(): Stripe | null {
  if (client === undefined) {
    client = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
  }
  return client;
}

export function priceForPlan(plan: Plan): string | null {
  const map: Record<Plan, string | undefined> = {
    starter: process.env.STRIPE_PRICE_STARTER,
    pro: process.env.STRIPE_PRICE_PRO,
    agency: process.env.STRIPE_PRICE_AGENCY,
  };
  return map[plan] ?? null;
}

export function planForPrice(priceId: string): Plan | null {
  if (priceId === process.env.STRIPE_PRICE_STARTER) return "starter";
  if (priceId === process.env.STRIPE_PRICE_PRO) return "pro";
  if (priceId === process.env.STRIPE_PRICE_AGENCY) return "agency";
  return null;
}

// Returns the user's Stripe customer id, creating the customer (and the
// local subscription row that anchors it) on first use.
export async function getOrCreateCustomer(userId: string, email: string): Promise<string> {
  const [row] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  if (row) return row.stripeCustomerId;

  const stripe = getStripe();
  if (!stripe) throw new Error("Stripe is not configured.");
  const customer = await stripe.customers.create({ email, metadata: { userId } });
  const now = Date.now();
  await db.insert(subscriptions).values({
    userId,
    stripeCustomerId: customer.id,
    plan: "starter",
    status: "incomplete",
    createdAt: now,
    updatedAt: now,
  });
  return customer.id;
}
