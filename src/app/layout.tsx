import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { RedditPixel } from "@/components/RedditPixel";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Linkagent: Open Source AI Internal Linking Software",
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Open source AI internal linking software. Crawl your site, get scored link opportunities with natural anchor text, and ship them with one tiny script.",
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body className="min-h-screen">
        {/* Applies the stored theme before first paint; dark is the default. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("la-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`,
          }}
        />
        {children}
        <RedditPixel />
      </body>
    </html>
  );
}
