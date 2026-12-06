// La forma de los textos que comparten el extractor (scripts/idiomas/extraer.ts) y el traductor de la página
// (client/src/idioma/traductor.ts). Si los dos no arman la misma clave, la frase no se encuentra en el catálogo.
//
// Un texto suelto se busca tal cual (espacios juntos y sin bordes). Una frase con huecos se busca como patrón:
//   <p>Tienes <b>{n}</b> materias</p>   →   «Tienes {0} materias»
// En la página, React deja cada pedazo del JSX en su propio nodo, así que el traductor arma el mismo patrón con
// los hijos del elemento: los textos que conoce son letra y lo demás (números, nombres, etiquetas) son huecos.

/** Espacios juntos en uno solo y sin espacios en los bordes. */
export function normalizar(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

/** ¿Tiene letras? (si no, no hay nada que traducir: números, signos, emojis). */
export function tieneLetras(s: string): boolean {
  return /\p{L}/u.test(s);
}

const SIN_ESPACIO_ANTES = /\s+([,.;:!?)\]»”’%…])/g;
const SIN_ESPACIO_DESPUES = /([(¿¡«“‘\[])\s+/g;

/**
 * Un pedazo de frase: texto (string), hueco de texto (null: un número, un nombre, lo que da una expresión) o hueco
 * de elemento (false: un ícono, un <b>, un enlace).
 */
export type ParteDePatron = string | null | false;

/**
 * El patrón de una frase hecha de pedazos: «Tienes {0} materias». Los huecos se numeran desde {0}. Los huecos de
 * elemento de los bordes no cuentan (un ícono antes del texto puede estar o no); los de texto sí («{0} de {1}»).
 * Da null si no queda ningún hueco o ningún texto con letras: entonces cada pedazo se traduce solo.
 */
export function patronDe(partes: readonly ParteDePatron[]): string | null {
  const limpias = partes.map((p) => (typeof p === "string" ? normalizar(p) : p)).filter((p) => p !== "");
  let i = 0;
  let j = limpias.length - 1;
  while (i <= j && limpias[i] === false) i++;
  while (j >= i && limpias[j] === false) j--;
  const medio = limpias.slice(i, j + 1);
  if (!medio.some((p) => typeof p !== "string")) return null;
  if (!medio.some((p) => typeof p === "string" && tieneLetras(p))) return null;
  let n = 0;
  return medio
    .map((p) => (typeof p === "string" ? p : `{${n++}}`))
    .join(" ")
    .replace(SIN_ESPACIO_ANTES, "$1")
    .replace(SIN_ESPACIO_DESPUES, "$1");
}

export type Pieza = { texto: string } | { hueco: number };

/** «You have {0} subjects» → [«You have », {0}, « subjects»]. */
export function piezasDe(patron: string): Pieza[] {
  const out: Pieza[] = [];
  let desde = 0;
  for (const m of patron.matchAll(/\{(\d+)\}/g)) {
    out.push({ texto: patron.slice(desde, m.index) });
    out.push({ hueco: Number(m[1]) });
    desde = m.index! + m[0].length;
  }
  out.push({ texto: patron.slice(desde) });
  return out;
}

/** Los números de hueco de un patrón, en el orden en que aparecen. */
export function huecosDe(patron: string): number[] {
  return [...patron.matchAll(/\{(\d+)\}/g)].map((m) => Number(m[1]));
}

/** ¿La traducción conserva exactamente los mismos huecos que el original? (cada uno una sola vez) */
export function mismosHuecos(original: string, traduccion: string): boolean {
  const a = huecosDe(original).sort((x, y) => x - y);
  const b = huecosDe(traduccion).sort((x, y) => x - y);
  return a.length === b.length && a.every((x, k) => x === b[k]);
}

/** ¿Sirve esta traducción para ese texto? Da el problema, o null si sirve (mismos huecos, sin vacíos ni saltos). */
export function problemaDe(original: string, traduccion: string): string | null {
  if (!traduccion.trim()) return "vacía";
  if (/[\r\n\t]/.test(traduccion)) return "salto de línea o tabulador";
  if (!mismosHuecos(original, traduccion)) return `huecos distintos (${huecosDe(original).join(",")} → ${huecosDe(traduccion).join(",")})`;
  return null;
}

const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const HUECO = "\u0000";
const dePalabra = (c: string | undefined) => c === HUECO || (c !== undefined && /[\p{L}\p{N}]/u.test(c));

/**
 * La expresión para reconocer un texto armado en el código con ese patrón («Lección {0} de {1}» calza con
 * «Lección 3 de 6»). Tolera espacios de más o de menos junto a los signos, pero un espacio entre dos palabras (o
 * entre una palabra y un hueco) tiene que estar en el texto: así un hueco nunca corta una palabra por la mitad
 * («{0} {1} de {2}» no calza con «El Padre…» partiéndolo en «E» y «l Padre») y lo fijo del patrón nunca calza dentro
 * de otra palabra («En {0}» no calza con «Enviar…», ni « de » con «verdadero»).
 */
export function expresionDe(patron: string): RegExp {
  const fichas: string[] = [];
  for (const p of piezasDe(patron)) {
    if ("hueco" in p) fichas.push(HUECO);
    else for (const c of p.texto.replace(/\s+/g, " ")) fichas.push(c);
  }
  let re = "";
  fichas.forEach((f, k) => {
    const antes = fichas[k - 1];
    if (f === " ") {
      re += dePalabra(antes) && dePalabra(fichas[k + 1]) ? "\\s+" : "\\s*";
      return;
    }
    if (f === HUECO) {
      // (un hueco pegado a un signo o a otro hueco tolera espacios de más)
      if (antes !== undefined && antes !== " " && (antes === HUECO || !dePalabra(antes))) re += "\\s*";
      re += "(.+?)";
      return;
    }
    if (antes === HUECO && !dePalabra(f)) re += "\\s*";
    re += escapar(f);
  });
  return new RegExp("^" + re + "$", "u");
}

/**
 * ¿Es una frase con huecos «débil»? Lo fijo que tiene son solo palabras cortas («{0} de {1}», «En {0}», «{0} y {1}»):
 * con lo que cae en sus huecos sin traducir calzaría con cualquier oración del contenido, así que solo puede valer
 * cuando lo de sus huecos sí se traduce (o son números o nombres).
 */
export function esDebil(patron: string): boolean {
  return !/\p{L}{4,}/u.test(patron.replace(/\{\d+\}/g, " "));
}

/** Pone los valores en los huecos de un patrón traducido. */
export function rellenar(patron: string, valores: readonly string[]): string {
  return patron.replace(/\{(\d+)\}/g, (m, k) => valores[Number(k)] ?? m);
}

/**
 * La palabra que sirve de índice para buscar un patrón sin probarlos todos: la palabra de letras más larga.
 * El texto de la página se busca por cada una de sus palabras.
 */
export function palabraClave(patron: string): string | null {
  const palabras = patron
    .replace(/\{\d+\}/g, " ")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((p) => p.length > 0 && tieneLetras(p));
  if (!palabras.length) return null;
  return palabras.reduce((a, b) => (b.length > a.length ? b : a));
}

export function palabrasDe(texto: string): string[] {
  return texto
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((p) => p.length > 0);
}
