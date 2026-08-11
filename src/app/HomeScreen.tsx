import HorizontalTrack from "@/components/layout/HorizontalTrack";
import Arcade from "@/components/sections/Arcade";
import Blog from "@/components/sections/Blog";
import Contacto from "@/components/sections/Contacto";
import Hero from "@/components/sections/Hero";
import Perfil from "@/components/sections/Perfil";
import Proyectos from "@/components/sections/Proyectos";
import Servicios, { type ServiceEvidence } from "@/components/sections/Servicios";
import Stack from "@/components/sections/Stack";
import Trayecto from "@/components/sections/Trayecto";
import { getHomeData } from "@/lib/data";
import {
  getContactSectionCopy,
  getDenseSectionCopy,
  getDict,
  getServicesSectionCopy,
  getViewportSectionCopy,
} from "@/lib/i18n";
import {
  getVisibleSections,
  localizeHomeData,
  type Locale,
} from "@/lib/portfolioConfig";
import { getServices } from "@/lib/services";

export default async function HomeScreen({ locale }: { locale: Locale }) {
  const home = localizeHomeData(await getHomeData(), locale);
  const { projects, posts, experience, achievements, settings } = home;
  const dict = getDict(locale);
  const viewportCopy = getViewportSectionCopy(dict);
  const denseCopy = getDenseSectionCopy(dict);
  const contactCopy = getContactSectionCopy(dict);
  const servicesCopy = getServicesSectionCopy(dict);
  const services = getServices(locale);
  const serviceEvidence: ServiceEvidence[] = Array.from(
    new Set(services.flatMap((service) => service.projectIds))
  ).flatMap((id) => {
    const project = projects.find((candidate) => candidate.id === id);
    return project ? [{ id, name: project.name }] : [];
  });
  const names = getVisibleSections(settings, locale);
  const idx = (n: string) => names.indexOf(n);

  return (
    <HorizontalTrack
      names={names}
      locale={locale}
      hud={dict.hud}
      soundInitiallyEnabled={settings.soundEnabled}
    >
      <Hero dict={dict} />
      <Perfil
        index={idx(dict.names.perfil)}
        photoUrl={settings.photoUrl}
        copy={viewportCopy.perfil}
        pager={viewportCopy.pager}
      />
      {settings.showTrayecto && (
        <Trayecto
          index={idx(dict.names.trayecto)}
          experience={experience}
          achievements={achievements}
          copy={viewportCopy.trayecto}
          pager={viewportCopy.pager}
        />
      )}
      <Stack index={idx(dict.names.stack)} copy={denseCopy.stack} pager={denseCopy.pager} />
      <Servicios
        index={idx(dict.names.servicios)}
        locale={locale}
        services={services}
        evidence={serviceEvidence}
        settings={{ phone: settings.phone, email: settings.email }}
        projectSection={dict.names.proyectos}
        copy={servicesCopy.servicios}
        pager={servicesCopy.pager}
      />
      <Proyectos projects={projects} dict={dict} locale={locale} />
      <Arcade index={idx(dict.names.arcade)} dict={dict} />
      {settings.showBlog && (
        <Blog
          index={idx(dict.names.blog)}
          posts={posts.map(
            ({ slug, glyph, tag, publishedAt, readingTime, title, excerpt, coverUrl }) => ({
              slug,
              glyph,
              tag,
              publishedAt,
              readingTime,
              title,
              excerpt,
              coverUrl,
            })
          )}
          copy={denseCopy.blog}
          pager={denseCopy.pager}
          locale={locale}
        />
      )}
      <Contacto index={idx(dict.names.contacto)} locale={locale} settings={settings} copy={contactCopy} />
    </HorizontalTrack>
  );
}
