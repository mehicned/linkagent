import Link from "next/link";
import type { LandingDef } from "@/components/marketing/LandingTemplate";

export const def: LandingDef = {
  path: "/integrations/wordpress",
  meta: {
    title: "WordPress Integration: Set Up Linkagent in Two Minutes",
    description:
      "Connect Linkagent to WordPress: install the plugin, paste your site key, and approved internal links go live with zero content edits. Works with any theme or builder.",
  },
  hero: {
    eyebrow: "Integration guide",
    title: (
      <>
        Linkagent <span className="text-accent">+ WordPress</span>
      </>
    ),
    sub: "Two minutes from install to live links: the plugin loads one deferred script, and every heavy job runs outside your WordPress install.",
    showScan: false,
  },
  sections: [
    {
      kind: "steps",
      steps: [
        {
          title: "Scan and connect",
          body: "Run a free scan of your site on linkagent.app, create your account, and grab the site key from the install page in your dashboard.",
        },
        {
          title: "Install the plugin",
          body: "Add the Linkagent plugin to WordPress, paste your site key into Settings → Linkagent, and save. That is the entire configuration.",
        },
        {
          title: "Review and ship",
          body: "Approve suggestions in the Linkagent dashboard. Approved links appear on your site immediately, injected at render time, never written into your posts.",
        },
      ],
    },
    {
      kind: "prose",
      heading: "How the integration works under the hood",
      body: (
        <>
          <p>
            The plugin does exactly one job on the front end: it prints the Linkagent embed script (about 2 KB,
            loaded with <code className="mono text-body">defer</code>) on your public pages. The script fetches
            your site's approved link map and wraps matching phrases in your rendered content with links. Nothing
            is added to wp-admin, nothing runs in the background, and your <code className="mono text-body">post_content</code>{" "}
            is never modified. Editors, logged-in previews, and admin screens are automatically excluded.
          </p>
          <p>
            Because injection happens on the rendered page, the integration is indifferent to how the page was
            produced: Gutenberg, Classic editor, Elementor, Divi, or a headless setup with WordPress as the
            backend all behave identically. Caching plugins are fine too: the script is static and cacheable,
            and the link map is fetched with its own cache headers.
          </p>
          <p>
            Prefer no client-side JavaScript? Fetch the link map from the API in your theme and apply the links
            in PHP at render time: the endpoint returns source URL, target URL, anchor, and sentence context
            for every approved link. Full details are in the{" "}
            <Link href="/wordpress-internal-linking-plugin">WordPress internal linking plugin</Link> overview and
            the{" "}
            <a href="https://github.com/mehicned/linkagent" target="_blank" rel="noopener noreferrer">
              GitHub README
            </a>
            .
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      q: "Does it work with WordPress multisite?",
      a: (
        <>
          Yes; each site in the network gets its own site key, so every site keeps its own crawl, suggestions,
          and review queue.
        </>
      ),
      aText: "Yes. Each site in the network gets its own site key with its own crawl, suggestions, and review queue.",
    },
    {
      q: "Will it conflict with my caching plugin?",
      a: (
        <>
          No. The embed script is a static file served with long cache headers, and pages are modified in the
          visitor's browser after load; cached HTML stays valid. Server-side caching, CDNs, and optimizers like
          WP Rocket coexist fine.
        </>
      ),
      aText:
        "No. The embed script is static with long cache headers and pages are modified in the browser after load, so cached HTML stays valid. Caching plugins and CDNs coexist fine.",
    },
    {
      q: "Can I exclude certain posts or pages?",
      a: (
        <>
          Yes; rejection is per-link in the review queue, and pages you never want touched simply never have
          their suggestions approved. Nothing is ever injected without an approval.
        </>
      ),
      aText:
        "Yes. Rejection is per-link in the review queue, and nothing is ever injected without an approval, so pages you never want touched are simply never approved.",
    },
  ],
  related: [
    { label: "WordPress internal linking plugin", href: "/wordpress-internal-linking-plugin" },
    { label: "How to add internal links in WordPress", href: "/blog/internal-linking-wordpress" },
    { label: "Self-host Linkagent", href: "/open-source-internal-linking" },
  ],
};
