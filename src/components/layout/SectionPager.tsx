"use client";

import type { Dict } from "@/lib/i18n";
import { clampPageIndex, getPageStatusLabel } from "@/lib/sectionPagination";

export default function SectionPager({
  page,
  pageCount,
  labels,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  labels: Dict["pager"];
  onPageChange: (page: number) => void;
}) {
  const currentPage = clampPageIndex(page, pageCount, 1);

  if (pageCount <= 1) return null;

  return (
    <nav className="section-pager" aria-label={labels.navigation}>
      <button
        type="button"
        className="section-pager__button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 0}
        aria-label={labels.previous}
      >
        <span aria-hidden="true">←</span>
      </button>
      <span className="section-pager__status" role="status" aria-live="polite" aria-atomic="true">
        {getPageStatusLabel(currentPage, pageCount, labels.status)}
      </span>
      <button
        type="button"
        className="section-pager__button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === pageCount - 1}
        aria-label={labels.next}
      >
        <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}
