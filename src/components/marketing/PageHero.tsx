import type { ReactNode } from "react";

export function PageHero({
  eyebrow,
  title,
  sub,
  children,
  align = "center",
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  children?: ReactNode;
  align?: "center" | "left";
}) {
  const alignment = align === "center" ? "mx-auto text-center" : "";
  return (
    <section className={`max-w-3xl pt-16 pb-12 ${alignment}`}>
      {eyebrow && (
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.14em] text-faint">{eyebrow}</p>
      )}
      <h1 className="text-[38px] md:text-[46px] font-semibold tracking-[-0.03em] leading-[1.08]">{title}</h1>
      {sub && <p className={`mt-5 text-muted text-[17px] leading-relaxed ${align === "center" ? "mx-auto" : ""} max-w-2xl`}>{sub}</p>}
      {children}
    </section>
  );
}
