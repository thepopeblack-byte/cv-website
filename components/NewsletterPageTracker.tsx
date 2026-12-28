"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { trackEvent, useAnalyticsReady } from "@/lib/analytics";

export function NewsletterPageTracker() {
  const pathname = usePathname();
  const ready = useAnalyticsReady();

  useEffect(() => {
    if (!ready) return;
    trackEvent("newsletter_page_view", {
      page_path: pathname,
      device_layout: window.matchMedia("(max-width: 767px)").matches
        ? "mobile"
        : "desktop",
    });
  }, [pathname, ready]);

  return null;
}
