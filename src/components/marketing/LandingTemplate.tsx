import type { ReactNode } from "react";
import Link from "next/link";
import { PageHero } from "./PageHero";
import { ScanWidget } from "./ScanWidget";
import { HowItWorks } from "./Steps";
import { Faq, type FaqItem } from "./Faq";
import { CtaBand } from "./CtaBand";
import { ComparisonTable, type ComparisonRow } from "./ComparisonTable";
import { JsonLd } from "./JsonLd";
import { softwareApplicationSchema } from "@/lib/seo";

export type LandingSection =
  | { kind: "prose"; heading?: string; body: ReactNode }
  | { kind: "steps"; steps?: { title: string; body: string }[] }
  | { kind: "features"; heading?: string; items: { title: string; body: ReactNode }[] }
  | { kind: "comparison"; competitor: string; rows: ComparisonRow[]; caption?: ReactNode };

export type LandingDef = {
  path: string;
  meta: { title: string; description: string };
  hero: { eyebrow?: string; title: ReactNode; sub?: ReactNode; showScan?: boolean };
  sections: LandingSection[];
  faqs: FaqItem[];
  // Sibling pages this landing should point to, with descriptive anchors.
  related: { label: string; href: string }[];
  softwareSchema?: boolean;
};

export function LandingTemplate({ def }: { def: LandingDef }) {
  return (
    <div>
      {def.softwareSchema && <JsonLd data={softwareApplicationSchema()} />}

      <PageHero eyebrow={def.hero.eyebrow} title={def.hero.title} sub={def.hero.sub}>
        {def.hero.showScan !== false && <ScanWidget variant="band" />}
      </PageHero>

      <div className="space-y-16">
        {def.sections.map((section, i) => {
          if (section.kind === "steps") return <HowItWorks key={i} steps={section.steps} />;
          if (section.kind === "comparison") {
            return (
              <section key={i} className="mx-auto max-w-4xl">
                <ComparisonTable competitor={section.competitor} rows={section.rows} caption={section.caption} />
              </section>
            );
          }
          if (section.kind === "features") {
            return (
              <section key={i} className="mx-auto max-w-4xl">
                {section.heading && (
                  <h2 className="mb-6 text-2xl font-semibold tracking-tight">{section.heading}</h2>
                )}
                <div className="grid gap-4 md:grid-cols-2">
                  {section.items.map((item) => (
                    <div key={item.title} className="card p-5">
                      <h3 className="text-[15px] font-semibold">{item.title}</h3>
                      <div className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }
          return (
            <section key={i} className="mx-auto max-w-3xl">
              {section.heading && <h2 className="text-2xl font-semibold tracking-tight">{section.heading}</h2>}
              <div className="mt-5 space-y-4 leading-relaxed text-muted [&_a]:border-b [&_a]:border-accent [&_a]:pb-px [&_a]:text-body [&_a]:font-medium">
                {section.body}
              </div>
            </section>
          );
        })}

        <Faq items={def.faqs} />

        {def.related.length > 0 && (
          <section className="mx-auto max-w-3xl">
            <h2 className="text-lg font-semibold tracking-tight">Keep exploring</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {def.related.map((r) => (
                <Link key={r.href} href={r.href} className="chip hover:text-body hover:border-line2 transition-colors">
                  {r.label}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <CtaBand />
    </div>
  );
}
