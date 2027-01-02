/**
 * El marco de los juegos de mesa del patio (plan del 13 de noviembre de 2026): ajedrez, damas, dominó, parchís, lotería,
 * generala… Cada juego es un MÓDULO PURO (sin red ni base) con esta interfaz, y la sala del patio
 * (server/juegos-grupo.ts) pone lo demás: los asientos (personas y compañeros de la computadora), los turnos, el reloj
 * de cada jugada, los espectadores, la vuelta si alguien se cae, los premios con su tope y los avisos por la red.
 *
 * - Lo decide el servidor: valida cada jugada con `jugadasValidas` (o `esValida`), la aplica con `aplicar` y mira si
 *   terminó con `terminado`.
 * - Cada uno ve solo lo suyo: `vistaPara(estado, asiento)` no manda lo oculto (las cartas o las fichas de los demás).
 *   Con `asiento = null` es la vista de quien mira la partida.
 * - Los compañeros de la computadora juegan con `jugadaDeBot(estado, asiento, nivel, azar)`, después de «pensar» un
 *   rato (`pensarMs`).
 * - El azar llega de afuera (`Azar`, con semilla): así las pruebas son repetibles y nada se decide en el teléfono.
 *
 * Para agregar un juego: su módulo en `shared/mesa/<juego>.ts`, una línea en `shared/mesa/index.ts` y su pantalla en
 * `client/src/games/templo/mesa/` (y su línea en `PANTALLAS_MESA`).
 */
import type { Verso } from "./ciudad";
import type { OpcionMesa } from "./mesa/juegos";

export type { OpcionMesa };

export type NivelBot = "facil" | "normal" | "dificil";

export const NIVELES_BOT: Record<NivelBot, { nombre: string; icono: string; detalle: string }> = {
  facil: { nombre: "Fácil", icono: "🌱", detalle: "Juega tranquilo y a veces se equivoca." },
  normal: { nombre: "Normal", icono: "🌿", detalle: "Piensa sus jugadas, pero no todas." },
  dificil: { nombre: "Difícil", icono: "🌳", detalle: "Juega con cuidado: hay que pensar para ganarle." },
};

export const esNivelBot = (v: unknown): v is NivelBot => v === "facil" || v === "normal" || v === "dificil";

/** Los nombres de los compañeros de la computadora (siempre con 🤖: nunca se hacen pasar por personas). */
export const NOMBRES_BOT = ["Rubén", "Débora", "Caleb", "Rut", "Josué", "Ana", "Samuel", "Miriam", "Gedeón", "Ester", "Natán", "Lidia"] as const;
export const nombreDeBot = (i: number) => `${NOMBRES_BOT[((i % NOMBRES_BOT.length) + NOMBRES_BOT.length) % NOMBRES_BOT.length]} 🤖`;

/** Un número al azar en [0, 1). Llega de afuera para que todo sea repetible. */
export type Azar = () => number;

/** Azar con semilla (mulberry32): el mismo número da la misma partida. */
export function azarConSemilla(semilla: number): Azar {
  let a = semilla >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const entre = (azar: Azar, a: number, b: number) => a + (b - a) * azar();
export const alAzar = <T>(azar: Azar, l: readonly T[]): T => l[Math.floor(azar() * l.length)];

/** Un asiento de la mesa: el número, el nombre y si es un compañero de la computadora (con su nivel). */
export type AsientoMesa = { n: number; nombre: string; bot: NivelBot | null };

/** Cómo terminó: quiénes ganaron (asientos), los puntos de cada asiento y una línea por asiento. */
export type ResultadoMesa = { ganadores: number[]; puntos: number[]; detalle: string[]; titulo: string };

export interface JuegoDeMesa<E = unknown, J = unknown, V = unknown> {
  id: string;
  nombre: string;
  icono: string;
  /** Una línea para la lista. */
  corto: string;
  /** Cómo se juega (para la sala). */
  como: string[];
  verso: Verso;
  min: number;
  max: number;
  /** «turnos»: juega uno a la vez (`turnoDe`). «todos»: todos juegan a la vez (`pendientes`), como en la lotería. */
  modo: "turnos" | "todos";
  /** Cuánto tiene cada uno para su jugada en una sala (quien la abre puede escoger otro: `opcionReloj`); al vencer, juega solo (`jugadaPorTiempo` o la primera válida). */
  relojMs: number;
  /** Cuánto «piensa» un compañero de la computadora antes de jugar (ms, por nivel). */
  pensarMs?: Partial<Record<NivelBot, [number, number]>>;
  estadoInicial(asientos: AsientoMesa[], azar: Azar, opciones?: Record<string, unknown>, ahora?: number): E;
  /** Modo «turnos»: el asiento que juega ahora (null si terminó). */
  turnoDe(e: E): number | null;
  /** Modo «todos»: los asientos que todavía deben jugar en esta vuelta. */
  pendientes?(e: E): number[];
  jugadasValidas(e: E, asiento: number): J[];
  /** Más rápido que buscar en `jugadasValidas` (para juegos con muchas jugadas). */
  esValida?(e: E, asiento: number, j: J): boolean;
  aplicar(e: E, asiento: number, j: J, azar: Azar, ahora?: number): E;
  terminado(e: E): ResultadoMesa | null;
  vistaPara(e: E, asiento: number | null): V;
  jugadaDeBot(e: E, asiento: number, nivel: NivelBot, azar: Azar): J;
  jugadaPorTiempo?(e: E, asiento: number, azar: Azar): J;
  /**
   * Los juegos con reloj propio (la lotería canta una carta cada pocos segundos, el «Basta» cierra la ronda, la memoria
   * tapa las cartas): ellos deciden sus turnos, sus relojes y cuándo juegan sus compañeros de la computadora, y la sala
   * solo los pone al día con la hora (`alTiempo` cuando llega `proximoCambio`). Su pantalla trae sus asientos y su reloj.
   */
  relojPropio?: boolean;
  alTiempo?(e: E, ahora: number, azar: Azar): E | null;
  proximoCambio?(e: E, ahora: number): number | null;
  /** Por qué no vale una jugada (para decírselo a la persona), o null si vale. */
  porQueNo?(e: E, asiento: number, j: J, ahora: number): string | null;
  /** Un asiento cambió de dueño (alguien se fue y sigue la computadora): el juego se entera. */
  cambiarAsiento?(e: E, asiento: number, nuevo: AsientoMesa): E;
  /** Lo que el anfitrión elige antes de empezar (la figura de la lotería, el ritmo del cantor, cuántas cartas…). */
  opciones?: OpcionMesa[];
  /**
   * Cuánto tarda la pantalla en mostrar la última jugada (el dado que rueda, la ficha que avanza casilla por casilla):
   * el reloj del turno siguiente y los compañeros de la computadora esperan eso antes de empezar. Sin esto, 0.
   */
  esperaMs?(e: E): number;
  /** La ventana ancha mientras se juega (un tablero grande con su panel al lado), como los juegos con reloj propio. */
  ancha?: boolean;
  /** Lo más larga que puede ser una partida contra la computadora para repetirla en el servidor (4000 si no lo dice). */
  masJugadas?: number;
}

/** Las opciones que eligió el anfitrión, solo las que existen (y si falta alguna, la de siempre). */
export function opcionesElegidas(juego: Pick<JuegoDeMesa, "opciones">, x: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  const o = x && typeof x === "object" ? (x as Record<string, unknown>) : {};
  for (const op of juego.opciones ?? []) {
    const v = o[op.id];
    out[op.id] = typeof v === "string" && op.valores.some((w) => w.id === v) ? v : op.inicial;
  }
  return out;
}

// ---------------------------------------------------------------- el tiempo de cada jugada en una sala (pedido de Luis, 1-ene-2027)
/** El valor de «Sin tiempo»: la partida espera a la persona lo que haga falta. */
export const SIN_TIEMPO = "sin";
const enPalabras = (s: number) => (s < 60 ? `${s} segundos` : s === 60 ? "1 minuto" : s === 90 ? "1 minuto y medio" : `${s / 60} minutos`);
/** Lo que escoge quien abre la sala: el tiempo de siempre de ese juego, uno más largo o ninguno. Los que tienen reloj propio no lo llevan. */
export function opcionReloj(juego: Pick<JuegoDeMesa, "relojMs" | "relojPropio">): OpcionMesa | null {
  if (juego.relojPropio) return null;
  const s = juego.relojMs / 1000, largo = s >= 90 ? 180 : s >= 40 ? 90 : 60;
  return { id: "reloj", nombre: "Tiempo para cada jugada", valores: [...[s, largo].map((x) => ({ id: String(x), nombre: enPalabras(x) })), { id: SIN_TIEMPO, nombre: "Sin tiempo" }], inicial: String(s) };
}
/** Todo lo que se escoge en una sala: el tiempo y lo propio del juego. */
export function opcionesDeSala(juego: Pick<JuegoDeMesa, "relojMs" | "relojPropio" | "opciones">): OpcionMesa[] {
  const reloj = opcionReloj(juego);
  return [...(reloj ? [reloj] : []), ...(juego.opciones ?? [])];
}
/** Cuánto hay para cada jugada con lo que se escogió (null: sin tiempo). */
export function relojElegido(juego: Pick<JuegoDeMesa, "relojMs" | "relojPropio">, x: unknown): number | null {
  const op = opcionReloj(juego);
  if (!op) return juego.relojMs;
  const v = opcionesElegidas({ opciones: [op] }, x).reloj;
  return v === SIN_TIEMPO ? null : Number(v) * 1000;
}

/** Dos jugadas son la misma si tienen lo mismo (las jugadas son datos simples: números, textos, listas). */
export const mismaJugada = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** ¿Vale esta jugada para este asiento ahora? */
export function jugadaValida<E, J>(juego: JuegoDeMesa<E, J, unknown>, e: E, asiento: number, j: J): boolean {
  if (juego.esValida) return juego.esValida(e, asiento, j);
  return juego.jugadasValidas(e, asiento).some((x) => mismaJugada(x, j));
}

/** Lo que un asiento ve distinto de quien solo mira (`vistaPara(e, null)`): su lugar, su mano, su tabla. */
export const soloSuyo = (suya: unknown, deTodos: unknown): Record<string, unknown> =>
  Object.fromEntries(Object.entries(suya as object).filter(([k, x]) => JSON.stringify(x) !== JSON.stringify((deTodos as Record<string, unknown>)[k])));

/** ¿Quiénes tienen que jugar ahora? (en «turnos», el del turno; en «todos», los que faltan) */
export function quienesJuegan<E>(juego: JuegoDeMesa<E, unknown, unknown>, e: E): number[] {
  if (juego.terminado(e)) return [];
  if (juego.modo === "todos") return juego.pendientes ? juego.pendientes(e) : [];
  const t = juego.turnoDe(e);
  return t === null ? [] : [t];
}

/** Lo que manda la sala a cada uno sobre la mesa (la vista del juego va en `vista`). */
export type MesaVista = {
  id: string;
  vista: unknown;
  /** `relevo`: la computadora juega por esa persona hasta que vuelva. */
  asientos: { n: number; nombre: string; bot: NivelBot | null; yo: boolean; relevo?: boolean }[];
  miAsiento: number | null;
  /** Los asientos que juegan ahora (uno en «turnos»; varios en «todos»). */
  juegan: number[];
  /** Mis jugadas posibles (solo si me toca). */
  jugadas: unknown[];
  /** Cuánto falta para que el turno se juegue solo (ms). null: no hay tiempo. */
  relojMs: number | null;
  /** Cuánto hay para cada jugada (lo que marca el reloj mientras la pantalla todavía cuenta la anterior). */
  turnoMs?: number | null;
  /** Sin tiempo: le toca a alguien que no está conectado. `relevo`: ya hace rato, y la computadora puede seguir por esa persona. */
  falta?: { pj: number; nombre: string; relevo: boolean };
  /** La última jugada (para animarla). `sola`: se le acabó el tiempo y la jugó la computadora. */
  ultima: { asiento: number; jugada: unknown; n: number; sola?: boolean } | null;
  resultado: ResultadoMesa | null;
};
