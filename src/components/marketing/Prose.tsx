import type { ReactNode } from "react";

// Typography wrapper for long-form content, mapped to the site's dark/lime
// tokens in globals.css (.prose overrides).
export function Prose({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`prose prose-invert max-w-none ${className}`}>{children}</div>;
}
