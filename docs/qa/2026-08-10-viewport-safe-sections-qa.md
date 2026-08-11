# QA de secciones ajustadas al viewport

Fecha de ejecución: 2026-08-10–11

Rama: `feature/project-catalog-blue-ios`

Base funcional revisada: `85bfbc8`

Entorno: macOS 26.6, Agent Browser 0.33.2, Chrome for Testing 151.0.7922.77

## Resultado

PASS. Las siete secciones visibles caben sin desplazamiento vertical en los viewports normales, no generan desplazamiento horizontal de documento, no quedan debajo del HUD y conservan navegación exacta. En altura restringida se activa desplazamiento vertical deliberado y los últimos controles siguen siendo alcanzables.

No se reprodujo un defecto de aplicación nuevo durante esta ronda. Los defectos descubiertos durante las tareas de implementación quedaron cubiertos por regresiones antes de esta auditoría.

## Gates de código y producción

Comandos ejecutados desde el worktree:

```text
npm test
npm run lint
npx tsc --noEmit
git diff --check
npm run build
```

Resultados:

- Vitest: 11 archivos, 88/88 pruebas.
- ESLint: PASS, sin warnings.
- TypeScript: PASS.
- Diff check: PASS.
- Next.js 15.5.20: build PASS; 12 páginas generadas.
- `/` y `/en`: estáticas; los tres posts ES: SSG; robots y sitemap: estáticos.
- First Load JS: 154 kB en `/` y `/en`; compartido: 102 kB.

Para evitar mezclar caché de producción y desarrollo, el servidor 3111 se detuvo durante el build, se apartó `.next` y se levantó de nuevo. La URL local volvió a responder HTTP 200.

## Matriz responsive ES/EN

Se verificaron 56 casos: 7 secciones × 4 viewports × 2 idiomas.

Viewports:

- 390×844
- 768×1024
- 1366×768
- 1440×900

Secciones en cada idioma:

- Inicio / Home
- Perfil / Profile
- Trayecto / Journey
- Stack
- Proyectos / Projects
- Arcade
- Contacto / Contact

En los 56 casos:

- `scrollHeight === clientHeight` en la sección normal.
- `scrollWidth === clientWidth` en la sección.
- `documentElement.scrollWidth - innerWidth === 0`.
- Solape del contenido accionable con el HUD: 0 px.
- Overlay de error de Next.js: ausente.
- Errores de consola atribuibles a la aplicación: 0.
- Hash y sección activa: correctos.
- Transform final del carril: offset medido de la sección, sin quedar entre paneles.

Comprobación adicional manual en 1440×900:

```text
ES offsets: 0, -1440, -2880, -4320, -5760, -7200, -8640
EN offsets: 0, -1440, -2880, -4320, -5760, -7200, -8640
```

Los valores intermedios observados durante la animación convergieron al offset exacto; después del settle no quedó delta.

## Navegación y resize

- Wheel horizontal: una sección adyacente por ráfaga; no atraviesa múltiples secciones por momentum.
- Wheel vertical dentro de contenido: permanece nativo incluso en los límites.
- `Ctrl`/`Cmd` + wheel: no es interceptado por el carril.
- Touch horizontal: snap a una sección adyacente o endpoint.
- Resize escritorio→móvil→escritorio sobre Proyectos: `-5760 → -1560 → -5760`, hash conservado.
- Reduced motion emulado: `matchMedia('(prefers-reduced-motion: reduce)').matches === true`; navegación, contenido y resize siguen operativos.
- HUD ≤355 px: anterior/actual/siguiente con targets 44×44; desde 356 px: rail completo.
- TopBar y HUD exponen `aria-current` en la sección activa.

## Contenido denso y accesibilidad

### Perfil, Trayecto, Stack y Blog

- Perfil móvil: ambas páginas accesibles con botones de 44×44.
- Trayecto: tabs Experiencia/Logros y paginación preservan todos los elementos.
- Stack: 2/4/8 categorías por página según ancho; resize conserva el primer elemento visible.
- Blog: 1/2/3 cards por página; se habilitó solo mediante fixture temporal de QA y luego se restauró la configuración real.
- Estado de página localizado y anunciado mediante región viva.

### Proyectos

- Selector móvil: combobox con `aria-controls` hacia una región nombrada; tabs/tabpanel solo en escritorio.
- Los 8 proyectos son alcanzables mediante categorías y paginación.
- Blue iOS conserva dos marcos completos de iPhone en card y galería.
- El diálogo abre con foco en cerrar, permite recorrer el contenido, cierra con Escape y restaura el trigger exacto.
- En 720×450 el área usa fallback vertical y el paginador queda por encima del HUD.

### Arcade

- Resize del tablero: 638→308→638 sin realimentación por el tamaño intrínseco del canvas.
- Matriz normal: tablero, score, inicio y D-pad caben sin overflow.
- Ayuda: diálogo modal, foco contenido/restaurado y Escape.
- 720×450: sección `638/450`, canvas 330×240, CTA completo y D-pad con 23.4 px de separación al HUD al final del scroll.

### Contacto y menú móvil

- Exactamente cuatro CTA públicos: email, WhatsApp, LinkedIn y GitHub.
- No hay scroller horizontal anidado.
- `contact.json` contiene los seis campos públicos existentes, permite wrap y se presenta en modal portal montado en `document.body`.
- Modal: semántica, bloqueo de navegación, trap de foco, Escape, restauración y cleanup correctos.
- MobileMenu a 390×384: overflow vertical deliberado de 154 px, overflow horizontal 0 y Contacto alcanzable.

## Altura restringida y zoom

Se usó 720×450 como aproximación operativa de 1440×900 al 200%, además de los fallbacks de altura específicos de cada sección.

- Las secciones cambian de `overflow: clip` normal a `overflow-y: auto` solo en el fallback.
- Los controles finales se pueden desplazar completamente por encima del HUD.
- El documento no adquiere overflow horizontal.
- No se oculta contenido para conseguir el ajuste.

Limitación: Chrome headless no reproduce gesto táctil físico ni el rasterizado exacto del zoom de la UI del navegador; se validaron viewport equivalente, eventos touch emulados, media query y contratos unitarios.

## Capturas

- `docs/qa/screenshots/projects-390x844.png`: PNG real, 390×844.
- `docs/qa/screenshots/projects-1440x900.png`: PNG real, 1440×900.

Ambas capturas muestran el catálogo final con Blue iOS en marcos de iPhone, controles por encima del HUD y sin overflow horizontal.

## Conclusión

El rediseño viewport-safe queda aprobado para continuar con servicios, GTM, rendimiento y la QA de release. Esta aprobación no sustituye la matriz final posterior a la incorporación de la nueva sección Servicios ni las auditorías Lighthouse de producción.
