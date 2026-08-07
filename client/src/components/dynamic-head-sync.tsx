"use client";

import { useEffect } from "react";

import { useSystemSettings } from "@/hooks/queries/use-system-settings-queries";
import { getImageUrl } from "@/lib/image-utils";

export function DynamicHeadSync() {
  const { data: settings } = useSystemSettings();

  useEffect(() => {
    if (!settings) return;

    // 1. Sync Chrome tab favicon icon
    const targetIconUrl = settings.faviconUrl || settings.logoUrl;
    if (targetIconUrl) {
      const fullUrl = getImageUrl(targetIconUrl);
      if (fullUrl) {
        let faviconLink = document.querySelector<HTMLLinkElement>("link[rel*='icon']");
        if (!faviconLink) {
          faviconLink = document.createElement("link");
          faviconLink.rel = "shortcut icon";
          document.head.appendChild(faviconLink);
        }
        faviconLink.href = fullUrl;
      }
    }

    // 2. Sync Document Title suffix if company name is set
    if (settings.companyName && typeof document !== "undefined") {
      const currentTitle = document.title;
      if (currentTitle && !currentTitle.includes(settings.companyName)) {
        const parts = currentTitle.split("|");
        const pageTitle = parts[0].trim();
        document.title = pageTitle ? `${pageTitle} | ${settings.companyName}` : settings.companyName;
      }
    }
  }, [settings]);

  return null;
}
