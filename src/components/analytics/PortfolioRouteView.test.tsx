// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PortfolioRouteView from "./PortfolioRouteView";

const { portfolioTrack } = vi.hoisted(() => ({ portfolioTrack: vi.fn() }));

vi.mock("../../lib/analytics", () => ({ portfolioTrack }));
vi.mock("next/navigation", () => ({ usePathname: () => window.location.pathname }));

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

describe("PortfolioRouteView", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    portfolioTrack.mockReset();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("emits each ES/EN blog route exactly once with a normalized route", () => {
    window.history.replaceState({}, "", "/blog/blue-ios");
    act(() => root.render(<PortfolioRouteView locale="es" />));
    act(() => root.render(<PortfolioRouteView locale="es" />));
    expect(portfolioTrack).toHaveBeenCalledTimes(1);
    expect(portfolioTrack).toHaveBeenLastCalledWith("portfolio_view", {
      locale: "es",
      route: "/blog/[slug]",
    });

    window.history.replaceState({}, "", "/en/blog/blue-ios");
    act(() => root.render(<PortfolioRouteView locale="en" />));
    expect(portfolioTrack).toHaveBeenCalledTimes(2);
    expect(portfolioTrack).toHaveBeenLastCalledWith("portfolio_view", {
      locale: "en",
      route: "/en/blog/[slug]",
    });
  });
});
