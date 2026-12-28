/**
 * Cinco panes y dos peces (Juan 6:1-14): con siete letras se arman palabras, y con cada una comen más personas, hasta llegar a cinco
 * mil. Las letras se repiten cuanto haga falta. Las palabras de seis letras o más llenan una cesta; la que usa las siete, las doce.
 * Los tableros (`datos/panes-<lengua>.json`) traen las palabras corrientes, que son las que se piden, y otras que también valen.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, letrasDe, porRapido, porSuParte, registraMente, type EstadoMente, type Lengua } from "./base";

export const GENTE = 5000, CESTAS = 12;
type Tablero = { clave: string; comunes: string[]; raras: string[] };
const TODOS: Partial<Record<Lengua, Tablero[]>> = {};
export function ponPanes(l: Lengua, crudo: unknown) {
  TODOS[l] ??= (crudo as [string, string, string][]).map(([clave, c, r]) => ({ clave, comunes: c.split(" "), raras: r.split(" ").filter(Boolean) }));
}
export const panesDe = (l: string | undefined): Tablero[] => ((l === "en" || l === "pt") && TODOS[l]) || TODOS.es || [];

const MEDIDA: Record<NivelBot, { min: number; max: number; parte: number; de: number; a: number; segundos: number }> = {
  facil: { min: 45, max: 999, parte: 0.25, de: 12, a: 20, segundos: 180 },
  normal: { min: 30, max: 999, parte: 0.35, de: 20, a: 34, segundos: 360 },
  dificil: { min: 0, max: 62, parte: 0.45, de: 28, a: 48, segundos: 600 },
};
export type Hallada = { /** En el tablero: «MANA». */ l: string; /** Bien escrita: «maná». */ w: string; /** Cuántos comieron. */ n: number; ayuda: boolean };
export type EstadoPanes = EstadoMente & {
  /** Las siete letras: las cinco primeras son los panes, y las dos últimas, los peces. */
  letras: string[];
  /** Una palabra que las usa todas. */
  clave: string;
  comunes: [l: string, w: string][];
  raras: [l: string, w: string][];
  halladas: Hallada[];
  racion: number;
  meta: number;
  cestas: number;
  /** La palabra que se está enseñando de a poco. */
  ayuda: { l: string; n: number } | null;
  nivel: NivelBot;
};
export type JugadaPanes = { w: string } | { p: 1 };

const usaTodas = (l: string) => new Set(l).size === 7;
/** Lo que vale una palabra: más larga, más pan. */
export const racionDe = (l: string) => (l.length < 5 ? 1 : l.length === 5 ? 2 : l.length === 6 ? 3 : l.length === 7 ? 5 : 7) + (usaTodas(l) ? 7 : 0);
export const comieron = (e: EstadoPanes) => Math.min(GENTE, e.halladas.reduce((a, h) => a + h.n, 0));
/** Las corrientes que faltan, de la más corta a la más larga. */
export const faltanDe = (e: EstadoPanes) => e.comunes.filter(([l]) => !e.halladas.some((h) => h.l === l));

function reparte(e: EstadoPanes, l: string, w: string, regalada: boolean, t: number) {
  const u = racionDe(l), v = POR_NIVEL[e.nivel], ayuda = regalada || e.ayuda?.l === l;
  if (e.ayuda?.l === l) e.ayuda = null;
  e.racion += u;
  e.halladas.push({ l, w, n: e.racion >= e.meta ? GENTE - comieron(e) : Math.max(10, Math.round((GENTE * u) / e.meta / 10) * 10), ayuda });
  if (usaTodas(l)) e.cestas = CESTAS;
  else if (l.length >= 6) e.cestas = Math.min(CESTAS, e.cestas + 1);
  e.puntos += regalada ? 0 : Math.round((10 * u * v) / (ayuda ? 2 : 1));
  if (e.racion < e.meta) return;
  e.fin = 1;
  e.puntos += porSuParte(Math.round(e.cestas * 10 * v) + porRapido(t, MEDIDA[e.nivel].segundos), e.halladas.filter((h) => h.ayuda).length, e.halladas.length);
}
export const PANES = registraMente<EstadoPanes, JugadaPanes>({
  id: "panes",
  empezar(o, azar) {
    const m = MEDIDA[o.nivel], van = panesDe(o.opciones.l).filter((x) => x.comunes.length >= m.min && x.comunes.length <= m.max);
    const x = van[Math.floor(azar() * van.length)], conLetras = (l: string[]) => l.map((w): [string, string] => [letrasDe(w), w]);
    const comunes = conLetras(x.comunes), total = comunes.reduce((a, [l]) => a + racionDe(l), 0);
    const meta = Math.min(Math.floor(total * 0.75), Math.max(m.de, Math.min(m.a, Math.round(total * m.parte))));
    return { ...NADA_HECHO, letras: baraja(azar, [...new Set(letrasDe(x.clave))]), clave: x.clave, comunes, raras: conLetras(x.raras), halladas: [], racion: 0, meta, cestas: 0, ayuda: null, nivel: o.nivel };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    if ("p" in j) {
      if (j.p !== 1) return false;
      // la que ya se empezó a enseñar, o una nueva de tamaño mediano
      if (!e.ayuda) {
        const f = faltanDe(e), x = f.find(([l]) => l.length >= 5) ?? f[0];
        e.ayuda = { l: x[0], n: 2 };
      } else if (++e.ayuda.n >= e.ayuda.l.length) reparte(e, e.ayuda.l, e.comunes.find(([l]) => l === e.ayuda!.l)![1], true, t);
      e.pistas++;
      return true;
    }
    if (typeof j.w !== "string" || e.halladas.some((h) => h.l === j.w)) return false;
    const x = e.comunes.find(([l]) => l === j.w) ?? e.raras.find(([l]) => l === j.w);
    if (!x) return false;
    reparte(e, x[0], x[1], false, t);
    return true;
  },
  hechos(e) {
    const mias = e.halladas.filter((h) => !h.ayuda);
    return { palabras: mias.length, largas: mias.filter((h) => h.l.length >= 6).length, completas: mias.some((h) => usaTodas(h.l)) ? 1 : 0, cestas: e.fin === 1 ? (mias.some((h) => usaTodas(h.l)) ? CESTAS : Math.min(CESTAS, mias.filter((h) => h.l.length >= 6).length)) : 0 };
  },
});
