"use client";

import { useEffect, useRef } from "react";
import { portfolioTrack } from "../../lib/analytics";
import { normalizePortfolioSection } from "../../lib/analyticsEvents";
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
