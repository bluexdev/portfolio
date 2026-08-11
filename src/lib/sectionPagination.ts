const MOBILE_BREAKPOINT = 768;
const DESKTOP_BREAKPOINT = 1200;

function safePageSize(pageSize: number): number {
  return Math.max(1, Math.floor(pageSize));
}

export function getPageCount(itemCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(Math.max(0, itemCount) / safePageSize(pageSize)));
}

export function clampPageIndex(
  requestedPage: number,
  itemCount: number,
  pageSize: number
): number {
  return Math.min(
    Math.max(0, Math.floor(requestedPage)),
    getPageCount(itemCount, pageSize) - 1
  );
}

export function pageItems<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const size = safePageSize(pageSize);
  const start = clampPageIndex(page, items.length, size) * size;
  return items.slice(start, start + size);
}

export function normalizePageIndex(
  currentPage: number,
  previousPageSize: number,
  nextPageSize: number,
  itemCount: number
): number {
  const firstVisibleItem = Math.max(0, Math.floor(currentPage)) * safePageSize(previousPageSize);
  return clampPageIndex(
    Math.floor(firstVisibleItem / safePageSize(nextPageSize)),
    itemCount,
    nextPageSize
  );
}

export function getAchievementPageSize(viewportWidth: number): number {
  if (viewportWidth < MOBILE_BREAKPOINT) return 4;
  if (viewportWidth < DESKTOP_BREAKPOINT) return 8;
  return 12;
}

export function getExperiencePageSize(viewportWidth: number): number {
  return viewportWidth < MOBILE_BREAKPOINT ? 1 : 2;
}

export function getStackPageSize(viewportWidth: number): number {
  if (viewportWidth < MOBILE_BREAKPOINT) return 2;
  if (viewportWidth < DESKTOP_BREAKPOINT) return 4;
  return 8;
}

export function getBlogPageSize(viewportWidth: number): number {
  if (viewportWidth < MOBILE_BREAKPOINT) return 1;
  if (viewportWidth < DESKTOP_BREAKPOINT) return 2;
  return 3;
}

export function getServicesPageSize(viewportWidth: number): number {
  if (viewportWidth < MOBILE_BREAKPOINT) return 1;
  if (viewportWidth < DESKTOP_BREAKPOINT) return 2;
  return 3;
}

export function getPageStatusLabel(currentPage: number, pageCount: number, template: string): string {
  const current = Math.max(0, Math.floor(currentPage)) + 1;
  const total = Math.max(1, Math.floor(pageCount));
  return template.replace("{current}", String(current)).replace("{total}", String(total));
}
