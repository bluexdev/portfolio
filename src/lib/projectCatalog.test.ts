import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FALLBACK_PROJECTS } from "./content";
import {
  PROJECT_MEDIA,
  filterProjects,
  getProjectCatalogAriaIds,
  getProjectDialogHeadingId,
  mergeProjectsById,
  normalizeProjectIndex,
  resolveProjectCategoryKey,
  sanitizeProjectCategories,
  selectProjectFocusTarget,
  stepProjectIndex,
} from "./projectCatalog";
import type { Project } from "./types";

const projects: Project[] = [
  {
    id: "blujoy",
    categories: ["featured", "web-commerce"],
    featuredOrder: 2,
    name: "BluJoy",
    tag: "E-COMMERCE",
    status: "PRODUCCIÓN",
    summary: "Tienda digital",
    bullets: [],
    stack: [],
    hasDetail: false,
    longDesc: "",
    features: [],
    metrics: [],
    repoUrl: "#",
    previewVariant: "shop",
    hue: 220,
    seed: 1,
    heroUrl: "/blujoy-hero.png",
    galleryUrls: ["/blujoy-1.png"],
  },
  {
    id: "blue-ios",
    categories: ["featured", "mobile"],
    featuredOrder: 1,
    name: "Blue iOS",
    tag: "MOBILE",
    status: "EN DESARROLLO",
    summary: "Aplicación iOS",
    bullets: [],
    stack: [],
    hasDetail: false,
    longDesc: "",
    features: [],
    metrics: [],
    repoUrl: "#",
    previewVariant: "dash",
    hue: 200,
    seed: 2,
    heroUrl: "/blue-ios-hero.png",
    galleryUrls: ["/blue-ios-1.png"],
  },
];

type FocusTargetFixture = {
  name: string;
  isConnected: boolean;
  disabled?: boolean;
  getClientRects: () => { length: number };
};

const visibleFallback: FocusTargetFixture = {
  name: "primary fallback",
  isConnected: true,
  disabled: false,
  getClientRects: () => ({ length: 1 }),
};

describe("projectCatalog", () => {
  it("ships eight categorized fallback projects with verified media", () => {
    expect(FALLBACK_PROJECTS).toHaveLength(8);
    expect(FALLBACK_PROJECTS[0].id).toBe("blue-ios");
    expect(FALLBACK_PROJECTS[0].repoUrl).toBe("https://github.com/bluexdev/Blue-iOS");
    expect(FALLBACK_PROJECTS[0].demoUrl).toBeUndefined();
    expect(FALLBACK_PROJECTS.every((project) => Boolean(project.heroUrl))).toBe(true);
    expect(FALLBACK_PROJECTS.every((project) => project.categories.length > 0)).toBe(true);
  });

  for (const [projectId, media] of Object.entries(PROJECT_MEDIA)) {
    it(`${projectId} has checked-in project media`, () => {
      expect(media.hero.startsWith("/projects/")).toBe(true);
      expect(existsSync(join(process.cwd(), "public", media.hero))).toBe(true);
      for (const url of media.gallery) {
        expect(url.startsWith("/projects/")).toBe(true);
        expect(existsSync(join(process.cwd(), "public", url))).toBe(true);
      }
    });
  }

  it("removes invalid and duplicate CMS project categories", () => {
    expect(sanitizeProjectCategories(["mobile", "invalid", "systems", "mobile"])).toEqual([
      "mobile",
      "systems",
    ]);
    expect(sanitizeProjectCategories(undefined)).toEqual([]);
  });

  it("filters overlapping categories and orders featured projects", () => {
    expect(filterProjects(projects, "mobile").map((project) => project.id)).toEqual(["blue-ios"]);
    expect(filterProjects(projects, "featured").map((project) => project.id)).toEqual([
      "blue-ios",
      "blujoy",
    ]);
  });

  it("clamps indexes to the available project range", () => {
    expect(normalizeProjectIndex(4, 2)).toBe(1);
    expect(normalizeProjectIndex(-1, 2)).toBe(0);
    expect(stepProjectIndex(0, -1, 3)).toBe(0);
    expect(stepProjectIndex(2, 1, 3)).toBe(2);
  });

  it("moves category tabs with arrow keys and wraps at the ends", () => {
    expect(resolveProjectCategoryKey("featured", "ArrowRight")).toBe("mobile");
    expect(resolveProjectCategoryKey("mobile", "ArrowLeft")).toBe("featured");
    expect(resolveProjectCategoryKey("featured", "ArrowLeft")).toBe("systems");
    expect(resolveProjectCategoryKey("systems", "ArrowRight")).toBe("featured");
  });

  it("moves category tabs to their first or last option", () => {
    expect(resolveProjectCategoryKey("web-commerce", "Home")).toBe("featured");
    expect(resolveProjectCategoryKey("web-commerce", "End")).toBe("systems");
  });

  it("associates every category tab with the shared catalog panel", () => {
    expect(getProjectCatalogAriaIds("web-commerce")).toEqual({
      tabId: "projects-catalog-tab-web-commerce",
      panelId: "projects-catalog-panel",
    });
  });

  it("builds a single deterministic dialog heading ID from CMS project IDs", () => {
    expect(getProjectDialogHeadingId(" Blue iOS / 2026 ")).toBe(
      "project-detail-title-blue-ios-2026"
    );
    expect(getProjectDialogHeadingId("***")).toBe("project-detail-title-project");
  });

  it("falls back when the exact dialog trigger is disconnected", () => {
    const disconnected = {
      ...visibleFallback,
      name: "disconnected exact",
      isConnected: false,
    };

    expect(selectProjectFocusTarget(disconnected, [visibleFallback])).toBe(visibleFallback);
  });

  it("falls back when the exact dialog trigger is disabled", () => {
    const disabled = { ...visibleFallback, name: "disabled exact", disabled: true };

    expect(selectProjectFocusTarget(disabled, [visibleFallback])).toBe(visibleFallback);
  });

  it("falls back when the exact dialog trigger is hidden", () => {
    const hidden = {
      ...visibleFallback,
      name: "hidden exact",
      getClientRects: () => ({ length: 0 }),
    };

    expect(selectProjectFocusTarget(hidden, [visibleFallback])).toBe(visibleFallback);
  });

  it("keeps the exact dialog trigger when it remains focusable", () => {
    const exact = { ...visibleFallback, name: "exact trigger" };

    expect(selectProjectFocusTarget(exact, [visibleFallback])).toBe(exact);
  });

  it("keeps local project presentation fields when CMS omits them", () => {
    const cmsProject = {
      ...projects[0],
      summary: "Resumen actualizado por CMS",
      heroUrl: null,
      galleryUrls: [],
      categories: [],
    };

    expect(mergeProjectsById(projects, [cmsProject])[0]).toMatchObject({
      summary: "Resumen actualizado por CMS",
      heroUrl: "/blujoy-hero.png",
      galleryUrls: ["/blujoy-1.png"],
      categories: ["featured", "web-commerce"],
    });
  });

  it("appends CMS-only projects after the local project order", () => {
    const cmsOnly = { ...projects[1], id: "cms-only", name: "CMS only" };

    expect(mergeProjectsById(projects, [cmsOnly]).map((project) => project.id)).toEqual([
      "blujoy",
      "blue-ios",
      "cms-only",
    ]);
  });
});
