import type { Metadata } from "next";
import type {
  BlogPosting,
  BreadcrumbList,
  FAQPage,
  Organization,
  SoftwareApplication,
  WithContext,
} from "schema-dts";

export const SITE_URL = "https://linkagent.app";
export const SITE_NAME = "Linkagent";
export const GITHUB_URL = "https://github.com/mehicned/linkagent";

export const AUTHOR = {
  name: "Nedim Mehić",
  image: "/ned.png",
  url: "https://github.com/mehicned",
};

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path === "/" ? "" : path}`;
}

// The default OG image (rendered by src/app/opengraph-image.tsx). Pages must
// reference it explicitly: a page-level `openGraph` export replaces the
// inherited one wholesale (shallow merge), which would otherwise drop the
// image. Colocated file-convention images (e.g. blog posts) still win.
export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Linkagent: open source AI internal linking software",
};

// Every marketing page builds its metadata through this factory so canonical,
// OpenGraph, and Twitter stay consistent and per-page.
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  ogType?: "website" | "article";
}): Metadata {
  const { title, description, path, noindex, ogType } = opts;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: ogType ?? "website",
      locale: "en_US",
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function organizationSchema(): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.svg`,
    sameAs: [GITHUB_URL],
  };
}

export function softwareApplicationSchema(): WithContext<SoftwareApplication> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    url: SITE_URL,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "SEO software",
    operatingSystem: "Web",
    description:
      "Open source AI internal linking software. Crawls your site, finds missing internal links with natural anchor text, and ships them with one small script.",
    offers: {
      "@type": "AggregateOffer",
      // Self-hosted (AGPL) is $0; hosted plans are Starter $19/mo and Pro $49/mo.
      lowPrice: "0",
      highPrice: "49",
      priceCurrency: "USD",
      offerCount: 3,
    },
    license: "https://www.gnu.org/licenses/agpl-3.0.html",
    softwareHelp: { "@type": "CreativeWork", url: GITHUB_URL },
  };
}

export function faqSchema(items: { q: string; a: string }[]): WithContext<FAQPage> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export function blogPostingSchema(post: {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  image?: string;
}): WithContext<BlogPosting> {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    url: absoluteUrl(`/blog/${post.slug}`),
    image: post.image
      ? [absoluteUrl(post.image), absoluteUrl(`/blog/${post.slug}/opengraph-image`)]
      : absoluteUrl(`/blog/${post.slug}/opengraph-image`),
    author: {
      "@type": "Person",
      name: AUTHOR.name,
      url: AUTHOR.url,
      image: absoluteUrl(AUTHOR.image),
    },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

// Escapes < so untrusted strings can't close the script tag (XSS), per the
// Next.js JSON-LD guide.
export function serializeJsonLd(data: object | object[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
