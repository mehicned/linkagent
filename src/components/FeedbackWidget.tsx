"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type Mood = "love" | "meh" | "bug";

const MOODS: { id: Mood; face: string; label: string }[] = [
  { id: "love", face: "🤩", label: "Love it" },
  { id: "meh", face: "🤔", label: "Confusing" },
  { id: "bug", face: "🐞", label: "Broken" },
];

// Floating feedback button. Opens a small form that already knows which page
// you are on, so the only thing to write is the actual thought.
export function FeedbackWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mood, setMood] = useState<Mood>("love");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) textarea.current?.focus();
  }, [open]);

  // Escape closes, like every other dismissible thing on the web.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    // Reset only after the panel has finished animating away.
    setTimeout(() => {
      if (state === "done") {
        setState("idle");
        setMessage("");
        setMood("love");
      }
    }, 250);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "busy" || !message.trim()) return;
    setState("busy");
    setError("");
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, page: pathname, mood }),
    }).catch(() => null);

    if (!res?.ok) {
      const data = await res?.json().catch(() => ({}));
      setError(data?.error ?? "That didn't send. Try once more?");
      setState("idle");
      return;
    }
    setState("done");
    setTimeout(close, 2400);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 print:hidden">
      {open && (
        <div
          role="dialog"
          aria-label="Send feedback"
          className="card pop-in mb-3 w-[19rem] p-4 shadow-2xl"
        >
          {state === "done" ? (
            <div className="flex flex-col items-center py-6 text-center">
              <span className="text-[32px] leading-none">🎉</span>
              <p className="mt-3 text-[15px] font-medium">Got it, thank you</p>
              <p className="mt-1 text-sm text-muted">It landed in our Slack. We read every one.</p>
            </div>
          ) : (
            <form onSubmit={submit}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[15px] font-medium">How is this page treating you?</p>
                  <p className="mono mt-1 truncate text-[11.5px] text-faint" title={pathname}>
                    {pathname}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close feedback"
                  className="-mr-1 -mt-1 rounded-md p-1 text-faint transition-colors hover:bg-panel2/60 hover:text-body"
                >
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <path d="m5.5 5.5 9 9m0-9-9 9" strokeLinecap="round" />
                  </svg>
                </button>
              </div>

              <div className="mt-3 flex gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    aria-pressed={mood === m.id}
                    className={`flex flex-1 flex-col items-center gap-1 rounded-lg border py-2 transition-all ${
                      mood === m.id
                        ? "border-accent/60 bg-accent/10 text-body"
                        : "border-line text-muted hover:border-line2 hover:bg-panel2/50"
                    }`}
                  >
                    <span className={`text-[19px] leading-none transition-transform ${mood === m.id ? "scale-110" : ""}`}>
                      {m.face}
                    </span>
                    <span className="text-[11px] font-medium">{m.label}</span>
                  </button>
                ))}
              </div>

              <textarea
                ref={textarea}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") submit(e);
                }}
                rows={3}
                maxLength={2000}
                placeholder={
                  mood === "bug"
                    ? "What broke, and what were you doing?"
                    : mood === "meh"
                      ? "What was unclear here?"
                      : "What worked well? Anything you wish it did?"
                }
                className="mt-3 w-full resize-none rounded-lg border border-line bg-panel2/60 px-3 py-2.5 text-[14px] leading-relaxed outline-none placeholder:text-faint focus:border-line2"
              />

              {error && <p className="mt-2 text-sm text-bad">{error}</p>}

              <button
                type="submit"
                disabled={state === "busy" || !message.trim()}
                className="btn btn-primary mt-2 w-full justify-center disabled:opacity-50"
              >
                {state === "busy" ? "Sending..." : "Send feedback"}
              </button>
            </form>
          )}
        </div>
      )}

      <button
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-label={open ? "Close feedback" : "Send feedback"}
        className={`group flex h-12 items-center gap-2 btn-primary rounded-full px-4 font-medium shadow-lg shadow-accent/20 transition-all hover:shadow-xl hover:shadow-accent/30 active:scale-95 ${
          open ? "w-12 justify-center px-0" : ""
        }`}
      >
        {open ? (
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m5.5 5.5 9 9m0-9-9 9" strokeLinecap="round" />
          </svg>
        ) : (
          <>
            <svg viewBox="0 0 20 20" className="h-5 w-5 transition-transform group-hover:-rotate-12" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path
                d="M17 11.5a2.5 2.5 0 0 1-2.5 2.5H7l-4 3V5.5A2.5 2.5 0 0 1 5.5 3h9A2.5 2.5 0 0 1 17 5.5z"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[14px]">Feedback</span>
          </>
        )}
      </button>
    </div>
  );
}
