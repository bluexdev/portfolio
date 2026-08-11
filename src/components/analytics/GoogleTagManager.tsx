"use client";

import { useEffect, useState } from "react";
import { isOwnerVisit } from "../../lib/analytics";
import {
  ANALYTICS_CONSENT_EVENT,
  canLoadGoogleTagManager,
  readAnalyticsConsent,
  type AnalyticsConsent,
} from "../../lib/analyticsConsent";

const SCRIPT_ID = "cxd-gtm-script";

export default function GoogleTagManager({ gtmId }: { gtmId?: string }) {
  const [consent, setConsent] = useState<AnalyticsConsent>("unset");
  const [owner, setOwner] = useState(false);

  useEffect(() => {
    setConsent(readAnalyticsConsent());
    setOwner(isOwnerVisit());

    const onConsent = (event: Event) => {
      setConsent((event as CustomEvent<AnalyticsConsent>).detail);
      setOwner(isOwnerVisit());
    };
    window.addEventListener(ANALYTICS_CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, onConsent);
  }, []);

  const eligible = canLoadGoogleTagManager(gtmId, consent, owner);

  useEffect(() => {
    const current = document.getElementById(SCRIPT_ID);
    if (!eligible) {
      current?.remove();
      return;
    }

    if (current) return;
    window.dataLayer = window.dataLayer ?? [];
    if (!window.dataLayer.some((entry) => entry.event === "gtm.js")) {
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    }

    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
    document.head.appendChild(script);
  }, [eligible, gtmId]);

  if (!eligible) return null;

  return (
    <noscript
      dangerouslySetInnerHTML={{
        __html: `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" title="Google Tag Manager" style="display:none;visibility:hidden"></iframe>`,
      }}
    />
  );
}
