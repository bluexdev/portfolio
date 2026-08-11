# Portfolio SEO, analytics, and release QA — 2026-08-11

## Environment

- Production build served locally at `http://127.0.0.1:3111`
- Lighthouse 13.4.1, Headless Chrome 151.0.0.0
- Agent Browser 0.34.0
- macOS / Darwin arm64; Lighthouse benchmark index 4453.5
- Build variables: `NEXT_PUBLIC_SITE_URL=https://carlxs.dev`, `NEXT_PUBLIC_GTM_ID=GTM-TLRRMCL`

## Clean gates

- `npm test`: 21 files, 139 tests passed
- `npm run lint -- --max-warnings=0`: passed
- `npx tsc --noEmit`: passed
- `npm run build`: passed; 12 pages generated; `/` and `/en` remain static, ES blog posts remain SSG
- `git diff --check`: passed
- Both tracked QA screenshots are real RGB PNG files at exactly 390×844 and 1440×900

## SEO

`VERIFY_BASE_URL=http://127.0.0.1:3111 node scripts/verify-seo.mjs` passed for:

- initial `html[lang]`, exact localized title and description;
- canonical plus reciprocal `es`, `en`, and `x-default` alternates;
- one absolute JSON-LD graph containing `WebSite`, `ProfilePage`, `Person`, and the five-item `OfferCatalog`;
- `robots.txt`, sitemap and stable URLs without fabricated `lastModified` values.

The release run caught that the verifier still expected the pre-services three-entity graph. It was updated to require the visible five-service `OfferCatalog`; the site itself was already correct.

## Responsive and navigation matrix

Agent Browser loaded every deep link below in Spanish and English at 390×844 and 1440×900:

`home/inicio`, `profile/perfil`, `journey/trayecto`, `stack`, `services/servicios`, `projects/proyectos`, `arcade`, `contact/contacto`.

Result: 32/32 active sections measured at `x=0`; every active section had `scrollHeight === clientHeight`; document horizontal overflow was 0. Localized deep links, full-reload language mapping, track offset, and visible hash agreed.

Additional interaction checks:

- deferred Snake canvas and `PRESS START` loaded at `#arcade`;
- deferred Blue iOS dialog opened, had no document overflow, closed with Escape, and restored focus to `ABRIR DETALLE`;
- service/project targets and contact actions remained at least 44 px in the earlier full viewport matrix;
- no external message, email, WhatsApp, LinkedIn, or GitHub action was sent during QA.

## GTM and privacy

Fresh 390×844 browser proof:

- unset consent: dialog visible, 0 GTM scripts, empty `dataLayer`, body horizontal overflow 0;
- accept: stored `granted`, exactly 1 `gtm.js` script, 1 bootstrap event and 1 Google resource request;
- owner mode `?owner=1`: 0 GTM scripts and empty `dataLayer` even after prior grant;
- automated tests additionally cover reject, persistence, reset/revoke, invalid IDs, storage failure, duplicate suppression, payload sanitization, and denial of PII/free-form URLs.

The container delivery is verified. GA4 reporting inside the GTM workspace still depends on the user's published GTM tag configuration and should be confirmed with Tag Assistant after deployment.

## Lighthouse: three-run medians and minimums

Raw JSON: `/tmp/portfolio-lighthouse-release` (intentionally untracked).

| Route | Profile | Performance median/min | Accessibility median/min | Best Practices median/min | SEO median/min | FCP median | LCP median | Speed Index median | TBT median | CLS median |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | mobile | 96 / 95 | 100 / 100 | 100 / 100 | 100 / 100 | 1055 ms | 2837 ms | 1057 ms | 0 ms | 0 |
| `/` | desktop | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 | 284 ms | 624 ms | 301 ms | 0 ms | 0.00004 |
| `/en` | mobile | 96 / 95 | 100 / 100 | 100 / 100 | 100 / 100 | 1054 ms | 2844 ms | 1078 ms | 1.5 ms | 0 |
| `/en` | desktop | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 | 284 ms | 581 ms | 300 ms | 0 ms | 0 |

Mobile performance does not honestly reach 100 in Lighthouse's simulated network model; all other categories and both desktop profiles do. The only weighted deficit is simulated LCP/TTI. The observed LCP is the server-rendered H1, TBT is effectively zero, CLS is zero, and no further safe audit failure remains. CSS-asynchronous/F​OUC tricks and removal of functional client navigation were rejected because they would reduce real quality merely to alter the lab score.

## Remaining external checks

- Run Tag Assistant against the deployed HTTPS origin and confirm the intended GA4 tag exists and is published inside `GTM-TLRRMCL`.
- Rich Results Test and Schema.org Validator require the public deployed URL; the local graph is syntactically parsed and contract-tested.
- Sanity's Growth trial automatically downgrades if no paid plan is selected; current public GROQ/CDN reads and local fallback are Free-compatible. Exact account usage requires `sanity login` and does not block site operation.
