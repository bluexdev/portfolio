import { describe, expect, it } from "vitest";
import {
  getLighthouseFailures,
  meetsLighthousePolicy,
  type LighthouseResult,
} from "./performancePolicy";

const perfect: LighthouseResult = {
  route: "/",
  profile: "mobile",
  scores: {
    performance: 1,
    accessibility: 1,
    "best-practices": 1,
    seo: 1,
  },
};

describe("Lighthouse performance policy", () => {
  it("accepts a perfect four-category result", () => {
    expect(meetsLighthousePolicy(perfect)).toBe(true);
    expect(getLighthouseFailures(perfect)).toEqual([]);
  });

  it("reports every category below the configured target", () => {
    const result: LighthouseResult = {
      ...perfect,
      scores: { ...perfect.scores, performance: 0.98, seo: 0.99 },
    };

    expect(meetsLighthousePolicy(result)).toBe(false);
    expect(getLighthouseFailures(result)).toEqual([
      { route: "/", profile: "mobile", category: "performance", score: 0.98, target: 1 },
      { route: "/", profile: "mobile", category: "seo", score: 0.99, target: 1 },
    ]);
  });
});
