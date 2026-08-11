# Blue iOS iPhone frame fidelity report

Date: 2026-08-10

## Scope

- Approved reference: `/Users/blue/.codex/generated_images/019fbd51-9680-7471-8dfc-a7d9253d14cd/exec-941e7b27-f01d-466c-9cfd-da467b1fcc16.png`
- Desktop render: `/tmp/blue-ios-project-1440x900.png`
- Mobile render: `/tmp/blue-ios-project-390x844.png`
- Mobile detail render: `/tmp/blue-ios-detail-390x844.png`
- Browser method: Codex in-app browser against the existing dev server at `127.0.0.1:3111`.
- Viewports: native 1440x900 and 390x844 overrides, reset after QA.
- Both the accepted reference and latest browser screenshots were inspected with `view_image` at original detail.

## TDD evidence

The presentation contract was written first: the featured Blue card must resolve to the checked-in voice and chat assets in that order. The targeted Vitest run failed with `received: undefined`, then passed after `PROJECT_MEDIA["blue-ios"].card` was implemented.

## Fidelity ledger

| Comparison point | Reference evidence | Render evidence / resolution |
| --- | --- | --- |
| Primary media composition | Blue uses two portrait screens side-by-side. | Featured Blue card renders voice + chat as one contained pair; no other project media changed. |
| Device hardware | Screens sit inside dark metal iPhone bodies, not flat crops. | Reusable `IPhoneFrame` adds a layered dark/metal bezel, inner black screen rim, Dynamic Island and hardware shadow. |
| Screen completeness | Both approved screens remain visibly tall with their full app compositions. | Source captures keep their native 1290:2796 ratio with screen clipping inside matching device geometry; no crop was introduced. |
| Relative hierarchy | Voice device is larger; chat is slightly smaller and offset. | First frame is 96% media height; second is 88% and optically lowered, matching the approved hierarchy. |
| Card containment | Devices remain inside the Blue media panel beneath tag/status chrome. | Desktop pair stays centered inside the 16:10 media region; mobile pair stays within a 352px media box. Document `scrollWidth` equals viewport width (390px). |
| Detail treatment | Blue is consistently presented as an iOS product. | Detail hero uses the same paired frames; all three gallery captures use the reusable single-device frame with taller responsive gallery cells. |
| Responsive behavior | Blue remains readable at phone width without flat/cropped media. | At 390x844 both complete devices remain visible and centered; detail uses larger paired hardware and native vertical scrolling. |
| Copy and surrounding UI | Existing approved portfolio copy/chrome is retained. | Above-the-fold copy diff: no Blue copy, tags, status, filters, buttons or non-Blue project content changed. |

## Interaction and quality checks

- Opened Blue detail from the featured card and confirmed five framed image instances (two hero screens plus three gallery screens).
- Confirmed desktop document width 1440/1440 and mobile document width 390/390: no accidental horizontal overflow.
- A later hot reload picked up unrelated concurrent viewport work and replaced the page with a development overlay; this occurred after the required captures and did not affect the fresh static checks below.
- No Next production build was run because port 3111 was active, per task constraint.

Fresh verification:

- `npm test`: 5 files, 62 tests passed.
- `npm run lint`: passed with no findings.
- `npx tsc --noEmit`: passed.
- `git diff --check`: passed.

## Deviations

No material Blue-media fidelity deviations remain. The frame is code-native rather than a raster hardware mockup so it remains reusable and responsive, while preserving the reference's device silhouette and hierarchy.

## Review follow-up: localized screen alternatives

- Review finding: the paired media component owned the Spanish literal `voz`, causing `/en` to expose mixed-language image alternatives.
- RED: the bilingual helper contract failed because `getBlueProjectScreenAlts` was undefined.
- GREEN: the catalog copy now carries localized Blue voice/chat labels, the pure helper builds the complete alternatives, and `BlueProjectPair` accepts complete `alts` instead of choosing language internally.
- Live SSR evidence on port 3111:
  - `/`: `Blue iOS — pantalla de voz`, `Blue iOS — pantalla de chat`
  - `/en`: `Blue iOS — voice screen`, `Blue iOS — chat screen`
