const baseUrl = (process.argv[2] ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const checks = [
  { path: "/", expected: "es" },
  { path: "/en", expected: "en" },
];

const results = await Promise.all(
  checks.map(async ({ path, expected }) => {
    const response = await fetch(`${baseUrl}${path}`);
    const html = await response.text();
    const observed = html.match(/<html[^>]*\blang="([^"]+)"/i)?.[1] ?? "missing";
    const passed = response.ok && observed === expected;

    console.log(
      `${path} status=${response.status} expected=${expected} observed=${observed} ${
        passed ? "PASS" : "FAIL"
      }`
    );

    return passed;
  })
);

if (!results.every(Boolean)) process.exitCode = 1;
