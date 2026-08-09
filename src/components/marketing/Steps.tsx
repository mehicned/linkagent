export function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="bg-panel p-6">
      <div className="mono mb-4 text-xs text-faint">{n}</div>
      <h3 className="font-medium text-[15px]">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{body}</p>
    </div>
  );
}

const DEFAULT_STEPS: { title: string; body: string }[] = [
  {
    title: "Crawl and map",
    body: "Reads your sitemap, crawls every page, and builds a real picture of your content: topics, clusters, orphan pages, and link depth.",
  },
  {
    title: "Score opportunities",
    body: "Finds pages that should link to each other and picks anchor text that already exists in your copy. Balanced, varied, never spammy.",
  },
  {
    title: "Ship with one script",
    body: "A 2 KB script injects links by wrapping existing text. New posts get linked automatically on every re-crawl. No rewrites, no layout shift.",
  },
];

export function HowItWorks({ steps = DEFAULT_STEPS, className = "" }: { steps?: { title: string; body: string }[]; className?: string }) {
  return (
    <section
      id="how-it-works"
      className={`grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3 ${className}`}
    >
      {steps.map((step, i) => (
        <Step key={step.title} n={String(i + 1).padStart(2, "0")} title={step.title} body={step.body} />
      ))}
    </section>
  );
}
