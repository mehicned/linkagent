import { getAllPosts, getPost } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

// llms-full.txt: the entire blog corpus as one plain-markdown document, for
// answer engines and agents that ingest full text rather than following links.

// MDX components don't render in plain text; unwrap them to their content.
function mdxToPlainMarkdown(source: string): string {
  return source
    .replace(/<Callout(?:\s+title="([^"]*)")?\s*>/g, (_m, title) => (title ? `**${title}:** ` : ""))
    .replace(/<\/Callout>/g, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .trim();
}

export function GET() {
  const posts = getAllPosts();

  const articles = posts
    .map((meta) => {
      const post = getPost(meta.slug);
      if (!post) return "";
      return `---

# ${meta.title}

Source: ${absoluteUrl(`/blog/${meta.slug}`)}
Published: ${meta.date}${meta.updated ? ` (updated ${meta.updated})` : ""}

${mdxToPlainMarkdown(post.content)}`;
    })
    .filter(Boolean)
    .join("\n\n");

  const body = `# Linkagent: full article corpus

> Every guide from ${absoluteUrl("/blog")} as plain markdown. Linkagent is open source AI internal linking software: ${absoluteUrl("/")}. Curated index: ${absoluteUrl("/llms.txt")}

${articles}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
