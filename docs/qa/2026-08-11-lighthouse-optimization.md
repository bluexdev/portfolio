# Lighthouse optimization evidence — 2026-08-11

## Scope

- Routes: `/` and `/en`
- Profiles: Lighthouse standard mobile and desktop
- Local production origin: `http://127.0.0.1:3111`
- GTM build ID: `GTM-TLRRMCL`
- Raw JSON is written outside Git by `scripts/run-lighthouse.mjs`.

## Baseline

Before the Task 5 changes, one diagnostic run per route/profile produced:

| Route | Profile | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | mobile | 95 | 99 | 100 | 100 | 2999 ms | 1 ms | 0 |
| `/` | desktop | 100 | 98 | 100 | 100 | 622 ms | 0 ms | 0.00764 |
| `/en` | mobile | 96 | 99 | 100 | 100 | 2838 ms | 0 ms | 0.00240 |
| `/en` | desktop | 100 | 98 | 100 | 100 | 582 ms | 0 ms | 0.00773 |

The failing accessibility audit was `skip-link`: service evidence linked to a localized projects fragment that did not exist in the document. Local Best Practices previously lost points because Vercel Analytics was loaded outside Vercel.

## Changes and diagnostic deltas

1. Vercel Analytics now renders only when the server reports `VERCEL=1`. Local production no longer requests the Vercel script or its unavailable endpoint.
2. The projects section owns the real localized `#proyectos` / `#projects` target. Accessibility reached 100 in all four route/profile combinations.
3. The blocking BIOS overlay is opt-in with `?boot=1`; normal visits expose the server-rendered hero immediately.
4. The H1 remains complete in server HTML but no longer mutates after hydration. Reduced-motion users and ordinary visits get identical stable copy.
5. Snake and the project detail dialog are split from the initial route chunk and load on demand. First Load JS fell from 157 kB to 154 kB. Browser QA confirmed the canvas, start action, dialog, Escape close, and focus restoration.
6. Removing Geist/JetBrains preloads made mobile FCP regress from about 1.06 s to 1.51 s, so that experiment was reverted. `Press Start 2P` uses `font-display: optional` to avoid a late slow-network swap without removing the design font on fast/cache-warm visits.

## Post-change diagnostic run

| Route | Profile | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | mobile | 96 | 100 | 100 | 100 | 2850 ms | 6 ms | 0 |
| `/` | desktop | 100 | 100 | 100 | 100 | 581 ms | 0 ms | 0.00007 |
| `/en` | mobile | 96 | 100 | 100 | 100 | 2837 ms | 0 ms | 0 |
| `/en` | desktop | 100 | 100 | 100 | 100 | 581 ms | 0 ms | 0 |

The remaining mobile 96 is exclusively Lighthouse's simulated LCP/TTI score. The observed LCP node is the server-rendered `CARLXSDEV_` H1; the LCP breakdown reports only about 107–141 ms of TTFB plus render delay, while the simulated metric is about 2.85 s. TBT is 0–6 ms, Speed Index about 1.1 s, CLS is zero, and there are no actionable accessibility, Best Practices, or SEO failures. Making the stylesheet non-blocking or removing the application shell merely to alter a lab simulation would introduce FOUC or reduce product quality, so those changes were rejected.

The release QA runs three samples per route/profile and records medians and minimums separately.
