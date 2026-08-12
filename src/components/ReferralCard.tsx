"use client";

import { useEffect, useState } from "react";

interface Referral {
  code: string;
  url: string;
  invited: number;
  rewarded: number;
}

// "Give a month, get a month." Shown on the billing page for anyone with an
// account, paying or not: the invite works either way, the reward lands on
// the referrer's next invoice once they have one.
export function ReferralCard() {
  const [data, setData] = useState<Referral | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/referral")
      .then((r) => (r.ok ? r.json() : null))
      .then(setData)
      .catch(() => setData(null));
  }, []);

  if (!data) return null;

  async function copy() {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked; the link is selectable in the field */
    }
  }

  return (
    <div className="card mt-6 max-w-xl p-6">
      <h2 className="text-[17px] font-semibold">Give a month, get a month</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Anyone who starts a plan through your link gets their first month free, and your next invoice is
        free too. No limit on how many times.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          readOnly
          value={data.url}
          onFocus={(e) => e.currentTarget.select()}
          aria-label="Your referral link"
          className="mono flex-1 rounded-lg border border-line bg-panel2/60 px-3.5 py-2.5 text-[13px] text-muted outline-none focus:border-line2"
        />
        <button onClick={copy} className="btn btn-ghost shrink-0">
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      {data.invited > 0 && (
        <p className="mt-3 text-sm text-muted">
          <span className="num font-medium text-body">{data.invited}</span>{" "}
          {data.invited === 1 ? "person has" : "people have"} subscribed through your link
          {data.rewarded > 0 && (
            <>
              {" · "}
              <span className="num font-medium text-accent">{data.rewarded}</span> free{" "}
              {data.rewarded === 1 ? "month" : "months"} credited
            </>
          )}
          .
        </p>
      )}
    </div>
  );
}
