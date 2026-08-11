// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("navigation chrome accessibility", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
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

  it("renders 44px HUD targets around unchanged 11px dots and marks the active target", () => {
    act(() =>
      root.render(
        <BottomHud
          hud={{ scroll: "DESPLAZA", swipeHint: "DESLIZA", menuLabel: "MENÚ", closeMenu: "CERRAR" }}
        />
      )
    );

    const targets = Array.from(container.querySelectorAll<HTMLButtonElement>("button[aria-label]"));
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
});
