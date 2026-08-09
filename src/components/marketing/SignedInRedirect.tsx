"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

// Signed-in users belong in the app, not on the home page. Mounted only on
// `/`; SEO landing pages must not bounce logged-in visitors.
export function SignedInRedirect() {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (session) router.replace("/dashboard");
  }, [session, router]);

  return null;
}
