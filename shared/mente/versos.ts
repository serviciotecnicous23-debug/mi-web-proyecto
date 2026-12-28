/**
 * Los versículos de los juegos de palabras, al pie de la letra: Reina-Valera 1960 en español, King James en inglés y Almeida
 * Revista e Corrigida en portugués. Los datos salen de `datos/versos-<lengua>.json` (se armó con `versos.py` y `empaca-versos.py`).
 */
import type { Lengua } from "./base";
import { letrasDe } from "./base";

export type Verso = { t: string; ref: string };
const TODOS: Partial<Record<Lengua, Verso[]>> = {};
/** Pone los versículos de una lengua (el servidor, las tres; el teléfono, solo la suya). */
export function ponVersos(l: Lengua, crudo: unknown) {
  TODOS[l] ??= (crudo as [t: string, ref: string][]).map(([t, ref]) => ({ t, ref }));
}
export const versosDe = (l: string | undefined): Verso[] => ((l === "en" || l === "pt") && TODOS[l]) || TODOS.es || [];
/** El versículo entero de una cita, en la lengua en que esté escrita. */
export const versoDe = (ref: string | undefined): Verso | undefined => (ref ? Object.values(TODOS).flat().find((v) => v.ref === ref) : undefined);

export type Trozo = Verso & { letras: string; entero: boolean };
const trozos: Partial<Record<Lengua, Map<number, Trozo[]>>> = {};
/**
 * Trozos con sentido (desde el comienzo o después de un punto, hasta una coma o un punto), por cuántas letras tienen: con ellos se
 * llenan las casillas que sobran en la sopa de letras.
 */
export function trozosDe(l: Lengua): Map<number, Trozo[]> {
  if (!versosDe(l).length) return new Map(); // todavía no se han bajado: no hay nada que recordar
  return (trozos[l] ??= (() => {
    const m = new Map<number, Trozo[]>(), ya = new Set<string>();
    for (const v of versosDe(l)) {
      const cortes: number[] = [], desde = [0];
      for (let i = 0; i < v.t.length; i++) if (/[,;:.!?]/.test(v.t[i]) && !/[\p{L}\d]/u.test(v.t[i + 1] ?? " ")) (cortes.push(i), /[;:.!?]/.test(v.t[i]) && desde.push(i + 1));
      for (const a of desde)
        for (const b of cortes) {
          if (b <= a) continue;
          const t = v.t.slice(a, b).replace(/^[^\p{L}¿¡]+/u, "").trim(), letras = letrasDe(t);
          if (letras.length < 10 || letras.length > 90 || t.split(" ").length < 3 || ya.has(letras)) continue;
          ya.add(letras);
          const x: Trozo = { t: t[0].toUpperCase() === t[0] || /[¿¡]/.test(t[0]) ? t : `…${t}`, ref: v.ref, letras, entero: a === 0 && b >= v.t.length - 1 };
          m.set(letras.length, [...(m.get(letras.length) ?? []), x]);
        }
    }
    return m;
  })());
}
