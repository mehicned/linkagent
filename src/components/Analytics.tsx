"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { trackPageView } from "@/lib/analytics";

// Third-party tags: Google Analytics 4 and the Reddit advertising pixel. Both
// are inert unless their ID is configured, so self-hosted instances load
// neither. Conversion events live in lib/analytics.ts.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const REDDIT_PIXEL_ID = process.env.NEXT_PUBLIC_REDDIT_PIXEL_ID;

export function Analytics() {
  const pathname = usePathname();
  const first = useRef(true);

  // Both tags count the landing page themselves; count client navigations.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    trackPageView(pathname);
  }, [pathname]);

  // A referral code survives the trip through signup and onboarding in a
  // first-party cookie; checkout reads it server side.
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (!ref || !/^[A-Za-z0-9]{4,16}$/.test(ref)) return;
    const maxAge = 60 * 60 * 24 * 30;
    document.cookie = `la_ref=${ref.toUpperCase()}; path=/; max-age=${maxAge}; samesite=lax`;
  }, [pathname]);

  return (
    <>
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      )}
      {REDDIT_PIXEL_ID && (
        <Script id="reddit-pixel" strategy="afterInteractive">
          {`!function(w,d){if(!w.rdt){var p=w.rdt=function(){p.sendEvent?p.sendEvent.apply(p,arguments):p.callQueue.push(arguments)};p.callQueue=[];var t=d.createElement("script");t.src="https://www.redditstatic.com/ads/pixel.js",t.async=!0;var s=d.getElementsByTagName("script")[0];s.parentNode.insertBefore(t,s)}}(window,document);rdt('init','${REDDIT_PIXEL_ID}');rdt('track','PageVisit');`}
        </Script>
      )}
    </>
  );
}
