/**
 * «Todos a la vez» (pedido de Luis, 31-dic-2026: que más juegos se puedan jugar con otros): una sala donde cada quien juega en su
 * teléfono el mismo tablero, al mismo tiempo, y se ve quién va adelante. Gana quien hace más puntos antes de que se acabe el
 * tiempo. Vale para los juegos de mente, los de la Biblia, los de aventura y los de acción: todos avanzan solo con la semilla y
 * las jugadas, así que el servidor repite lo de cada uno (vivo-reglas.ts) y cuenta los puntos él mismo.
 */
export type ClaseVivo = "mente" | "accion";
/** `minutos`: lo que dura si nadie lo cambia. `opciones`: con las que se juega siempre (las de «fuera de la historia»). */
export type DefVivo = { nombre: string; clase: ClaseVivo; minutos: (typeof MINUTOS)[number]; opciones?: Record<string, string> };
/** Lo que se puede escoger que dure, en minutos. */
export const MINUTOS = [2, 3, 5, 8] as const;

export const VIVOS: Record<string, DefVivo> = {
  // palabras y mente
  sopa: { nombre: "Sopa de letras", clase: "mente", minutos: 5 },
  crucigrama: { nombre: "Crucigrama", clase: "mente", minutos: 8 },
  lamparas: { nombre: "Diez lámparas", clase: "mente", minutos: 3 },
  rollo: { nombre: "El rollo de Baruc", clase: "mente", minutos: 3 },
  pared: { nombre: "La escritura en la pared", clase: "mente", minutos: 5 },
  panes: { nombre: "Cinco panes y dos peces", clase: "mente", minutos: 5 },
  piedras: { nombre: "Doce piedras", clase: "mente", minutos: 5 },
  redes: { nombre: "La red y las cestas", clase: "mente", minutos: 3 },
  cordon: { nombre: "El cordón de grana", clase: "mente", minutos: 3 },
  frutos: { nombre: "Los nueve frutos", clase: "mente", minutos: 5 },
  asientos: { nombre: "Los asientos del banquete", clase: "mente", minutos: 5 },
  mosaico: { nombre: "Mosaicos", clase: "mente", minutos: 8 },
  rompecabezas: { nombre: "Rompecabezas", clase: "mente", minutos: 8 },
  // de la Biblia
  soy: { nombre: "¿Quién soy?", clase: "mente", minutos: 3 },
  donde: { nombre: "¿Dónde fue?", clase: "mente", minutos: 3 },
  trigo: { nombre: "El trigo y la cizaña", clase: "mente", minutos: 3 },
  libros: { nombre: "Los sesenta y seis", clase: "mente", minutos: 3 },
  familias: { nombre: "De generación en generación", clase: "mente", minutos: 5 },
  // aventura
  oveja: { nombre: "La oveja perdida", clase: "mente", minutos: 5 },
  graneros: { nombre: "Los graneros de José", clase: "mente", minutos: 8 },
  // acción
  jerico: { nombre: "Las murallas de Jericó", clase: "accion", minutos: 3, opciones: { muro: "todos" } },
  honda: { nombre: "La honda de David", clase: "accion", minutos: 3, opciones: { reto: "0" } },
  escol: { nombre: "El racimo de Escol", clase: "accion", minutos: 3, opciones: { parra: "todas" } },
  viajes: { nombre: "Los viajes de Pablo", clase: "accion", minutos: 5, opciones: { viaje: "8" } },
  marrojo: { nombre: "En seco", clase: "accion", minutos: 3, opciones: { tramo: "7" } },
  salterio: { nombre: "El salterio", clase: "accion", minutos: 3 },
  canaan: { nombre: "Rumbo a la tierra prometida", clase: "accion", minutos: 5, opciones: { gente: "1" } },
  fuego: { nombre: "Atrapa el fuego", clase: "accion", minutos: 3 },
  carros: { nombre: "Los carros de Salomón", clase: "accion", minutos: 5 },
};
export const esVivo = (x: unknown): x is string => typeof x === "string" && Object.hasOwn(VIVOS, x);
/** La sala que se abre con un juego desde su página. */
export const salaDeVivo = (juego: string) => `/juegos/mesa/sala/nueva?juego=${juego}`;
/** Su portada, en `arte-juegos/v1/`. */
export const portadaDeVivo = (juego: string) => `${VIVOS[juego].clase}-${juego}`;

export const VIVO = {
  max: 8,
  /** Lo que se espera antes de salir: mientras tanto el teléfono baja el juego. */
  prepararMs: 6000,
  /** Cuando se acaba el tiempo, lo que se espera a que lleguen las jugadas de todos. */
  graciaMs: 7000,
  /** En los de acción, cuando ya perdieron todos y queda tiempo: lo que se espera por si alguien quiere otro intento. */
  otroMs: 8000,
  /** Lo que se perdona entre el reloj del teléfono y el del servidor. */
  relojMs: 4000,
} as const;
