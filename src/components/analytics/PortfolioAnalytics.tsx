"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { useEffect } from "react";
import { isOwnerVisit, syncOwnerModeFromUrl } from "@/lib/analytics";
import type { Locale } from "@/lib/portfolioConfig";
import GoogleTagManager from "./GoogleTagManager";
import PortfolioRouteView from "./PortfolioRouteView";

export default function PortfolioAnalytics({
  locale,
  gtmId,
  vercelAnalyticsEnabled,
}: {
  locale: Locale;
  gtmId?: string;
  vercelAnalyticsEnabled: boolean;
}) {
  useEffect(() => {
    syncOwnerModeFromUrl();
  }, []);

  return (
    <>
      <PortfolioRouteView locale={locale} />
      <GoogleTagManager gtmId={gtmId} />
      {vercelAnalyticsEnabled && (
        <Analytics
          beforeSend={(event: BeforeSendEvent) => {
            if (isOwnerVisit()) return null;
            return event;
          }}
        />
      )}
    </>
  );
}
