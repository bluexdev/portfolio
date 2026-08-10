import { PROJECT_CATEGORY_IDS, type Project, type ProjectCategory } from "./types";

const projectCategorySet = new Set<string>(PROJECT_CATEGORY_IDS);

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
