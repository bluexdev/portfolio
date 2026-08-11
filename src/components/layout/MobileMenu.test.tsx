// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MobileMenu from "./MobileMenu";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

const track = vi.hoisted(() => ({
  names: ["INICIO", "PERFIL"],
  activeIdx: 1,
  goTo: vi.fn(),
  soundOn: false,
  toggleSound: vi.fn(),
  playBlip: vi.fn(),
  setNavigationLocked: vi.fn(),
}));

vi.mock("./HorizontalTrack", () => ({ useTrack: () => track }));
vi.mock("../../lib/analytics", () => ({ portfolioTrack: vi.fn() }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} data-next-link="true" {...props}>
      {children}
    </a>
  ),
}));

const hud = {
  scroll: "DESPLAZA",
  swipeHint: "DESLIZA",
  menuLabel: "MENÚ",
  closeMenu: "Cerrar menú",
};

describe("MobileMenu modal behavior", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => root.render(<MobileMenu hud={hud} locale="es" />));
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("locks navigation, contains focus, closes on Escape, and restores the exact trigger", () => {
    const trigger = container.querySelector<HTMLButtonElement>("button");
    expect(trigger).not.toBeNull();
    trigger!.focus();

    act(() => trigger!.click());

    expect(trigger!.getAttribute("aria-expanded")).toBe("true");
    const dialog = container.querySelector<HTMLElement>("[role='dialog']");
    expect(dialog?.getAttribute("aria-modal")).toBe("true");
    expect(track.setNavigationLocked).toHaveBeenLastCalledWith(true);

    const focusable = dialog!.querySelectorAll<HTMLElement>("button, a[href]");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    last.focus();
    act(() => last.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true })));
    expect(document.activeElement).toBe(first);

    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
    expect(container.querySelector("[role='dialog']")).toBeNull();
    expect(track.setNavigationLocked).toHaveBeenLastCalledWith(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("unlocks track navigation when an open menu unmounts", () => {
    const trigger = container.querySelector<HTMLButtonElement>("button")!;
    act(() => trigger.click());
    expect(track.setNavigationLocked).toHaveBeenLastCalledWith(true);

    act(() => root.unmount());
    root = createRoot(container);

    expect(track.setNavigationLocked).toHaveBeenLastCalledWith(false);
  });

  it("uses a full-document locale link and preserves the current section", () => {
    act(() => container.querySelector<HTMLButtonElement>("button")!.click());
    const language = Array.from(container.querySelectorAll("a")).find(
      (link) => link.textContent === "EN"
    );
    expect(language?.getAttribute("href")).toBe("/en#profile");
    expect(language?.hasAttribute("data-next-link")).toBe(false);
  });

  it("keeps every navigation target in a dedicated constrained-height scroll surface", () => {
    track.names = [
      "INICIO",
      "PERFIL",
      "TRAYECTO",
      "STACK",
      "PROYECTOS",
      "ARCADE",
      "BLOG",
      "CONTACTO",
    ];
    act(() => root.unmount());
    root = createRoot(container);
    act(() => root.render(<MobileMenu hud={hud} locale="es" />));

    act(() => container.querySelector<HTMLButtonElement>("button")!.click());
    const dialog = container.querySelector<HTMLElement>("[role='dialog']");

    expect(dialog?.classList.contains("mobile-menu-dialog")).toBe(true);
    expect(
      Array.from(dialog?.querySelectorAll<HTMLButtonElement>("button") ?? [])
        .map((button) => button.textContent)
        .filter((text) => track.names.includes(text ?? ""))
    ).toEqual(track.names);
  });
});
