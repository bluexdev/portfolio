import { PROJECT_CATEGORY_IDS, type Project, type ProjectCategory } from "./types";
import type { Dict } from "./i18n";

const projectCategorySet = new Set<string>(PROJECT_CATEGORY_IDS);

export type ProjectCategoryNavigationKey = "ArrowLeft" | "ArrowRight" | "Home" | "End";

export type ProjectCatalogCopy = {
  label: string;
  features: string;
  gallery: string;
  code: string;
  demo: string;
  heroPlaceholder: string;
  impactLabel: string;
  blueScreenLabels: readonly [string, string];
  categoryLabel: string;
  categories: Record<ProjectCategory, string>;
  previous: string;
  next: string;
  positionTemplate: string;
  openDetail: string;
  closeDetail: string;
  dialogLabelTemplate: string;
  empty: string;
};

const templateCurrent = 918273645;
const templateTotal = 564738291;
const templateProject = "__PROJECT_CATALOG_NAME__";

export function createProjectCatalogCopy(dict: Dict["proyectos"]): ProjectCatalogCopy {
  return {
    label: dict.label,
    features: dict.features,
    gallery: dict.gallery,
    code: dict.code,
    demo: dict.demo,
    heroPlaceholder: dict.heroPlaceholder,
    impactLabel: dict.impactLabel,
    blueScreenLabels: [dict.blueVoiceScreen, dict.blueChatScreen],
    categoryLabel: dict.categoryLabel,
    categories: dict.categories,
    previous: dict.previous,
    next: dict.next,
    positionTemplate: dict
      .position(templateCurrent, templateTotal)
      .replace(String(templateCurrent), "{current}")
      .replace(String(templateTotal), "{total}"),
    openDetail: dict.openDetail,
    closeDetail: dict.closeDetail,
    dialogLabelTemplate: dict.dialogLabel(templateProject).replace(templateProject, "{project}"),
    empty: dict.empty,
  };
}

export function getBlueProjectScreenAlts(
  projectName: string,
  labels: readonly [string, string]
): readonly [string, string] {
  return labels.map((label) => `${projectName} — ${label}`) as [string, string];
}

export function formatProjectCatalogTemplate(
  template: string,
  values: Record<string, string | number>
): string {
  return Object.entries(values).reduce(
    (formatted, [key, value]) => formatted.replaceAll(`{${key}}`, String(value)),
    template
  );
}

export function getProjectCatalogAriaIds(category: ProjectCategory): {
  tabId: string;
  panelId: string;
} {
  return {
    tabId: `projects-catalog-tab-${category}`,
    panelId: "projects-catalog-panel",
  };
}

export function getProjectDialogHeadingId(projectId: string): string {
  const safeProjectId = projectId
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `project-detail-title-${safeProjectId || "project"}`;
}

export type ProjectFocusTarget = {
  isConnected: boolean;
  disabled?: boolean;
  getClientRects: () => { length: number };
};

export function selectProjectFocusTarget<Target extends ProjectFocusTarget>(
  exact: Target | null,
  fallbacks: readonly (Target | null)[]
): Target | null {
  for (const target of [exact, ...fallbacks]) {
    if (
      target?.isConnected &&
      target.disabled !== true &&
      target.getClientRects().length > 0
    ) {
      return target;
    }
  }

  return null;
}

export function resolveProjectDialogTabIndex({
  currentIndex,
  focusableCount,
  shiftKey,
}: {
  currentIndex: number;
  focusableCount: number;
  shiftKey: boolean;
}): number {
  if (focusableCount <= 0) return -1;
  if (shiftKey) return currentIndex <= 0 ? focusableCount - 1 : currentIndex - 1;
  return currentIndex < 0 || currentIndex >= focusableCount - 1 ? 0 : currentIndex + 1;
}

export const PROJECT_MEDIA = {
  "blue-ios": {
    cover: "/projects/blue-ios/cover-v2.webp",
    hero: "/projects/blue-ios/voice.webp",
    card: [
      "/projects/blue-ios/voice.webp",
      "/projects/blue-ios/chat.webp",
    ],
    gallery: [
      "/projects/blue-ios/voice.webp",
      "/projects/blue-ios/chat.webp",
      "/projects/blue-ios/privacy.webp",
    ],
  },
  blujoy: {
    cover: "/projects/blujoy/cover-v2.webp",
    hero: "/projects/blujoy/home.webp",
    gallery: ["/projects/blujoy/home.webp", "/projects/blujoy/catalog.webp"],
  },
  reparaflow: {
    cover: "/projects/reparaflow/cover-v2.webp",
    hero: "/projects/reparaflow/home.webp",
    gallery: [
      "/projects/reparaflow/home.webp",
      "/projects/reparaflow/workspace.webp",
    ],
  },
  portfolio: {
    cover: "/projects/portfolio/cover-v2.webp",
    hero: "/projects/portfolio/home.png",
    gallery: [
      "/projects/portfolio/home.png",
      "/projects/portfolio/projects.png",
      "/projects/portfolio/contact.png",
    ],
  },
  asistente: {
    cover: "/projects/asistente/cover-v2.webp",
    hero: "/projects/asistente/architecture.webp",
    gallery: ["/projects/asistente/architecture.webp"],
  },
  cotizaciones: {
    cover: "/projects/cotizaciones/cover-v2.webp",
    hero: "/projects/cotizaciones/flow.webp",
    gallery: ["/projects/cotizaciones/flow.webp"],
  },
  multijugador: {
    cover: "/projects/multijugador/cover-v2.webp",
    hero: "/projects/multijugador/realtime.webp",
    gallery: ["/projects/multijugador/realtime.webp"],
  },
  automatizacion: {
    cover: "/projects/automatizacion/cover-v2.webp",
    hero: "/projects/automatizacion/workflows.webp",
    gallery: ["/projects/automatizacion/workflows.webp"],
  },
} as const;

export function sanitizeProjectCategories(values: unknown): ProjectCategory[] {
  if (!Array.isArray(values)) return [];
  return [
    ...new Set(
      values.filter(
        (value): value is ProjectCategory =>
          typeof value === "string" && projectCategorySet.has(value)
      )
    ),
  ];
}

export function filterProjects(projects: Project[], category: ProjectCategory): Project[] {
  return projects
    .filter((project) => project.categories.includes(category))
    .sort((a, b) => {
      if (category !== "featured") return 0;
      return (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) -
        (b.featuredOrder ?? Number.MAX_SAFE_INTEGER);
    });
}

export function normalizeProjectIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(index, count - 1));
}

export function stepProjectIndex(index: number, delta: -1 | 1, count: number): number {
  return normalizeProjectIndex(index + delta, count);
}

export function getProjectNavigationModel(projects: Project[], activeIndex: number) {
  const currentIndex = normalizeProjectIndex(activeIndex, projects.length);

  return {
    currentIndex,
    currentProject: projects[currentIndex] ?? null,
    previewProject: projects[currentIndex + 1] ?? null,
  };
}

export function resolveProjectCategoryKey(
  active: ProjectCategory,
  key: ProjectCategoryNavigationKey
): ProjectCategory {
  if (key === "Home") return PROJECT_CATEGORY_IDS[0];
  if (key === "End") return PROJECT_CATEGORY_IDS[PROJECT_CATEGORY_IDS.length - 1];

  const index = PROJECT_CATEGORY_IDS.indexOf(active);
  const delta = key === "ArrowLeft" ? -1 : 1;
  const nextIndex = (index + delta + PROJECT_CATEGORY_IDS.length) % PROJECT_CATEGORY_IDS.length;
  return PROJECT_CATEGORY_IDS[nextIndex];
}

export function mergeProjectsById(fallback: Project[], cms: Project[]): Project[] {
  const cmsById = new Map(cms.map((project) => [project.id, project]));
  const known = new Set(fallback.map((project) => project.id));
  const merged = fallback.map((base) => {
    const remote = cmsById.get(base.id);
    if (!remote) return base;
    return {
      ...base,
      ...remote,
      heroUrl: remote.heroUrl || base.heroUrl,
      galleryUrls: remote.galleryUrls?.length ? remote.galleryUrls : base.galleryUrls,
      categories: remote.categories.length ? remote.categories : base.categories,
      featuredOrder: remote.featuredOrder ?? base.featuredOrder,
    };
  });
  return [...merged, ...cms.filter((project) => !known.has(project.id))];
}
