import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { sendEmail, emailShell } from "./email";

const connectionString = (process.env.DATABASE_URL ?? "").replace(/\s+/g, "");

export const auth = betterAuth({
  database: new Pool({ connectionString, max: 3 }),
  trustedOrigins: [
    process.env.BETTER_AUTH_URL ?? "",
    "https://linkagent.app",
    "https://www.linkagent.app",
    "https://linkagent-mehicneds-projects.vercel.app",
    "http://localhost:3000",
    "http://localhost:3001",
  ].filter(Boolean),
  emailAndPassword: {
    enabled: true,
    async sendResetPassword({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Reset your Linkagent password",
        text: `Someone (hopefully you) requested a password reset for your Linkagent account.\n\nReset it here: ${url}\n\nThe link expires in one hour. If you didn't request this, ignore this email; your password is unchanged.`,
        html: emailShell(
          "Reset your password",
          `<p style="color:#9a9aa3;font-size:14px;line-height:1.6;margin:0 0 20px">Someone (hopefully you) requested a password reset for your Linkagent account. The link expires in one hour; if this wasn't you, just ignore this email.</p>
           <a href="${url}" style="display:inline-block;background:#84cc16;color:#0a0a0c;font-weight:600;font-size:14px;padding:10px 22px;border-radius:8px;text-decoration:none">Reset password</a>`,
        ),
      });
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
});
