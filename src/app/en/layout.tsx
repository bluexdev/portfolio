import type { Metadata } from "next";
import RootDocument, { portfolioMetadata } from "@/app/RootDocument";
import "../globals.css";

export const metadata: Metadata = portfolioMetadata;

export default function EnglishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument language="en">{children}</RootDocument>;
}
