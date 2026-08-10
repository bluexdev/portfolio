import type { Metadata } from "next";
import RootDocument from "@/app/RootDocument";
import { buildHomeMetadata } from "@/lib/seo";
import "../globals.css";

export const metadata: Metadata = buildHomeMetadata("en");

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument language="en">{children}</RootDocument>;
}
