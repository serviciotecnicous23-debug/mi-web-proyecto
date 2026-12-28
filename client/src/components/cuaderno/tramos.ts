/**
 * Qué parte de un texto de la lección se pinta con un resaltado. El resaltado guarda lo que se seleccionó en todo el bloque: si
 * fueron varias viñetas (o varias celdas de un cuadro), cada una va en su renglón, y en cada una se pinta lo suyo.
 */
const DE_SOBRA = 20;

/** Desde y hasta qué letra se pinta, o null si el resaltado no es de este texto. */
export function tramoDe(texto: string, resaltado: string): [number, number] | null {
  const i = texto.indexOf(resaltado);
  if (i >= 0) return [i, i + resaltado.length];
  const t = texto.trimEnd();
  const renglones = resaltado.split("\n");
  if (renglones.length > 1) {
    const primero = renglones[0];
    const ultimo = renglones[renglones.length - 1];
    if (renglones.includes(t)) return [0, t.length];
    if (primero.length > 2 && t.endsWith(primero)) return [t.length - primero.length, t.length];
    return ultimo.length > 2 && t.startsWith(ultimo) ? [0, ultimo.length] : null;
  }
  // (hasta el 28-dic se guardaban pegados, sin decir dónde terminaba cada viñeta: se pinta lo que coincide de sobra)
  if (t.length >= DE_SOBRA && resaltado.includes(t)) return [0, t.length];
  for (let k = Math.min(t.length, resaltado.length) - 1; k >= DE_SOBRA; k--) {
    if (t.endsWith(resaltado.slice(0, k))) return [t.length - k, t.length];
    if (t.startsWith(resaltado.slice(-k))) return [0, k];
  }
  return null;
}
