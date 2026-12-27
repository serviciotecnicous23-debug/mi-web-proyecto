/**
 * El go por dentro, rápido: un tablero que coloca piedras y captura en muy pocos pasos, para que la computadora juegue miles de
 * partidas de prueba en un momento (Monte Carlo) y para calcular al final qué piedras están muertas. Reglas y turnos: go.ts.
 *
 * Cada cadena guarda cuántos lugares libres toca y la suma de esos lugares y de sus cuadrados: si todos son el mismo lugar, la
 * cadena está «en atari» (le queda una sola libertad) y se sabe cuál es sin recorrerla.
 */
import type { Azar } from "../mesa";

const BORDE = 3;
export class Rapido {
  readonly w: number;
  readonly c: Uint8Array;
  private cab: Int16Array;
  private sig: Int16Array;
  private lib: Int32Array;
  private suma: Int32Array;
  private cuad: Int32Array;
  readonly libres: Int16Array;
  private donde: Int16Array;
  nl = 0;
  ko = -1;
  /** Cuántas piedras lleva comidas cada color (1 y 2). */
  comidas = [0, 0, 0];
  readonly d: readonly [number, number, number, number];

  constructor(readonly n: number, t?: readonly number[]) {
    const w = (this.w = n + 2), m = w * w;
    this.d = [-w, -1, 1, w];
    this.c = new Uint8Array(m).fill(BORDE);
    this.cab = new Int16Array(m);
    this.sig = new Int16Array(m);
    this.lib = new Int32Array(m);
    this.suma = new Int32Array(m);
    this.cuad = new Int32Array(m);
    this.libres = new Int16Array(n * n);
    this.donde = new Int16Array(m);
    for (let i = 0; i < n * n; i++) {
      const p = this.lugar(i);
      this.c[p] = 0;
      this.libera(p);
    }
    t?.forEach((x, i) => x && this.pon(this.lugar(i), x));
    this.comidas = [0, 0, 0];
    this.ko = -1;
  }
  lugar = (i: number) => (Math.floor(i / this.n) + 1) * this.w + (i % this.n) + 1;
  casilla = (p: number) => (Math.floor(p / this.w) - 1) * this.n + (p % this.w) - 1;
  copia(b: Rapido) {
    this.c.set(b.c);
    this.cab.set(b.cab);
    this.sig.set(b.sig);
    this.lib.set(b.lib);
    this.suma.set(b.suma);
    this.cuad.set(b.cuad);
    this.libres.set(b.libres);
    this.donde.set(b.donde);
    this.nl = b.nl;
    this.ko = b.ko;
    this.comidas = [...b.comidas];
  }
  private libera(p: number) {
    this.donde[p] = this.nl;
    this.libres[this.nl++] = p;
  }
  private ocupa(p: number) {
    const i = this.donde[p], u = this.libres[--this.nl];
    this.libres[i] = u;
    this.donde[u] = i;
  }
  private toca(h: number, p: number, k: number) {
    this.lib[h] += k;
    this.suma[h] += k * p;
    this.cuad[h] += k * p * p;
  }
  /** La única libertad de la cadena de `p`, o -1 si tiene más. */
  atari(p: number): number {
    const h = this.cab[p];
    return this.lib[h] * this.cuad[h] === this.suma[h] * this.suma[h] ? this.suma[h] / this.lib[h] : -1;
  }
  legal(p: number, col: number): boolean {
    if (this.c[p] !== 0 || p === this.ko) return false;
    for (const d of this.d) {
      const x = this.c[p + d];
      if (x === 0) return true;
      if (x === BORDE) continue;
      if ((this.atari(p + d) >= 0) !== (x === col)) return true;
    }
    return false;
  }
  /** ¿Es un ojo de ese color? (taparlo sería regalar la cadena) */
  ojo(p: number, col: number): boolean {
    for (const d of this.d) if (this.c[p + d] !== col && this.c[p + d] !== BORDE) return false;
    let malas = 0, orilla = 0;
    for (const d of [-this.w - 1, -this.w + 1, this.w - 1, this.w + 1]) {
      const x = this.c[p + d];
      if (x === BORDE) orilla = 1;
      else if (x === 3 - col) malas++;
    }
    return malas + orilla < 2;
  }
  pon(p: number, col: number): number {
    const { c, cab, sig, d } = this;
    this.ocupa(p);
    c[p] = col;
    cab[p] = sig[p] = p;
    this.lib[p] = this.suma[p] = this.cuad[p] = 0;
    for (const k of d) {
      const x = c[p + k];
      if (x === 0) this.toca(p, p + k, 1);
      else if (x !== BORDE) this.toca(cab[p + k], p, -1);
    }
    for (const k of d) if (c[p + k] === col && cab[p + k] !== cab[p]) this.une(cab[p], cab[p + k]);
    this.ko = -1;
    let n = 0, donde = -1;
    for (const k of d)
      if (c[p + k] === 3 - col && this.lib[cab[p + k]] === 0) {
        donde = p + k;
        n += this.quita(cab[p + k]);
      }
    this.comidas[col] += n;
    if (n === 1 && sig[p] === p && this.lib[p] === 1) this.ko = donde;
    return n;
  }
  private une(a: number, b: number) {
    let s = b;
    do {
      this.cab[s] = a;
      s = this.sig[s];
    } while (s !== b);
    const x = this.sig[a];
    this.sig[a] = this.sig[b];
    this.sig[b] = x;
    this.lib[a] += this.lib[b];
    this.suma[a] += this.suma[b];
    this.cuad[a] += this.cuad[b];
  }
  private quita(h: number): number {
    let s = h, n = 0;
    do {
      this.c[s] = 0;
      this.libera(s);
      n++;
      s = this.sig[s];
    } while (s !== h);
    do {
      for (const k of this.d) {
        const x = this.c[s + k];
        if (x === 1 || x === 2) this.toca(this.cab[s + k], s, 1);
      }
      s = this.sig[s];
    } while (s !== h);
    return n;
  }
  /** De quién es cada lugar al final de una partida de prueba (1, 2 o 0). */
  dueno(p: number): number {
    if (this.c[p]) return this.c[p];
    let q = 0;
    for (const d of this.d) {
      const x = this.c[p + d];
      if (x === BORDE) continue;
      if (x === 0 || (q && q !== x)) return 0;
      q = x;
    }
    return q;
  }
}

/** Un azar muy rápido, sembrado con el de la partida. */
export function dadoRapido(azar: Azar): (n: number) => number {
  let s = (azar() * 4294967295) >>> 0 || 7;
  return (n) => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s % n;
  };
}

/** Termina la partida al azar, pero con sentido: come lo que puede, salva lo suyo y no tapa sus ojos. Anota lo jugado. */
export function alAzarHasta(b: Rapido, turno: number, ult: number, dado: (n: number) => number, jugado?: number[], meta = 0): number {
  let col = turno, pasos = 0;
  for (let k = 0, tope = b.n * b.n * 2 + 20; k < tope && pasos < 2; k++, col = 3 - col) {
    let p = -1;
    if (ult >= 0 && dado(100) < 88) {
      const a = b.c[ult] === 3 - col ? b.atari(ult) : -1;
      if (a >= 0 && b.legal(a, col)) p = a;
      else
        for (const d of b.d) {
          if (b.c[ult + d] !== col) continue;
          const s = b.atari(ult + d);
          if (s < 0 || !b.legal(s, col)) continue;
          let aire = 0;
          for (const e of b.d) if (b.c[s + e] === 0 || (b.c[s + e] === col && b.atari(s + e) < 0)) aire++;
          if (aire >= 2) {
            p = s;
            break;
          }
        }
    }
    if (p < 0 && b.nl) {
      const r = dado(b.nl);
      for (let i = 0; i < b.nl; i++) {
        const q = b.libres[(r + i) % b.nl];
        if (!b.ojo(q, col) && b.legal(q, col)) {
          p = q;
          break;
        }
      }
    }
    if (p < 0) {
      pasos++;
      ult = -1;
      jugado?.push(0);
      continue;
    }
    pasos = 0;
    b.pon(p, col);
    ult = p;
    jugado?.push(p);
    if (meta && b.comidas[col] >= meta) return col;
  }
  return 0;
}

type Nodo = { m: number[]; hijos: (Nodo | null)[]; v: number[]; g: number[]; rv: number[]; rg: number[]; n: number };

/** La mejor jugada (un lugar, o -1 para pasar), probando miles de partidas hasta que se acabe el tiempo o la cuenta. */
export function piensaGo(raiz: Rapido, turno: number, ult: number, { ms, pruebas, komi, meta, prohibidas, puedePasar }: { ms: number; pruebas: number; komi: number; meta: number; prohibidas: Set<number>; puedePasar: boolean }, azar: Azar): { p: number; gana: number; dueno: Float32Array } {
  const dado = dadoRapido(azar), n = raiz.n, b = new Rapido(n), dueno = new Float32Array(raiz.c.length);
  const quien = new Uint8Array(raiz.c.length), hasta = Date.now() + ms;
  const nodo = (t: Rapido, col: number, ultima: number, primero: boolean): Nodo => {
    const o: Nodo = { m: [], hijos: [], v: [], g: [], rv: [], rg: [], n: 0 };
    for (let i = 0; i < t.nl; i++) {
      const p = t.libres[i];
      if (t.ojo(p, col) || !t.legal(p, col) || (primero && prohibidas.has(p))) continue;
      // lo que parece bueno a simple vista: cerca de la última, comer, salvarse; y no pegarse a la orilla vacía
      let bueno = 5;
      const f = Math.floor(p / t.w), c = p % t.w, orilla = Math.min(f, c, n + 1 - f, n + 1 - c);
      let junto = 0;
      for (const d of t.d) {
        const x = t.c[p + d];
        if (x === 1 || x === 2) {
          junto++;
          if (t.atari(p + d) >= 0) bueno += x === col ? 2.5 : 4;
        }
      }
      if (orilla === 1 && !junto) bueno -= 3;
      else if (orilla >= 3) bueno += 0.6;
      if (ultima >= 0 && Math.abs(Math.floor(ultima / t.w) - f) + Math.abs((ultima % t.w) - c) <= 2) bueno += 1.6;
      o.m.push(p);
      o.hijos.push(null);
      o.v.push(0);
      o.g.push(0);
      o.rv.push(10);
      o.rg.push(Math.max(0.5, Math.min(9.5, bueno)));
    }
    return o;
  };
  const arriba = nodo(raiz, turno, ult, true);
  if (!arriba.m.length) return { p: -1, gana: 0.5, dueno };
  let hechas = 0, negras = 0;
  for (; hechas < pruebas && (hechas % 16 || Date.now() < hasta); hechas++) {
    b.copia(raiz);
    let x = arriba, col = turno, ultima = ult, gano = 0;
    const camino: Nodo[] = [], cual: number[] = [], jugado: number[] = [];
    // bajar por lo que mejor va
    for (;;) {
      if (!x.m.length) break;
      let k = 0, alto = -1;
      const beta0 = 600 / (3 * x.n + 600), beta = Math.sqrt(beta0), curioso = Math.sqrt(Math.log(x.n + 2)) * 0.12;
      for (let i = 0; i < x.m.length; i++) {
        const r = x.rg[i] / x.rv[i], u = (x.v[i] ? (1 - beta) * (x.g[i] / x.v[i]) + beta * r : r) + curioso / Math.sqrt(x.v[i] + 1);
        if (u > alto) [alto, k] = [u, i];
      }
      const p = x.m[k];
      camino.push(x);
      cual.push(k);
      if (!b.legal(p, col)) {
        x.rg[k] = 0;
        x.g[k] = 0;
        x.v[k] += 1;
        break;
      }
      b.pon(p, col);
      jugado.push(p);
      ultima = p;
      if (meta && b.comidas[col] >= meta) {
        gano = col;
        break;
      }
      col = 3 - col;
      const h = x.hijos[k];
      if (!h) {
        if (x.v[k] >= 2) x.hijos[k] = nodo(b, col, ultima, false);
        break;
      }
      x = h;
    }
    if (!gano) gano = alAzarHasta(b, col, ultima, dado, jugado, meta);
    let dif = 0;
    for (let i = 0; i < n * n; i++) {
      const p = b.lugar(i), q = b.dueno(p);
      if (q === 1) dif++, dueno[p]++;
      else if (q === 2) dif--, dueno[p]--;
    }
    if (!gano) gano = meta ? (b.comidas[1] >= b.comidas[2] ? 1 : 2) : dif > komi ? 1 : 2;
    if (gano === 1) negras++;
    // apuntar el resultado en el camino y en todas las jugadas que salieron en la misma partida
    quien.fill(0);
    for (let t = jugado.length - 1, c = jugado.length % 2 ? turno : 3 - turno; t >= 0; t--, c = 3 - c) {
      if (jugado[t]) quien[jugado[t]] = c;
      if (t >= camino.length) continue;
      const o = camino[t], k = cual[t], g = gano === c ? 1 : 0;
      o.n++;
      o.v[k]++;
      o.g[k] += g;
      for (let i = 0; i < o.m.length; i++) if (quien[o.m[i]] === c) o.rv[i]++, (o.rg[i] += g);
    }
  }
  for (let i = 0; i < dueno.length; i++) dueno[i] /= Math.max(1, hechas);
  let k = 0;
  for (let i = 1; i < arriba.m.length; i++) if (arriba.v[i] > arriba.v[k]) k = i;
  const p = arriba.m[k], gana = arriba.v[k] ? arriba.g[k] / arriba.v[k] : 0.5, mio = turno === 1 ? dueno[p] : -dueno[p];
  // todo lo que queda ya tiene dueño: no hace falta seguir poniendo piedras
  if (puedePasar && !meta && Math.abs(mio) > 0.94 && hechas > 60) return { p: -1, gana, dueno };
  return { p, gana, dueno };
}
