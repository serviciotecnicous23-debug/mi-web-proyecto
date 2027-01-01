/**
 * Los juegos de acción (pedido de Luis, 26-dic-2026): rompebloques, pinball, minigolf y carreras, cada uno con su historia.
 *
 * Cada juego es un motor puro que avanza de cuadro en cuadro (sesenta por segundo) con lo que hizo la mano, sin mirar el reloj ni
 * la pantalla. Por eso el teléfono guarda la «cinta» de la mano y el servidor la repite igual antes de contar los puntos
 * (server/juego-avance.ts): nadie manda un puntaje ya hecho.
 *
 * Para que salga idéntico en todos los aparatos, los motores solo usan sumas, restas, productos, divisiones y raíces. `Math.sin`
 * y compañía cambian un pelo de un navegador a otro, así que aquí van `seno` y `coseno`, hechos con esas mismas cuentas.
 */
import { esNivelBot, type NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import type { PartidaJugada } from "../mesa/repetir";

export const CUADROS = 60;
/** Media hora: ninguna partida es más larga, salvo la del juego que lo diga (`tope`). */
export const TOPE_CUADROS = CUADROS * 60 * 30;

/** Algo que pasó en el último cuadro, para que se oiga y se vea. El juego no lo necesita. */
export type Suceso = { t: string; x?: number; z?: number; n?: number; k?: string };
export type Estado = {
  /** Cuando termina: 1 ganó, 0.5 llegó lejos, 0 se quedó en el camino. */
  fin: number | null;
  puntos: number;
  /** Cuántos cuadros van. */
  n: number;
  sucesos: Suceso[];
};
export type Inicio = { semilla: number; nivel: NivelBot; opciones: Record<string, string> };
export interface JuegoDeAccion<E extends Estado = Estado> {
  id: string;
  /** Cuántos cuadros puede durar una partida, si le hacen falta más de media hora. */
  tope?: number;
  empezar(o: Inicio): E;
  /** Un cuadro más, con la mano en `m` (un entero; cada juego sabe qué quiere decir). Cambia el mismo estado. */
  cuadro(e: E, m: number): void;
  hechos(e: E): Hechos;
}

// ---------------------------------------------------------------- las cuentas
const PI = 3.141592653589793;
/** El seno, igual en todos los aparatos. */
export function seno(x: number): number {
  x -= Math.floor(x / (2 * PI) + 0.5) * 2 * PI;
  if (x > PI / 2) x = PI - x;
  else if (x < -PI / 2) x = -PI - x;
  const q = x * x;
  return x * (1 - (q / 6) * (1 - (q / 20) * (1 - (q / 42) * (1 - (q / 72) * (1 - q / 110)))));
}
export const coseno = (x: number) => seno(x + PI / 2);
export const entre = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);

// ---------------------------------------------------------------- la cinta
const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
/**
 * Lo que hizo la mano, cuadro por cuadro. Cada tramo igual se anota una vez: cuánto cambió y cuántos cuadros duró. Se escribe
 * de a cinco bits por letra (la sexta dice si el número sigue).
 */
export class Grabadora {
  private s: string[] = [];
  private v = 0;
  private antes = 0;
  private n = 0;
  anota(m: number) {
    if (this.n && m === this.v) return void this.n++;
    this.echa();
    this.v = m;
    this.n = 1;
  }
  private numero(x: number) {
    while (x > 31) {
      this.s.push(LETRAS[32 + (x & 31)]);
      x = Math.floor(x / 32);
    }
    this.s.push(LETRAS[x]);
  }
  private echa() {
    if (!this.n) return;
    const d = this.v - this.antes;
    this.numero((d < 0 ? -d * 2 - 1 : d * 2) * 2 + (this.n > 1 ? 1 : 0));
    if (this.n > 1) this.numero(this.n - 2);
    this.antes = this.v;
    this.n = 0;
  }
  cinta(): string {
    this.echa();
    return this.s.join("");
  }
}
/** Lee la cinta: por cada tramo, la mano y cuántos cuadros. Devuelve false si está rota. */
export function lee(cinta: string, fn: (m: number, cuadros: number) => boolean): boolean {
  let i = 0, v = 0;
  const numero = () => {
    let x = 0, por = 1;
    for (;;) {
      const c = LETRAS.indexOf(cinta[i++] ?? "?");
      if (c < 0 || por > 2 ** 30) return -1;
      x += (c & 31) * por;
      if (c < 32) return x;
      por *= 32;
    }
  };
  while (i < cinta.length) {
    const x = numero();
    if (x < 0) return false;
    const d = Math.floor(x / 2), dura = x % 2 ? numero() : -1;
    if (dura < 0 && x % 2) return false;
    const n = dura + 2;
    v += d % 2 ? -(d + 1) / 2 : d / 2;
    if (!fn(v, n)) return true;
  }
  return true;
}

// ---------------------------------------------------------------- los juegos y sus partidas
/** Los que están cargados: el servidor los trae todos (`todos.ts`); cada pantalla, solo el suyo. */
export const ACCION: Record<string, JuegoDeAccion<any>> = {};
export const registra = <E extends Estado>(j: JuegoDeAccion<E>): JuegoDeAccion<E> => (ACCION[j.id] = j);

export const partidaDe = (o: Inicio, cinta: string): PartidaJugada => ({ nivel: o.nivel, semilla: o.semilla, sillas: 2, opciones: o.opciones, jugadas: [], cinta });
/** Una partida de acción que llega de un aparato, si tiene la forma que debe. */
export function leeDeAccion(x: any): PartidaJugada | null {
  if (typeof x?.cinta !== "string" || x.cinta.length > 400_000 || !esNivelBot(x.nivel) || !Number.isInteger(x.semilla)) return null;
  const op: Record<string, string> = {};
  for (const [k, v] of Object.entries(x.opciones ?? {}).slice(0, 6)) if (typeof v === "string" && v.length < 20) op[k] = v;
  return partidaDe({ semilla: x.semilla >>> 0, nivel: x.nivel, opciones: op }, x.cinta);
}
/** Pasa la cinta entera. Null si no sirve. */
function pasa(juego: string, p: PartidaJugada): { g: JuegoDeAccion<any>; e: Estado } | null {
  const g = ACCION[juego];
  if (!g || p.cinta === undefined) return null;
  const e: Estado = g.empezar({ semilla: p.semilla, nivel: p.nivel, opciones: p.opciones as Record<string, string> });
  const bien = lee(p.cinta, (m, cuadros) => {
    for (let k = 0; k < cuadros && e.fin === null; k++) {
      if (e.n > (g.tope ?? TOPE_CUADROS)) return false;
      g.cuadro(e, m);
      e.sucesos.length = 0;
    }
    return e.fin === null;
  });
  return bien ? { g, e } : null;
}
/** Repite la partida entera. Null si no terminó o la cinta no sirve. */
export function rejuegaDeAccion(juego: string, p: PartidaJugada): { h: Hechos; mias: number } | null {
  const r = pasa(juego, p);
  return r && r.e.fin !== null ? { h: r.g.hechos(r.e), mias: r.e.n } : null;
}
/** Hasta dónde llegó alguien en una carrera (shared/vivo-reglas.ts). De lo que se cortó a la mitad solo cuenta la marca. */
export function corteDeAccion(juego: string, p: PartidaJugada): { puntos: number; ms: number; fin: number | null; h: Hechos } | null {
  const r = pasa(juego, p), puntos = Math.max(0, Math.round(r?.e.puntos ?? 0));
  return r && { puntos, ms: Math.round((r.e.n * 1000) / CUADROS), fin: r.e.fin, h: r.e.fin === null ? { gano: 0, marca: puntos } : r.g.hechos(r.e) };
}
