import { NextRequest, NextResponse } from "next/server";
import { desc, eq, and, count, gte, sum } from "drizzle-orm";
import crypto from "node:crypto";
import { db, sites, opportunities, pages, existingLinks, linkClicks } from "@/lib/db";
import { stripWww } from "@/lib/extract";
import { requireUser, claimUnownedSites } from "@/lib/session";
import { getPlanState, PLAN_LIMITS } from "@/lib/plans";

export async function GET() {
  const user = await requireUser();
  if (!user) return NextResponse.json([], { status: 200 });
  await claimUnownedSites(user.id);
  const all = await db.select().from(sites).where(eq(sites.userId, user.id)).orderBy(desc(sites.createdAt));
  const clickCutoff = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);
  const withCounts = await Promise.all(
    all.map(async (s) => {
      const [suggested] = await db
        .select({ n: count() })
        .from(opportunities)
        .where(and(eq(opportunities.siteId, s.id), eq(opportunities.status, "suggested")));
      const [approved] = await db
        .select({ n: count() })
        .from(opportunities)
        .where(and(eq(opportunities.siteId, s.id), eq(opportunities.status, "approved")));
      const [pageCount] = await db.select({ n: count() }).from(pages).where(eq(pages.siteId, s.id));
      const [orphanCount] = await db
        .select({ n: count() })
        .from(pages)
        .where(and(eq(pages.siteId, s.id), eq(pages.isOrphan, 1)));
      const [linkCount] = await db
        .select({ n: count() })
        .from(existingLinks)
        .where(eq(existingLinks.siteId, s.id));
      const [clicks] = await db
        .select({ n: sum(linkClicks.count) })
        .from(linkClicks)
        .where(and(eq(linkClicks.siteId, s.id), gte(linkClicks.day, clickCutoff)));
      return {
        ...s,
        suggested: suggested?.n ?? 0,
        approved: approved?.n ?? 0,
        pages: pageCount?.n ?? 0,
        orphans: orphanCount?.n ?? 0,
        existingLinks: linkCount?.n ?? 0,
        clicks30d: Number(clicks?.n ?? 0),
      };
    }),
  );
  return NextResponse.json(withCounts);
}

export async function POST(req: NextRequest) {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const planState = await getPlanState(user.id);
  if (!planState.allowed) {
    return NextResponse.json(
      { error: "Pick a plan to add sites. Head to the pricing page to get started." },
      { status: 402 },
    );
  }
  const limits = PLAN_LIMITS[planState.plan];
  const [owned] = await db.select({ n: count() }).from(sites).where(eq(sites.userId, user.id));
  if ((owned?.n ?? 0) >= limits.sites) {
    return NextResponse.json(
      {
        error: `Your ${planState.plan} plan includes ${limits.sites} site${limits.sites === 1 ? "" : "s"}. Upgrade to add more.`,
      },
      { status: 402 },
    );
  }

  const body = await req.json().catch(() => null);
  const rawUrl = typeof body?.url === "string" ? body.url.trim() : "";
  if (!rawUrl) return NextResponse.json({ error: "Enter a site URL." }, { status: 400 });

  let parsed: URL;
  try {
    parsed = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
  } catch {
    return NextResponse.json({ error: "That does not look like a valid URL." }, { status: 400 });
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return NextResponse.json({ error: "Only http and https sites are supported." }, { status: 400 });
  }
  const host = stripWww(parsed.hostname);
  if (!host.includes(".") && host !== "localhost") {
    return NextResponse.json({ error: "That does not look like a valid host." }, { status: 400 });
  }

  const maxPages = Math.min(Number(process.env.LINKAGENT_MAX_PAGES) || 500, limits.pagesPerSite);
  const [site] = await db
    .insert(sites)
    .values({
      userId: user.id,
      url: parsed.origin + (parsed.pathname === "/" ? "" : parsed.pathname),
      host,
      name: host,
      publicKey: "pk_" + crypto.randomBytes(9).toString("hex"),
      status: "new",
      maxPages,
      createdAt: Date.now(),
    })
    .returning();

  return NextResponse.json(site, { status: 201 });
}
