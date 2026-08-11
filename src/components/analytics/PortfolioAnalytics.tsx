"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { useEffect } from "react";
import { isOwnerVisit, syncOwnerModeFromUrl } from "@/lib/analytics";
import type { Locale } from "@/lib/portfolioConfig";
import PortfolioRouteView from "./PortfolioRouteView";

export default function PortfolioAnalytics({ locale }: { locale: Locale }) {
  useEffect(() => {
    syncOwnerModeFromUrl();
  }, []);

  return (
    <>
      <PortfolioRouteView locale={locale} />
      <Analytics
        beforeSend={(event: BeforeSendEvent) => {
          if (isOwnerVisit()) return null;
          return event;
        }}
      />
    </>
  );
}
