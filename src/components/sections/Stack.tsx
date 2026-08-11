"use client";

import { useEffect, useRef, useState } from "react";
import {
  SiAngular,
  SiDocker,
  SiDotnet,
  SiFastapi,
  SiGoogle,
  SiGoogleappsscript,
  SiGooglesheets,
  SiGithubactions,
  SiJest,
  SiMake,
  SiMysql,
  SiN8n,
  SiNestjs,
  SiNextdotjs,
  SiNginx,
  SiNodedotjs,
  SiOpenjdk,
  SiPhp,
  SiPostgresql,
  SiPostman,
  SiPrisma,
  SiPython,
  SiRailway,
  SiReact,
  SiRedis,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVitest,
  SiVuedotjs,
  SiWhatsapp,
  type IconType,
} from "@icons-pack/react-simple-icons";
import RevealStagger from "../fx/RevealStagger";
import SectionPager from "../layout/SectionPager";
import { CORE_TECHS, SKILLS } from "../../lib/content";
import type { DenseSectionCopy } from "../../lib/i18n";
import {
  getPageCount,
  getStackPageSize,
  normalizePageIndex,
  pageItems,
} from "../../lib/sectionPagination";

const ICON_COLOR = "5FB8FF";
const ICONS: Record<string, IconType> = {
  angular: SiAngular,
  docker: SiDocker,
  dotnet: SiDotnet,
  fastapi: SiFastapi,
  google: SiGoogle,
  googleappsscript: SiGoogleappsscript,
  googlesheets: SiGooglesheets,
  githubactions: SiGithubactions,
  jest: SiJest,
  make: SiMake,
  mysql: SiMysql,
  n8n: SiN8n,
  nestjs: SiNestjs,
  nextdotjs: SiNextdotjs,
  nginx: SiNginx,
  nodedotjs: SiNodedotjs,
  openjdk: SiOpenjdk,
  php: SiPhp,
  postgresql: SiPostgresql,
  postman: SiPostman,
  prisma: SiPrisma,
  python: SiPython,
  railway: SiRailway,
  react: SiReact,
  redis: SiRedis,
  supabase: SiSupabase,
  tailwindcss: SiTailwindcss,
  typescript: SiTypescript,
  vercel: SiVercel,
  vitest: SiVitest,
  vuedotjs: SiVuedotjs,
  whatsapp: SiWhatsapp,
};

export default function Stack({
  index,
  copy,
  pager,
}: {
  index: number;
  copy: DenseSectionCopy["stack"];
  pager: DenseSectionCopy["pager"];
}) {
  const [viewportWidth, setViewportWidth] = useState(1440);
  const [page, setPage] = useState(0);
  const previousPageSize = useRef(getStackPageSize(viewportWidth));

  useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const pageSize = getStackPageSize(viewportWidth);

  useEffect(() => {
    const oldPageSize = previousPageSize.current;
    setPage((current) =>
      normalizePageIndex(current, oldPageSize, pageSize, SKILLS.length)
    );
    previousPageSize.current = pageSize;
  }, [pageSize]);

  const visibleSkills = pageItems(SKILLS, page, pageSize);
  const pageCount = getPageCount(SKILLS.length, pageSize);

  return (
    <section className="cx-section stack-section">
      <RevealStagger index={index} className="stack-section__shell">
        <header className="stack-section__header">
          <div className="cx-label mb-4">{copy.label}</div>
          <h2 className="m-0 font-display text-[clamp(20px,3.4vw,40px)] text-white">
            {copy.titleLead} <span className="text-sky">{copy.titleAccent}</span>
          </h2>
        </header>

        <div className="stack-section__grid">
          {visibleSkills.map((cat) => (
            <div
              key={cat.title}
              className="stack-section__card border border-blue/20 bg-panel p-5 shadow-pixel-sm transition-all duration-200 hover:border-sky/55 hover:shadow-[5px_5px_0_rgba(0,0,0,.45),0_0_26px_rgba(0,128,255,.18)]"
            >
              <div className="mb-4 font-display text-[10px] tracking-[.02em] text-sky">
                {cat.title}
              </div>
              <div className="flex flex-wrap gap-[7px]">
                {cat.items.map((item) => {
                  const core = CORE_TECHS.includes(item.label);
                  const Icon = item.icon ? ICONS[item.icon] : null;
                  return (
                    <span
                      key={item.label}
                      className="inline-flex items-center gap-[7px] px-[9px] py-[5px] font-mono text-[11px]"
                      style={{
                        color: core ? "#9FEFFF" : "rgba(255,255,255,.68)",
                        border: `1px solid ${core ? "rgba(0,255,255,.5)" : "rgba(255,255,255,.12)"}`,
                      }}
                    >
                      <span className="relative inline-flex size-[15px] flex-none items-center justify-center">
                        <span className="text-[10px] leading-none text-blue">▪</span>
                        {Icon && (
                          <Icon
                            aria-hidden
                            color={`#${ICON_COLOR}`}
                            size={15}
                            className="absolute inset-0 size-full"
                          />
                        )}
                      </span>
                      {item.label}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <SectionPager page={page} pageCount={pageCount} labels={pager} onPageChange={setPage} />
      </RevealStagger>
    </section>
  );
}
