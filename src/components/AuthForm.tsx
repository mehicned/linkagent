"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { trackSignup } from "@/lib/analytics";

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const router = useRouter();
  const params = useSearchParams();
  const scanToken = params.get("scan");
  const plan = params.get("plan");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [resent, setResent] = useState(false);

  async function afterAuth() {
    // Arrived from a pricing CTA: resume checkout for the chosen plan.
    if (plan) {
      try {
        const res = await fetch("/api/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.url) {
            window.location.href = data.url;
            return;
          }
        }
      } catch {
        /* billing not configured yet; continue into the app */
      }
    }
    if (scanToken) {
      const res = await fetch(`/api/scan/${scanToken}/claim`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        router.push(`/sites/${data.siteId}`);
        return;
      }
    }
    router.push("/dashboard");
  }

  // Where verification drops them once they click the link in the email.
  // The intent they arrived with survives the round trip.
  const callbackURL = scanToken
    ? `/dashboard?claim=${scanToken}`
    : plan
      ? `/dashboard?checkout=${plan}`
      : "/dashboard";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const fn =
      mode === "signup"
        ? authClient.signUp.email({ email, password, name: email.split("@")[0], callbackURL })
        : authClient.signIn.email({ email, password, callbackURL });
    const { error: err } = await fn;
    if (err) {
      // Signing in before confirming: better-auth has just sent a fresh link,
      // so say that rather than showing a bare "forbidden".
      if (err.status === 403) {
        setSent(true);
        setBusy(false);
        return;
      }
      setError(err.message ?? "Something went wrong.");
      setBusy(false);
      return;
    }
    // Signup creates no session until the address is confirmed.
    if (mode === "signup") {
      trackSignup();
      setSent(true);
      setBusy(false);
      return;
    }
    await afterAuth();
  }

  async function resend() {
    if (busy) return;
    setBusy(true);
    await authClient.sendVerificationEmail({ email, callbackURL }).catch(() => null);
    setBusy(false);
    setResent(true);
  }

  if (sent) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-11rem)] w-full max-w-sm flex-col justify-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
            <rect x="3" y="5" width="18" height="14" rx="2.5" />
            <path d="m3.5 7 8.5 6 8.5-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h1 className="mt-5 text-[24px] font-semibold tracking-[-0.02em]">Confirm your email</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          We sent a link to <span className="text-body">{email}</span>. Click it and your account is ready.
          {scanToken ? " Your scan is waiting on the other side." : ""}
        </p>
        <p className="mt-4 text-sm text-faint">
          Nothing yet? Check spam, then{" "}
          <button
            onClick={resend}
            disabled={busy || resent}
            className="text-muted underline underline-offset-4 hover:text-body disabled:no-underline"
          >
            {resent ? "sent again" : "send it again"}
          </button>
          .
        </p>
      </div>
    );
  }

  const other = scanToken ? `?scan=${scanToken}` : plan ? `?plan=${plan}` : "";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-11rem)] w-full max-w-sm flex-col justify-center">
      <h1 className="text-[24px] font-semibold tracking-[-0.02em]">
        {mode === "signup" ? "Create your account" : "Welcome back"}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {mode === "signup"
          ? scanToken
            ? "Your scan is ready. Sign up to see every link and go live."
            : "Create your account, pick a plan, and go live in minutes."
          : "Sign in to your dashboard."}
      </p>

      <form onSubmit={submit} className="mt-6 space-y-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="card w-full rounded-lg px-3.5 py-2.5 text-[15px] outline-none placeholder:text-faint focus:border-line2"
        />
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={mode === "signup" ? "Password (8+ characters)" : "Password"}
          className="card w-full rounded-lg px-3.5 py-2.5 text-[15px] outline-none placeholder:text-faint focus:border-line2"
        />
        <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center">
          {busy ? "One moment..." : mode === "signup" ? "Create account" : "Sign in"}
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-bad">{error}</p>}
      {mode === "login" && (
        <p className="mt-3 text-sm">
          <Link href="/forgot-password" className="text-faint underline underline-offset-4 hover:text-body">
            Forgot your password?
          </Link>
        </p>
      )}

      <p className="mt-6 text-sm text-muted">
        {mode === "signup" ? (
          <>
            Already have an account?{" "}
            <Link href={`/login${other}`} className="text-body underline underline-offset-4 hover:text-accent">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href={`/signup${other}`} className="text-body underline underline-offset-4 hover:text-accent">
              Create an account
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
