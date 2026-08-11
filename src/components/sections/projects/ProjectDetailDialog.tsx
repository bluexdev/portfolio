"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useTrack } from "@/components/layout/HorizontalTrack";
import { portfolioTrack } from "@/lib/analytics";
import { projectExternalLinks } from "@/lib/portfolioConfig";
import {
  formatProjectCatalogTemplate,
  getBlueProjectScreenAlts,
  getProjectDialogHeadingId,
  PROJECT_MEDIA,
  resolveProjectDialogTabIndex,
  type ProjectCatalogCopy,
} from "@/lib/projectCatalog";
import type { Project } from "@/lib/types";
import type { Locale } from "@/lib/portfolioConfig";
import {
  BlueProjectGalleryFrame,
  BlueProjectPair,
  blueProjectMediaStyles,
} from "./BlueProjectMedia";

export type ProjectDetailDialogProps = {
  project: Project | null;
  dict: ProjectCatalogCopy;
  locale: Locale;
  onClose: () => void;
};

export default function ProjectDetailDialog({
  project,
  dict,
  locale,
  onClose,
}: ProjectDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { setNavigationLocked } = useTrack();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!project || !dialog) return;

    if (!dialog.open) dialog.showModal();

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setNavigationLocked(true);

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousBodyOverflow;
      setNavigationLocked(false);
    };
  }, [project, setNavigationLocked]);

  const headingId = project ? getProjectDialogHeadingId(project.id) : undefined;
  const galleryUrls = project?.galleryUrls?.filter((url) => url.trim().length > 0) ?? [];

  return (
    <dialog
      ref={dialogRef}
      className="project-detail-dialog"
      aria-labelledby={headingId}
      aria-label={
        project
          ? formatProjectCatalogTemplate(dict.dialogLabelTemplate, { project: project.name })
          : undefined
      }
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;

        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusable = Array.from(
          dialog.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")
        ).filter((element) => element.getClientRects().length > 0);
        const nextIndex = resolveProjectDialogTabIndex({
          currentIndex: focusable.indexOf(document.activeElement as HTMLElement),
          focusableCount: focusable.length,
          shiftKey: event.shiftKey,
        });
        if (nextIndex < 0) return;

        event.preventDefault();
        focusable[nextIndex]?.focus();
      }}
    >
      {project ? (
        <>
          <header className="project-detail-dialog__header">
            <button
              type="button"
              className="project-detail-dialog__close"
              onClick={onClose}
              aria-label={dict.closeDetail}
              autoFocus
            >
              <span aria-hidden="true">×</span>
            </button>

            <div className="project-detail-dialog__heading-group">
              <p className="project-detail-dialog__meta">
                <span>{project.tag}</span>
                <span aria-hidden="true">·</span>
                <span>{project.status}</span>
              </p>
              <h2 id={headingId} className="project-detail-dialog__title">
                {project.name}
              </h2>
            </div>
          </header>

          <div className="project-detail-dialog__body">
            <div className="project-detail-dialog__hero">
              {project.id === "blue-ios" ? (
                <BlueProjectPair
                  sources={PROJECT_MEDIA["blue-ios"].card}
                  alts={getBlueProjectScreenAlts(project.name, dict.blueScreenLabels)}
                  detail
                />
              ) : project.heroUrl ? (
                <Image
                  src={project.heroUrl}
                  alt={project.name}
                  fill
                  className="project-detail-dialog__image"
                  sizes="(max-width: 639px) 100vw, min(1180px, calc(100vw - 48px))"
                  priority
                />
              ) : (
                <span className="project-detail-dialog__placeholder">
                  {dict.heroPlaceholder}
                </span>
              )}
            </div>

            <div className="project-detail-dialog__content">
              <div className="project-detail-dialog__main">
                <p className="project-detail-dialog__description">{project.longDesc}</p>

                {(project.visibleMetrics ?? []).length > 0 ? (
                  <section aria-labelledby={`${headingId}-metrics`}>
                    <h3 id={`${headingId}-metrics`} className="project-detail-dialog__section-title">
                      {dict.impactLabel}
                    </h3>
                    <dl className="project-detail-dialog__metrics">
                      {(project.visibleMetrics ?? []).map((metric) => (
                        <div key={metric.k} className="project-detail-dialog__metric">
                          <dt>{metric.k}</dt>
                          <dd>{metric.v}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                ) : null}

                <section aria-labelledby={`${headingId}-features`}>
                  <h3 id={`${headingId}-features`} className="project-detail-dialog__section-title">
                    {dict.features}
                  </h3>
                  <ul className="project-detail-dialog__features">
                    {project.features.map((feature) => (
                      <li key={feature}>
                        <span aria-hidden="true">▸</span>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <ul className="project-detail-dialog__stack" aria-label="Stack">
                  {project.stack.map((technology) => (
                    <li key={technology}>{technology}</li>
                  ))}
                </ul>

                {project.id === "blue-ios" ? (
                  <section
                    className="project-detail-dialog__walkthrough-section"
                    aria-labelledby={`${headingId}-walkthrough`}
                  >
                    <div className="project-detail-dialog__walkthrough-heading">
                      <div>
                        <h3
                          id={`${headingId}-walkthrough`}
                          className="project-detail-dialog__section-title"
                        >
                          {"// RECORRIDO BLUE iOS"}
                        </h3>
                        <p>ECOSISTEMA → VOZ → CONTINUIDAD</p>
                      </div>
                      <span>09s</span>
                    </div>
                    <div className="project-detail-dialog__walkthrough-frame">
                      <video
                        className="project-detail-dialog__walkthrough"
                        controls
                        playsInline
                        preload="metadata"
                        poster="/projects/blue-ios/cover-v3.webp"
                        aria-label={`${project.name} — recorrido visual`}
                      >
                        <source src="/projects/blue-ios/walkthrough.mp4" type="video/mp4" />
                      </video>
                    </div>
                  </section>
                ) : null}

                <div className="project-detail-dialog__actions">
                  {projectExternalLinks(project).map((link) => (
                    <a
                      key={link.kind}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`project-detail-dialog__action project-detail-dialog__action--${link.kind}`}
                      onClick={() =>
                        portfolioTrack("project_link_click", {
                          project: project.id,
                          link: link.kind,
                          locale,
                        })
                      }
                    >
                      {link.kind === "demo" ? dict.demo : dict.code}
                    </a>
                  ))}
                </div>
              </div>

              {galleryUrls.length > 0 ? (
                <section
                  className="project-detail-dialog__gallery-section"
                  aria-labelledby={`${headingId}-gallery`}
                >
                  <h3 id={`${headingId}-gallery`} className="project-detail-dialog__section-title">
                    {dict.gallery}
                  </h3>
                  <div className="project-detail-dialog__gallery">
                    {galleryUrls.map((url, index) => (
                      <div
                        key={`${url}-${index}`}
                        className={`project-detail-dialog__gallery-item${
                          project.id === "blue-ios" ? ` ${blueProjectMediaStyles.galleryItem}` : ""
                        }`}
                      >
                        {project.id === "blue-ios" ? (
                          <BlueProjectGalleryFrame
                            src={url}
                            alt={`${project.name} — ${dict.gallery} ${index + 1}`}
                          />
                        ) : (
                          <Image
                            src={url}
                            alt={`${project.name} — ${dict.gallery} ${index + 1}`}
                            fill
                            className="project-detail-dialog__image"
                            sizes="(max-width: 639px) 100vw, 380px"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

            </div>
          </div>
        </>
      ) : null}
    </dialog>
  );
}
