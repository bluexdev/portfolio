export type AnalyticsConsent = "granted" | "denied" | "unset";

export const ANALYTICS_CONSENT_KEY = "cxd_analytics_consent_v1";
export const ANALYTICS_CONSENT_EVENT = "cxd:analytics-consent";

export function isValidGtmId(value: unknown): value is string {
  return typeof value === "string" && /^GTM-[A-Z0-9]+$/.test(value);
}

export function readAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return "unset";
  try {
    const value = window.localStorage.getItem(ANALYTICS_CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : "unset";
  } catch {
    return "unset";
  }
}

export function writeAnalyticsConsent(value: AnalyticsConsent): AnalyticsConsent {
  if (typeof window === "undefined") return "unset";

  let persisted: AnalyticsConsent = value;
  try {
    if (value === "unset") {
      window.localStorage.removeItem(ANALYTICS_CONSENT_KEY);
    } else {
      window.localStorage.setItem(ANALYTICS_CONSENT_KEY, value);
    }
  } catch {
    persisted = "unset";
  }

  window.dispatchEvent(
    new CustomEvent<AnalyticsConsent>(ANALYTICS_CONSENT_EVENT, { detail: persisted })
  );
  return persisted;
}

export function canLoadGoogleTagManager(
  gtmId: unknown,
  consent: AnalyticsConsent,
  owner: boolean
): gtmId is string {
  return !owner && consent === "granted" && isValidGtmId(gtmId);
}
