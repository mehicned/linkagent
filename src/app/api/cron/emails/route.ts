import { NextRequest, NextResponse } from "next/server";
import { runDueNurture } from "@/lib/nurture";

export const maxDuration = 300;

// Hit daily by Vercel Cron (see vercel.json). Sends the free-scan follow-up
// emails that have come due. Day precision is enough: the sequence is
// 0/2/6/13 days, so an hour either way changes nothing.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await runDueNurture();
  return NextResponse.json({ ok: true, ...result });
}
