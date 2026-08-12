import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

const APP_PATHS = ["/dashboard", "/sites", "/api/", "/scan/", "/login", "/signup", "/forgot-password", "/reset-password"];

// AI/answer-engine crawlers, explicitly welcomed: being crawlable by these is
// how the site gets cited in AI Overviews, ChatGPT, Claude, and Perplexity
// answers. They get the same policy as everyone else, stated by name so the
// intent is unambiguous (and so a future blanket change doesn't silently
// lock them out). See also /llms.txt and /llms-full.txt.
const AI_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: APP_PATHS },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/", disallow: APP_PATHS })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
