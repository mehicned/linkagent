import { NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { getPlanState } from "@/lib/plans";

// The signed-in user's billing state, for the dashboard paywall and the
// in-app billing page.
export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const state = await getPlanState(user.id);
  return NextResponse.json(state);
}
