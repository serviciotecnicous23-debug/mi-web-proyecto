import { SITE_ORIGIN } from "@shared/site";
import { RADIO_OFFICIAL_URL } from "@shared/radio";
import { TITULOS, TITULO_NO_ENCONTRADA, normalizarRuta, tituloDeRuta } from "@shared/titulos";
import { ESPECIALIDADES, NIVELES, leccionPorId, materiaPorId, todasLasMaterias } from "@shared/academia";
import { metaDeJuego } from "./seo-juegos";

// Cabecera de cada página tal como la recibe Google. La web es una SPA: sin esto,
// todas las rutas salían con el título y la descripción de la portada, y con una
// "canónica" que apuntaba a la portada de onrender.com, así que Google trataba /radio
// como una copia de la portada.
// Los títulos salen de shared/titulos.ts: son los mismos que pone la web al navegar
// (shared/titulos.test.ts lo comprueba).

type PageMeta = { title: string; description: string; jsonLd?: object; /** La imagen de la vista previa al compartirla, si no es la general. */ portada?: { ruta: string; ancho: number; alto: number; alt: string } };

const LOGO = `${SITE_ORIGIN}/icons/icon-512.png?v=6`;

const RADIO_DESCRIPTION =
  "Escucha en vivo la radio cristiana Avivando el Fuego: adoración, alabanza y prédicas las 24 horas. Gratis y sin crear cuenta, desde el celular o la computadora.";

// Datos de emisora para buscadores (schema.org). El ListenAction dice dónde se escucha.
const RADIO_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "RadioBroadcastService",
  "@id": `${SITE_ORIGIN}/radio#radio`,
  name: "Radio Avivando el Fuego",
  alternateName: "Avivando el Fuego Radio",
  url: `${SITE_ORIGIN}/radio`,
  description: RADIO_DESCRIPTION,
  inLanguage: "es",
  broadcastDisplayName: "Avivando el Fuego Radio",
  // La radio tiene su propia página (enlace oficial para compartir).
  sameAs: [RADIO_OFFICIAL_URL],
  broadcastFrequency: "INTERNET_STREAM",
  broadcastTimezone: "America/Chicago",
  logo: LOGO,
  broadcaster: {
    "@type": "ReligiousOrganization",
    name: "Ministerio Internacional Avivando el Fuego",
    url: SITE_ORIGIN,
  },
  potentialAction: {
    "@type": "ListenAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_ORIGIN}/radio`,
      actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"],
    },
    expectsAcceptanceOf: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  },
};

export const PAGE_META: Record<string, PageMeta> = {
  "/radio": {
    title: TITULOS["/radio"],
    description: RADIO_DESCRIPTION,
    jsonLd: RADIO_JSON_LD,
  },
  "/biblioteca": {
    title: TITULOS["/biblioteca"],
    description:
      "Lee la Biblia gratis en RV1960, NTV, LBLA y RV1909, sin crear cuenta. Con tu cuenta: resaltados, notas, planes de lectura y el Club de lectura.",
  },
  "/capacitaciones": {
    title: TITULOS["/capacitaciones"],
    description: "Cursos y clases bíblicas del Ministerio Avivando el Fuego, con maestros, aula virtual y certificados.",
  },
  "/en-vivo": {
    title: TITULOS["/en-vivo"],
    description: "Cultos y transmisiones en vivo del Ministerio Avivando el Fuego. Cuando no hay transmisión, la radio sigue al aire las 24 horas.",
  },
  "/eventos": {
    title: TITULOS["/eventos"],
    description: "Encuentros, retiros, vigilias y campañas del Ministerio Avivando el Fuego: avisa que vas, guárdalos en tu calendario y compártelos.",
  },
  "/calendario": {
    title: TITULOS["/calendario"],
    description: "El calendario del Ministerio Avivando el Fuego: eventos, reuniones de oración y clases en un solo lugar.",
  },
  "/grupos": {
    title: TITULOS["/grupos"],
    description: "Grupos pequeños del Ministerio Avivando el Fuego: se reúnen cada semana, en una casa o por internet, para estudiar la Palabra, orar y acompañarse.",
  },
  "/oracion": {
    title: TITULOS["/oracion"],
    description: "Pide oración y ora por otros en el muro de oración del Ministerio Avivando el Fuego.",
  },
  "/comunidad": {
    title: TITULOS["/comunidad"],
    description: "La comunidad cristiana del Ministerio Avivando el Fuego: testimonios, estudios, preguntas y mensajes de los hermanos.",
  },
  "/bienvenida": {
    title: TITULOS["/bienvenida"],
    description:
      "Conoce el ministerio cristiano detrás de Avivando el Fuego Radio: quiénes somos, qué hacemos, dónde estamos y cómo dar tu primer paso. Todo es gratis.",
  },
  "/privacidad": {
    title: TITULOS["/privacidad"],
    description:
      "Qué datos tratamos en la web y en las aplicaciones del Ministerio Avivando el Fuego, quién los ve, cómo los cuidamos y cómo eliminar tu cuenta.",
  },
  "/eliminar-cuenta": {
    title: TITULOS["/eliminar-cuenta"],
    description:
      "Cómo eliminar tu cuenta de Avivando el Fuego, en la página o en la aplicación, aunque no puedas entrar: qué se borra, qué se queda y por cuánto tiempo.",
  },
  "/terminos": {
    title: TITULOS["/terminos"],
    description: "Las reglas de uso de la web y la radio del Ministerio Avivando el Fuego y las normas de la comunidad.",
  },
  "/historia": {
    title: TITULOS["/historia"],
    description: "Cómo nació el Ministerio Internacional Avivando el Fuego en Ciudad Bolívar, Venezuela, en 2017.",
  },
  "/equipo": {
    title: TITULOS["/equipo"],
    description: "Pastores y líderes del Ministerio Internacional Avivando el Fuego.",
  },
  "/regiones": {
    title: TITULOS["/regiones"],
    description: "Presencia del Ministerio Avivando el Fuego en Venezuela, Perú, Estados Unidos y otros países.",
  },
  "/contacto": {
    title: TITULOS["/contacto"],
    description: "Escríbenos para pedir oración, información o ayuda.",
  },
  "/aplicacion": {
    title: TITULOS["/aplicacion"],
    description: "La aplicación del Ministerio Avivando el Fuego para tu teléfono: academia bíblica, Biblia, radio y oración, gratis. Mira cómo ponerla en Android y en iPhone.",
    portada: { ruta: "/app/portada-es.jpg", ancho: 1024, alto: 500, alt: "La aplicación Avivando el Fuego: academia bíblica, Biblia, radio y oración" },
  },
  "/registro": {
    title: TITULOS["/registro"],
    description: "Crea tu cuenta gratis para seguir planes de lectura, unirte a clases, al Club y a la comunidad.",
  },
  "/login": {
    title: TITULOS["/login"],
    description: "Entra a tu cuenta del Ministerio Avivando el Fuego.",
  },
};

// ---------------------------------------------------------------- la academia

/** El nombre de la academia en los títulos (el mismo de client/src/components/academia/titulo.ts). */
const TITULO_ACADEMIA = "Academia Avivando el Fuego";
const conAcademia = (t: string) => `${t} · ${TITULO_ACADEMIA}`;

/**
 * El título y la descripción de las páginas de la academia que van en el mapa del sitio (21-nov-2026). Antes salían con
 * los de la portada de la web: al compartir una materia por WhatsApp se veía la vista previa del ministerio. Los títulos
 * son los mismos que pone cada página al navegar. Devuelve null si la ruta no es una de ellas.
 */
export function metaDeAcademia(path: string): PageMeta | null {
  if (path === "/academia") {
    return {
      title: TITULO_ACADEMIA,
      description: `La academia bíblica del Ministerio Avivando el Fuego: ${NIVELES.length} niveles y ${ESPECIALIDADES.length} especialidades, con lecciones para leer y escuchar, exámenes con corrección automática y certificados. La inscripción es gratuita.`,
    };
  }
  if (path === "/academia/catalogo") {
    const n = todasLasMaterias().filter((m) => m.disponible).length;
    return { title: conAcademia("Catálogo de materias"), description: `Las ${n} materias de la Academia Avivando el Fuego, por nivel y por especialidad, con buscador.` };
  }
  if (path === "/academia/verificar") {
    return { title: conAcademia("Verificar un documento"), description: "Comprueba con su código si un certificado, un diploma o un carné de la Academia Avivando el Fuego es auténtico." };
  }
  if (path === "/academia/reglamento") {
    return { title: conAcademia("Reglamento académico"), description: "El reglamento académico de la Academia Avivando el Fuego: la inscripción, la evaluación, las notas, los certificados y el código de honor." };
  }
  if (path === "/academia/declaracion-de-fe") {
    return { title: conAcademia("Declaración de fe"), description: "Lo que cree y enseña la Academia Avivando el Fuego, artículo por artículo y con su base bíblica." };
  }
  if (path === "/academia/recursos") {
    return { title: conAcademia("Recursos de estudio"), description: "Los videos, audios, lecturas y guías de todas las materias de la Academia Avivando el Fuego, en un solo lugar y con buscador." };
  }
  const [, , tipo, id, ...resto] = path.split("/");
  if (!id || resto.length) return null;
  if (tipo === "materia") {
    const m = materiaPorId(id);
    return m ? { title: conAcademia(m.titulo), description: m.resumen } : null;
  }
  if (tipo === "nivel") {
    const n = NIVELES.find((x) => String(x.n) === id);
    return n ? { title: conAcademia(`Nivel ${n.n} · ${n.nombre}`), description: n.descripcion } : null;
  }
  if (tipo === "especialidad") {
    const e = ESPECIALIDADES.find((x) => x.id === id);
    return e ? { title: conAcademia(`Especialidad · ${e.nombre}`), description: e.resumen } : null;
  }
  return null;
}

/** El enlace con que la Cabina de la radio invita a alguien a hablar (shared/invitado.ts): así se ve al mandarlo por WhatsApp. */
const metaDeInvitado = (path: string): PageMeta | null =>
  /^\/invitado\/[^/]+$/.test(path) ? { title: TITULOS["/invitado/:codigo"], description: "Te invitaron a hablar en la Radio Avivando el Fuego. Abre el enlace, escribe tu nombre y entra: no necesitas cuenta ni instalar nada." } : null;

/** Las páginas de la academia con un id (materia, lección, nivel o especialidad) que no existe. */
function esPaginaDeAcademiaInexistente(path: string): boolean {
  const [, raiz, tipo, id, ...resto] = path.split("/");
  if (raiz !== "academia" || !id || resto.length) return false;
  if (tipo === "materia") return !materiaPorId(id);
  if (tipo === "leccion") return !leccionPorId(id);
  if (tipo === "nivel") return !NIVELES.some((x) => String(x.n) === id);
  if (tipo === "especialidad") return !ESPECIALIDADES.some((x) => x.id === id);
  return false;
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Ruta sin consulta, sin barra final (salvo la portada) y sin dobles barras: la misma con la que la web busca el título. */
export const canonicalPath = normalizarRuta;

function setMeta(html: string, pattern: RegExp, replacement: string): string {
  return pattern.test(html) ? html.replace(pattern, replacement) : html;
}

/**
 * Si la dirección no es ninguna página de la web (21-nov-2026). Antes respondían «200» como si existieran, y Google las
 * marcaba «soft 404». Ahora salen con «404» y la misma página, que muestra «Página no encontrada». Se decide con la
 * misma lista de rutas que los títulos (shared/titulos.ts), que shared/titulos.test.ts mantiene igual a la de App.tsx.
 */
export function esRutaInexistente(rawPath: string): boolean {
  return tituloDeRuta(rawPath) === TITULO_NO_ENCONTRADA || esPaginaDeAcademiaInexistente(canonicalPath(rawPath));
}

/** index.html con la canónica, el título, la descripción y los datos propios de la ruta. */
/**
 * Una publicación de la comunidad que alguien compartió con su enlace (/comunidad?p=, 26-dic-2026): WhatsApp, Facebook y
 * los demás enseñan qué es, de quién y lo que dice, en vez de la descripción general de la comunidad. La busca
 * server/comunidad.ts (publicacionCompartida) y la pone server/static.ts.
 */
export type PublicacionCompartida = {
  id: number;
  tipo: string;
  /** El nombre del autor como lo ven los demás (nombrePublico, shared/alias.ts): nunca su usuario tal cual, que puede ser su correo. */
  nombre: string;
  texto: string;
};

const TIPO_EN_EL_TITULO: Record<string, string> = { mensaje: "Mensaje", testimonio: "Testimonio", estudio: "Estudio", pregunta: "Pregunta" };
const LARGO_DESCRIPCION = 200;

/** El número de la publicación, si la dirección es /comunidad?p=<número>. */
export function publicacionDeLaDireccion(rawUrl: string): number | null {
  if (canonicalPath(rawUrl) !== "/comunidad") return null;
  const q = rawUrl.indexOf("?");
  const p = q < 0 ? "" : new URLSearchParams(rawUrl.slice(q + 1)).get("p") ?? "";
  return /^\d{1,9}$/.test(p) && Number(p) > 0 ? Number(p) : null;
}

/** Título y descripción de la vista previa: qué es y de quién; y lo que escribió, cortado sin partir palabras. */
export function metaDePublicacion(p: PublicacionCompartida): PageMeta & { url: string } {
  const nombre = Array.from(p.nombre.replace(/\s+/g, " ").trim()).slice(0, 60).join("") || "la comunidad";
  const title = p.tipo === "anuncio" ? "Anuncio del Ministerio Avivando el Fuego" : `${TIPO_EN_EL_TITULO[p.tipo] ?? "Mensaje"} de ${nombre} · Comunidad Avivando el Fuego`;
  const texto = p.texto.replace(/\s+/g, " ").trim();
  const letras = Array.from(texto);
  const description = !texto.replace(/https?:\/\/\S+/g, "").trim()
    ? "Entra a verlo en la comunidad del Ministerio Avivando el Fuego."
    : letras.length <= LARGO_DESCRIPCION
      ? texto
      : `${letras.slice(0, LARGO_DESCRIPCION - 1).join("").replace(/\s+\S*$/, "")}…`;
  return { title, description, url: `${SITE_ORIGIN}/comunidad?p=${p.id}` };
}

/**
 * Un evento que alguien compartió con su enlace (/eventos?ver=, 26-dic-2026): la vista previa dice cuál es, cuándo (en la
 * hora de Texas, la del ministerio) y dónde, con su cartel si lo tiene. Lo busca server/eventos-compartidos.ts (solo los
 * publicados) y lo pone server/static.ts.
 */
export type EventoCompartido = { id: number; titulo: string; fecha: Date; lugar: string; texto: string; foto: string | null };

/** El número del evento, si la dirección es /eventos?ver=<número>. */
export function eventoDeLaDireccion(rawUrl: string): number | null {
  if (canonicalPath(rawUrl) !== "/eventos") return null;
  const q = rawUrl.indexOf("?");
  const v = q < 0 ? "" : new URLSearchParams(rawUrl.slice(q + 1)).get("ver") ?? "";
  return /^\d{1,9}$/.test(v) && Number(v) > 0 ? Number(v) : null;
}

const FECHA_DE_TEXAS = new Intl.DateTimeFormat("es-US", { timeZone: "America/Chicago", weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

/** Corta un texto sin partir palabras ni emojis. */
function cortar(texto: string, largo: number): string {
  const letras = Array.from(texto);
  return letras.length <= largo ? texto : `${letras.slice(0, largo - 1).join("").replace(/\s+\S*$/, "")}…`;
}

/** Título y descripción de la vista previa del evento, y su cartel (solo una dirección web o de la propia página). */
export function metaDeEvento(e: EventoCompartido): PageMeta & { url: string; imagen: string | null } {
  const titulo = cortar(e.titulo.replace(/\s+/g, " ").trim(), 90) || "Evento";
  const partes = FECHA_DE_TEXAS.formatToParts(e.fecha);
  const parte = (tipo: string) => partes.find((x) => x.type === tipo)?.value ?? "";
  const dia = `${parte("weekday")} ${parte("day")} de ${parte("month")}`;
  const cuando = `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${parte("hour")}:${parte("minute")} ${parte("dayPeriod")}`.replace(/\s+/g, " ").trim();
  const lugar = e.lugar.replace(/\s+/g, " ").trim();
  const texto = e.texto.replace(/\*\*|__/g, "").replace(/\s+/g, " ").trim();
  const description = cortar([`${cuando} (hora de Texas)`, lugar, texto].filter(Boolean).join(" · "), LARGO_DESCRIPCION);
  const foto = (e.foto ?? "").trim();
  const imagen = /^https:\/\/[^\s"<>]+$/i.test(foto) ? foto : /^\/(?!\/)[^\s"<>]*$/.test(foto) ? `${SITE_ORIGIN}${foto}` : null;
  return { title: `${titulo} · Eventos Avivando el Fuego`, description, url: `${SITE_ORIGIN}/eventos?ver=${e.id}`, imagen };
}

/**
 * Un grupo que alguien compartió con su enlace (/grupos?grupo=, 26-dic-2026): la vista previa dice cuál es, cuándo se reúne
 * cada semana, dónde y quién lo dirige (lo mismo que muestra la página a cualquiera). Lo busca server/grupos-compartidos.ts
 * (solo los activos) y lo pone server/static.ts.
 */
export type GrupoCompartido = { id: number; nombre: string; lider: string; dia: number | null; hora: string | null; lugar: string; porInternet: boolean; texto: string };

/** El número del grupo, si la dirección es /grupos?grupo=<número>. */
export function grupoDeLaDireccion(rawUrl: string): number | null {
  if (canonicalPath(rawUrl) !== "/grupos") return null;
  const q = rawUrl.indexOf("?");
  const v = q < 0 ? "" : new URLSearchParams(rawUrl.slice(q + 1)).get("grupo") ?? "";
  return /^\d{1,9}$/.test(v) && Number(v) > 0 ? Number(v) : null;
}

const DIAS_DE_LA_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const HORA_DEL_RELOJ = new Intl.DateTimeFormat("es-US", { timeZone: "UTC", hour: "numeric", minute: "2-digit" });

/** «19:30» como se dice («7:30 p.m.»); si no se entiende, tal cual. */
function horaDeReloj(hora: string): string {
  const [h, m] = hora.split(":").map((x) => Number.parseInt(x, 10));
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) return hora.trim();
  const partes = HORA_DEL_RELOJ.formatToParts(new Date(Date.UTC(2000, 0, 1, h, m)));
  const parte = (tipo: string) => partes.find((x) => x.type === tipo)?.value ?? "";
  return `${parte("hour")}:${parte("minute")} ${parte("dayPeriod")}`.replace(/\s+/g, " ").trim();
}

/** Título y descripción de la vista previa del grupo. */
export function metaDeGrupo(g: GrupoCompartido): PageMeta & { url: string } {
  const nombre = cortar(g.nombre.replace(/\s+/g, " ").trim(), 90) || "Grupo";
  const dia = g.dia != null ? DIAS_DE_LA_SEMANA[g.dia] : undefined;
  const hora = g.hora?.trim() ? horaDeReloj(g.hora) : "";
  const cuando = dia ? `Se reúne cada ${dia}${hora ? `, ${hora}` : ""}` : hora ? `Se reúne a las ${hora}` : "";
  const lugar = g.lugar.replace(/\s+/g, " ").trim() || (g.porInternet ? "Por internet" : "");
  const lider = g.lider.replace(/\s+/g, " ").trim();
  const texto = g.texto.replace(/\*\*|__/g, "").replace(/\s+/g, " ").trim();
  const description = cortar([cuando, lugar, lider && `Dirige ${lider}`, texto].filter(Boolean).join(" · "), LARGO_DESCRIPCION)
    || "Un grupo pequeño del Ministerio Avivando el Fuego. Entra para conocerlo y unirte.";
  return { title: `${nombre} · Grupos Avivando el Fuego`, description, url: `${SITE_ORIGIN}/grupos?grupo=${g.id}` };
}

export function renderPageHtml(
  indexHtml: string,
  rawPath: string,
  compartida?: PublicacionCompartida | null,
  evento?: EventoCompartido | null,
  grupo?: GrupoCompartido | null,
): string {
  const path = canonicalPath(rawPath);
  const url = `${SITE_ORIGIN}${path === "/" ? "/" : path}`;
  let html = indexHtml;
  const deLaPublicacion = compartida && path === "/comunidad" ? metaDePublicacion(compartida) : null;
  const delEvento = evento && path === "/eventos" ? metaDeEvento(evento) : null;
  const delGrupo = grupo && path === "/grupos" ? metaDeGrupo(grupo) : null;
  const propia = deLaPublicacion ?? delEvento ?? delGrupo;

  // La canónica sigue siendo la de la página; og:url lleva lo compartido, porque Facebook arma la vista previa con lo de og:url.
  html = setMeta(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${escapeAttr(url)}" />`);
  html = setMeta(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${escapeAttr(propia?.url ?? url)}" />`);

  // el cartel del evento en lugar de la imagen general (sin el tamaño de la general, que no es el suyo)
  if (delEvento?.imagen) {
    const imagen = escapeAttr(delEvento.imagen);
    html = setMeta(html, /<meta property="og:image" content="[^"]*"\s*\/?>/, `<meta property="og:image" content="${imagen}" />`);
    html = setMeta(html, /<meta name="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${imagen}" />`);
    html = html.replace(/[ \t]*<meta property="og:image:(?:type|width|height)" content="[^"]*"\s*\/?>\n?/g, "");
    html = setMeta(html, /<meta property="og:image:alt" content="[^"]*"\s*\/?>/, `<meta property="og:image:alt" content="${escapeAttr(`Cartel del evento «${delEvento.title.replace(/ · Eventos Avivando el Fuego$/, "")}»`)}" />`);
  }

  const meta: PageMeta | null = propia ? { title: propia.title, description: propia.description } : PAGE_META[path] ?? metaDeAcademia(path) ?? metaDeJuego(path, rawPath) ?? metaDeInvitado(path);
  if (!meta) return html;
  if (meta.portada) {
    const { ruta, ancho, alto, alt } = meta.portada;
    for (const [cual, valor] of [["og:image", SITE_ORIGIN + ruta], ["og:image:width", ancho], ["og:image:height", alto], ["og:image:alt", alt]] as const) {
      html = setMeta(html, new RegExp(`<meta property="${cual}" content="[^"]*"\\s*/?>`), `<meta property="${cual}" content="${escapeAttr(String(valor))}" />`);
    }
    html = setMeta(html, /<meta name="twitter:image" content="[^"]*"\s*\/?>/, `<meta name="twitter:image" content="${SITE_ORIGIN}${ruta}" />`);
  }

  const title = escapeAttr(meta.title);
  const description = escapeAttr(meta.description);
  html = setMeta(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  html = setMeta(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${description}" />`);
  html = setMeta(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${title}" />`);
  html = setMeta(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${description}" />`);
  html = setMeta(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${title}" />`);
  html = setMeta(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${description}" />`);

  if (meta.jsonLd) {
    const json = JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c");
    html = html.replace("</head>", `  <script type="application/ld+json">${json}</script>\n  </head>`);
  }
  return html;
}
