import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, freeScans } from "@/lib/db";
import { captureLead } from "@/lib/nurture";

// "Email me this report" on a free scan. The report itself is never gated by
// this: the page stays fully readable whether or not anyone types an email.
export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) {
    return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
  }

  const [scan] = await db.select().from(freeScans).where(eq(freeScans.token, token)).limit(1);
  if (!scan) return NextResponse.json({ error: "Report not found." }, { status: 404 });

  try {
    await captureLead(scan, email);
  } catch (err) {
    console.error("[lead] capture failed:", err);
    return NextResponse.json({ error: "Could not send the report. Try again in a minute." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
