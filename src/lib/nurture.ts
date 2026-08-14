import crypto from "node:crypto";
import { and, eq, isNull, lte } from "drizzle-orm";
import { db, freeScans, scanLeads } from "@/lib/db";
import { sendEmail, emailShell, emailButton } from "@/lib/email";
import { SITE_URL } from "@/lib/seo";

// The follow-up sequence for someone who asked us to email their free scan.
// Four emails over two weeks, each one showing something concrete from their
// own site: the links we found, what they look like in place, the pages
// nothing points at, and only then the price.

const DAY = 86400_000;
/** Days after capture that each stage is sent. Index = stage about to send. */
const SCHEDULE = [0, 2, 6, 13];

type Sample = { from: string; to: string; anchor: string; sentence?: string };
type Scan = typeof freeScans.$inferSelect;
type Lead = typeof scanLeads.$inferSelect;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function footer(lead: Lead): string {
  const url = `${SITE_URL}/unsubscribe?t=${lead.token}`;
  return `<p style="color:#61616b;font-size:12px;margin:22px 0 0">You asked for this report at linkagent.app. <a href="${url}" style="color:#61616b">Unsubscribe</a> and we will stop emailing about this scan.</p>`;
}

function textFooter(lead: Lead): string {
  return `\n\n---\nYou asked for this report at linkagent.app.\nUnsubscribe: ${SITE_URL}/unsubscribe?t=${lead.token}`;
}


/** Renders one stage. Returns null when there is nothing worth sending. */
function compose(stage: number, scan: Scan, lead: Lead) {
  const report = `${SITE_URL}/scan/${scan.token}`;
  const samples = JSON.parse(scan.samples) as Sample[];
  const orphans = JSON.parse(scan.orphanSamples) as string[];
  const host = scan.host;
  const p = (t: string) => `<p style="margin:0 0 14px">${t}</p>`;

  if (stage === 0) {
    const list = samples
      .map(
        (s) =>
          `<li style="margin-bottom:10px;color:#c8c8cf;font-size:14px">Link <b style="color:#f2f2f3">${esc(s.from)}</b> to <b style="color:#f2f2f3">${esc(s.to)}</b><br><span style="color:#9a9aa3">using the words</span> <span style="color:#a3e635">${esc(s.anchor)}</span></li>`,
      )
      .join("");
    return {
      subject: `${scan.oppCount} missing internal links on ${host}`,
      text:
        `Here is your internal linking report for ${host}: ${report}\n\n` +
        `We found ${scan.oppCount} missing internal links in the ${scan.pagesScanned} pages we sampled.\n\n` +
        `The three strongest:\n` +
        samples.map((s) => `- ${s.from} -> ${s.to} (anchor: "${s.anchor}")`).join("\n") +
        `\n\nEvery anchor above already exists word-for-word in your own copy. We never invent text.` +
        textFooter(lead),
      html: emailShell(
        `${scan.oppCount} missing internal links on ${host}`,
        p(`We sampled ${scan.pagesScanned} pages and found <b style="color:#f2f2f3">${scan.oppCount}</b> internal links that should exist and don't.`) +
          p(`The three strongest:`) +
          `<ul style="padding-left:18px;margin:0 0 18px">${list}</ul>` +
          p(`Every anchor there already appears word-for-word in your own sentences. Linkagent never invents text.`) +
          emailButton(report, "Open your report") +
          footer(lead),
        `The three strongest links we found on ${host}, and where they go.`,
      ),
    };
  }

  if (stage === 1) {
    const s = samples[0];
    if (!s) return null;
    const sentence = s.sentence ?? "";
    const highlighted = sentence
      ? esc(sentence).replace(
          esc(s.anchor),
          `<span style="color:#a3e635;border-bottom:2px solid #84cc16">${esc(s.anchor)}</span>`,
        )
      : `<span style="color:#a3e635">${esc(s.anchor)}</span>`;
    return {
      subject: `What one of those links looks like on ${host}`,
      text:
        `This sentence is already on ${s.from}:\n\n"${sentence || s.anchor}"\n\n` +
        `Linkagent would turn "${s.anchor}" into a link to ${s.to}. Nothing else about the page changes: no rewriting, no new sentences, no plugin required.\n\n` +
        `Your report: ${report}` +
        textFooter(lead),
      html: emailShell(
        `What one of those links looks like`,
        p(`This sentence is already on <b style="color:#f2f2f3">${esc(s.from)}</b>:`) +
          `<div style="background:#09090b;border:1px solid #1e1e23;border-radius:10px;padding:16px;color:#c8c8cf;font-size:14.5px;line-height:1.65;margin-bottom:16px">${highlighted}</div>` +
          p(`Linkagent turns <span style="color:#a3e635">${esc(s.anchor)}</span> into a link to <b style="color:#f2f2f3">${esc(s.to)}</b>. Nothing else changes: no rewriting, no new sentences, no plugin needed.`) +
          p(`You approve each suggestion, and approved links go live through a 2 KB script or a JSON export you apply server side.`) +
          emailButton(report, "See the rest") +
          footer(lead),
        "One suggestion, shown inside your own sentence.",
      ),
    };
  }

  if (stage === 2) {
    if (scan.orphanCount === 0) return null;
    const list = orphans
      .slice(0, 5)
      .map((o) => `<li style="color:#c8c8cf;font-size:14px;margin-bottom:6px">${esc(o)}</li>`)
      .join("");
    return {
      subject: `${scan.orphanCount} pages on ${host} that nothing links to`,
      text:
        `Of the ${scan.pagesScanned} pages we sampled on ${host}, ${scan.orphanCount} had no inbound links from body text on any other page we read.\n\n` +
        orphans.slice(0, 5).map((o) => `- ${o}`).join("\n") +
        `\n\nNav and footer links don't count here, and they don't count for much in search either: they appear on every page, so they say nothing about which pages matter. A page whose only inbound links are boilerplate is a page you are telling search engines to ignore.\n\n` +
        `More on that: ${SITE_URL}/blog/internal-linking\nYour report: ${report}` +
        textFooter(lead),
      html: emailShell(
        `${scan.orphanCount} pages nothing links to`,
        p(`Of the ${scan.pagesScanned} pages we sampled on <b style="color:#f2f2f3">${host}</b>, <b style="color:#f2f2f3">${scan.orphanCount}</b> had no inbound link from the body text of any other page we read.`) +
          (list ? `<ul style="padding-left:18px;margin:0 0 16px">${list}</ul>` : "") +
          p(`Nav and footer links are excluded on purpose. They sit on every page, so they say nothing about which pages matter, and search engines treat them accordingly. A page whose only inbound links are boilerplate is a page you're asking Google to ignore.`) +
          emailButton(`${SITE_URL}/blog/internal-linking`, "Why orphan pages cost you") +
          footer(lead),
        "Nav and footer links don't count. Here's what does.",
      ),
    };
  }

  return {
    subject: `Fixing ${host} for real`,
    text:
      `Two weeks ago we found ${scan.oppCount} missing internal links on ${host}. They are probably still missing.\n\n` +
      `A full crawl covers the whole site, not the ${scan.pagesScanned} pages we sampled, and re-crawls keep new posts linked automatically. It's $29/month, and LAUNCH50 takes half off your first month. Cancel any time, and there's a 14-day money-back guarantee.\n\n` +
      `Start: ${SITE_URL}/signup?scan=${scan.token}\n\n` +
      `Or run it yourself: Linkagent is open source (AGPL-3.0) and self-hosting is free forever, same code, no gates. https://github.com/mehicned/linkagent` +
      textFooter(lead),
    html: emailShell(
      `Fixing ${host} for real`,
      p(`Two weeks ago we found <b style="color:#f2f2f3">${scan.oppCount}</b> missing internal links on ${host}. They are probably still missing.`) +
        p(`A full crawl covers the whole site rather than the ${scan.pagesScanned} pages we sampled, and scheduled re-crawls keep new posts linked without you thinking about it. $29/month, <b style="color:#f2f2f3">LAUNCH50</b> takes half off the first month, cancel any time, 14-day money-back guarantee.`) +
        emailButton(`${SITE_URL}/signup?scan=${scan.token}`, "Fix the whole site") +
        p(`<br>Rather run it yourself? Linkagent is open source under AGPL-3.0 and self-hosting is free forever, same code, no gates: <a href="https://github.com/mehicned/linkagent" style="color:#a3e635">github.com/mehicned/linkagent</a>`) +
        footer(lead),
      "Half off your first month with LAUNCH50, or self-host it free.",
    ),
  };
}

/** Sends the lead's current stage, then schedules the next one. */
export async function sendStage(lead: Lead, scan: Scan): Promise<boolean> {
  const mail = compose(lead.stage, scan, lead);
  const nextStage = lead.stage + 1;
  const nextAt =
    nextStage < SCHEDULE.length ? lead.createdAt + SCHEDULE[nextStage] * DAY : null;

  // A stage with nothing to say (no orphans found, say) is skipped rather
  // than sent as a hollow email.
  if (mail) {
    await sendEmail({
      to: lead.email,
      ...mail,
      // One-click unsubscribe: mailbox providers surface this in their own UI,
      // which keeps complaints (and therefore deliverability) healthy.
      headers: {
        "List-Unsubscribe": `<${SITE_URL}/unsubscribe?t=${lead.token}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
  }

  await db.update(scanLeads).set({ stage: nextStage, nextAt }).where(eq(scanLeads.id, lead.id));
  return mail !== null;
}

/** Captures an email against a scan and sends stage 0 immediately. */
export async function captureLead(scan: Scan, email: string): Promise<void> {
  const token = "lead_" + crypto.randomBytes(12).toString("hex");
  const now = Date.now();
  const [lead] = await db
    .insert(scanLeads)
    .values({ scanId: scan.id, email, token, stage: 0, nextAt: now, createdAt: now })
    .onConflictDoNothing()
    .returning();
  // Already captured: the sequence is running, so this is a no-op rather
  // than a second copy of every email.
  if (!lead) return;
  await sendStage(lead, scan);
}

/** Cron entry point: sends every stage that has come due. */
export async function runDueNurture(limit = 200): Promise<{ sent: number; skipped: number }> {
  const due = await db
    .select({ lead: scanLeads, scan: freeScans })
    .from(scanLeads)
    .innerJoin(freeScans, eq(scanLeads.scanId, freeScans.id))
    .where(and(isNull(scanLeads.unsubscribedAt), lte(scanLeads.nextAt, Date.now())))
    .limit(limit);

  let sent = 0;
  let skipped = 0;
  for (const row of due) {
    try {
      if (await sendStage(row.lead, row.scan)) sent++;
      else skipped++;
    } catch (err) {
      // One bad address must not stop the queue; nextAt stays put so it
      // retries tomorrow.
      console.error(`[nurture] lead ${row.lead.id} failed:`, err);
    }
  }
  return { sent, skipped };
}
