import { Geist, JetBrains_Mono, Press_Start_2P } from "next/font/google";
import PortfolioAnalytics from "@/components/analytics/PortfolioAnalytics";
import { buildProfileGraph } from "@/lib/seo";

const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press",
  display: "optional",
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildProfileGraph(language)) }}
        />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: ownerAnalyticsScript }}
        />
        {children}
        <PortfolioAnalytics
          locale={language}
          gtmId={process.env.NEXT_PUBLIC_GTM_ID}
          vercelAnalyticsEnabled={process.env.VERCEL === "1"}
        />
      </body>
    </html>
  );
}
