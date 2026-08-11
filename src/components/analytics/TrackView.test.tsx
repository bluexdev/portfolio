// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TrackView from "./TrackView";

const { portfolioTrack } = vi.hoisted(() => ({ portfolioTrack: vi.fn() }));

vi.mock("../../lib/analytics", () => ({ portfolioTrack }));

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

describe("TrackView semantic analytics", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    portfolioTrack.mockReset();
    window.history.replaceState({}, "", "/");
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("emits one route view and one view per semantic section without engagement timers", () => {
    const names = ["INICIO", "SERVICIOS", "PROYECTOS"];
    act(() => root.render(<TrackView activeIdx={0} names={names} locale="es" />));
    expect(portfolioTrack.mock.calls).toEqual([
      ["portfolio_view", { locale: "es", route: "/" }],
      ["section_view", { section: "home", locale: "es" }],
    ]);

    act(() => root.render(<TrackView activeIdx={1} names={names} locale="es" />));
    act(() => root.render(<TrackView activeIdx={0} names={names} locale="es" />));
    expect(portfolioTrack.mock.calls).toEqual([
      ["portfolio_view", { locale: "es", route: "/" }],
      ["section_view", { section: "home", locale: "es" }],
      ["section_view", { section: "services", locale: "es" }],
    ]);
  });
});
