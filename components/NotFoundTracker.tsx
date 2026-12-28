"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { trackEvent, useAnalyticsReady } from "@/lib/analytics";

export function NotFoundTracker() {
  const pathname = usePathname();
  const ready = useAnalyticsReady();

  useEffect(() => {
    if (ready) trackEvent("not_found_view", { page_path: "/404" });
  }, [pathname, ready]);

  return null;
}
