/**
 * El vocabulario de la academia: las palabras (sin tildes) que aparecen en las lecciones, en los bancos de preguntas y en
 * las respuestas modelo. Lo usa el corrector de lo escrito (server/academia-correccion.ts) para no confundir dos palabras
 * de verdad que se parecen: «otras» no es una falta al escribir «obras», ni «hambre» al escribir «hombre», ni «personas»
 * al escribir «perdón». Una palabra que no está aquí («salbasion», «perdno») sí se toma como una falta pequeña.
 *
 * Se arma una sola vez, la primera vez que se pide (tarda menos de un cuarto de segundo).
 */
import { BANCOS, CONTENIDO } from "./academia/index";

let cache: Set<string> | null = null;

/** Junta las palabras de todos los textos de un objeto, sin entrar en las formas aceptadas de las claves. */
function juntar(x: unknown, out: Set<string>): void {
  if (typeof x === "string") {
    for (const w of x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/[^a-z0-9]+/)) if (w) out.add(w);
  } else if (Array.isArray(x)) {
    for (const y of x) juntar(y, out);
  } else if (x && typeof x === "object") {
    for (const [k, v] of Object.entries(x)) if (k !== "formas") juntar(v, out);
  }
}

export function vocabulario(): Set<string> {
  if (!cache) {
    const out = new Set<string>();
    for (const l of CONTENIDO.values()) juntar(l, out);
    for (const b of BANCOS.values()) juntar(b, out);
    cache = out;
  }
  return cache;
}
