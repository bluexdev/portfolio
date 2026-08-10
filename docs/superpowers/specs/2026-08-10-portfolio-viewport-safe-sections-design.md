# Viewport-safe portfolio sections design

**Status:** Approved through the user's senior-discretion authorization  
**Evidence:** Live ES/EN matrix at 390×844, 768×1024, 1366×768, and 1440×900

## Goal

At normal responsive viewports, every portfolio section must be a complete one-screen state with no vertical or horizontal panel scroll, no content under TopBar/BottomHud, and no track position between sections. At constrained effective viewports such as 200% zoom, one deliberate vertical scroll surface remains available for accessibility.

## Navigation contract

- Wheel, trackpad, touch, buttons, keyboard, resize, and deep links always settle on an exact section offset.
- One wheel momentum burst advances at most one adjacent section.
- Vertical input inside content never moves the horizontal track; horizontal input never scrolls content vertically.
- Section-internal pagination uses buttons/tabs, not drag gestures.
- TopBar and BottomHud use isolated ink backdrops so moving content cannot reduce legibility.

## Height contract

- Normal viewports use `overflow: clip` on section panels and reserve explicit safe zones for TopBar and BottomHud.
- Content layouts must shrink or paginate to stay within the safe content box.
- A constrained-height/zoom media fallback enables `overflow-y: auto`, overscroll containment, and enough bottom padding to reach the last control.
- Dialog bodies remain intentionally vertically scrollable with background track navigation locked.

## Section redesigns

- **Hero:** Preserve layout; adopt safe-area box.
- **Profile:** Two mobile pages: biography/competencies and photo/stats. Desktop remains at-a-glance.
- **Journey:** Experience and Achievements tabs. Mobile shows one experience or a small achievements page; desktop page size adapts without scrolling.
- **Stack:** Two category cards per mobile page; desktop grid compresses gaps for short heights.
- **Projects:** Compact mobile category selector, bounded media/body, `min-height: 0`, and detail dialog for full content.
- **Arcade:** Compact board state plus Help dialog. Canvas size derives from its container through ResizeObserver and never feeds its previous intrinsic width into layout.
- **Blog:** One/two/three cards per page at mobile/tablet/desktop when enabled.
- **Contact:** One-screen summary and primary CTAs. Full terminal JSON moves into an accessible detail dialog with wrapped values and no horizontal scroller.
- **Mobile menu:** Dialog semantics, focus containment/restoration, navigation lock, and constrained-height vertical fallback.

## Acceptance

- In ES and EN at the four audit viewports, every normal section has equal scroll/client dimensions on both axes and visible content remains between chrome safe zones.
- At 200% zoom, active content and menu reach their last focusable control vertically without horizontal overflow.
- Desktop→mobile→desktop keeps pager indices valid and Snake canvas within its board.
- All content remains reachable by keyboard and explicit controls; page changes are announced.
- Existing project dialog, reduced motion, deep links, and owner/analytics behavior remain intact.

