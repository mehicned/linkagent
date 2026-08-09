import type { ReactNode } from "react";
import { faqSchema } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

export type FaqItem = {
  q: string;
  // Rich answer for display; aText is the plain-text version used in the
  // FAQPage structured data.
  a: ReactNode;
  aText: string;
};

export function Faq({ items, heading = "Frequently asked questions" }: { items: FaqItem[]; heading?: string }) {
  return (
    <section className="mx-auto max-w-3xl">
      <JsonLd data={faqSchema(items.map((i) => ({ q: i.q, a: i.aText })))} />
      <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>
      <div className="mt-6 space-y-3">
        {items.map((item) => (
          <details key={item.q} className="card group px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
              {item.q}
              <svg
                viewBox="0 0 20 20"
                className="h-4 w-4 shrink-0 text-faint transition-transform group-open:rotate-45"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M10 4v12M4 10h12" strokeLinecap="round" />
              </svg>
            </summary>
            <div className="mt-3 text-sm leading-relaxed text-muted">{item.a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
