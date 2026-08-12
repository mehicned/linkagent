"use client";

import { useState } from "react";

// Asks for an email after the report has already been shown in full. It is
// never a gate: everything above stays readable whether or not this is used.
export function EmailReport({ token, host }: { token: string; host: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "busy" || !email.trim()) return;
    setState("busy");
    setError("");
    const res = await fetch(`/api/scan/${token}/lead`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Could not send it. Try again in a minute.");
      setState("idle");
      return;
    }
    setState("done");
  }

  if (state === "done") {
    return (
      <div className="card mt-5 flex items-center gap-3 px-5 py-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m5 10.5 3.5 3.5L15 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <p className="text-sm text-muted">
          Sent to <span className="text-body">{email}</span>. We will re-check {host} and tell you what changed.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card mt-5 px-5 py-4">
      <p className="text-[15px] font-medium">Want this report in your inbox?</p>
      <p className="mt-1 text-sm text-muted">
        We will send the full list of what we found on {host}, then re-scan it and email you what changed.
        No account needed, one click to stop.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="flex-1 rounded-lg border border-line bg-panel2/60 px-3.5 py-2.5 text-[15px] outline-none placeholder:text-faint focus:border-line2"
          aria-label="Email address"
        />
        <button type="submit" className="btn btn-primary" disabled={state === "busy"}>
          {state === "busy" ? "Sending..." : "Email me the report"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-bad">{error}</p>}
    </form>
  );
}
