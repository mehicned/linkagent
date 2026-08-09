import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { STATIC_ROUTES } from "@/lib/site-links";
import { CATEGORIES, getAllPosts } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const categoryEntries: MetadataRoute.Sitemap = Object.keys(CATEGORIES).map((category) => ({
    url: absoluteUrl(`/blog/category/${category}`),
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  const postEntries: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: post.updated ?? post.date,
    changeFrequency: "monthly",
    priority: post.slug === "internal-linking" ? 0.9 : 0.7,
  }));

  return [...staticEntries, ...categoryEntries, ...postEntries];
}
