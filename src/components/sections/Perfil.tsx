"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import PixelAvatar from "@/components/fx/PixelAvatar";
import RevealStagger from "@/components/fx/RevealStagger";
import SectionPager from "@/components/layout/SectionPager";
import type { ViewportSectionCopy } from "@/lib/i18n";

export default function Perfil({
  index,
  photoUrl,
  copy,
  pager,
}: {
  index: number;
  photoUrl?: string | null;
  copy: ViewportSectionCopy["perfil"];
  pager: ViewportSectionCopy["pager"];
}) {
  const [mobile, setMobile] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <section className="cx-section profile-section">
      <RevealStagger index={index} className="profile-section__shell">
        <header className="profile-section__header">
          <div className="cx-label mb-[18px]">{copy.label}</div>
          <h2 className="mb-[26px] mt-0 font-display text-[clamp(20px,3.4vw,40px)] leading-normal text-white">
            {copy.title}
          </h2>
        </header>

        <div className="profile-section__body">
          {(!mobile || page === 0) && (
            <div className="profile-section__copy">
              <p className="mb-5 mt-0 text-[clamp(14px,1.4vw,18px)] leading-[1.85] text-white/72">
                {copy.p1}
              </p>
              {copy.p2 && (
                <p className="mb-7 mt-0 text-[clamp(14px,1.4vw,18px)] leading-[1.85] text-white/55">
                  {copy.p2}
                </p>
              )}
              <div className="flex flex-wrap gap-[9px]">
                {copy.competencies.map((c) => (
                  <span
                    key={c}
                    className="border border-blue/22 bg-blue/4 px-[11px] py-[7px] font-mono text-[11px] tracking-[.05em] text-white/55"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(!mobile || page === 1) && (
            <div className="profile-section__details">
              {photoUrl ? (
                <div className="flex size-[clamp(230px,24vw,320px)] items-center justify-center border border-sky/45 bg-panel-2 p-2 shadow-[0_0_32px_rgba(0,128,255,.25)]">
                  <Image
                    src={photoUrl}
                    alt={copy.photoAlt}
                    width={320}
                    height={320}
                    className="size-full object-contain [image-rendering:pixelated]"
                    priority
                  />
                </div>
              ) : (
                <div className="flex size-[clamp(230px,24vw,320px)] items-end justify-center overflow-hidden border border-sky/40 bg-panel-2 shadow-[0_0_28px_rgba(0,128,255,.25)]">
                  <PixelAvatar className="size-[88%] [filter:drop-shadow(0_0_10px_rgba(0,191,255,.25))]" />
                </div>
              )}
              <div className="grid w-full grid-cols-2 gap-4">
                {copy.stats.map((s) => (
                  <div
                    key={s.l}
                    className="border border-blue/22 bg-panel-2 px-[18px] py-[22px] shadow-pixel-sm"
                  >
                    <div className="mb-3 font-display text-[clamp(14px,2vw,22px)] leading-[1.3] text-sky [text-shadow:0_0_18px_rgba(0,191,255,.4)]">
                      {s.n}
                    </div>
                    <div className="font-mono text-[10px] leading-[1.6] tracking-[.1em] text-white/45">
                      {s.l}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {mobile && (
          <SectionPager page={page} pageCount={2} labels={pager} onPageChange={setPage} />
        )}
      </RevealStagger>
    </section>
  );
}
