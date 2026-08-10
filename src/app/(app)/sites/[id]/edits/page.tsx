"use client";

import { useMemo, useState } from "react";
import { useSiteData, type Patch, type PageRow, type Site } from "../site-shared";

// The content edits queue: AI-suggested sentences for page pairs where no
// natural anchor exists in the source copy. Each edit shows exactly where
// the sentence lands (after which existing sentence) and ships only after
// explicit approval, regardless of the site's auto mode.

export default function EditsPage() {
  const { data, reload } = useSiteData();
  const { site, patches } = data;
  const pageById = useMemo(() => new Map(data.pages.map((p) => [p.id, p])), [data.pages]);

  const [filter, setFilter] = useState<"all" | "suggested" | "approved" | "rejected" | "stale">("all");
  const [savingOptIn, setSavingOptIn] = useState(false);
  const [busy, setBusy] = useState(false);

  const STATUS_ORDER: Record<string, number> = { suggested: 0, stale: 1, approved: 2, rejected: 3 };
  const filtered = useMemo(
    () =>
      patches
        .filter((p) => filter === "all" || p.status === filter)
        .sort((a, b) => (STATUS_ORDER[a.status] ?? 4) - (STATUS_ORDER[b.status] ?? 4) || b.score - a.score),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [patches, filter],
  );

  const counts = {
    all: patches.length,
    suggested: patches.filter((p) => p.status === "suggested").length,
    approved: patches.filter((p) => p.status === "approved").length,
    rejected: patches.filter((p) => p.status === "rejected").length,
    stale: patches.filter((p) => p.status === "stale").length,
  };

  async function patchApi(patchId: number, body: object) {
    const res = await fetch(`/api/patches/${patchId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    reload();
    return res;
  }

  async function approveAllSuggested() {
    setBusy(true);
    const ids = filtered.filter((p) => p.status === "suggested").map((p) => p.id);
    await Promise.all(
      ids.map((patchId) =>
        fetch(`/api/patches/${patchId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "approved" }),
        }),
      ),
    );
    setBusy(false);
    reload();
  }

  async function toggleDelivery() {
    setSavingOptIn(true);
    await fetch(`/api/sites/${site.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contentPatches: !site.contentPatches }),
    });
    setSavingOptIn(false);
    reload();
  }

  return (
    <div>
      <div className="card mb-5 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="max-w-xl">
          <p className="text-[15px] font-medium">Deliver approved edits through the script</p>
          <p className="mt-1 text-sm text-muted">
            Each approved sentence is inserted directly after the exact sentence it was pinned to, with the
            link inside. If the surrounding text changes, the edit silently skips and shows up here as stale.
            Off by default; your approved edits are always available to copy manually.
          </p>
        </div>
        <button
          onClick={toggleDelivery}
          disabled={savingOptIn}
          className={`btn btn-sm ${site.contentPatches ? "btn-primary" : "btn-ghost"}`}
        >
          {site.contentPatches ? "Delivery on" : "Delivery off"}
        </button>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["all", "bg-body", ""],
              ["suggested", "bg-accent", "text-accent"],
              ["approved", "bg-good", "text-good"],
              ["rejected", "bg-bad", "text-bad"],
              ["stale", "bg-warn", "text-warn"],
            ] as const
          ).map(([f, dot, activeText]) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`chip capitalize transition-colors ${
                filter === f ? `border-line2 bg-panel2 ${activeText || "text-body"}` : "hover:border-line2 hover:text-body"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${dot} ${counts[f] === 0 ? "opacity-30" : ""}`} />
              {f} · <span className="num">{counts[f]}</span>
            </button>
          ))}
        </div>
        {(filter === "all" || filter === "suggested") && counts.suggested > 0 && (
          <button onClick={approveAllSuggested} disabled={busy} className="btn btn-primary btn-sm">
            Approve all suggested · {counts.suggested}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-sm text-muted">
          {counts.all === 0
            ? "No content edits yet. They appear after a crawl when two pages clearly belong together but the source copy has no phrase to link — the AI then drafts one connecting sentence for your review. (Requires the AI key to be configured.)"
            : `Nothing ${filter} here.`}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => (
            <PatchCard key={p.id} patch={p} site={site} pageById={pageById} onAction={patchApi} />
          ))}
        </div>
      )}
    </div>
  );
}

function PatchCard({
  patch,
  site,
  pageById,
  onAction,
}: {
  patch: Patch;
  site: Site;
  pageById: Map<number, PageRow>;
  onAction: (id: number, body: object) => Promise<Response>;
}) {
  const from = pageById.get(patch.fromPageId);
  const to = pageById.get(patch.toPageId);
  const [editing, setEditing] = useState(false);
  const [sentence, setSentence] = useState(patch.newSentence);
  const [anchor, setAnchor] = useState(patch.anchor);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const idx = patch.newSentence.toLowerCase().indexOf(patch.anchor.toLowerCase());
  const before = idx >= 0 ? patch.newSentence.slice(0, idx) : patch.newSentence;
  const match = idx >= 0 ? patch.newSentence.slice(idx, idx + patch.anchor.length) : "";
  const after = idx >= 0 ? patch.newSentence.slice(idx + patch.anchor.length) : "";

  const statusDot =
    patch.status === "approved"
      ? "bg-good"
      : patch.status === "rejected"
        ? "bg-bad"
        : patch.status === "stale"
          ? "bg-warn"
          : "bg-accent";

  async function saveEdit() {
    setError("");
    const res = await onAction(patch.id, { newSentence: sentence, anchor });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error ?? "Could not save.");
      return;
    }
    setEditing(false);
  }

  async function copyHtml() {
    const html = idx >= 0 ? `${before}<a href="${to?.path}">${match}</a>${after}` : patch.newSentence;
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className={`card p-5 ${patch.status === "rejected" ? "opacity-55" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="chip capitalize shrink-0">
            <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />
            {patch.status === "approved" ? "Live" : patch.status}
          </span>
          <span className="chip shrink-0">new sentence</span>
          <span className="mono truncate max-w-[220px] text-faint" title={from?.path}>
            {from?.path}
          </span>
          <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0 text-faint" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 10h12m0 0-4-4m4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="mono truncate max-w-[220px] text-body" title={to?.path}>
            {to?.path}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {patch.status === "approved" && site.contentPatches === 1 && (
            <a
              href={`${site.url}${from?.path ?? ""}#la=${encodeURIComponent(patch.anchor)}:~:text=${encodeURIComponent(patch.anchor)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
              title="Open the page and jump to this inserted sentence"
            >
              View live
            </a>
          )}
          <button onClick={copyHtml} className="btn btn-ghost btn-sm" title="Copy the sentence as HTML to paste into your CMS">
            {copied ? "Copied" : "Copy HTML"}
          </button>
          <button onClick={() => setEditing((v) => !v)} className="btn btn-ghost btn-sm">
            {editing ? "Cancel" : "Edit"}
          </button>
          {patch.status !== "approved" && patch.status !== "stale" && (
            <button onClick={() => onAction(patch.id, { status: "approved" })} className="btn btn-primary btn-sm">
              Approve
            </button>
          )}
          {patch.status !== "rejected" && (
            <button onClick={() => onAction(patch.id, { status: "rejected" })} className="btn btn-ghost btn-sm">
              Reject
            </button>
          )}
          {(patch.status === "approved" || patch.status === "rejected" || patch.status === "stale") && (
            <button onClick={() => onAction(patch.id, { status: "suggested" })} className="btn btn-ghost btn-sm">
              Undo
            </button>
          )}
        </div>
      </div>

      {patch.status === "stale" && (
        <p className="mt-3 rounded-lg border border-warn/30 bg-warn/10 px-4 py-2.5 text-[13px] text-warn">
          The sentence this edit was pinned to changed since approval, so it is not being delivered. Undo to
          re-review it against the current copy.
        </p>
      )}

      {/* The diff: existing context sentence, then the addition. */}
      <div className="mt-3 rounded-lg border border-line bg-ink px-4 py-3 text-[14.5px] leading-relaxed">
        <p className="text-faint">
          ...{patch.contextSentence}
          {editing ? null : (
            <span className="text-muted">
              {" "}
              <span className="rounded bg-accent/10 px-1 py-0.5 text-body">
                {idx >= 0 ? (
                  <>
                    {before}
                    <mark className="anchor">{match}</mark>
                    {after}
                  </>
                ) : (
                  patch.newSentence
                )}
              </span>
            </span>
          )}
        </p>
        {editing && (
          <div className="mt-3 space-y-2">
            <textarea
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              rows={2}
              className="card w-full rounded-lg px-3 py-2 text-sm outline-none focus:border-line2"
              aria-label="Edit the new sentence"
            />
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={anchor}
                onChange={(e) => setAnchor(e.target.value)}
                className="card w-64 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-line2"
                aria-label="Anchor phrase (must appear in the sentence)"
                placeholder="Anchor phrase"
              />
              <button onClick={saveEdit} className="btn btn-primary btn-sm">
                Save
              </button>
              {error && <span className="text-sm text-bad">{error}</span>}
            </div>
          </div>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-faint">
        <span>
          Links to <span className="text-muted">{to?.title || to?.path}</span>
        </span>
        <span>{patch.reason}</span>
      </div>
    </div>
  );
}
