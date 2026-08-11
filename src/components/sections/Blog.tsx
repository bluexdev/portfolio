"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import RevealStagger from "../fx/RevealStagger";
import SectionPager from "../layout/SectionPager";
import type { DenseSectionCopy } from "../../lib/i18n";
import type { Locale } from "../../lib/portfolioConfig";
import {
  getBlogPageSize,
  getPageCount,
  normalizePageIndex,
  pageItems,
} from "../../lib/sectionPagination";
import type { Post } from "../../lib/types";

export type BlogCardPost = Pick<
  Post,
  "slug" | "glyph" | "tag" | "publishedAt" | "readingTime" | "title" | "excerpt" | "coverUrl"
>;

export default function Blog({
  index,
  posts,
  copy,
  pager,
  locale,
}: {
  index: number;
  posts: BlogCardPost[];
  copy: DenseSectionCopy["blog"];
  pager: DenseSectionCopy["pager"];
  locale: Locale;
}) {
  const prefix = locale === "en" ? "/en" : "";
  const [viewportWidth, setViewportWidth] = useState(1440);
  const [page, setPage] = useState(0);
  const previousPageSize = useRef(getBlogPageSize(viewportWidth));

  useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const pageSize = getBlogPageSize(viewportWidth);

  useEffect(() => {
    const oldPageSize = previousPageSize.current;
    setPage((current) =>
      normalizePageIndex(current, oldPageSize, pageSize, posts.length)
    );
    previousPageSize.current = pageSize;
  }, [pageSize, posts.length]);

  const visiblePosts = pageItems(posts, page, pageSize);
  const pageCount = getPageCount(posts.length, pageSize);

  return (
    <section className="cx-section blog-section">
      <RevealStagger index={index} className="blog-section__shell">
        <header className="blog-section__header">
          <div className="cx-label mb-4">{copy.label}</div>
          <h2 className="m-0 font-display text-[clamp(20px,3.4vw,40px)] text-white">
            {copy.titleLead}<span className="text-sky">{copy.titleAccent}</span>
          </h2>
        </header>

        <div className="blog-section__grid">
          {visiblePosts.map((post) => (
            <Link
              key={post.slug}
              href={`${prefix}/blog/${post.slug}`}
              className="flex cursor-pointer flex-col overflow-hidden border border-blue/20 bg-panel no-underline shadow-pixel transition-all duration-200 hover:border-sky/55 hover:shadow-[6px_6px_0_rgba(0,0,0,.5),0_0_28px_rgba(0,128,255,.18)]"
            >
              <div className="relative h-[150px] border-b border-blue/20 bg-panel-2">
                {post.coverUrl ? (
                  <Image
                    src={post.coverUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="380px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[42px] text-cyan/85">
                    {post.glyph}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-[18px] flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[.1em] text-white/55">
                  <span className="bg-sky px-[7px] py-[3px] font-bold text-ink">{post.tag}</span>
                  <span>{post.publishedAt}</span>
                  <span>·</span>
                  <span>{post.readingTime}</span>
                </div>
                <h3 className="mb-4 mt-0 font-display text-xs leading-[1.7] text-white">
                  {post.title}
                </h3>
                <p className="mb-[22px] mt-0 flex-1 text-sm leading-[1.75] text-white/58">
                  {post.excerpt}
                </p>
                <div className="font-mono text-[11px] tracking-[.14em] text-cyan">
                  {copy.read}
                </div>
              </div>
            </Link>
          ))}
        </div>
        <SectionPager page={page} pageCount={pageCount} labels={pager} onPageChange={setPage} />
      </RevealStagger>
    </section>
  );
}
