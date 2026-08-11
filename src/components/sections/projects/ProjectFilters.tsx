"use client";

import { useRef, type KeyboardEvent } from "react";
import {
  getProjectCatalogAriaIds,
  resolveProjectCategoryKey,
  type ProjectCategoryNavigationKey,
} from "../../../lib/projectCatalog";
import { PROJECT_CATEGORY_IDS, type ProjectCategory } from "../../../lib/types";

export type ProjectFiltersProps = {
  active: ProjectCategory;
  counts: Record<ProjectCategory, number>;
  labels: Record<ProjectCategory, string>;
  selectLabel: string;
  compact: boolean;
  onChange: (category: ProjectCategory) => void;
};

const navigationKeys = new Set<string>(["ArrowLeft", "ArrowRight", "Home", "End"]);

export default function ProjectFilters({
  active,
  counts,
  labels,
  selectLabel,
  compact,
  onChange,
}: ProjectFiltersProps) {
  const tabsRef = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!navigationKeys.has(event.key)) return;

    event.preventDefault();
    event.stopPropagation();

    const next = resolveProjectCategoryKey(active, event.key as ProjectCategoryNavigationKey);
    tabsRef.current[PROJECT_CATEGORY_IDS.indexOf(next)]?.focus();
    onChange(next);
  };

  return (
    <>
      <div className="projects-catalog__mobile-filter" hidden={!compact}>
        <select
          aria-label={selectLabel}
          aria-controls={getProjectCatalogAriaIds(active).panelId}
          value={active}
          onChange={(event) => onChange(event.currentTarget.value as ProjectCategory)}
        >
          {PROJECT_CATEGORY_IDS.map((category) => (
            <option key={category} value={category}>
              {labels[category]} ({counts[category]})
            </option>
          ))}
        </select>
      </div>

      <div className="projects-catalog__filters" role="tablist" hidden={compact}>
        {PROJECT_CATEGORY_IDS.map((category, index) => {
          const { tabId, panelId } = getProjectCatalogAriaIds(category);

          return (
            <button
              key={category}
              ref={(element) => {
                tabsRef.current[index] = element;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-controls={panelId}
              aria-selected={active === category}
              tabIndex={active === category ? 0 : -1}
              className="projects-catalog__filter"
              onClick={() => onChange(category)}
              onKeyDown={handleKeyDown}
            >
              <span>{labels[category]}</span>
              <span className="projects-catalog__sr-only"> ({counts[category]})</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
