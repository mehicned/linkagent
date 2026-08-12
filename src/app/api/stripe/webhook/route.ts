import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db, subscriptions } from "@/lib/db";
import { getStripe, planForPrice } from "@/lib/stripe";
import { redeemReferral } from "@/lib/referrals";

// Stripe webhook: the single source of truth for subscription state.
// Configure in Stripe with events: checkout.session.completed,
// customer.subscription.updated, customer.subscription.deleted,
// invoice.payment_failed.

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: "Not configured" }, { status: 503 });

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription" && session.subscription) {
        const sub = await stripe.subscriptions.retrieve(
          typeof session.subscription === "string" ? session.subscription : session.subscription.id,
        );
        await syncSubscription(sub);
        // Both sides of a referral: the invited account's discount was applied
        // at checkout, the referrer's is credited now that money has moved.
        const meta = sub.metadata ?? {};
        if (meta.referralCode && meta.userId) {
          await redeemReferral(meta.referralCode, meta.userId);
        }
      }
      break;
    }
    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      await syncSubscription(event.data.object);
      break;
    }
    case "invoice.payment_failed": {
      const invoice = event.data.object;
      const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
      if (customerId) {
        await db
          .update(subscriptions)
          .set({ status: "past_due", updatedAt: Date.now() })
          .where(eq(subscriptions.stripeCustomerId, customerId));
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}

async function syncSubscription(sub: Stripe.Subscription): Promise<void> {
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const item = sub.items.data[0];
  const plan = item ? planForPrice(item.price.id) : null;
  // current_period_end lives on the item in newer Stripe API versions and
  // on the subscription in older ones; take whichever exists.
  const periodEnd =
    (item as unknown as { current_period_end?: number })?.current_period_end ??
    (sub as unknown as { current_period_end?: number }).current_period_end ??
    null;

  const now = Date.now();
  const values = {
    stripeSubscriptionId: sub.id,
    status: sub.status,
    ...(plan ? { plan } : {}),
    currentPeriodEnd: periodEnd ? periodEnd * 1000 : null,
    updatedAt: now,
  };

  const [existing] = await db
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(eq(subscriptions.stripeCustomerId, customerId))
    .limit(1);

  if (existing) {
    await db.update(subscriptions).set(values).where(eq(subscriptions.stripeCustomerId, customerId));
    return;
  }

  // Row missing (e.g. checkout completed for a customer created outside the
  // app). Recover the user from subscription metadata.
  const userId = sub.metadata?.userId;
  if (!userId) {
    console.error(`[stripe] no local row and no userId metadata for customer ${customerId}`);
    return;
  }
  await db.insert(subscriptions).values({
    userId,
    stripeCustomerId: customerId,
    plan: plan ?? "starter",
    ...values,
    createdAt: now,
  });
}
