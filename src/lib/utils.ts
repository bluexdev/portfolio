/** Une clases condicionales sin dependencia externa */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** 1 → "01" */
export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function getCompactHudIndices(activeIndex: number, total: number): number[] {
  if (total <= 0) return [];
  const current = Math.max(0, Math.min(total - 1, activeIndex));
  return [current - 1, current, current + 1].filter((index) => index >= 0 && index < total);
}

export function shouldUseCompactHud(viewportWidth: number): boolean {
  return viewportWidth < 356;
}

/** Hash determinista de string → entero (para seeds de previews) */
export function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** "2026-05-18T…" → "2026.05.18" */
export function formatPixelDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getUTCFullYear()}.${pad2(d.getUTCMonth() + 1)}.${pad2(d.getUTCDate())}`;
}

export type VerticalScrollState = {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
};

export type WheelIntentState = {
  accumulated: number;
  lastEventAt: number;
  navigated: boolean;
};

const WHEEL_INTENT_THRESHOLD = 60;
const WHEEL_GESTURE_COOLDOWN_MS = 180;
const WHEEL_LINE_HEIGHT_PX = 16;
const TOUCH_SWIPE_THRESHOLD = 48;

export function normalizeWheelDelta({
  delta,
  deltaMode,
  pageSize,
}: {
  delta: number;
  deltaMode: number;
  pageSize: number;
}): number {
  if (deltaMode === 1) return delta * WHEEL_LINE_HEIGHT_PX;
  if (deltaMode === 2) return delta * pageSize;
  return delta;
}

export function getNearestSectionIndex(offset: number, offsets: number[]): number {
  if (offsets.length === 0) return 0;

  let nearest = 0;
  let distance = Math.abs(offset - offsets[0]);
  for (let index = 1; index < offsets.length; index++) {
    const nextDistance = Math.abs(offset - offsets[index]);
    if (nextDistance < distance) {
      nearest = index;
      distance = nextDistance;
    }
  }
  return nearest;
}

export function getDeepLinkSectionIndex(names: string[], hash: string): number {
  const normalizedHash = decodeURIComponent(hash.replace(/^#/, "")).trim().toLocaleUpperCase();
  if (!normalizedHash) return 0;
  const index = names.findIndex((name) => name.toLocaleUpperCase() === normalizedHash);
  return index < 0 ? 0 : index;
}

export function getWheelIntent({
  state,
  delta,
  now,
}: {
  state: WheelIntentState;
  delta: number;
  now: number;
}): WheelIntentState & { direction: -1 | 0 | 1 } {
  const isNewGesture = now - state.lastEventAt > WHEEL_GESTURE_COOLDOWN_MS;
  const accumulated = (isNewGesture ? 0 : state.accumulated) + delta;
  const navigated = isNewGesture ? false : state.navigated;

  if (navigated || Math.abs(accumulated) < WHEEL_INTENT_THRESHOLD) {
    return { accumulated, lastEventAt: now, navigated, direction: 0 };
  }

  return {
    accumulated: 0,
    lastEventAt: now,
    navigated: true,
    direction: accumulated > 0 ? 1 : -1,
  };
}

export function getTouchEndSectionIndex({
  startIndex,
  deltaX,
  currentOffset,
  offsets,
}: {
  startIndex: number;
  deltaX: number;
  currentOffset: number;
  offsets: number[];
}): number {
  if (offsets.length === 0) return 0;

  const boundedStart = Math.max(0, Math.min(offsets.length - 1, startIndex));
  const candidate =
    Math.abs(deltaX) >= TOUCH_SWIPE_THRESHOLD
      ? boundedStart + (deltaX < 0 ? 1 : -1)
      : getNearestSectionIndex(currentOffset, offsets);

  const adjacent = Math.max(boundedStart - 1, Math.min(boundedStart + 1, candidate));
  return Math.max(0, Math.min(offsets.length - 1, adjacent));
}

export function getResizedTrackState(state: {
  activeIndex: number;
  offsets: number[];
  max: number;
  target: number;
  current: number;
}): { target: number; current: number; offset: number } {
  const { activeIndex, offsets, max } = state;
  const offset = offsets[activeIndex] ?? offsets[0] ?? 0;
  const resizedOffset = Math.max(0, Math.min(max, offset));
  return { target: resizedOffset, current: resizedOffset, offset: resizedOffset };
}

export function shouldRouteWheelToTrack({
  locked,
  deltaX,
  deltaY,
  scrollContainers,
  ctrlKey = false,
  metaKey = false,
}: {
  locked: boolean;
  deltaX: number;
  deltaY: number;
  scrollContainers: VerticalScrollState[];
  ctrlKey?: boolean;
  metaKey?: boolean;
}): boolean {
  if (locked || ctrlKey || metaKey || (deltaX === 0 && deltaY === 0)) return false;
  if (Math.abs(deltaY) <= Math.abs(deltaX)) return true;
  return scrollContainers.length === 0;
}

export function getTouchNavigationAction({
  locked,
  axis,
}: {
  locked: boolean;
  axis: "x" | "y";
}): "native" | "track" | "block" {
  if (axis === "y") return "native";
  return locked ? "block" : "track";
}
