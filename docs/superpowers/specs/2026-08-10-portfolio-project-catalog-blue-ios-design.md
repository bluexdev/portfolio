# Diseño: catálogo visual de proyectos y Blue iOS

**Fecha:** 2026-08-10  
**Estado:** dirección visual aprobada; especificación pendiente de revisión final  
**Proyecto:** CARLXSDEV Portfolio

## 1. Objetivo

Rediseñar la sección de proyectos para que sea visual, escalable y fácil de explorar en escritorio y móvil; incorporar Blue iOS como proyecto destacado; añadir una imagen representativa a cada proyecto; y eliminar el problema actual en móvil, donde la introducción y las tarjetas forman un tramo horizontal de aproximadamente 2708 px y la primera tarjeta queda parcialmente fuera del viewport.

El resultado debe conservar la identidad pixel-art azul/negra del portfolio, su navegación global y el flujo horizontal entre secciones. El cambio se limita a la experiencia interna de la sección de proyectos: no convierte el sitio completo en una página vertical ni en un portfolio centrado únicamente en iOS.

## 2. Dirección seleccionada

Se implementará un catálogo filtrable con una jerarquía clara:

1. Encabezado breve de la sección.
2. Filtros de categorías reutilizables.
3. Blue iOS como primera tarjeta destacada.
4. Una selección visible de tarjetas dentro del viewport.
5. Controles explícitos anterior/siguiente y contador.
6. Vista de detalle vertical y legible.

Categorías iniciales:

- `DESTACADOS`
- `MOBILE`
- `WEB & COMMERCE`
- `IA & AUTO`
- `SYSTEMS`

Las categorías serán etiquetas múltiples, no carpetas excluyentes. Esto permite que Blue iOS aparezca en `DESTACADOS`, `MOBILE` e `IA & AUTO`, y deja preparada la estructura para futuros sitios corporativos, CMS y e-commerce sin duplicar proyectos.

Alternativas descartadas:

- Separar cada categoría en una sección global distinta: aumentaría excesivamente el largo del recorrido principal.
- Mantener el rail horizontal actual agrupando tarjetas: no resuelve las tarjetas cortadas ni el descubrimiento deficiente en móvil.

## 3. Inventario y categorización inicial

| Proyecto | Categorías | Medio principal |
| --- | --- | --- |
| Blue iOS | Destacados, Mobile, IA & Auto, Systems | Capturas reales de la aplicación iOS |
| BluJoy | Destacados, Web & Commerce | Capturas reales del sitio desplegado |
| ReparaFlow | Destacados, Web & Commerce, Systems | Capturas reales del producto desplegado |
| CARLXSDEV Portfolio | Destacados, Web & Commerce | Capturas locales/productivas existentes y actualizadas |
| Asistente IA | IA & Auto, Systems | Portada técnica basada en su arquitectura real |
| Cotizaciones | Web & Commerce, Systems | Portada técnica basada en su flujo real |
| MultiJugador | Systems | Portada técnica basada en su arquitectura realtime real |
| Automatización | IA & Auto, Systems | Portada técnica basada en sus workflows reales |

`DESTACADOS` tendrá un orden editorial explícito. Las demás categorías preservarán un orden estable definido por datos para que filtrar no produzca saltos arbitrarios.

## 4. Blue iOS

Blue iOS se presentará como cliente nativo para el ecosistema Blue, en desarrollo activo. La descripción será factual y evitará métricas, App Store o funciones no verificadas.

Contenido técnico permitido y comprobado en el código local:

- Swift y SwiftUI.
- Swift Concurrency y Observation.
- Comunicación en tiempo real mediante WebSocket.
- Captura y reproducción de voz nativa.
- Integraciones realtime con proveedores de IA.
- Identidad, enrolamiento y firma P256.
- Protección de privacidad con Face ID/LocalAuthentication.
- Pruebas unitarias, de integración y de interfaz.

Enlaces:

- Repositorio público: `https://github.com/bluexdev/Blue-iOS`
- Sin enlace de App Store.
- Sin publicar ni copiar código privado de Blue iOS V2.

Medios principales aprobados:

- Pantalla de voz/orbe.
- Pantalla de chat.
- Pantalla de privacidad con Face ID.

La tarjeta mostrará solo entre cuatro y siete tecnologías para mantener claridad; el detalle explicará el resto.

## 5. Tratamiento visual de imágenes

Todas las tarjetas tendrán una imagen, pero se distinguirán claramente dos clases:

- **Captura real:** para Blue iOS, BluJoy, ReparaFlow y el portfolio.
- **Portada técnica:** para proyectos sin interfaz pública o sin capturas disponibles.

Las portadas técnicas no simularán productos inexistentes. Representarán elementos verificables —arquitectura, datos, nodos, flujos, realtime o automatización— con la misma dirección visual del portfolio. No incluirán logotipos ajenos engañosos, cifras inventadas, pantallas falsas ni datos sensibles.

Procesamiento de assets:

- Formato preferente WebP o AVIF cuando Next.js pueda optimizarlo correctamente.
- Tamaños fuente suficientes para densidad 2x, sin cargar imágenes originales innecesariamente grandes.
- Relación de aspecto coherente por tipo de tarjeta.
- Recorte mediante `object-fit` y punto focal cuando corresponda.
- `alt` descriptivo específico; imágenes puramente decorativas tendrán `alt=""`.
- Capturas sin credenciales, información personal ni secretos visibles.

## 6. Comportamiento en escritorio

- La sección seguirá ocupando un viewport dentro del recorrido horizontal global.
- El encabezado se compactará para dejar visible contenido real de inmediato.
- Los filtros estarán sobre la colección y serán operables con ratón y teclado.
- Se verán dos o tres tarjetas según el ancho disponible, con Blue iOS usando mayor jerarquía en `DESTACADOS`.
- Los controles anterior/siguiente moverán una posición lógica, no una cantidad arbitraria de píxeles.
- El contador comunicará posición y total filtrado.
- La apertura del detalle no alterará de forma inestable el ancho total del track global.
- El detalle se mostrará como panel amplio superpuesto o contenido controlado dentro de la sección; no como un drawer cuyo ancho se anima y obliga a recalcular continuamente todo el documento.

## 7. Comportamiento en móvil

- El viewport mostrará el título, los filtros y una tarjeta completa centrada.
- No habrá scroll horizontal anidado para descubrir tarjetas.
- La navegación entre proyectos se realizará mediante botones anterior/siguiente suficientemente grandes y un contador; el gesto horizontal podrá añadirse solo si no interfiere con el desplazamiento principal y nunca será el único método.
- El botón `VER DETALLE` abrirá una vista vertical a pantalla completa o casi completa, con cierre visible, bloqueo del fondo y restauración del foco al cerrar.
- El detalle podrá desplazarse verticalmente de forma nativa e incluirá galería, descripción, stack y enlaces.
- Se respetarán safe areas, zoom del navegador y orientación horizontal.
- El contenido no dependerá de hover.

Objetivos mínimos de ancho: 320, 360, 375, 390, 414, 768, 1024 y escritorio amplio.

## 8. Modelo de datos y Sanity

El tipo `Project` y el schema de Sanity se ampliarán de forma compatible:

- `categories: ProjectCategory[]`
- `featured?: boolean`
- `featuredOrder?: number`
- opcionalmente metadatos de presentación estrictamente necesarios, sin convertir el CMS en un constructor visual.

El mapper deberá aplicar valores seguros cuando los documentos existentes no tengan las nuevas propiedades. El fallback local seguirá funcionando si Sanity no responde o no contiene proyectos.

La solución no dependerá de funciones exclusivas de Sanity Growth. Se mantendrán consultas GROQ simples, assets estándar, esquema y Studio compatibles con el nivel gratuito. No se borrarán datasets ni se migrará contenido de forma destructiva.

Los textos de interfaz, categorías y contenido de Blue iOS tendrán versiones ES/EN coherentes. Los proyectos existentes conservarán sus enlaces y detalles.

## 9. Arquitectura de componentes

La implementación separará responsabilidades:

- `Proyectos`: layout de la sección y encabezado.
- Catálogo/controlador: estado de categoría, índice activo y proyecto seleccionado.
- Filtros: semántica de tabs o botones según el patrón final, navegación por teclado y estados activos.
- Tarjeta de proyecto: presentación común con variante destacada.
- Navegación/paginación: anterior, siguiente, contador y límites.
- Detalle: diálogo/panel accesible con contenido vertical y galería.
- Helpers puros: filtrado, orden y normalización del índice activo.

Se evitarán listeners globales innecesarios, mediciones repetitivas del DOM y animaciones de ancho mediante `requestAnimationFrame`. Las transiciones preferirán `transform` y `opacity`, y se desactivarán o simplificarán con `prefers-reduced-motion`.

## 10. Accesibilidad y navegación

- Jerarquía de headings válida y un único nombre accesible por control.
- Foco visible con contraste suficiente.
- Activación completa por teclado: Tab, Enter/Espacio, Escape y flechas cuando el patrón de tabs lo permita.
- Al abrir el detalle: foco inicial predecible, contención de foco, cierre con Escape y retorno al disparador.
- Botones de al menos 44×44 px en móvil.
- Estado activo no comunicado únicamente mediante color.
- Enlaces externos con texto claro y `rel="noopener noreferrer"`.
- Contenido y controles utilizables con zoom al 200%.
- Sin pérdidas de información con `prefers-reduced-motion`.

## 11. Analítica

Se conservarán los eventos actuales y se añadirán, sin datos personales:

- cambio de categoría;
- navegación anterior/siguiente;
- apertura/cierre de detalle;
- clic en demo;
- clic en repositorio.

Los nombres de proyecto usarán el identificador estable existente.

## 12. Estrategia de pruebas y QA

### Pruebas automatizadas

- Tests unitarios de filtrado, orden editorial, categorías múltiples, categoría vacía e índice activo tras cambiar de filtro.
- Tests de configuración para asegurar URLs permitidas y presencia de medios en todos los proyectos.
- `npm test`.
- `npm run lint`.
- `npm run build` para validar tipos, rutas, imágenes y render de producción.

### Flujos como usuario real

Se probarán en navegador tanto ES como EN:

1. Entrar desde Inicio mediante `[ PROYECTOS ]`.
2. Recorrer todas las categorías.
3. Navegar hasta el primer y último proyecto y verificar límites/contador.
4. Abrir y cerrar cada detalle.
5. Comprobar galerías y textos largos.
6. Abrir demos y repositorios correctos.
7. Usar exclusivamente teclado.
8. Probar con reduced motion.
9. Volver a otras secciones sin pérdida de navegación global.
10. Recargar directamente en ambos idiomas y confirmar ausencia de errores de consola.

### Matriz visual responsive

- 320×568: teléfono compacto.
- 375×812 y 390×844: teléfonos actuales.
- 414×896: teléfono grande.
- 768×1024: tablet vertical.
- 1024×768: tablet horizontal/portátil pequeño.
- 1366×768 y 1440×900: escritorio.
- 1920×1080: escritorio amplio.

En cada tamaño se verificará: ausencia de overflow accidental, tarjeta completa, controles accesibles, texto sin recortes, apertura del detalle, safe areas, foco, navegación global y ausencia de solapamiento con TopBar/BottomHud.

### Calidad visual y rendimiento

- Capturas comparativas de escritorio y móvil.
- Revisión de consola, solicitudes fallidas y errores de hidratación.
- Verificación de carga diferida y tamaños de imagen.
- Revisión de cambios de layout durante la carga.
- Auditoría de accesibilidad y rendimiento en una compilación de producción.

Los defectos encontrados durante QA que pertenezcan a esta sección se corregirán antes del push. Problemas ajenos se documentarán y solo se modificarán si son pequeños, seguros y no alteran el alcance aprobado.

## 13. Despliegue y criterios de aceptación

Antes de publicar:

- revisar el diff completo y confirmar que no se incluyan `.env`, secretos, archivos locales de Blue iOS ni sesiones visuales de `.superpowers`;
- confirmar que todos los commits usen `bluexdev <50474521+bluexdev@users.noreply.github.com>`;
- ejecutar toda la verificación descrita;
- hacer push a GitHub solamente cuando el árbol esté limpio y las pruebas pasen;
- verificar el deployment de Vercel y repetir los flujos críticos contra producción.

La tarea estará completa cuando:

- Blue iOS esté primero y representado con información e imágenes reales;
- los ocho proyectos tengan medios útiles;
- los filtros funcionen y permitan crecimiento futuro;
- móvil no muestre tarjetas cortadas ni dependa del scroll horizontal interno;
- los detalles, demos y repositorios sean accesibles y correctos;
- ES/EN, lint, tests, build y QA visual pasen;
- el sitio desplegado coincida con el diseño aprobado y no presente errores de consola.
