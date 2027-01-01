/**
 * Las cuentas del sonido cuando la voz va por la página (relevo.ts): cambiarle el ritmo, apretarla para que pese poco y saber si
 * alguien está hablando. Sin nada del navegador: se prueban en sonido.test.ts.
 */
import { RITMO_VOZ, TROZO_MS } from "@shared/voz";

/** Las muestras de un trozo. */
export const TROZO = (RITMO_VOZ * TROZO_MS) / 1000;

/** Cambia el ritmo de un sonido que llega por pedazos (de 48 000 muestras por segundo a 16 000, o al revés), sin chasquidos en las uniones. */
export class Muestreo {
  private static readonly FASES = 256;
  private readonly paso: number;
  /** Cuántas muestras mira a cada lado. */
  private readonly lado: number;
  private readonly filtro: Float32Array;
  private resto: Float32Array;
  private en: number;

  constructor(de: number, a: number) {
    this.paso = de / a;
    const corte = Math.min(1, a / de) * 0.9, lado = (this.lado = Math.ceil(10 / corte)), F = Muestreo.FASES;
    this.filtro = new Float32Array(2 * lado * (F + 1));
    for (let f = 0; f <= F; f++)
      for (let k = 0; k < 2 * lado; k++) {
        const u = k - lado + 1 - f / F, s = Math.PI * corte * u;
        this.filtro[f * 2 * lado + k] = Math.abs(u) < lado ? corte * (s ? Math.sin(s) / s : 1) * (0.5 + 0.5 * Math.cos((Math.PI * u) / lado)) : 0;
      }
    this.resto = new Float32Array(lado - 1);
    this.en = lado - 1;
  }

  pasa(x: Float32Array): Float32Array {
    if (this.paso === 1) return x;
    const L = this.lado, b = new Float32Array(this.resto.length + x.length);
    b.set(this.resto);
    b.set(x, this.resto.length);
    const sale = new Float32Array(Math.max(0, Math.ceil((b.length - L - this.en) / this.paso)));
    for (let i = 0; i < sale.length; i++) {
      const p = this.en + i * this.paso, j = Math.floor(p), h = Math.round((p - j) * Muestreo.FASES) * 2 * L, d = j - L + 1;
      let s = 0;
      for (let k = 0; k < 2 * L; k++) s += b[d + k] * this.filtro[h + k];
      sale[i] = s;
    }
    const sigue = this.en + sale.length * this.paso, corta = Math.floor(sigue) - L + 1;
    this.resto = b.slice(corta);
    this.en = sigue - corta;
    return sale;
  }
}

/** Los tamaños de escalón y cuánto se mueven según la cifra (ADPCM: media por muestra, la cuarta parte del original). */
const PASOS = Int32Array.from({ length: 89 }, (_, i) => Math.round(7 * 1.1 ** i));
const MUEVE = [-1, -1, -1, -1, 2, 4, 6, 8];
type Punto = { v: number; i: number };
function avanza(e: Punto, c: number) {
  const p = PASOS[e.i], d = (p >> 3) + (c & 4 ? p : 0) + (c & 2 ? p >> 1 : 0) + (c & 1 ? p >> 2 : 0);
  e.v = Math.max(-32768, Math.min(32767, e.v + (c & 8 ? -d : d)));
  e.i = Math.max(0, Math.min(88, e.i + MUEVE[c & 7]));
}
/** Aprieta un trozo. Lleva delante su punto de partida (3 bytes): cada uno se entiende solo, y si uno se pierde no daña los demás. */
export function aprieta(x: Float32Array, e: Punto): Uint8Array {
  const b = new Uint8Array(3 + Math.ceil(x.length / 2));
  new DataView(b.buffer).setInt16(0, e.v, true);
  b[2] = e.i;
  for (let k = 0; k < x.length; k++) {
    const p = PASOS[e.i];
    let d = Math.max(-32768, Math.min(32767, Math.round(x[k] * 32767))) - e.v, c = 0;
    if (d < 0) (c = 8), (d = -d);
    if (d >= p) (c |= 4), (d -= p);
    if (d >= p >> 1) (c |= 2), (d -= p >> 1);
    if (d >= p >> 2) c |= 1;
    avanza(e, c);
    b[3 + (k >> 1)] |= k & 1 ? c << 4 : c;
  }
  return b;
}
export function suelta(b: Uint8Array): Float32Array {
  const e: Punto = { v: new DataView(b.buffer, b.byteOffset, b.byteLength).getInt16(0, true), i: Math.min(88, b[2]) }, x = new Float32Array((b.length - 3) * 2);
  for (let k = 0; k < x.length; k++) {
    const y = b[3 + (k >> 1)];
    avanza(e, k & 1 ? y >> 4 : y & 15);
    x[k] = e.v / 32768;
  }
  return x;
}

/** Cuántos trozos sigue abierta la puerta después de la última palabra (medio segundo largo: las pausas entre palabras no la cierran). */
const SIGUE = 14;
/**
 * ¿Está hablando? Así, mientras nadie habla, no se manda nada. Aprende cuánto ruido hay de fondo. Con `suenan` (se está oyendo a alguien)
 * pide un poco más de fuerza: lo que el micrófono recoge del altavoz no debe volver a quien habla.
 */
export class Puerta {
  private fondo = 0.002;
  private quedan = 0;
  abre(x: Float32Array, suenan: boolean): boolean {
    let e = 0;
    for (const v of x) e += v * v;
    const nivel = Math.sqrt(e / x.length);
    this.fondo = Math.min(0.012, nivel < this.fondo ? nivel : this.fondo * 1.012 + 1e-6);
    this.quedan = nivel > Math.max(suenan ? 0.008 : 0.003, this.fondo * 3) ? SIGUE : Math.max(0, this.quedan - 1);
    return this.quedan > 0;
  }
}
