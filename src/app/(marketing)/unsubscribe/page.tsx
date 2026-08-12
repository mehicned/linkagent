import Link from "next/link";
import { and, eq, isNull } from "drizzle-orm";
import { db, scanLeads } from "@/lib/db";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Unsubscribe",
  description: "Stop the follow-up emails for a Linkagent scan report.",
  path: "/unsubscribe",
  noindex: true,
});

// One click from the email footer, and from the List-Unsubscribe header that
// mailbox providers surface themselves. No login, no confirmation step.
export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string }>;
}) {
  const { t } = await searchParams;
  let done = false;
  if (t) {
    const updated = await db
      .update(scanLeads)
      .set({ unsubscribedAt: Date.now(), nextAt: null })
      .where(and(eq(scanLeads.token, t), isNull(scanLeads.unsubscribedAt)))
      .returning({ id: scanLeads.id });
    done = updated.length > 0;
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md flex-col justify-center py-20 text-center">
      <h1 className="text-[26px] font-semibold tracking-[-0.02em]">
        {done ? "Unsubscribed" : "Already unsubscribed"}
      </h1>
      <p className="mt-3 text-[15px] text-muted">
        {done
          ? "That was the last email about this scan. Your report link keeps working."
          : "You are not on this list, so nothing more will arrive."}
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <Link href="/internal-link-checker" className="btn btn-ghost">
          Scan a site
        </Link>
        <Link href="/" className="btn btn-primary">
          Back to Linkagent
        </Link>
      </div>
    </div>
  );
}
