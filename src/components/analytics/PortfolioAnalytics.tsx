"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { useEffect } from "react";
import { isOwnerVisit, syncOwnerModeFromUrl } from "@/lib/analytics";
import { isValidGtmId } from "@/lib/analyticsConsent";
import type { Locale } from "@/lib/portfolioConfig";
import AnalyticsConsent from "./AnalyticsConsent";
import GoogleTagManager from "./GoogleTagManager";
import PortfolioRouteView from "./PortfolioRouteView";

export default function PortfolioAnalytics({
  locale,
  gtmId,
}: {
  locale: Locale;
  gtmId?: string;
}) {
  useEffect(() => {
    syncOwnerModeFromUrl();
  }, []);

  return (
    <>
      <PortfolioRouteView locale={locale} />
      {isValidGtmId(gtmId) && <AnalyticsConsent locale={locale} />}
      <GoogleTagManager gtmId={gtmId} />
      <Analytics
        beforeSend={(event: BeforeSendEvent) => {
          if (isOwnerVisit()) return null;
          return event;
        }}
      />
    </>
  );
}
