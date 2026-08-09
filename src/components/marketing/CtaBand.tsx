import { ScanWidget } from "./ScanWidget";

export function CtaBand({
  heading = "See what your site is missing",
  sub = "Run a free scan. No account needed, results in about 20 seconds.",
}: {
  heading?: string;
  sub?: string;
}) {
  return (
    <section className="card my-16 border-line2 px-6 py-12 text-center">
      <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">{heading}</h2>
      <p className="mx-auto mt-3 max-w-xl text-muted">{sub}</p>
      <ScanWidget variant="band" />
    </section>
  );
}
