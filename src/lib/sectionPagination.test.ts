import { describe, expect, it } from "vitest";
import {
  clampPageIndex,
  getAchievementPageSize,
  getExperiencePageSize,
  getPageCount,
  getPageStatusLabel,
  normalizePageIndex,
  pageItems,
} from "./sectionPagination";

describe("sectionPagination", () => {
  it("shows two Stack categories per page on mobile and progressively more on wider screens", async () => {
    const pagination = (await import("./sectionPagination")) as typeof import("./sectionPagination") & {
      getStackPageSize?: (viewportWidth: number) => number;
    };

    expect(pagination.getStackPageSize).toBeTypeOf("function");
    if (!pagination.getStackPageSize) return;

    expect(pagination.getStackPageSize(390)).toBe(2);
    expect(pagination.getStackPageSize(767)).toBe(2);
    expect(pagination.getStackPageSize(768)).toBe(4);
    expect(pagination.getStackPageSize(1366)).toBe(8);
  });

  it("shows one, two, or three Blog cards as the viewport grows", async () => {
    const pagination = (await import("./sectionPagination")) as typeof import("./sectionPagination") & {
      getBlogPageSize?: (viewportWidth: number) => number;
    };

    expect(pagination.getBlogPageSize).toBeTypeOf("function");
    if (!pagination.getBlogPageSize) return;

    expect(pagination.getBlogPageSize(390)).toBe(1);
    expect(pagination.getBlogPageSize(767)).toBe(1);
    expect(pagination.getBlogPageSize(768)).toBe(2);
    expect(pagination.getBlogPageSize(1199)).toBe(2);
    expect(pagination.getBlogPageSize(1200)).toBe(3);
    expect(pagination.getBlogPageSize(1440)).toBe(3);
  });

  it("shows one, two, or three service cards without horizontal rails", async () => {
    const pagination = (await import("./sectionPagination")) as typeof import("./sectionPagination") & {
      getServicesPageSize?: (viewportWidth: number) => number;
    };

    expect(pagination.getServicesPageSize).toBeTypeOf("function");
    if (!pagination.getServicesPageSize) return;

    expect(pagination.getServicesPageSize(390)).toBe(1);
    expect(pagination.getServicesPageSize(767)).toBe(1);
    expect(pagination.getServicesPageSize(768)).toBe(2);
    expect(pagination.getServicesPageSize(1199)).toBe(2);
    expect(pagination.getServicesPageSize(1200)).toBe(3);
    expect(pagination.getServicesPageSize(1440)).toBe(3);
  });

  it("clamps a requested page to the available range", () => {
    expect(clampPageIndex(-2, 9, 4)).toBe(0);
    expect(clampPageIndex(8, 9, 4)).toBe(2);
    expect(clampPageIndex(3, 0, 4)).toBe(0);
  });

  it("uses breakpoint-sized achievement pages", () => {
    expect(getAchievementPageSize(390)).toBe(4);
    expect(getAchievementPageSize(768)).toBe(8);
    expect(getAchievementPageSize(1366)).toBe(12);
  });

  it("shows one mobile experience and two from tablet upward", () => {
    expect(getExperiencePageSize(390)).toBe(1);
    expect(getExperiencePageSize(768)).toBe(2);
    expect(getExperiencePageSize(1440)).toBe(2);
  });

  it("normalizes a page after resize around its first visible item", () => {
    expect(normalizePageIndex(2, 4, 8, 20)).toBe(1);
    expect(normalizePageIndex(1, 8, 12, 20)).toBe(0);
    expect(normalizePageIndex(4, 4, 12, 9)).toBe(0);
  });

  it("returns only the items belonging to the clamped page", () => {
    expect(pageItems(["a", "b", "c", "d", "e"], 9, 2)).toEqual(["e"]);
    expect(getPageCount(0, 4)).toBe(1);
  });

  it("formats accessible page status labels in both locales", () => {
    expect(getPageStatusLabel(0, 3, "Página {current} de {total}")).toBe("Página 1 de 3");
    expect(getPageStatusLabel(1, 3, "Page {current} of {total}")).toBe("Page 2 of 3");
  });

  it("keeps pager copy serializable across the server-to-client boundary", async () => {
    (globalThis as typeof globalThis & { React: typeof import("react") }).React = await import(
      "react"
    );
    const { getDict } = await import("./i18n");

    expect(() => structuredClone(getDict("es").pager)).not.toThrow();
    expect(() => structuredClone(getDict("en").pager)).not.toThrow();
  });

  it("creates an exact viewport-section DTO without unrelated callback props", async () => {
    (globalThis as typeof globalThis & { React: typeof import("react") }).React = await import(
      "react"
    );
    const i18n = await import("./i18n");
    const factory = (
      i18n as typeof i18n & {
        getViewportSectionCopy?: (dict: ReturnType<typeof i18n.getDict>) => unknown;
      }
    ).getViewportSectionCopy;

    expect(factory).toBeTypeOf("function");
    if (!factory) return;

    const copy = factory(i18n.getDict("es")) as Record<string, unknown>;
    expect(Object.keys(copy).sort()).toEqual(["pager", "perfil", "trayecto"]);

    const pending: unknown[] = [copy];
    while (pending.length > 0) {
      const value = pending.pop();
      expect(typeof value).not.toBe("function");
      if (value && typeof value === "object") pending.push(...Object.values(value));
    }
  });

  it("creates an exact serializable DTO for Stack and Blog client boundaries", async () => {
    (globalThis as typeof globalThis & { React: typeof import("react") }).React = await import(
      "react"
    );
    const i18n = await import("./i18n");
    const factory = (
      i18n as typeof i18n & {
        getDenseSectionCopy?: (dict: ReturnType<typeof i18n.getDict>) => unknown;
      }
    ).getDenseSectionCopy;

    expect(factory).toBeTypeOf("function");
    if (!factory) return;

    const copy = factory(i18n.getDict("es")) as Record<string, unknown>;
    expect(Object.keys(copy).sort()).toEqual(["blog", "pager", "stack"]);
    expect(() => structuredClone(copy)).not.toThrow();

    const pending: unknown[] = [copy];
    while (pending.length > 0) {
      const value = pending.pop();
      expect(typeof value).not.toBe("function");
      expect(typeof value).not.toBe("symbol");
      if (value && typeof value === "object") pending.push(...Object.values(value));
    }
  });
});
