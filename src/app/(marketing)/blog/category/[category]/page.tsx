import { notFound } from "next/navigation";
import { pageMetadata } from "@/lib/seo";
import { CATEGORIES, getPostsByCategory, type Category } from "@/lib/content";
import { PageHero } from "@/components/marketing/PageHero";
import { Breadcrumbs } from "@/components/marketing/Breadcrumbs";
import { CategoryChips, PostCard } from "@/components/marketing/BlogCards";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(CATEGORIES).map((category) => ({ category }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const info = CATEGORIES[category as Category];
  if (!info) return {};
  return pageMetadata({
    title: `${info.label}: Internal Linking Blog`,
    description: info.description,
    path: `/blog/category/${category}`,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const info = CATEGORIES[category as Category];
  if (!info) notFound();
  const posts = getPostsByCategory(category as Category);

  return (
    <div>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: info.label, path: `/blog/category/${category}` },
        ]}
      />
      <PageHero eyebrow="Blog" title={info.label} sub={info.description} />
      <CategoryChips active={category as Category} />
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
      {posts.length === 0 && <p className="py-16 text-center text-muted">No posts in this category yet.</p>}
    </div>
  );
}
