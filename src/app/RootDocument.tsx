import type { Metadata } from "next";
import { Geist, JetBrains_Mono, Press_Start_2P } from "next/font/google";
import PortfolioAnalytics from "@/components/analytics/PortfolioAnalytics";

const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jb",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const portfolioMetadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://carlxs.dev"),
  title: "CARLXSDEV — Carlos Alvarez Ponce · Full Stack Developer",
  description:
    "Portfolio de Carlos Alvarez Ponce (bluexdev). Full Stack Developer · Founder @ XBLUE · AI / Automation · Lima, PE.",
  keywords: ["Carlos Alvarez Ponce", "bluexdev", "full stack", "Next.js", "FastAPI", "Lima"],
  alternates: {
    canonical: "/",
    languages: {
      es: "/",
      en: "/en",
    },
  },
  openGraph: {
    title: "CARLXSDEV — Carlos Alvarez Ponce",
    description: "Full Stack Developer · Founder @ XBLUE · AI / Automation · Lima, PE.",
    url: "/",
    siteName: "CARLXSDEV",
    images: [{ url: "/og-carlxsdev-preview.png", width: 864, height: 504 }],
    locale: "es_PE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CARLXSDEV — Carlos Alvarez Ponce",
    description: "Full Stack Developer · Founder @ XBLUE · AI / Automation · Lima, PE.",
    images: ["/og-carlxsdev-preview.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon", sizes: "any" },
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: [{ url: "/favicon.ico", type: "image/x-icon", sizes: "any" }],
    apple: [{ url: "/favicon.png", type: "image/png", sizes: "512x512" }],
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Carlos Alvarez Ponce",
  alternateName: "CARLXSDEV",
  jobTitle: "Full Stack Developer",
  email: "mailto:carmm41@gmail.com",
  telephone: "+51938847564",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Lima",
    addressCountry: "PE",
  },
  url: "https://carlxs.dev",
  sameAs: ["https://github.com/bluexdev", "https://linkedin.com/in/carlos-alvarez-ponce"],
  knowsAbout: [
    "Next.js",
    "TypeScript",
    "Python",
    "FastAPI",
    "PostgreSQL",
    "Automation",
    "AI APIs",
  ],
};

const ownerAnalyticsScript = `
try {
  var params = new URLSearchParams(window.location.search);
  if (params.get("owner") === "0" || params.get("analytics") === "on") {
    window.localStorage.removeItem("cxd_analytics_owner");
    document.cookie = "cxd_analytics_owner=; Path=/; Max-Age=0; SameSite=Lax";
  } else if (params.get("owner") === "1" || params.get("analytics") === "off") {
    window.localStorage.setItem("cxd_analytics_owner", "1");
    document.cookie = "cxd_analytics_owner=1; Path=/; Max-Age=31536000; SameSite=Lax";
  }
} catch (_) {}
`;

export default function RootDocument({
  children,
  language,
}: Readonly<{
  children: React.ReactNode;
  language: "es" | "en";
}>) {
  return (
    <html lang={language}>
      <body className={`${pressStart.variable} ${jetbrains.variable} ${geist.variable} antialiased`}>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: ownerAnalyticsScript }}
        />
        {children}
        <PortfolioAnalytics />
      </body>
    </html>
  );
}
