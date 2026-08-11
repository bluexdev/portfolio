// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";

const { vercelTrack } = vi.hoisted(() => ({ vercelTrack: vi.fn() }));

vi.mock("@vercel/analytics", () => ({ track: vercelTrack }));

import { portfolioTrack } from "./analytics";
import {
  ANALYTICS_CONSENT_KEY,
  PORTFOLIO_EVENT_NAMES,
  normalizePortfolioRoute,
  normalizePortfolioSection,
  pushDataLayer,
  sanitizePortfolioEvent,
  type ContactChannel,
  type PortfolioEventMap,
  type PortfolioEventName,
} from "./analyticsEvents";
import type { ServiceId } from "./services";
import type { ProjectCategory } from "./types";

describe("typed portfolio analytics contract", () => {
  beforeEach(() => {
    vercelTrack.mockReset();
    window.dataLayer = [];
    window.localStorage.clear();
    document.cookie = "cxd_analytics_owner=; Path=/; Max-Age=0";
    window.history.replaceState({}, "", "/");
  });

  it("exposes only the approved stable event names", () => {
    expect(PORTFOLIO_EVENT_NAMES).toEqual([
      "portfolio_view",
      "section_view",
      "project_open",
      "project_link_click",
      "service_cta_click",
      "contact_click",
      "language_change",
    ]);
  });

  it("normalizes entry routes and translated section labels to finite allow-lists", () => {
    expect(normalizePortfolioRoute("/")).toBe("/");
    expect(normalizePortfolioRoute("/en/")).toBe("/en");
    expect(normalizePortfolioRoute("/blog/blue-ios?draft=1")).toBe("/blog/[slug]");
    expect(normalizePortfolioRoute("/en/blog/blue-ios#gallery")).toBe("/en/blog/[slug]");
    expect(normalizePortfolioRoute("https://tracker.invalid/steal")).toBe("/");
    expect(normalizePortfolioRoute("/unexpected/private/path")).toBe("/");

    expect(normalizePortfolioSection("SERVICIOS")).toBe("services");
    expect(normalizePortfolioSection("PROJECTS")).toBe("projects");
    expect(normalizePortfolioSection("unknown translated label")).toBeNull();
  });

  it("keeps exact required properties and removes undefined values", () => {
    expect(
      sanitizePortfolioEvent("project_open", {
        project: "blue-ios",
        category: "mobile",
        locale: "es",
        ignored: undefined,
      })
    ).toEqual({ project: "blue-ios", category: "mobile", locale: "es" });

    expect(
      sanitizePortfolioEvent("contact_click", {
        channel: "email",
        placement: "summary",
        locale: "en",
      })
    ).toEqual({ channel: "email", placement: "summary", locale: "en" });

    expect(sanitizePortfolioEvent("project_open", { project: "blue-ios", locale: "es" })).toBeNull();
  });

  it("accepts the exact schema for every event and rejects defined extra properties", () => {
    const category: ProjectCategory = "featured";
    const service: ServiceId = "business-web";
    const channel: ContactChannel = "github";
    const cases: Array<[PortfolioEventName, PortfolioEventMap[PortfolioEventName]]> = [
      ["portfolio_view", { locale: "es", route: "/" }],
      ["section_view", { section: "services", locale: "en" }],
      ["project_open", { project: "blue-ios", category, locale: "es" }],
      ["project_link_click", { project: "blujoy", link: "demo", locale: "en" }],
      ["service_cta_click", { service, channel: "whatsapp", placement: "services", locale: "es" }],
      ["contact_click", { channel, placement: "details", locale: "en" }],
      ["language_change", { from: "es", to: "en" }],
    ];

    for (const [name, props] of cases) {
      expect(sanitizePortfolioEvent(name, props)).toEqual(props);
      expect(sanitizePortfolioEvent(name, { ...props, arbitrary: "value" })).toBeNull();
    }
  });

  it.each([
    [{ email: "visitor@example.com" }],
    [{ phone: "+51 999 999 999" }],
    [{ message: "please call me" }],
    [{ project: "name@example.com", category: "mobile", locale: "es" }],
    [{ project: "mailto:visitor@example.com", category: "mobile", locale: "es" }],
    [{ project: "wa.me/51999999999", category: "mobile", locale: "es" }],
    [{ project: "https://example.com/private", category: "mobile", locale: "es" }],
  ])("rejects personal-data keys, values, and unrestricted URLs: %o", (props) => {
    expect(sanitizePortfolioEvent("project_open", props)).toBeNull();
  });

  it("pushes exactly one sanitized event only after analytics consent", () => {
    const props = { locale: "es" as const, route: "/" as const };

    pushDataLayer("portfolio_view", props);
    expect(window.dataLayer).toEqual([]);

    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, "granted");
    pushDataLayer("portfolio_view", props);
    expect(window.dataLayer).toEqual([{ event: "portfolio_view", ...props }]);
  });

  it("fans the identical sanitized payload to Vercel and dataLayer after owner exclusion", () => {
    window.localStorage.setItem(ANALYTICS_CONSENT_KEY, "granted");

    portfolioTrack("service_cta_click", {
      service: "ios-apps",
      channel: "email",
      placement: "services",
      locale: "en",
    });

    const props = {
      service: "ios-apps",
      channel: "email",
      placement: "services",
      locale: "en",
    };
    expect(vercelTrack).toHaveBeenCalledOnce();
    expect(vercelTrack).toHaveBeenCalledWith("service_cta_click", props);
    expect(window.dataLayer).toEqual([{ event: "service_cta_click", ...props }]);

    window.history.replaceState({}, "", "/?owner=1");
    portfolioTrack("contact_click", { channel: "linkedin", placement: "actions", locale: "es" });
    expect(vercelTrack).toHaveBeenCalledOnce();
    expect(window.dataLayer).toHaveLength(1);
  });
});
