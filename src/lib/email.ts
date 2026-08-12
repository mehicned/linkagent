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

// Minimal branded HTML shell for transactional mail. Inline styles only.
export function emailShell(title: string, bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;background:#09090b;padding:32px 16px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
  <div style="max-width:480px;margin:0 auto">
    <div style="font-size:18px;font-weight:700;color:#f2f2f3;margin-bottom:20px">
      <span style="color:#84cc16">&#9679;</span>&nbsp;Linkagent
    </div>
    <div style="background:#0e0e11;border:1px solid #1e1e23;border-radius:12px;padding:28px">
      <h1 style="margin:0 0 12px;font-size:19px;color:#f2f2f3">${title}</h1>
      ${bodyHtml}
    </div>
    <p style="color:#61616b;font-size:12px;margin-top:16px">Linkagent &middot; internal linking on autopilot &middot; linkagent.app</p>
  </div>
</body></html>`;
}
