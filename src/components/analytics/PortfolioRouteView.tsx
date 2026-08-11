"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { portfolioTrack } from "../../lib/analytics";
import { normalizePortfolioRoute } from "../../lib/analyticsEvents";
import type { Locale } from "../../lib/portfolioConfig";

export default function PortfolioRouteView({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const seen = useRef(new Set<string>());

  useEffect(() => {
    const routeKey = `${locale}:${pathname}`;
    if (seen.current.has(routeKey)) return;
    seen.current.add(routeKey);
    portfolioTrack("portfolio_view", {
      locale,
      route: normalizePortfolioRoute(pathname),
    });
  }, [locale, pathname]);

  return null;
}
