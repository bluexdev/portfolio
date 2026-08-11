// @vitest-environment jsdom

import React, { act, type ComponentProps } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Dict } from "../../lib/i18n";
import type { SiteSettings } from "../../lib/types";
import Contacto from "./Contacto";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

const track = vi.hoisted(() => ({ setNavigationLocked: vi.fn() }));

vi.mock("../layout/HorizontalTrack", () => ({ useTrack: () => track }));
vi.mock("../fx/RevealStagger", () => ({
  default: ({ children, className }: React.PropsWithChildren<{ className?: string }>) => (
    <div className={className}>{children}</div>
  ),
}));
vi.mock("../analytics/AnalyticsLink", () => ({
  default: (allProps: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    event?: string;
    eventProps?: Record<string, string>;
  }) => {
    const { href, children, event, eventProps, ...props } = allProps;
    void event;
    void eventProps;
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
}));

const settings: SiteSettings = {
  availabilityText: "DISPONIBLE — FULL STACK · BACKEND · AUTOMATIZACIÓN",
  availabilityTextEn: "AVAILABLE — FULL STACK · BACKEND · AUTOMATION",
  email: "carlos@example.com",
  phone: "+51938847564",
  phoneDisplay: "+51 938 847 564",
  github: "https://github.com/bluexdev",
  linkedin: "https://linkedin.com/in/carlos-alvarez-ponce",
  location: "Lima, Perú",
  locationEn: "Lima, Peru",
  showBlog: false,
  showTrayecto: true,
  showLinkedinCta: false,
  showProjectMetrics: true,
  soundEnabled: false,
};

const copy = {
  label: "// CONTACTO",
  titleLead: "INICIAR",
  titleAccent: "_CONEXIÓN",
  write: "✉ ESCRÍBEME",
  whatsapp: "✆ WHATSAPP",
  linkedin: "in LINKEDIN",
  github: "⌥ GITHUB",
  details: "VER CONTACTO.JSON",
  detailsTitle: "CONTACTO.JSON",
  closeDetails: "Cerrar contacto.json",
  footer: "CARLOS ALVAREZ PONCE · BUILT WITH PIXELS & ELECTRIC BLUE",
};

const legacyDict = {
  contacto: {
    label: copy.label,
    title: "INICIAR_CONEXIÓN",
    write: copy.write,
    whatsapp: copy.whatsapp,
    footer: copy.footer,
  },
} as unknown as Dict;

describe("Contacto compact summary and details dialog", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    const props = {
      index: 0,
      locale: "es" as const,
      settings,
      dict: legacyDict,
      copy,
    } as ComponentProps<typeof Contacto> & { dict: Dict; copy: typeof copy };
    act(() => root.render(<Contacto {...props} />));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("exposes an exact serializable contact copy for the client boundary", async () => {
    const i18n = await import("../../lib/i18n");
    const factory = (
      i18n as typeof i18n & {
        getContactSectionCopy?: (dict: ReturnType<typeof i18n.getDict>) => unknown;
      }
    ).getContactSectionCopy;

    expect(factory).toBeTypeOf("function");
    if (!factory) return;

    const contactCopy = factory(i18n.getDict("es"));
    expect(() => structuredClone(contactCopy)).not.toThrow();
    expect(Object.keys(contactCopy as Record<string, unknown>).sort()).toEqual(
      Object.keys(copy).sort()
    );
  });

  it("keeps all four exact public contact methods visible in the compact summary", () => {
    expect(container.querySelector(`a[href='mailto:${settings.email}']`)).not.toBeNull();
    expect(container.querySelector(`a[href^='https://wa.me/${settings.phone.replace("+", "")}']`)).not.toBeNull();
    expect(container.querySelector(`a[href='${settings.github}']`)?.textContent).toContain("GITHUB");
    expect(container.querySelector(`a[href='${settings.linkedin}']`)?.textContent).toContain("LINKEDIN");
  });

  it("ignores the obsolete flag but never renders an invalid LinkedIn destination", () => {
    expect(settings.showLinkedinCta).toBe(false);
    expect(container.querySelector(`a[href='${settings.linkedin}']`)).not.toBeNull();

    act(() =>
      root.render(<Contacto index={0} locale="es" settings={{ ...settings, linkedin: "linkedin.com/in/carlos" }} copy={copy} />)
    );
    expect(container.textContent).not.toContain("LINKEDIN");
  });

  it("opens complete contact.json details, moves focus, closes, and restores its trigger", () => {
    const trigger = Array.from(container.querySelectorAll<HTMLButtonElement>("button")).find(
      (button) => button.textContent === copy.details
    );
    expect(trigger).not.toBeUndefined();
    if (!trigger) return;

    trigger.focus();
    act(() => trigger.click());

    const dialog = document.querySelector<HTMLElement>("[role='dialog']");
    expect(dialog?.getAttribute("aria-modal")).toBe("true");
    expect(dialog?.parentElement).toBe(document.body);
    expect(track.setNavigationLocked).toHaveBeenLastCalledWith(true);
    expect(document.activeElement?.getAttribute("aria-label")).toBe(copy.closeDetails);
    for (const key of ["email", "phone", "linkedin", "github", "whatsapp", "location"]) {
      expect(dialog?.textContent).toContain(`"${key}"`);
    }

    const close = dialog?.querySelector<HTMLButtonElement>(`button[aria-label='${copy.closeDetails}']`);
    act(() => close?.click());

    expect(document.querySelector("[role='dialog']")).toBeNull();
    expect(track.setNavigationLocked).toHaveBeenLastCalledWith(false);
    expect(document.activeElement).toBe(trigger);
  });
});
