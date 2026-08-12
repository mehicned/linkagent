import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, subscriptions } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { getStripe } from "@/lib/stripe";
import { SITE_URL } from "@/lib/seo";

// POST -> { url } for the Stripe customer portal (manage/cancel/switch
// plan, update card, download invoices).
export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: "Billing is not configured yet." }, { status: 503 });

  const [row] = await db.select().from(subscriptions).where(eq(subscriptions.userId, user.id)).limit(1);
  if (!row) return NextResponse.json({ error: "No billing account yet." }, { status: 404 });

  const origin = process.env.NODE_ENV === "development" ? req.nextUrl.origin : SITE_URL;
  const session = await stripe.billingPortal.sessions.create({
    customer: row.stripeCustomerId,
    return_url: `${origin}/dashboard`,
  });
  return NextResponse.json({ url: session.url });
}
