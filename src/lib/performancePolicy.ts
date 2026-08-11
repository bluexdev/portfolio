export const LIGHTHOUSE_CATEGORIES = [
  "performance",
  "accessibility",
  "best-practices",
  "seo",
] as const;

export type LighthouseCategory = (typeof LIGHTHOUSE_CATEGORIES)[number];

export type LighthouseResult = {
  route: string;
  profile: "mobile" | "desktop";
  scores: Record<LighthouseCategory, number>;
};

export function getLighthouseFailures(result: LighthouseResult, target = 1) {
  return LIGHTHOUSE_CATEGORIES.flatMap((category) => {
    const score = result.scores[category];
    return score < target
      ? [{ route: result.route, profile: result.profile, category, score, target }]
      : [];
  });
}

export function meetsLighthousePolicy(result: LighthouseResult, target = 1) {
  return getLighthouseFailures(result, target).length === 0;
}
