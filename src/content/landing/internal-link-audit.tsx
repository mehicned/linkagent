import Link from "next/link";
import type { LandingDef } from "@/components/marketing/LandingTemplate";

export const def: LandingDef = {
  path: "/internal-link-audit",
  meta: {
    title: "Internal Link Audit: Free, Automatic, Actionable",
    description:
      "Run an internal link audit in minutes: orphan pages, click depth, anchor problems, and missing links. Found by a real crawl, with one-click fixes. Free scan.",
  },
  hero: {
    eyebrow: "Audit in minutes, not days",
    title: (
      <>
        The internal link audit that <span className="text-accent">fixes what it finds</span>
      </>
    ),
    sub: "Auditing internal links in a spreadsheet takes days and is stale before you finish. Linkagent crawls your site, surfaces every structural problem, and turns each one into a shippable fix.",
    showScan: true,
  },
  softwareSchema: true,
  sections: [
    {
      kind: "prose",
      heading: "What a proper internal link audit covers",
      body: (
        <>
          <p>
            A useful audit answers five questions. Which pages are <strong className="text-body">orphans</strong>?
            Published but with no in-text links pointing to them? Which pages are buried too{" "}
            <strong className="text-body">deep</strong>, more than three or four clicks from the homepage, where
            crawlers visit rarely and authority barely flows? Where is{" "}
            <strong className="text-body">link equity</strong> pooling, old posts hoarding links while the pages
            you actually want to rank sit thin? Is <strong className="text-body">anchor text</strong> descriptive
            and varied, or a wall of "click here" and repeated exact-match phrases? And which obvious{" "}
            <strong className="text-body">topical connections are simply missing</strong>? Pages about the same
            subject that never mention each other?
          </p>
          <p>
            Linkagent's audit is a real crawl, not a form you fill in. It reads your sitemap, fetches every page,
            and builds the actual in-text link graph, deliberately excluding navigation, sidebar, and footer
            links, because a page "linked" only from a menu is still an orphan where it counts. On top of that
            graph it computes click depth, per-page inbound and outbound counts, anchor distributions, and topic
            clusters, so every problem comes with context: not just "this page has two inbound links" but "these
            five related pages should be the ones linking to it, and here are the sentences where the anchors
            already exist."
          </p>
          <p>
            That last step is the difference between an audit and a fix. Traditional{" "}
            <Link href="/internal-link-checker">link checkers</Link> and enterprise crawlers hand you a CSV of
            issues; Linkagent hands you a queue of ready-to-approve links. Review them, approve what you like,
            and the fixes go live through one script; then the next scheduled crawl re-audits everything
            automatically, so the audit never goes stale. If you want to run the process by hand first, our{" "}
            <Link href="/blog/internal-linking">complete internal linking guide</Link> walks through the manual
            version of every check above.
          </p>
        </>
      ),
    },
    {
      kind: "features",
      heading: "Every audit surfaces",
      items: [
        {
          title: "Orphan and near-orphan pages",
          body: "Pages with zero or almost zero inbound in-text links, ranked by how much content value is stranded, with suggested links to rescue each one.",
        },
        {
          title: "Click depth problems",
          body: "Pages too many clicks from the homepage, plus the shortest-path fixes that pull them closer to the surface.",
        },
        {
          title: "Anchor text health",
          body: "Where anchors are generic, missing, or so repetitive they look automated, checked against the actual distribution on each target page.",
        },
        {
          title: "Missing topical links",
          body: "Page pairs with high topical similarity and no connecting link; the core opportunity list, scored and sorted so the biggest wins come first.",
        },
      ],
    },
  ],
  faqs: [
    {
      q: "How long does an internal link audit take?",
      a: (
        <>
          The free scan returns first findings in about 20 seconds on a sample of your pages. A full-site crawl
          depends on size: typically minutes for a few hundred pages. Both run without any setup on your side:
          no tags, no verification, just a URL.
        </>
      ),
      aText:
        "The free scan returns first findings in about 20 seconds on a sample of pages. A full-site crawl depends on size: typically minutes for a few hundred pages, with no setup required.",
    },
    {
      q: "How is this different from Screaming Frog or Semrush site audits?",
      a: (
        <>
          General crawlers report internal linking as one category among hundreds of checks, and their job ends
          at the report. Linkagent is built only for internal linking: it counts in-text links specifically,
          models topics so it can say which links are missing (not just which exist), and converts findings into
          approved, shipped links rather than spreadsheet rows.
        </>
      ),
      aText:
        "General crawlers report internal linking as one category among hundreds and stop at the report. Linkagent counts in-text links specifically, models topics to find missing links, and converts findings into shipped fixes.",
    },
    {
      q: "How often should I audit internal links?",
      a: (
        <>
          Every time you publish, in an ideal world: each new post is born an orphan. Practically, that is why
          Linkagent re-crawls on a schedule (monthly, biweekly, or weekly depending on plan) and treats the audit as
          a continuous process rather than an annual project.
        </>
      ),
      aText:
        "Ideally every time you publish, since each new post is born an orphan. Linkagent re-crawls on a schedule and treats the audit as a continuous process rather than an annual project.",
    },
    {
      q: "Do navigation and footer links count as internal links?",
      a: (
        <>
          They exist, but they are worth far less than contextual links inside your prose; every page shares
          them, so they say nothing specific about any page. Linkagent's audit intentionally counts only in-text
          links, which is why its orphan detection catches pages other tools mark as fine.
        </>
      ),
      aText:
        "They exist but carry far less weight than contextual links inside prose, since every page shares them. Linkagent's audit counts only in-text links, which is why it catches orphans other tools miss.",
    },
  ],
  related: [
    { label: "Free internal link checker", href: "/internal-link-checker" },
    { label: "Find and fix orphan pages", href: "/blog/orphan-pages" },
    { label: "Internal linking strategy", href: "/blog/internal-linking-strategy" },
    { label: "The internal linking tool", href: "/internal-linking-tool" },
  ],
};
