import Link from "next/link";
import { pageMetadata, softwareApplicationSchema } from "@/lib/seo";
import { JsonLd } from "@/components/marketing/JsonLd";
import { PageHero } from "@/components/marketing/PageHero";
import { Faq } from "@/components/marketing/Faq";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata = pageMetadata({
  title: "Pricing: Free While in Beta, Open Source Forever",
  description:
    "Linkagent pricing: everything is free while in beta, and the whole platform is open source under AGPL-3.0 so you can self-host it forever. No credit card, no lock-in.",
  path: "/pricing",
});

const TIERS = [
  {
    name: "Free",
    price: "$0",
    cadence: "Monthly re-crawls",
    blurb: "Everything you need to fix and maintain internal links on a growing site.",
    features: [
      "Full-site crawls and topic modeling",
      "Scored link opportunities with natural anchors",
      "Approve/reject review queue with memory",
      "2 KB embed script + WordPress plugin",
      "Google Search Console performance tracking",
      "Shareable scan reports",
    ],
    cta: { label: "Start free", href: "/signup" },
    highlight: true,
    badge: "Everything free in beta",
  },
  {
    name: "Starter",
    price: "Coming soon",
    cadence: "Weekly re-crawls",
    blurb: "For sites that publish weekly and want links to keep up.",
    features: [
      "Everything in Free",
      "Weekly scheduled re-crawls",
      "New posts linked within days, not weeks",
    ],
    cta: { label: "Free while in beta", href: "/signup" },
    highlight: false,
  },
  {
    name: "Pro",
    price: "Coming soon",
    cadence: "Daily re-crawls",
    blurb: "For publishers and agencies where content moves daily.",
    features: [
      "Everything in Starter",
      "Daily scheduled re-crawls",
      "Built for multi-site agency workflows",
    ],
    cta: { label: "Free while in beta", href: "/signup" },
    highlight: false,
  },
  {
    name: "Self-hosted",
    price: "$0 forever",
    cadence: "Your own cron schedule",
    blurb: "The entire platform, on your infrastructure, under AGPL-3.0.",
    features: [
      "Same code as the hosted product",
      "Your Postgres, your servers, your data",
      "Bring your own Claude key, or none",
      "No plan gates, no phoning home",
    ],
    cta: { label: "View on GitHub", href: "https://github.com/mehicned/linkagent", external: true },
    highlight: false,
  },
];

const FAQS = [
  {
    q: "Is Linkagent actually free right now?",
    a: (
      <>
        Yes. While we are in beta, every hosted feature is free, including the ones that will later belong to
        Starter and Pro. Paid plans will only ever gate re-crawl frequency, not your links: links you have
        shipped stay live.
      </>
    ),
    aText:
      "Yes. While in beta, every hosted feature is free, including future Starter and Pro features. Paid plans will only gate re-crawl frequency, and shipped links stay live.",
  },
  {
    q: "What will paid plans cost when they launch?",
    a: (
      <>
        Pricing is not final. The structure is: Free with monthly re-crawls, Starter with weekly, Pro with
        daily. Beta users will get generous notice before anything changes, and the{" "}
        <Link href="/open-source-internal-linking">self-hosted version</Link> is free forever regardless.
      </>
    ),
    aText:
      "Pricing is not final. The structure is Free with monthly re-crawls, Starter weekly, Pro daily. Beta users get notice before anything changes, and self-hosting is free forever.",
  },
  {
    q: "What happens to my links if I stop paying?",
    a: (
      <>
        Nothing dramatic; that is a deliberate design choice. Approved links are part of your site's link map;
        downgrading changes how often we re-crawl for new opportunities, not whether existing links keep
        working. And because the platform is open source, you can migrate to self-hosting at any time and take
        everything with you.
      </>
    ),
    aText:
      "Downgrading changes how often we re-crawl for new opportunities, not whether existing links keep working. Because the platform is open source, you can migrate to self-hosting at any time.",
  },
  {
    q: "Do I need a credit card to start?",
    a: <>No. The free scan needs no account at all, and the free account needs no card.</>,
    aText: "No. The free scan needs no account at all, and the free account needs no card.",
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
            Free in beta. <span className="text-accent">Open source forever.</span>
          </>
        }
        sub="No credit card, no feature walls during beta, and a self-hosted option that can never be taken away from you."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TIERS.map((tier) => (
          <div
            key={tier.name}
            className={`card flex flex-col p-6 ${tier.highlight ? "border-accent/60" : ""}`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[15px] font-semibold">{tier.name}</h2>
              {tier.badge && <span className="chip border-accent/50 text-accent">{tier.badge}</span>}
            </div>
            <p className="num mt-3 text-3xl font-semibold tracking-tight">{tier.price}</p>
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

      <div className="mt-16">
        <Faq items={FAQS} />
      </div>
      <CtaBand heading="Scan first, decide later" sub="See what your site is missing before you even make an account." />
    </div>
  );
}
