// Content link checker: the site must practice the internal linking it sells.
//
// Verifies that:
//  1. every internal link in content/blog/*.mdx resolves to a real route
//  2. every `related:` slug resolves to a real post
//  3. every post has at least 2 outbound internal links in its prose
//  4. no post is an orphan (every post has an inbound link from another
//     post's prose/related list or from the site-wide link map)
//
// Run: npm run lint:content

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const root = process.cwd();
const blogDir = path.join(root, "content", "blog");
const siteLinksSource = fs.readFileSync(path.join(root, "src", "lib", "site-links.ts"), "utf8");

const posts = fs.existsSync(blogDir) ? fs.readdirSync(blogDir).filter((f) => f.endsWith(".mdx")) : [];
const slugs = new Set(posts.map((f) => f.replace(/\.mdx$/, "")));

// Route inventory: static/footer routes from site-links.ts, competitor pages,
// blog posts, category pages, and app-level routes.
const routes = new Set(["/", "/login", "/signup", "/blog", "/feed.xml"]);
for (const match of siteLinksSource.matchAll(/(?:path|href):\s*"(\/[^"]*)"/g)) routes.add(match[1]);
for (const match of siteLinksSource.matchAll(/"([a-z0-9-]+)",?\s*(?:\/\/.*)?$/gm)) {
  // COMPETITOR_SLUGS entries
  if (siteLinksSource.includes(`"${match[1]}",`) && /^[a-z0-9-]+$/.test(match[1])) {
    routes.add(`/alternatives/${match[1]}`);
  }
}
for (const slug of slugs) routes.add(`/blog/${slug}`);
for (const category of ["guides", "concepts", "tools", "comparisons"]) routes.add(`/blog/category/${category}`);

const errors = [];
const warnings = [];
const inboundCount = new Map([...slugs].map((s) => [s, 0]));

// Site-wide links (footer/nav) count as inbound for orphan detection.
for (const match of siteLinksSource.matchAll(/href:\s*"\/blog\/([a-z0-9-]+)"/g)) {
  if (inboundCount.has(match[1])) inboundCount.set(match[1], inboundCount.get(match[1]) + 1);
}

for (const file of posts) {
  const slug = file.replace(/\.mdx$/, "");
  const raw = fs.readFileSync(path.join(blogDir, file), "utf8");
  const { data, content: rawContent } = matter(raw);
  // Example URLs inside fenced code blocks and inline code are not real links.
  const content = rawContent.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");

  // Collect internal links from markdown [text](/path) and href="/path".
  const links = [];
  for (const match of content.matchAll(/\]\((\/[^)#\s]*)(?:#[^)\s]*)?\)/g)) links.push(match[1]);
  for (const match of content.matchAll(/href="(\/[^"#]*)(?:#[^"]*)?"/g)) links.push(match[1]);

  for (const link of links) {
    if (!routes.has(link)) errors.push(`${file}: broken internal link ${link}`);
    const blogMatch = link.match(/^\/blog\/([a-z0-9-]+)$/);
    if (blogMatch && inboundCount.has(blogMatch[1]) && blogMatch[1] !== slug) {
      inboundCount.set(blogMatch[1], inboundCount.get(blogMatch[1]) + 1);
    }
  }

  if (links.length < 2) errors.push(`${file}: only ${links.length} outbound internal link(s); minimum is 2`);

  const related = Array.isArray(data.related) ? data.related : [];
  for (const rel of related) {
    if (!slugs.has(rel)) errors.push(`${file}: related slug "${rel}" does not exist`);
    else if (rel !== slug) inboundCount.set(rel, inboundCount.get(rel) + 1);
  }

  if (!data.title || String(data.title).length > 60) warnings.push(`${file}: title missing or over 60 chars (${String(data.title ?? "").length})`);
  if (!data.description || String(data.description).length > 155)
    warnings.push(`${file}: description missing or over 155 chars (${String(data.description ?? "").length})`);
}

for (const [slug, count] of inboundCount) {
  if (count === 0) errors.push(`${slug}.mdx: orphan post; no inbound links from other posts, related lists, or the footer`);
}

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log(`  ⚠ ${w}`);
}
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`\n✓ ${posts.length} posts checked: all internal links resolve, no orphans, minimum link counts met.`);
