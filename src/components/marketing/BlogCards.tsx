import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, type Category, type PostMeta } from "@/lib/content";

export function PostCard({ post }: { post: PostMeta }) {
  return (
    <Link href={`/blog/${post.slug}`} className="card card-hover flex flex-col overflow-hidden">
      {post.image && (
        <Image
          src={post.image}
          alt=""
          width={600}
          height={338}
          className="aspect-video w-full border-b border-line object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <span className="chip self-start">{CATEGORIES[post.category].label}</span>
        <h2 className="mt-3 text-[17px] font-semibold leading-snug tracking-tight">{post.title}</h2>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{post.description}</p>
        <p className="mt-auto pt-4 text-[12.5px] text-faint">
          {new Date(post.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          {" · "}
          {post.readingMinutes} min read
        </p>
      </div>
    </Link>
  );
}

export function CategoryChips({ active }: { active?: Category }) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Link href="/blog" className={`chip ${!active ? "border-accent text-body" : "hover:text-body"}`}>
        All posts
      </Link>
      {(Object.keys(CATEGORIES) as Category[]).map((category) => (
        <Link
          key={category}
          href={`/blog/category/${category}`}
          className={`chip ${active === category ? "border-accent text-body" : "hover:text-body"}`}
        >
          {CATEGORIES[category].label}
        </Link>
      ))}
    </div>
  );
}
