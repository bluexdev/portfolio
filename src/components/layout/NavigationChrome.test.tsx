// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCompactHudIndices, shouldUseCompactHud } from "../../lib/utils";
import BottomHud from "./BottomHud";
import TopBar from "./TopBar";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

const track = vi.hoisted(() => ({
  names: ["INICIO", "PERFIL"],
  activeIdx: 1,
  goTo: vi.fn(),
  soundOn: false,
  toggleSound: vi.fn(),
  playBlip: vi.fn(),
}));

vi.mock("./HorizontalTrack", () => ({ useTrack: () => track }));
vi.mock("../../lib/analytics", () => ({ portfolioTrack: vi.fn() }));
vi.mock("../fx/Scramble", () => ({ default: ({ text }: { text: string }) => text }));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} data-next-link="true" {...props}>
      {children}
    </a>
  ),
}));

describe("navigation chrome accessibility", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    track.names = ["INICIO", "PERFIL"];
    track.activeIdx = 1;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("marks only the active top navigation section as current", () => {
    act(() => root.render(<TopBar locale="es" />));

    expect(container.querySelector("button[aria-current='page']")?.textContent).toBe("PERFIL");
    expect(container.querySelectorAll("button[aria-current='page']")).toHaveLength(1);
  });

  it("uses a full-document locale link and preserves the equivalent section hash", () => {
    act(() => root.render(<TopBar locale="es" />));

    const language = Array.from(container.querySelectorAll("a")).find(
      (link) => link.textContent === "EN"
    );
    expect(language?.getAttribute("href")).toBe("/en#profile");
    expect(language?.hasAttribute("data-next-link")).toBe(false);
  });

  it("renders 44px HUD targets around unchanged 11px dots and marks the active target", () => {
    act(() =>
      root.render(
        <BottomHud
          hud={{ scroll: "DESPLAZA", swipeHint: "DESLIZA", menuLabel: "MENÚ", closeMenu: "CERRAR" }}
        />
      )
    );

    const targets = Array.from(
      container.querySelectorAll<HTMLButtonElement>("[data-hud-full] button[aria-label]")
    );
    expect(targets).toHaveLength(2);
    for (const target of targets) {
      expect(Number.parseFloat(target.style.minWidth)).toBeGreaterThanOrEqual(44);
      expect(Number.parseFloat(target.style.minHeight)).toBeGreaterThanOrEqual(44);
      const dot = target.querySelector<HTMLElement>("[aria-hidden='true']");
      expect(dot?.style.width).toBe("11px");
      expect(dot?.style.height).toBe("11px");
    }
    expect(container.querySelector("button[aria-current='page']")?.getAttribute("aria-label")).toBe(
      "PERFIL"
    );
  });

  it("keeps the compact HUD rail contained and every adjacent target reachable at 320px", () => {
    track.names = ["INICIO", "PERFIL", "TRAYECTO", "STACK", "PROYECTOS", "ARCADE", "CONTACTO"];
    track.activeIdx = 3;

    expect(getCompactHudIndices(track.activeIdx, track.names.length)).toEqual([2, 3, 4]);
    act(() =>
      root.render(
        <BottomHud
          hud={{ scroll: "DESPLAZA", swipeHint: "DESLIZA", menuLabel: "MENÚ", closeMenu: "CERRAR" }}
        />
      )
    );

    const compactRail = container.querySelector<HTMLElement>("[data-hud-compact]");
    const targets = Array.from(compactRail?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    expect(targets.map((target) => target.getAttribute("aria-label"))).toEqual([
      "TRAYECTO",
      "STACK",
      "PROYECTOS",
    ]);
    expect(targets.reduce((width, target) => width + Number.parseFloat(target.style.minWidth), 0)).toBeLessThanOrEqual(
      320 - 36
    );
    expect(compactRail?.querySelector("[aria-current='page']")?.getAttribute("aria-label")).toBe(
      "STACK"
    );

    act(() => targets[0].click());
    act(() => targets[2].click());
    expect(track.goTo).toHaveBeenNthCalledWith(1, 2);
    expect(track.goTo).toHaveBeenNthCalledWith(2, 4);
  });

  it("keeps the compact rail through 355px and switches to the full rail at 356px", () => {
    expect(shouldUseCompactHud(341)).toBe(true);
    expect(shouldUseCompactHud(355)).toBe(true);
    expect(shouldUseCompactHud(356)).toBe(false);

    act(() =>
      root.render(
        <BottomHud
          hud={{ scroll: "DESPLAZA", swipeHint: "DESLIZA", menuLabel: "MENÚ", closeMenu: "CERRAR" }}
        />
      )
    );
    expect(container.querySelector("[data-hud-full]")?.className).toContain("max-[355px]:hidden");
    expect(container.querySelector("[data-hud-compact]")?.className).toContain(
      "max-[355px]:flex"
    );
  });
});
