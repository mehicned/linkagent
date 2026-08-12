import { pgTable, serial, text, integer, bigint, doublePrecision, index, uniqueIndex } from "drizzle-orm/pg-core";

export const sites = pgTable("sites", {
  id: serial("id").primaryKey(),
  // Owner. Null only for sites created before auth existed; the first
  // signed-in user claims those.
  userId: text("user_id"),
  url: text("url").notNull(),
  host: text("host").notNull(),
  name: text("name").notNull(),
  publicKey: text("public_key").notNull().unique(),
  status: text("status").notNull().default("new"), // new | queued | crawling | analyzing | ready | error
  error: text("error"),
  mode: text("mode").notNull().default("approved"), // approved | auto
  sections: text("sections").notNull().default("[]"), // JSON [{prefix, count, samples}]
  excluded: text("excluded").notNull().default("[]"), // JSON string[] of section prefixes
  maxPages: integer("max_pages").notNull().default(200),
  pagesFound: integer("pages_found").notNull().default(0),
  // Continuous mode: re-crawl on a schedule so new posts get linked to and
  // from without anyone touching the dashboard.
  autoRefresh: integer("auto_refresh").notNull().default(0),
  refreshHours: integer("refresh_hours").notNull().default(24),
  maxLinksPerPage: integer("max_links_per_page").notNull().default(6),
  lastCrawlAt: bigint("last_crawl_at", { mode: "number" }),
  // Set the first time the embed script requests the map from the client's
  // own site. This is the anchor date for before and after SEO comparisons.
  firstPingAt: bigint("first_ping_at", { mode: "number" }),
  lastPingAt: bigint("last_ping_at", { mode: "number" }),
  // Google Search Console property serving this site's data, like
  // "sc-domain:example.com" or "https://www.example.com/".
  gscProperty: text("gsc_property"),
  // Opt-in: deliver approved content patches (new sentences) through the
  // embed script. Patches are always generated and reviewable; this only
  // gates script delivery.
  contentPatches: integer("content_patches").notNull().default(0),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

// One Stripe subscription per user. Kept in sync by the Stripe webhook;
// getUserPlan() reads from here. No row = early-access (pre-billing) user.
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  stripeCustomerId: text("stripe_customer_id").notNull().unique(),
  stripeSubscriptionId: text("stripe_subscription_id"),
  plan: text("plan").notNull().default("starter"), // starter | pro | agency
  // Stripe subscription status: active | trialing | past_due | canceled |
  // incomplete | unpaid. Plan benefits apply while active/trialing/past_due.
  status: text("status").notNull().default("incomplete"),
  currentPeriodEnd: bigint("current_period_end", { mode: "number" }),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

// One Google Search Console grant per user covers all their sites.
export const gscConnections = pgTable("gsc_connections", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  refreshToken: text("refresh_token").notNull(),
  accessToken: text("access_token"),
  accessTokenExpiresAt: bigint("access_token_expires_at", { mode: "number" }),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export const pages = pgTable(
  "pages",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id").notNull(),
    url: text("url").notNull(),
    path: text("path").notNull(),
    title: text("title").notNull().default(""),
    h1: text("h1").notNull().default(""),
    description: text("description").notNull().default(""),
    headings: text("headings").notNull().default("[]"), // JSON string[]
    text: text("text").notNull().default(""),
    wordCount: integer("word_count").notNull().default(0),
    depth: integer("depth"), // null = not reachable from home
    inDegree: integer("in_degree").notNull().default(0),
    outDegree: integer("out_degree").notNull().default(0),
    isOrphan: integer("is_orphan").notNull().default(0),
    clusterId: integer("cluster_id"),
  },
  (t) => [index("pages_site_idx").on(t.siteId)],
);

export const existingLinks = pgTable(
  "existing_links",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id").notNull(),
    fromPageId: integer("from_page_id").notNull(),
    toPageId: integer("to_page_id").notNull(),
    anchor: text("anchor").notNull().default(""),
  },
  (t) => [index("links_site_idx").on(t.siteId)],
);

export const clusters = pgTable(
  "clusters",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id").notNull(),
    label: text("label").notNull(),
    terms: text("terms").notNull().default("[]"),
    size: integer("size").notNull().default(0),
  },
  (t) => [index("clusters_site_idx").on(t.siteId)],
);

export const opportunities = pgTable(
  "opportunities",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id").notNull(),
    fromPageId: integer("from_page_id").notNull(),
    toPageId: integer("to_page_id").notNull(),
    anchor: text("anchor").notNull(),
    sentence: text("sentence").notNull().default(""),
    score: doublePrecision("score").notNull().default(0),
    source: text("source").notNull().default("heuristic"), // heuristic | ai
    reason: text("reason").notNull().default(""),
    status: text("status").notNull().default("suggested"), // suggested | approved | rejected
    createdAt: bigint("created_at", { mode: "number" }).notNull(),
  },
  (t) => [index("opps_site_idx").on(t.siteId), index("opps_status_idx").on(t.siteId, t.status)],
);

// Content patches: AI-suggested new sentences for high-value page pairs
// where no natural anchor exists in the source copy. Unlike opportunities
// (which wrap existing text), a patch ADDS one sentence, pinned to the
// exact existing sentence it is inserted after. Every patch is
// human-approved before it can ship anywhere, even in auto mode.
export const contentPatches = pgTable(
  "content_patches",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id").notNull(),
    fromPageId: integer("from_page_id").notNull(),
    toPageId: integer("to_page_id").notNull(),
    // The exact existing sentence the new one is inserted after. If a
    // re-crawl no longer finds it, the patch is flagged stale, never guessed.
    contextSentence: text("context_sentence").notNull(),
    // The suggested new sentence. Must contain `anchor` verbatim.
    newSentence: text("new_sentence").notNull(),
    anchor: text("anchor").notNull(),
    score: doublePrecision("score").notNull().default(0),
    reason: text("reason").notNull().default(""),
    status: text("status").notNull().default("suggested"), // suggested | approved | rejected | stale
    createdAt: bigint("created_at", { mode: "number" }).notNull(),
  },
  (t) => [index("patches_site_idx").on(t.siteId), index("patches_status_idx").on(t.siteId, t.status)],
);

// Anonymous teaser scans from the landing page. Claimed into a real site
// after signup.
export const freeScans = pgTable("free_scans", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  // Set when a signed-in user ran the scan, so their dashboard can list
  // their own reports. Anonymous landing-page scans have no owner.
  userId: text("user_id"),
  url: text("url").notNull(),
  host: text("host").notNull(),
  totalUrls: integer("total_urls").notNull().default(0),
  pagesScanned: integer("pages_scanned").notNull().default(0),
  oppCount: integer("opp_count").notNull().default(0),
  // Sampled pages with no inbound in-text link from any other sampled page.
  // Partial by definition (the teaser only reads a slice of the site), so it
  // is always reported against pagesScanned, never as a whole-site number.
  orphanCount: integer("orphan_count").notNull().default(0),
  orphanSamples: text("orphan_samples").notNull().default("[]"), // JSON string[] of paths
  sections: text("sections").notNull().default("[]"),
  samples: text("samples").notNull().default("[]"), // JSON [{from,to,anchor}]
  claimedSiteId: integer("claimed_site_id"),
  // Salted hash of the requester IP, kept only for rate limiting fresh
  // scans. Never a raw IP, never used for anything else.
  ipHash: text("ip_hash"),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

// Daily click counts on injected links, reported by the embed script via a
// beacon. No cookies, no visitor identity, just counters.
export const linkClicks = pgTable(
  "link_clicks",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id").notNull(),
    day: text("day").notNull(), // YYYY-MM-DD
    fromPath: text("from_path").notNull(),
    toPath: text("to_path").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [
    uniqueIndex("clicks_unique_idx").on(t.siteId, t.day, t.fromPath, t.toPath),
    index("clicks_site_idx").on(t.siteId),
  ],
);

// Someone who asked us to email them their free scan report. The follow-up
// sequence is a small state machine: stage counts emails already sent, nextAt
// is when the next one is due, and unsubscribedAt stops it for good.
export const scanLeads = pgTable(
  "scan_leads",
  {
    id: serial("id").primaryKey(),
    scanId: integer("scan_id").notNull(),
    email: text("email").notNull(),
    // Opaque token in every email footer so unsubscribing needs no login.
    token: text("token").notNull().unique(),
    stage: integer("stage").notNull().default(0),
    nextAt: bigint("next_at", { mode: "number" }),
    unsubscribedAt: bigint("unsubscribed_at", { mode: "number" }),
    convertedUserId: text("converted_user_id"),
    createdAt: bigint("created_at", { mode: "number" }).notNull(),
  },
  (t) => [uniqueIndex("scan_leads_scan_email_idx").on(t.scanId, t.email)],
);

// Referral codes: one per user, both sides get a free month when a code is
// used on a first paid checkout.
export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  code: text("code").notNull().unique(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export const referralRedemptions = pgTable("referral_redemptions", {
  id: serial("id").primaryKey(),
  code: text("code").notNull(),
  referrerUserId: text("referrer_user_id").notNull(),
  // The account that signed up with the code. Unique so one account can
  // only ever be counted once.
  invitedUserId: text("invited_user_id").notNull().unique(),
  // Set once the referrer's free month has actually been applied in Stripe.
  rewardedAt: bigint("rewarded_at", { mode: "number" }),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export type Site = typeof sites.$inferSelect;
export type Page = typeof pages.$inferSelect;
export type Opportunity = typeof opportunities.$inferSelect;
export type ContentPatch = typeof contentPatches.$inferSelect;
