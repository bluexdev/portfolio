import type { Metadata, MetadataRoute } from "next";
import { FALLBACK_SETTINGS } from "./content";
import type { Locale } from "./portfolioConfig";
import type { Post } from "./types";
import { getServices } from "./services";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://carlxs.dev").replace(
  /\/$/,
  ""
);

const PERSON_ID = `${SITE_URL}/#carlos-alvarez-ponce`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const HOME_URLS = {
  es: `${SITE_URL}/`,
  en: `${SITE_URL}/en`,
} as const;
const HOME_COPY = {
  es: {
    title: "Carlos Alvarez Ponce | Desarrollador de software en Lima, Perú",
    description:
      "Desarrollo web, ecommerce, apps iOS y automatización con IA desde Lima, Perú, para empresas y equipos que trabajan en remoto.",
    locale: "es_PE",
    alternateLocale: "en_US",
    language: "es",
    profileName: "Carlos Alvarez Ponce, desarrollador de software",
    jobTitle: "Desarrollador de software",
    remoteArea: "Trabajo remoto",
    limaArea: "Lima, Perú",
  },
  en: {
    title: "Carlos Alvarez Ponce | Remote Software Developer",
    description:
      "Remote software developer in Lima, Peru, building web products, ecommerce, iOS apps, and AI automation for international teams.",
    locale: "en_US",
    alternateLocale: "es_PE",
    language: "en",
    profileName: "Carlos Alvarez Ponce, remote software developer",
    jobTitle: "Software Developer",
    remoteArea: "Remote",
    limaArea: "Lima, Peru",
  },
} as const;

const SOCIAL_IMAGE = {
  url: `${SITE_URL}/og-carlxsdev-preview.png`,
  width: 864,
  height: 504,
  alt: "CARLXSDEV portfolio",
  type: "image/png",
};

const ICONS: Metadata["icons"] = {
  icon: [
    { url: "/favicon.ico", type: "image/x-icon", sizes: "any" },
    { url: "/favicon.png", type: "image/png", sizes: "512x512" },
  ],
  shortcut: [{ url: "/favicon.ico", type: "image/x-icon", sizes: "any" }],
  apple: [{ url: "/favicon.png", type: "image/png", sizes: "512x512" }],
};

function postUrls(slug: string) {
  return {
    es: `${SITE_URL}/blog/${slug}`,
    en: `${SITE_URL}/en/blog/${slug}`,
  };
}

function localizedAlternates(urls: { es: string; en: string }, locale: Locale) {
  return {
    canonical: urls[locale],
    languages: {
      es: urls.es,
      en: urls.en,
      "x-default": urls.es,
    },
  };
}

export function hasEnglishPostTranslation(
  post: Post
): post is Post & Required<Pick<Post, "titleEn" | "excerptEn" | "bodyEn">> {
  return Boolean(
    post.titleEn?.trim() &&
      post.excerptEn?.trim() &&
      post.bodyEn &&
      hasMeaningfulText(post.bodyEn)
  );
}

function hasMeaningfulText(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.some(hasMeaningfulText);
  if (!value || typeof value !== "object") return false;

  const portableTextNode = value as { text?: unknown; children?: unknown };
  return hasMeaningfulText(portableTextNode.text) || hasMeaningfulText(portableTextNode.children);
}

export function buildHomeMetadata(locale: Locale): Metadata {
  const copy = HOME_COPY[locale];

  return {
    metadataBase: new URL(SITE_URL),
    title: copy.title,
    description: copy.description,
    keywords:
      locale === "es"
        ? ["Carlos Alvarez Ponce", "desarrollador de software", "Lima", "Perú"]
        : ["Carlos Alvarez Ponce", "remote software developer", "Lima", "Peru"],
    alternates: localizedAlternates(HOME_URLS, locale),
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: HOME_URLS[locale],
      siteName: "CARLXSDEV",
      images: [SOCIAL_IMAGE],
      locale: copy.locale,
      alternateLocale: [copy.alternateLocale],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [SOCIAL_IMAGE.url],
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: ICONS,
  };
}

export function buildPostSeo(slug: string, locale: Locale, post: Post): Metadata {
  const copy = HOME_COPY[locale];
  const urls = postUrls(slug);
  const hasEnglish = hasEnglishPostTranslation(post);
  if (locale === "en" && !hasEnglish) {
    throw new Error("English translation incomplete");
  }
  const title = locale === "en" ? post.titleEn : post.title;
  const description = locale === "en" ? post.excerptEn : post.excerpt;
  const fullTitle = `${title} | DEV_LOG · CARLXSDEV`;
  const alternates = hasEnglish
    ? localizedAlternates(urls, locale)
    : {
        canonical: urls.es,
        languages: {
          es: urls.es,
          "x-default": urls.es,
        },
      };

  return {
    metadataBase: new URL(SITE_URL),
    title: fullTitle,
    description,
    alternates,
    openGraph: {
      title: fullTitle,
      description,
      url: urls[locale],
      siteName: "CARLXSDEV",
      images: [SOCIAL_IMAGE],
      locale: copy.locale,
      ...(hasEnglish ? { alternateLocale: [copy.alternateLocale] } : {}),
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [SOCIAL_IMAGE.url],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

type ProfileEntity = Record<string, unknown> & {
  "@id": string;
  "@type": "WebSite" | "ProfilePage" | "Person" | "OfferCatalog";
};

export type ProfileGraph = {
  "@context": "https://schema.org";
  "@graph": ProfileEntity[];
};

export function buildProfileGraph(locale: Locale): ProfileGraph {
  const copy = HOME_COPY[locale];
  const pageUrl = HOME_URLS[locale];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: HOME_URLS.es,
        name: "CARLXSDEV",
        inLanguage: ["es", "en"],
        publisher: { "@id": PERSON_ID },
      },
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profile`,
        url: pageUrl,
        name: copy.profileName,
        description: copy.description,
        inLanguage: copy.language,
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: { "@id": PERSON_ID },
      },
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: "Carlos Alvarez Ponce",
        alternateName: ["CARLXSDEV", "bluexdev"],
        jobTitle: copy.jobTitle,
        url: HOME_URLS.es,
        image: `${SITE_URL}/profile-image.png`,
        email: `mailto:${FALLBACK_SETTINGS.email}`,
        telephone: FALLBACK_SETTINGS.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Lima",
          addressCountry: "PE",
        },
        areaServed: [
          {
            "@type": "City",
            name: copy.limaArea,
            containedInPlace: {
              "@type": "Country",
              name: locale === "es" ? "Perú" : "Peru",
            },
          },
          {
            "@type": "Place",
            name: copy.remoteArea,
          },
        ],
        sameAs: [FALLBACK_SETTINGS.github, FALLBACK_SETTINGS.linkedin],
        knowsAbout: [
          "Web development",
          "Ecommerce",
          "Native iOS development",
          "AI automation",
          "APIs and integrations",
        ],
      },
      {
        "@type": "OfferCatalog",
        "@id": `${SITE_URL}/#services`,
        name:
          locale === "es"
            ? "Servicios de desarrollo de software"
            : "Software development services",
        itemListElement: getServices(locale).map((service) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            "@id": `${SITE_URL}/#service-${service.id}`,
            name: service.title,
            description: service.summary,
            provider: { "@id": PERSON_ID },
          },
        })),
      },
    ],
  };
}

function sitemapEntry(
  url: string,
  urls: { es: string; en: string },
  priority: number,
  hasEnglish = true
): MetadataRoute.Sitemap[number] {
  return {
    url,
    changeFrequency: "monthly",
    priority,
    alternates: {
      languages: {
        es: urls.es,
        ...(hasEnglish ? { en: urls.en } : {}),
        "x-default": urls.es,
      },
    },
  };
}

export function buildSitemap(
  slugs: readonly string[],
  englishSlugs: readonly string[] = []
): MetadataRoute.Sitemap {
  const englishSlugSet = new Set(englishSlugs);
  return [
    sitemapEntry(HOME_URLS.es, HOME_URLS, 1),
    sitemapEntry(HOME_URLS.en, HOME_URLS, 0.9),
    ...slugs.flatMap((slug) => {
      const urls = postUrls(slug);
      const hasEnglish = englishSlugSet.has(slug);
      return [
        sitemapEntry(urls.es, urls, 0.6, hasEnglish),
        ...(hasEnglish ? [sitemapEntry(urls.en, urls, 0.5)] : []),
      ];
    }),
  ];
}
