/**
 * El rollo de Baruc (Jeremías 36): el rey cortó el rollo y lo echó al fuego. Hay que juntar los pedazos de cada versículo en su
 * orden, y después decir de dónde es. Los versículos van al pie de la letra.
 */
import type { NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, lenguaDeOpciones, letrasDe, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente } from "./base";
import { versosDe, type Verso } from "./versos";

/** Cuántos pedazos, cuántos de otro versículo se mezclan, cuántos errores se aguantan y cuántas letras tiene. */
export const MEDIDAS_ROLLO: Record<NivelBot, { trozos: number; ajenos: number; errores: number; letras: [number, number] }> = {
  facil: { trozos: 5, ajenos: 0, errores: 6, letras: [30, 75] },
  normal: { trozos: 7, ajenos: 0, errores: 4, letras: [55, 110] },
  dificil: { trozos: 8, ajenos: 2, errores: 3, letras: [75, 170] },
};
export const VERSICULOS = 3;
export type Pedazo = { t: string; usado: boolean };
export type Rasgado = Verso & {
  /** El versículo en pedazos y en orden, y los mismos pedazos revueltos (con los ajenos). */
  trozos: string[];
  pedazos: Pedazo[];
  puestos: number;
  fallas: number;
  ayuda: number;
  /** Los pedazos que ya se probaron en el lugar que toca, y no iban. */
  malos: number[];
  /** Las tres citas para escoger, y la que se escogió. */
  citas: string[];
  cita: number | null;
};
export type EstadoRollo = EstadoMente & { versos: Rasgado[]; k: number; fallas: number; errores: number; nivel: NivelBot; hilo: number; mejorHilo: number };
export type JugadaRollo = { i: number } | { c: number } | { p: 1 };

/** Palabras que piden lo que sigue: un pedazo no termina en ellas si se puede evitar. */
const FLOJAS = new Set("a al ante con contra de del desde e el en entre la las lo los mas ni no nos o para pero por porque que se si sin sino sobre su sus tu tus te un una y the of and to in for with from by that unto thy his her my is are be as at not or but da das do dos em na nas no nos o os as um uma com para pelo pela que ao aos à às teu tua seu sua".split(" "));
/** Corta un versículo en `n` pedazos parecidos, por donde mejor se lea. */
export function rasga(texto: string, n: number): string[] {
  const w = texto.split(/\s+/), m = w.length, k = Math.min(n, m), meta = texto.length / k;
  const costo = (a: number, b: number) => {
    const largo = w.slice(a, b).join(" ").length, fin = w[b - 1];
    return ((largo - meta) / meta) ** 2 * 10 + (b === m || /[,;:.!?]$/.test(fin) ? 0 : FLOJAS.has(fin.toLowerCase()) ? 4 : 1);
  };
  const v = Array.from({ length: k + 1 }, () => Array<number>(m + 1).fill(Infinity)), de = v.map((x) => x.map(() => 0));
  v[0][0] = 0;
  for (let i = 1; i <= k; i++) for (let b = i; b <= m; b++) for (let a = i - 1; a < b; a++) {
    const c = v[i - 1][a] + costo(a, b);
    if (c < v[i][b]) (v[i][b] = c), (de[i][b] = a);
  }
  const x: string[] = [];
  for (let i = k, b = m; i > 0; i--) (x.unshift(w.slice(de[i][b], b).join(" ")), (b = de[i][b]));
  return x;
}
const cuantosPedazos = (e: EstadoRollo) => e.versos.reduce((a, v) => a + v.trozos.length, 0);
export const ROLLO = registraMente<EstadoRollo, JugadaRollo>({
  id: "rollo",
  empezar(o, azar) {
    const m = MEDIDAS_ROLLO[o.nivel], l = lenguaDeOpciones(o), todos = baraja(azar, versosDe(l));
    const caben = todos.filter((v) => { const n = letrasDe(v.t).length; return n >= m.letras[0] && n <= m.letras[1] && v.t.split(/\s+/).length >= m.trozos * 1.5; });
    const versos = caben.slice(0, VERSICULOS).map((v, i): Rasgado => {
      const trozos = rasga(v.t, m.trozos), ajenos = baraja(azar, rasga(caben[VERSICULOS + i].t, m.trozos)).filter((t) => !trozos.includes(t)).slice(0, m.ajenos);
      let pedazos = baraja(azar, [...trozos, ...ajenos]);
      // que nunca salga ya ordenado
      if (pedazos.every((t, j) => t === trozos[j])) pedazos = [...pedazos.slice(1), pedazos[0]];
      const libro = v.ref.replace(/ \d+:\d+.*$/, "");
      const otras = todos.filter((x) => x.ref !== v.ref && x.t !== v.t && (o.nivel === "dificil" || !x.ref.startsWith(libro))).slice(i * 2 + 7, i * 2 + 9).map((x) => x.ref);
      return { ...v, trozos, pedazos: pedazos.map((t) => ({ t, usado: false })), puestos: 0, fallas: 0, ayuda: 0, malos: [], citas: baraja(azar, [v.ref, ...otras]), cita: null };
    });
    return { ...NADA_HECHO, versos, k: 0, fallas: 0, errores: m.errores, nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const v = e.versos[e.k], n = POR_NIVEL[e.nivel], entero = v.puestos === v.trozos.length;
    const pon = (p: Pedazo) => {
      p.usado = true;
      v.malos = [];
      if (++v.puestos === v.trozos.length && !v.fallas && !v.ayuda) e.puntos += Math.round(60 * n);
    };
    if ("c" in j) {
      if (!entero || !Number.isInteger(j.c) || !v.citas[j.c]) return false;
      v.cita = j.c;
      if (v.citas[j.c] === v.ref) e.puntos += Math.round(50 * n);
      if (++e.k === e.versos.length) {
        e.fin = 1;
        e.puntos += porSuParte(porRapido(t, { facil: 150, normal: 210, dificil: 270 }[e.nivel]), e.pistas, cuantosPedazos(e));
      }
      return true;
    }
    if (entero) return false;
    if ("p" in j) {
      if (j.p !== 1) return false;
      pon(v.pedazos.find((p) => !p.usado && p.t === v.trozos[v.puestos])!);
      v.ayuda++;
      e.pistas++;
      e.hilo = 0;
      return true;
    }
    const p = Number.isInteger(j.i) ? v.pedazos[j.i] : undefined;
    // el que ya se probó aquí no vuelve a contar
    if (!p || p.usado || v.malos.includes(j.i)) return false;
    if (p.t === v.trozos[v.puestos]) {
      e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
      e.puntos += Math.round((10 + Math.min(e.hilo, 10)) * n);
      pon(p);
      return true;
    }
    v.fallas++;
    v.malos.push(j.i);
    e.hilo = 0;
    if (++e.fallas > e.errores) e.fin = e.k >= 2 ? 0.5 : 0;
    return true;
  },
  hechos(e) {
    const ya = e.versos.filter((v) => v.puestos === v.trozos.length);
    return { versiculos: ya.length, enteros: ya.filter((v) => !v.fallas && !v.ayuda).length, citas: ya.filter((v) => v.cita !== null && v.citas[v.cita] === v.ref).length, hilo: e.mejorHilo, sinError: sinErrores(e, e.fallas, cuantosPedazos(e)) };
  },
});
