import Link from "next/link";
import { Logo } from "@/components/Logo";
import { FOOTER_COLUMNS } from "@/lib/site-links";

// The site-wide internal linking surface. Columns are data-driven from
// site-links.ts, which the sitemap also reads, so nav and sitemap never drift.
export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h3 className="text-xs font-medium uppercase tracking-[0.14em] text-faint">{column.heading}</h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-muted transition-colors hover:text-body"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-sm text-muted transition-colors hover:text-body">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <div className="flex items-center gap-1.5">
            <Logo className="h-4 w-4 text-accent" />
            <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight">
              Linkagent
            </span>
            <span className="ml-2 text-[13px] text-faint">Internal linking on autopilot.</span>
          </div>
          <p className="text-[13px] text-faint">Open source under AGPL-3.0.</p>
        </div>
      </div>
    </footer>
  );
}
