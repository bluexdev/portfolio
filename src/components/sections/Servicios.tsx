"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AnalyticsLink from "../analytics/AnalyticsLink";
import RevealStagger from "../fx/RevealStagger";
import { useTrack } from "../layout/HorizontalTrack";
import SectionPager from "../layout/SectionPager";
import type { ServicesSectionCopy } from "../../lib/i18n";
import type { Locale } from "../../lib/portfolioConfig";
import {
  getPageCount,
  getServicesPageSize,
  normalizePageIndex,
  pageItems,
} from "../../lib/sectionPagination";
import {
  buildServiceContactHref,
  type ServiceDefinition,
  type ServiceProjectId,
} from "../../lib/services";

export type ServiceEvidence = { id: ServiceProjectId; name: string };

export default function Servicios({
  index,
  locale,
  services,
  evidence,
  settings,
  projectSection,
  copy,
  pager,
}: {
  index: number;
  locale: Locale;
  services: readonly ServiceDefinition[];
  evidence: readonly ServiceEvidence[];
  settings: { phone: string; email: string };
  projectSection: string;
  copy: ServicesSectionCopy["servicios"];
  pager: ServicesSectionCopy["pager"];
}) {
  const { goToSection, playBlip } = useTrack();
  const [viewportWidth, setViewportWidth] = useState(1440);
  const [page, setPage] = useState(0);
  const previousPageSize = useRef(getServicesPageSize(viewportWidth));

  useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const pageSize = getServicesPageSize(viewportWidth);

  useEffect(() => {
    const oldPageSize = previousPageSize.current;
    setPage((current) =>
      normalizePageIndex(current, oldPageSize, pageSize, services.length)
    );
    previousPageSize.current = pageSize;
  }, [pageSize, services.length]);

  const evidenceById = useMemo(
    () => new Map(evidence.map((project) => [project.id, project.name])),
    [evidence]
  );
  const visibleServices = pageItems(services, page, pageSize);
  const pageCount = getPageCount(services.length, pageSize);
  const projectsHash = `#${projectSection.toLocaleLowerCase(locale)}`;

  return (
    <section
      id={locale === "es" ? "servicios" : "services"}
      className="cx-section services-section"
      aria-labelledby="services-title"
    >
      <RevealStagger index={index} className="services-section__shell">
        <header className="services-section__header">
          <div>
            <div className="cx-label">{copy.label}</div>
            <h2 id="services-title">
              {copy.titleLead}
              <span>{copy.titleAccent}</span>
            </h2>
          </div>
          <p>{copy.intro}</p>
        </header>

        <div className="services-section__grid">
          {visibleServices.map((service) => {
            const serviceProjects = service.projectIds
              .map((id) => ({ id, name: evidenceById.get(id) }))
              .filter((project): project is ServiceEvidence => Boolean(project.name));
            const href = buildServiceContactHref(service, locale, settings);

            return (
              <article
                key={service.id}
                id={`service-${service.id}`}
                data-service-id={service.id}
                className="services-section__card"
              >
                <div className="services-section__number" aria-hidden="true">
                  {String(services.indexOf(service) + 1).padStart(2, "0")}
                </div>
                <h3>{service.title}</h3>
                <p className="services-section__summary">{service.summary}</p>

                <div className="services-section__evidence">
                  <span>{copy.evidence}</span>
                  <div>
                    {serviceProjects.map((project) => (
                      <a
                        key={project.id}
                        href={projectsHash}
                        className="services-section__evidence-link"
                        aria-label={`${copy.projectLink}: ${project.name}`}
                        onClick={(event) => {
                          event.preventDefault();
                          playBlip("nav");
                          goToSection(projectSection);
                        }}
                      >
                        {project.name}
                      </a>
                    ))}
                  </div>
                </div>

                <AnalyticsLink
                  href={href}
                  {...(service.primaryChannel === "whatsapp"
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                  event="service_cta_click"
                  eventProps={{
                    service: service.id,
                    channel: service.primaryChannel,
                    placement: "services",
                    locale,
                  }}
                  className="services-section__cta"
                >
                  {service.primaryChannel === "whatsapp" ? copy.whatsapp : copy.email}
                </AnalyticsLink>
              </article>
            );
          })}
        </div>

        <SectionPager page={page} pageCount={pageCount} labels={pager} onPageChange={setPage} />
      </RevealStagger>
    </section>
  );
}
