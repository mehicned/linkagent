import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/marketing/PageHero";
import { CtaBand } from "@/components/marketing/CtaBand";
import { competitors } from "@/content/competitors";

export const metadata = pageMetadata({
  title: "Internal Linking Tool Alternatives, Compared Honestly",
  description:
    "Linkagent vs Link Whisper, LinkBoss, LinkStorm, Internal Link Juicer, and Linkilo: honest comparisons of every internal linking tool, feature by feature.",
  path: "/alternatives",
});

export default function AlternativesHub() {
  return (
    <div>
      <PageHero
        eyebrow="Comparisons"
        title={
          <>
            Every internal linking tool, <span className="text-accent">compared honestly</span>
          </>
        }
        sub="We compare Linkagent against each tool in the category, including where the other tool is the better choice. Honesty is cheaper than churn."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {competitors.map((c) => (
          <Link key={c.slug} href={`/alternatives/${c.slug}`} className="card card-hover flex flex-col p-5">
            <h2 className="text-[17px] font-semibold tracking-tight">{c.name} alternative</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{c.tagline}</p>
            <p className="mt-auto pt-4 text-[12.5px] text-faint">{c.platform}</p>
          </Link>
        ))}
        <Link href="/blog/best-internal-linking-tools" className="card card-hover flex flex-col border-line2 p-5">
          <h2 className="text-[17px] font-semibold tracking-tight">All tools, ranked</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            The full listicle: seven internal linking tools tested and ranked, with a verdict for every use
            case.
          </p>
          <p className="mt-auto pt-4 text-[12.5px] text-faint">From the blog</p>
        </Link>
      </div>

      <CtaBand
        heading="Skip the comparison shopping"
        sub="Run the free scan. If the suggestions aren't good, no comparison table will fix that."
      />
    </div>
  );
}
