import Link from "next/link";
import type { LandingDef } from "@/components/marketing/LandingTemplate";

export const def: LandingDef = {
  path: "/wordpress-internal-linking-plugin",
  meta: {
    title: "WordPress Internal Linking Plugin: Light, Safe, Automatic",
    description:
      "A WordPress internal linking plugin that never edits your posts. The heavy crawling and AI scoring run outside WordPress; the plugin just ships approved links. Free.",
  },
  hero: {
    eyebrow: "WordPress plugin · Zero content edits",
    title: (
      <>
        The WordPress plugin for internal linking that <span className="text-accent">never touches your posts</span>
      </>
    ),
    sub: "Most WordPress linking plugins rewrite your post content in the database and slow wp-admin to a crawl. Linkagent's plugin is a few kilobytes: it loads the embed script, and every heavy job (crawling, scoring, AI review) runs outside your WordPress install.",
    showScan: true,
  },
  softwareSchema: true,
  sections: [
    {
      kind: "prose",
      heading: "Why the architecture matters on WordPress",
      body: (
        <>
          <p>
            WordPress internal linking plugins traditionally do everything inside WordPress: they scan your posts
            with PHP on your web server, store suggestion indexes in wp_postmeta, and write links directly into
            your post content. That architecture has real costs. Large sites see admin slowdowns and database
            bloat. Links hardcoded into content mean that removing the plugin (or changing your linking strategy)
            requires editing every post again. And the analysis is limited to whatever your PHP process can
            manage between timeouts.
          </p>
          <p>
            Linkagent flips this. The crawl, the topic modeling, the opportunity scoring, and the optional AI
            review all run in the Linkagent app (hosted or{" "}
            <Link href="/open-source-internal-linking">self-hosted</Link>) where they can take their time and use
            a real content model. WordPress only does what WordPress is good at: serving pages. The plugin adds
            one deferred script tag that injects your approved links at render time by wrapping text that is
            already in the page. Your post_content in the database is never modified. Deactivate the plugin and
            your content is exactly as you wrote it.
          </p>
          <p>
            Setup takes about two minutes: install the plugin, paste your site key, done. From then on it behaves
            like <Link href="/automated-internal-linking">automated internal linking</Link> should. New posts get
            picked up on every scheduled crawl and linked into your existing content, with anchors taken from
            sentences you already wrote. It works with any theme and any page builder, because it operates on the
            rendered HTML rather than the editor markup.
          </p>
        </>
      ),
    },
    {
      kind: "features",
      heading: "Built for real WordPress sites",
      items: [
        {
          title: "No database bloat",
          body: "No suggestion tables, no postmeta indexes, no background PHP crawlers. The plugin stores exactly two options: your site key and host.",
        },
        {
          title: "Theme and builder agnostic",
          body: "Gutenberg, Classic, Elementor, Divi: links are injected into the rendered page, so it works the same everywhere and never fights your editor.",
        },
        {
          title: "Reversible by design",
          body: "Links live in the injection layer, not in post_content. Deactivate the plugin and every post is untouched, byte for byte.",
        },
        {
          title: "Editorial control kept",
          body: "Every link is approved in the Linkagent review queue before it appears on your site, and your decisions persist across re-crawls.",
        },
      ],
    },
  ],
  faqs: [
    {
      q: "Does the plugin work with Yoast or Rank Math?",
      a: (
        <>
          Yes. Linkagent operates on rendered pages and does not touch your SEO plugin's territory: titles,
          metas, sitemaps, or schema. Yoast and Rank Math offer basic link suggestions in the editor sidebar;
          Linkagent replaces the manual work those suggestions still leave you with.
        </>
      ),
      aText:
        "Yes. Linkagent operates on rendered pages and does not touch your SEO plugin's territory. Yoast and Rank Math offer basic editor suggestions; Linkagent replaces the manual work those still leave you with.",
    },
    {
      q: "Will it slow my WordPress site down?",
      a: (
        <>
          No. The embed script is about 2 KB, loads with <code>defer</code>, and wraps existing text without
          adding or moving elements, so there is no layout shift and no render blocking. Nothing runs in
          wp-admin at all.
        </>
      ),
      aText:
        "No. The embed script is about 2 KB, loads deferred, and wraps existing text without adding or moving elements, so there is no layout shift or render blocking. Nothing runs in wp-admin.",
    },
    {
      q: "Is the WordPress internal linking plugin free?",
      a: (
        <>
          The plugin itself is free (GPL). The hosted platform starts at $49 per month; see{" "}
          <Link href="/pricing">pricing</Link>. And because the platform is AGPL open source, you can also point
          the plugin at your own self-hosted instance at no cost.
        </>
      ),
      aText:
        "The plugin itself is free (GPL). The hosted platform starts at $49 per month, and because it is AGPL open source you can also point the plugin at your own self-hosted instance at no cost.",
    },
    {
      q: "What about links in posts I write next week?",
      a: (
        <>
          They are handled automatically. On the next scheduled crawl, new posts join the topic model and the
          agent proposes links in both directions: into the new post so it is not an orphan, and out of it to
          your related content. Approve them and they ship instantly.
        </>
      ),
      aText:
        "Handled automatically. On the next scheduled crawl, new posts join the topic model and the agent proposes links in both directions. Approve them and they ship instantly.",
    },
    {
      q: "Can I render the links server-side instead of using the script?",
      a: (
        <>
          Yes; fetch your site's link map from the API and apply it during rendering or at build time. The
          script is the zero-effort path; the API is there for teams that want no client-side JavaScript at all.
          Setup details are on the <Link href="/integrations/wordpress">WordPress integration page</Link>.
        </>
      ),
      aText:
        "Yes. Fetch your site's link map from the API and apply it during rendering or at build time. The script is the zero-effort path; the API serves teams that want no client-side JavaScript.",
    },
  ],
  related: [
    { label: "WordPress integration setup", href: "/integrations/wordpress" },
    { label: "Automated internal linking", href: "/automated-internal-linking" },
    { label: "How to add internal links in WordPress", href: "/blog/internal-linking-wordpress" },
    { label: "Link Whisper alternative", href: "/alternatives/link-whisper" },
  ],
};
