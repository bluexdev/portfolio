# Portfolio Project Catalog and Blue iOS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved visual project catalog, add Blue iOS and useful media for all eight projects, fix the mobile project experience, and ship the verified result to GitHub and Vercel.

**Architecture:** Keep the global horizontal portfolio track, but replace the width-animated `ProjectsRail` with a self-contained catalog driven by pure filtering and ordering helpers. Project data remains Sanity-compatible and falls back to versioned local content; an accessible native dialog provides vertically scrollable details without changing the width of the global track.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 4, Sanity 3/GROQ, Vitest 4, Next Image, Vercel Analytics, browser-based responsive QA.

## Global Constraints

- Preserve the current pixel-art blue/black brand, TopBar, BottomHud, ES/EN routes, and horizontal navigation between global sections.
- Use exactly these category identifiers: `featured`, `mobile`, `web-commerce`, `ai-automation`, `systems`.
- Blue iOS must be first in `featured`, must link to `https://github.com/bluexdev/Blue-iOS`, and must not expose an App Store URL, invented metrics, private V2 code, or unverified watchOS claims.
- Use real captures for Blue iOS, BluJoy, ReparaFlow, and CARLXSDEV Portfolio; use factual technical covers for Asistente IA, Cotizaciones, MultiJugador, and Automatización.
- Every project must have a local `heroUrl`; remote Sanity images may override it but may not remove the fallback.
- The implementation must not require Sanity Growth features and must preserve a working local fallback when Sanity is unavailable.
- Mobile must show one complete centered project, explicit previous/next controls, and no nested horizontal discovery scroll.
- Project details must be vertically scrollable, keyboard accessible, closable with Escape, and restore focus to the trigger.
- Respect `prefers-reduced-motion`, 200% browser zoom, 44×44 px mobile targets, and visible focus.
- Do not add a UI framework, carousel dependency, test framework, or state-management dependency.
- Every commit must use `bluexdev <50474521+bluexdev@users.noreply.github.com>`.
- Do not push until lint, unit tests, production build, responsive browser flows, console checks, and production smoke tests pass.

## Planned File Structure

- `src/lib/types.ts`: project category type and catalog metadata.
- `src/lib/projectCatalog.ts`: pure filtering, index, and CMS/fallback merge rules.
- `src/lib/projectCatalog.test.ts`: exhaustive unit tests for catalog behavior and media coverage.
- `src/lib/data.ts`: maps new Sanity fields and merges CMS records over safe local records.
- `src/lib/content.ts`: Blue iOS plus categories and media for all local projects.
- `src/lib/portfolioConfig.ts`: Blue iOS English content and unchanged localization behavior.
- `src/lib/portfolioConfig.test.ts`: localization coverage with the expanded `Project` contract.
- `src/lib/i18n.tsx`: ES/EN catalog labels, category labels, navigation, dialog labels, and updated project count.
- `src/sanity/schemaTypes/project.ts`: free-plan-compatible category and featured-order fields.
- `src/sanity/lib/queries.ts`: selects catalog fields through the existing simple GROQ query.
- `scripts/seed-sanity.ts`: includes the new optional catalog fields if the user seeds Sanity later.
- `src/components/sections/projects/ProjectFilters.tsx`: accessible category tabs.
- `src/components/sections/projects/ProjectCard.tsx`: shared primary and secondary card.
- `src/components/sections/projects/ProjectCatalog.tsx`: category/index/selection state and navigation.
- `src/components/sections/projects/ProjectDetailDialog.tsx`: accessible vertical detail experience.
- `src/components/sections/Proyectos.tsx`: compact section layout integrating the catalog.
- `src/components/sections/ProjectsRail.tsx`: removed after the replacement is connected.
- `src/app/globals.css`: dialog, responsive catalog, focus, and reduced-motion rules that cannot be expressed cleanly as utility classes.
- `public/projects/<project>/`: checked-in optimized hero and gallery media.
- `docs/qa/2026-08-10-project-catalog-qa.md`: reproducible test matrix, results, screenshots, and production URL.

---

### Task 1: Pure Catalog Contract and Behavior

**Files:**
- Create: `src/lib/projectCatalog.ts`
- Create: `src/lib/projectCatalog.test.ts`
- Modify: `src/lib/types.ts:3-42`
- Modify: `src/lib/portfolioConfig.test.ts:8-42`

**Interfaces:**
- Produces: `PROJECT_CATEGORY_IDS`, `ProjectCategory`, `filterProjects(projects, category)`, `normalizeProjectIndex(index, count)`, `stepProjectIndex(index, delta, count)`, and `mergeProjectsById(fallback, cms)`.
- `mergeProjectsById` preserves local media/categories when the CMS record omits them and appends CMS-only records after the known local order.

- [ ] **Step 1: Extend the project type and write failing behavioral tests**

Add to `src/lib/types.ts`:

```ts
export const PROJECT_CATEGORY_IDS = [
  "featured",
  "mobile",
  "web-commerce",
  "ai-automation",
  "systems",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORY_IDS)[number];
```

Add to `Project`:

```ts
categories: ProjectCategory[];
featuredOrder?: number;
```

Create `src/lib/projectCatalog.test.ts` with fixtures containing overlapping categories and assert:

```ts
expect(filterProjects(projects, "mobile").map((project) => project.id)).toEqual(["blue-ios"]);
expect(filterProjects(projects, "featured").map((project) => project.id)).toEqual([
  "blue-ios",
  "blujoy",
]);
expect(normalizeProjectIndex(4, 2)).toBe(1);
expect(normalizeProjectIndex(-1, 2)).toBe(0);
expect(stepProjectIndex(0, -1, 3)).toBe(0);
expect(stepProjectIndex(2, 1, 3)).toBe(2);
```

Add a merge assertion where CMS updates BluJoy summary but omits `heroUrl`, `galleryUrls`, and `categories`; expect CMS summary plus all three local fields. Add another CMS-only fixture and assert it is appended.

- [ ] **Step 2: Run the focused test and confirm the missing module failure**

Run: `npm test -- src/lib/projectCatalog.test.ts`

Expected: FAIL because `@/lib/projectCatalog` does not exist.

- [ ] **Step 3: Implement the pure helpers**

Create `src/lib/projectCatalog.ts`:

```ts
import type { Project, ProjectCategory } from "./types";

export function filterProjects(projects: Project[], category: ProjectCategory): Project[] {
  return projects
    .filter((project) => project.categories.includes(category))
    .sort((a, b) => {
      if (category !== "featured") return 0;
      return (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) -
        (b.featuredOrder ?? Number.MAX_SAFE_INTEGER);
    });
}

export function normalizeProjectIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return Math.max(0, Math.min(index, count - 1));
}

export function stepProjectIndex(index: number, delta: -1 | 1, count: number): number {
  return normalizeProjectIndex(index + delta, count);
}

export function mergeProjectsById(fallback: Project[], cms: Project[]): Project[] {
  const cmsById = new Map(cms.map((project) => [project.id, project]));
  const known = new Set(fallback.map((project) => project.id));
  const merged = fallback.map((base) => {
    const remote = cmsById.get(base.id);
    if (!remote) return base;
    return {
      ...base,
      ...remote,
      heroUrl: remote.heroUrl || base.heroUrl,
      galleryUrls: remote.galleryUrls?.length ? remote.galleryUrls : base.galleryUrls,
      categories: remote.categories.length ? remote.categories : base.categories,
      featuredOrder: remote.featuredOrder ?? base.featuredOrder,
    };
  });
  return [...merged, ...cms.filter((project) => !known.has(project.id))];
}
```

- [ ] **Step 4: Update existing test fixtures and run the library suite**

Add `categories: ["featured", "web-commerce"]` and `featuredOrder: 1` to the `baseHome` project fixture in `portfolioConfig.test.ts`.

Run: `npm test -- src/lib/projectCatalog.test.ts src/lib/portfolioConfig.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit the catalog contract**

```bash
git add src/lib/types.ts src/lib/projectCatalog.ts src/lib/projectCatalog.test.ts src/lib/portfolioConfig.test.ts
git commit -m "feat: add project catalog model"
```

### Task 2: Sanity-Free-Compatible Mapping and Schema

**Files:**
- Modify: `src/lib/data.ts:9-118,164-176`
- Modify: `src/sanity/schemaTypes/project.ts:35-250`
- Modify: `src/sanity/lib/queries.ts:3-11`
- Modify: `scripts/seed-sanity.ts:86-108`
- Test: `src/lib/projectCatalog.test.ts`

**Interfaces:**
- Consumes: `ProjectCategory`, `PROJECT_CATEGORY_IDS`, and `mergeProjectsById` from Task 1.
- Produces: CMS documents with optional `categories` and `featuredOrder`, while existing documents remain valid.

- [ ] **Step 1: Add a failing sanitization test**

Export `sanitizeProjectCategories(values: unknown): ProjectCategory[]` from `projectCatalog.ts` and add tests:

```ts
expect(sanitizeProjectCategories(["mobile", "invalid", "systems", "mobile"])).toEqual([
  "mobile",
  "systems",
]);
expect(sanitizeProjectCategories(undefined)).toEqual([]);
```

Run: `npm test -- src/lib/projectCatalog.test.ts`

Expected: FAIL because `sanitizeProjectCategories` is not exported.

- [ ] **Step 2: Implement category sanitization**

```ts
import { PROJECT_CATEGORY_IDS, type Project, type ProjectCategory } from "./types";

const projectCategorySet = new Set<string>(PROJECT_CATEGORY_IDS);

export function sanitizeProjectCategories(values: unknown): ProjectCategory[] {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.filter(
    (value): value is ProjectCategory => typeof value === "string" && projectCategorySet.has(value)
  ))];
}
```

Run: `npm test -- src/lib/projectCatalog.test.ts`

Expected: PASS.

- [ ] **Step 3: Map and merge the new CMS fields**

Extend `RawProject` with:

```ts
categories?: unknown;
featuredOrder?: number;
```

In `mapProject`, set:

```ts
categories: sanitizeProjectCategories(p.categories),
featuredOrder: p.featuredOrder,
```

In `getHomeData`, replace the all-or-nothing project selection with:

```ts
const cmsProjects = (raw.projects ?? []).map(mapProject);
const projects = mergeProjectsById(FALLBACK_HOME.projects, cmsProjects);
```

Return `projects` directly. This ensures Blue iOS and local media exist even before Sanity is reseeded.

- [ ] **Step 4: Add optional Sanity fields and seed data**

Add a checkbox-list field:

```ts
defineField({
  name: "categories",
  title: "Categorias del catalogo",
  type: "array",
  group: "system",
  of: [defineArrayMember({ type: "string" })],
  options: {
    list: [
      { title: "Destacados", value: "featured" },
      { title: "Mobile", value: "mobile" },
      { title: "Web & Commerce", value: "web-commerce" },
      { title: "IA & Auto", value: "ai-automation" },
      { title: "Systems", value: "systems" },
    ],
  },
  validation: (rule) => rule.unique(),
}),
defineField({
  name: "featuredOrder",
  title: "Orden en destacados",
  type: "number",
  group: "system",
  validation: (rule) => rule.integer().min(0),
}),
```

Include `categories` and `featuredOrder` in each seeded project document. Keep the existing GROQ object projection and `order(order asc)`; `...` already selects both fields, so add a comment explaining that the query remains free-plan-compatible and requires no premium API.

- [ ] **Step 5: Verify schema, tests, and commit**

Run: `npm test -- src/lib/projectCatalog.test.ts src/lib/portfolioConfig.test.ts`

Run: `npx tsc --noEmit`

Expected: both commands PASS.

```bash
git add src/lib/data.ts src/lib/projectCatalog.ts src/lib/projectCatalog.test.ts src/sanity/schemaTypes/project.ts src/sanity/lib/queries.ts scripts/seed-sanity.ts
git commit -m "feat: extend sanity project catalog fields"
```

### Task 3: Verified Media Library for All Projects

**Files:**
- Create: `public/projects/blue-ios/voice.webp`
- Create: `public/projects/blue-ios/chat.webp`
- Create: `public/projects/blue-ios/privacy.webp`
- Create: `public/projects/blujoy/home.webp`
- Create: `public/projects/blujoy/catalog.webp`
- Create: `public/projects/reparaflow/home.webp`
- Create: `public/projects/reparaflow/workspace.webp`
- Preserve/optimize: `public/projects/portfolio/home.png`, `projects.png`, `contact.png`
- Create: `public/projects/asistente/architecture.webp`
- Create: `public/projects/cotizaciones/flow.webp`
- Create: `public/projects/multijugador/realtime.webp`
- Create: `public/projects/automatizacion/workflows.webp`
- Modify: `src/lib/projectCatalog.test.ts`

**Interfaces:**
- Produces: stable local public URLs used by `FALLBACK_PROJECTS` and available without Sanity CDN.
- All captures and covers must have no secrets, personal data, misleading UI, or invented numbers.

- [ ] **Step 1: Add a failing asset-manifest test**

Create an exported `PROJECT_MEDIA` record in `projectCatalog.ts` with expected public URLs, then test every file:

```ts
import { existsSync } from "node:fs";
import { join } from "node:path";

for (const [projectId, media] of Object.entries(PROJECT_MEDIA)) {
  it(`${projectId} has a checked-in hero image`, () => {
    expect(media.hero.startsWith("/projects/")).toBe(true);
    expect(existsSync(join(process.cwd(), "public", media.hero))).toBe(true);
  });
}
```

Run: `npm test -- src/lib/projectCatalog.test.ts`

Expected: FAIL for the files not created yet.

- [ ] **Step 2: Prepare the three real Blue iOS captures**

Use the verified files from:

```text
/Users/blue/Documents/Codex/2026-08-02/t/outputs/Toshiba_Recovery/Blue-Controlled-Build/Blue-iOS-Plan-B2/docs/images/blue-voice.png
/Users/blue/Documents/Codex/2026-08-02/t/outputs/Toshiba_Recovery/Blue-Controlled-Build/Blue-iOS-Plan-B2/docs/images/blue-chat.png
/Users/blue/Documents/Codex/2026-08-02/t/outputs/Toshiba_Recovery/Blue-Controlled-Build/Blue-iOS-Plan-B2/docs/images/blue-privacy.png
```

Crop only empty simulator margins, preserve the full app screen, convert to WebP at visually lossless quality, and inspect each output at original resolution before accepting it.

- [ ] **Step 3: Capture the two public web products in a real browser**

Capture `https://blujoy.vercel.app/` and `https://reparaflow.tech/` at 1440×900 and 390×844. Choose one desktop hero per project plus one view that demonstrates real product behavior. If a route requires authentication, use only the public screen and do not invent an authenticated workspace.

Record source URL, viewport, capture date, and any crop in the QA document created in Task 8.

- [ ] **Step 4: Generate four factual technical covers**

Use the approved dark navy, cyan, electric-blue, pixel-grid art direction with these exact subjects:

```text
Asistente IA: inventory database → FastAPI service → OpenAI reasoning → web/social channels, no chat messages or customer data.
Cotizaciones: customers/products → quotation builder → PDF → WhatsApp Cloud delivery, no monetary figures or company names.
MultiJugador: private rooms, JWT gate, WebSocket state synchronization, live chat nodes, no fake player metrics.
Automatización: webhook/API nodes connecting N8N, Apps Script and cloud services, no provider dashboards or credentials.
```

Export 16:10 WebP files at 1600×1000. Inspect labels at 100% and reject any malformed text, invented statistic, or unrelated logo.

- [ ] **Step 5: Optimize, verify, and commit media**

Keep each 16:10 web asset below 350 KB where visual quality permits and each tall Blue iOS capture below 500 KB. Run:

```bash
npm test -- src/lib/projectCatalog.test.ts
du -h public/projects/*/*
```

Expected: asset tests PASS; filenames and sizes are visible for manual review.

```bash
git add public/projects src/lib/projectCatalog.ts src/lib/projectCatalog.test.ts
git commit -m "feat: add verified project media"
```

### Task 4: Blue iOS and Complete Bilingual Project Content

**Files:**
- Modify: `src/lib/content.ts:182-412`
- Modify: `src/lib/portfolioConfig.ts:6-130`
- Modify: `src/lib/portfolioConfig.test.ts`
- Modify: `src/lib/i18n.tsx:52-72,177-203,348-374`
- Test: `src/lib/projectCatalog.test.ts`
- Test: `src/lib/portfolioConfig.test.ts`

**Interfaces:**
- Consumes: `PROJECT_MEDIA` and `ProjectCategory` from Tasks 1–3.
- Produces: eight complete fallback projects, ES/EN Blue iOS copy, and all catalog UI labels.

- [ ] **Step 1: Write failing content-contract tests**

Import `FALLBACK_PROJECTS` and assert:

```ts
expect(FALLBACK_PROJECTS).toHaveLength(8);
expect(FALLBACK_PROJECTS[0].id).toBe("blue-ios");
expect(FALLBACK_PROJECTS[0].repoUrl).toBe("https://github.com/bluexdev/Blue-iOS");
expect(FALLBACK_PROJECTS[0].demoUrl).toBeUndefined();
expect(FALLBACK_PROJECTS.every((project) => Boolean(project.heroUrl))).toBe(true);
expect(FALLBACK_PROJECTS.every((project) => project.categories.length > 0)).toBe(true);
```

Add an English localization assertion for Blue iOS name, summary, bullets, long description, and features.

Run: `npm test -- src/lib/projectCatalog.test.ts src/lib/portfolioConfig.test.ts`

Expected: FAIL because Blue iOS and category/media fields are absent from fallback content.

- [ ] **Step 2: Add Blue iOS as the first fallback project**

Use this data contract:

```ts
{
  id: "blue-ios",
  name: "Blue iOS",
  tag: "NATIVE / IA",
  status: "EN DESARROLLO",
  categories: ["featured", "mobile", "ai-automation", "systems"],
  featuredOrder: 0,
  summary: "Cliente iOS nativo para conversar con Blue por voz y chat, con comunicación en tiempo real, identidad segura y protección de privacidad.",
  bullets: [
    "Voz nativa con captura y reproducción mediante AVAudioEngine",
    "Sesiones realtime por WebSocket con proveedores de IA",
    "Identidad y enrolamiento con firma P256",
    "Bloqueo de privacidad con Face ID y pruebas automatizadas",
  ],
  stack: ["Swift", "SwiftUI", "Concurrency", "Observation", "Face ID", "Realtime"],
  hasDetail: true,
  repoUrl: "https://github.com/bluexdev/Blue-iOS",
  heroUrl: PROJECT_MEDIA["blue-ios"].hero,
  galleryUrls: PROJECT_MEDIA["blue-ios"].gallery,
  previewVariant: "chat",
  hue: 208,
  seed: 26,
}
```

Use the verified long description/features from the approved design spec and add equivalent English fields through `PROJECT_EN` or the project’s `*En` properties.

- [ ] **Step 3: Categorize and connect media for the existing seven projects**

Assign exactly:

```ts
blujoy: ["featured", "web-commerce"]
reparaflow: ["featured", "web-commerce", "systems"]
portfolio: ["featured", "web-commerce"]
asistente: ["ai-automation", "systems"]
cotizaciones: ["web-commerce", "systems"]
multijugador: ["systems"]
automatizacion: ["ai-automation", "systems"]
```

Set `featuredOrder` to 1, 2, and 3 for BluJoy, ReparaFlow, and Portfolio. Connect each `heroUrl` and available gallery URLs through `PROJECT_MEDIA`.

- [ ] **Step 4: Expand the ES/EN dictionary**

Add these keys to `Dict["proyectos"]`:

```ts
categories: Record<ProjectCategory, string>;
previous: string;
next: string;
position: (current: number, total: number) => string;
openDetail: string;
closeDetail: string;
dialogLabel: (project: string) => string;
empty: string;
```

Use ES labels `DESTACADOS`, `MOBILE`, `WEB & COMMERCE`, `IA & AUTO`, `SYSTEMS`, `ANTERIOR`, `SIGUIENTE`; use natural English equivalents. Update the intro from seven to eight systems in both languages.

- [ ] **Step 5: Run content/localization tests and commit**

Run: `npm test -- src/lib/projectCatalog.test.ts src/lib/portfolioConfig.test.ts`

Expected: PASS.

```bash
git add src/lib/content.ts src/lib/portfolioConfig.ts src/lib/portfolioConfig.test.ts src/lib/i18n.tsx src/lib/projectCatalog.test.ts
git commit -m "feat: add Blue iOS project content"
```

### Task 5: Accessible Filters, Cards, and Catalog Navigation

**Files:**
- Create: `src/components/sections/projects/ProjectFilters.tsx`
- Create: `src/components/sections/projects/ProjectCard.tsx`
- Create: `src/components/sections/projects/ProjectCatalog.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: pure helpers from `projectCatalog.ts`, `Project[]`, `Dict`, `projectExternalLinks`, `portfolioTrack`, and `useTrack().playBlip`.
- Produces: `<ProjectCatalog projects={projects} dict={dict} />` and `onOpenDetail(project, trigger)` for Task 6.

- [ ] **Step 1: Build the keyboard-operable category tabs**

Implement `ProjectFilters` with:

```ts
type ProjectFiltersProps = {
  active: ProjectCategory;
  counts: Record<ProjectCategory, number>;
  labels: Record<ProjectCategory, string>;
  onChange: (category: ProjectCategory) => void;
};
```

Render `role="tablist"`, one `role="tab"` button per category, `aria-selected`, `tabIndex={active === category ? 0 : -1}`, and a visually hidden project count. Handle Left/Right/Home/End, call `event.stopPropagation()` so the global track does not change sections, focus the next tab, and call `onChange`.

- [ ] **Step 2: Build the shared project card**

Implement:

```ts
type ProjectCardProps = {
  project: Project;
  variant: "primary" | "secondary";
  detailLabel: string;
  onOpenDetail: (trigger: HTMLButtonElement) => void;
};
```

Use `next/image` with `sizes="(max-width: 767px) 92vw, (max-width: 1279px) 56vw, 760px"`, stable aspect ratio, project-specific alt text, status/tag, concise summary, at most six stack chips, and a 44 px detail button. The secondary card remains hidden below the tablet breakpoint.

- [ ] **Step 3: Implement deterministic catalog state**

`ProjectCatalog` state:

```ts
const [category, setCategory] = useState<ProjectCategory>("featured");
const [activeIndex, setActiveIndex] = useState(0);
const [selectedProject, setSelectedProject] = useState<Project | null>(null);
const triggerRef = useRef<HTMLButtonElement | null>(null);
const filtered = useMemo(() => filterProjects(projects, category), [projects, category]);
```

On category change, reset index to 0, emit `portfolioTrack("Project Category", { category })`, and play the navigation blip. Previous/next must use `stepProjectIndex`, disable at limits, and emit `Project Navigate` with category, direction, and project ID. Render the current primary card plus the next secondary card on desktop and an `aria-live="polite"` counter.

- [ ] **Step 4: Add catalog layout and focus CSS**

Add named `.projects-catalog*` rules using CSS grid, `clamp()`, and existing CSS variables. Required outcomes:

```css
.projects-catalog__viewport { min-width: 0; overflow: clip; }
.projects-catalog__cards { display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(280px, .85fr); }
@media (max-width: 767px) {
  .projects-catalog__cards { grid-template-columns: minmax(0, 1fr); }
  .projects-catalog__secondary { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .projects-catalog * { scroll-behavior: auto; transition-duration: .01ms !important; }
}
```

Use existing blue/cyan tokens, squared pixel corners, and the approved hierarchy; do not copy generated mockup text as rasterized UI.

- [ ] **Step 5: Run static verification and commit**

Run: `npm run lint`

Run: `npx tsc --noEmit`

Expected: PASS.

```bash
git add src/components/sections/projects src/app/globals.css
git commit -m "feat: build responsive project catalog"
```

### Task 6: Accessible Vertical Project Detail Dialog

**Files:**
- Create: `src/components/sections/projects/ProjectDetailDialog.tsx`
- Modify: `src/components/sections/projects/ProjectCatalog.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `project: Project | null`, `dict: Dict`, `onClose(): void`, `useTrack().setKeysLocked`, and `projectExternalLinks`.
- Produces: a native modal dialog with focus restoration and no global-track remeasurement.

- [ ] **Step 1: Implement dialog lifecycle and keyboard isolation**

Use a `<dialog ref={dialogRef}>`. When `project` becomes non-null, call `showModal()`, set `document.body.style.overflow = "hidden"`, and call `setKeysLocked(true)`. On close/unmount, reverse both changes. Handle native `cancel` by preventing default and calling `onClose()`.

Store the opening button in `ProjectCatalog`; after `onClose`, call `requestAnimationFrame(() => triggerRef.current?.focus())`.

- [ ] **Step 2: Render factual detail content and actions**

The dialog must contain:

```text
close button → tag/status → heading → hero → description → visible metrics → features → stack → demo/repository links → gallery
```

Use a heading ID as `aria-labelledby`, `dict.proyectos.dialogLabel(project.name)` as the accessible name fallback, and the existing `portfolioTrack("External Link", ...)` event for external actions. Do not render empty gallery cells; show only actual media.

- [ ] **Step 3: Add responsive dialog styling**

Desktop: maximum width 1180 px, maximum height 88dvh, internal vertical overflow. Mobile below 640 px: inset 0, width/height 100%, padding respects `env(safe-area-inset-*)`, sticky close/header row, and body scrolls with `overscroll-behavior: contain`.

Use `::backdrop` with opaque navy/black and reduced-motion-safe opacity. Ensure the close control is 44×44 px.

- [ ] **Step 4: Verify keyboard behavior manually before integration**

Run `npm run dev`, then verify:

```text
Tab reaches detail trigger → Enter opens → focus enters dialog → Tab remains in native modal → Escape closes → focus returns to the same trigger.
Left/Right while focus is in the dialog does not move the global portfolio section.
```

Expected: both flows succeed and the console contains no React or accessibility errors.

- [ ] **Step 5: Run checks and commit**

Run: `npm run lint && npx tsc --noEmit`

Expected: PASS.

```bash
git add src/components/sections/projects/ProjectDetailDialog.tsx src/components/sections/projects/ProjectCatalog.tsx src/app/globals.css
git commit -m "feat: add accessible project details"
```

### Task 7: Integrate the New Section and Remove the Width-Animated Rail

**Files:**
- Modify: `src/components/sections/Proyectos.tsx`
- Delete: `src/components/sections/ProjectsRail.tsx`
- Modify: `src/components/layout/HorizontalTrack.tsx:24-45` only if the now-unused `remeasure`, `scrollToPx`, or `getOffset` context methods have no other consumers.
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: `<ProjectCatalog projects={projects} dict={dict} />`.
- Produces: a fixed-width `100vw` project section that participates normally in `HorizontalTrack` measurement.

- [ ] **Step 1: Replace the section composition**

Refactor `Proyectos` to this semantic shape:

```tsx
<section className="projects-section h-screen w-screen flex-none" aria-labelledby="projects-title">
  <header className="projects-section__intro">
    <div className="cx-label">{dict.proyectos.label}</div>
    <h2 id="projects-title">{dict.proyectos.title}</h2>
    <p>{dict.proyectos.intro}</p>
  </header>
  <ProjectCatalog projects={projects} dict={dict} />
</section>
```

Remove the old `DESPLAZA →` hint from inside the section because navigation is now explicit.

- [ ] **Step 2: Remove the obsolete rail and context surface**

Delete `ProjectsRail.tsx`. Run:

```bash
rg -n "ProjectsRail|remeasure|scrollToPx|getOffset" src
```

If the three context methods have zero remaining consumers, remove them from `TrackContextValue`, their callbacks, and the provider value. Preserve them if another component still consumes them.

- [ ] **Step 3: Finalize breakpoint behavior**

Implement section rules so:

- 320–767 px: compact header, filters can horizontally overflow only as a directly visible tab strip, one complete card, fixed catalog controls, no clipped CTA.
- 768–1199 px: compact two-column section with one main card.
- 1200 px and above: intro column plus primary/secondary cards as approved.
- The total section width stays `100vw` at all breakpoints.
- Top padding clears TopBar and bottom padding clears BottomHud and safe areas.

- [ ] **Step 4: Verify width invariants in the browser**

At 390×844 evaluate the project section’s bounding box and assert:

```text
section width = 390 px
section scrollWidth <= 390 px, excluding the explicitly visible category tab strip
primary card left >= 0
primary card right <= 390
```

At 1440×900 assert the section is 1440 px wide and no project card forces the next global section farther than one viewport.

- [ ] **Step 5: Run the complete local check and commit**

Run: `npm test`

Run: `npm run lint`

Run: `npm run build`

Expected: all commands PASS.

```bash
git add src/components/sections/Proyectos.tsx src/components/sections/ProjectsRail.tsx src/components/layout/HorizontalTrack.tsx src/app/globals.css
git commit -m "refactor: replace horizontal project rail"
```

### Task 8: Senior-Level User-Flow, Responsive, Accessibility, and Performance QA

**Files:**
- Create: `docs/qa/2026-08-10-project-catalog-qa.md`
- Create: `docs/qa/screenshots/projects-390x844.png`
- Create: `docs/qa/screenshots/projects-1440x900.png`
- Modify: files from Tasks 4–7 only when a reproduced defect belongs to the approved project scope.

**Interfaces:**
- Consumes: production-style local server from `npm run build && npm start`.
- Produces: an evidence-backed QA report and a clean release candidate.

- [ ] **Step 1: Start a production build and record the environment**

Run:

```bash
npm test
npm run lint
npm run build
npm start
```

Record commit hash, Node version, browser runtime, date, and localhost URL in the QA report.

- [ ] **Step 2: Execute ES and EN user journeys**

For `/` and `/en`, record PASS/FAIL for:

```text
Inicio CTA → Proyectos
all five category filters
previous/next at both limits
counter updates
open/close every project detail
gallery images load
Blue iOS repository URL
BluJoy live URL
ReparaFlow live URL
keyboard-only flow
Escape and focus restoration
return to global navigation
hard reload with no hydration error
```

Inspect console errors/warnings and failed network requests after each language journey.

- [ ] **Step 3: Run the responsive matrix**

Test 320×568, 375×812, 390×844, 414×896, 768×1024, 1024×768, 1366×768, 1440×900, and 1920×1080. For every viewport, record overflow, clipping, TopBar/BottomHud overlap, filter usability, complete primary card, detail scrolling, and orientation behavior.

Save the required 390×844 and 1440×900 screenshots in `docs/qa/screenshots/`.

- [ ] **Step 4: Run accessibility and motion checks**

At desktop and mobile widths, test keyboard-only navigation, 200% zoom, reduced motion, focus visibility, status labels without color dependence, image alt text, and 44×44 px controls. Record the focused element sequence for filters and dialog.

- [ ] **Step 5: Check visual stability and asset delivery**

Inspect requests for oversized images or 404s, verify Next image optimization is active, and observe whether cards shift during image loading. Record the largest project asset transferred and confirm no project media request fails.

- [ ] **Step 6: Fix reproduced in-scope defects and rerun affected checks**

For each defect, add to the report:

```text
ID, viewport/route, reproduction steps, expected result, observed result, root cause, changed file, verification result.
```

After each fix, rerun the focused user flow plus `npm test`, `npm run lint`, and `npm run build` when TypeScript or layout code changed.

- [ ] **Step 7: Commit the verified QA evidence**

```bash
git add docs/qa src public/projects
git commit -m "test: verify project catalog experience"
```

### Task 9: Final Review, GitHub Push, Vercel Deployment, and Production Smoke Test

**Files:**
- Modify: `docs/qa/2026-08-10-project-catalog-qa.md` with deployment ID/URL and production results.

**Interfaces:**
- Consumes: clean local release candidate and GitHub/Vercel authentication already configured.
- Produces: pushed `main`, successful Vercel deployment, and verified production behavior.

- [ ] **Step 1: Audit the final diff and authorship**

Run:

```bash
git status --short
git diff origin/main...HEAD --check
git log origin/main..HEAD --format='%h %an <%ae> %s'
git diff --name-only origin/main...HEAD
```

Expected: no secret files, `.superpowers`, `.env`, Blue iOS source, simulator data, or unrelated user changes; every commit author is the required bluexdev identity.

- [ ] **Step 2: Run the release gate once more**

Run:

```bash
npm test
npm run lint
npm run build
```

Expected: PASS with zero failing tests or build errors.

- [ ] **Step 3: Push the reviewed commits**

Run: `git push origin main`

Expected: GitHub accepts the fast-forward update to `main` over the configured SSH key.

- [ ] **Step 4: Observe Vercel until the deployment reaches Ready**

Use the connected Git deployment or Vercel CLI to identify the deployment created from the pushed commit. Wait until status is `Ready`; if it fails, inspect build logs, reproduce locally, fix with a new bluexdev-authored commit, and repeat the release gate.

- [ ] **Step 5: Repeat critical flows against production**

Verify on `https://carlxs.dev` and `/en` at 390×844 and 1440×900:

```text
open Projects from Home
filter Featured/Mobile/Web/AI/Systems
open Blue iOS detail and repository
open BluJoy and ReparaFlow live links
close detail and continue global navigation
no console errors or failed project media
```

- [ ] **Step 6: Record production evidence and push the QA addendum**

Append deployment URL, commit SHA, production PASS results, and any known non-blocking observation to the QA report.

```bash
git add docs/qa/2026-08-10-project-catalog-qa.md
git commit -m "docs: record production project QA"
git push origin main
```

Confirm the second documentation-only deployment is Ready and the worktree is clean.
