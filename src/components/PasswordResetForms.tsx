"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const inputClass =
  "card w-full rounded-lg px-3.5 py-2.5 text-[15px] outline-none placeholder:text-faint focus:border-line2";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const { error: err } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset-password",
    });
    setBusy(false);
    if (err) {
      setError(err.message ?? "Something went wrong.");
      return;
    }
    setSent(true);
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-11rem)] w-full max-w-sm flex-col justify-center">
      <h1 className="text-[24px] font-semibold tracking-[-0.02em]">Reset your password</h1>
      {sent ? (
        <p className="mt-3 text-sm leading-relaxed text-muted">
          If an account exists for <span className="text-body">{email}</span>, a reset link is on its way. Check
          your inbox (and spam) — the link expires in one hour.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-muted">Enter your email and we&apos;ll send you a reset link.</p>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className={inputClass}
            />
            <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center">
              {busy ? "One moment..." : "Send reset link"}
            </button>
          </form>
          {error && <p className="mt-3 text-sm text-bad">{error}</p>}
        </>
      )}
      <p className="mt-6 text-sm text-muted">
        Remembered it?{" "}
        <Link href="/login" className="text-body underline underline-offset-4 hover:text-accent">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const { error: err } = await authClient.resetPassword({ newPassword: password, token });
    setBusy(false);
    if (err) {
      setError(err.message ?? "This link may have expired. Request a new one.");
      return;
    }
    router.push("/login");
  }

  if (!token) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-11rem)] w-full max-w-sm flex-col justify-center">
        <h1 className="text-[24px] font-semibold tracking-[-0.02em]">Invalid reset link</h1>
        <p className="mt-1 text-sm text-muted">
          This link is missing its token.{" "}
          <Link href="/forgot-password" className="text-body underline underline-offset-4 hover:text-accent">
            Request a new one
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-11rem)] w-full max-w-sm flex-col justify-center">
      <h1 className="text-[24px] font-semibold tracking-[-0.02em]">Choose a new password</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (8+ characters)"
          className={inputClass}
        />
        <button type="submit" disabled={busy} className="btn btn-primary w-full justify-center">
          {busy ? "One moment..." : "Set new password"}
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-bad">{error}</p>}
    </div>
  );
}
