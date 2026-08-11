// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ANALYTICS_CONSENT_EVENT,
  ANALYTICS_CONSENT_KEY,
  writeAnalyticsConsent,
} from "../../lib/analyticsConsent";

const { ownerVisit } = vi.hoisted(() => ({ ownerVisit: vi.fn(() => false) }));
vi.mock("../../lib/analytics", () => ({ isOwnerVisit: ownerVisit }));

import GoogleTagManager from "./GoogleTagManager";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

describe("GoogleTagManager", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    ownerVisit.mockReturnValue(false);
    window.localStorage.clear();
    window.dataLayer = [];
    document.querySelector("#cxd-gtm-script")?.remove();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    document.querySelector("#cxd-gtm-script")?.remove();
    container.remove();
  });

  async function render(gtmId: string | undefined = "GTM-TLRRMCL") {
    await act(async () => root.render(<GoogleTagManager gtmId={gtmId} />));
  }

  it("renders no Google resource for missing or invalid configuration", async () => {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, "granted");
    await render("G-ABC");
    expect(document.querySelector("script[src*='googletagmanager.com']")).toBeNull();
    expect(container.querySelector("noscript")).toBeNull();
  });

  it("loads exactly one matching container after grant and ignores repeated state events", async () => {
    await render();
    expect(document.querySelector("script[src*='googletagmanager.com']")).toBeNull();

    await act(async () => writeAnalyticsConsent("granted"));
    await act(async () =>
      window.dispatchEvent(
        new CustomEvent(ANALYTICS_CONSENT_EVENT, { detail: "granted" })
      )
    );

    const scripts = document.querySelectorAll<HTMLScriptElement>(
      "script[src='https://www.googletagmanager.com/gtm.js?id=GTM-TLRRMCL']"
    );
    expect(scripts).toHaveLength(1);
    expect(container.querySelector("noscript")?.innerHTML).toContain(
      "https://www.googletagmanager.com/ns.html?id=GTM-TLRRMCL"
    );
    expect(window.dataLayer.filter((item) => item.event === "gtm.js")).toHaveLength(1);
  });

  it("removes eligibility on revoke and never loads for owner mode", async () => {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, "granted");
    ownerVisit.mockReturnValue(true);
    await render();
    expect(document.querySelector("#cxd-gtm-script")).toBeNull();

    ownerVisit.mockReturnValue(false);
    await act(async () => writeAnalyticsConsent("granted"));
    expect(document.querySelector("#cxd-gtm-script")).not.toBeNull();

    await act(async () => writeAnalyticsConsent("denied"));
    expect(document.querySelector("#cxd-gtm-script")).toBeNull();
    expect(container.querySelector("noscript")).toBeNull();
  });
});
