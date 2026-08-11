import { describe, expect, it } from "vitest";
import { FALLBACK_ACHIEVEMENTS, FALLBACK_EXPERIENCE, FALLBACK_PROJECTS, SKILLS } from "./content";

describe("CV-backed portfolio content", () => {
  it("presents the three current professional roles in reverse chronological order", () => {
    expect(FALLBACK_EXPERIENCE.map(({ org }) => org)).toEqual([
      "Driven",
      "Karina Import",
      "Fertigyn",
    ]);
    expect(FALLBACK_EXPERIENCE[0].role).toBe("Desarrollador Full Stack y Automatización");
  });

  it("marks the Google Cybersecurity Professional Certificate as completed", () => {
    const certificate = FALLBACK_ACHIEVEMENTS.find(
      ({ name, issuer }) => name === "Cybersecurity Professional Certificate" && issuer === "Google"
    );

    expect(certificate).toBeDefined();
    expect(certificate?.inProgress).not.toBe(true);
    expect(certificate?.progress).toBeUndefined();
  });

  it("includes a dedicated native and multiplatform mobile arsenal", () => {
    const mobile = SKILLS.find(({ title }) => title === "MOBILE");
    expect(mobile?.items.map(({ label }) => label)).toEqual(
      expect.arrayContaining(["Swift", "SwiftUI", "Kotlin", "Jetpack Compose", "Flutter"])
    );
  });

  it("positions Blue iOS as a client of the distributed Blue platform", () => {
    const blue = FALLBACK_PROJECTS.find(({ id }) => id === "blue-ios");
    expect(blue?.summary).toMatch(/cliente nativo del ecosistema Blue/i);
    expect(blue?.longDesc).toMatch(/agente personal distribuido/i);
    expect(blue?.longDesc).toMatch(/hoja de ruta/i);
  });
});
