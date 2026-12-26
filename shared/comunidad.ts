/**
 * La comunidad (26-dic-2026, pedido de Luis: «subdesarrolla esa área… innovando todo»): de qué tipo es cada publicación,
 * el «Amén», las fijadas arriba y el enlace personal para invitar a alguien. Lo usan la página
 * (client/src/pages/comunidad.tsx) y el servidor (server/comunidad.ts). Las peticiones de oración tienen su muro propio
 * (/oracion): aquí no se repiten.
 */

export const TIPOS_PUBLICACION = [
  { id: "mensaje", texto: "Mensaje", plural: "Mensajes" },
  { id: "testimonio", texto: "Testimonio", plural: "Testimonios" },
  { id: "estudio", texto: "Estudio o prédica", plural: "Estudios" },
  { id: "pregunta", texto: "Pregunta", plural: "Preguntas" },
  // solo lo publica la Administración
  { id: "anuncio", texto: "Anuncio", plural: "Anuncios" },
] as const;
export type TipoPublicacion = (typeof TIPOS_PUBLICACION)[number]["id"];
export const esTipo = (v: unknown): v is TipoPublicacion => TIPOS_PUBLICACION.some((t) => t.id === v);

/** El tipo que se guarda: uno de la lista y, el anuncio, solo si lo publica la Administración. Si no, «mensaje». */
export function tipoDe(v: unknown, administra: boolean): TipoPublicacion {
  if (!esTipo(v) || (v === "anuncio" && !administra)) return "mensaje";
  return v;
}

/** Cuántas trae cada página del muro y cuántas puede haber fijadas arriba. */
export const POR_PAGINA = 15;
export const MAX_FIJADAS = 3;

/** El código del enlace para invitar (lo crea el servidor al azar). */
export const CODIGO_INVITACION = /^[A-Za-z0-9_-]{8,16}$/;
export const leerCodigo = (v: unknown): string | null => (typeof v === "string" && CODIGO_INVITACION.test(v.trim()) ? v.trim() : null);
export const enlaceInvitacion = (origen: string, codigo: string) => `${origen}/bienvenida?invita=${encodeURIComponent(codigo)}`;
export const enlacePublicacion = (origen: string, id: number) => `${origen}/comunidad?p=${id}`;

/** Lo que llega de cada publicación (los nombres de siempre de /api/posts, más lo nuevo). */
export type Publicacion = {
  id: number;
  userId: number;
  content: string;
  imageUrl: string | null;
  fileUrl: string | null;
  fileName: string | null;
  fileSize: number | null;
  fileMime: string | null;
  createdAt: string;
  user: { username: string; displayName: string | null; avatarUrl: string | null; cargo: string | null; country: string | null };
  commentCount: number;
  tipo: TipoPublicacion;
  fijada: boolean;
  /** Cuántos dijeron «Amén» y si quien mira es uno de ellos. */
  amen: number;
  mio: boolean;
};
export type Muro = { fijadas: Publicacion[]; publicaciones: Publicacion[]; mas: boolean };
export type Invitacion = { codigo: string; unidos: number };
