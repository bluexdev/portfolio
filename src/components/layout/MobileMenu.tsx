"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTrack } from "./HorizontalTrack";
import type { Dict } from "../../lib/i18n";
import { portfolioTrack } from "../../lib/analytics";
import { localeSectionHref, type Locale } from "../../lib/portfolioConfig";

export default function MobileMenu({ hud, locale }: { hud: Dict["hud"]; locale: Locale }) {
  const { names, activeIdx, goTo, soundOn, toggleSound, playBlip, setNavigationLocked } = useTrack();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const nextLocale = locale === "en" ? "ES" : "EN";
  const nextHref = localeSectionHref(locale, names[activeIdx] ?? names[0] ?? "");
  const closeMenu = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    setNavigationLocked(true);
    dialogRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      setNavigationLocked(false);
      trigger?.focus();
    };
  }, [closeMenu, open, setNavigationLocked]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation-dialog"
        onClick={() => {
          portfolioTrack("Mobile Menu", { action: "open", locale });
          setOpen(true);
        }}
        className="pointer-events-auto absolute right-[clamp(18px,4vw,40px)] top-4 z-[40] border border-sky/50 bg-ink/70 px-[11px] py-[9px] font-display text-[9px] text-cyan nav:hidden"
      >
        {hud.menuLabel}
      </button>

      {open && (
        <div
          ref={dialogRef}
          id="mobile-navigation-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={hud.menuLabel}
          className="mobile-menu-dialog absolute inset-0 z-[75] flex flex-col items-center justify-center bg-ink/96"
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const dialog = dialogRef.current;
            if (!dialog) return;
            const focusable = Array.from(
              dialog.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")
            );
            if (focusable.length === 0) return;

            const currentIndex = focusable.indexOf(document.activeElement as HTMLElement);
            const nextIndex = event.shiftKey
              ? currentIndex <= 0
                ? focusable.length - 1
                : currentIndex - 1
              : currentIndex < 0 || currentIndex >= focusable.length - 1
                ? 0
                : currentIndex + 1;
            event.preventDefault();
            focusable[nextIndex]?.focus();
          }}
        >
          <button
            type="button"
            onClick={closeMenu}
            aria-label={hud.closeMenu}
            className="mobile-menu-dialog__close border border-sky/50 bg-transparent px-3 py-2.5 font-display text-xs text-cyan"
          >
            ✕
          </button>
          <div className="mobile-menu-dialog__nav">
            {names.map((label, idx) => (
              <button
                key={label}
                onClick={() => {
                  closeMenu();
                  playBlip("nav");
                  portfolioTrack("Mobile Nav Click", { section: label, locale });
                  goTo(idx);
                }}
                className="min-h-12 bg-transparent px-[22px] py-3.5 font-display text-[13px] tracking-[.05em] text-white/80 transition-colors hover:text-cyan"
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mobile-menu-dialog__actions flex gap-3">
            <button
              type="button"
              onClick={() => {
                portfolioTrack("Sound Toggle", { state: soundOn ? "off" : "on", locale });
                toggleSound();
              }}
              className="border border-white/16 px-4 py-3 font-mono text-xs text-white/65"
              aria-label={soundOn ? "Desactivar sonido" : "Activar sonido"}
            >
              {soundOn ? "🔊" : "🔇"}
            </button>
            <a
              href={nextHref}
              onClick={(event) => {
                event.preventDefault();
                portfolioTrack("Language Toggle", { to: nextLocale, locale });
                window.location.assign(nextHref);
              }}
              className="border border-white/16 px-4 py-3 font-mono text-xs text-white/65 no-underline"
            >
              {nextLocale}
            </a>
          </div>
        </div>
      )}
    </>
  );
}
