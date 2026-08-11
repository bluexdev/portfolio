"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import AnalyticsLink from "../analytics/AnalyticsLink";
import RevealStagger from "../fx/RevealStagger";
import { useTrack } from "../layout/HorizontalTrack";
import type { ContactSectionCopy } from "../../lib/i18n";
import { whatsappUrl } from "../../lib/portfolioConfig";
import type { SiteSettings } from "../../lib/types";

const CTA_CLASS =
  "contact-section__cta border border-electric bg-transparent font-mono text-[11px] tracking-[.12em] text-sky no-underline transition-all duration-200 hover:border-cyan hover:text-cyan hover:shadow-[0_0_22px_rgba(0,255,255,.25)]";
const DIALOG_LINK_CLASS = "contact-dialog__value text-cyan no-underline hover:underline";

function validLinkedInUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "linkedin.com" || url.hostname.endsWith(".linkedin.com"));
  } catch {
    return false;
  }
}

export default function Contacto({
  index,
  settings,
  copy,
}: {
  index: number;
  settings: SiteSettings;
  copy: ContactSectionCopy;
}) {
  const year = new Date().getFullYear();
  const { setNavigationLocked } = useTrack();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsTriggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const dialogTitleId = useId();
  const waUrl = whatsappUrl(settings);
  const waDisplay = waUrl.replace("https://", "");
  const linkedInUrl = validLinkedInUrl(settings.linkedin) ? settings.linkedin : null;
  const closeDetails = useCallback(() => setDetailsOpen(false), []);

  useEffect(() => {
    if (!detailsOpen) return;
    const trigger = detailsTriggerRef.current;
    setNavigationLocked(true);
    dialogRef.current?.querySelector<HTMLElement>("[data-contact-close]")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeDetails();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      setNavigationLocked(false);
      trigger?.focus();
    };
  }, [closeDetails, detailsOpen, setNavigationLocked]);

  return (
    <section className="cx-section contact-section">
      <RevealStagger index={index} className="contact-section__shell">
        <header className="contact-section__header">
          <div className="cx-label">{copy.label}</div>
          <h2>
            {copy.titleLead}<span className="text-sky">{copy.titleAccent}</span>
          </h2>
        </header>

        <div className="contact-section__card">
          <div className="contact-section__availability">
            <span aria-hidden="true" />
            {settings.availabilityText}
          </div>

          <div className="contact-section__identity">
            <AnalyticsLink
              href={`mailto:${settings.email}`}
              event="Contact Link"
              eventProps={{ target: "email", place: "contact_summary" }}
            >
              {settings.email}
            </AnalyticsLink>
            <span>{settings.location}</span>
          </div>

          <div className="contact-section__ctas">
            <AnalyticsLink
              href={`mailto:${settings.email}`}
              event="Contact CTA"
              eventProps={{ target: "email", place: "contact" }}
              className="contact-section__cta contact-section__cta--primary"
            >
              {copy.write}
            </AnalyticsLink>
            <AnalyticsLink
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              event="Contact CTA"
              eventProps={{ target: "whatsapp", place: "contact" }}
              className="contact-section__cta contact-section__cta--whatsapp"
            >
              {copy.whatsapp}
            </AnalyticsLink>
            {linkedInUrl && (
              <AnalyticsLink
                href={linkedInUrl}
                target="_blank"
                rel="noreferrer"
                event="External Link"
                eventProps={{ target: "linkedin", place: "contact" }}
                className={CTA_CLASS}
              >
                {copy.linkedin}
              </AnalyticsLink>
            )}
            <AnalyticsLink
              href={settings.github}
              target="_blank"
              rel="noreferrer"
              event="External Link"
              eventProps={{ target: "github", place: "contact" }}
              className={CTA_CLASS}
            >
              {copy.github}
            </AnalyticsLink>
          </div>

          <button
            ref={detailsTriggerRef}
            type="button"
            className="contact-section__details-trigger"
            aria-haspopup="dialog"
            onClick={() => setDetailsOpen(true)}
          >
            {copy.details}
          </button>
        </div>

        <footer className="contact-section__footer">
          © {year} {copy.footer}
        </footer>
      </RevealStagger>

      {detailsOpen && createPortal(
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={dialogTitleId}
          className="contact-dialog"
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
          <div className="contact-dialog__panel">
            <header className="contact-dialog__header">
              <div>
                <span className="contact-dialog__prompt">carlos@contact.sh $ cat</span>
                <h3 id={dialogTitleId}>{copy.detailsTitle}</h3>
              </div>
              <button
                type="button"
                data-contact-close
                aria-label={copy.closeDetails}
                className="contact-dialog__close"
                onClick={closeDetails}
              >
                ✕
              </button>
            </header>

            <div className="contact-dialog__json">
              <span>{"{"}</span>
              <div className="contact-dialog__row">
                <span>&quot;email&quot;:</span>
                <AnalyticsLink href={`mailto:${settings.email}`} event="Contact Link" eventProps={{ target: "email", place: "dialog" }} className={DIALOG_LINK_CLASS}>
                  &quot;{settings.email}&quot;
                </AnalyticsLink>
                <span>,</span>
              </div>
              <div className="contact-dialog__row">
                <span>&quot;phone&quot;:</span>
                <AnalyticsLink href={waUrl} target="_blank" rel="noreferrer" event="Contact Link" eventProps={{ target: "whatsapp", place: "dialog_phone" }} className={DIALOG_LINK_CLASS}>
                  &quot;{settings.phoneDisplay}&quot;
                </AnalyticsLink>
                <span>,</span>
              </div>
              {linkedInUrl && (
                <div className="contact-dialog__row">
                  <span>&quot;linkedin&quot;:</span>
                  <AnalyticsLink href={linkedInUrl} target="_blank" rel="noreferrer" event="External Link" eventProps={{ target: "linkedin", place: "dialog" }} className={DIALOG_LINK_CLASS}>
                    &quot;{linkedInUrl}&quot;
                  </AnalyticsLink>
                  <span>,</span>
                </div>
              )}
              <div className="contact-dialog__row">
                <span>&quot;github&quot;:</span>
                <AnalyticsLink href={settings.github} target="_blank" rel="noreferrer" event="External Link" eventProps={{ target: "github", place: "dialog" }} className={DIALOG_LINK_CLASS}>
                  &quot;{settings.github}&quot;
                </AnalyticsLink>
                <span>,</span>
              </div>
              <div className="contact-dialog__row">
                <span>&quot;whatsapp&quot;:</span>
                <AnalyticsLink href={waUrl} target="_blank" rel="noreferrer" event="Contact Link" eventProps={{ target: "whatsapp", place: "dialog_url" }} className={DIALOG_LINK_CLASS}>
                  &quot;{waDisplay}&quot;
                </AnalyticsLink>
                <span>,</span>
              </div>
              <div className="contact-dialog__row">
                <span>&quot;location&quot;:</span>
                <span className="contact-dialog__value text-sky">&quot;{settings.location}&quot;</span>
              </div>
              <span>{"}"}</span>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
