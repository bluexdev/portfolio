import type { Locale } from "./portfolioConfig";

export const SERVICE_IDS = [
  "business-web",
  "ecommerce-cms",
  "systems-apis",
  "ios-apps",
  "ai-automation",
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];
export type ServiceProjectId =
  | "portfolio"
  | "blujoy"
  | "reparaflow"
  | "asistente"
  | "cotizaciones"
  | "multijugador"
  | "blue-ios"
  | "automatizacion";

export interface ServiceDefinition {
  id: ServiceId;
  title: string;
  summary: string;
  projectIds: readonly ServiceProjectId[];
  primaryChannel: "whatsapp" | "email";
}

function defineServices(services: ServiceDefinition[]): readonly ServiceDefinition[] {
  return Object.freeze(
    services.map((service) =>
      Object.freeze({ ...service, projectIds: Object.freeze([...service.projectIds]) })
    )
  );
}

const SERVICES: Record<Locale, readonly ServiceDefinition[]> = {
  es: defineServices([
    {
      id: "business-web",
      title: "Webs para empresas",
      summary:
        "Diseño y desarrollo sitios web rápidos, responsive y administrables para presentar servicios, contenido y vías de contacto con claridad.",
      projectIds: ["portfolio"],
      primaryChannel: "whatsapp",
    },
    {
      id: "ecommerce-cms",
      title: "Ecommerce y CMS",
      summary:
        "Construyo tiendas y experiencias administrables con catálogo, checkout, pagos, contenido y una base preparada para evolucionar.",
      projectIds: ["blujoy", "portfolio"],
      primaryChannel: "whatsapp",
    },
    {
      id: "systems-apis",
      title: "Sistemas, APIs e integraciones",
      summary:
        "Diseño productos web, APIs e integraciones que conectan datos, usuarios y procesos con una arquitectura mantenible.",
      projectIds: ["reparaflow", "asistente", "cotizaciones", "multijugador"],
      primaryChannel: "email",
    },
    {
      id: "ios-apps",
      title: "Apps móviles nativas y multiplataforma",
      summary:
        "Desarrollo apps nativas con SwiftUI o Kotlin y soluciones multiplataforma con Flutter, integradas con APIs, identidad segura y servicios en tiempo real.",
      projectIds: ["blue-ios"],
      primaryChannel: "email",
    },
    {
      id: "ai-automation",
      title: "IA y automatización",
      summary:
        "Automatizo procesos e integro asistentes de IA, APIs, webhooks y flujos operativos entre las plataformas que usa un negocio.",
      projectIds: ["asistente", "automatizacion", "blue-ios"],
      primaryChannel: "whatsapp",
    },
  ]),
  en: defineServices([
    {
      id: "business-web",
      title: "Business websites",
      summary:
        "I design and build fast, responsive, manageable websites that present services, content, and contact paths clearly.",
      projectIds: ["portfolio"],
      primaryChannel: "whatsapp",
    },
    {
      id: "ecommerce-cms",
      title: "Ecommerce and CMS",
      summary:
        "I build manageable stores and content experiences with catalogs, checkout, payments, and a foundation ready to evolve.",
      projectIds: ["blujoy", "portfolio"],
      primaryChannel: "whatsapp",
    },
    {
      id: "systems-apis",
      title: "Systems, APIs, and integrations",
      summary:
        "I design web products, APIs, and integrations that connect data, users, and workflows through maintainable architecture.",
      projectIds: ["reparaflow", "asistente", "cotizaciones", "multijugador"],
      primaryChannel: "email",
    },
    {
      id: "ios-apps",
      title: "Native and cross-platform mobile apps",
      summary:
        "I build native apps with SwiftUI or Kotlin and cross-platform products with Flutter, connected to APIs, secure identity, and real-time services.",
      projectIds: ["blue-ios"],
      primaryChannel: "email",
    },
    {
      id: "ai-automation",
      title: "AI and automation",
      summary:
        "I automate processes and connect AI assistants, APIs, webhooks, and operational workflows across business platforms.",
      projectIds: ["asistente", "automatizacion", "blue-ios"],
      primaryChannel: "whatsapp",
    },
  ]),
};

export function getServices(locale: Locale): readonly ServiceDefinition[] {
  return SERVICES[locale];
}

export function buildServiceContactHref(
  service: ServiceDefinition,
  locale: Locale,
  contact: { phone: string; email: string }
): string {
  if (service.primaryChannel === "email") {
    const subject =
      locale === "es" ? `Consulta sobre ${service.title}` : `Inquiry about ${service.title}`;
    return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`;
  }

  const digits = contact.phone.replace(/\D/g, "");
  const message =
    locale === "es"
      ? `Hola Carlos, quiero conversar sobre ${service.title}.`
      : `Hi Carlos, I'd like to discuss ${service.title}.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
