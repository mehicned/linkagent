import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { getOrCreateReferralCode, referralStats } from "@/lib/referrals";
import { SITE_URL } from "@/lib/seo";

// The signed-in user's referral link and how it has done so far.
export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const code = await getOrCreateReferralCode(user.id);
  const stats = await referralStats(user.id);
  return NextResponse.json({ code, url: `${SITE_URL}/?ref=${code}`, ...stats });
}
