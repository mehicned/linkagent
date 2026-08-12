import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { sendEmail, emailShell } from "./email";
import { describeSignupSource, notifySignup } from "./slack";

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
    // No session until the address is confirmed. Typos in an email here cost
    // us a customer silently: password resets, receipts and crawl reports all
    // go nowhere.
    requireEmailVerification: true,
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
  emailVerification: {
    sendOnSignUp: true,
    // Someone who signs in before verifying gets a fresh link rather than a
    // dead end they can do nothing about.
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    async sendVerificationEmail({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Confirm your email for Linkagent",
        text: `Confirm this address and your Linkagent account is ready:\n\n${url}\n\nThe link expires in 24 hours. If you didn't sign up, ignore this email.`,
        html: emailShell(
          "Confirm your email",
          `<p style="color:#9a9aa3;font-size:14px;line-height:1.6;margin:0 0 20px">One click and your Linkagent account is ready. The link expires in 24 hours; if you didn't sign up, just ignore this email.</p>
           <a href="${url}" style="display:inline-block;background:#84cc16;color:#0a0a0c;font-weight:600;font-size:14px;padding:10px 22px;border-radius:8px;text-decoration:none">Confirm email</a>`,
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
  databaseHooks: {
    user: {
      create: {
        // Announce new accounts in Slack. This sits on the request that creates
        // the user, so every failure path here is swallowed: a broken webhook
        // must never turn into a failed signup. Hooking the user record rather
        // than the signup form means any future path (Google OAuth, an admin
        // invite) is covered without another call site.
        async after(user, context) {
          try {
            let totalUsers: number | null = null;
            try {
              totalUsers = (await context?.context.internalAdapter.countTotalUsers()) ?? null;
            } catch {
              // A missing count still leaves a useful message.
            }
            await notifySignup({
              email: user.email,
              name: user.name,
              totalUsers,
              source: describeSignupSource(context?.headers?.get("referer")),
              country: context?.headers?.get("x-vercel-ip-country"),
            });
          } catch (err) {
            console.warn("[slack] signup notification failed:", err);
          }
        },
      },
    },
  },
});
