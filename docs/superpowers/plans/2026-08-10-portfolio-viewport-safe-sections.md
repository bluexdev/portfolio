# Portfolio Viewport-safe Sections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development. Use TDD and one reviewer gate per task.

**Goal:** Eliminate normal-viewport section scrolling and chrome overlap while preserving complete accessible content through explicit compact states.

**Architecture:** A shared viewport-safe section contract reserves chrome space and enables scrolling only in constrained accessibility fallbacks. A small reusable pager drives content-heavy sections; existing dialogs remain the full-detail surface.

**Tech Stack:** React 19, Next.js 15, TypeScript, Vitest, CSS media queries, ResizeObserver, Agent Browser.

## Global constraints

- Preserve the navigation snap and vertical-axis isolation commits.
- No content removal, swipe-only control, hidden keyboard path, or nested horizontal scroller.
- Pager controls are at least 44×44, announce state, and keep focus visible.
- Normal matrix: 390×844, 768×1024, 1366×768, 1440×900, ES and EN.
- Accessibility fallback: 200% zoom/constrained height allows vertical scroll.
- Every commit uses bluexdev authorship; no push/deploy until final review.

### Task 1: Shared height contract and section pager

**Files:** Create `src/components/layout/SectionPager.tsx`, `src/lib/sectionPagination.ts`, `src/lib/sectionPagination.test.ts`; modify `globals.css`, `Perfil.tsx`, `Trayecto.tsx`, `i18n.tsx`.

- [ ] Write RED tests for clamped page index, breakpoint page sizes, resize normalization, and accessible page labels.
- [ ] Implement pure pagination helpers and a controlled button-based pager with live page status.
- [ ] Change `.cx-section` from unconditional `overflow-y:auto` to normal `overflow:clip` with chrome safe-zone variables; add constrained-height/zoom vertical fallback.
- [ ] Paginate Profile mobile into biography and stats; tab Journey between Experience and Achievements and paginate their items.
- [ ] Verify both sections have zero overflow in the normal matrix and last controls are reachable at 200% zoom.
- [ ] Run tests/lint/typecheck, browser QA, and commit `feat: fit profile and journey to viewport`.

### Task 2: Stack and Blog compact pagination

**Files:** Modify `Stack.tsx`, `Blog.tsx`, `globals.css`, `i18n.tsx`; extend `sectionPagination.test.ts`.

- [ ] RED tests prove mobile 2-category Stack pages and Blog page sizes 1/2/3 by breakpoint.
- [ ] Implement explicit pager controls without swipe; preserve all cards and link semantics.
- [ ] Compress only short-desktop outer gaps needed by measured overflow.
- [ ] Verify zero normal overflow ES/EN and commit `feat: paginate dense portfolio sections`.

### Task 3: Projects viewport fit

**Files:** Modify `Proyectos.tsx`, `ProjectCatalog.tsx`, `ProjectFilters.tsx`, `ProjectCard.tsx`, `globals.css`, and focused catalog tests.

- [ ] RED tests cover compact mobile category selection and full project reachability.
- [ ] Replace the mobile filter grid with one accessible category control; keep desktop tabs.
- [ ] Restore shrinkable `min-height:0`, bound media/card regions, and keep complete details in the existing dialog.
- [ ] Verify project pager and dialog at all viewports, then commit `fix: fit project catalog within viewport`.

### Task 4: Arcade responsive board

**Files:** Modify `Arcade.tsx`, `SnakeGame.tsx`, `globals.css`; create/extend focused sizing tests.

- [ ] RED test reproduces desktop→390 canvas width feedback and asserts canvas never exceeds container.
- [ ] Size canvas from ResizeObserver content box, not previous intrinsic canvas width.
- [ ] Move instructions into an accessible Help dialog; keep score, board, start, and D-pad in one-screen state.
- [ ] Verify resize round-trip and commit `fix: contain arcade across responsive sizes`.

### Task 5: Contact summary and zoom-safe menu

**Files:** Modify `Contacto.tsx`, `MobileMenu.tsx`, `globals.css`, `i18n.tsx`; add focused dialog/menu tests.

- [ ] RED tests cover Contact detail open/close/focus and mobile menu focus containment/restoration/navigation lock.
- [ ] Replace the always-expanded terminal with concise contact summary and WhatsApp/email/LinkedIn/GitHub CTAs.
- [ ] Put complete `contact.json` in an accessible dialog; wrap values anywhere and remove nested horizontal scrolling.
- [ ] Give MobileMenu dialog semantics and constrained-height vertical fallback.
- [ ] Verify normal matrix plus 200% zoom and commit `feat: simplify contact and mobile navigation`.

### Task 6: Cross-locale viewport QA

**Files:** Create `docs/qa/2026-08-10-viewport-safe-sections-qa.md`; source changes only for reproduced RED defects.

- [ ] Run tests, lint, typecheck, build, and diff-check from a clean worktree.
- [ ] Measure every section's scroll/client dimensions in ES/EN at all four normal viewports.
- [ ] Verify 200% zoom, keyboard, reduced motion, resize round-trip, exact track offsets, dialogs, menu, and console health.
- [ ] Capture 390×844 and 1440×900 screenshots and document exact evidence.
- [ ] Commit QA evidence only when tracked artifacts changed.
