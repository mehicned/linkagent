import Anthropic from "@anthropic-ai/sdk";
import { cosine, splitSentences, tokenize, cleanTitle, type Vec } from "./text";
import type { CrawledPage } from "./crawler";

// Content patches close the gap the anchor rule leaves open: when two pages
// clearly belong together but the source copy never mentions the target's
// topic, there is no phrase to wrap, and the opportunity engine (correctly)
// stays silent. A patch is one AI-written sentence, pinned to the exact
// existing sentence it is inserted after, holding the missing link. Nothing
// ships without human approval.

const MODEL = process.env.LINKAGENT_MODEL || "claude-opus-5";
const GAP_MIN_SIMILARITY = 0.16; // higher bar than links: adding prose needs a stronger reason
const MAX_CANDIDATES = 30; // per crawl, bounds AI cost
const BATCH_SIZE = 10;
const MIN_SOURCE_WORDS = 250;
const MAX_PATCHES_PER_SOURCE = 2;
const MAX_PATCHES_PER_TARGET = 3;

export interface PatchCandidate {
  fromIndex: number;
  toIndex: number;
  contextSentence: string;
  newSentence: string;
  anchor: string;
  score: number;
  reason: string;
}

interface GapPair {
  from: number;
  to: number;
  score: number;
  reason: string;
  contextSentence: string;
}

// Finds high-value pairs with no existing link and no usable anchor, and
// picks the best insertion point in the source: the sentence most related
// to the target's vocabulary (the reader is already closest to the topic
// there), skipping boilerplate.
export function findPatchGaps(
  pagesData: CrawledPage[],
  vectors: Vec[],
  inDegree: number[],
  isOrphan: boolean[],
  clusterOfPage: (number | null)[],
  existingEdges: Set<string>,
  coveredPairs: Set<string>, // pairs already handled by link opportunities
): GapPair[] {
  const n = pagesData.length;
  const sentencesPerPage = pagesData.map((p) => splitSentences(p.text).slice(0, 120));

  // Boilerplate detection, same idea as the opportunity engine: a sentence
  // appearing on several pages is template text and can't anchor a patch.
  const sentencePageCount = new Map<string, number>();
  sentencesPerPage.forEach((list) => {
    for (const s of new Set(list.map((x) => x.toLowerCase()))) {
      sentencePageCount.set(s, (sentencePageCount.get(s) ?? 0) + 1);
    }
  });

  const targetTokens = pagesData.map((p) => new Set(tokenize(`${cleanTitle(p.title)} ${p.h1} ${p.description}`)));

  const gaps: GapPair[] = [];
  for (let to = 0; to < n; to++) {
    if (!pagesData[to].title && !pagesData[to].h1) continue;
    const needsLinks = isOrphan[to] || inDegree[to] <= 1;

    for (let from = 0; from < n; from++) {
      if (from === to) continue;
      const key = `${from}>${to}`;
      if (existingEdges.has(key) || coveredPairs.has(key)) continue;
      if (pagesData[from].wordCount < MIN_SOURCE_WORDS) continue;

      const sameCluster =
        clusterOfPage[from] !== null && clusterOfPage[from] !== undefined && clusterOfPage[from] === clusterOfPage[to];
      // A patch is justified only when the pages clearly belong together AND
      // the target actually needs the link.
      if (!needsLinks && !sameCluster) continue;
      const sim = cosine(vectors[from], vectors[to]);
      if (sim < GAP_MIN_SIMILARITY) continue;

      // Insertion point: the source sentence sharing the most vocabulary
      // with the target, long enough to be real prose, not boilerplate.
      let bestSentence = "";
      let bestOverlap = 0;
      const sentences = sentencesPerPage[from];
      for (let si = 0; si < sentences.length; si++) {
        const s = sentences[si];
        if (s.length < 60 || s.length > 400) continue;
        if ((sentencePageCount.get(s.toLowerCase()) ?? 0) > 2) continue;
        const overlap = tokenize(s).filter((t) => targetTokens[to].has(t)).length;
        if (overlap > bestOverlap) {
          bestOverlap = overlap;
          bestSentence = s;
        }
      }
      if (!bestSentence) continue;

      const need = (isOrphan[to] ? 0.35 : 0) + (inDegree[to] <= 1 ? 0.2 : 0) + (sameCluster ? 0.15 : 0);
      gaps.push({
        from,
        to,
        score: sim * 0.6 + need,
        reason: `no natural anchor exists; similarity ${(sim * 100).toFixed(0)}%${isOrphan[to] ? ", target is an orphan" : `, target has ${inDegree[to]} inbound link${inDegree[to] === 1 ? "" : "s"}`}${sameCluster ? ", same cluster" : ""}`,
        contextSentence: bestSentence,
      });
    }
  }

  // Greedy selection under per-page budgets so one page never sprouts a
  // paragraph of patches.
  gaps.sort((a, b) => b.score - a.score);
  const perSource = new Map<number, number>();
  const perTarget = new Map<number, number>();
  const picked: GapPair[] = [];
  for (const g of gaps) {
    if (picked.length >= MAX_CANDIDATES) break;
    if ((perSource.get(g.from) ?? 0) >= MAX_PATCHES_PER_SOURCE) continue;
    if ((perTarget.get(g.to) ?? 0) >= MAX_PATCHES_PER_TARGET) continue;
    picked.push(g);
    perSource.set(g.from, (perSource.get(g.from) ?? 0) + 1);
    perTarget.set(g.to, (perTarget.get(g.to) ?? 0) + 1);
  }
  return picked;
}

// Asks Claude to write one connecting sentence per gap. Unlike link anchors
// (never invented), patch sentences are BY DEFINITION new prose, so the
// guardrails move to validation: the anchor must be a verbatim substring of
// the generated sentence, length is bounded, and nothing ships unreviewed.
// Without an API key this returns [], and the feature simply stays empty.
export async function generatePatches(
  gaps: GapPair[],
  pagesData: CrawledPage[],
): Promise<PatchCandidate[]> {
  if (!process.env.ANTHROPIC_API_KEY || gaps.length === 0) return [];
  const client = new Anthropic();
  const out: PatchCandidate[] = [];

  for (let i = 0; i < gaps.length; i += BATCH_SIZE) {
    const batch = gaps.slice(i, i + BATCH_SIZE);
    try {
      out.push(...(await generateBatch(client, batch, pagesData)));
    } catch {
      /* one failed batch never blocks the rest */
    }
  }
  return out;
}

async function generateBatch(
  client: Anthropic,
  batch: GapPair[],
  pagesData: CrawledPage[],
): Promise<PatchCandidate[]> {
  const items = batch.map((g, idx) => ({
    id: idx,
    context_sentence: g.contextSentence,
    source_topic: cleanTitle(pagesData[g.from].title) || pagesData[g.from].h1,
    target_title: cleanTitle(pagesData[g.to].title) || pagesData[g.to].h1,
    target_summary: pagesData[g.to].description || pagesData[g.to].text.slice(0, 200),
  }));

  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 2500,
    system:
      "You write single connecting sentences for websites, to be inserted directly after an existing sentence in an article. " +
      "For each item you get the existing sentence (context_sentence), the source page's topic, and the target page to link to. " +
      "Write ONE natural sentence (12 to 28 words) that flows from the context sentence and would genuinely help a reader, containing a phrase that names the target page's topic. " +
      "That phrase becomes the link anchor: return it separately, it MUST appear verbatim in your sentence, be 2 to 6 words, and clearly describe the target. " +
      "Match the tone of the context sentence. Never use marketing filler, never address the reader with imperatives like 'check out', never mention linking or clicking. " +
      "If no genuinely helpful sentence exists for an item, drop it. " +
      'Reply with ONLY a JSON array: [{"id": number, "keep": boolean, "sentence": string, "anchor": string}]. No other text.',
    messages: [{ role: "user", content: JSON.stringify(items) }],
  });

  const textBlock = res.content.find((c) => c.type === "text");
  const raw = textBlock && textBlock.type === "text" ? textBlock.text : "[]";
  const jsonMatch = raw.match(/\[[\s\S]*\]/);
  const parsed: { id: number; keep: boolean; sentence?: string; anchor?: string }[] = JSON.parse(
    jsonMatch ? jsonMatch[0] : "[]",
  );
  const byId = new Map(parsed.map((p) => [p.id, p]));

  const out: PatchCandidate[] = [];
  batch.forEach((g, idx) => {
    const v = byId.get(idx);
    if (!v || !v.keep || typeof v.sentence !== "string" || typeof v.anchor !== "string") return;
    const sentence = v.sentence.trim();
    const anchor = v.anchor.trim();
    // Validation gates: bounded length, anchor verbatim in the sentence,
    // no links or markup smuggled into the prose.
    const words = sentence.split(/\s+/).length;
    if (words < 8 || words > 32) return;
    if (!sentence.toLowerCase().includes(anchor.toLowerCase())) return;
    const anchorWords = anchor.split(/\s+/).length;
    if (anchorWords < 2 || anchorWords > 6) return;
    if (/https?:\/\/|<[a-z]|\[|\]/i.test(sentence)) return;
    out.push({
      fromIndex: g.from,
      toIndex: g.to,
      contextSentence: g.contextSentence,
      newSentence: sentence,
      anchor,
      score: g.score,
      reason: g.reason,
    });
  });
  return out;
}
