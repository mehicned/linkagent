import Link from "next/link";
import { pageMetadata, softwareApplicationSchema } from "@/lib/seo";
import { JsonLd } from "@/components/marketing/JsonLd";
import { PageHero } from "@/components/marketing/PageHero";
import { Faq } from "@/components/marketing/Faq";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata = pageMetadata({
  title: "Pricing: Hosted from $49/mo, Self-Hosted Free",
  description:
    "Linkagent pricing: Starter $49/mo, Pro $99/mo for daily crawls across 5 sites, Agency $249/mo for 25 sites. Self-hosting is free forever under AGPL-3.0.",
  path: "/pricing",
});

const TIERS = [
  {
    name: "Starter",
    price: "$49",
    period: "/month",
    cadence: "1 site · weekly re-crawls",
    blurb: "The full agent for one site: crawl, score, review, ship, and keep it linked as you publish.",
    features: [
      "Full-site crawls up to 200 pages",
      "Scored link opportunities with natural anchors",
      "AI link review and content edit suggestions",
      "Approve/reject review queue with memory",
      "2 KB embed script + WordPress plugin + API",
      "Google Search Console performance tracking",
    ],
    cta: { label: "Get started", href: "/signup" },
    highlight: false,
  },
  {
    name: "Pro",
    price: "$99",
    period: "/month",
    cadence: "5 sites · daily re-crawls",
    blurb: "For publishers where content moves daily: new posts get linked within a day, across a small portfolio.",
    features: [
      "Everything in Starter",
      "Daily scheduled re-crawls",
      "Up to 5 sites in one dashboard",
      "Crawls up to 1,000 pages per site",
    ],
    cta: { label: "Get started", href: "/signup" },
    highlight: true,
    badge: "Best for growing sites",
  },
  {
    name: "Agency",
    price: "$249",
    period: "/month",
    cadence: "25 sites · daily re-crawls",
    blurb: "Run the loop across a client roster, with shareable reports for every site you manage.",
    features: [
      "Everything in Pro",
      "Up to 25 sites in one dashboard",
      "Crawls up to 5,000 pages per site",
      "Shareable client-facing reports",
    ],
    cta: { label: "Get started", href: "/signup" },
    highlight: false,
  },
];

const FAQS = [
  {
    q: "Is there a free plan?",
    a: (
      <>
        Not for the hosted product. Two things are free instead: the{" "}
        <Link href="/internal-link-checker">internal link checker</Link> (scan any site, no account needed) and{" "}
        <Link href="/open-source-internal-linking">self-hosting</Link>, which is free forever under AGPL-3.0.
        Hosted crawling, storage, and AI review cost real money to run; honest pricing beats a free tier that
        has to cut corners.
      </>
    ),
    aText:
      "Not for the hosted product. The internal link checker is free with no account, and self-hosting is free forever under AGPL-3.0. Hosted crawling, storage, and AI review cost real money to run; honest pricing beats a free tier that has to cut corners.",
  },
  {
    q: "When am I charged?",
    a: (
      <>
        Checkout is rolling out now. Until it is live, new accounts run in early access on Starter terms with no
        charge; when billing launches you pick a plan before anything is billed. Nobody is ever charged without
        explicitly entering payment details.
      </>
    ),
    aText:
      "Checkout is rolling out now. Until it is live, new accounts run in early access on Starter terms with no charge. When billing launches you pick a plan before anything is billed.",
  },
  {
    q: "What happens to my links if I cancel?",
    a: (
      <>
        Links shipped through the script stop being served when a subscription ends, but nothing is destroyed:
        your crawl data, decisions, and link map can be exported, and because the platform is{" "}
        <Link href="/open-source-internal-linking">open source</Link>, you can move to a self-hosted instance
        and keep serving the same links at no cost.
      </>
    ),
    aText:
      "Links shipped through the script stop being served when a subscription ends, but your crawl data, decisions, and link map can be exported, and you can move to a free self-hosted instance and keep serving the same links.",
  },
  {
    q: "Why is self-hosting free if hosted costs money?",
    a: (
      <>
        Because the software is open source and the hosted fee pays for infrastructure and operations, not the
        code: crawl compute, storage, the AI review pass, and someone on call. Run those yourself and you owe us
        nothing. That is the deal AGPL makes, and we like it.
      </>
    ),
    aText:
      "Because the software is open source and the hosted fee pays for infrastructure and operations, not the code. Run those yourself and you owe us nothing.",
  },
  {
    q: "Do all plans include the AI review and content edits?",
    a: (
      <>
        Yes. Every hosted plan includes the full engine: crawling, topic modeling, scoring, the AI anchor
        review, and AI-suggested content edits. Plans differ on site count, crawl size, and re-crawl frequency,
        not on intelligence.
      </>
    ),
    aText:
      "Yes. Every hosted plan includes the full engine: crawling, topic modeling, scoring, the AI anchor review, and AI-suggested content edits. Plans differ on site count, crawl size, and re-crawl frequency, not on intelligence.",
  },
];

function Check({ className = "text-accent" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      className={`mt-1 h-3 w-3 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M2.5 6.5 5 9l4.5-5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PricingPage() {
  return (
    <div>
      <JsonLd data={softwareApplicationSchema()} />
      <PageHero
        eyebrow="Pricing"
        title={
          <>
            Simple pricing. <span className="text-accent">Open source forever.</span>
          </>
        }
        sub="Three hosted plans that pay for the infrastructure. Prefer your own servers? Self-hosting is free under AGPL-3.0, no strings."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`card flex flex-col p-6 ${tier.highlight ? "border-accent/60" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold">{tier.name}</h2>
              {tier.badge && <span className="chip border-accent/50 text-accent">{tier.badge}</span>}
            </div>
            <p className="mt-3">
              <span className="num text-3xl font-semibold tracking-tight">{tier.price}</span>
              <span className="ml-1 text-sm text-faint">{tier.period}</span>
            </p>
            <p className="mt-1 text-[13px] text-faint">{tier.cadence}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{tier.blurb}</p>
            <ul className="mt-4 space-y-2.5">
              {tier.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-sm text-muted">
                  <Check />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-6">
              <Link
                href={tier.cta.href}
                className={`btn w-full justify-center ${tier.highlight ? "btn-primary" : "btn-ghost"}`}
              >
                {tier.cta.label}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Self-hosted: full-width band in reversed colors, the open source
          statement underneath the commercial tiers. */}
      <div className="mt-4 rounded-xl bg-accent p-6 text-ink md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <h2 className="text-[17px] font-semibold">Self-hosted</h2>
              <span className="rounded-full border border-ink/25 px-2.5 py-0.5 text-[11.5px] font-semibold uppercase tracking-wide">
                $0 forever · AGPL-3.0
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed opacity-80">
              The entire platform on your infrastructure: same code as hosted, every feature, no plan gates.
              Your Postgres, your servers, your cron schedule, your Claude key (or none).
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              {["Every feature, ungated", "Your data never leaves", "Community support on GitHub"].map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm font-medium">
                  <Check className="text-ink" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <a
            href="https://github.com/mehicned/linkagent"
            target="_blank"
            rel="noopener noreferrer"
            className="btn shrink-0 bg-ink text-body hover:opacity-90"
          >
            View on GitHub
          </a>
        </div>
      </div>

      <p className="mt-6 text-center text-[13px] text-faint">
        Checkout is rolling out: new accounts currently run in early access on Starter terms, and you will
        choose a plan before anything is billed.
      </p>

      <div className="mt-16">
        <Faq items={FAQS} />
      </div>
      <CtaBand
        heading="Scan first, decide later"
        sub="The free scan needs no account. See what your site is missing before you spend a dollar."
      />
    </div>
  );
}
