/**
 * Los juegos de «Palabras y mente» (pedido de Luis, 27-dic-2026): sopa de letras, crucigrama, versículos en clave, frutos por
 * casillas… todos con la Biblia.
 *
 * Cada juego es un motor puro: con la semilla arma siempre el mismo tablero, y cada jugada lo cambia. El teléfono anota las
 * jugadas con su hora y el servidor las repite (server/juego-avance.ts): nadie manda un puntaje ya hecho. Por eso aquí el azar
 * sale solo de la semilla, y nunca del reloj, de `Math.random` ni del orden alfabético del navegador (`localeCompare`).
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";
import type { DefHecho, Hechos } from "../mesa/avance";
import type { PartidaJugada } from "../mesa/repetir";

export type Lengua = "es" | "en" | "pt";
/** Los juegos que van de letras (sopa, crucigrama, lámparas…) están en esas tres. Los que solo tienen pistas, en las siete de la web. */
export type LenguaPistas = Lengua | "fr" | "ht" | "it" | "de";
export const CON_PISTAS_EN_TODAS: readonly string[] = ["redes", "cordon", "soy", "donde", "trigo", "libros", "familias"];
const TRES: readonly string[] = ["es", "en", "pt"], SIETE: readonly string[] = [...TRES, "fr", "ht", "it", "de"];
/** En qué lengua sale ese juego para quien tiene la web en `codigo`. */
export const lenguaParaJugar = (juego: string, codigo: string | undefined) => ((CON_PISTAS_EN_TODAS.includes(juego) ? SIETE : TRES).includes(codigo!) ? codigo : "es") as LenguaPistas;
/** Las pistas en esa lengua o, si no están, en español. */
export const enLengua = <T>(todas: Partial<Record<LenguaPistas, T>>, l: string | undefined): T | undefined => (SIETE.includes(l!) && todas[l as LenguaPistas]) || todas.es;
/** `opciones.l`: la lengua de las palabras. `opciones.dia`: es el del día (2026-12-27), el mismo para todos. */
export type InicioMente = { semilla: number; nivel: NivelBot; opciones: Record<string, string> };
export const lenguaDeOpciones = (o: Pick<InicioMente, "opciones">): Lengua => (o.opciones.l === "en" || o.opciones.l === "pt" ? o.opciones.l : "es");
export type EstadoMente = {
  /** Cuando termina: 1 lo resolvió, 0.5 llegó lejos, 0 no pudo. */
  fin: number | null;
  puntos: number;
  pistas: number;
  /** Cuándo fue la última jugada, en milisegundos desde que empezó (sin contar las pausas). */
  t: number;
};
export const NADA_HECHO: EstadoMente = { fin: null, puntos: 0, pistas: 0, t: 0 };
export interface JuegoDeMente<E extends EstadoMente = EstadoMente, J = unknown> {
  id: string;
  empezar(o: InicioMente, azar: Azar): E;
  /** Una jugada en el momento `t`. Cambia el mismo estado; false si no vale (y entonces no lo toca). */
  jugar(e: E, j: J, t: number): boolean;
  /** Lo propio del juego; lo común (récord, tiempo, pistas) lo pone `hechosDe`. */
  hechos(e: E): Hechos;
}
/** Los que están cargados: el servidor los trae todos (`todos.ts`); cada pantalla, solo el suyo. */
export const MENTE: Record<string, JuegoDeMente<any, any>> = {};
export const registraMente = <E extends EstadoMente, J>(j: JuegoDeMente<E, J>): JuegoDeMente<E, J> => (MENTE[j.id] = j);

/** Los hechos que tienen todos los de esta carpeta (se suman a los de su camino). */
export const HECHOS_DE_MENTE: Record<string, DefHecho> = {
  marca: { t: "Llega a {0} puntos en una partida", tipo: "mayor" },
  segundos: { t: "Termina en {0} segundos o menos", tipo: "menor" },
  minutos: { t: "Termina en {0} minutos o menos", uno: "Termina en un minuto o menos", tipo: "menor" },
  limpias: { t: "Termina {0} sin pedir pistas", uno: "Termina sin pedir pistas" },
  pistas: { t: "Termina con {0} pistas o menos", uno: "Termina con una pista o ninguna", tipo: "menor" },
  deHoy: { t: "Resuelve {0} de los del día", uno: "Resuelve el del día" },
};
/** Todo lo que cuenta de una partida terminada. */
export function hechosDe<E extends EstadoMente>(g: JuegoDeMente<E, any>, e: E, o: Pick<InicioMente, "opciones">): Hechos {
  const h: Hechos = { ...g.hechos(e), gano: e.fin ?? 0, marca: Math.max(0, Math.round(e.puntos)) };
  if (e.fin === 1) Object.assign(h, { segundos: Math.ceil(e.t / 1000), minutos: Math.ceil(e.t / 60000), pistas: e.pistas, limpias: e.pistas ? 0 : 1, deHoy: o.opciones.dia ? 1 : 0 });
  return h;
}

// ---------------------------------------------------------------- una partida, para guardarla y repetirla
/** Seis horas de juego: nadie tarda más. */
export const TOPE = 6 * 3600 * 1000;
export const partidaDeMente = (o: InicioMente, jugadas: [unknown, number][]): PartidaJugada => ({ nivel: o.nivel, semilla: o.semilla, sillas: 2, opciones: o.opciones, jugadas: jugadas.map(([j, t]) => [0, j, t]) });
export function empieza<E extends EstadoMente>(g: JuegoDeMente<E, any>, o: InicioMente): E {
  return g.empezar(o, azarConSemilla(o.semilla));
}
/** La jugada de quien pide ver la solución: termina sin ganar. */
const ME_RINDO = "me-rindo";
/** Hace una jugada y anota su hora. False si no vale. */
export function juega<E extends EstadoMente, J>(g: JuegoDeMente<E, J>, e: E, j: J | typeof ME_RINDO, t: number): boolean {
  if (e.fin !== null || t < e.t || t > TOPE) return false;
  const antes = e.t;
  e.t = t;
  if (j === ME_RINDO) {
    e.fin = 0;
    return true;
  }
  if (g.jugar(e, j as J, t)) return true;
  e.t = antes;
  return false;
}
/** Hace otra vez todas sus jugadas. Null si alguna no vale. */
function repite(juego: string, p: PartidaJugada): { g: JuegoDeMente<any, any>; e: EstadoMente; o: InicioMente } | null {
  const g = MENTE[juego];
  if (!g) return null;
  const opciones: Record<string, string> = {}, todas = Object.entries(p.opciones ?? {});
  // nadie hace una jugada cada décima de segundo, ni trae más opciones de las que hay
  if (todas.length > 8 || (p.jugadas.at(-1)?.[2] ?? 0) < p.jugadas.length * 100) return null;
  for (const [k, v] of todas) if (typeof v === "string" && v.length < 24) opciones[k] = v;
  const o: InicioMente = { semilla: p.semilla, nivel: p.nivel, opciones };
  if (opciones.dia && p.semilla !== semillaDelDia(juego, opciones.dia, opciones.l)) return null;
  try {
    const e = empieza(g, o);
    for (const [a, j, t = 0] of p.jugadas) if (a !== 0 || !juega(g, e, j, t)) return null;
    return { g, e, o };
  } catch {
    return null; // una jugada inventada
  }
}
/** Repite la partida entera. Null si alguna jugada no vale o no terminó. */
export function rejuegaDeMente(juego: string, p: PartidaJugada): { h: Hechos; mias: number } | null {
  const r = repite(juego, p);
  // quien pide la solución sin haber hecho nada no jugó
  return !r || r.e.fin === null || (p.jugadas.at(-1)![1] === ME_RINDO && !r.e.puntos) ? null : { h: hechosDe(r.g, r.e, r.o), mias: p.jugadas.length };
}
/** Hasta dónde llegó alguien en una carrera (shared/vivo-reglas.ts), termine o no: ahí no se pide la solución. */
export function corteDeMente(juego: string, p: PartidaJugada): { puntos: number; ms: number; fin: number | null; h: Hechos } | null {
  const r = p.jugadas.some((j) => j[1] === ME_RINDO) ? null : repite(juego, p);
  return r && { puntos: Math.max(0, Math.round(r.e.puntos)), ms: r.e.t, fin: r.e.fin, h: hechosDe(r.g, r.e, r.o) };
}
/** La semilla del día: la misma para todos los que juegan en esa lengua. */
export function semillaDelDia(juego: string, dia: string, l = "es"): number {
  let h = 2166136261;
  for (const x of `${juego}:${dia}:${l}`) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0;
  return Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
}

// ---------------------------------------------------------------- lo que usan varios
/** Baraja sin tocar la lista que recibe. */
export function baraja<T>(azar: Azar, l: readonly T[]): T[] {
  const x = [...l];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}
/** Las letras de una palabra para el tablero: mayúsculas, sin tildes y con su Ñ. */
export const letrasDe = (s: string) =>
  s.toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD").replace(/[^A-Z\u0001]/g, "").replace(/\u0001/g, "Ñ");
export const ABECEDARIO: Record<Lengua, string> = { es: "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ", en: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", pt: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" };
export const POR_NIVEL: Record<NivelBot, number> = { facil: 1, normal: 1.5, dificil: 2 };
/** Lo que se gana por terminar antes: dos puntos por cada segundo que sobre. */
export const porRapido = (t: number, segundos: number) => Math.max(0, Math.round(segundos - t / 1000)) * 2;
/** El premio del final va por la parte que hizo la persona (lo demás lo pusieron las pistas): con puras pistas, no hay premio. */
export const porSuParte = (premio: number, pistas: number, total: number) => Math.round(premio * Math.max(0, 1 - pistas / Math.max(1, total)));
/** «Sin ningún error» es de quien lo resolvió, no de quien fue pidiendo pistas: la mitad, por lo menos, tiene que ser suya. */
export const sinErrores = (e: EstadoMente, fallas: number, total: number) => (e.fin === 1 && !fallas && e.pistas * 2 <= total ? 1 : 0);
