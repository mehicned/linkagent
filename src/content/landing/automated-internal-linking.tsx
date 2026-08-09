import Link from "next/link";
import type { LandingDef } from "@/components/marketing/LandingTemplate";

export const def: LandingDef = {
  path: "/automated-internal-linking",
  meta: {
    title: "Automated Internal Linking Without the Spam Footprint",
    description:
      "Automate internal linking safely: crawl-based suggestions, anchors from your existing copy, strict link budgets, and one-click shipping. Works on WordPress and any other platform.",
  },
  hero: {
    eyebrow: "Automation with editorial guardrails",
    title: (
      <>
        Automated internal linking that <span className="text-accent">doesn't look automated</span>
      </>
    ),
    sub: "The old auto-linkers matched keywords and stuffed exact-match anchors on every occurrence. Linkagent automates the workflow (crawling, scoring, shipping, maintaining) while keeping every link natural and every decision yours.",
    showScan: true,
  },
  softwareSchema: true,
  sections: [
    {
      kind: "prose",
      heading: "Why the first generation of auto-linking got a bad name",
      body: (
        <>
          <p>
            Early automatic internal linking plugins worked like find-and-replace: you defined a keyword and a
            target URL, and the plugin linked every occurrence of that keyword across your site. The result was
            predictable: hundreds of identical exact-match anchors, links in headings and image captions where
            they made no sense, and pages bleeding link equity to whichever keyword you configured first. Search
            engines got very good at recognizing that pattern, and site owners got used to turning those plugins
            off.
          </p>
          <p>
            The problem was never automation itself. It was automating the wrong step. Choosing which pages
            should connect and what words should carry the link is judgment work; inserting and maintaining the
            links is mechanical work. Linkagent automates the mechanical work completely and supports the
            judgment work with scoring; it does not blindly execute a keyword rule.
          </p>
          <p>
            Concretely: suggestions come from a full-site crawl and topic model, not a keyword list. Anchors are
            phrases that already exist in the source sentence, so no two links read alike. Budgets cap the pace:
            about one new link per 250 words, a maximum per page, and a cap on new inbound links per target so no
            page becomes a link magnet overnight. Repeated templated sentences are excluded automatically, and
            directory-style sibling listings are protected from being cross-linked into spam. The output passes
            the only test that matters: it is indistinguishable from what a careful editor would have done with
            unlimited time. That is the difference between this and the{" "}
            <Link href="/internal-linking-tool">suggestion-only tools</Link>, and it runs continuously as an{" "}
            <Link href="/internal-linking-ai-agent">internal linking agent</Link>, so the automation includes
            the part everyone forgets: maintenance.
          </p>
        </>
      ),
    },
    {
      kind: "features",
      heading: "What gets automated, and what never is",
      items: [
        {
          title: "Automated: discovery and scoring",
          body: "Every page pair on your site is evaluated on topical similarity, anchor availability, source depth, and target need. Thousands of candidates reduce to a short, ranked queue.",
        },
        {
          title: "Automated: injection and upkeep",
          body: "Approved links ship via a 2 KB script, WordPress plugin, or API, and survive re-crawls, redesigns, and content updates. New posts are linked on the next scheduled run.",
        },
        {
          title: "Never automated: publishing without review",
          body: "Every link is approved by a human before it goes live. Your rejections are remembered forever, so the queue gets smarter every time you touch it.",
        },
        {
          title: "Never automated: rewriting your copy",
          body: "Linkagent wraps existing phrases in link tags. It will not insert sentences, change wording, or invent anchor text; if no natural anchor exists, no link is suggested.",
        },
      ],
    },
  ],
  faqs: [
    {
      q: "Is automated internal linking against Google's guidelines?",
      a: (
        <>
          No. Google's guidance targets manipulative link patterns (keyword-stuffed anchors, hidden links, link
          schemes), not the method used to create links. Automation that produces natural, helpful, varied links
          is indistinguishable from manual work because it follows the same editorial rules. The pattern is what
          matters, and Linkagent's budgets exist to keep the pattern clean.
        </>
      ),
      aText:
        "No. Google's guidance targets manipulative link patterns, not the method used to create links. Automation that produces natural, helpful, varied links is fine; Linkagent's link budgets exist to keep the pattern clean.",
    },
    {
      q: "How is this different from WordPress auto-linker plugins?",
      a: (
        <>
          Keyword auto-linkers apply a manual rule everywhere, mechanically. Linkagent builds a topic model of
          your whole site and proposes specific links with specific anchors, each reviewed before shipping. It
          also works outside WordPress, though there is a dedicated{" "}
          <Link href="/wordpress-internal-linking-plugin">WordPress internal linking plugin</Link> if that is
          your stack.
        </>
      ),
      aText:
        "Keyword auto-linkers apply one manual rule everywhere. Linkagent builds a topic model of the whole site and proposes specific links with specific anchors, each reviewed before shipping, and it works on any platform, not just WordPress.",
    },
    {
      q: "What if I update a page after links were added?",
      a: (
        <>
          Links are injected by matching your approved sentence and anchor at render time. If you rewrite the
          sentence, the link simply stops matching rather than breaking your page, and the next crawl proposes a
          fresh opportunity based on the new text.
        </>
      ),
      aText:
        "Links are injected by matching the approved sentence at render time. If you rewrite the sentence, the link stops matching rather than breaking, and the next crawl proposes a fresh opportunity.",
    },
    {
      q: "Can I automate linking for new blog posts?",
      a: (
        <>
          That is the core use case. Each scheduled re-crawl picks up new posts, links them into existing
          clusters, and links established pages back to them, so nothing you publish stays an orphan longer
          than one crawl cycle.
        </>
      ),
      aText:
        "Yes, that is the core use case. Each scheduled re-crawl picks up new posts, links them into existing clusters, and links established pages back to them.",
    },
  ],
  related: [
    { label: "The internal linking AI agent", href: "/internal-linking-ai-agent" },
    { label: "WordPress internal linking plugin", href: "/wordpress-internal-linking-plugin" },
    { label: "Run a free internal link audit", href: "/internal-link-audit" },
    { label: "How many internal links per page?", href: "/blog/how-many-internal-links-per-page" },
  ],
};
