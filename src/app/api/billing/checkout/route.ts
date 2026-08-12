import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { getStripe, priceForPlan, getOrCreateCustomer } from "@/lib/stripe";
import { SITE_URL } from "@/lib/seo";
import type { Plan } from "@/lib/plans";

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

  const origin = process.env.NODE_ENV === "development" ? req.nextUrl.origin : SITE_URL;
  const customer = await getOrCreateCustomer(user.id, user.email);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    line_items: [{ price, quantity: 1 }],
    allow_promotion_codes: true,
    client_reference_id: user.id,
    subscription_data: { metadata: { userId: user.id } },
    success_url: `${origin}/dashboard?billing=success`,
    cancel_url: `${origin}/pricing?billing=canceled`,
  });

  return NextResponse.json({ url: session.url });
}
