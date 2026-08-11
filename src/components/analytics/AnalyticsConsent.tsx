"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ANALYTICS_CONSENT_EVENT,
  readAnalyticsConsent,
  writeAnalyticsConsent,
  type AnalyticsConsent as ConsentValue,
} from "../../lib/analyticsConsent";
import type { Locale } from "../../lib/portfolioConfig";

const COPY = {
  es: {
    title: "Privacidad y analítica",
    body: "Usamos Google Tag Manager solo si lo autorizas para entender qué secciones y proyectos resultan útiles. No enviamos tus datos de contacto ni mensajes.",
    reject: "Rechazar",
    accept: "Aceptar",
    preferences: "Preferencias de analítica",
  },
  en: {
    title: "Privacy and analytics",
    body: "We use Google Tag Manager only with your permission to understand which sections and projects are useful. We never send contact details or messages.",
    reject: "Reject",
    accept: "Accept",
    preferences: "Analytics preferences",
  },
} as const;

const FOCUSABLE =
  "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

export default function AnalyticsConsent({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const [consent, setConsent] = useState<ConsentValue>("unset");
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const preferencesRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restorePreferencesRef = useRef(false);

  useEffect(() => {
    const stored = readAnalyticsConsent();
    setConsent(stored);
    setOpen(stored === "unset");
    setReady(true);

    const onConsent = (event: Event) => {
      const next = (event as CustomEvent<ConsentValue>).detail;
      setConsent(next);
      if (next === "unset") setOpen(true);
    };
    window.addEventListener(ANALYTICS_CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, onConsent);
  }, []);

  useLayoutEffect(() => {
    if (open) titleRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (consent === "unset") return;
        event.preventDefault();
        setOpen(false);
        if (restorePreferencesRef.current) {
          preferencesRef.current?.focus();
        }
        return;
      }

      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const current = items.indexOf(document.activeElement as HTMLElement);
      const next = event.shiftKey
        ? current <= 0
          ? items.length - 1
          : current - 1
        : current < 0 || current === items.length - 1
          ? 0
          : current + 1;
      event.preventDefault();
      items[next]?.focus();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [consent, open]);

  const choose = (value: Exclude<ConsentValue, "unset">) => {
    const persisted = writeAnalyticsConsent(value);
    setConsent(persisted);
    setOpen(persisted === "unset");
    if (persisted !== "unset") preferencesRef.current?.focus();
  };

  if (!ready) return null;

  return (
    <>
      {open && (
        <div className="analytics-consent" role="presentation">
          <div
            ref={dialogRef}
            className="analytics-consent__dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="analytics-consent-title"
            aria-describedby="analytics-consent-description"
          >
            <div className="cx-label">{"// GTM_CONSENT"}</div>
            <h2
              ref={titleRef}
              id="analytics-consent-title"
              data-consent-title
              tabIndex={-1}
            >
              {copy.title}
            </h2>
            <p id="analytics-consent-description">{copy.body}</p>
            <div className="analytics-consent__actions">
              <button
                type="button"
                className="analytics-consent__choice"
                onClick={() => choose("denied")}
              >
                {copy.reject}
              </button>
              <button
                type="button"
                className="analytics-consent__choice"
                onClick={() => choose("granted")}
              >
                {copy.accept}
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        ref={preferencesRef}
        type="button"
        className="analytics-consent__preferences"
        aria-expanded={open}
        onClick={() => {
          restorePreferencesRef.current = true;
          setOpen(true);
        }}
      >
        {copy.preferences}
      </button>
    </>
  );
}
