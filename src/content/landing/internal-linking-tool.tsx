import Link from "next/link";
import type { LandingDef } from "@/components/marketing/LandingTemplate";

export const def: LandingDef = {
  path: "/internal-linking-tool",
  meta: {
    title: "Internal Linking Tool: Free Scan, Automatic Links",
    description:
      "An internal linking tool that audits, suggests, and ships links for you. Free scan, natural anchor text from your own copy, works on any platform. Open source.",
  },
  hero: {
    eyebrow: "Free scan · Any platform · Open source",
    title: (
      <>
        The internal linking tool that <span className="text-accent">does the work</span>
      </>
    ),
    sub: "Most tools hand you a spreadsheet of suggestions. Linkagent crawls your site, scores every opportunity, and ships the approved links to production, with anchor text taken from sentences you already wrote.",
    showScan: true,
  },
  softwareSchema: true,
  sections: [
    { kind: "steps" },
    {
      kind: "prose",
      heading: "What a real internal linking tool has to do",
      body: (
        <>
          <p>
            There are four jobs in internal linking: <strong className="text-body">audit</strong> what exists,{" "}
            <strong className="text-body">find</strong> the links you are missing,{" "}
            <strong className="text-body">implement</strong> them, and <strong className="text-body">keep it
            current</strong> as you publish. Most internal linking tools stop after the second job: you get a
            list of suggestions and a long afternoon of copy-pasting in your CMS. The maintenance job never
            happens at all, which is why sites that "fixed" internal linking once are usually back where they
            started a year later.
          </p>
          <p>
            Linkagent covers all four. The crawler reads your sitemap and every page, builds a topic model of
            your content, and maps the existing in-text link graph; navigation and footer links are ignored,
            because contextual links in prose are the ones that carry weight. The scorer then ranks every
            possible page pair by topical similarity, anchor quality, and how badly the target page needs links.
            Orphan pages and deep pages get priority automatically.
          </p>
          <p>
            Implementation is one script tag, a <Link href="/wordpress-internal-linking-plugin">WordPress
            plugin</Link>, or a JSON API if you want the links rendered server-side. And every re-crawl repeats
            the whole cycle: new posts get linked into your existing content, and your approve/reject decisions
            are remembered. That last part is what makes it{" "}
            <Link href="/automated-internal-linking">automated internal linking</Link> rather than a one-off
            audit.
          </p>
        </>
      ),
    },
    {
      kind: "features",
      heading: "Why teams pick Linkagent over other tools",
      items: [
        {
          title: "Anchors are found, never invented",
          body: "Every suggested anchor is a phrase that already exists in the source sentence. Links read naturally because the text was already there: no AI-rewritten sentences, no awkward exact-match insertions.",
        },
        {
          title: "Works on any platform",
          body: "WordPress, Next.js, Astro, Shopify, Webflow, custom CMS: if it serves HTML, Linkagent can crawl it and ship links to it. You are not locked into one CMS's plugin ecosystem.",
        },
        {
          title: "Balanced by design",
          body: "Roughly one new link per 250 words, capped inbound links per target, and no single anchor dominating a page's profile. The output looks like careful editorial work, not automation.",
        },
        {
          title: "Open source and self-hostable",
          body: "AGPL-3.0 licensed. Run it on your own server, read every line of the scoring logic, and keep your content and link graph on your own infrastructure.",
        },
      ],
    },
  ],
  faqs: [
    {
      q: "Is there a free internal linking tool version?",
      a: (
        <>
          Yes, twice over. The <Link href="/internal-link-checker">free internal link checker</Link> scans any
          site without an account, and the full product is free while in beta. Beyond that, the software is open
          source; you can self-host everything at no cost, forever.
        </>
      ),
      aText:
        "Yes. The free internal link checker scans any site without an account, the full product is free while in beta, and the software is open source so you can self-host everything at no cost.",
    },
    {
      q: "What is the best internal linking tool for large sites?",
      a: (
        <>
          Look for three things at scale: a crawler that maps your whole site rather than one post at a time,
          link-balance rules so automation doesn't create spammy patterns, and an implementation path that
          doesn't require editing thousands of pages by hand. Linkagent was designed around exactly those three:
          its scoring runs across the full site graph and its script applies links without touching your
          stored content.
        </>
      ),
      aText:
        "At scale you need a crawler that maps the whole site, link-balance rules so automation doesn't create spammy patterns, and an implementation path that doesn't require editing thousands of pages by hand. Linkagent is designed around those three requirements.",
    },
    {
      q: "How is this different from Link Whisper or LinkBoss?",
      a: (
        <>
          The biggest differences: Linkagent works on any platform (not just WordPress), it is the only open
          source option in the category, and it will not invent anchor text: anchors always come from your
          existing sentences. See the full comparisons on our{" "}
          <Link href="/alternatives">alternatives pages</Link>.
        </>
      ),
      aText:
        "Linkagent works on any platform, not just WordPress; it is the only open source option in the category; and anchors always come from your existing sentences rather than being invented.",
    },
    {
      q: "Will it flood my site with links?",
      a: (
        <>
          No. The link budget is roughly one new link per 250 words with a hard cap per page, targets are capped
          on new inbound links, and anchor text is kept varied. You also review every suggestion before it goes
          live; nothing ships without your approval.
        </>
      ),
      aText:
        "No. The link budget is roughly one new link per 250 words with hard caps per page and per target, anchor text is kept varied, and you approve every suggestion before it goes live.",
    },
    {
      q: "Does it handle orphan pages?",
      a: (
        <>
          Yes. Orphan pages are one of the main things the crawler looks for. Pages with no inbound in-text
          links get boosted in the opportunity scoring so they collect links first. Our{" "}
          <Link href="/blog/orphan-pages">orphan pages guide</Link> explains why they matter.
        </>
      ),
      aText:
        "Yes. Pages with no inbound in-text links are detected during the crawl and boosted in the opportunity scoring so they collect links first.",
    },
  ],
  related: [
    { label: "Free internal link checker", href: "/internal-link-checker" },
    { label: "AI internal linking", href: "/ai-internal-linking" },
    { label: "Automated internal linking", href: "/automated-internal-linking" },
    { label: "Best internal linking tools compared", href: "/blog/best-internal-linking-tools" },
    { label: "The complete internal linking guide", href: "/blog/internal-linking" },
  ],
};
