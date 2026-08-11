"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useTrack } from "../../layout/HorizontalTrack";
import { portfolioTrack } from "../../../lib/analytics";
import {
  filterProjects,
  formatProjectCatalogTemplate,
  getProjectCatalogAriaIds,
  getProjectNavigationModel,
  selectProjectFocusTarget,
  stepProjectIndex,
  type ProjectCatalogCopy,
} from "../../../lib/projectCatalog";
import type { Project, ProjectCategory } from "../../../lib/types";
import ProjectCard from "./ProjectCard";
import ProjectDetailDialog from "./ProjectDetailDialog";
import ProjectFilters from "./ProjectFilters";

export type OpenProjectDetail = (project: Project, trigger: HTMLButtonElement) => void;

export type ProjectCatalogProps = {
  projects: Project[];
  dict: ProjectCatalogCopy;
  onOpenDetail?: OpenProjectDetail;
};

function countProjectsByCategory(projects: Project[]): Record<ProjectCategory, number> {
  const counts: Record<ProjectCategory, number> = {
    featured: 0,
    mobile: 0,
    "web-commerce": 0,
    "ai-automation": 0,
    systems: 0,
  };

  for (const project of projects) {
    for (const category of project.categories) counts[category] += 1;
  }

  return counts;
}

function subscribeToCompactViewport(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

function getCompactViewportSnapshot() {
  return window.innerWidth <= 767;
}

export default function ProjectCatalog({ projects, dict, onOpenDetail }: ProjectCatalogProps) {
  const { playBlip } = useTrack();
  const [category, setCategory] = useState<ProjectCategory>("featured");
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const primaryTriggerRef = useRef<HTMLButtonElement | null>(null);
  const catalogRegionRef = useRef<HTMLDivElement | null>(null);
  const focusRestoreFrameRef = useRef<number | null>(null);
  const isClosingDetailRef = useRef(false);
  const filtered = useMemo(() => filterProjects(projects, category), [projects, category]);
  const counts = useMemo(() => countProjectsByCategory(projects), [projects]);
  const isCompact = useSyncExternalStore(
    subscribeToCompactViewport,
    getCompactViewportSnapshot,
    () => false
  );
  const {
    currentIndex,
    currentProject,
    previewProject: nextProject,
  } = getProjectNavigationModel(filtered, activeIndex);
  const { tabId: activeTabId, panelId } = getProjectCatalogAriaIds(category);

  useEffect(() => {
    return () => {
      if (focusRestoreFrameRef.current != null) {
        cancelAnimationFrame(focusRestoreFrameRef.current);
      }
    };
  }, []);

  const navigate = (direction: -1 | 1) => {
    const nextIndex = stepProjectIndex(currentIndex, direction, filtered.length);
    if (nextIndex === currentIndex) return;

    const project = filtered[nextIndex];
    setActiveIndex(nextIndex);
    portfolioTrack("Project Navigate", {
      category,
      direction: direction === -1 ? "previous" : "next",
      project: project.id,
    });
    playBlip("nav");
  };

  const openDetail = (project: Project, trigger: HTMLButtonElement) => {
    if (focusRestoreFrameRef.current != null) {
      cancelAnimationFrame(focusRestoreFrameRef.current);
      focusRestoreFrameRef.current = null;
    }
    isClosingDetailRef.current = false;
    setSelectedProject(project);
    triggerRef.current = trigger;
    portfolioTrack("Project Detail", { project: project.id, action: "open" });
    playBlip("ok");
    onOpenDetail?.(project, trigger);
  };

  const closeDetail = useCallback(() => {
    if (!selectedProject || isClosingDetailRef.current) return;

    isClosingDetailRef.current = true;
    portfolioTrack("Project Detail", { project: selectedProject.id, action: "close" });
    playBlip("nav");
    setSelectedProject(null);
    focusRestoreFrameRef.current = requestAnimationFrame(() => {
      focusRestoreFrameRef.current = null;
      selectProjectFocusTarget<HTMLElement>(triggerRef.current, [
        primaryTriggerRef.current,
        catalogRegionRef.current,
      ])?.focus();
      triggerRef.current = null;
      isClosingDetailRef.current = false;
    });
  }, [playBlip, selectedProject]);

  const handleCategoryChange = (nextCategory: ProjectCategory) => {
    if (nextCategory === category) return;

    if (selectedProject) closeDetail();
    setCategory(nextCategory);
    setActiveIndex(0);
    portfolioTrack("Project Category", { category: nextCategory });
    playBlip("nav");
  };

  return (
    <div
      ref={catalogRegionRef}
      className="projects-catalog"
      data-selected-project={selectedProject?.id}
      role="region"
      aria-label={dict.label}
      tabIndex={-1}
    >
      <ProjectFilters
        active={category}
        counts={counts}
        labels={dict.categories}
        selectLabel={dict.categoryLabel}
        compact={isCompact}
        onChange={handleCategoryChange}
      />

      <div
        id={panelId}
        className="projects-catalog__viewport"
        role={isCompact ? "region" : "tabpanel"}
        aria-label={isCompact ? dict.categories[category] : undefined}
        aria-labelledby={isCompact ? undefined : activeTabId}
      >
        {currentProject ? (
          <div
            className={`projects-catalog__cards${nextProject ? "" : " projects-catalog__cards--single"}`}
          >
            <div className="projects-catalog__primary">
              <ProjectCard
                project={currentProject}
                variant="primary"
                detailLabel={dict.openDetail}
                blueScreenLabels={dict.blueScreenLabels}
                detailTriggerRef={primaryTriggerRef}
                onOpenDetail={(trigger) => openDetail(currentProject, trigger)}
              />
            </div>
            {nextProject ? (
              <div className="projects-catalog__secondary">
                <ProjectCard
                  project={nextProject}
                  variant="secondary"
                  detailLabel={dict.openDetail}
                  blueScreenLabels={dict.blueScreenLabels}
                  onOpenDetail={(trigger) => openDetail(nextProject, trigger)}
                />
              </div>
            ) : null}
          </div>
        ) : (
          <p className="projects-catalog__empty">{dict.empty}</p>
        )}
      </div>

      <div className="projects-catalog__navigation">
        <button
          type="button"
          className="projects-catalog__nav-button"
          disabled={currentIndex <= 0 || filtered.length === 0}
          onClick={() => navigate(-1)}
        >
          <span aria-hidden="true">←</span> {dict.previous}
        </button>
        <span className="projects-catalog__position" aria-live="polite" aria-atomic="true">
          {formatProjectCatalogTemplate(dict.positionTemplate, {
            current: filtered.length === 0 ? 0 : currentIndex + 1,
            total: filtered.length,
          })}
        </span>
        <button
          type="button"
          className="projects-catalog__nav-button"
          disabled={currentIndex >= filtered.length - 1 || filtered.length === 0}
          onClick={() => navigate(1)}
        >
          {dict.next} <span aria-hidden="true">→</span>
        </button>
      </div>

      <ProjectDetailDialog project={selectedProject} dict={dict} onClose={closeDetail} />
    </div>
  );
}
