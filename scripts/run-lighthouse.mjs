import { spawn } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const origin = process.env.LIGHTHOUSE_ORIGIN ?? "http://127.0.0.1:3111";
const runs = Number.parseInt(process.env.LIGHTHOUSE_RUNS ?? "3", 10);
const outputDir = process.env.LIGHTHOUSE_OUTPUT_DIR ?? join(tmpdir(), "portfolio-lighthouse");
const routes = ["/", "/en"];
const profiles = ["mobile", "desktop"];
const categories = ["performance", "accessibility", "best-practices", "seo"];

if (!Number.isInteger(runs) || runs < 1) throw new Error("LIGHTHOUSE_RUNS must be >= 1");
await mkdir(outputDir, { recursive: true });

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit" });
    child.on("error", reject);
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`Lighthouse exited ${code}`))));
  });
}

const collected = [];
for (const route of routes) {
  for (const profile of profiles) {
    for (let runIndex = 1; runIndex <= runs; runIndex += 1) {
      const slug = route === "/" ? "es" : "en";
      const file = join(outputDir, `${slug}-${profile}-${runIndex}.json`);
      const args = [
        "--yes",
        "lighthouse",
        `${origin}${route}`,
        "--quiet",
        "--chrome-flags=--headless=new --no-sandbox",
        "--output=json",
        `--output-path=${file}`,
        `--only-categories=${categories.join(",")}`,
      ];
      if (profile === "desktop") args.push("--preset=desktop");
      await run("npx", args);
      const report = JSON.parse(await readFile(file, "utf8"));
      collected.push({ route, profile, report });
    }
  }
}

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const summary = routes.flatMap((route) =>
  profiles.map((profile) => {
    const reports = collected.filter((entry) => entry.route === route && entry.profile === profile);
    const scores = Object.fromEntries(
      categories.map((category) => [
        category,
        median(reports.map(({ report }) => Math.round(report.categories[category].score * 100))),
      ])
    );
    const minimumScores = Object.fromEntries(
      categories.map((category) => [
        category,
        Math.min(...reports.map(({ report }) => Math.round(report.categories[category].score * 100))),
      ])
    );
    const metrics = Object.fromEntries(
      ["first-contentful-paint", "largest-contentful-paint", "speed-index", "total-blocking-time", "cumulative-layout-shift"].map(
        (id) => [id, median(reports.map(({ report }) => report.audits[id].numericValue))]
      )
    );
    return { route, profile, scores, minimumScores, metrics };
  })
);

console.table(summary.map(({ route, profile, scores }) => ({ route, profile, ...scores })));
console.log(JSON.stringify({ outputDir, runs, summary }, null, 2));

if (summary.some(({ scores }) => categories.some((category) => scores[category] < 100))) {
  process.exitCode = 1;
}
