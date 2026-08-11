// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from "vitest";
import * as consentModule from "./analyticsConsent";

describe("analytics consent contract", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it.each([
    ["GTM-TLRRMCL", true],
    ["GTM-ABC123", true],
    ["G-ABC", false],
    [" GTM-TLRRMCL", false],
    ["GTM-TLRRMCL ", false],
    ["GTM-<script>alert(1)</script>", false],
    ["", false],
    [undefined, false],
  ])("validates an exact GTM container id: %s", (value, expected) => {
    expect(consentModule.isValidGtmId(value)).toBe(expected);
  });

  it("starts unset and persists only granted or denied", () => {
    expect(consentModule.readAnalyticsConsent()).toBe("unset");

    consentModule.writeAnalyticsConsent("granted");
    expect(window.localStorage.getItem(consentModule.ANALYTICS_CONSENT_KEY)).toBe("granted");
    expect(consentModule.readAnalyticsConsent()).toBe("granted");

    consentModule.writeAnalyticsConsent("denied");
    expect(window.localStorage.getItem(consentModule.ANALYTICS_CONSENT_KEY)).toBe("denied");
    expect(consentModule.readAnalyticsConsent()).toBe("denied");

    consentModule.writeAnalyticsConsent("unset");
    expect(window.localStorage.getItem(consentModule.ANALYTICS_CONSENT_KEY)).toBeNull();
    expect(consentModule.readAnalyticsConsent()).toBe("unset");
  });

  it("dispatches the exact browser event with the persisted state", () => {
    const listener = vi.fn();
    window.addEventListener(consentModule.ANALYTICS_CONSENT_EVENT, listener);

    consentModule.writeAnalyticsConsent("granted");

    expect(listener).toHaveBeenCalledOnce();
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toBe("granted");
    window.removeEventListener(consentModule.ANALYTICS_CONSENT_EVENT, listener);
  });

  it("treats invalid storage and every storage failure as unset", () => {
    window.localStorage.setItem(consentModule.ANALYTICS_CONSENT_KEY, "yes");
    expect(consentModule.readAnalyticsConsent()).toBe("unset");

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(consentModule.readAnalyticsConsent()).toBe("unset");
  });

  it("reports unset when a write fails and never implies consent", () => {
    const listener = vi.fn();
    window.addEventListener(consentModule.ANALYTICS_CONSENT_EVENT, listener);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("quota", "QuotaExceededError");
    });

    expect(consentModule.writeAnalyticsConsent("granted")).toBe("unset");
    expect(listener).toHaveBeenCalledOnce();
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toBe("unset");
    window.removeEventListener(consentModule.ANALYTICS_CONSENT_EVENT, listener);
  });

  it("requires valid id, explicit grant, and non-owner mode", () => {
    expect(consentModule.canLoadGoogleTagManager("GTM-TLRRMCL", "granted", false)).toBe(true);
    expect(consentModule.canLoadGoogleTagManager("GTM-TLRRMCL", "denied", false)).toBe(false);
    expect(consentModule.canLoadGoogleTagManager("GTM-TLRRMCL", "unset", false)).toBe(false);
    expect(consentModule.canLoadGoogleTagManager("G-ABC", "granted", false)).toBe(false);
    expect(consentModule.canLoadGoogleTagManager("GTM-TLRRMCL", "granted", true)).toBe(false);
  });
});
