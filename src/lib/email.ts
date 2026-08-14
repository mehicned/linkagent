import { SITE_URL } from "./seo";
import { Resend } from "resend";

// Transactional email via Resend. Degrades to a no-op with a console warning
// when RESEND_API_KEY is missing, so self-hosted instances work without an
// email provider (password reset just won't send).

const FROM = process.env.EMAIL_FROM || "Linkagent <noreply@linkagent.app>";

let client: Resend | null | undefined;
function getClient(): Resend | null {
  if (client === undefined) {
    client = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
  }
  return client;
}

export async function sendEmail(opts: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  /** Extra headers, e.g. List-Unsubscribe on non-transactional mail. */
  headers?: Record<string, string>;
}): Promise<void> {
  const resend = getClient();
  if (!resend) {
    console.warn(`[email] RESEND_API_KEY not set; dropped email to ${opts.to}: ${opts.subject}`);
    return;
  }
  const { error } = await resend.emails.send({
    from: FROM,
    to: opts.to,
    subject: opts.subject,
    text: opts.text,
    html: opts.html,
    headers: opts.headers,
  });
  if (error) throw new Error(`Email send failed: ${error.message}`);
}

// Branded HTML shell for transactional mail.
//
// Two things every mail client forces on us. Gmail and Outlook strip webfonts,
// so the wordmark is a pre-rendered image (Space Grotesk baked in) and body
// copy uses a stack whose fallbacks resemble Inter; clients that do support
// webfonts (Apple Mail, iOS, Samsung) pick up the real thing from the <link>.
// And Outlook on Windows renders through Word, so the layout is tables, not
// divs, and the button is padded rather than fixed height.

const BODY_FONT = `'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif`;
const DISPLAY_FONT = `'Space Grotesk','Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif`;

const SITE = SITE_URL;

/** A call-to-action button that survives Outlook. Use inside email bodies. */
export function emailButton(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 4px"><tr>
    <td align="center" bgcolor="#84cc16" style="border-radius:8px">
      <a href="${href}" style="display:inline-block;padding:11px 22px;font-family:${BODY_FONT};font-size:14px;font-weight:600;color:#0a0a0c;text-decoration:none;border-radius:8px">${label}</a>
    </td>
  </tr></table>`;
}

/**
 * Wraps body HTML in the branded frame.
 * `preheader` is the grey line mail clients show next to the subject in the
 * inbox list; without one they scrape the first words of the logo alt text.
 */
export function emailShell(title: string, bodyHtml: string, preheader?: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@700&display=swap" rel="stylesheet">
<style>
  a { color:#a3e635; }
  @media (max-width:600px) {
    .la-card { padding:22px 20px !important; }
    .la-h1 { font-size:20px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#09090b;-webkit-font-smoothing:antialiased">
${
  preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;height:0;width:0">${preheader}</div>`
    : ""
}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#09090b">
  <tr>
    <td align="center" style="padding:36px 16px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px">
        <tr>
          <td style="padding-bottom:22px">
            <a href="${SITE}" style="text-decoration:none">
              <img src="${SITE}/email-logo.png" width="148" height="34" alt="Linkagent"
                   style="display:block;border:0;outline:none;text-decoration:none;height:auto">
            </a>
          </td>
        </tr>
        <tr>
          <td class="la-card" style="background:#0e0e11;border:1px solid #1e1e23;border-radius:14px;padding:30px 28px">
            <h1 class="la-h1" style="margin:0 0 14px;font-family:${DISPLAY_FONT};font-size:22px;line-height:1.25;font-weight:700;letter-spacing:-0.5px;color:#f2f2f3">${title}</h1>
            <div style="font-family:${BODY_FONT};font-size:14.5px;line-height:1.62;color:#c8c8cf">${bodyHtml}</div>
          </td>
        </tr>
        <tr>
          <td style="padding:18px 4px 0;font-family:${BODY_FONT};font-size:12px;line-height:1.6;color:#61616b">
            <a href="${SITE}" style="color:#61616b;text-decoration:none">Linkagent</a>
            &nbsp;&middot;&nbsp; internal linking on autopilot
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}
