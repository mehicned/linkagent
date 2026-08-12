import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/session";
import { notifyFeedback, type FeedbackMood } from "@/lib/slack";

const MOODS = new Set<FeedbackMood>(["love", "meh", "bug"]);
const MAX_MESSAGE = 2000;

// Feedback from the floating widget. Sent straight to Slack; nothing is
// stored, because the channel is where it actually gets read.
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const page = typeof body?.page === "string" ? body.page.slice(0, 300) : "";
  const mood = MOODS.has(body?.mood) ? (body.mood as FeedbackMood) : "meh";

  if (!message) return NextResponse.json({ error: "Write something first." }, { status: 400 });
  if (message.length > MAX_MESSAGE) {
    return NextResponse.json({ error: "That is longer than we can send. Trim it a little." }, { status: 400 });
  }

  // Signed out is fine; the widget still works, Slack just says so.
  const user = await requireUser();
  await notifyFeedback({ message, page: page || "unknown", mood, email: user?.email });
  return NextResponse.json({ ok: true });
}
