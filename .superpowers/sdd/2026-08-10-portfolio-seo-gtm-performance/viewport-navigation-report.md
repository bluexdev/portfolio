# Viewport navigation report

Date: 2026-08-10

Branch/worktree: `project-catalog-blue-ios`

Dev URL: `http://127.0.0.1:3111/` (existing server; no build and no `.next` writes)

## Root cause

`HorizontalTrack` added every routed wheel delta directly to a pixel target. Horizontal touch also updated that free-form target during movement and had no touch-end reconciliation. The RAF loop therefore settled arbitrary pixel offsets, and wheel momentum could advance across multiple sections. In addition, locking navigation during an in-flight transition copied the current interpolated pixel into the target.

## Design implemented

- Resolve arbitrary offsets to the nearest measured section.
- Accumulate wheel intent to a 60 px threshold, allow one adjacent-section decision per burst, and reset after a 180 ms quiet cooldown.
- Keep the touch preview during horizontal movement, then resolve the gesture to the nearest/adjacent section on `touchend`/`touchcancel`, capped to one section and to track endpoints.
- Snap modal locking and resize synchronization to measured section offsets.
- Isolate TopBar and BottomHud with 95% ink backdrops, borders, shadows, bounded content, and responsive overflow protection.
- Preserve dominant vertical input inside scrollable content as native.

## TDD evidence

### RED 1 — mandatory navigation helpers

Command:

```text
npm test -- src/lib/trackNavigation.test.ts
```

Observed: 3 failures, 8 passes. The expected failures reported `getNearestSectionIndex`, `getWheelIntent`, and `getTouchEndSectionIndex` as `undefined`.

### GREEN 1

Same command after the minimal pure-helper implementation: 11 passed, 0 failed.

### RED 2 — final-section touch boundary

The React review identified that an outward swipe from the final section could resolve to `offsets.length`, leaving the free-drag target intact. A regression assertion expected section 3 and received 4: 1 failed, 10 passed.

### GREEN 2

After clamping the adjacent result to global track endpoints: 11 passed, 0 failed.

## Browser evidence

Browser path: Codex in-app browser. Page title was `Carlos Alvarez Ponce | Desarrollador de software en Lima, Perú`; the DOM contained meaningful portfolio content, actual Next.js overlay selectors returned 0, and console warn/error logs were empty.

| Viewport | Input and observed alignment | Chrome evidence |
| --- | --- | --- |
| 1366×768 | Three rapid horizontal wheel inputs in one burst moved exactly one section: measured offsets `[0,1366,2732,…]`, final transform `matrix(1,0,0,1,-1366,0)`, hash `#perfil`. | Top `[0,0,1366,63.5]`, bottom `[0,714.5,1366,768]`; both 95% ink, no control overflow. |
| 1440×900 | Resize synchronization changed the active section from `-1366` to exact `-1440`; after returning to Inicio, a rapid wheel burst ended at exact `-1440`, hash `#perfil`, with measured offsets `[0,1440,2880,…]`. | Top `[0,0,1440,63.5]`, bottom `[0,846.5,1440,900]`; both 95% ink, no control overflow. |
| 390×844 | Resize synchronization produced exact `-390`; a horizontal trackpad gesture ended at exact `-780`, hash `#trayecto`, with measured offsets `[0,390,780,…]`. A subsequent vertical scroll changed Trayecto `scrollTop` from 0 to 520 while transform remained exact `-780`. | Top `[0,0,390,44]`, bottom `[0,790.5,390,844]`; both 95% ink, no control overflow; mobile menu remained visually isolated over the top bar. |

Touch-end adjacency and endpoint behavior were verified in the pure helper tests because the desktop in-app browser viewport override does not emulate a touch device.

## Final verification

```text
npm test
Test Files 4 passed (4); Tests 53 passed (53)

npm run lint
exit 0

npx tsc --noEmit --incremental false
exit 0
```

No `next build`, deployment, or `.next` mutation was performed.

## Review fix round 1

Review findings addressed:

- Wheel deltas now normalize DOM pixel, line (16 px), and page (`innerHeight`) modes before the 60 px intent threshold.
- Ctrl- and Meta-modified wheel events bypass track routing, so the handler returns without calling `preventDefault()` and browser zoom remains native.
- MobileMenu now participates in the modal navigation lock on open, close, and unmount; exposes `aria-expanded`, `aria-controls`, `role="dialog"`, and `aria-modal`; traps Tab/Shift+Tab; closes on Escape; and restores the exact menu trigger.
- TopBar and BottomHud expose `aria-current="page"` for the active section. HUD targets are 44×44 px while their visible dots remain 11×11 px.

### RED/GREEN evidence

- Wheel RED: 2 failures (`normalizeWheelDelta` missing; Ctrl-modified routing returned `true`), 11 passes. GREEN: 13/13.
- Modal/chrome RED: 4 behavior failures (missing `aria-expanded`/lock contract, missing TopBar current state, and HUD target size `NaN`), after correcting the Vitest alias/JSX harness. GREEN: 4/4.
- Combined focused verification: 3 files passed, 17 tests passed.

### Browser status

Port 3111 was listening, but the Codex in-app Browser runtime reported that no browser was available during this review round. No unapproved standalone-browser fallback was used. The earlier viewport evidence above remains valid for snapping and chrome isolation; this round's new modal and target behavior is covered by focused jsdom integration tests.

## Review fix round 2

The seven 44 px HUD targets require 308 px before the counter and outer padding, so they cannot be contained at 320 px. BottomHud now switches at 340 px and below to a compact previous/current/next rail. Track endpoints expose the current target plus their one available neighbor; wider viewports retain the complete rail. All rendered targets remain 44×44 px with 11×11 px dots and the active target retains `aria-current="page"`.

RED at 320 px: the compact-index contract was missing (`getCompactHudIndices is not a function`), while the existing two chrome tests passed. GREEN after implementation and responsive-rail test scoping: 3/3 chrome tests, then 18/18 combined focused navigation tests. The 320 px test verifies indices `[2,3,4]` at active index 3, a total 132 px target width within the 284 px padded viewport, current-state semantics, and reachable previous/next click destinations.

The in-app Browser runtime again reported that no browser was available, so 320/360 live screenshots could not be captured. No standalone fallback or build was used.

## Review fix round 3

The compact HUD breakpoint now includes every width below the full rail's calculated 356 px minimum: compact through 355 px, full from 356 px. RED: the exact 341/355/356 helper contract was absent while the prior three chrome tests passed. GREEN: 4/4 focused chrome tests after changing both responsive rail variants to `max-[355px]`.
