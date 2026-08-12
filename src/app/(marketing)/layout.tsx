import { MarketingNav } from "@/components/marketing/MarketingNav";
import { Footer } from "@/components/marketing/Footer";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line sticky top-0 z-40 bg-ink/85 backdrop-blur-sm">
        <MarketingNav />
      </header>
      <main className="mx-auto max-w-6xl px-5 pb-24">{children}</main>
      <Footer />
    </>
  );
}
