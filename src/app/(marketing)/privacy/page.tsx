import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { Prose } from "@/components/marketing/Prose";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How Linkagent collects, uses, and protects data: accounts, crawled site content, the embed script, and your rights.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl py-16">
      <h1 className="text-[34px] font-semibold tracking-[-0.03em]">Privacy Policy</h1>
      <p className="mt-2 text-sm text-faint">Effective: August 12, 2026</p>
      <div className="mt-8">
        <Prose>
          <p>
            Linkagent (&quot;we&quot;, &quot;us&quot;) provides internal linking software at linkagent.app. This
            policy explains what we collect, why, and what your rights are. The short version: we collect what
            the product needs to work, we set no cookies on your visitors, and we never sell data.
          </p>

          <h2>What we collect</h2>
          <p><strong>Account data.</strong> Your email address, a display name, and a hashed password. We use it to operate your account and send transactional email (such as password resets).</p>
          <p>
            <strong>Site data.</strong> When you add a site (or run a free scan), our crawler fetches its
            publicly accessible pages and stores page text, titles, structure, the internal link graph, and the
            link suggestions and decisions generated from them. This is the product working as described: we
            only crawl sites you point us at, and we respect robots.txt.
          </p>
          <p>
            <strong>Search Console data.</strong> If you connect Google Search Console, we store an OAuth token
            and retrieve performance rows (clicks, impressions, queries) for the properties you choose. You can
            disconnect at any time, which stops retrieval.
          </p>
          <p>
            <strong>Visitor data: none.</strong> The embed script that serves links on your site sets no
            cookies, uses no fingerprinting, and collects no visitor identity. Click counting is a single
            anonymous beacon recording that a link between two paths was clicked on a given day — a counter,
            not a profile.
          </p>
          <p><strong>Technical logs.</strong> Standard server logs (IP, user agent, timestamps) retained briefly by our hosting provider for security and debugging.</p>
          <p>
            <strong>Analytics and advertising measurement.</strong> Our own pages load Google Analytics 4 and,
            while we are running ads, the Reddit advertising pixel. They record page views, account creation,
            and subscription purchases so we know which pages and campaigns work. Google Analytics sets cookies
            in your browser for this. Both run only on linkagent.app, never in the embed script on your site,
            and self-hosted instances load neither (each is off unless its ID is configured). You can block
            them with any content blocker without affecting the product.
          </p>

          <h2>AI processing</h2>
          <p>
            Parts of the product use Anthropic&apos;s Claude API: clustering page titles into topics, reviewing
            link suggestions, and drafting content-patch sentences. Excerpts of your crawled site content are
            sent to Anthropic for this processing under their commercial API terms. Self-hosted instances
            control this entirely (it runs only if you configure a key).
          </p>

          <h2>Service providers</h2>
          <p>
            We use Vercel (hosting), Neon (database), Anthropic (AI processing), Google (Search Console API,
            only if you connect it), Resend (transactional email), Stripe (payments), Google Analytics and
            Reddit (site analytics and advertising measurement, on our own pages only). Stripe processes card
            details directly; we never store card numbers ourselves.
          </p>

          <h2>Retention and deletion</h2>
          <p>
            Removing a site from your dashboard deletes its crawled pages, link graph, suggestions, and
            decisions. Deleting your account removes your account data and all of your sites&apos; data. Free
            scan results are retained so shareable report links keep working; contact us to remove one.
          </p>

          <h2>Your rights</h2>
          <p>
            You can access, correct, export, or delete your data. Most of it is directly visible and deletable
            in the dashboard; for anything else, email us and we will handle it within 30 days. If you are in
            the EU/EEA or UK, these rights are backed by the GDPR; our legal basis for processing is the
            contract with you (running the service) and legitimate interest (security, improvement).
          </p>

          <h2>Changes and contact</h2>
          <p>
            If this policy changes materially, we will note it here with a new effective date and notify account
            holders by email. Questions or requests:{" "}
            <a href="mailto:mehicned@gmail.com">mehicned@gmail.com</a>. See also our{" "}
            <Link href="/terms">Terms of Service</Link>.
          </p>
        </Prose>
      </div>
    </article>
  );
}
