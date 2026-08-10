# QA del catálogo de proyectos — 2026-08-10

## Resultado ejecutivo

El catálogo queda como release candidate con dos defectos responsive reproducidos y corregidos dentro del alcance. La matriz de nueve viewports queda sin overflow horizontal, clipping ni pérdida de la sección activa; filtros, card primaria, navegación y diálogo son alcanzables. ES y EN recorrieron los cinco filtros y sus límites; los ocho proyectos se abrieron desde cargas limpias en ambos idiomas y todas sus imágenes optimizadas terminaron con `complete=true` y `naturalWidth>0`.

La sesión tiene tres límites de evidencia, no atribuidos como defectos de aplicación: IAB no ofrece emulación de zoom 200%, no permite forzar `prefers-reduced-motion`, y la activación secuencial del cierre de un segundo diálogo mediante sus locators fue no determinista. El cierre por Escape, el cierre por puntero físico y la restauración de foco se comprobaron aisladamente; el inventario completo de los 16 estados de diálogo se ejecutó con una navegación limpia entre proyectos.

## Entorno

| Campo | Valor |
| --- | --- |
| Commit base | `aefc2bd` |
| Rama | `feature/project-catalog-blue-ios` |
| Fecha | 2026-08-10 |
| Node | `v24.18.1` |
| npm | `11.16.0` |
| Navegador | Codex In-app Browser; el runtime no expuso versión del motor |
| Servidor | Next.js 15.5.20, `npm start` de build optimizado |
| URL | `http://127.0.0.1:3108` (3000 estaba ocupado por otro proyecto del usuario) |

Línea base: `npm test` 39/39, `npm run lint` sin errores/warnings y `npm run build` con 14/14 páginas generadas.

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

- Filtros: ArrowRight, Home y End cambiaron selección y foco entre tabs. El intento de avanzar con Tab mediante `locator.press("Tab")` no movió el foco en IAB; se registra como limitación de la superficie, no como PASS de tabulación completa.
- Diálogo: cierre Escape, cierre por puntero y restauración al trigger primario se comprobaron aisladamente en ES/EN. La secuencia automatizada de múltiples cierres consecutivos fue no determinista en IAB y se reintentó desde cargas limpias para el inventario.
- Foco visible: el tab seleccionado enfocado expuso outline cyan de 2px, además de box-shadow/estado seleccionado.
- Status sin color: cada card/diálogo muestra texto (`EN DESARROLLO`, `EN EVOLUCIÓN`, `COMPLETADO` y equivalentes localizados), no solo color.
- Alt: todas las imágenes observadas tuvieron alt no vacío y cargaron; los alt de galería incorporan proyecto, label y posición.
- Target táctil del alcance: filtros, CTA de detalle, anterior/siguiente y close midieron al menos 44px de alto; close fue 44×44.
- Reduced motion: la preferencia actual fue `false`; existe la media query que elimina transición/animación del catálogo y backdrop. IAB no permitió forzar el media feature, por lo que la rama `reduce` queda verificada estructuralmente, no ejecutada.
- Zoom 200%: no ejecutado; IAB no expuso control de zoom. La matriz a 320px validó reflow estrecho, pero no se presenta como sustituto de zoom.
- Controles globales fuera del catálogo: los dots del BottomHud (11×11) y el botón MENU (~60×33.5) quedan como oportunidad de accesibilidad para una fase global posterior; no se modificaron por alcance.

## Gestos y scroll local

- Wheel físico dentro de `.projects-section`: PASS; scroll vertical local antes de entregar el gesto al track en el límite.
- Wheel físico dentro del body del diálogo: PASS; `scrollTop` aumentó y el transform horizontal quedó estable en los 16 estados inspeccionados.
- Touch: la decisión pura queda cubierta por tests (vertical nativo, horizontal al track, horizontal bloqueado en modal). IAB no expuso un dispositivo táctil real; no se afirma una prueba física touch.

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
- RED: nuevo test `repositions the active section to its new offset after a viewport resize` falló con `getResizedSectionOffset` undefined (1 failed, 7 passed).
- Fix: resolver el offset nuevo por índice activo, limitarlo a `max`, sincronizar target/current y aplicar el transform.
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

## Consola, hydration y baseline posterior

- Estado final IAB: consola error/warn `[]`, framework overlay ausente.
- Metadata observable: `/` entrega `lang="es"`, title, description y canonical `https://carlxs.dev`.
- Oportunidad posterior: `/en` también entrega `lang="es"`, descripción ES y canonical raíz. Se registra para la fase SEO/accessibility posterior; no se implementó SEO, GTM ni Lighthouse y no se inventan scores.

## Evidencia visual

- `docs/qa/screenshots/projects-390x844.png` — 390×844 exactos.
- `docs/qa/screenshots/projects-1440x900.png` — 1440×900 exactos; `scrollTop=14`, filtros `top=62`, navegación `bottom=843.563`.

## Verificación final

- `npm test`: PASS, 3 archivos y 40/40 tests.
- `npm run lint`: PASS, 0 errores/warnings.
- `npm run build`: PASS, 14/14 páginas estáticas generadas; `/` y `/en` incluidas.
- `git diff --check`: PASS.
