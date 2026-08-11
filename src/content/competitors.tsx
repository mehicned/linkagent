import type { ReactNode } from "react";
import Link from "next/link";
import type { ComparisonRow } from "@/components/marketing/ComparisonTable";
import type { FaqItem } from "@/components/marketing/Faq";
import type { CompetitorSlug } from "@/lib/site-links";

export type CompetitorDef = {
  slug: CompetitorSlug;
  name: string;
  tagline: string;
  platform: string;
  matrix: ComparisonRow[];
  strengths: string[];
  weaknesses: string[];
  verdict: ReactNode;
  faqs: FaqItem[];
};

// Shared rows every comparison starts from; per-competitor rows are appended.
function baseMatrix(them: { openSource: boolean | string; platforms: string; anchors: string; implementation: string; free: boolean | string }): ComparisonRow[] {
  return [
    {
      feature: "Open source & self-hostable",
      us: true,
      them: them.openSource,
      note: "AGPL-3.0 platform, MIT embed script",
    },
    { feature: "Platform support", us: "Any site that serves HTML", them: them.platforms },
    {
      feature: "Anchor text source",
      us: "Only phrases already in your copy",
      them: them.anchors,
    },
    { feature: "Implementation", us: "Injected via 2 KB script, plugin, or API; content never rewritten", them: them.implementation },
    { feature: "Free option", us: "Free no-account scan + free self-hosting (AGPL); hosted from $49/mo", them: them.free },
    {
      feature: "Works without an AI key",
      us: true,
      them: "n/a (closed system)",
      note: "Linkagent's crawler and scoring run with no AI configured",
    },
    { feature: "Review queue with persistent decisions", us: true, them: "Varies by workflow" },
  ];
}

export const competitors: CompetitorDef[] = [
  {
    slug: "link-whisper",
    name: "Link Whisper",
    tagline: "The best-known WordPress internal linking plugin",
    platform: "WordPress (plus a Shopify version)",
    matrix: baseMatrix({
      openSource: false,
      platforms: "WordPress-centric (separate Shopify product)",
      anchors: "Keyword-based suggestions you edit in the post editor",
      implementation: "Writes links into your post content in the database",
      free: "Limited free version; paid yearly license for full features",
    }),
    strengths: [
      "Mature product with a large user base and lots of tutorials",
      "Suggestions appear right inside the WordPress editor while you write",
      "Solid reporting: inbound/outbound counts and orphan post lists",
    ],
    weaknesses: [
      "WordPress-only in practice: no help for Next.js, Webflow, Shopify blogs (separate product), or custom stacks",
      "Links are written into post content, so your database is permanently modified and cleanup is manual",
      "Suggestion quality leans on keyword matching, which users often report needs heavy pruning",
      "Closed source with a recurring license; you can't inspect the logic or run it yourself",
    ],
    verdict: (
      <>
        <p>
          Link Whisper earned its position: it made internal linking visible to a generation of WordPress site
          owners, and if your entire workflow lives inside the WordPress editor and you want suggestions while
          drafting, it remains a reasonable pick. The reporting screens are genuinely useful for getting a first
          picture of your link distribution.
        </p>
        <p>
          The structural differences with Linkagent are the interesting part. Link Whisper works at the moment
          of writing, one post at a time, with suggestions driven substantially by keyword overlap; you accept
          links and the plugin writes them into your post content. Linkagent works at the level of your whole
          site on a schedule: it crawls everything, builds a topic model, scores every candidate pair, and
          injects approved links at render time without ever touching stored content. That means it also covers
          the posts you wrote five years ago, keeps working when you switch themes or even CMSs, and can be
          removed cleanly at any moment.
        </p>
        <p>
          The other differences are philosophical. Linkagent is open source (AGPL) and self-hostable; Link
          Whisper is a closed commercial plugin with a yearly license. Linkagent refuses to invent anchor text
          (every anchor is a phrase you already wrote), while keyword-driven suggestions tend toward repeating
          the same exact-match anchors. If you run anything other than WordPress, the comparison is over before
          it starts: Linkagent works on any stack; Link Whisper doesn't try to. Run the{" "}
          <Link href="/internal-link-checker">free internal link checker</Link> and compare its suggestions
          against what you're getting today; that's the fastest honest test.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Is there a free Link Whisper alternative?",
        a: (
          <>
            Self-hosted Linkagent is: the entire platform is open source, so you can run it at no cost
            indefinitely, which no other tool in the category offers. The no-account scan is also free, and
            hosted plans start at $49 per month.
          </>
        ),
        aText:
          "Self-hosted Linkagent is: the platform is open source, so you can run it at no cost indefinitely. The no-account scan is also free, and hosted plans start at $49 per month.",
      },
      {
        q: "Can I switch from Link Whisper without losing my links?",
        a: (
          <>
            Yes. Links Link Whisper added are ordinary HTML in your post content and keep working if you
            uninstall it. Linkagent then crawls the site as it is, counts those existing in-text links, and only
            suggests what is still missing. Nothing needs to be undone first.
          </>
        ),
        aText:
          "Yes. Links Link Whisper added are ordinary HTML in your post content and keep working. Linkagent crawls the site as it is and only suggests what is still missing.",
      },
      {
        q: "Does Linkagent work inside the WordPress editor like Link Whisper?",
        a: (
          <>
            No, and that is deliberate. Linkagent reviews happen in its own dashboard across your whole site,
            which is where whole-graph decisions (orphans, clusters, depth) are actually visible. The{" "}
            <Link href="/wordpress-internal-linking-plugin">WordPress plugin</Link> handles shipping the approved
            links.
          </>
        ),
        aText:
          "No, by design. Linkagent reviews happen in its own dashboard across the whole site, and the WordPress plugin ships the approved links.",
      },
    ],
  },
  {
    slug: "linkboss",
    name: "LinkBoss",
    tagline: "Bulk NLP interlinking for WordPress power users",
    platform: "Web app connected to WordPress",
    matrix: baseMatrix({
      openSource: false,
      platforms: "WordPress via connector plugin",
      anchors: "NLP-generated; can rewrite sentences to fit links",
      implementation: "Writes links into WordPress content via its plugin/API",
      free: "Subscription; trial credits",
    }),
    strengths: [
      "Fast bulk interlinking across many posts at once; silo and cluster workflows are first-class",
      "Multi-site dashboard suits agencies managing many WordPress installs",
      "Semantic (NLP) matching rather than plain keyword rules",
    ],
    weaknesses: [
      "WordPress-only: requires its connector plugin talking to wp-admin",
      "Can generate or rewrite sentence fragments to place links (efficient, but the output needs watching)",
      "Bulk-first philosophy makes it easy to over-link at a pace that looks automated",
      "Closed source subscription; your link graph lives in their cloud",
    ],
    verdict: (
      <>
        <p>
          LinkBoss is built for a specific persona: the SEO managing a portfolio of WordPress sites who wants
          hundreds of links placed this afternoon, organized into silos. For that persona it is legitimately
          effective: the bulk tooling is the best in the WordPress ecosystem, and the semantic matching is a
          real step up from keyword auto-linkers.
        </p>
        <p>
          Linkagent disagrees with it on two principles. First, speed limits exist for a reason: link budgets
          (about one link per 250 words, capped inbound per target, enforced anchor variety) are guardrails
          precisely against what bulk-first tools make easy. A thousand links added in a week is a footprint;
          the same links added as content naturally grows is a strategy. Second, Linkagent never generates or
          rewrites text: anchors must already exist in your sentences, whereas LinkBoss will restructure
          phrasing to make a link fit. Whether that trade is worth it depends on how much you value your prose
          staying exactly as written.
        </p>
        <p>
          Architecture matters too: LinkBoss writes into your WordPress database through its connector, while
          Linkagent injects at render time and works on{" "}
          <Link href="/internal-linking-tool">any platform</Link>, WordPress included. And if the "your data in
          someone else's cloud" part bothers you, Linkagent is the only option in the category you can{" "}
          <Link href="/open-source-internal-linking">self-host entirely</Link>.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Is Linkagent good for agencies like LinkBoss?",
        a: (
          <>
            Yes. Multiple sites per account, per-site crawls and review queues, and shareable scan reports for
            client pitches. Self-hosting one instance for all client work is popular for exactly this use case.
          </>
        ),
        aText:
          "Yes. Multiple sites per account, per-site crawls and review queues, shareable scan reports, and the option to self-host one instance for all client work.",
      },
      {
        q: "Does Linkagent do bulk interlinking?",
        a: (
          <>
            It processes your whole site in every crawl, so the queue can contain hundreds of scored
            suggestions. What it won't do is skip review or exceed link budgets; approvals are fast (one click
            each), but they're yours. The pace guardrails are the feature.
          </>
        ),
        aText:
          "Every crawl processes the whole site and can queue hundreds of scored suggestions, but approvals stay with you and link budgets are enforced. The pace guardrails are the feature.",
      },
      {
        q: "Does Linkagent rewrite sentences like LinkBoss can?",
        a: (
          <>
            Never. If no natural anchor exists in your copy for a candidate link, the link is skipped. Your
            published text is byte-for-byte what you wrote.
          </>
        ),
        aText:
          "Never. If no natural anchor exists in your copy, the link is skipped. Your published text stays byte-for-byte what you wrote.",
      },
    ],
  },
  {
    slug: "linkstorm",
    name: "LinkStorm",
    tagline: "Cross-platform AI link suggestions via snippet",
    platform: "Any platform (crawl + snippet)",
    matrix: baseMatrix({
      openSource: false,
      platforms: "Any platform via crawling and a JS snippet",
      anchors: "AI-suggested; may propose text not present in your copy",
      implementation: "Snippet-based insertion or manual implementation",
      free: "Subscription with trial",
    }),
    strengths: [
      "Platform-agnostic like Linkagent, one of the few tools not chained to WordPress",
      "AI-driven semantic matching with a clean opportunities workflow",
      "Also surfaces technical link issues (broken links, redirects) alongside opportunities",
    ],
    weaknesses: [
      "Closed source subscription: no self-hosting, logic not inspectable",
      "Anchor suggestions can require editing to sound like your voice",
      "No open free tier beyond the trial; per-site pricing adds up for portfolios",
    ],
    verdict: (
      <>
        <p>
          LinkStorm is the competitor closest to Linkagent in worldview: both treat internal linking as a
          whole-site, platform-independent problem; both crawl your site and use semantic understanding rather
          than keyword dictionaries; both can ship links through a lightweight snippet. If you compared feature
          checklists from orbit, they would look similar, and LinkStorm is a capable product with a nice
          workflow.
        </p>
        <p>
          Up close, three differences decide it. Openness: Linkagent is AGPL open source; the crawler, the
          scoring math, and the injection script are all public, self-hostable, and free to run forever;
          LinkStorm is a closed subscription. Anchor discipline: Linkagent enforces in code that every anchor is
          an exact substring of your existing sentence, while LinkStorm's AI suggestions can propose phrasing
          you then need to fit into the page. And the deterministic core: Linkagent's scoring runs entirely
          without an AI key (the model layer is an optional refinement, not a dependency), which matters for
          costs, privacy, and predictability at crawl scale.
        </p>
        <p>
          If you want a polished closed SaaS and don't care about source access, evaluate both honestly: start
          by running Linkagent's <Link href="/internal-link-checker">free checker</Link> next to LinkStorm's
          trial on the same site and compare suggestion quality directly. If self-hosting or code transparency
          matter at all, Linkagent is the only one offering them.
        </p>
      </>
    ),
    faqs: [
      {
        q: "LinkStorm vs Linkagent: which works better for non-WordPress sites?",
        a: (
          <>
            Both are genuinely platform-agnostic. This is the right shortlist for Next.js, Astro, Webflow, or
            custom stacks. The decision comes down to open source + self-hosting (Linkagent) versus
            a closed SaaS feature set (LinkStorm).
          </>
        ),
        aText:
          "Both are genuinely platform-agnostic. The decision comes down to open source and self-hosting (Linkagent) versus a closed SaaS feature set (LinkStorm).",
      },
      {
        q: "Does Linkagent find broken internal links like LinkStorm?",
        a: (
          <>
            Linkagent's focus is the missing-link problem (pages that should connect but don't), plus orphans
            and depth issues found during the crawl. For deep technical audits (redirect chains, status codes at
            scale) a dedicated crawler is still the right companion tool.
          </>
        ),
        aText:
          "Linkagent focuses on missing links, orphans, and depth issues found during the crawl. For deep technical audits like redirect chains, a dedicated crawler remains the right companion.",
      },
    ],
  },
  {
    slug: "internal-link-juicer",
    name: "Internal Link Juicer",
    tagline: "Keyword-dictionary auto-linking for WordPress",
    platform: "WordPress",
    matrix: baseMatrix({
      openSource: false,
      platforms: "WordPress only",
      anchors: "Keywords you configure per target post",
      implementation: "Auto-links keyword occurrences in content at render",
      free: "Free core plugin; paid Pro for advanced features",
    }),
    strengths: [
      "Genuinely useful free tier in the WordPress plugin directory",
      "Set-and-forget once keyword dictionaries are configured",
      "Per-post keyword configuration gives precise manual control",
    ],
    weaknesses: [
      "No semantic understanding at all: it links keyword occurrences, wherever they appear",
      "You maintain the keyword dictionary by hand, per target page, forever",
      "Exact-match-heavy anchor patterns are the natural output of keyword linking",
      "WordPress-only, closed source",
    ],
    verdict: (
      <>
        <p>
          Internal Link Juicer represents the previous generation of automation honestly: you tell it "whenever
          a post mentions <em>heat pump rebates</em>, link to this page," and it does exactly that, reliably,
          for free. For a small WordPress site with a dozen important pages and an owner willing to maintain
          keyword lists, it delivers real value at zero cost, and that deserves respect.
        </p>
        <p>
          The limits are the mechanism itself. Keyword matching has no idea what a page is about: it fires on
          string occurrences, including ones where the link makes no sense in context. The dictionary is manual
          labor that grows linearly with your site: every new important page means new keywords to configure,
          and nobody goes back to do it for the archive. And because every trigger uses your configured
          keyword, the anchor profile trends toward the exact-match repetition that internal linking guidance
          has warned against for years.
        </p>
        <p>
          Linkagent automates the layer Internal Link Juicer leaves manual: it discovers which pages relate by
          modeling your actual content, picks varied anchors from sentences you already wrote, and applies
          budgets so the output stays editorial. The trade is that ILJ's core is free forever inside WordPress,
          while Linkagent's hosted plans start at $49 per month, it is free to{" "}
          <Link href="/open-source-internal-linking">self-host</Link>, and it works far beyond WordPress. If you're
          currently maintaining keyword dictionaries, an afternoon with the{" "}
          <Link href="/internal-linking-tool">crawl-based approach</Link> will tell you whether the manual work
          was ever necessary.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Internal Link Juicer vs Linkagent: what's the core difference?",
        a: (
          <>
            ILJ links keyword occurrences you configure by hand; Linkagent discovers related pages by modeling
            your content and proposes specific links with anchors taken from existing sentences. Dictionary
            maintenance versus crawl-based discovery is the whole comparison in one line.
          </>
        ),
        aText:
          "ILJ links keyword occurrences you configure by hand; Linkagent discovers related pages by modeling your content and proposes links with anchors from existing sentences.",
      },
      {
        q: "Can I use both together?",
        a: (
          <>
            Technically yes, but watch total link density. Two automated systems adding links to the same posts
            can exceed sensible budgets fast. If you keep both, keep ILJ's dictionaries small and let one system
            own each section of the site.
          </>
        ),
        aText:
          "Technically yes, but watch total link density. If you keep both, keep ILJ's dictionaries small and let one system own each section of the site.",
      },
    ],
  },
  {
    slug: "linkilo",
    name: "Linkilo",
    tagline: "WordPress link suggestions with cannibalization reports",
    platform: "WordPress",
    matrix: baseMatrix({
      openSource: false,
      platforms: "WordPress only",
      anchors: "Suggested in-editor; you place and edit them",
      implementation: "Writes links into post content",
      free: "Paid license",
    }),
    strengths: [
      "Goes beyond linking into diagnosis: keyword cannibalization and anchor over-use reports",
      "Sentence-level suggestion placement inside the editor",
      "One of the more analysis-minded options in the WordPress ecosystem",
    ],
    weaknesses: [
      "WordPress-only and closed source",
      "Still fundamentally a suggest-then-edit workflow; implementation and upkeep stay manual",
      "Links written into content persist as database edits, like all in-editor tools",
    ],
    verdict: (
      <>
        <p>
          Linkilo's pitch is diagnosis: it doesn't just suggest links, it tells you where your anchor text
          repeats too much and where two posts compete for the same query. Those reports are genuinely the
          right things to look at (anchor distribution and cannibalization are exactly what a careful SEO
          checks by hand), and bundling them into a WordPress plugin is a fair offer for WordPress-native
          teams.
        </p>
        <p>
          The gap is between reporting a problem and closing the loop on it. Linkilo surfaces issues and hands
          you an editor; you still place, phrase, and maintain every link, post by post. Linkagent bakes the
          same concerns into the pipeline itself: anchor variety isn't a report you read, it's a constraint the
          scorer enforces (no anchor exceeding about a third of a target's profile); orphans aren't a list, they
          get priority in the suggestion queue automatically; and shipped links are maintained across re-crawls
          without anyone opening an editor. It is the difference between a dashboard that describes work and an{" "}
          <Link href="/internal-linking-ai-agent">agent that does the work</Link> under your review.
        </p>
        <p>
          As with every WordPress-native tool in this list, platform reach and openness split the audience: if
          you're all-WordPress and want in-editor analysis, Linkilo is a defensible pick; if you want the whole
          loop automated, other platforms covered, or the ability to{" "}
          <Link href="/open-source-internal-linking">read and run the code yourself</Link>, that's Linkagent's
          side of the table.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Does Linkagent detect keyword cannibalization like Linkilo?",
        a: (
          <>
            Not as a named report today. Its topic clustering does surface groups of highly similar pages
            (which is where cannibalization lives), and its anchor-diversity rules prevent the linking side of
            the problem. For query-level cannibalization analysis, Search Console remains the primary source
            either way.
          </>
        ),
        aText:
          "Not as a named report today. Topic clustering surfaces groups of highly similar pages and anchor-diversity rules prevent the linking side of the problem; Search Console remains the primary source for query-level analysis.",
      },
      {
        q: "Which is better for a non-technical site owner?",
        a: (
          <>
            Linkagent's flow is arguably simpler: run a scan, approve suggestions, install a plugin once. There
            are no dictionaries to configure or reports to interpret before value shows up. The{" "}
            <Link href="/internal-link-checker">free checker</Link> gives a taste in 20 seconds.
          </>
        ),
        aText:
          "Linkagent's flow is arguably simpler: run a scan, approve suggestions, install a plugin once. The free checker gives a taste in 20 seconds.",
      },
    ],
  },
];

export function getCompetitor(slug: string): CompetitorDef | undefined {
  return competitors.find((c) => c.slug === slug);
}
