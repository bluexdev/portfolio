# Gesture conflict report

## Scope

Isolate vertical scrolling inside horizontally arranged portfolio sections. No menu, layout, or navigation redesign is included.

## Root cause

Commit `aefc2bd` added scroll-container-aware wheel routing. For predominantly vertical input, `shouldRouteWheelToTrack` asked whether an ancestor could continue scrolling in that direction. At either vertical boundary it returned `true`, so the same continuing vertical gesture was handed to `HorizontalTrack` and moved the page on the horizontal axis.

This made the gesture contract change mid-stream: native while the section had vertical room, horizontal as soon as `scrollTop` reached 0 or the bottom limit. The effect was especially visible in the vertically overflowing mobile contact section.

## TDD regression

The focused regression changed both encoded boundary expectations:

- upward vertical input at a scroll container's top stays native;
- downward vertical input at a scroll container's bottom stays native;
- a predominantly horizontal input on non-scrollable background still routes to the track.

RED evidence: `npm test -- src/lib/trackNavigation.test.ts` failed exactly 2 of 8 tests; both boundary cases returned `true` instead of the required `false`.

## Minimal fix

For predominantly vertical input, the router now checks only whether the gesture originated inside a vertically scrollable container. If so, it remains native regardless of current boundary. Dominant-horizontal input is still routed before that check, and non-scrollable sections retain vertical-to-horizontal portfolio navigation.

## Verification

- Focused GREEN: `npm test -- src/lib/trackNavigation.test.ts` — 8/8 passed.
- Full tests: `npm test` — 47/47 passed across 4 files.
- Lint: `npm run lint` — passed with no output beyond the command banner.
- TypeScript: `npx tsc --noEmit` — passed with no diagnostics.
- Pre-fix browser evidence at 390×844: the contact section reached `scrollTop 90` and the boundary gesture was swallowed/routed to the horizontal track.
- The documented `agent-browser` executable was unavailable on PATH. A Playwright fallback was prepared with installed Google Chrome, but the existing `localhost:3111` server stopped before post-fix automation; no second Next server was started and `.next` was not touched. Post-fix in-app browser verification is assigned to the root task after its local restart.
