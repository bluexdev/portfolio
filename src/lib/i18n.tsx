import type { ReactNode } from "react";
import type { ProjectCategory } from "./types";

export type Locale = "es" | "en";

export const LOCALES: Locale[] = ["es", "en"];

/** prefijo de ruta por locale: es = raíz, en = /en */
export function localePath(locale: Locale, path = ""): string {
  const base = locale === "en" ? "/en" : "";
  return `${base}${path}` || "/";
}

export interface Dict {
  /** nombres de las secciones, en orden (la page filtra opcionales) */
  names: {
    inicio: string;
    perfil: string;
    trayecto: string;
    stack: string;
    servicios: string;
    proyectos: string;
    arcade: string;
    blog: string;
    contacto: string;
  };
  hud: { scroll: string; swipeHint: string; menuLabel: string; closeMenu: string };
  pager: {
    navigation: string;
    previous: string;
    next: string;
    status: string;
  };
  hero: {
    tag: string;
    sub: string;
    positioning: string;
    ctaServices: string;
    ctaProjects: string;
    ctaArcade: string;
    ctaContact: string;
  };
  perfil: {
    label: string;
    title: ReactNode;
    p1: ReactNode;
    p2: string;
    photoAlt: string;
    stats: { n: string; l: string }[];
    competencies: string[];
  };
  trayecto: {
    label: string;
    title: ReactNode;
    mission: string;
    unlocked: string;
    tierLegend: string;
    tierEpic: string;
    tierCommon: string;
    experienceTab: string;
    achievementsTab: string;
  };
  stack: { label: string; titleLead: string; titleAccent: string };
  servicios: {
    label: string;
    titleLead: string;
    titleAccent: string;
    intro: string;
    evidence: string;
    whatsapp: string;
    email: string;
    projectLink: string;
  };
  proyectos: {
    label: string;
    title: ReactNode;
    intro: ReactNode;
    scroll: string;
    verMas: string;
    resumen: string;
    cerrar: string;
    features: string;
    gallery: string;
    code: string;
    demo: string;
    heroPlaceholder: string;
    imgPlaceholder: string;
    impactLabel: string;
    blueVoiceScreen: string;
    blueChatScreen: string;
    categoryLabel: string;
    categories: Record<ProjectCategory, string>;
    previous: string;
    next: string;
    position: (current: number, total: number) => string;
    openDetail: string;
    closeDetail: string;
    dialogLabel: (project: string) => string;
    empty: string;
  };
  arcade: {
    label: string;
    title: ReactNode;
    copy: ReactNode;
    score: string;
    best: string;
    controls1: string;
    controls2: string;
    insert: ReactNode;
    press: string;
    overTitle: ReactNode;
    retry: string;
    help: string;
    helpTitle: string;
    closeHelp: string;
    up: string;
    down: string;
    left: string;
    right: string;
  };
  blog: {
    label: string;
    titleLead: string;
    titleAccent: string;
    read: string;
    back: string;
    by: string;
  };
  contacto: {
    label: string;
    titleLead: string;
    titleAccent: string;
    write: string;
    whatsapp: string;
    linkedin: string;
    github: string;
    details: string;
    detailsTitle: string;
    closeDetails: string;
    footer: string;
  };
}

export type ViewportSectionCopy = Pick<Dict, "pager" | "perfil" | "trayecto">;

export function getViewportSectionCopy(dict: Dict): ViewportSectionCopy {
  return {
    pager: dict.pager,
    perfil: dict.perfil,
    trayecto: dict.trayecto,
  };
}

export type DenseSectionCopy = Pick<Dict, "pager" | "stack" | "blog">;

export function getDenseSectionCopy(dict: Dict): DenseSectionCopy {
  return {
    pager: dict.pager,
    stack: dict.stack,
    blog: dict.blog,
  };
}

export type ServicesSectionCopy = Pick<Dict, "pager" | "servicios">;

export function getServicesSectionCopy(dict: Dict): ServicesSectionCopy {
  return { pager: dict.pager, servicios: dict.servicios };
}

export type ContactSectionCopy = Dict["contacto"];

export function getContactSectionCopy(dict: Dict): ContactSectionCopy {
  return dict.contacto;
}

const es: Dict = {
  names: {
    inicio: "INICIO",
    perfil: "PERFIL",
    trayecto: "TRAYECTO",
    stack: "STACK",
    servicios: "SERVICIOS",
    proyectos: "PROYECTOS",
    arcade: "ARCADE",
    blog: "BLOG",
    contacto: "CONTACTO",
  },
  hud: {
    scroll: "DESPLAZA",
    swipeHint: "► DESLIZA PARA EXPLORAR",
    menuLabel: "MENU",
    closeMenu: "Cerrar menú",
  },
  pager: {
    navigation: "Paginación de sección",
    previous: "Página anterior",
    next: "Página siguiente",
    status: "Página {current} de {total}",
  },
  hero: {
    tag: "CARLOS ALVAREZ PONCE",
    sub: "FULL STACK DEVELOPER · FOUNDER @ XBLUE · AI / AUTOMATION · LIMA, PE",
    positioning:
      "Desarrollo software en Lima, Perú, para empresas y equipos, con disponibilidad para proyectos locales y trabajo remoto en Latinoamérica e internacionalmente.",
    ctaServices: "[ SERVICIOS ]",
    ctaProjects: "[ PROYECTOS ]",
    ctaArcade: "[ ARCADE ]",
    ctaContact: "[ CONTACTO ]",
  },
  perfil: {
    label: "// PERFIL",
    title: (
      <>
        QUIÉN<span className="text-sky">_</span>SOY
      </>
    ),
    p1: (
      <>
        Desarrollador Full Stack con ~3 años de experiencia en entornos reales, especializado en{" "}
        <strong className="font-semibold text-white">Next.js, NestJS y JavaScript</strong>. Desarrollo
        y mantengo <strong className="font-semibold text-sky">BluJoy</strong>, un e-commerce en
        producción con autenticación JWT, pagos live vía Culqi y webhooks idempotentes, y{" "}
        <strong className="font-semibold text-sky">ReparaFlow</strong>, un SaaS multi-tenant con
        arquitectura completa (NestJS, Prisma, Docker, CI/CD) actualmente en evolución activa.
        Trabajo con principios SOLID, Clean Architecture y Git en flujos organizados.
      </>
    ),
    p2: "",
    photoAlt: "Foto de Carlos Alvarez Ponce",
    stats: [
      { n: "FULL STACK", l: "Next.js · NestJS · JavaScript" },
      { n: "~3 AÑOS", l: "en desarrollo de software" },
      { n: "PROD", l: "BluJoy · ReparaFlow" },
      { n: "LIMA", l: "Perú · Disponible remoto" },
    ],
    competencies: [
      "Pensamiento Analítico",
      "Resolución de Problemas",
      "Aprendizaje Autónomo",
      "Trabajo en Equipo",
      "Comunicación Efectiva",
      "Atención al Detalle",
      "Adaptabilidad",
      "Orientación a Resultados",
    ],
  },
  trayecto: {
    label: "// TRAYECTO",
    title: (
      <>
        QUEST<span className="text-sky">_</span>LOG
      </>
    ),
    mission: "✓ MISIÓN COMPLETADA",
    unlocked: "🏆 LOGROS DESBLOQUEADOS",
    tierLegend: "LEGENDARIO",
    tierEpic: "ÉPICO",
    tierCommon: "COMÚN",
    experienceTab: "EXPERIENCIA",
    achievementsTab: "LOGROS",
  },
  stack: {
    label: "// STACK_TÉCNICO",
    titleLead: "EL",
    titleAccent: "ARSENAL",
  },
  servicios: {
    label: "// SERVICIOS",
    titleLead: "SERVICIOS",
    titleAccent: "_DISPONIBLES",
    intro: "Soluciones respaldadas por sistemas y productos que puedes revisar en este portfolio.",
    evidence: "PROYECTOS RELACIONADOS",
    whatsapp: "HABLEMOS POR WHATSAPP ↗",
    email: "ESCRÍBEME ↗",
    projectLink: "Ver proyecto relacionado",
  },
  proyectos: {
    label: "// PROYECTOS",
    title: (
      <>
        OBRA
        <br />
        <span className="text-sky">SELECT.</span>
      </>
    ),
    intro: (
      <>
        Ocho sistemas entre producción, evolución activa y proyectos culminados. Pulsa{" "}
        <span className="text-cyan">VER MÁS</span> para desplegar el detalle.
      </>
    ),
    scroll: "DESPLAZA",
    verMas: "VER MÁS →",
    resumen: "RESUMEN",
    cerrar: "× CERRAR",
    features: "// CARACTERÍSTICAS",
    gallery: "// GALERÍA",
    code: "⌥ VER CÓDIGO ↗",
    demo: "▶ VER SITIO ↗",
    heroPlaceholder: "IMAGEN PRINCIPAL · SANITY CDN",
    imgPlaceholder: "IMAGEN",
    impactLabel: "// IMPACTO",
    blueVoiceScreen: "pantalla de voz",
    blueChatScreen: "pantalla de chat",
    categoryLabel: "Categoría de proyectos",
    categories: {
      featured: "DESTACADOS",
      mobile: "MOBILE",
      "web-commerce": "WEB & COMMERCE",
      "ai-automation": "IA & AUTO",
      systems: "SYSTEMS",
    },
    previous: "ANTERIOR",
    next: "SIGUIENTE",
    position: (current, total) => `${current} DE ${total}`,
    openDetail: "ABRIR DETALLE",
    closeDetail: "CERRAR DETALLE",
    dialogLabel: (project) => `Detalle del proyecto ${project}`,
    empty: "NO HAY PROYECTOS EN ESTA CATEGORÍA.",
  },
  arcade: {
    label: "// ARCADE.EXE",
    title: (
      <>
        SNAKE<span className="text-sky">{"//"}</span>DEV
      </>
    ),
    copy: (
      <>
        La culebra come <strong className="font-semibold text-cyan">tokens de stack</strong>. Cada
        uno suma 10 pts y acelera el juego. No choques con los muros ni contigo mismo.
      </>
    ),
    score: "SCORE",
    best: "BEST",
    controls1: "↑ ↓ ← →  /  W A S D  ·  D-PAD MÓVIL",
    controls2: "SPACE  INICIAR  ·  ESC  SALIR",
    insert: (
      <>
        INSERT
        <br />
        COIN
      </>
    ),
    press: "▶ PRESS START",
    overTitle: (
      <>
        GAME
        <br />
        OVER
      </>
    ),
    retry: "↻ REINTENTAR",
    help: "? CÓMO JUGAR",
    helpTitle: "CÓMO JUGAR",
    closeHelp: "CERRAR AYUDA",
    up: "Arriba",
    down: "Abajo",
    left: "Izquierda",
    right: "Derecha",
  },
  blog: {
    label: "// BLOG",
    titleLead: "DEV",
    titleAccent: "_LOG",
    read: "LEER →",
    back: "← VOLVER A DEV_LOG",
    by: "por",
  },
  contacto: {
    label: "// CONTACTO",
    titleLead: "INICIAR",
    titleAccent: "_CONEXIÓN",
    write: "✉ ESCRÍBEME",
    whatsapp: "✆ WHATSAPP",
    linkedin: "in LINKEDIN",
    github: "⌥ GITHUB",
    details: "VER CONTACTO.JSON",
    detailsTitle: "CONTACTO.JSON",
    closeDetails: "Cerrar contacto.json",
    footer: "CARLOS ALVAREZ PONCE · BUILT WITH PIXELS & ELECTRIC BLUE",
  },
};

const en: Dict = {
  names: {
    inicio: "HOME",
    perfil: "PROFILE",
    trayecto: "JOURNEY",
    stack: "STACK",
    servicios: "SERVICES",
    proyectos: "PROJECTS",
    arcade: "ARCADE",
    blog: "BLOG",
    contacto: "CONTACT",
  },
  hud: {
    scroll: "SCROLL",
    swipeHint: "► SWIPE TO EXPLORE",
    menuLabel: "MENU",
    closeMenu: "Close menu",
  },
  pager: {
    navigation: "Section pagination",
    previous: "Previous page",
    next: "Next page",
    status: "Page {current} of {total}",
  },
  hero: {
    tag: "CARLOS ALVAREZ PONCE",
    sub: "FULL STACK DEVELOPER · FOUNDER @ XBLUE · AI / AUTOMATION · LIMA, PE",
    positioning:
      "I build software from Lima, Peru, for companies and teams, available for local projects and remote work across Latin America and internationally.",
    ctaServices: "[ SERVICES ]",
    ctaProjects: "[ PROJECTS ]",
    ctaArcade: "[ ARCADE ]",
    ctaContact: "[ CONTACT ]",
  },
  perfil: {
    label: "// PROFILE",
    title: (
      <>
        WHO<span className="text-sky">_</span>AM_I
      </>
    ),
    p1: (
      <>
        Full Stack Developer with ~3 years of real-world experience, specialized in{" "}
        <strong className="font-semibold text-white">Next.js, NestJS and JavaScript</strong>. I build
        and maintain <strong className="font-semibold text-sky">BluJoy</strong>, a production
        e-commerce product with JWT authentication, live Culqi payments and idempotent webhooks, and{" "}
        <strong className="font-semibold text-sky">ReparaFlow</strong>, a multi-tenant SaaS with a
        complete architecture (NestJS, Prisma, Docker, CI/CD) currently in active evolution. I work
        with SOLID principles, Clean Architecture and organized Git flows.
      </>
    ),
    p2: "",
    photoAlt: "Photo of Carlos Alvarez Ponce",
    stats: [
      { n: "FULL STACK", l: "Next.js · NestJS · JavaScript" },
      { n: "~3 YRS", l: "building software" },
      { n: "PROD", l: "BluJoy · ReparaFlow" },
      { n: "LIMA", l: "Peru · Remote available" },
    ],
    competencies: [
      "Analytical Thinking",
      "Problem Solving",
      "Self-Directed Learning",
      "Teamwork",
      "Effective Communication",
      "Attention to Detail",
      "Adaptability",
      "Results-Driven",
    ],
  },
  trayecto: {
    label: "// JOURNEY",
    title: (
      <>
        QUEST<span className="text-sky">_</span>LOG
      </>
    ),
    mission: "✓ MISSION COMPLETE",
    unlocked: "🏆 ACHIEVEMENTS UNLOCKED",
    tierLegend: "LEGENDARY",
    tierEpic: "EPIC",
    tierCommon: "COMMON",
    experienceTab: "EXPERIENCE",
    achievementsTab: "ACHIEVEMENTS",
  },
  stack: {
    label: "// TECH_STACK",
    titleLead: "THE",
    titleAccent: "ARSENAL",
  },
  servicios: {
    label: "// SERVICES",
    titleLead: "AVAILABLE",
    titleAccent: "_SERVICES",
    intro: "Solutions backed by systems and products you can review throughout this portfolio.",
    evidence: "RELATED PROJECTS",
    whatsapp: "LET'S TALK ON WHATSAPP ↗",
    email: "EMAIL ME ↗",
    projectLink: "View related project",
  },
  proyectos: {
    label: "// PROJECTS",
    title: (
      <>
        SELECT
        <br />
        <span className="text-sky">WORKS.</span>
      </>
    ),
    intro: (
      <>
        Eight systems across production, active evolution and completed projects. Press{" "}
        <span className="text-cyan">SEE MORE</span> to expand the details.
      </>
    ),
    scroll: "SCROLL",
    verMas: "SEE MORE →",
    resumen: "SUMMARY",
    cerrar: "× CLOSE",
    features: "// FEATURES",
    gallery: "// GALLERY",
    code: "⌥ VIEW CODE ↗",
    demo: "▶ VIEW LIVE ↗",
    heroPlaceholder: "HERO IMAGE · SANITY CDN",
    imgPlaceholder: "IMAGE",
    impactLabel: "// IMPACT",
    blueVoiceScreen: "voice screen",
    blueChatScreen: "chat screen",
    categoryLabel: "Project category",
    categories: {
      featured: "FEATURED",
      mobile: "MOBILE",
      "web-commerce": "WEB & COMMERCE",
      "ai-automation": "AI & AUTOMATION",
      systems: "SYSTEMS",
    },
    previous: "PREVIOUS",
    next: "NEXT",
    position: (current, total) => `${current} OF ${total}`,
    openDetail: "OPEN DETAILS",
    closeDetail: "CLOSE DETAILS",
    dialogLabel: (project) => `${project} project details`,
    empty: "NO PROJECTS IN THIS CATEGORY.",
  },
  arcade: {
    label: "// ARCADE.EXE",
    title: (
      <>
        SNAKE<span className="text-sky">{"//"}</span>DEV
      </>
    ),
    copy: (
      <>
        The snake eats <strong className="font-semibold text-cyan">stack tokens</strong>. Each one
        is worth 10 pts and speeds up the game. Don&apos;t hit the walls or yourself.
      </>
    ),
    score: "SCORE",
    best: "BEST",
    controls1: "↑ ↓ ← →  /  W A S D  ·  TOUCH D-PAD",
    controls2: "SPACE  START  ·  ESC  QUIT",
    insert: (
      <>
        INSERT
        <br />
        COIN
      </>
    ),
    press: "▶ PRESS START",
    overTitle: (
      <>
        GAME
        <br />
        OVER
      </>
    ),
    retry: "↻ RETRY",
    help: "? HOW TO PLAY",
    helpTitle: "HOW TO PLAY",
    closeHelp: "CLOSE HELP",
    up: "Up",
    down: "Down",
    left: "Left",
    right: "Right",
  },
  blog: {
    label: "// BLOG",
    titleLead: "DEV",
    titleAccent: "_LOG",
    read: "READ →",
    back: "← BACK TO DEV_LOG",
    by: "by",
  },
  contacto: {
    label: "// CONTACT",
    titleLead: "START",
    titleAccent: "_CONNECTION",
    write: "✉ EMAIL ME",
    whatsapp: "✆ WHATSAPP",
    linkedin: "in LINKEDIN",
    github: "⌥ GITHUB",
    details: "VIEW CONTACT.JSON",
    detailsTitle: "CONTACT.JSON",
    closeDetails: "Close contact.json",
    footer: "CARLOS ALVAREZ PONCE · BUILT WITH PIXELS & ELECTRIC BLUE",
  },
};

const DICTS: Record<Locale, Dict> = { es, en };

export function getDict(locale: Locale): Dict {
  return DICTS[locale] ?? DICTS.es;
}
