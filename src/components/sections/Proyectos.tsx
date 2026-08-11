import ProjectCatalog from "./projects/ProjectCatalog";
import type { Dict } from "@/lib/i18n";
import { createProjectCatalogCopy } from "@/lib/projectCatalog";
import type { Project } from "@/lib/types";
import type { Locale } from "@/lib/portfolioConfig";

export default function Proyectos({
  projects,
  dict,
  locale,
}: {
  projects: Project[];
  dict: Dict;
  locale: Locale;
}) {
  return (
    <section
      id={locale === "es" ? "proyectos" : "projects"}
      className="projects-section h-screen w-screen flex-none"
      aria-labelledby="projects-title"
    >
      <header className="projects-section__intro">
        <div className="cx-label">{dict.proyectos.label}</div>
        <h2 id="projects-title">{dict.proyectos.title}</h2>
        <p>{dict.proyectos.intro}</p>
      </header>
      <ProjectCatalog projects={projects} dict={createProjectCatalogCopy(dict.proyectos)} locale={locale} />
    </section>
  );
}
