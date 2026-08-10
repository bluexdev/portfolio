# Portfolio SEO, GTM, and Performance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `carlxs.dev` a bilingual, measurable portfolio for Peruvian, Latin American, and international hiring and freelance-service intent while achieving the strongest verifiable Lighthouse results without degrading the approved experience.

**Architecture:** Pure locale-aware SEO builders feed two static root layouts and metadata routes. A compact services section consumes immutable bilingual definitions. One typed analytics boundary fans safe events to Vercel Analytics and, only after consent, to GTM's data layer; isolated client components own consent and GTM loading.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Vitest, Vercel Analytics, Google Tag Manager `GTM-TLRRMCL`, Lighthouse CLI, Agent Browser.

## Global Constraints

- Spanish targets Peru first and Latin America second; English targets international remote opportunities.
- Preserve static generation for `/`, `/en`, and blog routes.
- Preserve the approved pixel-art design, catalog, keyboard behavior, and responsive navigation.
- Show only services backed by real projects; no fabricated clients, ratings, prices, guarantees, or keyword-location pages.
- WhatsApp is primary for clients; email and LinkedIn are primary for employers/recruiters. LinkedIn must be visible.
- GTM uses `NEXT_PUBLIC_GTM_ID`; missing or invalid values render no Google resource.
- Google tags do not load before explicit analytics consent.
- Events never contain emails, phone numbers, message contents, visitor names, or unrestricted URLs.
- Owner mode suppresses Vercel application events and GTM.
- Target 100 in every Lighthouse category for `/` and `/en`, mobile and desktop; report observed results exactly.
- Add no runtime SEO, consent, analytics, or state dependency unless a failing audit proves it necessary.
- Every commit uses `bluexdev <50474521+bluexdev@users.noreply.github.com>`.
- Do not push or deploy until Tasks 1–6 and their reviews are clean.

## File map

- `src/lib/seo.ts`, `src/lib/seo.test.ts`: tested metadata, JSON-LD, sitemap, and alternate builders.
- `src/app/robots.ts`, `src/app/sitemap.ts`, locale layouts, `RootDocument.tsx`: Next.js SEO adapters.
- `src/lib/services.ts`, `src/lib/services.test.ts`, `Servicios.tsx`: bilingual service contract and UI.
- `src/lib/analyticsEvents.ts`, `src/lib/analyticsEvents.test.ts`: typed event allow-list and sanitization.
- `src/lib/analyticsConsent.ts`, its test, `AnalyticsConsent.tsx`, `GoogleTagManager.tsx`: consent and loader boundary.
- `scripts/verify-seo.mjs`, `scripts/run-lighthouse.mjs`: reproducible production verification.
- `docs/qa/2026-08-10-seo-gtm-performance-qa.md`: release evidence.

---

### Task 1: Locale-specific technical SEO

**Files:**
- Create: `src/lib/seo.ts`, `src/lib/seo.test.ts`, `src/app/robots.ts`, `scripts/verify-seo.mjs`
- Modify: `src/app/RootDocument.tsx`, `src/app/(es)/layout.tsx`, `src/app/en/layout.tsx`, `src/app/blog/[slug]/PostScreen.tsx`, `src/app/sitemap.ts`

**Interfaces:**
- Produces `SITE_URL`, `buildHomeMetadata(locale)`, `buildPostSeo(slug, locale, post)`, `buildProfileGraph(locale)`, and `buildSitemap(slugs)`.
- Consumes existing `Locale`, `Post`, verified public fallback contact constants, and data access functions without changing Sanity queries. The graph must not fetch Sanity from a root layout or make static routes request-dependent.

- [ ] **Step 1: Write RED contract tests.** Assert exact titles `Carlos Alvarez Ponce | Desarrollador de software en Lima, Perú` and `Carlos Alvarez Ponce | Remote Software Developer`; locale-specific descriptions; canonical `/` and `/en`; reciprocal `es`, `en`, `x-default`; OG locales; absolute JSON-LD IDs; Lima/Peru plus remote service area; and no fabricated current-time `lastModified`.
- [ ] **Step 2: Run `npm test -- src/lib/seo.test.ts`.** Expected: FAIL because `seo.ts` is absent.
- [ ] **Step 3: Implement builders.** Normalize `(NEXT_PUBLIC_SITE_URL ?? "https://carlxs.dev").replace(/\/$/, "")`. Use stable IDs `/#website`, `/#carlos-alvarez-ponce`, and locale page `#profile`. Task 1 emits only `WebSite`, `ProfilePage`, and `Person`; Task 2 adds services after they become visible. Spanish/English descriptions must naturally cover web, ecommerce, iOS, AI automation, Lima, and remote work within 160 characters.
- [ ] **Step 4: Wire adapters.** Each root layout exports its own metadata. Posts include localized canonical/alternates. `robots.ts` allows `/`, and emits the absolute sitemap and host. Root JSON-LD describes only visible verified content. Keep routes static.
- [ ] **Step 5: Add `verify-seo.mjs`.** Fetch `/`, `/en`, `/robots.txt`, `/sitemap.xml` from `VERIFY_BASE_URL` default `http://127.0.0.1:3110`; exit nonzero unless initial HTML has correct `lang`, title, description, canonical, reciprocal alternates, and valid JSON-LD.
- [ ] **Step 6: Run GREEN:** `npm test -- src/lib/seo.test.ts && npm run lint && npx tsc --noEmit && npm run build`.
- [ ] **Step 7: Commit:** `git -c user.name='bluexdev' -c user.email='50474521+bluexdev@users.noreply.github.com' commit -m 'feat: strengthen bilingual portfolio SEO'` with only Task 1 files staged.

### Task 2: Visible services and conversion hierarchy

**Files:**
- Create: `src/lib/services.ts`, `src/lib/services.test.ts`, `src/components/sections/Servicios.tsx`
- Modify: `src/lib/i18n.tsx`, `src/lib/portfolioConfig.ts`, `src/lib/portfolioConfig.test.ts`, `src/lib/seo.ts`, `src/lib/seo.test.ts`, `src/app/HomeScreen.tsx`, `src/components/sections/Hero.tsx`, `src/components/sections/Contacto.tsx`, `src/app/globals.css`

**Interfaces:**
- Produces `ServiceId`, `ServiceDefinition`, and `getServices(locale): readonly ServiceDefinition[]`.
- `ServiceDefinition` contains `id`, `title`, `summary`, `projectIds`, and `primaryChannel: "whatsapp" | "email"`.

- [ ] **Step 1: Write RED tests.** Both locales return exactly `business-web`, `ecommerce-cms`, `systems-apis`, `ios-apps`, `ai-automation`; every item has natural copy and known project IDs; Blue iOS supports iOS and BluJoy supports ecommerce.
- [ ] **Step 2: Run `npm test -- src/lib/services.test.ts src/lib/portfolioConfig.test.ts`.** Expected: FAIL because services and the section are absent.
- [ ] **Step 3: Implement verified copy.** Spanish titles: `Webs para empresas`, `Ecommerce y CMS`, `Sistemas, APIs e integraciones`, `Aplicaciones iOS`, `IA y automatización`; English is a natural equivalent, not keyword substitution.
- [ ] **Step 4: Mount `Servicios` between Stack and Projects.** Add `servicios` to dictionaries, visible section order, menu/index logic, and responsive CSS. Each service has project evidence plus a service-specific WhatsApp/email action. Touch targets are at least 44×44 and mobile has no nested horizontal rail.
- [ ] **Step 5: Extend structured data and visible positioning.** After the service section exists, add `/#services` and a locale-aware `OfferCatalog` that exactly mirrors the five rendered definitions. Keep `CARLXSDEV_` as H1; add a crawlable sentence naming software development, Lima/Peru, and remote availability; add a Services hero CTA. Render LinkedIn CTA unconditionally when its valid URL exists, ignoring the obsolete visibility flag while keeping the field readable for Sanity compatibility.
- [ ] **Step 6: Run GREEN:** `npm test && npm run lint && npx tsc --noEmit && npm run build`.
- [ ] **Step 7: Commit:** `feat: present software development services`, authored by bluexdev.

### Task 3: Typed analytics and data-layer events

**Files:**
- Create: `src/lib/analyticsEvents.ts`, `src/lib/analyticsEvents.test.ts`
- Modify: `src/lib/analytics.ts`, `AnalyticsLink.tsx`, `TrackView.tsx`, `GoButton.tsx`, `TopBar.tsx`, `MobileMenu.tsx`, `Contacto.tsx`, `Servicios.tsx`, `ProjectCatalog.tsx`, `ProjectDetailDialog.tsx`

**Interfaces:**
- Produces generic `portfolioTrack<N extends PortfolioEventName>(name: N, props: PortfolioEventMap[N])` and `pushDataLayer`.
- Event map is exact: `portfolio_view`, `section_view`, `project_open`, `project_link_click`, `service_cta_click`, `contact_click`, `language_change`.
- Common property types use `Locale`, `ProjectCategory`, `ServiceId`, `ContactChannel = "whatsapp" | "email" | "linkedin" | "github"`.

- [ ] **Step 1: Write RED tests.** Assert the event allow-list, exact required properties, normalized route allow-list, removal of `undefined`, and rejection of keys/values containing `email`, `phone`, `message`, `@`, `mailto:`, `wa.me/`, or unrestricted URLs.
- [ ] **Step 2: Run `npm test -- src/lib/analyticsEvents.test.ts`.** Expected: FAIL because the module is absent.
- [ ] **Step 3: Implement one fan-out.** Owner check first; send identical sanitized data to Vercel `track` and, only with granted consent, `window.dataLayer.push({event: name, ...safeProps})`.
- [ ] **Step 4: Migrate producers.** Replace translated/legacy names such as `Contact CTA`, `External Link`, `Section Viewed`, `Hero CTA Click` with semantic snake-case contracts. Emit `portfolio_view` once per route and do not add engagement timers to GTM.
- [ ] **Step 5: Mutation check.** Make data-layer push run twice; verify the once-only test fails; restore and rerun `npm test && npm run lint && npx tsc --noEmit`.
- [ ] **Step 6: Commit:** `feat: add typed portfolio conversion events`, authored by bluexdev.

### Task 4: Consent-aware Google Tag Manager

**Files:**
- Create: `src/lib/analyticsConsent.ts`, `src/lib/analyticsConsent.test.ts`, `src/components/analytics/AnalyticsConsent.tsx`, `src/components/analytics/GoogleTagManager.tsx`, `.env.example`
- Modify: `src/components/analytics/PortfolioAnalytics.tsx`, `src/app/RootDocument.tsx`, `src/app/globals.css`

**Interfaces:**
- Produces `AnalyticsConsent = "granted" | "denied" | "unset"`, `readAnalyticsConsent`, `writeAnalyticsConsent`, `isValidGtmId`, and browser event `cxd:analytics-consent`.

- [ ] **Step 1: Write RED tests.** `GTM-TLRRMCL` is valid; `G-ABC`, whitespace, script fragments, empty/missing values are invalid. Cover accept, reject, persistence, reset, storage failure, and owner override.
- [ ] **Step 2: Run `npm test -- src/lib/analyticsConsent.test.ts`.** Expected: FAIL because the module is absent.
- [ ] **Step 3: Implement persistence.** Store only granted/denied under `cxd_analytics_consent_v1`; storage failure is unset; writes dispatch `cxd:analytics-consent`.
- [ ] **Step 4: Implement bilingual UI.** Compact fixed dialog for unset with heading, purpose, equal Accept/Reject discoverability, safe focus, keyboard operation, no implicit Escape grant, and a persistent preferences control.
- [ ] **Step 5: Implement loader.** Render no Google resource unless ID valid, consent granted, and owner false. Then load exactly one `https://www.googletagmanager.com/gtm.js?id=GTM-TLRRMCL` and matching noscript iframe; repeated state events cannot duplicate them.
- [ ] **Step 6: Add `.env.example`.** Include only `NEXT_PUBLIC_SITE_URL=https://carlxs.dev` and `NEXT_PUBLIC_GTM_ID=GTM-TLRRMCL`.
- [ ] **Step 7: Browser proof.** Reject yields zero Google requests; accept yields one container; reload honors choice; revoke blocks future eligibility; owner mode disables GTM/events.
- [ ] **Step 8: Run `npm test && npm run lint && npx tsc --noEmit && npm run build`; commit `feat: add consent-aware tag manager` as bluexdev.

### Task 5: Audit-driven Lighthouse optimization

**Files:**
- Create: `scripts/run-lighthouse.mjs`, `src/lib/performancePolicy.test.ts`
- Modify: `PortfolioAnalytics.tsx`, `BootScreen.tsx`, `HorizontalTrack.tsx`, `Hero.tsx`, `Scramble.tsx`; change `RootDocument.tsx`, `globals.css`, or another component only when trace evidence names it.
- Convert: `docs/qa/screenshots/projects-1440x900.png` to true PNG bytes.

**Baseline (Lighthouse CLI, `next start`, 2026-08-10):**

| Route/profile | Perf | A11y | Best | SEO |
|---|---:|---:|---:|---:|
| `/` mobile | 88 | 100 | 96 | 100 |
| `/en` mobile | 90 | 100 | 96 | 100 |
| `/` desktop | 100 | 100 | 96 | 100 |
| `/en` desktop | 100 | 100 | 96 | 100 |

Evidence: H1 LCP 3.0/2.8 s; ES TBT 310 ms with a 356 ms `HorizontalTrack` task; EN CLS 0.153 around hero; local Best Practices loss is the `/_vercel/insights/script.js` 404.

- [ ] **Step 1: Write RED performance-policy test.** Four result records must identify route/profile/category and fail below 1.0; never return an unexplained boolean.
- [ ] **Step 2: Add runner.** Audit `/` and `/en`, standard mobile and desktop, three runs each; store JSON outside tracked files by default; summarize median/minimum categories and FCP/LCP/TBT/CLS/Speed Index.
- [ ] **Step 3: Remove local analytics 404.** Server passes `enabled={process.env.VERCEL === "1"}`; local production renders no Vercel script, deployed Vercel does.
- [ ] **Step 4: Stabilize hero.** Full H1 remains in server HTML. Scramble uses a fixed-size inline box, starts after first paint, and disables for reduced motion. Reserve final copy/CTA geometry to eliminate locale/font CLS.
- [ ] **Step 5: Reduce critical work.** Boot animation may start only after initial hero paint and cannot replace/delay LCP. Load purely decorative PixelCursor and Konami after idle; keep functional track measurement synchronous. Confirm the chunk/long-task trace improves, otherwise revert.
- [ ] **Step 6: Iterate one audit at a time.** For every sub-100 result record audit ID, node/chunk/request, change, and delta. Revert non-improvements or accessibility/responsive regressions. Stop at all-100 medians or reviewer-accepted environmental evidence.
- [ ] **Step 7: Convert desktop screenshot mechanically; verify `file` says PNG and dimensions remain 1440×900.**
- [ ] **Step 8: Run `npm test && npm run lint && npx tsc --noEmit && npm run build && node scripts/run-lighthouse.mjs && git diff --check`; commit `perf: optimize portfolio experience` as bluexdev.

### Task 6: Full release QA

**Files:**
- Create: `docs/qa/2026-08-10-seo-gtm-performance-qa.md`
- Modify source only after reproducing a defect and adding a failing regression test.

- [ ] **Step 1: Clean gates.** Run tests, lint, typecheck, build, diff-check; record exact counts and static route table.
- [ ] **Step 2: SEO endpoints.** Run production plus `verify-seo.mjs`; inspect robots, sitemap, ES/EN canonical/alternates, JSON-LD, OG/favicon MIME, and one blog pair.
- [ ] **Step 3: Browser matrix.** At 390×844 and 1440×900 in both locales, navigate every section; exercise service/project/dialog/menu/language/contact actions without sending external messages. Verify keyboard, Escape, focus, 200% zoom, reduced motion, no overflow, no console errors.
- [ ] **Step 4: Analytics isolation.** Prove zero Google requests before consent, one container after accept, no duplicate events, denial persistence, revocation, owner exclusion, and no denied personal data in payloads.
- [ ] **Step 5: Lighthouse evidence.** Three runs per route/profile; record every score, median/minimum, metrics, Lighthouse/Chrome versions, machine, and throttling.
- [ ] **Step 6: External validators.** Use Rich Results Test for supported markup, Schema.org Validator for the graph, and GTM Preview/Tag Assistant. If GA4 is not configured, mark reporting pending while container/data-layer delivery can pass.
- [ ] **Step 7: Write report.** Include exact commands, URLs, viewports, sanitized payloads, defects with RED/GREEN evidence, screenshots, and limitations. Commit tracked evidence/fixes as `test: verify portfolio SEO and analytics`; do not create an empty commit.

### Task 7: GitHub and Vercel delivery

**Files:**
- Modify only for a live reproduced defect. Never commit `.vercel/`, tokens, or local reports.

- [ ] **Step 1: Integrity.** Confirm clean status, `git diff --check 26c9d54..HEAD`, no secrets, and `git log --format='%h %an <%ae> %s' 26c9d54..HEAD` shows bluexdev for every new commit.
- [ ] **Step 2: Push feature:** `git push --set-upstream origin feature/project-catalog-blue-ios`; record remote SHA.
- [ ] **Step 3: Vercel discovery.** Run `npx vercel@latest whoami` and `projects ls`; link only the existing project whose production domain is exactly `carlxs.dev`, never create a duplicate. Missing authentication is the only allowed user-interaction pause.
- [ ] **Step 4: Environment.** Add `NEXT_PUBLIC_GTM_ID=GTM-TLRRMCL` to Preview and Production; retain `NEXT_PUBLIC_SITE_URL=https://carlxs.dev` in Production. Do not print unrelated environment values.
- [ ] **Step 5: Preview.** Deploy reviewed branch; repeat SEO script, consent/GTM, responsive smoke, and Lighthouse against HTTPS preview. Any Vercel-only defect requires RED test, fix, review, push, fresh preview.
- [ ] **Step 6: Merge.** Fetch `origin/main`; fast-forward or normal merge authored by bluexdev. Never squash into AI authorship or rewrite existing commits.
- [ ] **Step 7: Production.** Push main, wait for linked deployment, verify `https://carlxs.dev`, `/en`, robots, sitemap, assets, consent, GTM count/data layer, contact actions, and production Lighthouse.
- [ ] **Step 8: Handoff.** Report GitHub SHAs, Vercel URLs, exact Lighthouse scores, GTM state, GA4 pending state, Sanity plan status, and field-data follow-up. Never claim rankings or field CWV before data exists.
