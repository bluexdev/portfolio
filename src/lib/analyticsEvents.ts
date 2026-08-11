import type { Locale } from "./portfolioConfig";
import { SERVICE_IDS, type ServiceId } from "./services";
import { PROJECT_CATEGORY_IDS, type ProjectCategory } from "./types";
import { ANALYTICS_CONSENT_KEY } from "./analyticsConsent";

export { ANALYTICS_CONSENT_KEY } from "./analyticsConsent";

export const PORTFOLIO_EVENT_NAMES = [
  "portfolio_view",
  "section_view",
  "project_open",
  "project_link_click",
  "service_cta_click",
  "contact_click",
  "language_change",
] as const;

export type PortfolioEventName = (typeof PORTFOLIO_EVENT_NAMES)[number];
export type PortfolioRoute = "/" | "/en" | "/blog/[slug]" | "/en/blog/[slug]";
export type PortfolioSection =
  | "home"
  | "profile"
  | "journey"
  | "stack"
  | "services"
  | "projects"
  | "arcade"
  | "blog"
  | "contact";
export type ContactChannel = "whatsapp" | "email" | "linkedin" | "github";
export type ContactPlacement = "summary" | "actions" | "details";
export type ProjectLinkKind = "demo" | "repo";

export interface PortfolioEventMap {
  portfolio_view: { locale: Locale; route: PortfolioRoute };
  section_view: { section: PortfolioSection; locale: Locale };
  project_open: { project: string; category: ProjectCategory; locale: Locale };
  project_link_click: { project: string; link: ProjectLinkKind; locale: Locale };
  service_cta_click: {
    service: ServiceId;
    channel: "whatsapp" | "email";
    placement: "services";
    locale: Locale;
  };
  contact_click: { channel: ContactChannel; placement: ContactPlacement; locale: Locale };
  language_change: { from: Locale; to: Locale };
}

type UnknownProps = Record<string, unknown>;
type SafeProps = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer: Array<Record<string, unknown>>;
  }
}

const SECTION_ALIASES: Record<string, PortfolioSection> = {
  INICIO: "home",
  HOME: "home",
  PERFIL: "profile",
  PROFILE: "profile",
  TRAYECTO: "journey",
  JOURNEY: "journey",
  STACK: "stack",
  SERVICIOS: "services",
  SERVICES: "services",
  PROYECTOS: "projects",
  PROJECTS: "projects",
  ARCADE: "arcade",
  BLOG: "blog",
  CONTACTO: "contact",
  CONTACT: "contact",
};

const CONTACT_CHANNELS = ["whatsapp", "email", "linkedin", "github"] as const;
const CONTACT_PLACEMENTS = ["summary", "actions", "details"] as const;
const PROJECT_LINK_KINDS = ["demo", "repo"] as const;
const forbiddenKey = /email|phone|message/i;
const forbiddenValue = /email|phone|message|@|mailto:|wa\.me\/|https?:\/\//i;

function includes<const Values extends readonly string[]>(values: Values, value: unknown): value is Values[number] {
  return typeof value === "string" && values.includes(value as Values[number]);
}

function isLocale(value: unknown): value is Locale {
  return value === "es" || value === "en";
}

function isProjectSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function stripUndefined(props: UnknownProps): UnknownProps {
  return Object.fromEntries(Object.entries(props).filter(([, value]) => value !== undefined));
}

function hasExactKeys(props: UnknownProps, keys: readonly string[]): boolean {
  const actual = Object.keys(props);
  return actual.length === keys.length && actual.every((key) => keys.includes(key));
}

function containsDeniedData(props: UnknownProps): boolean {
  return Object.entries(props).some(([key, value]) => {
    if (forbiddenKey.test(key)) return true;
    if (typeof value !== "string") return false;
    if (key === "channel" && includes(CONTACT_CHANNELS, value)) return false;
    return forbiddenValue.test(value);
  });
}

export function normalizePortfolioRoute(input: string): PortfolioRoute {
  if (input.includes("://")) return "/";
  const pathname = input.split(/[?#]/, 1)[0].replace(/\/+$/, "") || "/";
  if (pathname === "/" || pathname === "/en") return pathname;
  if (/^\/blog\/[^/]+$/.test(pathname)) return "/blog/[slug]";
  if (/^\/en\/blog\/[^/]+$/.test(pathname)) return "/en/blog/[slug]";
  return "/";
}

export function normalizePortfolioSection(input: string): PortfolioSection | null {
  return SECTION_ALIASES[input.trim().toUpperCase()] ?? null;
}

export function sanitizePortfolioEvent<N extends PortfolioEventName>(
  name: N,
  input: unknown
): PortfolioEventMap[N] | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const props = stripUndefined(input as UnknownProps);
  if (containsDeniedData(props)) return null;

  let valid = false;
  switch (name) {
    case "portfolio_view":
      valid =
        hasExactKeys(props, ["locale", "route"]) &&
        isLocale(props.locale) &&
        includes(["/", "/en", "/blog/[slug]", "/en/blog/[slug]"] as const, props.route);
      break;
    case "section_view":
      valid =
        hasExactKeys(props, ["section", "locale"]) &&
        includes(Object.values(SECTION_ALIASES), props.section) &&
        isLocale(props.locale);
      break;
    case "project_open":
      valid =
        hasExactKeys(props, ["project", "category", "locale"]) &&
        isProjectSlug(props.project) &&
        includes(PROJECT_CATEGORY_IDS, props.category) &&
        isLocale(props.locale);
      break;
    case "project_link_click":
      valid =
        hasExactKeys(props, ["project", "link", "locale"]) &&
        isProjectSlug(props.project) &&
        includes(PROJECT_LINK_KINDS, props.link) &&
        isLocale(props.locale);
      break;
    case "service_cta_click":
      valid =
        hasExactKeys(props, ["service", "channel", "placement", "locale"]) &&
        includes(SERVICE_IDS, props.service) &&
        includes(["whatsapp", "email"] as const, props.channel) &&
        props.placement === "services" &&
        isLocale(props.locale);
      break;
    case "contact_click":
      valid =
        hasExactKeys(props, ["channel", "placement", "locale"]) &&
        includes(CONTACT_CHANNELS, props.channel) &&
        includes(CONTACT_PLACEMENTS, props.placement) &&
        isLocale(props.locale);
      break;
    case "language_change":
      valid =
        hasExactKeys(props, ["from", "to"]) &&
        isLocale(props.from) &&
        isLocale(props.to) &&
        props.from !== props.to;
      break;
  }

  return valid ? (props as PortfolioEventMap[N]) : null;
}

function hasGrantedConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(ANALYTICS_CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}

export function pushDataLayer<N extends PortfolioEventName>(
  name: N,
  props: PortfolioEventMap[N]
): void {
  if (typeof window === "undefined" || !hasGrantedConsent()) return;
  const safeProps = sanitizePortfolioEvent(name, props);
  if (!safeProps) return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event: name, ...(safeProps as SafeProps) });
}
