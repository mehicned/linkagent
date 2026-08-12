// Slack notifications via an Incoming Webhook. Degrades to a no-op with a
// console warning when SLACK_WEBHOOK_URL is missing, so self-hosted instances
// and local dev stay silent.
//
// Nothing here is allowed to throw. These calls sit on the signup path, and a
// Slack outage must never cost us the account that triggered the message.

/** Slack is given this long to answer before we give up and move on. */
const TIMEOUT_MS = 3000;

type Block = Record<string, unknown>;

/** Escapes the three characters Slack treats as markup in mrkdwn text. */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Posts a message to the configured webhook's channel.
 * `text` is the notification fallback and is what shows in the sidebar preview,
 * so it has to stand on its own even when `blocks` render.
 *
 * Returns whether the message actually reached Slack. Callers on a critical
 * path (signup) ignore it; callers that promised a human their message was
 * delivered (the feedback widget) must not claim success when this is false.
 */
export async function notifySlack(message: { text: string; blocks?: Block[] }): Promise<boolean> {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) {
    console.warn(`[slack] SLACK_WEBHOOK_URL not set; dropped: ${message.text}`);
    return false;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(message),
      signal: controller.signal,
    });
    // A revoked or deleted webhook answers 4xx with a plain-text reason
    // ("no_service"), which is the main thing worth seeing in the logs.
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.warn(`[slack] webhook responded ${res.status} ${detail}`.trim());
      return false;
    }
    return true;
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.warn(`[slack] webhook request failed: ${reason}`);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Reads the signup's origin off the page the browser posted from. The auth
 * request's referer is the /signup URL, and the CTA that sent them there put
 * its intent in the query string (?plan=pro from pricing, ?scan=<token> from a
 * free scan result), so this tells us which funnel actually converted.
 */
export function describeSignupSource(referer: string | null | undefined): string {
  if (!referer) return "direct";
  try {
    const { searchParams } = new URL(referer);
    const plan = searchParams.get("plan");
    if (plan) return `pricing CTA (${plan})`;
    if (searchParams.get("scan")) return "free scan result";
    return "signup page";
  } catch {
    return "direct";
  }
}

/** Two-letter country code to its flag emoji, for the at-a-glance context line. */
function flag(code: string): string {
  if (!/^[A-Za-z]{2}$/.test(code)) return code;
  return String.fromCodePoint(
    ...code
      .toUpperCase()
      .split("")
      .map((c) => 0x1f1e6 + c.charCodeAt(0) - 65),
  );
}

export async function notifySignup(input: {
  email: string;
  name?: string | null;
  /** Total accounts including this one, so the channel sees momentum. */
  totalUsers?: number | null;
  /** Human label from describeSignupSource(). */
  source: string;
  /** Two-letter country code, when the edge gave us one. */
  country?: string | null;
}): Promise<void> {
  const { email, name, totalUsers, source, country } = input;

  const context = [
    totalUsers ? `signup #${totalUsers}` : null,
    source,
    country ? `${flag(country)} ${country.toUpperCase()}` : null,
  ].filter(Boolean) as string[];

  // The display name defaults to the email's local part at signup, so only
  // show it when the user actually set something different.
  const localPart = email.split("@")[0];
  const displayName = name && name !== localPart ? name : null;

  await notifySlack({
    text: `New Linkagent signup: ${email} (${context.join(" · ")})`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `:tada:  *New Linkagent signup*\n<mailto:${esc(email)}|${esc(email)}>${
            displayName ? `  ·  ${esc(displayName)}` : ""
          }`,
        },
      },
      {
        type: "context",
        elements: [{ type: "mrkdwn", text: context.map(esc).join("  ·  ") }],
      },
    ],
  });
}

/** How the sender felt, straight from the widget's three faces. */
export type FeedbackMood = "love" | "meh" | "bug";

const MOOD: Record<FeedbackMood, { emoji: string; label: string }> = {
  love: { emoji: ":heart_eyes:", label: "loving it" },
  meh: { emoji: ":thinking_face:", label: "confused" },
  bug: { emoji: ":lady_beetle:", label: "something broke" },
};

export async function notifyFeedback(input: {
  message: string;
  /** The in-app path the widget was opened on. */
  page: string;
  mood: FeedbackMood;
  email?: string | null;
}): Promise<boolean> {
  const { message, page, mood, email } = input;
  const { emoji, label } = MOOD[mood] ?? MOOD.meh;
  const from = email ? esc(email) : "signed out";

  return notifySlack({
    text: `Feedback from ${from} on ${page}: ${message.slice(0, 140)}`,
    blocks: [
      {
        type: "section",
        text: { type: "mrkdwn", text: `${emoji}  *Feedback* (${label})\n>${esc(message).replace(/\n/g, "\n>")}` },
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: [
              email ? `<mailto:${esc(email)}|${esc(email)}>` : "_signed out_",
              `\`${esc(page)}\``,
            ].join("  ·  "),
          },
        ],
      },
    ],
  });
}
