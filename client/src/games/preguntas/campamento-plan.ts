/**
 * Dónde acampa cada tribu y cómo crece su campamento: empieza con la tienda grande y su fogata, y cada 50 puntos se levanta otra
 * tienda con alguien o algo más (gente, ovejas, camellos, palmeras). Sin nada de dibujo: aquí solo hay lugares.
 */
import { tribuDe } from "@shared/tribus";

export type Cosa = "pabellon" | "tienda" | "negra" | "gente" | "oveja" | "camello" | "palma" | "fogata";
/** Una cosa del campamento, contada desde su bandera. `nivel`: con cuántos 50 puntos aparece. */
export type Puesta = { que: Cosa; nivel: number; x: number; z: number; giro: number; tam: number };
export type Sitio = { x: number; z: number; /** Atrás el letrero va sobre la bandera; adelante, al pie. */ atras: boolean; /** Hacia dónde sale la marcha. */ sale: [number, number] };

export const NIVELES = 20, POR_NIVEL = 50;
export const nivelDe = (puntos: number) => Math.max(0, Math.min(NIVELES, Math.floor(puntos / POR_NIVEL)));

/** Un lugar alrededor de la bandera: `a` en grados desde el frente (a la derecha, positivo) y `r` de lejos. */
const en = (a: number, r: number): [number, number] => [Math.sin((a * Math.PI) / 180) * r * 0.9, Math.cos((a * Math.PI) / 180) * r * 0.88];
/** Las tiendas, en el orden en que se levantan: de a una por lado, del centro hacia afuera. */
const TIENDAS: [number, number][] = [[-118, 1.06], [112, 1.08], [-66, 1.14], [64, 1.16], [170, 1.2], [-152, 1.72], [140, 1.74], [-94, 1.86], [92, 1.88], [-44, 1.78], [44, 1.82], [172, 1.98], [-124, 2.3], [118, 2.34], [-72, 2.46], [70, 2.48], [-158, 2.5], [150, 2.5], [-28, 2.28], [28, 2.32]];
/** Lo que llega con cada tienda. */
const LLEGAN: [Cosa, number, number][][] = [
  [["gente", 24, 0.86], ["gente", 38, 0.72]], [["oveja", -14, 1.22], ["oveja", 2, 1.38]], [["gente", -36, 0.9], ["gente", 6, 1]], [["camello", 24, 1.62]], [["oveja", -6, 1.66], ["oveja", 12, 1.14], ["oveja", -24, 1.5]],
  [["palma", -174, 1.62]], [["fogata", 88, 1.46], ["gente", 78, 1.5], ["gente", 99, 1.52]], [["camello", -24, 2.02]], [["oveja", 6, 2], ["oveja", 20, 2.12], ["oveja", -7, 2.16]], [["palma", 128, 2.1]],
  [["fogata", -91, 1.46], ["gente", -80, 1.5], ["gente", -101, 1.5]], [["gente", 0, 0.66], ["gente", 52, 1.44]], [["camello", 54, 2.36]], [["palma", -108, 2.66]], [["oveja", -14, 2.44], ["oveja", 0, 2.5], ["oveja", 13, 2.54]],
  [["gente", -54, 2.06], ["gente", -60, 1.5]], [["camello", -54, 2.44]], [["palma", 100, 2.72]], [["gente", -8, 1.84], ["gente", 30, 1.44], ["gente", -18, 0.74]], [["gente", 16, 2.72], ["gente", 9, 2.78], ["gente", -11, 2.8]],
];
// un giro y un tamaño distintos para cada una, siempre los mismos
const suerte = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export { suerte };

const TAM: Record<Cosa, number> = { pabellon: 1, tienda: 0.69, negra: 0.69, gente: 1, oveja: 0.24, camello: 0.27, palma: 1.15, fogata: 1 };
function pon(que: Cosa, nivel: number, a: number, r: number, n: number): Puesta {
  const [x, z] = en(a, r), s = suerte(n), g = suerte(n + 50);
  // las tiendas abren hacia la fogata, pero nunca le dan la espalda a quien mira; la gente mira al centro
  const giro = que === "gente" ? Math.atan2(-x, -z) + (g - 0.5) * 1.1 : que === "oveja" || que === "camello" ? (g - 0.5) * 2 + (s > 0.5 ? 0 : Math.PI) : que === "palma" || que === "fogata" ? g * 6 : Math.max(-0.85, Math.min(0.85, -x * 0.42)) + (g - 0.5) * 0.36;
  return { que, nivel, x, z, giro, tam: TAM[que] * (0.92 + s * 0.18) };
}
/** Todo lo que puede llegar a tener un campamento. `cual` cambia un poco los giros, para que no haya dos iguales. */
export function campamento(cual: number): Puesta[] {
  const lista: Puesta[] = [{ que: "pabellon", nivel: 0, x: 0.1, z: -0.42, giro: 0.04, tam: 1 }, pon("fogata", 0, 14, 0.52, 3), pon("gente", 0, -22, 0.62, cual + 5), pon("gente", 0, 58, 0.5, cual + 9)];
  TIENDAS.forEach(([a, r], i) => {
    lista.push(pon(i % 3 === 1 ? "negra" : "tienda", i + 1, a, r, cual * 31 + i));
    LLEGAN[i].forEach(([que, b, q], k) => lista.push(pon(que, i + 1, b, q, cual * 31 + i * 7 + k + 100)));
  });
  return lista;
}
/** Hasta dónde llega un campamento lleno. */
export const RADIO = 2.45;

/** La forma del hueco donde se ve: más alto que ancho, normal, bajito (arriba de la pregunta en el teléfono) o una franja larga (lo mismo en la computadora). */
export type Forma = "alta" | "media" | "baja" | "franja";
export const formaDe = (ancho: number, alto: number, o: { arriba?: number; abajo?: number; lados?: number } = {}): Forma => {
  const a = (ancho - 2 * (o.lados ?? 0)) / Math.max(1, alto - (o.arriba ?? 0) - (o.abajo ?? 0));
  return alto > ancho * 1.15 ? "alta" : a > 3.7 ? "franja" : a > 1.75 ? "baja" : "media";
};
/** Dónde (de izquierda a derecha) se para cada una de las que ganan: si empataron, se abren hasta caber una al lado de la otra. */
export function lugaresDeMarcha(van: Sitio[]): number[] {
  const x = van.map((s) => s.sale[0]), orden = van.map((_, i) => i).sort((a, b) => x[a] - x[b] || van[a].x - van[b].x);
  for (let j = 1; j < orden.length; j++) {
    const a = orden[j - 1], b = orden[j], falta = Math.abs(van[a].sale[1] - van[b].sale[1]) > 3 ? 0 : Math.max(0, 2.6 - (x[b] - x[a]));
    orden.forEach((i, k) => (x[i] += k < j ? -falta / 2 : falta / 2));
  }
  return x;
}
/** Con tres, el tabernáculo se hace atrás para dejarle lugar a la de adelante. */
export const fondoCasa = (n: number, forma: Forma) => (n !== 3 || forma === "alta" ? 0 : forma === "media" ? -0.9 : -2.3);
/** Los lugares según cuántas juegan y la forma de la pantalla. Oriente queda adelante (la puerta del atrio); el sur, a la izquierda. */
export function sitios(ids: readonly string[], forma: Forma): Sitio[] {
  const n = ids.length, s = (x: number, z: number, atras: boolean, sx: number, sz: number): Sitio => ({ x, z, atras, sale: [sx, sz] });
  const hay: Sitio[] = forma === "alta"
    ? n <= 2 ? [s(-1.4, 5.4, false, 2.4, 8), s(2.2, -5.2, true, 2.8, 4)] : n === 3 ? [s(-3, -4.4, true, -3.2, 4.4), s(3, -4.4, true, 3.2, 4.4), s(0, 6, false, 3, 8.6)] : [s(-3, 4.9, false, 0, 7.9), s(3, 4.9, false, 0, 7.9), s(-2.9, -4.6, true, 0, 7.9), s(2.9, -4.6, true, 0, 7.9)]
    : forma === "franja" && n > 3
    ? [s(-9.6, 0.9, false, -0.9, 4.2), s(9.6, 0.9, false, 0.9, 4.2), s(-4.7, 0.2, false, -0.9, 4.2), s(4.7, 0.2, false, 0.9, 4.2)]
    : forma !== "media"
    ? n <= 2 ? [s(-5, 0.7, false, -0.9, 4.2), s(5, 0.7, false, 0.9, 4.2)] : n === 3 ? [s(-5.6, 0.3, false, -3.4, 3.8), s(6.2, -0.7, false, 6.4, 3.4), s(1.8, 3.4, false, -1.9, 4.2)] : [s(-7, 1.9, false, -0.9, 4.2), s(7, 1.9, false, 0.9, 4.2), s(-4.4, -2.5, true, -0.9, 4.2), s(4.4, -2.5, true, 0.9, 4.2)]
    : n <= 2 ? [s(-4.6, 0.7, false, -0.9, 4.2), s(4.6, 0.7, false, 0.9, 4.2)] : n === 3 ? [s(-4.8, -1.3, true, -3.9, 3.5), s(4.8, -1.3, true, 3.9, 3.5), s(0, 4.6, false, 3.9, 4.6)] : [s(-4.85, 2.5, false, -0.7, 4.4), s(4.85, 2.5, false, 0.7, 4.4), s(-4.5, -3.1, true, -0.7, 4.4), s(4.5, -3.1, true, 0.7, 4.4)];
  const LADO = { oriente: [0, 1], sur: [-1, 0], norte: [1, 0], occidente: [0, -1], centro: [0, 0] } as const;
  // cada una lo más cerca que se pueda del lado donde acampaba (Números 2); si dos quieren el mismo, decide el orden de juego
  let mejor: number[] = [], puntos = -Infinity;
  const prueba = (va: number[]) => {
    if (va.length < n) return hay.forEach((_, i) => va.includes(i) || prueba([...va, i]));
    const q = va.reduce((t, i, k) => { const [x, z] = LADO[tribuDe(ids[k])?.lado ?? "centro"], l = Math.hypot(hay[i].x, hay[i].z); return t + (hay[i].x * x + hay[i].z * z) / l; }, 0);
    if (q > puntos + 1e-6) (puntos = q), (mejor = va);
  };
  prueba([]);
  return mejor.map((i) => hay[i]);
}
