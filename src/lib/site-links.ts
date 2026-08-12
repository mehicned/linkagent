// Single source of truth for the site's public route map. The footer and
// sitemap both read from here so they can never drift apart.

export const COMPETITOR_SLUGS = [
  "link-whisper",
  "linkboss",
  "linkstorm",
  "internal-link-juicer",
  "linkilo",
] as const;

export type CompetitorSlug = (typeof COMPETITOR_SLUGS)[number];

type StaticRoute = {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly";
};

export const STATIC_ROUTES: StaticRoute[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/internal-linking-tool", priority: 0.9, changeFrequency: "weekly" },
  { path: "/ai-internal-linking", priority: 0.9, changeFrequency: "weekly" },
  { path: "/internal-linking-ai-agent", priority: 0.9, changeFrequency: "weekly" },
  { path: "/internal-link-checker", priority: 0.9, changeFrequency: "weekly" },
  { path: "/automated-internal-linking", priority: 0.8, changeFrequency: "weekly" },
  { path: "/internal-link-audit", priority: 0.8, changeFrequency: "weekly" },
  { path: "/wordpress-internal-linking-plugin", priority: 0.8, changeFrequency: "weekly" },
  { path: "/open-source-internal-linking", priority: 0.8, changeFrequency: "weekly" },
  { path: "/integrations/wordpress", priority: 0.7, changeFrequency: "monthly" },
  { path: "/pricing", priority: 0.8, changeFrequency: "monthly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.2, changeFrequency: "monthly" },
  { path: "/alternatives", priority: 0.7, changeFrequency: "monthly" },
  { path: "/blog", priority: 0.8, changeFrequency: "daily" },
  ...COMPETITOR_SLUGS.map((slug) => ({
    path: `/alternatives/${slug}`,
    priority: 0.7,
    changeFrequency: "monthly" as const,
  })),
];

type FooterLink = { label: string; href: string; external?: boolean };

export const FOOTER_COLUMNS: { heading: string; links: FooterLink[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "Internal linking tool", href: "/internal-linking-tool" },
      { label: "AI internal linking", href: "/ai-internal-linking" },
      { label: "Internal linking AI agent", href: "/internal-linking-ai-agent" },
      { label: "Automated internal linking", href: "/automated-internal-linking" },
      { label: "WordPress internal linking plugin", href: "/wordpress-internal-linking-plugin" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    heading: "Free tools",
    links: [
      { label: "Internal link checker", href: "/internal-link-checker" },
      { label: "Run an internal link audit", href: "/internal-link-audit" },
      { label: "Free site scan", href: "/" },
    ],
  },
  {
    heading: "Compare",
    links: [
      { label: "Link Whisper alternative", href: "/alternatives/link-whisper" },
      { label: "LinkBoss alternative", href: "/alternatives/linkboss" },
      { label: "LinkStorm alternative", href: "/alternatives/linkstorm" },
      { label: "Internal Link Juicer alternative", href: "/alternatives/internal-link-juicer" },
      { label: "Linkilo alternative", href: "/alternatives/linkilo" },
      { label: "All alternatives", href: "/alternatives" },
    ],
  },
  {
    heading: "Learn",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Internal linking guide", href: "/blog/internal-linking" },
      { label: "Anchor text for SEO", href: "/blog/anchor-text" },
      { label: "Find and fix orphan pages", href: "/blog/orphan-pages" },
      { label: "Best internal linking tools", href: "/blog/best-internal-linking-tools" },
      { label: "Internal linking strategy", href: "/blog/internal-linking-strategy" },
    ],
  },
  {
    heading: "Open source",
    links: [
      { label: "GitHub repository", href: "https://github.com/mehicned/linkagent", external: true },
      { label: "Self-hosted internal linking", href: "/open-source-internal-linking" },
      { label: "WordPress integration", href: "/integrations/wordpress" },
      {
        label: "AGPL-3.0 license",
        href: "https://github.com/mehicned/linkagent/blob/master/LICENSE",
        external: true,
      },
      { label: "llms.txt", href: "/llms.txt" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
];
