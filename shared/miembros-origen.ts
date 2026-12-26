/**
 * Cómo llegó cada persona al ministerio (pedido de Luis del 26-dic-2026): «para una clasificación interna yo pueda preparar
 * quién es un amigo, un invitado, por medio de quién viene, y que eso lo vaya clasificando en una categoría, para saber de
 * dónde provino el origen de cada perfil». Solo la ve y la cambia la Administración, en Personas → Miembros, como un detalle
 * pequeño en cada cuenta (server/admin-miembros.ts). Si alguien llega desde un anuncio o una red social y crea su cuenta, la
 * web lo anota sola (shared/de-donde-viene.ts); lo que se anote a mano manda.
 *
 * La categoría es una de CATEGORIAS_ORIGEN o una que la Administración escriba (hasta 32 letras).
 */
import { normalizar } from "./buscar-texto";
import type { Fuente, Llegada } from "./de-donde-viene";

export type CategoriaOrigen = "amigo" | "invitado" | "familia" | "redes" | "anuncio" | "radio" | "iglesia" | "evento" | "otro";
export const CATEGORIAS_ORIGEN: readonly { id: CategoriaOrigen; texto: string; /** En la etiqueta de la lista. */ corto: string }[] = [
  { id: "amigo", texto: "Amigo", corto: "Amigo" },
  { id: "invitado", texto: "Invitado", corto: "Invitado" },
  { id: "familia", texto: "Familia", corto: "Familia" },
  { id: "redes", texto: "Redes sociales", corto: "Redes" },
  { id: "anuncio", texto: "Un anuncio", corto: "Anuncio" },
  { id: "radio", texto: "La radio", corto: "Radio" },
  { id: "iglesia", texto: "Una iglesia", corto: "Iglesia" },
  { id: "evento", texto: "Un evento", corto: "Evento" },
  { id: "otro", texto: "Otro", corto: "Otro" },
];
export const LARGO_CATEGORIA = 32;
export const LARGO_POR_MEDIO = 60;
export const LARGO_DETALLE = 120;
/** En el filtro: las que nadie clasificó. */
export const SIN_ORIGEN = "-";

/** Lo que se sabe de cómo llegó una persona. */
export type OrigenMiembro = {
  categoria: string;
  /** La cuenta por medio de la cual llegó, si es de la web. */
  porMedioDe: number | null;
  /** El nombre de esa cuenta, o lo que se escribió si no tiene cuenta («el pastor Juan»). */
  porMedio: string | null;
  detalle: string | null;
  /** Lo anotó la web al crear la cuenta, nadie lo ha cambiado. */
  automatico: boolean;
  /** Lo que vio la web al llegar: «facebook», «instagram:anuncio»… (se queda aunque luego se cambie a mano). */
  fuente: string | null;
  fecha: string;
};

const DE_ID = new Map(CATEGORIAS_ORIGEN.map((c) => [c.id as string, c]));
/** «Redes sociales»; una escrita a mano sale tal cual. */
export const textoCategoria = (categoria: string | null | undefined) => (categoria ? DE_ID.get(categoria)?.texto ?? categoria : "");
/** «Redes», para la etiqueta corta. */
export const cortoCategoria = (categoria: string) => DE_ID.get(categoria)?.corto ?? categoria;
export const esCategoriaFija = (categoria: string) => DE_ID.has(categoria);

const limpiar = (v: unknown, largo: number): string | null => {
  if (typeof v !== "string") return null;
  const t = v.replace(/\s+/g, " ").trim().slice(0, largo).trim();
  return t || null;
};

/** La categoría de lo que se escribió: si se parece a una de las fijas («amigos», «Redes»), esa; si no, lo escrito. */
export function categoriaDe(texto: unknown): string | null {
  const limpio = limpiar(texto, LARGO_CATEGORIA);
  if (!limpio) return null;
  const n = normalizar(limpio);
  const igual = CATEGORIAS_ORIGEN.find((c) => [c.id, c.texto, c.corto, `${c.corto}s`].some((x) => normalizar(x) === n));
  return igual ? igual.id : limpio;
}

export type PedidoOrigen = { categoria: string; porMedioDe: number | null; porMedioTexto: string | null; detalle: string | null };

/** Lo que mandó la Administración, revisado; o la frase de lo que está mal. */
export function leerOrigen(cuerpo: any): PedidoOrigen | string {
  const categoria = categoriaDe(cuerpo?.categoria);
  if (!categoria) return "Elige cómo llegó: amigo, invitado, familia, redes sociales…";
  const id = cuerpo?.porMedioDe;
  let porMedioDe: number | null = null;
  if (id != null && id !== "") {
    if (!/^\d{1,9}$/.test(String(id)) || Number(id) < 1) return "No se encontró a esa persona.";
    porMedioDe = Number(id);
  }
  return { categoria, porMedioDe, porMedioTexto: porMedioDe ? null : limpiar(cuerpo?.porMedioTexto, LARGO_POR_MEDIO), detalle: limpiar(cuerpo?.detalle, LARGO_DETALLE) };
}

const NOMBRE_FUENTE: Record<Fuente, string> = {
  facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", whatsapp: "WhatsApp", google: "Google", x: "X (Twitter)", radio: "La radio", "otra-web": "Otra página",
};

/** Lo que la web anota sola cuando alguien crea su cuenta después de llegar desde un anuncio o una red. */
export function origenDeLlegada(l: Llegada): { categoria: CategoriaOrigen; detalle: string; fuente: string } {
  const categoria: CategoriaOrigen = l.anuncio ? "anuncio" : l.fuente === "radio" ? "radio" : l.fuente === "google" || l.fuente === "otra-web" ? "otro" : "redes";
  const donde = l.fuente === "google" && !l.anuncio ? "Búsqueda en Google" : NOMBRE_FUENTE[l.fuente];
  const detalle = [donde, l.campana ? `campaña «${l.campana}»` : ""].filter(Boolean).join(" · ").slice(0, LARGO_DETALLE);
  return { categoria, detalle, fuente: `${l.fuente}${l.anuncio ? ":anuncio" : ""}` };
}

/** Lo que vio la web al llegar, dicho para la Administración: «un anuncio de Facebook», «Instagram». */
export function textoFuente(fuente: string | null | undefined): string {
  if (fuente === "invitacion") return "el enlace para invitar de un miembro";
  const [red, tipo] = String(fuente ?? "").split(":");
  const nombre = NOMBRE_FUENTE[red as Fuente];
  if (!nombre) return "";
  return tipo === "anuncio" ? `un anuncio de ${red === "otra-web" ? "otra página" : nombre}` : red === "google" ? "una búsqueda en Google" : nombre;
}

/** La etiqueta corta de la lista: «Invitado · Ana Pérez», «Anuncio · Facebook». */
export function etiquetaOrigen(o: OrigenMiembro): string {
  const extra = o.porMedio ?? (o.automatico && o.detalle ? o.detalle.split(" · ")[0] : null);
  return extra ? `${cortoCategoria(o.categoria)} · ${extra}` : cortoCategoria(o.categoria);
}

/** Todo lo que se puede buscar de cómo llegó. */
export const textoOrigen = (o: OrigenMiembro | null | undefined) => (o ? [textoCategoria(o.categoria), o.porMedio, o.detalle].filter(Boolean).join(" ") : "");
