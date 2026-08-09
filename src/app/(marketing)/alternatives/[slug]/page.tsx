import { notFound } from "next/navigation";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/marketing/Breadcrumbs";
import { PageHero } from "@/components/marketing/PageHero";
import { ScanWidget } from "@/components/marketing/ScanWidget";
import { ComparisonTable } from "@/components/marketing/ComparisonTable";
import { Faq } from "@/components/marketing/Faq";
import { CtaBand } from "@/components/marketing/CtaBand";
import { competitors, getCompetitor } from "@/content/competitors";

export const dynamicParams = false;

export function generateStaticParams() {
  return competitors.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCompetitor(slug);
  if (!c) return {};
  return pageMetadata({
    title: `${c.name} Alternative: Linkagent (Open Source)`,
    description: `Looking for a ${c.name} alternative? Compare Linkagent (open source, works on any platform, anchors from your own copy) against ${c.name}, feature by feature.`,
    path: `/alternatives/${slug}`,
  });
}

export default async function AlternativePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getCompetitor(slug);
  if (!c) notFound();

  return (
    <div>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Alternatives", path: "/alternatives" },
          { name: c.name, path: `/alternatives/${c.slug}` },
        ]}
      />

      <PageHero
        eyebrow={`${c.name} alternative`}
        title={
          <>
            The open source <span className="text-accent">{c.name} alternative</span>
          </>
        }
        sub={`${c.tagline}. Here is how Linkagent compares, including where ${c.name} is the better fit.`}
      >
        <ScanWidget variant="band" />
      </PageHero>

      <section className="mx-auto max-w-4xl">
        <ComparisonTable
          competitor={c.name}
          rows={c.matrix}
          caption={`Feature comparison: Linkagent vs ${c.name}. Competitor details are summarized from public information and may change; check their site for current specifics.`}
        />
      </section>

      <section className="mx-auto mt-16 grid max-w-4xl gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-[15px] font-semibold">Where {c.name} is strong</h2>
          <ul className="mt-3 space-y-2.5">
            {c.strengths.map((s) => (
              <li key={s} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
                <svg viewBox="0 0 12 12" className="mt-1 h-3 w-3 shrink-0 text-good" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2.5 6.5 5 9l4.5-5.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="text-[15px] font-semibold">Where it falls short</h2>
          <ul className="mt-3 space-y-2.5">
            {c.weaknesses.map((w) => (
              <li key={w} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
                <svg viewBox="0 0 12 12" className="mt-1.5 h-2.5 w-2.5 shrink-0 text-faint" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3l6 6M9 3l-6 6" strokeLinecap="round" />
                </svg>
                {w}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="text-2xl font-semibold tracking-tight">The honest verdict</h2>
        <div className="mt-5 space-y-4 leading-relaxed text-muted [&_a]:border-b [&_a]:border-accent [&_a]:pb-px [&_a]:text-body [&_a]:font-medium">
          {c.verdict}
        </div>
      </section>

      <div className="mt-16">
        <Faq items={c.faqs} />
      </div>

      <section className="mx-auto mt-16 max-w-3xl">
        <h2 className="text-lg font-semibold tracking-tight">Other comparisons</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {competitors
            .filter((other) => other.slug !== c.slug)
            .map((other) => (
              <Link
                key={other.slug}
                href={`/alternatives/${other.slug}`}
                className="chip transition-colors hover:border-line2 hover:text-body"
              >
                {other.name} alternative
              </Link>
            ))}
          <Link href="/blog/best-internal-linking-tools" className="chip transition-colors hover:border-line2 hover:text-body">
            All tools ranked
          </Link>
        </div>
      </section>

      <CtaBand />
    </div>
  );
}
