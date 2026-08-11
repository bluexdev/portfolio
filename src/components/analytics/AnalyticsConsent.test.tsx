// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ANALYTICS_CONSENT_KEY } from "../../lib/analyticsConsent";
import AnalyticsConsent from "./AnalyticsConsent";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

describe("AnalyticsConsent", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.clear();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  async function render(locale: "es" | "en" = "es") {
    await act(async () => root.render(<AnalyticsConsent locale={locale} />));
  }

  it("offers equally discoverable accept and reject actions in Spanish", async () => {
    await render("es");

    const dialog = container.querySelector<HTMLElement>("[role='dialog']");
    expect(dialog?.getAttribute("aria-modal")).toBe("true");
    expect(dialog?.textContent).toContain("Privacidad y analítica");
    expect(dialog?.textContent).toContain("Google Tag Manager");
    const reject = Array.from(dialog!.querySelectorAll("button")).find(
      (button) => button.textContent === "Rechazar"
    )!;
    const accept = Array.from(dialog!.querySelectorAll("button")).find(
      (button) => button.textContent === "Aceptar"
    )!;
    expect(reject.className).toBe(accept.className);
    expect(reject.className).toContain("analytics-consent__choice");
    expect(container.textContent).toContain("Preferencias de analítica");
  });

  it("rejects explicitly, reopens preferences, traps focus safely, and restores it on Escape", async () => {
    await render("es");
    const reject = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Rechazar"
    )!;
    act(() => reject.click());
    expect(window.localStorage.getItem(ANALYTICS_CONSENT_KEY)).toBe("denied");
    expect(container.querySelector("[role='dialog']")).toBeNull();

    const preferences = Array.from(container.querySelectorAll("button")).find(
      (button) => button.textContent === "Preferencias de analítica"
    )!;
    preferences.focus();
    act(() => preferences.click());
    const title = container.querySelector<HTMLElement>("[data-consent-title]");
    expect(document.activeElement).toBe(title);

    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
    expect(container.querySelector("[role='dialog']")).toBeNull();
    expect(document.activeElement).toBe(preferences);
    expect(window.localStorage.getItem(ANALYTICS_CONSENT_KEY)).toBe("denied");
  });

  it("never treats Escape as consent while the initial choice is unset", async () => {
    await render("en");
    expect(container.textContent).toContain("Privacy and analytics");
    expect(container.textContent).toContain("Reject");
    expect(container.textContent).toContain("Accept");

    act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
    expect(container.querySelector("[role='dialog']")).not.toBeNull();
    expect(window.localStorage.getItem(ANALYTICS_CONSENT_KEY)).toBeNull();
  });
});
