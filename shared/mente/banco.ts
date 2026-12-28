/**
 * El banco de palabras: 32 temas con unas 700 palabras de la Biblia, cada una con dos pistas (fácil y difícil) y su cita, en tres
 * lenguas. Lo usan la sopa de letras, el crucigrama y las diez lámparas. Los datos salen de `datos/palabras-<lengua>.json`, que se
 * arma con `empaca-banco.py` a partir de los temas revisados. Una vez publicado
 * no se toca: el tablero sale de la semilla y de estas listas, así que una palabra más cambia todos los de su tema, los de «todo» y
 * el del día, y las partidas que esperaban para contarse ya no se podrían comprobar.
 */
import type { Azar } from "../mesa";
import { letrasDe, type Lengua } from "./base";

export type Palabra = { /** Como se escribe: «Moisés». */ w: string; /** Como va en el tablero: «MOISES». */ l: string; facil: string; dificil: string; ref: string; tema: string };
export type Tema = { id: string; nombre: string; palabras: Palabra[] };
type Crudo = [id: string, nombre: string, palabras: [w: string, facil: string, dificil: string, ref: string][]][];
const BANCO: Partial<Record<Lengua, Tema[]>> = {};
/** Pone las palabras de una lengua (el servidor, las tres; el teléfono, solo la suya). */
export function ponBanco(l: Lengua, crudo: unknown) {
  BANCO[l] ??= (crudo as Crudo).map(([id, nombre, p]) => ({ id, nombre, palabras: p.map(([w, facil, dificil, ref]) => ({ w, l: letrasDe(w), facil, dificil, ref, tema: id })) }));
}
export const lenguaDe = (l: string | undefined): Lengua => (l === "en" || l === "pt") && BANCO[l] ? l : "es";
export const temasDe = (l: string | undefined): Tema[] => BANCO[lenguaDe(l)] ?? [];
/** El tema pedido; con «todo» (o uno que no existe), null: van todos juntos. */
export const temaDe = (l: string | undefined, id: string | undefined): Tema | null => temasDe(l).find((t) => t.id === id) ?? null;
/** Todas las palabras de un tema, o de todos, sin repetir las mismas letras. */
export function palabrasDe(azar: Azar, l: string | undefined, id: string | undefined, cabe: (p: Palabra) => boolean): Palabra[] {
  const t = temaDe(l, id), ya = new Set<string>(), todas = (t ? t.palabras : temasDe(l).flatMap((x) => x.palabras)).filter(cabe);
  for (let i = todas.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [todas[i], todas[j]] = [todas[j], todas[i]];
  }
  return todas.filter((p) => !ya.has(p.l) && ya.add(p.l));
}
