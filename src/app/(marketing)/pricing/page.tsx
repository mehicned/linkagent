import Link from "next/link";
import { pageMetadata, softwareApplicationSchema } from "@/lib/seo";
import { JsonLd } from "@/components/marketing/JsonLd";
import { PageHero } from "@/components/marketing/PageHero";
import { Faq } from "@/components/marketing/Faq";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata = pageMetadata({
  title: "Pricing: Hosted from $19/mo, Self-Hosted Free",
  description:
    "Linkagent pricing: hosted plans from $19/month for weekly crawls, $49/month for daily crawls across up to 10 sites. Self-hosting is free forever under AGPL-3.0.",
  path: "/pricing",
});

const TIERS = [
  {
    name: "Starter",
    price: "$19",
    period: "/month",
    cadence: "Weekly re-crawls · 1 site",
    blurb: "The full agent for one site: crawl, score, review, ship, and keep it linked as you publish.",
    features: [
      "Full-site crawls and topic modeling",
      "Scored link opportunities with natural anchors",
      "Approve/reject review queue with memory",
      "2 KB embed script + WordPress plugin + API",
      "AI link review included",
      "Google Search Console performance tracking",
    ],
    cta: { label: "Get started", href: "/signup" },
    highlight: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "/month",
    cadence: "Daily re-crawls · up to 10 sites",
    blurb: "For publishers and agencies where content moves daily and more than one site needs the loop.",
    features: [
      "Everything in Starter",
      "Daily scheduled re-crawls",
      "Up to 10 sites in one dashboard",
      "New posts linked within a day of publishing",
    ],
    cta: { label: "Get started", href: "/signup" },
    highlight: true,
    badge: "Best for growing sites",
  },
  {
    name: "Self-hosted",
    price: "$0",
    period: "forever",
    cadence: "Your servers · your cron schedule",
    blurb: "The entire platform, on your infrastructure, under AGPL-3.0. Same code as hosted.",
    features: [
      "Every feature, no plan gates",
      "Your Postgres, your servers, your data",
      "Bring your own Claude key, or none",
      "Community support via GitHub",
    ],
    cta: { label: "View on GitHub", href: "https://github.com/mehicned/linkagent", external: true },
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
    q: "Do both plans include the AI review?",
    a: (
      <>
        Yes. Every hosted plan includes the full engine: crawling, topic modeling, scoring, and the AI anchor
        review. Plans differ on re-crawl frequency and site count, not on intelligence.
      </>
    ),
    aText:
      "Yes. Every hosted plan includes the full engine: crawling, topic modeling, scoring, and the AI anchor review. Plans differ on re-crawl frequency and site count, not on intelligence.",
  },
];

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
        sub="Hosted plans from $19/month. Prefer your own servers? Self-hosting is free under AGPL-3.0, no strings."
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
                  <svg
                    viewBox="0 0 12 12"
                    className="mt-1 h-3 w-3 shrink-0 text-accent"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M2.5 6.5 5 9l4.5-5.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-6">
              {tier.cta.external ? (
                <a
                  href={tier.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`btn w-full justify-center ${tier.highlight ? "btn-primary" : "btn-ghost"}`}
                >
                  {tier.cta.label}
                </a>
              ) : (
                <Link
                  href={tier.cta.href}
                  className={`btn w-full justify-center ${tier.highlight ? "btn-primary" : "btn-ghost"}`}
                >
                  {tier.cta.label}
                </Link>
              )}
            </div>
          </div>
        ))}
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
