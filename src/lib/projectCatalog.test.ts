import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FALLBACK_PROJECTS } from "./content";
import type { Dict } from "./i18n";
import * as projectCatalogModule from "./projectCatalog";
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

const projectCopyFixture: Dict["proyectos"] = {
  label: "// PROYECTOS",
  title: "PROYECTOS",
  intro: "Ocho sistemas.",
  scroll: "DESPLAZA",
  verMas: "VER MÁS →",
  resumen: "RESUMEN",
  cerrar: "× CERRAR",
  features: "// CARACTERÍSTICAS",
  gallery: "// GALERÍA",
  code: "⌥ VER CÓDIGO ↗",
  demo: "▶ VER SITIO ↗",
  heroPlaceholder: "IMAGEN PRINCIPAL",
  imgPlaceholder: "IMAGEN",
  impactLabel: "// IMPACTO",
  blueVoiceScreen: "pantalla de voz",
  blueChatScreen: "pantalla de chat",
  categoryLabel: "Categoría de proyectos",
  categories: {
    featured: "DESTACADOS",
    mobile: "MOBILE",
    "web-commerce": "WEB & COMMERCE",
    "ai-automation": "IA & AUTO",
    systems: "SYSTEMS",
  },
  previous: "ANTERIOR",
  next: "SIGUIENTE",
  position: (current, total) => `${current} DE ${total}`,
  openDetail: "ABRIR DETALLE",
  closeDetail: "CERRAR DETALLE",
  dialogLabel: (project) => `Detalle del proyecto ${project}`,
  empty: "SIN PROYECTOS",
};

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
  it("builds client catalog copy without non-serializable values", () => {
    const createProjectCatalogCopy = (
      projectCatalogModule as unknown as {
        createProjectCatalogCopy?: (dict: Dict["proyectos"]) => unknown;
      }
    ).createProjectCatalogCopy;

    expect(createProjectCatalogCopy).toBeTypeOf("function");

    const copy = createProjectCatalogCopy!(projectCopyFixture);
    expect(JSON.parse(JSON.stringify(copy))).toEqual(copy);
  });

  it("formats catalog position and dialog templates on the client", () => {
    const formatProjectCatalogTemplate = (
      projectCatalogModule as unknown as {
        formatProjectCatalogTemplate?: (
          template: string,
          values: Record<string, string | number>
        ) => string;
      }
    ).formatProjectCatalogTemplate;

    expect(formatProjectCatalogTemplate).toBeTypeOf("function");
    expect(
      formatProjectCatalogTemplate!("{current} DE {total}", { current: 2, total: 8 })
    ).toBe("2 DE 8");
    expect(
      formatProjectCatalogTemplate!("Detalle del proyecto {project}", { project: "Blue iOS" })
    ).toBe("Detalle del proyecto Blue iOS");
  });

  it("ships eight categorized fallback projects with verified media", () => {
    expect(FALLBACK_PROJECTS).toHaveLength(8);
    expect(FALLBACK_PROJECTS[0].id).toBe("blue-ios");
    expect(FALLBACK_PROJECTS[0].repoUrl).toBe("https://github.com/bluexdev/Blue-iOS");
    expect(FALLBACK_PROJECTS[0].demoUrl).toBeUndefined();
    expect(FALLBACK_PROJECTS.every((project) => Boolean(project.heroUrl))).toBe(true);
    expect(FALLBACK_PROJECTS.every((project) => project.categories.length > 0)).toBe(true);
  });

  it("presents Blue iOS as two complete device screens on its featured card", () => {
    expect(PROJECT_MEDIA["blue-ios"].card).toEqual([
      "/projects/blue-ios/voice.webp",
      "/projects/blue-ios/chat.webp",
    ]);
  });

  it("builds localized Blue screen alt copy for Spanish and English catalogs", () => {
    const getBlueProjectScreenAlts = (
      projectCatalogModule as unknown as {
        getBlueProjectScreenAlts?: (
          projectName: string,
          labels: readonly [string, string]
        ) => readonly [string, string];
      }
    ).getBlueProjectScreenAlts;

    expect(getBlueProjectScreenAlts).toBeTypeOf("function");
    expect(getBlueProjectScreenAlts!("Blue iOS", ["pantalla de voz", "pantalla de chat"])).toEqual([
      "Blue iOS — pantalla de voz",
      "Blue iOS — pantalla de chat",
    ]);
    expect(getBlueProjectScreenAlts!("Blue iOS", ["voice screen", "chat screen"])).toEqual([
      "Blue iOS — voice screen",
      "Blue iOS — chat screen",
    ]);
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

  it("renders one accessible native category control for the compact mobile catalog", () => {
    const source = readFileSync(
      join(process.cwd(), "src/components/sections/projects/ProjectFilters.tsx"),
      "utf8"
    );

    expect(source).toContain('className="projects-catalog__mobile-filter"');
    expect(source).toContain("<select");
    expect(source).toContain("aria-label={selectLabel}");
    expect(source).toContain('className="projects-catalog__filters" role="tablist"');
  });

  it("exposes every project in a category through the pager navigation model", () => {
    const getProjectNavigationModel = (
      projectCatalogModule as unknown as {
        getProjectNavigationModel?: (
          projects: Project[],
          activeIndex: number
        ) => {
          currentIndex: number;
          currentProject: Project | null;
          previewProject: Project | null;
        };
      }
    ).getProjectNavigationModel;
    const eightProjects = Array.from({ length: 8 }, (_, index) => ({
      ...projects[index % projects.length],
      id: `project-${index + 1}`,
    }));

    expect(getProjectNavigationModel).toBeTypeOf("function");
    expect(getProjectNavigationModel!(eightProjects, 99)).toEqual({
      currentIndex: 7,
      currentProject: eightProjects[7],
      previewProject: null,
    });
    expect(
      eightProjects.map(
        (_, index) => getProjectNavigationModel!(eightProjects, index).currentProject?.id
      )
    ).toEqual(eightProjects.map((project) => project.id));
  });

  it("keeps cards compact while the detail dialog retains the complete stack", () => {
    const cardSource = readFileSync(
      join(process.cwd(), "src/components/sections/projects/ProjectCard.tsx"),
      "utf8"
    );
    const dialogSource = readFileSync(
      join(process.cwd(), "src/components/sections/projects/ProjectDetailDialog.tsx"),
      "utf8"
    );

    expect(cardSource).toContain("project.stack.slice(0, 4)");
    expect(dialogSource).toContain("project.stack.map((technology)");
  });

  it("reserves a scroll tail for project controls in constrained-height mode", () => {
    const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

    expect(css).toContain(".projects-catalog::after");
    expect(css).toContain("height: calc(68px + env(safe-area-inset-bottom));");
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

  it("wraps Tab within project dialog focus targets instead of visiting the document body", () => {
    const resolveProjectDialogTabIndex = (
      projectCatalogModule as unknown as {
        resolveProjectDialogTabIndex?: (input: {
          currentIndex: number;
          focusableCount: number;
          shiftKey: boolean;
        }) => number;
      }
    ).resolveProjectDialogTabIndex;

    expect(resolveProjectDialogTabIndex).toBeTypeOf("function");
    expect(resolveProjectDialogTabIndex!({ currentIndex: 1, focusableCount: 2, shiftKey: false })).toBe(0);
    expect(resolveProjectDialogTabIndex!({ currentIndex: 0, focusableCount: 2, shiftKey: true })).toBe(1);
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
