/** Los textos de la web en el panel (Sitio → Textos): cómo se llama cada uno, dónde sale, cuánto puede medir y cómo se revisa. */
import { LUGARES_AVISO } from "./avisos-panel";
import { TEXTOS_ORIGINALES, type Anuncio, type ClaveTexto, type ParTexto } from "./textos-web";

type Campo = { nombre: string; tope: number };
export type TextoPanel = { clave: ClaveTexto; nombre: string; donde: string; /** La página donde se ve. */ ruta: string; titulo?: Campo; texto?: Campo };

export const TEXTOS_PANEL: TextoPanel[] = [
  { clave: "home_hero", nombre: "Quiénes somos", donde: "En la portada, debajo del nombre del ministerio (sin entrar con una cuenta)", ruta: "/", texto: { nombre: "En una o dos líneas", tope: 160 } },
  { clave: "home_verso", nombre: "El versículo", donde: "En la portada", ruta: "/", texto: { nombre: "El versículo, tal como está en la Biblia", tope: 280 }, titulo: { nombre: "La cita", tope: 40 } },
  { clave: "home_cta", nombre: "La invitación del final", donde: "Al terminar la portada, sobre el botón para registrarse", ruta: "/", titulo: { nombre: "En pocas palabras", tope: 60 } },
  { clave: "historia_intro", nombre: "La introducción", donde: "Al comenzar la página de la historia", ruta: "/historia", texto: { nombre: "En dos o tres líneas", tope: 260 } },
  { clave: "en_vivo_info", nombre: "Qué se transmite", donde: "En la página En vivo, cuando no hay transmisión", ruta: "/en-vivo", texto: { nombre: "En una o dos líneas", tope: 180 } },
  { clave: "footer_info", nombre: "El ministerio, en una línea", donde: "Al final de todas las páginas", ruta: "/contacto", texto: { nombre: "En una línea", tope: 160 } },
];
export const CLAVE_ANUNCIO = "anuncio_general";
export const TOPE_ANUNCIO = { titulo: 60, texto: 240 };

/** Cómo se llama en el historial, también lo que se guardó antes del 25-dic. */
export const nombreDelTexto = (clave: string) =>
  clave === CLAVE_ANUNCIO ? "El anuncio de la portada" : clave === "whatsapp_group_link" ? "El grupo de WhatsApp" : TEXTOS_PANEL.find((t) => t.clave === clave)?.nombre ?? clave;

export type Guardado = { cuando: string; quien: string | null };
export type TextosDelPanel = {
  textos: Partial<Record<ClaveTexto, ParTexto & Guardado>>;
  anuncio: (Anuncio & Guardado) | null;
  whatsapp: ({ enlace: string } & Guardado) | null;
};

const limpio = (v: unknown) => String(v ?? "").replace(/[^\S\n]+/g, " ").replace(/ ?\n ?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
const enUnaLinea = (v: unknown) => limpio(v).replace(/\n+/g, " ");

/** Lo que cambia de un texto: solo lo que no es igual al original. Vacío, vuelve a decir lo de siempre; o qué está mal. */
export function leerTexto(clave: string, b: any): ParTexto | string {
  const t = TEXTOS_PANEL.find((x) => x.clave === clave);
  if (!t) return "Ese texto no existe.";
  const original: ParTexto = TEXTOS_ORIGINALES[t.clave];
  const nuevo: ParTexto = {};
  for (const campo of ["titulo", "texto"] as const) {
    const c = t[campo];
    if (!c) continue;
    const v = enUnaLinea(b?.[campo]);
    if (v.length > c.tope) return `«${c.nombre}» es muy largo: hasta ${c.tope} letras.`;
    if (v && v !== original[campo]) nuevo[campo] = v;
  }
  return nuevo;
}

/** El anuncio, revisado; `null` si se quita; o qué está mal. `hoy` es el día de la sede (Texas). */
export function leerAnuncio(b: any, hoy: string): Anuncio | null | string {
  const titulo = enUnaLinea(b?.titulo);
  const texto = limpio(b?.texto);
  if (!titulo && !texto) return null;
  if (titulo.length < 3) return "Ponle un título al anuncio.";
  if (titulo.length > TOPE_ANUNCIO.titulo) return `El título es muy largo: hasta ${TOPE_ANUNCIO.titulo} letras.`;
  if (texto.length > TOPE_ANUNCIO.texto) return `El anuncio es muy largo: hasta ${TOPE_ANUNCIO.texto} letras.`;
  const ruta = String(b?.ruta ?? "");
  if (!LUGARES_AVISO.some((l) => l.ruta === ruta)) return "Elige una página de la lista.";
  const hasta = String(b?.hasta ?? "") || null;
  if (hasta && (!/^\d{4}-\d{2}-\d{2}$/.test(hasta) || Number.isNaN(Date.parse(hasta)))) return "Ese día no existe.";
  if (hasta && hasta < hoy) return "Ese día ya pasó.";
  return { titulo, texto, ruta, hasta };
}

/** El enlace del grupo de WhatsApp, completo; vacío, se quita; o qué está mal. */
export function leerGrupo(v: unknown): { enlace: string } | string {
  const t = String(v ?? "").trim();
  if (!t) return { enlace: "" };
  const enlace = /^https?:\/\//i.test(t) ? t.replace(/^http:/i, "https:") : `https://${t}`;
  try {
    const u = new URL(enlace);
    if (["chat.whatsapp.com", "whatsapp.com", "www.whatsapp.com", "wa.me"].includes(u.hostname) && u.pathname.length > 1) return { enlace: u.href };
  } catch { /* no es una dirección */ }
  return "Ese no es un enlace de WhatsApp. En el grupo: Invitar con enlace → Copiar enlace.";
}
