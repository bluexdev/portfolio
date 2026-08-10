import type { Metadata } from "next";
import RootDocument, { portfolioMetadata } from "@/app/RootDocument";
import "../globals.css";

export const metadata: Metadata = portfolioMetadata;

export default function SpanishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument language="es">{children}</RootDocument>;
}
