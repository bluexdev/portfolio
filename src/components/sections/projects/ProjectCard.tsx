"use client";

import Image from "next/image";
import type { Ref } from "react";
import PixelPreview from "@/components/fx/PixelPreview";
import { PROJECT_MEDIA } from "@/lib/projectCatalog";
import type { Project } from "@/lib/types";

export type ProjectCardProps = {
  project: Project;
  variant: "primary" | "secondary";
  detailLabel: string;
  detailTriggerRef?: Ref<HTMLButtonElement>;
  onOpenDetail: (trigger: HTMLButtonElement) => void;
};

export default function ProjectCard({
  project,
  variant,
  detailLabel,
  detailTriggerRef,
  onOpenDetail,
}: ProjectCardProps) {
  const media = PROJECT_MEDIA[project.id as keyof typeof PROJECT_MEDIA];
  const coverUrl = media?.cover ?? project.heroUrl;

  return (
    <article className={`projects-catalog__card projects-catalog__card--${variant}`}>
      <div className="projects-catalog__media">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={`${project.name} — ${project.tag}`}
            fill
            className="projects-catalog__image projects-catalog__cover-image"
            sizes="(max-width: 767px) 92vw, (max-width: 1279px) 56vw, 760px"
            loading="lazy"
          />
        ) : (
          <PixelPreview
            hue={project.hue}
            seed={project.seed}
            variant={project.previewVariant}
            className="projects-catalog__image projects-catalog__image--pixel"
          />
        )}
        <span className="projects-catalog__tag">{project.tag}</span>
        <span className="projects-catalog__status">{project.status}</span>
      </div>

      <div className="projects-catalog__card-body">
        <h3 className="projects-catalog__name">{project.name}</h3>
        <p className="projects-catalog__summary">{project.summary}</p>
        <div className="projects-catalog__stack">
          {project.stack.slice(0, 4).map((technology) => (
            <span key={technology} className="projects-catalog__chip">
              {technology}
            </span>
          ))}
        </div>
        <button
          ref={detailTriggerRef}
          type="button"
          className="projects-catalog__detail"
          data-project-detail-trigger={variant}
          onClick={(event) => onOpenDetail(event.currentTarget)}
        >
          {detailLabel}
        </button>
      </div>
    </article>
  );
}
