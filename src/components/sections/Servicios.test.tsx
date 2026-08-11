// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getServices } from "../../lib/services";
import Servicios, { type ServiceEvidence } from "./Servicios";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

const track = vi.hoisted(() => ({ goToSection: vi.fn(), playBlip: vi.fn() }));

vi.mock("../layout/HorizontalTrack", () => ({ useTrack: () => track }));
vi.mock("../fx/RevealStagger", () => ({
  default: ({ children, className }: React.PropsWithChildren<{ className?: string }>) => (
    <div className={className}>{children}</div>
  ),
}));
vi.mock("../analytics/AnalyticsLink", () => ({
  default: ({ children, event, eventProps, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { event?: string; eventProps?: object }) => {
    void event;
    void eventProps;
    return <a {...props}>{children}</a>;
  },
}));
vi.mock("../layout/SectionPager", () => ({
  default: ({ page, pageCount, labels, onPageChange }: { page: number; pageCount: number; labels: typeof pager; onPageChange: (page: number) => void }) =>
    pageCount > 1 ? (
      <nav>
        <button
          type="button"
          aria-label={labels.previous}
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
        />
        <span>{labels.status.replace("{current}", String(page + 1)).replace("{total}", String(pageCount))}</span>
        <button
          type="button"
          aria-label={labels.next}
          disabled={page === pageCount - 1}
          onClick={() => onPageChange(page + 1)}
        />
      </nav>
    ) : null,
}));

const pager = {
  navigation: "Paginación de sección",
  previous: "Página anterior",
  next: "Página siguiente",
  status: "Página {current} de {total}",
};

const copy = {
  label: "// SERVICIOS",
  titleLead: "SERVICIOS",
  titleAccent: "_DISPONIBLES",
  intro: "Soluciones respaldadas por trabajo real.",
  evidence: "PROYECTOS",
  whatsapp: "HABLEMOS POR WHATSAPP",
  email: "ESCRÍBEME",
  projectLink: "Ver proyecto relacionado",
};

const evidence: ServiceEvidence[] = [
  { id: "portfolio", name: "CARLXSDEV Portfolio" },
  { id: "blujoy", name: "BluJoy" },
  { id: "reparaflow", name: "ReparaFlow" },
  { id: "asistente", name: "Asistente IA" },
  { id: "cotizaciones", name: "Cotizaciones" },
  { id: "multijugador", name: "MultiJugador" },
  { id: "blue-ios", name: "Blue iOS" },
  { id: "automatizacion", name: "Automatización" },
];

function resizeTo(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

describe("Servicios", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    resizeTo(390);
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("shows one reachable service per mobile page with evidence and its contact channel", async () => {
    await act(async () =>
      root.render(
        <Servicios
          index={0}
          locale="es"
          services={getServices("es")}
          evidence={evidence}
          settings={{ phone: "+51 938 847 564", email: "carlos@example.com" }}
          projectSection="PROYECTOS"
          copy={copy}
          pager={pager}
        />
      )
    );

    expect(container.querySelectorAll("article")).toHaveLength(1);
    expect(container.querySelector("article h3")?.textContent).toBe("Webs para empresas");
    const projectLink = container.querySelector<HTMLAnchorElement>(".services-section__evidence-link")!;
    expect(projectLink.textContent).toContain("CARLXSDEV Portfolio");
    act(() => projectLink.click());
    expect(track.goToSection).toHaveBeenCalledWith("PROYECTOS");

    const cta = container.querySelector<HTMLAnchorElement>(".services-section__cta")!;
    expect(cta.href).toContain("wa.me/51938847564");

    act(() =>
      container.querySelector<HTMLButtonElement>("button[aria-label='Página siguiente']")!.click()
    );
    expect(container.querySelector("article h3")?.textContent).toBe("Ecommerce y CMS");
  });

  it("keeps all five services reachable when resizing to desktop pagination", async () => {
    await act(async () =>
      root.render(
        <Servicios
          index={0}
          locale="es"
          services={getServices("es")}
          evidence={evidence}
          settings={{ phone: "+51 938 847 564", email: "carlos@example.com" }}
          projectSection="PROYECTOS"
          copy={copy}
          pager={pager}
        />
      )
    );

    act(() => resizeTo(1440));
    expect(container.querySelectorAll("article")).toHaveLength(3);
    expect(container.textContent).toContain("Webs para empresas");
    expect(container.textContent).toContain("Sistemas, APIs e integraciones");

    act(() =>
      container.querySelector<HTMLButtonElement>("button[aria-label='Página siguiente']")!.click()
    );
    expect(container.textContent).toContain("Apps móviles nativas y multiplataforma");
    expect(container.textContent).toContain("IA y automatización");
  });
});
