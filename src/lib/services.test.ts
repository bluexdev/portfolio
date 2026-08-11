import { describe, expect, it } from "vitest";
import { FALLBACK_PROJECTS } from "./content";
import { buildServiceContactHref, getServices, SERVICE_IDS } from "./services";

const expectedIds = [
  "business-web",
  "ecommerce-cms",
  "systems-apis",
  "ios-apps",
  "ai-automation",
] as const;

describe("portfolio services", () => {
  it("returns exactly the approved five services in a stable order for both locales", () => {
    expect(SERVICE_IDS).toEqual(expectedIds);
    expect(getServices("es").map(({ id }) => id)).toEqual(expectedIds);
    expect(getServices("en").map(({ id }) => id)).toEqual(expectedIds);
  });

  it("uses natural localized titles and non-empty outcome copy", () => {
    expect(getServices("es").map(({ title }) => title)).toEqual([
      "Webs para empresas",
      "Ecommerce y CMS",
      "Sistemas, APIs e integraciones",
      "Apps móviles nativas y multiplataforma",
      "IA y automatización",
    ]);
    expect(getServices("en").map(({ title }) => title)).toEqual([
      "Business websites",
      "Ecommerce and CMS",
      "Systems, APIs, and integrations",
      "Native and cross-platform mobile apps",
      "AI and automation",
    ]);

    for (const locale of ["es", "en"] as const) {
      for (const service of getServices(locale)) {
        expect(service.summary.trim().length).toBeGreaterThan(45);
        expect(["whatsapp", "email"]).toContain(service.primaryChannel);
      }
    }
  });

  it("backs every service with known portfolio projects", () => {
    const knownProjectIds = new Set(FALLBACK_PROJECTS.map(({ id }) => id));

    for (const service of getServices("es")) {
      expect(service.projectIds.length).toBeGreaterThan(0);
      expect(service.projectIds.every((id) => knownProjectIds.has(id))).toBe(true);
    }

    expect(getServices("es").find(({ id }) => id === "ios-apps")?.projectIds).toContain(
      "blue-ios"
    );
    expect(getServices("es").find(({ id }) => id === "ecommerce-cms")?.projectIds).toContain(
      "blujoy"
    );
  });

  it("returns immutable locale definitions", () => {
    const services = getServices("es");
    expect(Object.isFrozen(services)).toBe(true);
    expect(services.every(Object.isFrozen)).toBe(true);
    expect(services.every(({ projectIds }) => Object.isFrozen(projectIds))).toBe(true);
  });

  it("crosses the server-to-client boundary as plain serializable data", () => {
    for (const locale of ["es", "en"] as const) {
      expect(structuredClone(getServices(locale))).toEqual(getServices(locale));
    }
  });

  it("builds a service-specific contact action without inventing delivery claims", () => {
    const spanish = getServices("es");
    expect(
      buildServiceContactHref(spanish[0], "es", {
        phone: "+51 938 847 564",
        email: "carlos@example.com",
      })
    ).toBe(
      "https://wa.me/51938847564?text=Hola%20Carlos%2C%20quiero%20conversar%20sobre%20Webs%20para%20empresas."
    );
    expect(
      buildServiceContactHref(spanish[3], "es", {
        phone: "+51 938 847 564",
        email: "carlos@example.com",
      })
    ).toBe(
      "mailto:carlos@example.com?subject=Consulta%20sobre%20Apps%20m%C3%B3viles%20nativas%20y%20multiplataforma"
    );
  });
});
