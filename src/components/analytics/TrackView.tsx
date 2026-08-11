"use client";

import { useEffect, useRef } from "react";
import { portfolioTrack } from "../../lib/analytics";
import { normalizePortfolioRoute, normalizePortfolioSection } from "../../lib/analyticsEvents";
import type { Locale } from "../../lib/portfolioConfig";

export default function TrackView({
  activeIdx,
  names,
  locale,
}: {
  activeIdx: number;
  names: string[];
  locale: Locale;
}) {
  const seen = useRef(new Set<string>());
  const viewedRoute = useRef<string | null>(null);

  useEffect(() => {
    const route = normalizePortfolioRoute(window.location.pathname);
    if (viewedRoute.current === route) return;
    viewedRoute.current = route;
    portfolioTrack("portfolio_view", { locale, route });
  }, [locale]);

  useEffect(() => {
    const section = names[activeIdx];
    const sectionId = section ? normalizePortfolioSection(section) : null;
    if (!sectionId || seen.current.has(sectionId)) return;

    seen.current.add(sectionId);
    portfolioTrack("section_view", {
      section: sectionId,
      locale,
    });
  }, [activeIdx, locale, names]);

  return null;
}
