/**
 * Los sesenta y seis: los libros de la Biblia en su estante. Faltan unos cuantos, y hay que poner cada uno en su lugar.
 * `datos/libros-<lengua>.json`: los sesenta y seis, por orden, y de qué trata cada uno.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente, type Lengua } from "./base";

const TODOS: Partial<Record<Lengua, { n: string; t: string }[]>> = {};
export function ponLibros(l: Lengua, crudo: unknown) {
  TODOS[l] ??= (crudo as [string, string][]).map(([n, t]) => ({ n, t }));
}
export const librosDe = (l: string | undefined): { n: string; t: string }[] => ((l === "en" || l === "pt") && TODOS[l]) || TODOS.es || [];
/** Las partes de la Biblia: cada una con su color en el estante. */
export const PARTES: { nombre: string; de: number; a: number }[] = [
  { nombre: "La ley", de: 0, a: 5 },
  { nombre: "Historia", de: 5, a: 17 },
  { nombre: "Poesía y sabiduría", de: 17, a: 22 },
  { nombre: "Profetas mayores", de: 22, a: 27 },
  { nombre: "Profetas menores", de: 27, a: 39 },
  { nombre: "Evangelios y Hechos", de: 39, a: 44 },
  { nombre: "Cartas de Pablo", de: 44, a: 57 },
  { nombre: "Otras cartas y Apocalipsis", de: 57, a: 66 },
];
export const parteDe = (b: number) => PARTES.findIndex((p) => b >= p.de && b < p.a);

/** Cuántos libros tiene cada estante y cuántos le faltan. */
export const ESTANTE: Record<NivelBot, { n: number; faltan: number; fallas: number; segundos: number }> = {
  facil: { n: 7, faltan: 4, fallas: 5, segundos: 90 },
  normal: { n: 9, faltan: 6, fallas: 4, segundos: 130 },
  dificil: { n: 12, faltan: 10, fallas: 4, segundos: 210 },
};
/** `de`: el primer libro que se ve. `faltan`: los que hay que poner, revueltos. `puestos`: los que ya están. */
export type Estante = { de: number; n: number; faltan: number[]; puestos: number[]; fallas: number; ayudas: number[]; /** Con una pista: el lugar que se enciende y para cuál. */ luz: number | null };
export type EstadoLibros = EstadoMente & { estantes: Estante[]; k: number; quedan: number; nivel: NivelBot; hilo: number; mejorHilo: number };
/** `b`: el libro; `d`: el lugar donde se pone (contando desde el primero de la Biblia). Con `p`, dónde va ese libro. */
export type JugadaLibros = { b: number; d: number } | { p: number };

export const LIBROS = registraMente<EstadoLibros, JugadaLibros>({
  id: "libros",
  empezar(o, azar) {
    const [de, a] = o.opciones.parte === "antiguo" ? [0, 39] : o.opciones.parte === "nuevo" ? [39, 66] : [0, 66], { fallas } = ESTANTE[o.nivel];
    // en el Nuevo Testamento son veintisiete: tres estantes de doce no caben
    const n = Math.min(ESTANTE[o.nivel].n, Math.floor((a - de) / 3)), faltan = Math.min(ESTANTE[o.nivel].faltan, n - 1);
    // tres pedazos de la Biblia que no se pisan: se reparte lo que sobra entre los huecos
    const sobra = a - de - 3 * n, cortes = [azar(), azar(), azar()].map((x) => Math.floor(x * (sobra + 1))).sort((x, y) => x - y);
    const estantes = cortes.map((c, i): Estante => {
      const d = de + c + i * n, l = Array.from({ length: n }, (_, k) => d + k);
      return { de: d, n, faltan: baraja(azar, l).slice(0, faltan), puestos: [], fallas: 0, ayudas: [], luz: null };
    });
    return { ...NADA_HECHO, estantes: baraja(azar, estantes), k: 0, quedan: fallas, nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const x = e.estantes[e.k], v = POR_NIVEL[e.nivel], falta = (b: unknown): b is number => typeof b === "number" && x.faltan.includes(b) && !x.puestos.includes(b);
    if ("p" in j) {
      if (!falta(j.p) || x.ayudas.includes(j.p)) return false;
      x.ayudas.push(j.p);
      x.luz = j.p;
      e.pistas++;
      return true;
    }
    if (!falta(j.b) || !falta(j.d)) return false;
    if (j.b !== j.d) {
      e.hilo = 0;
      x.fallas++;
      if (!--e.quedan) e.fin = e.k >= 1 ? 0.5 : 0;
      return true;
    }
    const ayuda = x.ayudas.includes(j.b);
    x.puestos.push(j.b);
    x.luz = null;
    if (!ayuda) e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
    e.puntos += Math.round((ayuda ? 6 : 11 + 2 * Math.min(8, e.hilo)) * v);
    if (x.puestos.length === x.faltan.length) {
      if (!x.fallas && !x.ayudas.length) e.puntos += Math.round(20 * v);
      if (e.k < e.estantes.length - 1) e.k++;
      else {
        e.fin = 1;
        e.puntos += porSuParte(Math.round(e.quedan * 15 * v) + porRapido(t, ESTANTE[e.nivel].segundos), e.pistas, e.estantes.length * x.faltan.length);
      }
    }
    return true;
  },
  hechos(e) {
    const hechos = e.estantes.filter((x) => x.puestos.length === x.faltan.length);
    return { libros: e.estantes.reduce((s, x) => s + x.puestos.filter((b) => !x.ayudas.includes(b)).length, 0), estantes: hechos.filter((x) => !x.fallas && !x.ayudas.length).length, hilo: e.mejorHilo, sinError: sinErrores(e, ESTANTE[e.nivel].fallas - e.quedan, e.estantes.reduce((s, x) => s + x.faltan.length, 0)) };
  },
});
