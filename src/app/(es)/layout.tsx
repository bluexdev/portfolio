import type { Metadata } from "next";
import RootDocument from "@/app/RootDocument";
import { buildHomeMetadata } from "@/lib/seo";
import "../globals.css";

export const metadata: Metadata = buildHomeMetadata("es");

export default function SpanishLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootDocument language="es">{children}</RootDocument>;
}
