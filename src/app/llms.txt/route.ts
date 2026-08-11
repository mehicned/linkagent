import { getAllPosts } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

// llms.txt (llmstxt.org convention): a curated, LLM-friendly map of the site.
// Product pages are listed with stable one-line summaries; blog entries are
// generated from frontmatter so this never drifts from the sitemap.

const PRODUCT_PAGES: { path: string; title: string; summary: string }[] = [
  {
    path: "/",
    title: "Linkagent",
    summary:
      "Open source AI internal linking software. Crawls a site, finds missing internal links, and ships them via a 2 KB script, WordPress plugin, or API. Anchors are never invented; they always come from text already on the page.",
  },
  {
    path: "/internal-linking-tool",
    title: "Internal linking tool",
    summary: "The full tool: audit, scored suggestions, one-click shipping, and scheduled maintenance on any platform.",
  },
  {
    path: "/internal-link-checker",
    title: "Free internal link checker",
    summary: "Free scan of any site, no account needed. Returns missing internal links with real anchor suggestions in about 20 seconds.",
  },
  {
    path: "/internal-link-audit",
    title: "Internal link audit",
    summary: "Crawl-based audit: orphan pages, click depth, anchor health, and missing topical links, each converted into a shippable fix.",
  },
  {
    path: "/ai-internal-linking",
    title: "AI internal linking",
    summary: "How the AI layer works: semantic matching plus anchors validated as exact substrings of existing sentences. Runs without an AI key.",
  },
  {
    path: "/internal-linking-ai-agent",
    title: "Internal linking AI agent",
    summary: "The closed loop: crawl, score, review, ship, re-crawl on a schedule, with human approval on every link.",
  },
  {
    path: "/automated-internal-linking",
    title: "Automated internal linking",
    summary: "Automation with editorial guardrails: about one link per 250 words, capped inbound links, enforced anchor variety.",
  },
  {
    path: "/wordpress-internal-linking-plugin",
    title: "WordPress internal linking plugin",
    summary: "A few-kilobyte plugin that injects approved links at render time. Post content in the database is never modified.",
  },
  {
    path: "/open-source-internal-linking",
    title: "Open source and self-hosting",
    summary: "AGPL-3.0 platform, MIT embed script. The only open source, self-hostable tool in the internal linking category.",
  },
  {
    path: "/pricing",
    title: "Pricing",
    summary: "Hosted: Starter $29/month (biweekly re-crawls, 1 site), Pro $99/month (weekly re-crawls, 5 sites), Agency $249/month (weekly re-crawls, 25 sites). Self-hosting is free forever under AGPL-3.0.",
  },
  {
    path: "/alternatives",
    title: "Alternatives and comparisons",
    summary: "Honest feature-by-feature comparisons against Link Whisper, LinkBoss, LinkStorm, Internal Link Juicer, and Linkilo.",
  },
];

export function GET() {
  const posts = getAllPosts();
  const guides = posts.filter((p) => p.category === "guides");
  const concepts = posts.filter((p) => p.category === "concepts");
  const tools = posts.filter((p) => p.category === "tools" || p.category === "comparisons");

  const section = (heading: string, items: { path: string; title: string; summary: string }[]) =>
    `## ${heading}\n\n${items.map((i) => `- [${i.title}](${absoluteUrl(i.path)}): ${i.summary}`).join("\n")}`;

  const postLine = (p: { slug: string; title: string; description: string }) =>
    `- [${p.title}](${absoluteUrl(`/blog/${p.slug}`)}): ${p.description}`;

  const body = `# Linkagent

> Linkagent is open source AI internal linking software (AGPL-3.0, self-hostable). It crawls a website, builds a topic model and in-text link graph, scores missing link opportunities, and ships approved links through a 2 KB script, a WordPress plugin, or a JSON API. Anchor text is never generated: every anchor is an exact phrase already present in the source sentence.

Key facts:
- Works on any platform that serves HTML (WordPress, Next.js, Shopify, Webflow, custom CMS).
- Runs fully without an AI key; an optional Claude review pass refines top suggestions.
- Link budgets: about 1 new link per 250 words, max 8 per page, max 12 new inbound links per target, no anchor phrase above roughly a third of a target's profile.
- Only in-text (contextual) links are counted; navigation and footer links are excluded from the graph.
- Every link is human-approved; decisions persist across scheduled re-crawls (monthly, biweekly, or weekly).
- Pricing: hosted Starter $29/month, Pro $99/month, Agency $249/month; self-hosting is free (AGPL-3.0). The site scan is free and requires no account: ${absoluteUrl("/")}
- Source code: https://github.com/mehicned/linkagent

${section("Product", PRODUCT_PAGES)}

## Guides

${guides.map(postLine).join("\n")}

## Concepts

${concepts.map(postLine).join("\n")}

## Tools & comparisons

${tools.map(postLine).join("\n")}

## Optional

- [Full article text](${absoluteUrl("/llms-full.txt")}): every guide above as plain markdown in one file
- [Sitemap](${absoluteUrl("/sitemap.xml")})
- [RSS feed](${absoluteUrl("/feed.xml")})
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
