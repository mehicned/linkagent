import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import { db, referrals, referralRedemptions, subscriptions } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

// Referrals: both sides get a month free. The invited account's first month
// is discounted at checkout; the referrer's next invoice is discounted once
// that checkout completes.

export const REFERRAL_COOKIE = "la_ref";
/** A 100%-off, duration "once" coupon. Created in Stripe as referral_month_free. */
export const REFERRAL_COUPON = process.env.STRIPE_COUPON_REFERRAL || "referral_month_free";

// No 0/O/1/I: these codes get read aloud and retyped.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function newCode(): string {
  const bytes = crypto.randomBytes(8);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export async function getOrCreateReferralCode(userId: string): Promise<string> {
  const [existing] = await db.select().from(referrals).where(eq(referrals.userId, userId)).limit(1);
  if (existing) return existing.code;

  const [row] = await db
    .insert(referrals)
    .values({ userId, code: newCode(), createdAt: Date.now() })
    .onConflictDoNothing()
    .returning();
  if (row) return row.code;

  // Lost a race with a concurrent request: read the winner's code.
  const [now] = await db.select().from(referrals).where(eq(referrals.userId, userId)).limit(1);
  return now!.code;
}

export async function referrerForCode(code: string): Promise<string | null> {
  const clean = code.trim().toUpperCase();
  if (!/^[A-Z0-9]{4,16}$/.test(clean)) return null;
  const [row] = await db.select().from(referrals).where(eq(referrals.code, clean)).limit(1);
  return row?.userId ?? null;
}

export async function referralStats(userId: string): Promise<{ invited: number; rewarded: number }> {
  const rows = await db
    .select({ rewardedAt: referralRedemptions.rewardedAt })
    .from(referralRedemptions)
    .where(eq(referralRedemptions.referrerUserId, userId));
  return { invited: rows.length, rewarded: rows.filter((r) => r.rewardedAt !== null).length };
}

/**
 * Records a completed referral and puts a free month on the referrer's next
 * invoice. Safe to call more than once for the same invited account: the
 * unique constraint on invitedUserId makes repeats a no-op.
 */
export async function redeemReferral(code: string, invitedUserId: string): Promise<void> {
  const referrerUserId = await referrerForCode(code);
  if (!referrerUserId || referrerUserId === invitedUserId) return;

  const [redemption] = await db
    .insert(referralRedemptions)
    .values({
      code: code.trim().toUpperCase(),
      referrerUserId,
      invitedUserId,
      createdAt: Date.now(),
    })
    .onConflictDoNothing()
    .returning();
  if (!redemption) return;

  const stripe = getStripe();
  if (!stripe) return;
  const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.userId, referrerUserId)).limit(1);
  if (!sub?.stripeSubscriptionId) return; // Referrer is not paying (yet); nothing to discount.

  try {
    await stripe.subscriptions.update(sub.stripeSubscriptionId, {
      discounts: [{ coupon: REFERRAL_COUPON }],
    });
    await db
      .update(referralRedemptions)
      .set({ rewardedAt: Date.now() })
      .where(eq(referralRedemptions.id, redemption.id));
  } catch (err) {
    // The redemption row stays unrewarded so it can be honored by hand.
    console.error(`[referral] could not credit ${referrerUserId}:`, err);
  }
}
