// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectCatalogCopy } from "../../../lib/projectCatalog";
import type { Project, ProjectCategory } from "../../../lib/types";
import ProjectCatalog from "./ProjectCatalog";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

vi.mock("../../layout/HorizontalTrack", () => ({
  useTrack: () => ({ playBlip: vi.fn() }),
}));
vi.mock("../../../lib/analytics", () => ({ portfolioTrack: vi.fn() }));
vi.mock("./ProjectCard", () => ({
  default: ({
    project,
    detailLabel,
    detailTriggerRef,
    onOpenDetail,
  }: {
    project: Project;
    detailLabel: string;
    detailTriggerRef?: React.Ref<HTMLButtonElement>;
    onOpenDetail: (trigger: HTMLButtonElement) => void;
  }) => (
    <article>
      <h3 className="projects-catalog__name">{project.name}</h3>
      <button
        ref={detailTriggerRef}
        type="button"
        className="projects-catalog__detail"
        onClick={(event) => onOpenDetail(event.currentTarget)}
      >
        {detailLabel}
      </button>
    </article>
  ),
}));
vi.mock("./ProjectDetailDialog", () => ({ default: () => null }));

const copy: ProjectCatalogCopy = {
  label: "Catálogo",
  features: "Características",
  gallery: "Galería",
  code: "Código",
  demo: "Demo",
  heroPlaceholder: "Imagen",
  impactLabel: "Impacto",
  blueScreenLabels: ["voz", "chat"],
  categoryLabel: "Categoría de proyectos",
  categories: {
    featured: "Destacados",
    mobile: "Mobile",
    "web-commerce": "Web",
    "ai-automation": "IA",
    systems: "Systems",
  },
  previous: "Anterior",
  next: "Siguiente",
  positionTemplate: "{current} de {total}",
  openDetail: "Abrir detalle",
  closeDetail: "Cerrar detalle",
  dialogLabelTemplate: "Detalle de {project}",
  empty: "Vacío",
};

function project(id: string, categories: ProjectCategory[]): Project {
  return {
    id,
    categories,
    name: id,
    tag: "TEST",
    status: "COMPLETADO",
    summary: id,
    bullets: [],
    stack: [],
    hasDetail: true,
    longDesc: id,
    features: [],
    metrics: [],
    repoUrl: "#",
    previewVariant: "dash",
    hue: 200,
    seed: 1,
  };
}

const projects = [
  project("featured-1", ["featured", "systems"]),
  project("featured-2", ["featured", "web-commerce"]),
  project("featured-3", ["featured", "ai-automation"]),
  project("mobile-1", ["mobile", "systems"]),
  project("mobile-2", ["mobile", "systems"]),
  project("web-1", ["web-commerce"]),
  project("ai-1", ["ai-automation"]),
  project("system-1", ["systems"]),
];

describe("ProjectCatalog responsive behavior", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("uses one mobile category control and resets the pager when the category changes", async () => {
    await act(async () => root.render(<ProjectCatalog projects={projects} dict={copy} locale="es" />));

    const select = container.querySelector<HTMLSelectElement>("select");
    const tabs = container.querySelector<HTMLElement>("[role='tablist']");
    const panel = container.querySelector<HTMLElement>("#projects-catalog-panel");
    expect(select?.parentElement?.hidden).toBe(false);
    expect(select?.getAttribute("aria-controls")).toBe("projects-catalog-panel");
    expect(tabs?.hidden).toBe(true);
    expect(panel?.getAttribute("role")).toBe("region");
    expect(panel?.getAttribute("aria-label")).toBe("Destacados");

    const next = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent?.includes("Siguiente")
    )!;
    await act(async () => next.click());
    await act(async () => next.click());
    expect(container.querySelector(".projects-catalog__name")?.textContent).toBe("featured-3");

    await act(async () => {
      select!.value = "mobile";
      select!.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(container.querySelector(".projects-catalog__name")?.textContent).toBe("mobile-1");
    expect(container.querySelector(".projects-catalog__position")?.textContent).toContain("1 de 2");
    expect(panel?.getAttribute("aria-label")).toBe("Mobile");
  });

  it("keeps desktop tabs as the semantic controller for project results", async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 1440 });
    await act(async () => root.render(<ProjectCatalog projects={projects} dict={copy} locale="es" />));

    const select = container.querySelector<HTMLSelectElement>("select");
    const tabs = container.querySelector<HTMLElement>("[role='tablist']");
    const panel = container.querySelector<HTMLElement>("#projects-catalog-panel");
    expect(select?.parentElement?.hidden).toBe(true);
    expect(tabs?.hidden).toBe(false);
    expect(panel?.getAttribute("role")).toBe("tabpanel");
    expect(panel?.getAttribute("aria-labelledby")).toBe("projects-catalog-tab-featured");

    await act(async () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
      window.dispatchEvent(new Event("resize"));
    });
    expect(select?.parentElement?.hidden).toBe(false);
    expect(tabs?.hidden).toBe(true);
    expect(panel?.getAttribute("role")).toBe("region");
    expect(panel?.hasAttribute("aria-labelledby")).toBe(false);
  });

  it("reaches all eight projects through the compact category control and pager", async () => {
    await act(async () => root.render(<ProjectCatalog projects={projects} dict={copy} locale="es" />));

    const select = container.querySelector<HTMLSelectElement>("select")!;
    const reached = new Set<string>();
    for (const option of Array.from(select.options)) {
      await act(async () => {
        select.value = option.value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      const next = Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find(
        (button) => button.textContent?.includes("Siguiente")
      )!;
      while (true) {
        reached.add(container.querySelector(".projects-catalog__name")!.textContent!);
        if (next.disabled) break;
        await act(async () => next.click());
      }
    }

    expect([...reached].sort()).toEqual(projects.map((item) => item.id).sort());
    expect(container.querySelector(".projects-catalog__detail")).not.toBeNull();
    expect(container.querySelector(".projects-catalog__navigation")).not.toBeNull();
  });
});
