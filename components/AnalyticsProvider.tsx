"use client";

import { Settings2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  ANALYTICS_CONSENT_STORAGE_KEY,
  ANALYTICS_READY,
  clearAnalyticsQueue,
  flushAnalyticsQueue,
  getAnalyticsPath,
  normalizeAnalyticsId,
  trackEvent,
  type AnalyticsConsent,
} from "@/lib/analytics";

const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";
const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID ?? "";
const analyticsEnabled =
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true";
const validGaMeasurementId = /^G-[A-Z0-9]+$/i.test(gaMeasurementId);
const validClarityProjectId = /^[a-z0-9]+$/i.test(clarityProjectId);
const analyticsAvailable =
  analyticsEnabled && (validGaMeasurementId || validClarityProjectId);

function getStoredConsent(): AnalyticsConsent | null {
  try {
    const stored = window.localStorage.getItem(
      ANALYTICS_CONSENT_STORAGE_KEY,
    );
    return stored === "accepted" || stored === "rejected" ? stored : null;
  } catch {
    return null;
  }
}

function saveConsent(consent: AnalyticsConsent) {
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, consent);
    return true;
  } catch {
    // If a quota blocks overwriting an old opt-in, remove it before reloading.
    if (consent === "rejected") {
      try {
        window.localStorage.removeItem(ANALYTICS_CONSENT_STORAGE_KEY);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

function initializeGoogleAnalytics() {
  if (!validGaMeasurementId || window.__popeblackGaInitialized) {
    return;
  }

  window.dataLayer ??= [];
  window.gtag ??= function gtag() {
    // eslint-disable-next-line prefer-rest-params -- gtag expects an Arguments object, not an array.
    window.dataLayer?.push(arguments);
  };
  window.gtag("consent", "default", {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500,
  });
  window.gtag("set", "ads_data_redaction", true);
  window.gtag("js", new Date());
  window.gtag("consent", "update", {
    ad_storage: "denied",
    analytics_storage: "granted",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("config", gaMeasurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  // Send only the consented landing view. GA4 Enhanced Measurement owns History API views.
  const path = getAnalyticsPath();
  window.gtag("event", "page_view", {
    page_location: window.location.origin + path,
    page_path: path,
    page_title: document.title,
    page_referrer: document.referrer ? new URL(document.referrer).origin : "",
  });

  if (!document.getElementById("popeblack-ga4-script")) {
    const script = document.createElement("script");
    script.id = "popeblack-ga4-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`;
    document.head.appendChild(script);
  }

  window.__popeblackGaInitialized = true;
}

function initializeClarity() {
  if (!validClarityProjectId || window.__popeblackClarityInitialized) {
    return;
  }

  window.clarity ??= Object.assign(
    (...args: unknown[]) => {
      window.clarity!.q ??= [];
      window.clarity!.q!.push(args);
    },
    { q: [] as unknown[][] },
  );
  window.clarity("consentv2", {
    ad_Storage: "denied",
    analytics_Storage: "granted",
  });

  if (!document.getElementById("popeblack-clarity-script")) {
    const script = document.createElement("script");
    script.id = "popeblack-clarity-script";
    script.async = true;
    script.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarityProjectId)}`;
    document.head.appendChild(script);
  }

  window.__popeblackClarityInitialized = true;
}

function activateAnalytics() {
  if (window.__popeblackAnalyticsConsent === "accepted") return;
  if (window.__popeblackGaInitialized || window.__popeblackClarityInitialized) {
    // A previous withdrawal couldn't reload because storage was blocked.
    window.gtag?.("consent", "update", { analytics_storage: "granted" });
    window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  }
  window.__popeblackAnalyticsConsent = "accepted";
  initializeGoogleAnalytics();
  initializeClarity();
  flushAnalyticsQueue();
  window.dispatchEvent(new Event(ANALYTICS_READY));
}

function deactivateAnalytics() {
  window.__popeblackAnalyticsConsent = "rejected";
  clearAnalyticsQueue();
  window.gtag?.("consent", "update", {
    ad_storage: "denied",
    analytics_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.clarity?.("consentv2", {
    ad_Storage: "denied",
    analytics_Storage: "denied",
  });
  removeAnalyticsCookies();
}

function removeAnalyticsCookies() {
  const analyticsCookiePrefixes = ["_ga", "_clck", "_clsk"];
  const hostnameParts = window.location.hostname.split(".");
  const domains = [window.location.hostname];

  if (hostnameParts.length > 1) {
    domains.push(`.${hostnameParts.slice(-2).join(".")}`);
  }

  document.cookie.split(";").forEach((cookie) => {
    const cookieName = cookie.split("=")[0]?.trim();

    if (
      !cookieName ||
      !analyticsCookiePrefixes.some((prefix) => cookieName.startsWith(prefix))
    ) {
      return;
    }

    document.cookie = `${cookieName}=; Max-Age=0; path=/; SameSite=Lax`;
    domains.forEach((domain) => {
      document.cookie = `${cookieName}=; Max-Age=0; path=/; domain=${domain}; SameSite=Lax`;
    });
  });
}

function inferInteractionLocation(element: HTMLElement) {
  if (element.closest(".mobile-nav-panel")) {
    return "mobile_menu" as const;
  }
  if (element.closest(".site-header")) {
    return "desktop_header" as const;
  }
  if (element.closest("#profile, .hero-section")) {
    return "hero" as const;
  }
  if (element.closest("#contact")) {
    return "contact" as const;
  }
  if (element.closest("footer")) {
    return "footer" as const;
  }
  return "content" as const;
}

export function AnalyticsProvider() {
  const pathname = usePathname();
  const inStudio = pathname === "/studio" || pathname.startsWith("/studio/");
  const [consent, setConsent] = useState<AnalyticsConsent | null>(null);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const lastPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!analyticsAvailable) {
      return;
    }
    if (inStudio) {
      // Leave no active recording scripts on a client-side transition into Studio.
      if (window.__popeblackAnalyticsConsent === "accepted") window.location.reload();
      return;
    }

    const syncConsent = () => {
      const storedConsent = getStoredConsent();
      setConsent(storedConsent);
      setPreferencesOpen(storedConsent === null);

      if (storedConsent === "accepted") {
        activateAnalytics();
      } else if (window.__popeblackAnalyticsConsent === "accepted") {
        deactivateAnalytics();
        window.location.reload();
      } else {
        window.__popeblackAnalyticsConsent = "rejected";
        clearAnalyticsQueue();
      }
    };
    const timer = window.setTimeout(syncConsent, 0);

    const onStorage = (event: StorageEvent) => {
      if (event.key === ANALYTICS_CONSENT_STORAGE_KEY || event.key === null) syncConsent();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) syncConsent();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [inStudio]);

  useEffect(() => {
    if (consent !== "accepted" || lastPathRef.current === pathname) {
      return;
    }

    lastPathRef.current = pathname;
    const blogPostMatch = getAnalyticsPath().match(/^\/blog\/([a-z0-9-]+)$/i);
    if (blogPostMatch?.[1]) {
      trackEvent("blog_post_view", {
        post_slug: normalizeAnalyticsId(blogPostMatch[1]),
      });
    }
  }, [consent, pathname]);

  useEffect(() => {
    if (consent !== "accepted") {
      return;
    }

    const observedSections = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-scene-label], [data-nav-group], article[data-work-case]",
      ),
    );
    const viewedSections = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          const element = entry.target as HTMLElement;
          if (element.dataset.workCase) {
            observer.unobserve(element);
            trackEvent("work_case_view", { case_id: element.dataset.workCase });
            return;
          }
          const sectionId = normalizeAnalyticsId(
            element.dataset.sceneLabel ||
              element.dataset.navGroup ||
              element.id ||
              "section",
          );

          if (viewedSections.has(sectionId)) {
            return;
          }

          viewedSections.add(sectionId);
          trackEvent("section_view", {
            section_id: sectionId,
            page_path: getAnalyticsPath(),
          });
        });
      },
      { rootMargin: "-34% 0px -44% 0px", threshold: [0, 0.2, 0.5] },
    );

    observedSections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [consent, pathname]);

  useEffect(() => {
    if (consent !== "accepted") {
      return;
    }

    const trackedDepths = new Set<number>();
    const thresholds = [25, 50, 75, 90] as const;
    let frameId = 0;

    const updateScrollDepth = () => {
      frameId = 0;
      const scrollableHeight = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );
      const depth = Math.min(100, (window.scrollY / scrollableHeight) * 100);

      thresholds.forEach((threshold) => {
        if (depth >= threshold && !trackedDepths.has(threshold)) {
          trackedDepths.add(threshold);
          trackEvent("scroll_depth", { percent: threshold, page_path: getAnalyticsPath() });
        }
      });
    };

    const requestUpdate = () => {
      if (!frameId) {
        frameId = window.requestAnimationFrame(updateScrollDepth);
      }
    };

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    requestUpdate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [consent, pathname]);

  useEffect(() => {
    if (consent !== "accepted") {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      const link =
        target instanceof Element ? target.closest<HTMLAnchorElement>("a") : null;

      if (!link) {
        return;
      }

      const navigationId = link.dataset.analyticsNavigation;
      const navigationLocation = link.dataset.analyticsLocation;
      if (navigationId && navigationLocation) {
        trackEvent("navigation_click", {
          navigation_id: normalizeAnalyticsId(navigationId),
          navigation_location:
            navigationLocation === "mobile_menu" ||
            navigationLocation === "section_rail"
              ? navigationLocation
              : "desktop_header",
        });
      }

      const location = inferInteractionLocation(link);
      const rawHref = link.getAttribute("href") ?? "";
      const article = link.pathname.match(/^\/blog\/([a-z0-9-]+)$/i);
      if (link.origin === window.location.origin && article) {
        trackEvent("blog_post_click", { post_slug: normalizeAnalyticsId(article[1]), location });
      }
      if (!navigationId && link.origin === window.location.origin &&
          /^\/(profile|impact|experience|expertise|blog)$/.test(link.pathname)) {
        trackEvent("portfolio_click", { destination: link.pathname, location });
      }
      if (link.closest(".hero-evidence-links, article[data-work-case]") &&
          link.protocol === "https:" && link.origin !== window.location.origin) {
        trackEvent("evidence_click", {
          evidence_id: normalizeAnalyticsId(link.textContent ?? ""),
          location,
        });
        return;
      }
      if (rawHref.includes("linkedin.com")) {
        trackEvent("linkedin_click", { location });
      } else if (rawHref.includes("calendly.com")) {
        trackEvent("book_call_click", { location });
      } else if (rawHref.startsWith("mailto:")) {
        trackEvent("email_click", { location });
      } else if (
        link.origin === window.location.origin &&
        /\/kayode-popoola-(?:cv|executive-profile)\.pdf$/i.test(link.pathname)
      ) {
        trackEvent("cv_download", { location });
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [consent]);

  const chooseConsent = (nextConsent: AnalyticsConsent) => {
    const withdrawingConsent =
      nextConsent === "rejected" &&
      (consent === "accepted" || window.__popeblackAnalyticsConsent === "accepted");

    const saved = saveConsent(nextConsent);
    setConsent(nextConsent);
    setPreferencesOpen(false);

    if (nextConsent === "accepted") {
      activateAnalytics();
      return;
    }

    deactivateAnalytics();
    if (withdrawingConsent && saved) {
      window.location.reload();
    }
  };

  if (!analyticsAvailable || inStudio) {
    return null;
  }

  return (
    <>
      {preferencesOpen ? (
        <section
          className="analytics-consent"
          role="region"
          aria-labelledby="analytics-consent-title"
        >
          <div className="analytics-consent-copy">
            <h2 id="analytics-consent-title">Optional analytics</h2>
            <p>
              With your consent, Google Analytics and Microsoft Clarity help improve this site.
              Contact-form content is masked; form values are never sent to analytics. Read the{" "}
              <Link href="/privacy">privacy notice</Link>.
            </p>
          </div>
          <div className="analytics-consent-actions">
            <button
              type="button"
              className="button-primary"
              onClick={() => chooseConsent("accepted")}
            >
              Accept analytics
            </button>
            <button
              type="button"
              className="button-secondary"
              onClick={() => chooseConsent("rejected")}
            >
              Reject analytics
            </button>
          </div>
        </section>
      ) : consent ? (
        <button
          type="button"
          className="analytics-preferences-button"
          aria-label="Change analytics preferences"
          title="Change analytics preferences"
          onClick={() => setPreferencesOpen(true)}
        >
          <Settings2 size={17} aria-hidden="true" />
        </button>
      ) : null}
    </>
  );
}
