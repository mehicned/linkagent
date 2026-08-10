import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, contentPatches } from "@/lib/db";
import { requireUser, claimUnownedSites, userOwnsSite } from "@/lib/session";

// Review actions on a content patch: approve/reject/reset, or edit the
// suggested sentence and anchor. Edits are validated the same way the
// generator is: the anchor must appear verbatim in the sentence.
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const patchId = Number(id);
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await claimUnownedSites(user.id);
  const [patch] = await db.select().from(contentPatches).where(eq(contentPatches.id, patchId)).limit(1);
  if (!patch || !(await userOwnsSite(user.id, patch.siteId))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const updates: Partial<{ status: string; newSentence: string; anchor: string }> = {};

  if (["approved", "rejected", "suggested"].includes(body?.status)) updates.status = body.status;

  const sentence = typeof body?.newSentence === "string" ? body.newSentence.trim() : null;
  const anchor = typeof body?.anchor === "string" ? body.anchor.trim() : null;
  if (sentence !== null || anchor !== null) {
    const nextSentence = sentence ?? patch.newSentence;
    const nextAnchor = anchor ?? patch.anchor;
    const words = nextSentence.split(/\s+/).length;
    if (words < 5 || words > 60) {
      return NextResponse.json({ error: "The sentence must be between 5 and 60 words." }, { status: 400 });
    }
    if (!nextSentence.toLowerCase().includes(nextAnchor.toLowerCase())) {
      return NextResponse.json({ error: "The anchor must appear verbatim in the sentence." }, { status: 400 });
    }
    updates.newSentence = nextSentence;
    updates.anchor = nextAnchor;
  }

  if (!Object.keys(updates).length) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  await db.update(contentPatches).set(updates).where(eq(contentPatches.id, patchId));
  return NextResponse.json({ ok: true });
}
