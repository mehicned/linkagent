import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { getStripe, priceForPlan, getOrCreateCustomer } from "@/lib/stripe";
import { SITE_URL } from "@/lib/seo";
import type { Plan } from "@/lib/plans";
import { REFERRAL_COOKIE, REFERRAL_COUPON, referrerForCode } from "@/lib/referrals";

// POST { plan } -> { url } for a Stripe Checkout session.
export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "Billing is not configured yet." }, { status: 503 });

  const body = await req.json().catch(() => null);
  const plan = body?.plan as Plan;
  const price = plan && ["starter", "pro", "agency"].includes(plan) ? priceForPlan(plan) : null;
  if (!price) return NextResponse.json({ error: "Unknown plan." }, { status: 400 });

  // A referral code from the link they arrived on. Stripe rejects a session
  // that both carries a discount and offers the promo-code field, so a
  // referral takes the place of the code box rather than sitting beside it.
  const rawRef = req.cookies.get(REFERRAL_COOKIE)?.value ?? "";
  const referrer = rawRef ? await referrerForCode(rawRef) : null;
  const referralCode = referrer && referrer !== user.id ? rawRef.trim().toUpperCase() : "";

  const origin = process.env.NODE_ENV === "development" ? req.nextUrl.origin : SITE_URL;
  const customer = await getOrCreateCustomer(user.id, user.email);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    line_items: [{ price, quantity: 1 }],
    ...(referralCode
      ? { discounts: [{ coupon: REFERRAL_COUPON }] }
      : { allow_promotion_codes: true }),
    client_reference_id: user.id,
    subscription_data: { metadata: { userId: user.id, ...(referralCode ? { referralCode } : {}) } },
    success_url: `${origin}/dashboard?billing=success`,
    cancel_url: `${origin}/pricing?billing=canceled`,
  });

  return NextResponse.json({ url: session.url });
}
