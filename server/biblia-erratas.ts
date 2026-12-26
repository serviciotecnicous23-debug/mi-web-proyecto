import type { BibleVersion } from "@shared/bible";

// Erratas de la RV1960 que manda el proveedor (Bolls): letras que faltan o cambiadas, palabras pegadas y un versículo que
// llega como «undefined». Se corrigen al servir el capítulo; en la base queda guardado como llegó, así que agregar una
// corrección aquí basta para que se vea. Cómo se buscaron: docs/vigilancia-y-respaldos.md, «Las erratas de la RV1960».

type Verso = { verse: number; text: string };

/**
 * «libro.capítulo.versículo» (libro de 1 a 66), lo que llega y cómo va. Solo cambia la palabra entera, y con «^» delante
 * solo al principio del versículo: si algún día el proveedor lo corrige, la errata ya no aparece y no se toca nada.
 */
export const ERRATAS_RV1960: readonly (readonly [donde: string, llega: string, va: string])[] = [
  ["1.11.2", "estabecieron", "establecieron"],
  ["1.23.13", "deciendo", "diciendo"],
  ["1.27.42", "consula", "consuela"],
  ["1.31.28", "dajaste", "dejaste"],
  ["1.45.16", "Faráon", "Faraón"],
  ["5.3.2", "entregdo", "entregado"],
  ["7.5.7", "^aldeas quedaron", "Las aldeas quedaron"],
  ["7.5.8", "^do escogían", "Cuando escogían"],
  ["7.5.9", "^orazón es", "Mi corazón es"],
  ["7.5.10", "^tros los que", "Vosotros los que"],
  ["7.5.11", "^del ruido", "Lejos del ruido"],
  ["7.16.17", "djio", "dijo"],
  ["9.17.36", "ejéricto", "ejército"],
  ["14.36.2", "veintrés", "veintitrés"],
  ["17.2.7", "húerfana", "huérfana"],
  ["24.25.3", "vientitrés", "veintitrés"],
  ["27.7.6", "tembién", "también"],
  ["40.1.5", "Isa", "Isaí"],
  ["40.4.15", "alilea", "Galilea"],
  ["40.5.41", "vecon", "ve con"],
  ["40.11.21", "Ay de ti, Corazín! Ay de ti, Betsaida!", "¡Ay de ti, Corazín! ¡Ay de ti, Betsaida!"],
  ["40.13.1", "unto al mar", "junto al mar"],
  ["40.13.39", "sembróes", "sembró es"],
  ["40.13.40", "asíseráen", "así será en"],
  ["40.13.49", "Asíserá", "Así será"],
  ["40.14.19", "mandóa", "mandó a"],
  ["40.25.32", "apartarálos", "apartará los"],
  ["42.24.19", "les dijo: Qué cosas?", "les dijo: ¿Qué cosas?"],
  ["44.15.8", "Santolo", "Santo lo"],
  ["44.27.12", "puediesen", "pudiesen"],
  ["46.1.7", "nuesto", "nuestro"],
];

/** Signos y marcas que llegan mal en cualquier parte: «Jerusalén .», «¡Hosanna!¡Bendito», «Bet=el» y «|par Tome». */
const SIGNOS: readonly (readonly [RegExp, string])[] = [
  [/\|par\s*/g, ""],
  [/\s+(?=[.,;:!?])/g, ""],
  [/([!?])(?=[¡¿])/g, "$1 "],
  [/(\p{L})=(?=\p{L})/gu, "$1-"],
];

const LETRA = "[\\p{L}\\p{M}]";
function buscador(llega: string): RegExp {
  const inicio = llega.startsWith("^");
  const texto = (inicio ? llega.slice(1) : llega).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`${inicio ? "^" : `(?<!${LETRA})`}${texto}(?!${LETRA})`, "u");
}

const porVerso = new Map<string, [RegExp, string][]>();
for (const [donde, llega, va] of ERRATAS_RV1960) porVerso.set(donde, [...(porVerso.get(donde) ?? []), [buscador(llega), va]]);

/** El texto de un versículo de la RV1960 con sus erratas corregidas. */
export function corregirVerso(libro: number, capitulo: number, verso: number, texto: string): string {
  let t = texto;
  for (const [mal, bien] of SIGNOS) t = t.replace(mal, bien);
  for (const [mal, bien] of porVerso.get(`${libro}.${capitulo}.${verso}`) ?? []) t = t.replace(mal, () => bien);
  return t;
}

const sinTexto = (t: string) => !t.trim() || t.trim() === "undefined";

/**
 * Un capítulo listo para leer. Un versículo que llega sin texto (hoy, Hechos 7:43) sale de la RV1909, que va dentro de la
 * web, y lo dice: así nadie lee «undefined» ni se pierde el versículo.
 */
export function corregirCapitulo(version: BibleVersion, libro: number, capitulo: number, versos: Verso[], rv1909: () => Verso[] | null): Verso[] {
  if (version !== "rv1960") return versos;
  return versos.flatMap((v) => {
    if (!sinTexto(v.text)) return [{ ...v, text: corregirVerso(libro, capitulo, v.verse, v.text) }];
    const otro = rv1909()?.find((x) => x.verse === v.verse)?.text;
    return otro ? [{ ...v, text: `${otro} (Reina-Valera 1909)` }] : [];
  });
}
