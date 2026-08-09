import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";

export const CATEGORIES = {
  guides: {
    label: "Guides",
    description: "Step-by-step internal linking guides: audits, strategy, and workflows that move rankings.",
  },
  concepts: {
    label: "Concepts",
    description: "The ideas behind internal linking: anchor text, link equity, site structure, and topical authority.",
  },
  tools: {
    label: "Tools",
    description: "Internal linking tools and SEO automation compared, tested, and explained.",
  },
  comparisons: {
    label: "Comparisons",
    description: "How internal linking tools stack up against each other.",
  },
} as const;

export type Category = keyof typeof CATEGORIES;

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  category: Category;
  keywords: string[];
  related: string[];
  draft: boolean;
  readingMinutes: number;
  // Public path of the featured image, resolved by convention from
  // public/blog/<slug>.<ext> so frontmatter never has to track it.
  image?: string;
};

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const IMAGE_DIR = path.join(process.cwd(), "public", "blog");
const IMAGE_EXTS = [".webp", ".jpg", ".jpeg", ".png"];

function findFeaturedImage(slug: string): string | undefined {
  for (const ext of IMAGE_EXTS) {
    if (fs.existsSync(path.join(IMAGE_DIR, `${slug}${ext}`))) return `/blog/${slug}${ext}`;
  }
  return undefined;
}

function parsePost(file: string): { meta: PostMeta; content: string } {
  const slug = file.replace(/\.mdx$/, "");
  const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
  const { data, content } = matter(raw);

  for (const field of ["title", "description", "date", "category"]) {
    if (!data[field]) throw new Error(`content/blog/${file}: missing required frontmatter field "${field}"`);
  }
  if (!(data.category in CATEGORIES)) {
    throw new Error(`content/blog/${file}: unknown category "${data.category}"`);
  }

  const words = content.split(/\s+/).length;
  const meta: PostMeta = {
    slug,
    title: String(data.title),
    description: String(data.description),
    date: new Date(data.date).toISOString().slice(0, 10),
    updated: data.updated ? new Date(data.updated).toISOString().slice(0, 10) : undefined,
    category: data.category as Category,
    keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
    related: Array.isArray(data.related) ? data.related.map(String) : [],
    draft: Boolean(data.draft),
    readingMinutes: Math.max(1, Math.round(words / 225)),
    image: findFeaturedImage(slug),
  };
  return { meta, content };
}

export const getAllPosts = cache((): PostMeta[] => {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => parsePost(f).meta)
    .filter((p) => !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
});

export function getPost(slug: string): { meta: PostMeta; content: string } | null {
  const file = path.join(BLOG_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const post = parsePost(`${slug}.mdx`);
  return post.meta.draft ? null : post;
}

export function getPostsByCategory(category: Category): PostMeta[] {
  return getAllPosts().filter((p) => p.category === category);
}

export function getRelatedPosts(meta: PostMeta): PostMeta[] {
  const all = getAllPosts();
  return meta.related
    .map((slug) => all.find((p) => p.slug === slug))
    .filter((p): p is PostMeta => Boolean(p));
}
