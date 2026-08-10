# QA del catálogo de proyectos — 2026-08-10

## Resultado ejecutivo

La ronda completa cuatro defectos reproducidos y corregidos dentro del alcance: resize del track, safe area vertical, idioma efectivo de `/en` y fuga de foco al `body` durante el ciclo Tab del diálogo. La matriz de nueve viewports conserva su evidencia 9/9; Agent Browser recorrió los ocho proyectos en ES y EN, y Chrome CDP ejecutó zoom 200% y touch emulado. Reduced motion se forzó directamente con Agent Browser.

No se declara un resultado más amplio de SEO/GTM/Lighthouse. La única limitación material restante de artefactos es que la captura desktop histórica `projects-1440x900.png` contiene JPEG aunque su extensión sea `.png`; quedó fuera del loop solicitado. La captura móvil reemplazada sí es PNG real.

## Entorno

| Campo | Valor |
| --- | --- |
| Commit base de esta ronda | `f103c9e` |
| Rama | `feature/project-catalog-blue-ios` |
| Fecha | 2026-08-10 |
| Node | `v24.18.1` |
| npm | `11.16.0` |
| Navegador | Agent Browser `0.33.2`; Chrome for Testing `151.0.7922.77`; CDP `1.3` para page-scale/touch |
| Servidor | Next.js 15.5.20, `npm start` de build optimizado |
| URL de esta ronda | `http://127.0.0.1:3097` |

Agent Browser se instaló globalmente y de forma aislada con `npm install -g agent-browser@0.33.2` y `agent-browser install`; no cambió `package.json` ni el lockfile. La línea base original fue 39/39; los gates finales de esta ronda se registran al cierre del informe.

## Journeys ES y EN

| Comprobación | `/` | `/en` | Evidencia |
| --- | --- | --- | --- |
| CTA Inicio/Home → Proyectos/Projects | PASS | PASS | La sección activa llegó a `left=0`; hash localizado `#proyectos` / `#projects` |
| Cinco filtros | PASS | PASS | `featured`, `mobile`, `web-commerce`, `ai-automation`, `systems` |
| Anterior/Siguiente en ambos límites | PASS | PASS | Inicio y final deshabilitados en 4/1/4/3/6 proyectos |
| Contador | PASS | PASS | ES `1 DE n … n DE n`; EN `1 OF n … n OF n`; retorno a 1 |
| Abrir los ocho proyectos | PASS | PASS | Inventario aislado de Blue iOS, BluJoy, ReparaFlow, Portfolio, Asistente IA, Cotizaciones, MultiJugador y Automatización |
| Copy/template de diálogo | PASS | PASS | `Detalle del proyecto {nombre}` / `{name} project details`; sin `918273645`, `564738291` ni `__PROJECT_CATALOG_NAME__` |
| Galerías | PASS | PASS | 22 imágenes de diálogo por idioma, todas completas y con `naturalWidth>0` |
| Blue iOS repo | PASS | PASS | `https://github.com/bluexdev/Blue-iOS` |
| BluJoy live | PASS | PASS | `https://blujoy.vercel.app/` |
| ReparaFlow live | PASS | PASS | `https://reparaflow.tech/` |
| Links externos | PASS | PASS | `target="_blank"`, `rel="noopener noreferrer"`; demo precede a repo |
| Retorno a navegación global | PASS | PASS | TopBar permaneció operable y se usó para volver al catálogo tras navegación del track |
| Navegación/carga dura e hidratación | PASS | PASS | Navegaciones completas repetidas, overlay 0 y consola final `[]` |
| CTA global de LinkedIn | PASS | PASS | Texto CTA `in LINKEDIN` ausente; el link informativo del terminal de Contacto no se considera CTA |

### Inventario de diálogos

| Proyecto | Imágenes por idioma | Links relevantes | Resultado ES/EN |
| --- | ---: | --- | --- |
| Blue iOS | 4 | repo exacto | PASS |
| BluJoy | 3 | live + repo | PASS |
| ReparaFlow | 3 | live + repo | PASS |
| CARLXSDEV Portfolio | 4 | live + repo | PASS |
| Asistente IA | 2 | repo | PASS |
| Cotizaciones | 2 | repo | PASS |
| MultiJugador | 2 | repo | PASS |
| Automatización | 2 | repo | PASS |

Los proyectos sin descripción larga (`Cotizaciones`, `Automatización`) abren un diálogo válido con hero, link y galería; el alcance no pidió inventar contenido.

## Matriz responsive final

En cada viewport se verificaron: overflow, clipping, TopBar/HUD en los extremos seguros del scroll local, filtros, card primaria completa y alcanzable, detalle scrollable y conservación de la sección al rotar/redimensionar.

| Viewport | Overflow / clipping | TopBar / HUD | Filtros | Card/nav | Diálogo | Orientación/resize |
| --- | --- | --- | --- | --- | --- | --- |
| 320×568 | PASS | PASS | PASS | PASS | PASS | PASS |
| 375×812 | PASS | PASS | PASS | PASS | PASS | PASS |
| 390×844 | PASS | PASS | PASS | PASS | PASS | PASS |
| 414×896 | PASS | PASS | PASS | PASS | PASS | PASS |
| 768×1024 | PASS | PASS | PASS | PASS | PASS | PASS |
| 1024×768 | PASS | PASS | PASS | PASS | PASS | PASS |
| 1366×768 | PASS | PASS | PASS | PASS | PASS | PASS |
| 1440×900 | PASS | PASS | PASS | PASS | PASS | PASS |
| 1920×1080 | PASS | PASS | PASS | PASS | PASS | PASS |

En anchos desktop el catálogo usa scroll vertical local cuando su alto intrínseco supera el espacio seguro. A 1366×768, wheel llevó la sección de `scrollTop=0` a `121` manteniendo el transform del track en `matrix(... -5464, 0)`; un wheel adicional en el límite transfirió la navegación a `#arcade`.

## Accesibilidad, teclado y motion

- Teclado exclusivo en Agent Browser: Tab recorrió `[ PROYECTOS ]` → `[ ARCADE ]` → `[ CONTACTO ]` → sección Trayecto → tab `DESTACADOS`; ArrowRight seleccionó `MOBILE`; Tab llegó al trigger primario y Enter abrió el diálogo.
- Diálogo: antes del fix, Chrome 151 reprodujo `close → repo → BODY → close`. Después del fix, el ciclo fue `close → repo → close → repo`, siempre dentro de `dialog[open]`; Escape cerró y devolvió foco a `data-project-detail-trigger="primary"`.
- Foco visible: el tab seleccionado enfocado expuso outline cyan de 2px, además de box-shadow/estado seleccionado.
- Status sin color: cada card/diálogo muestra texto (`EN DESARROLLO`, `EN EVOLUCIÓN`, `COMPLETADO` y equivalentes localizados), no solo color.
- Alt: todas las imágenes observadas tuvieron alt no vacío y cargaron; los alt de galería incorporan proyecto, label y posición.
- Target táctil del alcance: filtros, CTA de detalle, anterior/siguiente y close midieron al menos 44px de alto; close fue 44×44.
- Reduced motion: PASS ejecutado con `agent-browser set media light reduced-motion`; `matchMedia(...).matches=true`, transición del CTA `1e-05s`, backdrop `animation-name:none`; filtro, apertura, Escape y foco de retorno siguieron operables.
- Zoom 200%: PASS con CDP `Emulation.setPageScaleFactor(2)`: `visualViewport.scale=2`, ancho visual 720 sobre viewport 1440, sin overflow horizontal; filtro, card, CTA y controles presentes. El diálogo abrió, conservó close de 44px, galería y scroll completo (`230/230`).
- Controles globales fuera del catálogo: los dots del BottomHud (11×11) y el botón MENU (~60×33.5) quedan como oportunidad de accesibilidad para una fase global posterior; no se modificaron por alcance.

## Gestos y scroll local

- Wheel físico dentro de `.projects-section`: PASS; scroll vertical local antes de entregar el gesto al track en el límite.
- Wheel físico dentro del body del diálogo: PASS; `scrollTop` aumentó y el transform horizontal quedó estable en los 16 estados inspeccionados.
- Touch emulado (no físico): PASS con Chrome CDP y touch points habilitados. Swipe vertical local movió `.projects-section` `0→101`; dos swipes horizontales movieron el track hasta `#perfil`; con modal abierto el transform permaneció exactamente `matrix(... -1560, 0)`, `body.style.overflow="hidden"`, y el swipe vertical del diálogo movió su body `0→101`.

## Assets, estabilidad y red

- Todos los `currentSrc` de proyecto usaron `/_next/image?...`, confirmando optimización Next activa.
- Mayor archivo fuente del catálogo: `public/projects/blue-ios/voice.webp`, 161,416 bytes.
- Mayor variante optimizada medida: Blue iOS voice a `w=1200&q=75`, 95,091 bytes (`image/jpeg`).
- Variantes Blue iOS adicionales medidas: 56,062, 23,620 y 21,250 bytes.
- No hubo imagen con `naturalWidth=0`, overlay, warning de LCP ni log de red/consola en el estado final.
- Las cards reservan espacio por `aspect-ratio`; no se observó desplazamiento de estructura al completar imágenes.

## Defectos reproducidos y corregidos

### QA-001 — La sección activa se pierde al cambiar viewport

- Viewport/ruta: `/` `#proyectos`; transición 390×844 → 320×568 y 320 → 768×1024.
- Pasos: navegar a Proyectos; cambiar el viewport sin recargar.
- Esperado: la sección activa continúa en `left=0` y conserva hash/estado.
- Observado: `left=-280` a 320 y `left=1455` a 768; el hash seguía indicando Proyectos.
- Root cause: `resize` volvía a medir offsets, pero conservaba el target absoluto en píxeles del ancho anterior.
- RED original: el test falló con el helper inexistente. En esta ronda se endureció el contrato y volvió a RED: `getResizedTrackState` era `undefined` (1 failed, 7 passed).
- Fix: `getResizedTrackState` devuelve `{target,current,offset}` desde `activeIndex`; `onResize` consume directamente los tres valores, evitando que target/current queden obsoletos aunque el offset aislado sea correcto.
- Archivos: `src/lib/utils.ts`, `src/lib/trackNavigation.test.ts`, `src/components/layout/HorizontalTrack.tsx`.
- Revalidación: targeted 8/8; nueve viewports consecutivos conservaron `sectionLeft=0`.

### QA-002 — Catálogo desktop invade TopBar y BottomHud

- Viewport/ruta: `/` `#proyectos`; 1024×768, 1366×768 y 1920×1080.
- Pasos: abrir Proyectos en desktop corto/ancho y medir filtros/navegación contra overlays globales.
- Esperado: filtros alcanzables debajo de TopBar y navegación alcanzable encima del HUD.
- Observado: a 1366×768 filtros `top=13.867` frente a TopBar `bottom=62.5`; navegación `bottom=762.141` dentro de HUD `top=715.5`. A 1024×768 filtros empezaban en `-24.203`.
- Root cause: la fila `minmax(0,1fr)` y `min-height:0` eliminaban el alto intrínseco del flex catalog del sizing del grid; el contenido se centraba fuera de la fila y no ampliaba el rango scrollable.
- RED: assertion IAB falló con los valores anteriores; la primera hipótesis CSS dejó `navigationBottomAtMax=767.977`, por lo que fue descartada.
- Fix: fila desktop `auto` y restauración de `min-height:auto` para que el catálogo contribuya al alto del grid y el padding seguro forme parte del scroll local.
- Archivo: `src/app/globals.css`.
- Revalidación: a 1366×768 `filtersTop=76`, `navigationBottomAtMax=699.977`, TopBar `bottom=62.5`, HUD `top=715.5`; matriz 9/9 PASS.

### QA-003 — `/en` conserva el idioma efectivo español

- Viewport/ruta: `/en`, carga directa.
- Pasos: abrir el documento y leer `document.documentElement.lang`.
- Esperado: `en` tanto en el documento efectivo como en el ancestro del contenido inglés.
- Observado: `lang="es"` proveniente del único root layout.
- Root cause: `src/app/layout.tsx` hardcodeaba español y `/en` no tenía layout localizado.
- RED: comprobación automatizada devolvió `expected=en observed=es` y exit 1.
- Fix: `src/app/en/layout.tsx` añade ancestro `lang="en"`, script temprano y `DocumentLanguage` con `useLayoutEffect`; el root permite la sincronización sin warning de hidratación y restaura el idioma al desmontar.
- Revalidación Agent Browser: `{root:"en", ancestor:"en", overlay:false}`; `/` volvió a `es`.

### QA-004 — Tab sale momentáneamente del diálogo

- Viewport/ruta: `/`, 1440×900, filtro Mobile, diálogo Blue iOS.
- Pasos: teclado exclusivo hasta abrir detalle; pulsar Tab desde close y desde el último link.
- Esperado: ciclo continuo entre los controles internos.
- Observado: `close → repo → BODY → close` con el diálogo aún abierto.
- Root cause: el trap nativo de `<dialog>` en Chrome 151 exponía `body` como parada intermedia en este DOM.
- RED: `projectCatalog.test.ts` falló porque `resolveProjectDialogTabIndex` no existía (1 failed, 24 passed).
- Fix: handler Tab explícito en `ProjectDetailDialog` que resuelve y enfoca el siguiente control visible, con wrap directo en ambos sentidos.
- Revalidación: `close → repo → close → repo`, `inside=true` en cada paso; Escape cerró y restituyó foco al trigger primario.

## Consola, hydration y baseline posterior

- Estado final Agent Browser: `errors` vacío, framework overlay ausente, contenido no vacío y cero respuestas 5xx.
- En producción local, `/_vercel/insights/script.js` devuelve 404 y genera el log informativo de Analytics; es esperado fuera de Vercel y no afectó los journeys. La pasada CDP registró cero excepciones runtime; sus cinco `loadingFailed` correspondieron a navegaciones deliberadamente reemplazadas durante la secuencia de capacidades y no se usan para afirmar salud de red.
- Metadata observable: `/` entrega `lang="es"`; `/en` entrega idioma efectivo `en`. Descripción/canonical EN, GTM y Lighthouse permanecen para la fase posterior; no se implementaron ni se inventan scores.

## Evidencia visual

- `docs/qa/screenshots/projects-390x844.png` — PNG real 390×844; scroll local `176/176`, CTA `bottom=704.22` y navegación `bottom=782.09`, ambos visibles sobre el HUD. El header queda honestamente por encima del recorte por tratarse del límite inferior alcanzable.
- `docs/qa/screenshots/projects-1440x900.png` — 1440×900 exactos; `scrollTop=14`, filtros `top=62`, navegación `bottom=843.563`.

## Verificación final

- `npm test`: PASS, 3 archivos y 41/41 tests.
- `npm run lint`: PASS, exit 0 y sin warnings.
- `npm run build`: PASS, 14/14 páginas estáticas generadas; `/` y `/en` incluidas.
- `git diff --check`: PASS, exit 0.
