// Sends one sample signup message so you can confirm the webhook and channel
// are wired up, without creating a throwaway account to trigger a real one.
//
// Run: npm run test:slack

import fs from "node:fs";
import path from "node:path";

// Read .env.local then .env, so this works the same way `next dev` does
// without pulling in a dotenv dependency.
for (const file of [".env.local", ".env"]) {
  const full = path.join(process.cwd(), file);
  if (!fs.existsSync(full)) continue;
  for (const line of fs.readFileSync(full, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match) continue;
    const [, key, raw] = match;
    if (process.env[key]) continue;
    process.env[key] = raw.trim().replace(/^["']|["']$/g, "");
  }
}

const url = process.env.SLACK_WEBHOOK_URL;
if (!url) {
  console.error(
    "SLACK_WEBHOOK_URL is not set.\n" +
      "Add it to .env.local, then run this again.\n" +
      "Create one at api.slack.com/apps > your app > Incoming Webhooks.",
  );
  process.exit(1);
}

const body = {
  text: "New Linkagent signup: test@example.com (signup #1 · pricing CTA (pro) · 🇺🇸 US)",
  blocks: [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: ":tada:  *New Linkagent signup*\n<mailto:test@example.com|test@example.com>",
      },
    },
    {
      type: "context",
      elements: [{ type: "mrkdwn", text: "signup #1  ·  pricing CTA (pro)  ·  🇺🇸 US  ·  _test message_" }],
    },
  ],
};

const res = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
const detail = await res.text().catch(() => "");

if (res.ok) {
  console.log("Sent. Check the channel your webhook points at.");
} else {
  console.error(`Slack rejected the message: ${res.status} ${detail}`);
  if (detail.includes("no_service")) {
    console.error("That usually means the webhook was deleted or the app was uninstalled.");
  }
  process.exit(1);
}
