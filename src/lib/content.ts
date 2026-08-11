import type {
  Achievement,
  Experience,
  HomeData,
  Post,
  Project,
  SiteSettings,
  SkillCategory,
  Stat,
} from "./types";
import { PROJECT_MEDIA } from "./projectCatalog";

/**
 * Contenido de respaldo (idéntico a la referencia de diseño).
 * Cuando Sanity está configurado, estos datos se migran a documentos
 * y este archivo queda solo como fallback para desarrollo local.
 */

export const COMPETENCIES = [
  "Pensamiento Analítico",
  "Resolución de Problemas",
  "Aprendizaje Autónomo",
  "Trabajo en Equipo",
  "Comunicación Efectiva",
  "Atención al Detalle",
  "Adaptabilidad",
  "Orientación a Resultados",
];

export const STATS: Stat[] = [
  { n: "FULL STACK", l: "Next.js · NestJS · JavaScript" },
  { n: "~3 AÑOS", l: "en desarrollo de software" },
  { n: "PROD", l: "BluJoy · ReparaFlow" },
  { n: "LIMA", l: "Perú · Disponible remoto" },
];

/** Techs core: borde cyan + texto #9FEFFF en la sección STACK */
export const CORE_TECHS = ["Next.js", "TypeScript", "PostgreSQL", "Python", "FastAPI", "Docker"];

export const SKILLS: SkillCategory[] = [
  {
    title: "BACKEND",
    items: [
      { label: "Python", icon: "python" },
      { label: "FastAPI", icon: "fastapi" },
      { label: "Node.js", icon: "nodedotjs" },
      { label: "NestJS", icon: "nestjs" },
      { label: "TypeScript", icon: "typescript" },
    ],
  },
  {
    title: "FRONTEND",
    items: [
      { label: "Next.js", icon: "nextdotjs" },
      { label: "React", icon: "react" },
      { label: "Vue.js", icon: "vuedotjs" },
      { label: "Angular", icon: "angular" },
      { label: "Tailwind v4", icon: "tailwindcss" },
    ],
  },
  {
    title: "DATABASES",
    items: [
      { label: "PostgreSQL", icon: "postgresql" },
      { label: "MySQL", icon: "mysql" },
      { label: "Prisma", icon: "prisma" },
      { label: "Redis", icon: "redis" },
      { label: "Supabase", icon: "supabase" },
    ],
  },
  {
    title: "DEVOPS",
    items: [
      { label: "Docker", icon: "docker" },
      { label: "Nginx", icon: "nginx" },
      { label: "GitHub Actions", icon: "githubactions" },
      { label: "Vercel", icon: "vercel" },
      { label: "Railway", icon: "railway" },
    ],
  },
  {
    title: "TESTING",
    items: [
      { label: "Vitest", icon: "vitest" },
      { label: "Jest", icon: "jest" },
      { label: "Postman", icon: "postman" },
      { label: "TDD", icon: "" },
      { label: "BDD", icon: "" },
    ],
  },
  {
    title: "MOBILE",
    items: [
      { label: "Swift", icon: "" },
      { label: "SwiftUI", icon: "" },
      { label: "Kotlin", icon: "" },
      { label: "Jetpack Compose", icon: "" },
      { label: "Flutter", icon: "" },
    ],
  },
  {
    title: "IA / AUTO",
    items: [
      { label: "OpenAI API", icon: "" },
      { label: "N8N", icon: "n8n" },
      { label: "Make", icon: "make" },
      { label: "Google Apps Script", icon: "googleappsscript" },
      { label: "AppSheet", icon: "google" },
      { label: "Google Sheets", icon: "googlesheets" },
      { label: "Webhooks", icon: "" },
      { label: "WhatsApp", icon: "whatsapp" },
    ],
  },
  {
    title: "ARQUITECTURA",
    items: [
      { label: "SOLID", icon: "" },
      { label: "POO", icon: "" },
      { label: "Clean Arch", icon: "" },
      { label: "DDD", icon: "" },
      { label: "UML", icon: "" },
    ],
  },
  {
    title: "LENGUAJES",
    items: [
      { label: "TypeScript", icon: "typescript" },
      { label: "Python", icon: "python" },
      { label: "Java", icon: "openjdk" },
      { label: "C#", icon: "dotnet" },
      { label: "PHP", icon: "php" },
    ],
  },
];

export const FALLBACK_EXPERIENCE: Experience[] = [
  {
    role: "Desarrollador Full Stack y Automatización",
    org: "Driven",
    location: "Remoto · MAY 2026 — AGO 2026",
    bullets: [
      "Desarrollo full stack de reportes, APIs y lógica de negocio",
      "Integración de GoHighLevel con Drivenbox mediante APIs, webhooks y WebSockets",
      "Migración y validación de datos desde Google Sheets hacia PostgreSQL",
      "Desarrollo de Drivenbox ERP con NestJS, React y PostgreSQL",
      "Automatizaciones con Apps Script, mantenimiento de VPS y documentación técnica",
    ],
  },
  {
    role: "Desarrollador Full Stack y Automatización",
    org: "Karina Import",
    location: "Lima, Perú · FEB 2025 — MAR 2026",
    bullets: [
      "Desarrollo web a medida, WordPress y WooCommerce con integración Bsale",
      "Asistente empresarial con IA para web, Facebook, Instagram y WhatsApp",
      "Sistema de cotizaciones con Next.js, React, Node.js, Appwrite, PDF y WhatsApp",
      "Automatizaciones con ManyChat, N8N, Make y Google Apps Script",
    ],
  },
  {
    role: "Analista de Soporte TI",
    org: "Fertigyn",
    location: "Lima, Perú · MAY 2023 — ENE 2025",
    bullets: [
      "Soporte de hardware y software presencial y remoto mediante TeamViewer",
      "Evaluación funcional de software médico y levantamiento de necesidades",
      "Aplicaciones internas con AppSheet, prototipos y documentación de usuario",
    ],
  },
];

export const FALLBACK_ACHIEVEMENTS: Achievement[] = [
  {
    name: "Cybersecurity Professional Certificate",
    issuer: "Google",
    tier: "legend",
    category: "SEC",
  },
  { name: "AI Skills Fest 2026", issuer: "Microsoft", tier: "epic", category: "IA" },
  { name: "Foundations of Cybersecurity", issuer: "Google", tier: "epic", category: "SEC" },
  { name: "Google UX Design", issuer: "Google", tier: "epic", category: "UX" },
  { name: "Python", issuer: "Platzi", tier: "epic", category: "CODE" },
  { name: "Intro to Threat Modeling", issuer: "Microsoft", tier: "epic", category: "SEC" },
  { name: "Computational Social Science", issuer: "UC Davis", tier: "std", category: "DATA" },
  { name: "Intro to Cybersecurity", issuer: "Cisco", tier: "std", category: "SEC" },
  { name: "Networking Basics", issuer: "Cisco", tier: "std", category: "NET" },
  { name: "NDG Linux Unhatched", issuer: "Cisco NetAcad", tier: "std", category: "OPS" },
  { name: "Introduction to MongoDB", issuer: "MongoDB", tier: "std", category: "DB" },
  { name: "Scrum Fundamentals Certified", issuer: "VMEdu", tier: "std", category: "AGILE" },
  { name: "Six Sigma Yellow Belt", issuer: "6sigmastudy", tier: "std", category: "AGILE" },
  { name: "Pruebas de Software", issuer: "Código Facilito", tier: "std", category: "QA" },
  { name: "Programming with MATLAB", issuer: "Vanderbilt", tier: "std", category: "CODE" },
  { name: "Excel Skills for Business", issuer: "Macquarie", tier: "std", category: "DATA" },
  { name: "Frontend Developer", issuer: "Platzi", tier: "std", category: "CODE" },
  { name: "HTML y CSS", issuer: "Platzi", tier: "std", category: "CODE" },
  { name: "ECMAScript 6+", issuer: "Platzi", tier: "std", category: "CODE" },
  { name: "JavaScript Engine V8", issuer: "Platzi", tier: "std", category: "CODE" },
];

export const FALLBACK_PROJECTS: Project[] = [
  {
    id: "blue-ios",
    categories: ["featured", "mobile", "ai-automation", "systems"],
    featuredOrder: 0,
    name: "Blue iOS",
    tag: "NATIVE / IA",
    status: "EN DESARROLLO",
    hue: 208,
    seed: 26,
    previewVariant: "chat",
    summary:
      "Cliente nativo del ecosistema Blue para conversar por voz y chat con un agente personal distribuido, seguro y disponible entre dispositivos.",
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
    galleryUrls: [...PROJECT_MEDIA["blue-ios"].gallery],
    longDesc:
      "Blue iOS es el cliente móvil nativo de Blue, una plataforma de agente personal distribuido inspirada en una experiencia tipo Jarvis. La app conecta voz y chat en tiempo real con el núcleo de Blue mediante una arquitectura desacoplada, identidad P256 y privacidad con Face ID. La plataforma macro incorpora tareas durables, memoria protegida y agentes conectados; su hoja de ruta contempla continuidad entre dispositivos, operación omnicanal y control seguro del hogar.",
    metrics: [],
    features: [
      "Captura y reproducción de audio nativo con AVAudioEngine",
      "Comunicación WebSocket en tiempo real con proveedores de IA",
      "Identidad, enrolamiento y firmas P256",
      "Protección de privacidad con Face ID y LocalAuthentication",
      "Pruebas unitarias, de integración y de interfaz",
      "Cliente desacoplado del núcleo distribuido de Blue",
      "Hoja de ruta: continuidad multidispositivo, canales y hogar conectado",
    ],
  },
  {
    id: "blujoy",
    categories: ["featured", "web-commerce"],
    featuredOrder: 1,
    name: "BluJoy",
    tag: "E-COMMERCE",
    status: "EN EVOLUCIÓN",
    hue: 222,
    seed: 7,
    previewVariant: "shop",
    summary:
      "E-commerce de regalos digitales en producción, con pagos live, JWT y evolución activa sobre Vercel.",
    bullets: [
      "Checkout, órdenes y fulfillment automático vía API Routes",
      "Pagos Culqi en vivo con webhooks idempotentes + Zod",
      "JWT y tokens HMAC para endpoints sensibles",
      "Producto activo con mejoras continuas de UX, checkout y operaciones",
    ],
    stack: ["Next.js", "TypeScript", "Supabase", "Culqi", "Cloudflare R2"],
    hasDetail: true,
    repoUrl: "https://github.com/bluexdev",
    demoUrl: "https://blujoy.vercel.app/",
    heroUrl: PROJECT_MEDIA.blujoy.hero,
    galleryUrls: [...PROJECT_MEDIA.blujoy.gallery],
    longDesc:
      "BluJoy es una tienda de regalos digitales que diseñé de extremo a extremo: modelo de datos relacional en Supabase, flujo de pago con Culqi en modo live y generación automática de assets tras la compra. Todo corre en Vercel Production con un pipeline de build y deploy probado.",
    metrics: [
      { k: "ROL", v: "Full-stack" },
      { k: "AÑO", v: "2025" },
      { k: "ESTADO", v: "Producción" },
    ],
    impactMetrics: [
      { k: "LCP", v: "~1.2s" },
      { k: "ÓRDENES", v: "300+" },
      { k: "COBROS DUP.", v: "0" },
    ],
    features: [
      "APIs REST para checkout, órdenes, webhooks y fulfillment",
      "Webhooks idempotentes y validación de datos con Zod",
      "Rate limiting con Upstash Redis",
      "Pruebas con Vitest dentro del pipeline de deploy",
    ],
  },
  {
    id: "reparaflow",
    categories: ["featured", "web-commerce", "systems"],
    featuredOrder: 2,
    name: "ReparaFlow",
    tag: "SaaS",
    status: "EN EVOLUCIÓN",
    hue: 205,
    seed: 13,
    previewVariant: "kanban",
    summary:
      "SaaS multi-tenant para centros de reparación, desplegado y en evolución activa.",
    bullets: [
      "Backend NestJS + Prisma + PostgreSQL",
      "Dockerizado con Nginx como reverse proxy",
      "CI/CD con GitHub Actions y deploy en Railway",
      "Producto vivo con arquitectura multi-tenant en expansión",
    ],
    stack: ["NestJS", "React", "Prisma", "Docker", "Railway"],
    hasDetail: true,
    repoUrl: "https://github.com/bluexdev",
    demoUrl: "https://reparaflow.tech/",
    heroUrl: PROJECT_MEDIA.reparaflow.hero,
    galleryUrls: [...PROJECT_MEDIA.reparaflow.gallery],
    longDesc:
      "ReparaFlow es un SaaS personal en desarrollo activo donde diseñé la arquitectura completa: API NestJS con Prisma sobre PostgreSQL, frontend React + Vite + Tailwind 4, contenerización con Docker y un pipeline CI/CD con despliegue en Railway.",
    metrics: [
      { k: "ROL", v: "Arquitecto" },
      { k: "AÑO", v: "2026" },
      { k: "ESTADO", v: "En desarrollo" },
    ],
    features: [
      "Autenticación JWT y control de acceso a la API",
      "Nginx como reverse proxy sobre contenedores",
      "Pruebas unitarias e integración en módulos críticos",
      "Documentación técnica de arquitectura y endpoints",
    ],
  },
  {
    id: "portfolio",
    categories: ["featured", "web-commerce"],
    featuredOrder: 3,
    name: "CARLXSDEV Portfolio",
    tag: "PORTFOLIO",
    status: "COMPLETADO",
    hue: 198,
    seed: 64,
    previewVariant: "dash",
    summary:
      "Portfolio personal pixel-art desplegado en carlxs.dev, diseñado como embudo de conversión para recruiters.",
    bullets: [
      "Next.js App Router con diseño horizontal, ES/EN y Sanity Studio",
      "WhatsApp directo, analytics y metadata SEO",
      "Deploy productivo en Vercel con dominio carlxs.dev",
    ],
    stack: ["Next.js", "TypeScript", "Sanity", "Vercel", "Analytics"],
    hasDetail: true,
    repoUrl: "https://github.com/bluexdev/portfolio",
    demoUrl: "https://carlxs.dev",
    heroUrl: PROJECT_MEDIA.portfolio.hero,
    galleryUrls: [...PROJECT_MEDIA.portfolio.gallery],
    longDesc:
      "CARLXSDEV Portfolio es mi sitio personal llevado a producción como una experiencia pixel-art funcional: navegación horizontal, contenido bilingüe, integración con Sanity, contacto por WhatsApp y eventos de conversión para medir interés real de recruiters.",
    metrics: [
      { k: "ROL", v: "Full-stack" },
      { k: "DEPLOY", v: "Vercel" },
      { k: "DOMINIO", v: "carlxs.dev" },
    ],
    impactMetrics: [
      { k: "SEO", v: "JSON-LD" },
      { k: "IDIOMAS", v: "ES/EN" },
      { k: "CONV.", v: "Contacto + WA" },
    ],
    features: [
      "Sistema visual pixel-art responsive con navegación por secciones",
      "Sanity Studio personalizado para administrar contenido e imágenes",
      "Eventos de analytics para WhatsApp, proyectos y secciones vistas",
      "Metadata, sitemap, JSON-LD, OG image y favicon propio",
    ],
  },
  {
    id: "asistente",
    categories: ["ai-automation", "systems"],
    name: "Asistente IA",
    tag: "IA / API",
    status: "COMPLETADO",
    hue: 190,
    seed: 21,
    previewVariant: "chat",
    summary:
      "API REST que conecta inventario empresarial con consultas en lenguaje natural en tiempo real.",
    bullets: [
      "FastAPI + OpenAI para stock, precios y disponibilidad",
      "Memoria conversacional con Redis",
      "Integración Web, Facebook e Instagram",
    ],
    stack: ["Python", "FastAPI", "OpenAI", "PostgreSQL", "Redis"],
    hasDetail: true,
    repoUrl: "https://github.com/bluexdev",
    heroUrl: PROJECT_MEDIA.asistente.hero,
    galleryUrls: [...PROJECT_MEDIA.asistente.gallery],
    longDesc:
      "Asistente inteligente empresarial: una API REST en Python con FastAPI conectada al sistema de inventario, que responde consultas en lenguaje natural sobre stock, precios y disponibilidad en tiempo real usando OpenAI, con memoria de sesión en Redis.",
    metrics: [
      { k: "ROL", v: "Backend" },
      { k: "CANALES", v: "Web/FB/IG" },
      { k: "ESTADO", v: "En empresa" },
    ],
    features: [
      "Consultas en lenguaje natural vía OpenAI API",
      "Memoria conversacional y sesiones con Redis",
      "Integración con WhatsApp, Facebook e Instagram",
      "Caché y consultas eficientes a PostgreSQL",
    ],
  },
  {
    id: "cotizaciones",
    categories: ["web-commerce", "systems"],
    name: "Cotizaciones",
    tag: "DASHBOARD",
    status: "COMPLETADO",
    hue: 172,
    seed: 33,
    previewVariant: "dash",
    summary:
      "Plataforma de gestión de clientes, productos y cotizaciones con panel administrativo.",
    bullets: [
      "Exportación e impresión de cotizaciones en PDF",
      "WhatsApp Cloud API para comunicación automática",
      "Dashboard administrativo completo",
    ],
    stack: ["Node.js", "PostgreSQL", "WhatsApp API"],
    hasDetail: false,
    repoUrl: "https://github.com/bluexdev",
    heroUrl: PROJECT_MEDIA.cotizaciones.hero,
    galleryUrls: [...PROJECT_MEDIA.cotizaciones.gallery],
    longDesc: "",
    metrics: [],
    features: [],
  },
  {
    id: "multijugador",
    categories: ["systems"],
    name: "MultiJugador",
    tag: "REALTIME",
    status: "COMPLETADO",
    hue: 248,
    seed: 42,
    previewVariant: "rooms",
    summary:
      "Juego tipo Ahorcado online con salas privadas y sincronización de estado en tiempo real.",
    bullets: [
      "WebSockets para estado sincronizado entre jugadores",
      "Chat en tiempo real dentro de cada sala",
      "Autenticación JWT para proteger salas privadas",
    ],
    stack: ["React", "Node.js", "WebSockets", "JWT"],
    hasDetail: true,
    repoUrl: "https://github.com/bluexdev",
    heroUrl: PROJECT_MEDIA.multijugador.hero,
    galleryUrls: [...PROJECT_MEDIA.multijugador.gallery],
    longDesc:
      "Un juego multijugador tipo Ahorcado con salas privadas, chat en vivo y sincronización de estado entre usuarios mediante WebSockets. La autenticación JWT identifica a cada jugador y protege el acceso a las salas.",
    metrics: [
      { k: "ROL", v: "Full-stack" },
      { k: "TIPO", v: "Realtime" },
      { k: "ESTADO", v: "Personal" },
    ],
    features: [
      "Sincronización de estado en tiempo real con WebSockets",
      "Salas privadas protegidas con JWT",
      "Chat en vivo por sala",
      "Lógica de juego y turnos en el servidor",
    ],
  },
  {
    id: "automatizacion",
    categories: ["ai-automation", "systems"],
    name: "Automatización",
    tag: "WORKFLOWS",
    status: "COMPLETADO",
    hue: 210,
    seed: 55,
    previewVariant: "flow",
    summary:
      "Flujos automatizados de integración entre plataformas, self-hosted en la nube.",
    bullets: [
      "N8N self-hosted en DigitalOcean",
      "Google Sheets + Apps Script para flujos operativos",
      "Webhooks/API para sincronizar CRM y oportunidades",
    ],
    stack: ["N8N", "Make", "Google Apps Script", "AppSheet", "Webhooks"],
    hasDetail: false,
    repoUrl: "https://github.com/bluexdev",
    heroUrl: PROJECT_MEDIA.automatizacion.hero,
    galleryUrls: [...PROJECT_MEDIA.automatizacion.gallery],
    longDesc: "",
    metrics: [],
    features: [],
  },
];

export const FALLBACK_POSTS: Post[] = [
  {
    slug: "webhooks-idempotentes-culqi",
    glyph: "▚",
    tag: "PAGOS",
    publishedAt: "2026.05.18",
    readingTime: "6 min",
    title: "Webhooks idempotentes con Culqi",
    excerpt:
      "Cómo evité cobros duplicados validando firmas HMAC y deduplicando eventos antes de tocar la base de datos.",
    body: [
      "Un webhook de pagos que se procesa dos veces significa un cobro duplicado, un fulfillment doble o un inventario roto. Culqi —como casi todas las pasarelas— reintenta la entrega cuando no recibe un 200 a tiempo, así que la idempotencia no es opcional: es parte del contrato.",
      "El primer paso es validar la firma HMAC de cada evento antes de hacer cualquier otra cosa. Si la firma no coincide con el secreto compartido, el evento se descarta con un 401 y se registra el intento. Esto elimina de raíz los eventos falsificados.",
      "El segundo paso es deduplicar: cada evento trae un identificador único que guardo en una tabla de eventos procesados con un índice único. Si el insert falla por conflicto, el evento ya fue procesado y respondo 200 sin tocar nada más. Solo después de pasar ambos filtros el evento llega a la lógica de negocio.",
      "Con este patrón, los reintentos de Culqi se vuelven inofensivos y el sistema puede procesar el mismo evento N veces con exactamente un efecto.",
    ],
  },
  {
    slug: "fastapi-openai-inventario",
    glyph: "◆",
    tag: "IA",
    publishedAt: "2026.04.02",
    readingTime: "8 min",
    title: "FastAPI + OpenAI sobre tu inventario",
    excerpt:
      "Consultas en lenguaje natural a stock y precios reales, con memoria conversacional en Redis.",
    body: [
      "«¿Cuántas unidades quedan del producto X y a qué precio?» es una pregunta que cualquier vendedor hace decenas de veces al día. Conectar un modelo de lenguaje directamente al inventario convierte esa pregunta en una consulta de un segundo, desde la web, Facebook o Instagram.",
      "La arquitectura es una API REST en FastAPI que expone un endpoint de conversación. Cada mensaje pasa por OpenAI con function calling: el modelo decide si necesita consultar stock, precios o disponibilidad, y la API ejecuta la consulta real contra PostgreSQL con parámetros validados.",
      "La memoria conversacional vive en Redis con TTL por sesión: el contexto de los últimos mensajes se serializa y se recupera en cada turno, lo que permite preguntas de seguimiento («¿y en color azul?») sin repetir toda la consulta.",
      "El resultado: los canales de atención responden con datos reales en tiempo real, y el equipo humano solo interviene cuando la conversación lo requiere.",
    ],
  },
  {
    slug: "cicd-github-actions-railway",
    glyph: "⚙",
    tag: "DEVOPS",
    publishedAt: "2026.02.21",
    readingTime: "5 min",
    title: "CI/CD real con GitHub Actions y Railway",
    excerpt:
      "Pipeline de build, test y deploy con ramas organizadas y rollback rápido en proyectos contenerizados.",
    body: [
      "Un pipeline de CI/CD no tiene que ser complejo para ser real: build, test y deploy automáticos en cada push a main, y previews por rama cuando el proyecto lo amerita.",
      "En GitHub Actions el workflow construye la imagen Docker, corre las pruebas (Vitest o Jest según el proyecto) y solo si todo pasa dispara el deploy en Railway. Las ramas siguen un flujo organizado: feature → develop → main, con PRs revisados antes de mezclar.",
      "El rollback es la parte que casi nadie prepara: en Railway basta con redeployar la imagen anterior, así que el pipeline etiqueta cada build con el SHA del commit. Volver a la versión estable toma menos de un minuto.",
      "Con esto, cada cambio llega a producción por el mismo camino probado, y ningún deploy depende de pasos manuales.",
    ],
  },
];

export const FALLBACK_SETTINGS: SiteSettings = {
  availabilityText: "DISPONIBLE — ROLES FULL STACK · BACKEND · AUTOMATIZACIÓN",
  availabilityTextEn: "AVAILABLE — FULL STACK · BACKEND · AUTOMATION ROLES",
  email: "carmm41@gmail.com",
  phone: "+51938847564",
  phoneDisplay: "+51 938 847 564",
  github: "https://github.com/bluexdev",
  linkedin: "https://linkedin.com/in/carlos-alvarez-ponce",
  location: "Lima, Perú",
  locationEn: "Lima, Peru",
  showBlog: false,
  showTrayecto: true,
  showLinkedinCta: false,
  showProjectMetrics: false,
  soundEnabled: false,
  photoUrl: "/profile-image.png",
};

export const FALLBACK_HOME: HomeData = {
  projects: FALLBACK_PROJECTS,
  posts: FALLBACK_POSTS,
  experience: FALLBACK_EXPERIENCE,
  achievements: FALLBACK_ACHIEVEMENTS,
  settings: FALLBACK_SETTINGS,
};
