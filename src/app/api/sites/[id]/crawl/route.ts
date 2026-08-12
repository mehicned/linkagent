import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, sites } from "@/lib/db";
import { runPipeline } from "@/lib/pipeline";
import { requireUser, claimUnownedSites, userOwnsSite } from "@/lib/session";
import { getPlanState, clampRefreshHours, PLAN_LIMITS } from "@/lib/plans";

export const maxDuration = 800;

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const siteId = Number(id);
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await claimUnownedSites(user.id);
  if (!(await userOwnsSite(user.id, siteId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const [site] = await db.select().from(sites).where(eq(sites.id, siteId)).limit(1);
  if (!site) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (site.status === "crawling" || site.status === "analyzing") {
    return NextResponse.json({ ok: true, already: true });
  }

  const planState = await getPlanState(user.id);
  if (!planState.allowed) {
    return NextResponse.json({ error: "Pick a plan to crawl. Head to the pricing page." }, { status: 402 });
  }
  // Keep the crawl budget inside the plan's page allowance, even for sites
  // created under older, larger defaults.
  const pageCap = PLAN_LIMITS[planState.plan].pagesPerSite;
  if (site.maxPages > pageCap) {
    await db.update(sites).set({ maxPages: pageCap }).where(eq(sites.id, siteId));
  }
  const body = await req.json().catch(() => null);
  if (Array.isArray(body?.excluded)) {
    const excluded = body.excluded.filter((p: unknown) => typeof p === "string").slice(0, 200);
    await db.update(sites).set({ excluded: JSON.stringify(excluded) }).where(eq(sites.id, siteId));
  }
  if (typeof body?.autopilot === "boolean") {
    await db
      .update(sites)
      .set({
        mode: body.autopilot ? "auto" : "approved",
        autoRefresh: body.autopilot ? 1 : 0,
        refreshHours: clampRefreshHours(planState.plan, 24),
      })
      .where(eq(sites.id, siteId));
  }
  await runPipeline(siteId);
  const [fresh] = await db.select().from(sites).where(eq(sites.id, siteId)).limit(1);
  return NextResponse.json({ ok: true, status: fresh?.status });
}
