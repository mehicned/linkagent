import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { AUTHOR, blogPostingSchema, pageMetadata } from "@/lib/seo";
import { CATEGORIES, getAllPosts, getPost, getRelatedPosts } from "@/lib/content";
import { Breadcrumbs } from "@/components/marketing/Breadcrumbs";
import { CtaBand } from "@/components/marketing/CtaBand";
import { JsonLd } from "@/components/marketing/JsonLd";
import { Prose } from "@/components/marketing/Prose";
import { mdxComponents } from "@/components/marketing/mdx-components";

export const dynamicParams = false;

// Omit `images` (not set-to-undefined) so the colocated opengraph-image.tsx
// supplies the per-post image instead of the generic default from pageMetadata.
function ogWithoutImages(og: Metadata["openGraph"]) {
  const { images: _images, ...rest } = og ?? {};
  return rest;
}

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const base = pageMetadata({
    title: post.meta.title,
    description: post.meta.description,
    path: `/blog/${slug}`,
    ogType: "article",
  });
  return {
    ...base,
    keywords: post.meta.keywords,
    openGraph: {
      ...ogWithoutImages(base.openGraph),
      publishedTime: post.meta.date,
      modifiedTime: post.meta.updated ?? post.meta.date,
    },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  const { meta, content } = post;
  const related = getRelatedPosts(meta);

  return (
    <article className="mx-auto max-w-3xl">
      <JsonLd data={blogPostingSchema(meta)} />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: CATEGORIES[meta.category].label, path: `/blog/category/${meta.category}` },
          { name: meta.title, path: `/blog/${slug}` },
        ]}
      />

      <header className="pt-8 pb-10">
        <h1 className="text-[34px] md:text-[42px] font-semibold tracking-[-0.03em] leading-[1.12]">{meta.title}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-muted">{meta.description}</p>

        <div className="mt-6 flex items-center gap-3">
          <Image
            src={AUTHOR.image}
            alt={AUTHOR.name}
            width={40}
            height={40}
            className="h-10 w-10 rounded-full border border-line object-cover"
          />
          <div>
            <p className="text-sm font-medium">{AUTHOR.name}</p>
            <p className="text-[13px] text-faint">
              {new Date(meta.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              {meta.updated && meta.updated !== meta.date && (
                <>
                  {" · Updated "}
                  {new Date(meta.updated).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </>
              )}
              {" · "}
              {meta.readingMinutes} min read
            </p>
          </div>
        </div>

        {meta.image && (
          <Image
            src={meta.image}
            alt={meta.title}
            width={1200}
            height={675}
            priority
            className="mt-8 w-full rounded-xl border border-line"
          />
        )}
      </header>

      <Prose>
        <MDXRemote
          source={content}
          components={mdxComponents}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
        />
      </Prose>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-lg font-semibold tracking-tight">Related reading</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((r) => (
              <Link key={r.slug} href={`/blog/${r.slug}`} className="card card-hover p-4">
                <p className="text-[15px] font-medium leading-snug">{r.title}</p>
                <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-muted">{r.description}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CtaBand
        heading="Put this on autopilot"
        sub="Linkagent finds and ships internal links for you. Scan your site free, no account needed."
      />
    </article>
  );
}
