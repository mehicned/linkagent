import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/marketing/JsonLd";
import { ScanWidget } from "@/components/marketing/ScanWidget";
import { SignedInRedirect } from "@/components/marketing/SignedInRedirect";
import { HeroVisual } from "@/components/marketing/HeroVisual";
import { HowItWorks } from "@/components/marketing/Steps";
import { Faq } from "@/components/marketing/Faq";
import { DEFAULT_OG_IMAGE, organizationSchema, softwareApplicationSchema } from "@/lib/seo";

// Title is inherited from the root default (no template suffix on the home
// page); everything else is set here.
export const metadata: Metadata = {
  description:
    "Linkagent is open source AI internal linking software. It crawls your site, finds the internal links you are missing, and ships them with one tiny script. Anchors come from text already on your pages.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Linkagent: Open Source AI Internal Linking Software",
    description:
      "Crawl your site, get scored internal link opportunities with natural anchor text, and ship them with one tiny script. Open source, AGPL, self-hostable.",
    url: "/",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
};

const HOME_FAQS = [
  {
    q: "What is Linkagent?",
    a: (
      <>
        Linkagent is an open source <Link href="/ai-internal-linking">AI internal linking</Link> tool. It crawls
        your site, maps every page into topic clusters, scores which pages should link to each other, and injects
        the approved links with a 2 KB script, or through the{" "}
        <Link href="/wordpress-internal-linking-plugin">WordPress plugin</Link>. Anchor text is never invented; it
        is always a phrase that already exists in your copy.
      </>
    ),
    aText:
      "Linkagent is an open source AI internal linking tool. It crawls your site, maps every page into topic clusters, scores which pages should link to each other, and injects the approved links with a 2 KB script or through the WordPress plugin. Anchor text is never invented; it is always a phrase that already exists in your copy.",
  },
  {
    q: "How is this different from other internal linking software?",
    a: (
      <>
        Three ways. It is the only <Link href="/open-source-internal-linking">open source, self-hostable tool</Link>{" "}
        in the category (AGPL-3.0). It works on any platform (WordPress, Next.js, Shopify, Webflow, any CMS)
        because links ship via a script or API rather than a CMS plugin. And it only suggests anchors that already
        exist in your prose, so links read naturally and never break your copy.
      </>
    ),
    aText:
      "Three ways: it is the only open source, self-hostable tool in the category (AGPL-3.0); it works on any platform because links ship via a script or API rather than a CMS plugin; and it only suggests anchors that already exist in your prose, so links read naturally.",
  },
  {
    q: "Do I need an AI API key?",
    a: (
      <>
        No. The crawler, topic clustering, opportunity scoring, and anchor selection all run without any AI key.
        If you add a Claude API key, Linkagent additionally reviews the top opportunities for relevance and anchor
        quality, and every AI-reviewed anchor is still validated as an exact substring of your original sentence.
      </>
    ),
    aText:
      "No. Crawling, topic clustering, opportunity scoring, and anchor selection all run without an AI key. Adding a Claude API key enables an extra AI review pass, and every AI-reviewed anchor is still validated as an exact substring of your original sentence.",
  },
  {
    q: "Will injected links slow my site down or shift the layout?",
    a: (
      <>
        No. The embed script is about 2 KB, loads async, and wraps text that is already on the page. Nothing is
        added or moved, so there is no layout shift. If you prefer zero client-side JavaScript, fetch the link map
        from the API at build time and render the links server-side.
      </>
    ),
    aText:
      "No. The embed script is about 2 KB, loads async, and wraps text already on the page, so there is no layout shift. You can also fetch the link map from the API at build time and render links server-side with zero client JavaScript.",
  },
  {
    q: "How much does Linkagent cost?",
    a: (
      <>
        Hosted plans start at $29/month, with Pro at $99/month for weekly re-crawls across 5 sites and Agency at
        $249/month for 25; see <Link href="/pricing">pricing</Link>. Two things stay free: the no-account site
        scan, and <Link href="/open-source-internal-linking">self-hosting</Link> the open source platform under
        AGPL-3.0, forever.
      </>
    ),
    aText:
      "Hosted plans start at $29/month, with Pro at $99/month for weekly re-crawls across 5 sites and Agency at $249/month for 25. The no-account site scan is free, and self-hosting the open source platform under AGPL-3.0 is free forever.",
  },
  {
    q: "How do internal links help SEO?",
    a: (
      <>
        Internal links help search engines discover pages, pass authority (link equity) between them, and
        understand what each page is about through anchor text. Orphan pages and weak internal linking are among
        the most common (and most fixable) technical SEO problems. Our{" "}
        <Link href="/blog/internal-linking">complete internal linking guide</Link> covers the details.
      </>
    ),
    aText:
      "Internal links help search engines discover pages, pass authority between them, and understand what each page is about through anchor text. Orphan pages and weak internal linking are among the most common and most fixable technical SEO problems.",
  },
];

export default function Landing() {
  return (
    <div>
      <JsonLd data={[organizationSchema(), softwareApplicationSchema()]} />
      <SignedInRedirect />

      <section className="grid items-center gap-12 pt-20 pb-12 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <div className="max-w-2xl">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.14em] text-faint">
              Open source · AGPL · Self hosted
            </p>
            <h1 className="text-[44px] md:text-[52px] font-semibold tracking-[-0.03em] leading-[1.06]">
              Internal linking
              <br />
              on <span className="text-accent">autopilot</span>.
            </h1>
            <p className="mt-5 max-w-lg text-muted text-[17px] leading-relaxed">
              Linkagent crawls your site, finds the internal links you are missing, and adds them with one tiny
              script. Anchors come from text already on your pages.
            </p>
            <ScanWidget variant="hero" />
          </div>
        </div>

        <HeroVisual />
      </section>

      <HowItWorks className="mb-8" />

      <section className="mb-16 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-faint">
        <span>Runs on your own server</span>
        <span className="h-1 w-1 rounded-full bg-line2" />
        <span>Your review decisions survive every re-crawl</span>
        <span className="h-1 w-1 rounded-full bg-line2" />
        <span>Anchors are never invented, only found</span>
        <span className="h-1 w-1 rounded-full bg-line2" />
        <span>Works without an AI key</span>
      </section>

      <section className="mx-auto mb-20 max-w-3xl">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
          The open source AI internal linking software
        </h2>
        <div className="mt-5 space-y-4 text-muted leading-relaxed">
          <p>
            Most <Link href="/internal-linking-tool" className="border-b border-accent pb-px text-body">internal
            linking tools</Link> are WordPress plugins that match keywords against a dictionary you maintain by
            hand. Linkagent works differently: it reads your sitemap, crawls every page, and builds a real model
            of your content: TF-IDF topic vectors, cluster maps, orphan pages, click depth, and the in-text link
            graph. Navigation and footer links are deliberately ignored, because search engines value contextual
            links inside your prose far more than boilerplate.
          </p>
          <p>
            From that model it scores every possible page pair on topical similarity, anchor quality, source
            depth, and how badly the target needs links. Suggestions stay balanced on purpose: roughly one new
            link per 250 words, a cap on new inbound links per page, and no single anchor dominating a page's
            link profile. That is <Link href="/automated-internal-linking" className="border-b border-accent pb-px text-body">automated
            internal linking</Link> without the spammy footprint automation usually leaves.
          </p>
          <p>
            You review every suggestion (approve or reject in one click) and your decisions survive every
            re-crawl. Approved links ship through a 2 KB script, the{" "}
            <Link href="/wordpress-internal-linking-plugin" className="border-b border-accent pb-px text-body">WordPress
            internal linking plugin</Link>, or a JSON API for server-side rendering. Because it is{" "}
            <Link href="/open-source-internal-linking" className="border-b border-accent pb-px text-body">open source
            and self-hostable</Link>, your content and link graph never have to leave your own infrastructure.
          </p>
        </div>
      </section>

      <Faq items={HOME_FAQS} />
    </div>
  );
}
