// Client-side conversion tracking. Every function no-ops when the relevant tag
// is not configured, so self-hosted instances and local dev stay silent.

declare global {
  interface Window {
    rdt?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** A page view after a client-side navigation (the initial one is in the tag itself). */
export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  window.rdt?.("track", "PageVisit");
  window.gtag?.("event", "page_view", {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function trackSignup() {
  if (typeof window === "undefined") return;
  window.rdt?.("track", "SignUp");
  window.gtag?.("event", "sign_up", { method: "email" });
}

export function trackPurchase(plan: string, valueUsd: number) {
  if (typeof window === "undefined") return;
  window.rdt?.("track", "Purchase", { currency: "USD", value: valueUsd, itemCount: 1 });
  window.gtag?.("event", "purchase", {
    currency: "USD",
    value: valueUsd,
    items: [{ item_id: plan, item_name: `Linkagent ${plan}`, price: valueUsd, quantity: 1 }],
  });
}
