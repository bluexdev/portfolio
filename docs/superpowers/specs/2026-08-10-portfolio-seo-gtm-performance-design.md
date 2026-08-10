# Portfolio SEO, GTM, and performance design

**Date:** 2026-08-10  
**Owner:** Carlos Alvarez Ponce (`bluexdev`)  
**Status:** Approved design, pending implementation plan

## Goal

Turn `carlxs.dev` into a bilingual portfolio that attracts, in priority order:

1. employers and direct clients in Peru;
2. remote opportunities across Latin America;
3. international opportunities in Spanish or English.

The site must preserve the approved pixel-art experience while explaining the services Carlos actually provides, making contact paths measurable, and keeping the production experience fast and accessible.

## Success criteria

- Spanish and English pages have independent, accurate server-rendered metadata and document language.
- Search engines can discover canonical and alternate versions of home and blog pages.
- Visible content supports both hiring and freelance-service intent without keyword stuffing.
- Every service claim is supported by demonstrated portfolio work.
- WhatsApp is the primary direct-client conversion; email and LinkedIn are primary employer/recruiter conversions.
- GTM container `GTM-TLRRMCL` is environment-configured, consent-aware, and does not collect contact details as event properties.
- Existing Vercel Analytics continues working without duplicate application events.
- Production Lighthouse audits cover `/` and `/en` on mobile and desktop, targeting 100 in Performance, Accessibility, Best Practices, and SEO.
- Scores and Core Web Vitals are reported exactly as observed. A perfect score is a target, not a fabricated release claim.

## Content and information architecture

### Positioning

Spanish is the primary market version. It positions Carlos as a software developer in Lima, Peru, available for local and remote work. English targets remote international employers and clients. The brand name and existing visual voice remain intact.

The home-page hierarchy will state:

- who Carlos is;
- the outcomes and systems he builds;
- the services available;
- the portfolio evidence for those services;
- how to start a conversation.

### Services

Add one compact, responsive services section integrated into the current horizontal/vertical navigation model. It must not become a collection of thin landing pages. The initial service set is:

1. business websites and landing pages;
2. ecommerce and CMS implementations;
3. web systems, APIs, and integrations;
4. native iOS applications;
5. AI and business-process automation.

Each item includes a short outcome-oriented explanation, applicable technologies only where useful, links to relevant catalog projects, and a contextual contact action. Spanish and English copy must be natural translations rather than keyword substitutions.

No unsupported claims, fabricated clients, ratings, prices, or delivery guarantees are allowed.

### Contact hierarchy

- Direct-client service actions lead primarily to WhatsApp.
- Employer and recruiter actions offer email and LinkedIn prominently.
- GitHub remains available as technical evidence.
- All external contact actions are keyboard accessible, descriptive, and independently measurable.

## Technical SEO

### Route metadata

Define locale-specific metadata for Spanish and English rather than exporting one shared object. Each indexable route supplies:

- a unique, descriptive title and description;
- an absolute canonical URL;
- reciprocal `hreflang` entries for `es`, `en`, and `x-default` where appropriate;
- locale-correct Open Graph fields and alternate locales;
- Twitter card metadata;
- robots directives appropriate to public production pages.

Blog routes must derive metadata from their actual content and locale. Missing content follows the existing not-found behavior and must not generate misleading metadata.

### Crawl discovery

- Keep a production `robots.txt` generated through Next.js metadata routes.
- Generate an absolute bilingual sitemap with reciprocal language alternates for home and blog pages.
- Do not use the current build time as a false `lastModified` value. Use a known content modification date when available, otherwise omit it.
- Preserve static generation for `/`, `/en`, and blog pages.

### Structured data

Replace the single global `Person` object with locale-aware, absolute JSON-LD graphs that describe only visible, verifiable content. The graph may contain:

- `WebSite`;
- `ProfilePage` as the page entity;
- `Person` as the profile's main entity;
- a service/business entity and `OfferCatalog` only where the corresponding visible services are present.

Use stable `@id` values to connect entities. Include Lima/Peru, remote area served, GitHub, LinkedIn, skills, and contact information already intentionally public. Do not add review, rating, organization, or employment claims that cannot be verified.

### Assets and semantics

- Ensure one meaningful H1 per route and a logical heading hierarchy.
- Preserve descriptive image alternatives and explicit image dimensions.
- Validate favicon, Open Graph image MIME/type, image dimensions, and social preview output.
- Convert the remaining desktop QA screenshot with JPEG payload under a `.png` name to a true PNG as repository hygiene before final branch review.

## Measurement architecture

### Runtime configuration

Use `NEXT_PUBLIC_GTM_ID` for the container ID. The implementation must validate the `GTM-` shape and render no GTM script or iframe when the value is absent or invalid. Production will receive `GTM-TLRRMCL` through Vercel environment configuration; the ID is not a secret, but environment configuration keeps deployment targets explicit.

### Consent

Use basic consent behavior:

- Google tags do not load before a visitor grants analytics consent.
- A compact bilingual control offers accept and reject with equal clarity.
- The selection persists locally and can be changed later.
- The owner-exclusion mode overrides analytics collection.
- Rejecting analytics leaves the portfolio fully functional.

The implementation will expose a stable consent interface independent from GTM so a future consent-management platform can replace the UI without changing event producers.

### Data layer

Create one typed analytics boundary that can route an event to Vercel Analytics and, when eligible, to `window.dataLayer`. Event names and properties must be stable and low-cardinality.

Initial events:

- `portfolio_view` — locale and entry route;
- `section_view` — semantic section identifier and locale;
- `project_open` — project slug, category, and locale;
- `project_link_click` — project slug, link kind, and locale;
- `service_cta_click` — service identifier, channel, placement, and locale;
- `contact_click` — channel, placement, and locale;
- `language_change` — source and target locale.

Never send email addresses, phone numbers, message contents, full external URLs, names entered by a visitor, or other personal data as event properties.

### Google Analytics 4

GTM is the delivery container, not the reporting product. Vercel Analytics remains the immediate reporting source. A future GA4 measurement ID can be configured inside the published GTM container without another application deployment. GTM Preview/Tag Assistant must verify the container before publication.

## Performance design

### Principles

- Preserve the approved design and interactions; optimize delivery and execution.
- Keep the initial route statically generated.
- Do not preload offscreen catalog media.
- Avoid adding a general client-side state library for consent or analytics.
- Load GTM only after consent and outside the critical rendering path.
- Keep consent UI and analytics adapters small and independently testable.

### Audit loop

Run production builds, not development mode. Audit `/` and `/en` under consistent mobile and desktop profiles. Use Lighthouse from an official supported interface and record tool/browser versions, throttling profile, route, and run count.

For each route/profile:

1. establish a baseline;
2. inspect failing audits and trace evidence;
3. implement the smallest relevant correction;
4. repeat until no justified in-scope improvement remains;
5. run multiple final measurements to expose variability.

The target is 100 in Performance, Accessibility, Best Practices, and SEO. Real user experience and Core Web Vitals take precedence over gaming a lab score. Any remaining variance or external limitation is reported explicitly.

### Likely optimization areas

The audit, rather than assumptions, determines the actual changes. Expected inspection areas include:

- LCP element and boot-screen timing;
- font files, weights, and render strategy;
- initial JavaScript and hydration cost;
- image format, sizing, decoding, and responsive sources;
- animation work under normal and reduced-motion preferences;
- layout shifts and fixed HUD elements;
- third-party script cost after consent;
- cache and compression headers in the deployed environment.

## Testing and verification

### Automated checks

- metadata builders return correct ES/EN canonical, alternate, Open Graph, and robots values;
- initial production HTML exposes correct `lang`, title, description, canonical, alternates, and JSON-LD without requiring JavaScript;
- sitemap and robots outputs contain only valid absolute production URLs;
- JSON-LD is valid JSON, uses absolute identifiers, and matches visible content;
- GTM renders only for a valid configured ID and eligible consent state;
- consent accept, reject, persistence, reset, and owner override work;
- analytics events use allow-listed names/properties and exclude personal data;
- existing catalog, dialog, responsive, lint, type, and build gates remain green.

### Browser journeys

Verify Spanish and English on representative mobile and desktop viewports:

- navigate through the complete portfolio;
- find services and open supporting projects;
- initiate WhatsApp, email, LinkedIn, and GitHub actions without completing an external message;
- operate consent entirely by keyboard;
- confirm reject causes no GTM request;
- confirm accept loads one container and pushes expected events once;
- validate language navigation, focus, reduced motion, zoom, and absence of console errors.

### External verification

- Lighthouse reports for all four route/profile combinations;
- Rich Results Test or equivalent validation for supported Google structured data;
- schema.org validation for the broader graph;
- GTM Preview/Tag Assistant after the container has a published configuration;
- PageSpeed Insights and field Core Web Vitals after production deployment, acknowledging that field data requires real traffic and time.

## Rollout

1. Implement and verify locally with GTM disabled by default.
2. Add `NEXT_PUBLIC_GTM_ID=GTM-TLRRMCL` to preview and production environments.
3. Create and test the consent-aware GTM configuration; add GA4 later when its property exists.
4. Deploy a preview and repeat functional, SEO, GTM, and Lighthouse verification.
5. Publish only after the preview gates pass.
6. Verify production URLs, container loading, sitemap, robots, metadata, and contact conversions.

No GitHub push or production deployment occurs until implementation, review, and verification are complete.

## Out of scope

- Fabricated keyword-targeted city pages.
- Paid advertising campaigns.
- Google Search Console ownership or GA4 property creation on the user's behalf unless separately requested and authorized.
- Guaranteed search ranking, traffic volume, or Lighthouse stability across arbitrary hardware.
- Replacing Sanity or expanding the current blog editorial workflow.
