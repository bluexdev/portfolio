import { describe, expect, it } from "vitest";
import { FALLBACK_PROJECTS } from "./content";
import type { HomeData } from "./types";
import {
  getVisibleSections,
  localizeHomeData,
  normalizeSiteSettings,
  projectExternalLinks,
  whatsappUrl,
} from "./portfolioConfig";

const baseHome: HomeData = {
  projects: [
    {
      id: "blujoy",
      categories: ["featured", "web-commerce"],
      featuredOrder: 1,
      name: "BluJoy",
      tag: "E-COMMERCE",
      status: "PRODUCCIÓN",
      summary: "Resumen ES",
      summaryEn: "English summary",
      bullets: ["Uno"],
      bulletsEn: ["One"],
      stack: ["Next.js"],
      hasDetail: true,
      longDesc: "Detalle ES",
      longDescEn: "English detail",
      features: ["Característica"],
      featuresEn: ["Feature"],
      metrics: [{ k: "ROL", v: "Full-stack" }],
      impactMetrics: [{ k: "LCP", v: "1.2s" }],
      repoUrl: "https://github.com/bluexdev",
      demoUrl: "https://blujoy.vercel.app/",
      previewVariant: "shop",
      hue: 222,
      seed: 7,
    },
  ],
  posts: [],
  experience: [],
  achievements: [],
  settings: {
    availabilityText: "Disponible",
    availabilityTextEn: "Available",
    email: "carlos@example.com",
    phone: "+51 938 847 564",
    phoneDisplay: "+51 938 847 564",
    github: "https://github.com/bluexdev",
    linkedin: "https://linkedin.com/in/carlos",
    location: "Lima, Perú",
    locationEn: "Lima, Peru",
    showBlog: false,
    showTrayecto: true,
    showLinkedinCta: false,
    showProjectMetrics: false,
    soundEnabled: false,
  },
};

describe("portfolioConfig", () => {
  it("normalizes feature flags to safe conversion defaults", () => {
    const settings = normalizeSiteSettings({
      email: "carlos@example.com",
      phone: "+51 938 847 564",
      github: "https://github.com/bluexdev",
      linkedin: "https://linkedin.com/in/carlos",
      location: "Lima, Perú",
    });

    expect(settings.phone).toBe("+51938847564");
    expect(settings.phoneDisplay).toBe("+51 938 847 564");
    expect(settings.showBlog).toBe(false);
    expect(settings.showLinkedinCta).toBe(false);
    expect(settings.showProjectMetrics).toBe(false);
    expect(settings.soundEnabled).toBe(false);
  });

  it("preserves an explicit LinkedIn CTA opt-in", () => {
    expect(normalizeSiteSettings({ showLinkedinCta: true }).showLinkedinCta).toBe(true);
  });

  it("builds a direct WhatsApp action", () => {
    expect(whatsappUrl(baseHome.settings)).toBe(
      "https://wa.me/51938847564?text=Hola%20Carlos%2C%20vi%20tu%20portfolio%20y%20me%20gustar%C3%ADa%20conversar%20contigo%20sobre%20una%20oportunidad%20o%20proyecto."
    );
  });

  it("keeps optional sections and project impact metrics hidden by default", () => {
    expect(getVisibleSections(baseHome.settings, "es")).toEqual([
      "INICIO",
      "PERFIL",
      "TRAYECTO",
      "STACK",
      "SERVICIOS",
      "PROYECTOS",
      "ARCADE",
      "CONTACTO",
    ]);
    expect(localizeHomeData(baseHome, "es").projects[0].visibleMetrics).toEqual([]);
  });

  it("localizes section names and content when English fields exist", () => {
    const localized = localizeHomeData(baseHome, "en");

    expect(getVisibleSections(localized.settings, "en")).toContain("PROJECTS");
    expect(getVisibleSections(localized.settings, "en")).toContain("SERVICES");
    expect(localized.settings.availabilityText).toBe("Available");
    expect(localized.settings.location).toBe("Lima, Peru");
    expect(localized.projects[0].summary).toBe("English summary");
    expect(localized.projects[0].bullets).toEqual(["One"]);
    expect(localized.projects[0].visibleMetrics).toEqual([]);
  });

  it("localizes Blue iOS with complete English project content", () => {
    const localized = localizeHomeData({ ...baseHome, projects: FALLBACK_PROJECTS }, "en");
    const blueIos = localized.projects[0];

    expect(blueIos).toMatchObject({
      id: "blue-ios",
      name: "Blue iOS",
      summary:
        "Native client for the Blue ecosystem: a secure distributed personal agent available through voice, chat, and connected devices.",
      bullets: [
        "Native voice capture and playback with AVAudioEngine",
        "Real-time WebSocket sessions with AI providers",
        "Identity and enrollment with P256 signatures",
        "Face ID privacy lock with automated tests",
      ],
      longDesc:
        "Blue iOS is the native mobile client for Blue, a distributed personal-agent platform inspired by a Jarvis-like experience. The app connects real-time voice and chat to Blue's decoupled core, with P256 identity and Face ID privacy. The broader platform includes durable tasks, protected memory, and connected agents; its roadmap covers cross-device continuity, omnichannel operation, and secure home control.",
      features: [
        "Native audio capture and playback with AVAudioEngine",
        "Real-time WebSocket communication with AI providers",
        "Identity, enrollment, and P256 signatures",
        "Face ID and LocalAuthentication privacy protection",
        "Unit, integration, and UI tests",
        "Decoupled client for Blue's distributed core",
        "Roadmap: cross-device continuity, channels, and connected-home control",
      ],
    });
  });

  it("offers the live project before its source code when both links exist", () => {
    expect(projectExternalLinks(baseHome.projects[0])).toEqual([
      { kind: "demo", href: "https://blujoy.vercel.app/" },
      { kind: "repo", href: "https://github.com/bluexdev" },
    ]);
  });

  it("omits project actions that do not have a usable URL", () => {
    expect(
      projectExternalLinks({
        ...baseHome.projects[0],
        demoUrl: " ",
        repoUrl: "#",
      })
    ).toEqual([]);
  });
});
