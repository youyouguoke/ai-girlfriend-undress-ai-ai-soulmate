"use client";

import { useEffect } from "react";
import siteConfig from "../lib/site-config.json";

type AnalyticsTagsConfig = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { domain?: string; src?: string };
};

function appendScript(src: string, attributes?: Record<string, string>): void {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  if (attributes) {
    for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

/**
 * Loads every configured analytics tag once, and only on a production build.
 * Renders nothing. Vendor bootstraps are ordinary statements in the effect,
 * never script text. Every URL this file creates is one of the vendor loaders.
 */
export function AnalyticsTags() {
  useEffect(() => {
    // Shipsite compiles the production site with NEXT_PUBLIC_BUILD_ENV=production.
    // Anything else, including every preview and a local build, loads nothing.
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = (siteConfig as { analyticsTags?: AnalyticsTagsConfig }).analyticsTags;
    if (!tags) return;

    const ga4 = tags.ga4;
    if (typeof ga4 === "string" && ga4 && !document.querySelector(`script[src*="gtag/js?id=${ga4}"]`)) {
      const win = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
      win.dataLayer = win.dataLayer || [];
      win.gtag = function gtag() { win.dataLayer?.push(arguments); };
      win.gtag("js", new Date());
      win.gtag("config", ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${ga4}`);
    }

    const clarity = tags.clarity;
    if (typeof clarity === "string" && clarity && !document.querySelector(`script[src="https://www.clarity.ms/tag/${clarity}"]`)) {
      const win = window as unknown as { clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] } };
      win.clarity = win.clarity || function clarityQueue() {
        (win.clarity!.q = win.clarity!.q || []).push(arguments as unknown as unknown[]);
      };
      appendScript(`https://www.clarity.ms/tag/${clarity}`);
    }

    const gtm = tags.gtm;
    if (typeof gtm === "string" && gtm && !document.querySelector(`script[src*="gtm.js?id=${gtm}"]`)) {
      const win = window as unknown as { dataLayer?: unknown[] };
      win.dataLayer = win.dataLayer || [];
      win.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${gtm}`);
    }

    const cloudflare = tags.cloudflare;
    if (typeof cloudflare === "string" && cloudflare && !document.querySelector('script[src="https://static.cloudflareinsights.com/beacon.min.js"]')) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", { "data-cf-beacon": JSON.stringify({ token: cloudflare }) });
    }

    const plausible = tags.plausible;
    if (plausible && typeof plausible.src === "string" && plausible.src && typeof plausible.domain === "string" && plausible.domain) {
      try {
        if (new URL(plausible.src).protocol === "https:" && !document.querySelector(`script[src="${plausible.src}"]`)) {
          appendScript(plausible.src, { defer: "", "data-domain": plausible.domain });
        }
      } catch {
        // An unparseable address is skipped.
      }
    }
  }, []);

  return null;
}
