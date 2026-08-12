"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Reddit advertising pixel. Inert unless NEXT_PUBLIC_REDDIT_PIXEL_ID is set,
// so self-hosted instances and local dev never load it.
const PIXEL_ID = process.env.NEXT_PUBLIC_REDDIT_PIXEL_ID;

declare global {
  interface Window {
    rdt?: (...args: unknown[]) => void;
  }
}

/** Fires a Reddit conversion event. No-ops when the pixel is not configured. */
export function redditTrack(event: "SignUp" | "Lead" | "Purchase", params?: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.rdt) window.rdt("track", event, params);
}

export function RedditPixel() {
  const pathname = usePathname();
  const first = useRef(true);

  // The init snippet already counts the landing page; count client navigations.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.rdt) window.rdt("track", "PageVisit");
  }, [pathname]);

  if (!PIXEL_ID) return null;

  return (
    <Script id="reddit-pixel" strategy="afterInteractive">
      {`!function(w,d){if(!w.rdt){var p=w.rdt=function(){p.sendEvent?p.sendEvent.apply(p,arguments):p.callQueue.push(arguments)};p.callQueue=[];var t=d.createElement("script");t.src="https://www.redditstatic.com/ads/pixel.js",t.async=!0;var s=d.getElementsByTagName("script")[0];s.parentNode.insertBefore(t,s)}}(window,document);rdt('init','${PIXEL_ID}');rdt('track','PageVisit');`}
    </Script>
  );
}
