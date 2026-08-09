import Link from "next/link";
import { pageMetadata, softwareApplicationSchema } from "@/lib/seo";
import { JsonLd } from "@/components/marketing/JsonLd";
import { ScanWidget } from "@/components/marketing/ScanWidget";
import { HeroVisual } from "@/components/marketing/HeroVisual";
import { Faq } from "@/components/marketing/Faq";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata = pageMetadata({
  title: "Free Internal Link Checker: Scan Any Site in 20 Seconds",
  description:
    "Check internal links free: paste your URL and get missing link opportunities, orphan page signals, and real anchor suggestions from your own copy. No account needed.",
  path: "/internal-link-checker",
});

const FAQS = [
  {
    q: "Is the internal link checker really free?",
    a: (
      <>
        Yes: no account, no email, no trial clock. Paste a URL and get results in about 20 seconds. The free
        scan samples your first pages; creating a free account unlocks the full-site crawl and the complete
        opportunity list.
      </>
    ),
    aText:
      "Yes. No account, no email, no trial clock. Paste a URL and get results in about 20 seconds. The free scan samples your first pages; a free account unlocks the full-site crawl.",
  },
  {
    q: "What does the checker actually analyze?",
    a: (
      <>
        It reads your sitemap, crawls a sample of pages, extracts titles, headings, and body text, and builds
        the in-text link graph, deliberately ignoring navigation and footer links. It then models topics with
        TF-IDF vectors and scores page pairs that should be linked but aren't, picking anchor candidates from
        sentences that already exist on your pages.
      </>
    ),
    aText:
      "It reads your sitemap, crawls a sample of pages, builds the in-text link graph while ignoring navigation and footer links, models topics, and scores page pairs that should be linked but aren't, picking anchors from your existing sentences.",
  },
  {
    q: "How is this different from a broken link checker?",
    a: (
      <>
        A broken link checker finds links that exist but fail. This tool finds links that should exist but
        don't: missing connections between related pages, which is where the SEO upside actually is. Broken
        links lose you a little; missing links cost you rankings quietly, at scale.
      </>
    ),
    aText:
      "A broken link checker finds links that exist but fail. This tool finds links that should exist but don't: the missing connections between related pages where the SEO upside is.",
  },
  {
    q: "Do I need to install anything to check my links?",
    a: (
      <>
        No. The checker works from the outside, exactly like a search engine crawler: give it a URL and it does
        the rest. Installation (a 2 KB script or the{" "}
        <Link href="/wordpress-internal-linking-plugin">WordPress plugin</Link>) only comes into play later, if
        you decide to ship the suggested links through Linkagent.
      </>
    ),
    aText:
      "No. The checker works from the outside like a search engine crawler: give it a URL and it does the rest. Installation only matters later if you decide to ship the suggested links.",
  },
  {
    q: "Can I share the results?",
    a: (
      <>
        Yes. Every scan generates a shareable report link with its own preview card, handy for sending to a
        client or teammate before any account exists.
      </>
    ),
    aText: "Yes. Every scan generates a shareable report link with its own preview card.",
  },
];

export default function InternalLinkChecker() {
  return (
    <div>
      <JsonLd data={softwareApplicationSchema()} />

      <section className="mx-auto max-w-3xl pt-16 pb-8 text-center">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.14em] text-faint">
          Free tool · No account needed
        </p>
        <h1 className="text-[38px] md:text-[46px] font-semibold tracking-[-0.03em] leading-[1.08]">
          Free internal link <span className="text-accent">checker</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-muted text-[17px] leading-relaxed">
          Paste your URL. In about 20 seconds you'll see the internal links your site is missing, with real
          anchor text pulled from sentences you already wrote.
        </p>
        <ScanWidget variant="tool" />
      </section>

      <section className="mx-auto grid max-w-5xl items-center gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-4 leading-relaxed text-muted [&_a]:border-b [&_a]:border-accent [&_a]:pb-px [&_a]:text-body [&_a]:font-medium">
          <h2 className="text-2xl font-semibold tracking-tight text-body">
            What the internal link checker looks for
          </h2>
          <p>
            Most link checkers count links. This one understands them. The crawl builds a topic model of your
            content and the graph of in-text links between pages; navigation, sidebar, and footer links are
            excluded on purpose, because a page reachable only through a menu is still an orphan where ranking
            signals are concerned.
          </p>
          <p>
            From that model, the checker surfaces the three problems that cost the most rankings: pages with few
            or no inbound contextual links, related pages that never link to each other, and thin anchor
            patterns. Every finding is concrete: source page, target page, and the exact phrase in your copy
            that would make a natural anchor.
          </p>
          <p>
            When you want the findings fixed rather than listed, the same engine becomes an{" "}
            <Link href="/internal-linking-tool">internal linking tool</Link>: approve the suggestions and they
            ship to your site through one small script. For the methodology behind the checks, see our{" "}
            <Link href="/internal-link-audit">internal link audit</Link> page or the{" "}
            <Link href="/blog/internal-linking">complete internal linking guide</Link>.
          </p>
        </div>
        <HeroVisual />
      </section>

      <Faq items={FAQS} />
      <CtaBand
        heading="Fix what the checker finds"
        sub="Create a free account, crawl your whole site, and ship the missing links with one script."
      />
    </div>
  );
}
