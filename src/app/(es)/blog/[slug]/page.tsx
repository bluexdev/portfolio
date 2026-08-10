import type { Metadata } from "next";
import PostScreen, { buildPostMetadata } from "@/app/blog/[slug]/PostScreen";
import { getPostSlugs } from "@/lib/data";

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return buildPostMetadata(slug, "es");
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PostScreen slug={slug} locale="es" />;
}
