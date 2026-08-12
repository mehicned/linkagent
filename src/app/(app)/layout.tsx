import type { Metadata } from "next";
import { Sidebar } from "@/components/Sidebar";
import { FeedbackWidget } from "@/components/FeedbackWidget";

// The dashboard is account-only; keep it out of search results.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <Sidebar />
      <div className="lg:pl-60">
        <main className="mx-auto max-w-6xl px-5 pb-24">{children}</main>
      </div>
      <FeedbackWidget />
    </div>
  );
}
