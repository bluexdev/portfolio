// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SnakeGame from "./SnakeGame";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

const track = vi.hoisted(() => ({
  activeIdx: 0,
  xblue: false,
  setNavigationLocked: vi.fn(),
  reduced: true,
  playBlip: vi.fn(),
}));

vi.mock("../layout/HorizontalTrack", () => ({ useTrack: () => track }));

type ResizeCallback = ResizeObserverCallback;

class ResizeObserverHarness {
  static instances: ResizeObserverHarness[] = [];
  readonly callback: ResizeCallback;

  constructor(callback: ResizeCallback) {
    this.callback = callback;
    ResizeObserverHarness.instances.push(this);
  }

  observe() {}
  unobserve() {}
  disconnect() {}

  emit(width: number, height: number) {
    const box = { inlineSize: width, blockSize: height } as ResizeObserverSize;
    const entry = {
      contentBoxSize: [box],
      contentRect: { width, height },
    } as unknown as ResizeObserverEntry;
    this.callback([entry], this as unknown as ResizeObserver);
  }
}

const dict = {
  label: "// ARCADE.EXE",
  title: "SNAKE//DEV",
  copy: "Come tokens sin chocar.",
  score: "SCORE",
  best: "BEST",
  controls1: "FLECHAS / WASD / D-PAD",
  controls2: "SPACE INICIAR · ESC SALIR",
  insert: "INSERT COIN",
  press: "PRESS START",
  overTitle: "GAME OVER",
  retry: "REINTENTAR",
  up: "Arriba",
  down: "Abajo",
  left: "Izquierda",
  right: "Derecha",
  help: "AYUDA",
  helpTitle: "CÓMO JUGAR",
  closeHelp: "CERRAR AYUDA",
};

describe("SnakeGame responsive board", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.clearAllMocks();
    ResizeObserverHarness.instances = [];
    vi.stubGlobal("ResizeObserver", ResizeObserverHarness);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("recomputes from the observed content box after a desktop-mobile-desktop resize", async () => {
    await act(async () => root.render(<SnakeGame index={0} dict={dict} />));

    expect(ResizeObserverHarness.instances).toHaveLength(1);
    const observer = ResizeObserverHarness.instances[0];
    const canvas = container.querySelector("canvas")!;

    act(() => observer.emit(720, 500));
    const desktopWidth = canvas.width;
    expect(desktopWidth).toBeLessThanOrEqual(720);

    act(() => observer.emit(330, 420));
    const mobileWidth = canvas.width;
    expect(mobileWidth).toBeLessThanOrEqual(330);
    expect(Number.parseFloat(canvas.style.width)).toBeLessThanOrEqual(330);
    expect(mobileWidth).toBeLessThan(desktopWidth);

    act(() => observer.emit(720, 500));
    expect(canvas.width).toBe(desktopWidth);
  });

  it("preserves a usable board instead of collapsing inside a constrained-height box", async () => {
    await act(async () => root.render(<SnakeGame index={0} dict={dict} />));

    const observer = ResizeObserverHarness.instances[0];
    const canvas = container.querySelector("canvas")!;
    act(() => observer.emit(660, 160));

    expect(canvas.width).toBeGreaterThanOrEqual(242);
    expect(canvas.height).toBeGreaterThanOrEqual(176);
    expect(canvas.width).toBeLessThanOrEqual(660);
  });

  it("opens an accessible help dialog, traps focus, closes on Escape, and restores focus", async () => {
    await act(async () => root.render(<SnakeGame index={0} dict={dict} />));

    const trigger = container.querySelector<HTMLButtonElement>("button[data-arcade-help]")!;
    expect(trigger).not.toBeNull();
    trigger.focus();
    act(() => trigger.click());

    const dialog = container.querySelector<HTMLElement>("[role='dialog']")!;
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(dialog.textContent).toContain(dict.controls1);
    expect(track.setNavigationLocked).toHaveBeenLastCalledWith(true);

    const focusable = dialog.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]");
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

  it("does not hijack Enter from the focused Help control", async () => {
    await act(async () => root.render(<SnakeGame index={0} dict={dict} />));

    const trigger = container.querySelector<HTMLButtonElement>("button[data-arcade-help]")!;
    trigger.focus();
    act(() =>
      trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
    );

    expect(trigger.disabled).toBe(false);
    expect(container.textContent).toContain("INSERT COIN");
  });
});
