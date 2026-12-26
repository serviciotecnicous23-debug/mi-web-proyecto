/**
 * Los avisos del panel (Comunidad → Avisos, 25-dic-2026): la Administración escribe algo corto y llega a la campana de la web
 * y, a quien encendió los avisos, al teléfono. Aquí va lo que comparten la pantalla y el servidor (server/avisos-panel.ts).
 */
import { ROLES, type RolId } from "./roles";

/** A quién va: todos, quienes estudian, un rol (`rol:miembro`) o un país (`pais:Venezuela`). */
export type AQuien = "todos" | "alumnos" | `rol:${string}` | `pais:${string}`;
export const TOPE_TITULO = 60;
export const TOPE_TEXTO = 240;

export type Aviso = { titulo: string; texto: string; /** La página que se abre al tocarlo; vacía, ninguna. */ ruta: string; aQuien: AQuien };
/** A cuántas personas les llega a la campana y cuántas, además, lo reciben en un teléfono o una computadora. */
export type Alcance = { personas: number; conAvisos: number };
export type AlcanceAvisos = { todos: Alcance; alumnos: Alcance; roles: Record<string, Alcance>; paises: Record<string, Alcance> };
export type AvisoEnviado = { titulo: string; texto: string; ruta: string; cuando: string; personas: number; vistos: number };

/** Las páginas a las que puede llevar un aviso. */
export const LUGARES_AVISO: { ruta: string; texto: string }[] = [
  { ruta: "", texto: "Ninguna: solo se lee" },
  { ruta: "/en-vivo", texto: "En vivo" },
  { ruta: "/radio", texto: "La radio" },
  { ruta: "/eventos", texto: "Los eventos" },
  { ruta: "/oracion", texto: "El muro de oración" },
  { ruta: "/academia/salon", texto: "Mi salón (la academia)" },
  { ruta: "/academia", texto: "La portada de la academia" },
  { ruta: "/capacitaciones", texto: "Las capacitaciones" },
  { ruta: "/biblioteca", texto: "La Biblia" },
  { ruta: "/sermones", texto: "Las prédicas" },
  { ruta: "/comunidad", texto: "La comunidad" },
  { ruta: "/mensajes", texto: "Los mensajes" },
  { ruta: "/juegos", texto: "Los juegos" },
  { ruta: "/aplicacion", texto: "La aplicación del teléfono" },
];

/** Para no empezar en blanco: se elige y se cambia lo que haga falta. */
export const IDEAS_DE_AVISO: { id: string; nombre: string; titulo: string; texto: string; ruta: string }[] = [
  { id: "en-vivo", nombre: "Estamos en vivo", titulo: "Estamos en vivo", texto: "La transmisión ya empezó. Entra y acompáñanos.", ruta: "/en-vivo" },
  { id: "evento", nombre: "Un evento", titulo: "Hoy nos reunimos", texto: "Te esperamos esta noche. Mira la hora y el lugar, y confirma que vienes.", ruta: "/eventos" },
  { id: "oracion", nombre: "Orar juntos", titulo: "Oremos juntos", texto: "Hay hermanos esperando oración. Entra al muro y ora por uno de ellos.", ruta: "/oracion" },
  { id: "academia", nombre: "Volver a estudiar", titulo: "Tu lección te espera", texto: "Diez minutos bastan para seguir. Entra a tu salón: te lleva a donde quedaste.", ruta: "/academia/salon" },
  { id: "predica", nombre: "Prédica nueva", titulo: "Hay una prédica nueva", texto: "Ya puedes escucharla en la página del ministerio.", ruta: "/sermones" },
];

export const nombreDelLugar = (ruta: string) => LUGARES_AVISO.find((l) => l.ruta === ruta)?.texto ?? ruta;

/** «todos», «quienes estudian en la academia», «rol Miembro», «Venezuela». */
export function nombreDeAQuien(a: string): string {
  if (a === "todos") return "todos";
  if (a === "alumnos") return "quienes estudian en la academia";
  if (a.startsWith("rol:")) return `el rol ${ROLES[a.slice(4) as RolId] ?? a.slice(4)}`;
  return a.startsWith("pais:") ? a.slice(5) : a;
}

const limpio = (v: unknown) => String(v ?? "").replace(/[^\S\n]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();

/** Lo que llega de la pantalla, revisado; o qué le falta. */
export function leerAviso(b: any): Aviso | string {
  const titulo = limpio(b?.titulo).replace(/\n/g, " ");
  const texto = limpio(b?.texto);
  const ruta = String(b?.ruta ?? "");
  const aQuien = String(b?.aQuien ?? "");
  if (titulo.length < 3) return "Ponle un título al aviso.";
  if (titulo.length > TOPE_TITULO) return `El título es muy largo: hasta ${TOPE_TITULO} letras.`;
  if (texto.length < 5) return "Escribe qué quieres avisar.";
  if (texto.length > TOPE_TEXTO) return `El aviso es muy largo: hasta ${TOPE_TEXTO} letras.`;
  if (!LUGARES_AVISO.some((l) => l.ruta === ruta)) return "Elige una página de la lista.";
  const vale = aQuien === "todos" || aQuien === "alumnos" || (aQuien.startsWith("rol:") && aQuien.slice(4) in ROLES) || (aQuien.startsWith("pais:") && aQuien.length > 5 && aQuien.length < 80);
  if (!vale) return "Elige a quién va el aviso.";
  return { titulo, texto, ruta, aQuien: aQuien as AQuien };
}
