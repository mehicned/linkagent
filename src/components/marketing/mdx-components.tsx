import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import type { MDXComponents } from "mdx/types";

function Anchor({ href = "", children, ...rest }: ComponentProps<"a">) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  );
}

function Table(props: ComponentProps<"table">) {
  return (
    <div className="overflow-x-auto">
      <table {...props} />
    </div>
  );
}

// A short, highlighted takeaway box. Used in MDX as <Callout>...</Callout>.
function Callout({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <div className="card not-prose my-6 border-l-2 border-l-accent px-5 py-4">
      {title && <p className="mb-1.5 text-sm font-semibold text-body">{title}</p>}
      <div className="text-sm leading-relaxed text-muted [&_a]:border-b [&_a]:border-accent [&_a]:pb-px [&_a]:text-body">
        {children}
      </div>
    </div>
  );
}

export const mdxComponents: MDXComponents = {
  a: Anchor,
  table: Table,
  Callout,
};
