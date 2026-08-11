// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Blog, { type BlogCardPost } from "./Blog";
import Stack from "./Stack";

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
(globalThis as typeof globalThis & { React: typeof React }).React = React;

vi.mock("../fx/RevealStagger", () => ({
  default: ({ children, className }: React.PropsWithChildren<{ className?: string }>) => (
    <div className={className}>{children}</div>
  ),
}));
vi.mock("../layout/SectionPager", () => ({
  default: ({
    page,
    pageCount,
    labels,
    onPageChange,
  }: {
    page: number;
    pageCount: number;
    labels: typeof pager;
    onPageChange: (page: number) => void;
  }) =>
    pageCount > 1 ? (
      <nav>
        <button
          type="button"
          aria-label={labels.previous}
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
        />
        <span className="section-pager__status">
          {labels.status.replace("{current}", String(page + 1)).replace("{total}", String(pageCount))}
        </span>
        <button
          type="button"
          aria-label={labels.next}
          onClick={() => onPageChange(page + 1)}
          disabled={page === pageCount - 1}
        />
      </nav>
    ) : null,
}));
vi.mock("next/image", () => ({
  default: ({ alt }: { alt: string }) => <span role="img" aria-label={alt || undefined} />,
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const pager = {
  navigation: "Paginación de sección",
  previous: "Página anterior",
  next: "Página siguiente",
  status: "Página {current} de {total}",
};

const posts: BlogCardPost[] = [
  {
    slug: "post-1",
    glyph: "1",
    tag: "TEST",
    publishedAt: "2026.01.01",
    readingTime: "1 min",
    title: "Post 1",
    excerpt: "Excerpt 1",
  },
  {
    slug: "post-2",
    glyph: "2",
    tag: "TEST",
    publishedAt: "2026.01.02",
    readingTime: "2 min",
    title: "Post 2",
    excerpt: "Excerpt 2",
  },
  {
    slug: "post-3",
    glyph: "3",
    tag: "TEST",
    publishedAt: "2026.01.03",
    readingTime: "3 min",
    title: "Post 3",
    excerpt: "Excerpt 3",
  },
];

function resizeTo(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  window.dispatchEvent(new Event("resize"));
}

describe("dense section resize normalization", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    resizeTo(768);
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("keeps the first visible Stack category in view when resizing from tablet to mobile", async () => {
    await act(async () => {
      root.render(
        <Stack
          index={0}
          copy={{ label: "// STACK", titleLead: "EL", titleAccent: "ARSENAL" }}
          pager={pager}
        />
      );
    });

    await act(async () => {
      container.querySelector<HTMLButtonElement>("button[aria-label='Página siguiente']")!.click();
    });
    expect(container.querySelector(".stack-section__card")?.textContent).toContain("TESTING");

    await act(async () => resizeTo(390));

    expect(container.querySelector(".stack-section__card")?.textContent).toContain("TESTING");
    expect(container.querySelector(".section-pager__status")?.textContent).toBe("Página 3 de 5");
  });

  it("keeps the first visible Blog link in view when resizing from tablet to mobile", async () => {
    await act(async () => {
      root.render(
        <Blog
          index={0}
          posts={posts}
          copy={{
            label: "// BLOG",
            titleLead: "DEV",
            titleAccent: "_LOG",
            read: "LEER",
            back: "VOLVER",
            by: "por",
          }}
          pager={pager}
          locale="es"
        />
      );
    });

    await act(async () => {
      container.querySelector<HTMLButtonElement>("button[aria-label='Página siguiente']")!.click();
    });
    expect(container.querySelector<HTMLAnchorElement>(".blog-section__grid > a")?.href).toContain(
      "/blog/post-3"
    );

    await act(async () => resizeTo(390));

    expect(container.querySelector<HTMLAnchorElement>(".blog-section__grid > a")?.href).toContain(
      "/blog/post-3"
    );
    expect(container.querySelector(".section-pager__status")?.textContent).toBe("Página 3 de 3");
  });
});
