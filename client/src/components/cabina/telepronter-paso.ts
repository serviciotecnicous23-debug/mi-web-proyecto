// A qué velocidad corre el teleprónter: la de la voz. Cada renglón tarda lo que se tarda en decirlo, sea cual sea el tamaño de la
// letra; los títulos y los huecos pasan rápido, y en una nota («Entra con música») se detiene, porque ahí toca hacer algo.
import { palabrasDe, seLee, type Renglon } from "@shared/cabina-guion";

export type Bloque = { n: number; y: number; alto: number; segundos: number; nota: boolean };

const RESPIRO = 0.25;
export function segundosDe(r: Renglon, texto: string, paso: number): number {
  if (seLee(r)) return Math.max(0.6, (palabrasDe(texto.slice(r.desde, r.hasta)) / paso) * 60) + RESPIRO;
  return r.clase === "vacio" ? 0.35 : 1.2;
}

export function bloqueEn(bloques: Bloque[], y: number): number {
  let a = 0, b = bloques.length - 1;
  while (a < b) {
    const m = (a + b + 1) >> 1;
    if (bloques[m].y <= y + 0.5) a = m;
    else b = m - 1;
  }
  return Math.max(0, a);
}
/** Puntos por segundo a la altura `y`. */
export function velocidadEn(bloques: Bloque[], y: number): number {
  const b = bloques[bloqueEn(bloques, y)];
  return b ? b.alto / b.segundos : 0;
}
/** La nota en la que hay que parar al pasar de `antes` a `ahora`, si hay alguna (menos en la que ya se paró). */
export function notaEnMedio(bloques: Bloque[], antes: number, ahora: number, yaParada: number | null): Bloque | undefined {
  return bloques.find((b) => b.nota && b.n !== yaParada && b.y > antes - 0.5 && b.y <= ahora);
}
/** Lo que falta por leer desde `y`, en segundos. */
export function segundosQueFaltan(bloques: Bloque[], y: number): number {
  const i = bloqueEn(bloques, y), b = bloques[i];
  if (!b) return 0;
  const deEste = b.segundos * (1 - Math.min(1, Math.max(0, (y - b.y) / Math.max(1, b.alto))));
  return bloques.slice(i + 1).reduce((s, x) => s + x.segundos, deEste);
}
/** El renglón que se lee antes o después del de la altura `y` (para el teclado y el pedal). */
export function vecino(bloques: Bloque[], y: number, hacia: 1 | -1, leidos: (n: number) => boolean): Bloque | undefined {
  let i = bloqueEn(bloques, y);
  if (hacia < 0 && y - bloques[i].y > 12) return bloques[i]; // (a mitad de uno, primero vuelve a su principio)
  for (i += hacia; i >= 0 && i < bloques.length; i += hacia) if (leidos(bloques[i].n)) return bloques[i];
  return undefined;
}
