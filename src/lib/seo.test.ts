import { describe, expect, it } from "vitest";
import type { Post } from "./types";
import {
  SITE_URL,
  buildHomeMetadata,
  buildPostSeo,
  buildProfileGraph,
  buildSitemap,
  hasEnglishPostTranslation,
} from "./seo";
import { getServices } from "./services";

const post: Post & { bodyEn: string[] } = {
  slug: "arquitectura-web",
  glyph: "▚",
  tag: "WEB",
  title: "Arquitectura web mantenible",
  titleEn: "Maintainable web architecture",
  excerpt: "Cómo construir productos web fáciles de mantener.",
  excerptEn: "How to build web products that stay maintainable.",
  publishedAt: "2026.08.10",
  readingTime: "5 MIN",
  body: ["Contenido completo en español."],
  bodyEn: ["Complete content in English."],
};

const untranslatedPost: Post = {
  ...post,
  slug: "sin-traduccion",
  titleEn: "English title only",
  excerptEn: "English excerpt only.",
  body: ["Este contenido solo existe en español."],
};
delete (untranslatedPost as Post & { bodyEn?: string[] }).bodyEn;

const blankStringBodyPost: Post = {
  ...post,
  slug: "blank-string-body",
  bodyEn: [" \n\t "],
};

const blankPortableTextBodyPost: Post = {
  ...post,
  slug: "blank-portable-text-body",
  bodyEn: [
    {
      _type: "block",
      children: [{ _type: "span", text: " \n\t ", marks: [] }],
      markDefs: [],
      style: "normal",
    },
  ],
};

describe("home SEO", () => {
  it("publishes distinct localized metadata with reciprocal absolute URLs", () => {
    const spanish = buildHomeMetadata("es");
    const english = buildHomeMetadata("en");

    expect(SITE_URL).toBe("https://carlxs.dev");
    expect(spanish).toMatchObject({
      title: "Carlos Alvarez Ponce | Desarrollador de software en Lima, Perú",
      description:
        "Desarrollo web, ecommerce, apps iOS y automatización con IA desde Lima, Perú, para empresas y equipos que trabajan en remoto.",
      alternates: {
        canonical: "https://carlxs.dev/",
        languages: {
          es: "https://carlxs.dev/",
          en: "https://carlxs.dev/en",
          "x-default": "https://carlxs.dev/",
        },
      },
      openGraph: {
        locale: "es_PE",
        alternateLocale: ["en_US"],
        url: "https://carlxs.dev/",
        images: [expect.objectContaining({ type: "image/png" })],
      },
    });
    expect(english).toMatchObject({
      title: "Carlos Alvarez Ponce | Remote Software Developer",
      description:
        "Remote software developer in Lima, Peru, building web products, ecommerce, iOS apps, and AI automation for international teams.",
      alternates: {
        canonical: "https://carlxs.dev/en",
        languages: {
          es: "https://carlxs.dev/",
          en: "https://carlxs.dev/en",
          "x-default": "https://carlxs.dev/",
        },
      },
      openGraph: {
        locale: "en_US",
        alternateLocale: ["es_PE"],
        url: "https://carlxs.dev/en",
      },
    });
    expect(String(spanish.description).length).toBeLessThanOrEqual(160);
    expect(String(english.description).length).toBeLessThanOrEqual(160);
  });
});

describe("post SEO", () => {
  it("localizes post copy and connects both static locale routes", () => {
    expect(buildPostSeo(post.slug, "es", post)).toMatchObject({
      title: "Arquitectura web mantenible | DEV_LOG · CARLXSDEV",
      description: "Cómo construir productos web fáciles de mantener.",
      alternates: {
        canonical: "https://carlxs.dev/blog/arquitectura-web",
        languages: {
          es: "https://carlxs.dev/blog/arquitectura-web",
          en: "https://carlxs.dev/en/blog/arquitectura-web",
          "x-default": "https://carlxs.dev/blog/arquitectura-web",
        },
      },
      openGraph: {
        locale: "es_PE",
        alternateLocale: ["en_US"],
        url: "https://carlxs.dev/blog/arquitectura-web",
      },
    });

    expect(buildPostSeo(post.slug, "en", post)).toMatchObject({
      title: "Maintainable web architecture | DEV_LOG · CARLXSDEV",
      description: "How to build web products that stay maintainable.",
      alternates: {
        canonical: "https://carlxs.dev/en/blog/arquitectura-web",
        languages: {
          es: "https://carlxs.dev/blog/arquitectura-web",
          en: "https://carlxs.dev/en/blog/arquitectura-web",
          "x-default": "https://carlxs.dev/blog/arquitectura-web",
        },
      },
      openGraph: {
        locale: "en_US",
        alternateLocale: ["es_PE"],
        url: "https://carlxs.dev/en/blog/arquitectura-web",
      },
    });
  });

  it("does not advertise an English alternate without a genuine localized body", () => {
    const metadata = buildPostSeo(untranslatedPost.slug, "es", untranslatedPost);

    expect(metadata).toMatchObject({
      alternates: {
        canonical: "https://carlxs.dev/blog/sin-traduccion",
        languages: {
          es: "https://carlxs.dev/blog/sin-traduccion",
          "x-default": "https://carlxs.dev/blog/sin-traduccion",
        },
      },
      openGraph: {
        locale: "es_PE",
        url: "https://carlxs.dev/blog/sin-traduccion",
      },
    });
    expect(metadata.alternates?.languages).not.toHaveProperty("en");
    expect(metadata.openGraph).not.toHaveProperty("alternateLocale");
    expect(() => buildPostSeo(untranslatedPost.slug, "en", untranslatedPost)).toThrow(
      "English translation incomplete"
    );
  });

  it.each([
    ["blank string", blankStringBodyPost],
    ["blank Portable Text span", blankPortableTextBodyPost],
  ])("rejects a %s as an English body", (_, fixture) => {
    expect(hasEnglishPostTranslation(fixture)).toBe(false);

    const spanishMetadata = buildPostSeo(fixture.slug, "es", fixture);
    expect(spanishMetadata.alternates?.languages).not.toHaveProperty("en");
    expect(spanishMetadata.openGraph).not.toHaveProperty("alternateLocale");
    expect(() => buildPostSeo(fixture.slug, "en", fixture)).toThrow(
      "English translation incomplete"
    );

    const sitemap = buildSitemap(
      [fixture.slug],
      hasEnglishPostTranslation(fixture) ? [fixture.slug] : []
    );
    expect(sitemap).toHaveLength(3);
    expect(sitemap.some((entry) => entry.url.includes("/en/blog/"))).toBe(false);
  });

  it("accepts meaningful text nested in a Portable Text span", () => {
    const translatedPortableTextPost: Post = {
      ...post,
      bodyEn: [
        {
          _type: "block",
          children: [{ _type: "span", text: "Meaningful English body.", marks: [] }],
          markDefs: [],
          style: "normal",
        },
      ],
    };

    expect(hasEnglishPostTranslation(translatedPortableTextPost)).toBe(true);
  });
});

describe("profile JSON-LD", () => {
  it("returns a localized graph with an OfferCatalog that exactly mirrors visible services", () => {
    const graph = buildProfileGraph("en");
    const entities = graph["@graph"];

    expect(entities).toHaveLength(4);
    expect(entities.map((entity) => entity["@type"])).toEqual([
      "WebSite",
      "ProfilePage",
      "Person",
      "OfferCatalog",
    ]);
    expect(entities).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          "@id": "https://carlxs.dev/#website",
          url: "https://carlxs.dev/",
        }),
        expect.objectContaining({
          "@id": "https://carlxs.dev/en#profile",
          url: "https://carlxs.dev/en",
          inLanguage: "en",
          mainEntity: { "@id": "https://carlxs.dev/#carlos-alvarez-ponce" },
        }),
        expect.objectContaining({
          "@id": "https://carlxs.dev/#carlos-alvarez-ponce",
          address: expect.objectContaining({
            addressLocality: "Lima",
            addressCountry: "PE",
          }),
          areaServed: expect.arrayContaining([
            expect.objectContaining({ name: "Lima, Peru" }),
            expect.objectContaining({ name: "Remote" }),
          ]),
        }),
      ])
    );

    const catalog = entities.find(({ "@type": type }) => type === "OfferCatalog") as
      | (typeof entities)[number]
      | undefined;
    expect(catalog).toMatchObject({
      "@id": "https://carlxs.dev/#services",
      name: "Software development services",
    });
    expect(catalog?.itemListElement).toEqual(
      getServices("en").map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          "@id": `https://carlxs.dev/#service-${service.id}`,
          name: service.title,
          description: service.summary,
          provider: { "@id": "https://carlxs.dev/#carlos-alvarez-ponce" },
        },
      }))
    );

    for (const entity of entities) {
      expect(entity["@id"]).toMatch(/^https:\/\//);
    }
  });
});

describe("sitemap", () => {
  it("builds reciprocal home and post entries without fabricated modification times", () => {
    const entries = buildSitemap(["arquitectura-web"], ["arquitectura-web"]);

    expect(entries).toEqual([
      {
        url: "https://carlxs.dev/",
        changeFrequency: "monthly",
        priority: 1,
        alternates: {
          languages: {
            es: "https://carlxs.dev/",
            en: "https://carlxs.dev/en",
            "x-default": "https://carlxs.dev/",
          },
        },
      },
      {
        url: "https://carlxs.dev/en",
        changeFrequency: "monthly",
        priority: 0.9,
        alternates: {
          languages: {
            es: "https://carlxs.dev/",
            en: "https://carlxs.dev/en",
            "x-default": "https://carlxs.dev/",
          },
        },
      },
      {
        url: "https://carlxs.dev/blog/arquitectura-web",
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: {
            es: "https://carlxs.dev/blog/arquitectura-web",
            en: "https://carlxs.dev/en/blog/arquitectura-web",
            "x-default": "https://carlxs.dev/blog/arquitectura-web",
          },
        },
      },
      {
        url: "https://carlxs.dev/en/blog/arquitectura-web",
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: {
          languages: {
            es: "https://carlxs.dev/blog/arquitectura-web",
            en: "https://carlxs.dev/en/blog/arquitectura-web",
            "x-default": "https://carlxs.dev/blog/arquitectura-web",
          },
        },
      },
    ]);
    expect(entries.every((entry) => !("lastModified" in entry))).toBe(true);
  });

  it("omits untranslated English post URLs and alternates", () => {
    expect(buildSitemap(["sin-traduccion"], [])).toEqual([
      expect.objectContaining({ url: "https://carlxs.dev/" }),
      expect.objectContaining({ url: "https://carlxs.dev/en" }),
      {
        url: "https://carlxs.dev/blog/sin-traduccion",
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: {
            es: "https://carlxs.dev/blog/sin-traduccion",
            "x-default": "https://carlxs.dev/blog/sin-traduccion",
          },
        },
      },
    ]);
  });
});
