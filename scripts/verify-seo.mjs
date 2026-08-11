const baseUrl = (process.env.VERIFY_BASE_URL ?? "http://127.0.0.1:3110").replace(/\/$/, "");
const productionUrl = "https://carlxs.dev";

const pages = [
  {
    path: "/",
    lang: "es",
    title: "Carlos Alvarez Ponce | Desarrollador de software en Lima, Perú",
    description:
      "Desarrollo web, ecommerce, apps iOS y automatización con IA desde Lima, Perú, para empresas y equipos que trabajan en remoto.",
    canonical: productionUrl,
  },
  {
    path: "/en",
    lang: "en",
    title: "Carlos Alvarez Ponce | Remote Software Developer",
    description:
      "Remote software developer in Lima, Peru, building web products, ecommerce, iOS apps, and AI automation for international teams.",
    canonical: `${productionUrl}/en`,
  },
];

const alternateUrls = {
  es: productionUrl,
  en: `${productionUrl}/en`,
  "x-default": productionUrl,
};

function fail(message) {
  throw new Error(message);
}

function decodeHtml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function attributes(tag) {
  return Object.fromEntries(
    [...tag.matchAll(/([:\w-]+)=(?:"([^"]*)"|'([^']*)')/g)].map((match) => [
      match[1],
      decodeHtml(match[2] ?? match[3] ?? ""),
    ])
  );
}

async function fetchText(path) {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) fail(`${path} returned HTTP ${response.status}`);
  return response.text();
}

function verifyPage(page, html) {
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0];
  if (!htmlTag || attributes(htmlTag).lang !== page.lang) {
    fail(`${page.path} does not expose lang=${page.lang}`);
  }

  const title = decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  if (title !== page.title) fail(`${page.path} has unexpected title: ${title}`);

  const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const description = metaTags.find((tag) => tag.name === "description")?.content;
  if (description !== page.description) {
    fail(`${page.path} has unexpected description: ${description ?? "missing"}`);
  }

  const linkTags = [...html.matchAll(/<link\b[^>]*>/gi)].map((match) => attributes(match[0]));
  const canonical = linkTags.find((tag) => tag.rel === "canonical")?.href;
  if (canonical !== page.canonical) {
    fail(`${page.path} has unexpected canonical: ${canonical ?? "missing"}`);
  }

  for (const [language, expectedUrl] of Object.entries(alternateUrls)) {
    const alternate = linkTags.find(
      (tag) =>
        tag.rel === "alternate" && (tag.hreflang === language || tag.hrefLang === language)
    )?.href;
    if (alternate !== expectedUrl) {
      fail(`${page.path} has unexpected ${language} alternate: ${alternate ?? "missing"}`);
    }
  }

  const jsonLdScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter((match) => attributes(`<script ${match[1]}>`).type === "application/ld+json")
    .map((match) => {
      try {
        return JSON.parse(match[2]);
      } catch {
        fail(`${page.path} contains invalid JSON-LD`);
      }
    });
  if (jsonLdScripts.length !== 1) fail(`${page.path} must expose one JSON-LD graph`);

  const graph = jsonLdScripts[0]?.["@graph"];
  if (!Array.isArray(graph)) fail(`${page.path} JSON-LD does not contain an @graph`);
  const types = graph.map((entity) => entity["@type"]);
  if (types.join(",") !== "WebSite,ProfilePage,Person,OfferCatalog") {
    fail(`${page.path} JSON-LD has unexpected entity types: ${types.join(",")}`);
  }
  const offerCatalog = graph.find((entity) => entity["@type"] === "OfferCatalog");
  if (!Array.isArray(offerCatalog?.itemListElement) || offerCatalog.itemListElement.length !== 5) {
    fail(`${page.path} OfferCatalog must contain the five visible services`);
  }
  if (graph.some((entity) => !String(entity["@id"] ?? "").startsWith("https://"))) {
    fail(`${page.path} JSON-LD contains a non-absolute @id`);
  }
}

async function main() {
  for (const page of pages) verifyPage(page, await fetchText(page.path));

  const robots = await fetchText("/robots.txt");
  for (const line of [
    "Allow: /",
    `Sitemap: ${productionUrl}/sitemap.xml`,
    `Host: ${productionUrl}`,
  ]) {
    if (!robots.includes(line)) fail(`robots.txt is missing ${line}`);
  }

  const sitemap = await fetchText("/sitemap.xml");
  for (const url of [`${productionUrl}/`, `${productionUrl}/en`]) {
    if (!sitemap.includes(url)) fail(`sitemap.xml is missing ${url}`);
  }
  if (/lastmod/i.test(sitemap)) fail("sitemap.xml contains an unverified lastModified value");

  console.log(`SEO verification passed for ${baseUrl}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
