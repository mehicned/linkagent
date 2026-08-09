import { pageMetadata } from "@/lib/seo";
import { getAllPosts } from "@/lib/content";
import { PageHero } from "@/components/marketing/PageHero";
import { CtaBand } from "@/components/marketing/CtaBand";
import { CategoryChips, PostCard } from "@/components/marketing/BlogCards";

export const metadata = pageMetadata({
  title: "Blog: Internal Linking & SEO Guides",
  description:
    "Practical guides on internal linking, anchor text, site structure, and SEO automation, from the team behind the open source internal linking agent.",
  path: "/blog",
});

export default function BlogIndex() {
  const posts = getAllPosts();
  return (
    <div>
      <PageHero
        eyebrow="Blog"
        title="Internal linking, explained properly"
        sub="Guides on internal links, anchor text, site structure, and SEO automation, grounded in how our crawler actually works."
      />
      <CategoryChips />
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
      {posts.length === 0 && <p className="py-16 text-center text-muted">Posts are on the way.</p>}
      <CtaBand />
    </div>
  );
}
