/**
 * La física del pool (pedido de Luis, 2-ene-2027; docs/pool.md): una mesa de siete pies en metros, bolas de verdad que patinan, ruedan y
 * giran, bandas con efecto y troneras con su boca. El mismo tiro da SIEMPRE lo mismo en cualquier teléfono y en el servidor: aquí solo se
 * suma, se resta, se multiplica, se divide y se saca raíz (nada de Math.sin, exp ni pow, que cada navegador redondea a su manera).
 *
 * Los ejes: `x` a lo largo, `y` a lo ancho, `z` hacia arriba; el centro del paño es (0, 0). `w` es el giro (radianes por segundo).
 */

/** Medio largo y medio ancho del paño, de nariz a nariz de banda. */
export const LARGO = 0.99;
export const ANCHO = 0.495;
/** El radio de una bola. */
export const R = 0.028575;
export const D = 2 * R;
/** Cada cuánto se calcula (segundos). Un tiro entero son unos miles de pasos. */
export const PASO = 1 / 500;

const G = 9.81;
const ROCE_PATINA = 0.2;
const ROCE_RUEDA = 0.013;
/** Lo que pierde en un segundo el giro de lado (rad/s²). */
const FRENA_GIRO = 11;
const REBOTE_BOLA = 0.965;
const ROCE_BANDA = 0.2;
/** Lo duras que son las bolas (m/s² por metro hundido a la 3/2), con qué paso se calcula un choque por dentro y desde qué hueco cuentan como pegadas. */
const DUREZA = 3.1e9;
const PASITO = 2e-6;
const PEGADAS = 5e-4;
/** Un choque entre varias sigue mientras haya dos que se vayan a tocar antes de este tiempo (segundos). */
const ENSEGUIDA = 1e-4;
/** La velocidad de la blanca con el golpe más suave y el más fuerte. */
export const V_MIN = 0.12;
export const V_MAX = 10;
/** Hasta dónde se puede pegar fuera del centro (en radios): más allá, el taco resbala. */
export const EFECTO_MAX = 0.5;

// ---------------------------------------------------------------- las troneras
/** La boca de las esquinas y la del medio (de punta a punta de banda), y el radio del hueco. */
const BOCA_ESQUINA = 2.16 * D;
const BOCA_MEDIO = 2.34 * D;
const HUECO = 0.0585;
/** La punta redonda de cada banda, junto a la tronera. */
const PUNTA = 0.011;

export type Tronera = { x: number; y: number; r: number; /** Hacia dónde apunta la boca. */ dx: number; dy: number };
const RAIZ2 = Math.sqrt(0.5);
const M = BOCA_ESQUINA * RAIZ2;
/** Cuánto pasa de la esquina del paño el centro del hueco. */
const SALE = -M / 2 + (0.03 + HUECO) * RAIZ2;
const SALE_MEDIO = 0.008 + HUECO;
/** Las seis: 0 a 3 las esquinas (abajo izquierda, abajo derecha, arriba derecha, arriba izquierda) y 4 y 5 las del medio (abajo, arriba). */
export const TRONERAS: readonly Tronera[] = [
  { x: -LARGO - SALE, y: -ANCHO - SALE, r: HUECO, dx: RAIZ2, dy: RAIZ2 },
  { x: LARGO + SALE, y: -ANCHO - SALE, r: HUECO, dx: -RAIZ2, dy: RAIZ2 },
  { x: LARGO + SALE, y: ANCHO + SALE, r: HUECO, dx: -RAIZ2, dy: -RAIZ2 },
  { x: -LARGO - SALE, y: ANCHO + SALE, r: HUECO, dx: RAIZ2, dy: -RAIZ2 },
  { x: 0, y: -ANCHO - SALE_MEDIO, r: HUECO, dx: 0, dy: 1 },
  { x: 0, y: ANCHO + SALE_MEDIO, r: HUECO, dx: 0, dy: -1 },
];

/** Un tramo recto de banda: de (x1, y1) a (x2, y2), con su normal hacia el paño. */
export type Tramo = { x1: number; y1: number; x2: number; y2: number; nx: number; ny: number; /** Es la boca de una tronera, no la banda. */ boca: boolean };
export type Punta = { x: number; y: number; r: number };
export const { TRAMOS, PUNTAS } = bandas();

/** Las seis bandas con sus bocas: la de las esquinas se abre 38 grados y la del medio, 76. */
function bandas(): { TRAMOS: Tramo[]; PUNTAS: Punta[] } {
  const TRAMOS: Tramo[] = [], PUNTAS: Punta[] = [];
  // coseno y seno de 38 y de 76 grados, escritos para que sean iguales en todas partes
  const E = [0.788010753606722, 0.6156614753256583], C = [0.24192189559966773, 0.9702957262759965];
  // cada banda: un punto de arriba o de la derecha, con su espejo; `ux, uy` corre hacia la punta y `nx, ny` mira al paño
  const punta = (px: number, py: number, ux: number, uy: number, nx: number, ny: number, [c, s]: number[], largo: number) => {
    // la punta redonda toca la nariz en (px, py) menos lo que come la curva
    const cx = px - nx * PUNTA - ux * PUNTA * (s / (1 + c)), cy = py - ny * PUNTA - uy * PUNTA * (s / (1 + c));
    PUNTAS.push({ x: cx, y: cy, r: PUNTA });
    // la boca sigue desde la curva, hacia afuera
    const bx = ux * c - nx * s, by = uy * c - ny * s, mx = ux * s + nx * c, my = uy * s + ny * c;
    const x1 = cx + mx * PUNTA, y1 = cy + my * PUNTA;
    TRAMOS.push({ x1, y1, x2: x1 + bx * largo, y2: y1 + by * largo, nx: mx, ny: my, boca: true });
    return [cx + nx * PUNTA, cy + ny * PUNTA];
  };
  const recta = (a: number[], b: number[], nx: number, ny: number) => TRAMOS.push({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], nx, ny, boca: false });
  for (const sy of [-1, 1])
    for (const sx of [-1, 1]) recta(punta(sx * (BOCA_MEDIO / 2), sy * ANCHO, -sx, 0, 0, -sy, C, 0.05), punta(sx * (LARGO - M), sy * ANCHO, sx, 0, 0, -sy, E, 0.09), 0, -sy);
  for (const sx of [-1, 1]) recta(punta(sx * LARGO, -(ANCHO - M), 0, -1, -sx, 0, E, 0.09), punta(sx * LARGO, ANCHO - M, 0, 1, -sx, 0, E, 0.09), -sx, 0);
  return { TRAMOS, PUNTAS };
}

// ---------------------------------------------------------------- el tiro
/** Las vueltas se cuentan en 2²⁰ pasos: a dos metros, una centésima de milímetro. */
export const VUELTA = 1048576;
const PI = 3.141592653589793;
/** Coseno y seno de ese rumbo, iguales en todos los aparatos. */
export function rumbo(a: number): [number, number] {
  let k = ((a % VUELTA) + VUELTA) % VUELTA;
  const cuarto = VUELTA / 4, q = Math.floor((k + cuarto / 2) / cuarto);
  k -= q * cuarto;
  const x = (k / VUELTA) * 2 * PI, x2 = x * x;
  const s = x * (1 - (x2 / 6) * (1 - (x2 / 20) * (1 - (x2 / 42) * (1 - (x2 / 72) * (1 - x2 / 110)))));
  const c = 1 - (x2 / 2) * (1 - (x2 / 12) * (1 - (x2 / 30) * (1 - (x2 / 56) * (1 - (x2 / 90) * (1 - x2 / 132)))));
  return q % 4 === 0 ? [c, s] : q % 4 === 1 ? [-s, c] : q % 4 === 2 ? [-c, -s] : [s, -c];
}
/** El rumbo de una flecha (para la pantalla y para la computadora: al jugarse, ya es un número entero). */
export const haciaDonde = (dx: number, dy: number) => ((Math.round((Math.atan2(dy, dx) / (2 * PI)) * VUELTA) % VUELTA) + VUELTA) % VUELTA;

/** `a`: el rumbo (0 a VUELTA). `f`: la fuerza (1 a 1000). `l` y `h`: dónde pega el taco (−100 a 100): a la derecha y hacia arriba. */
export type Golpe = { a: number; f: number; l: number; h: number };
/** La velocidad de la blanca con esa fuerza: suave al principio, para poder acariciarla. */
export const velocidad = (f: number) => {
  const k = f / 1000;
  return V_MIN + (V_MAX - V_MIN) * k * (0.3 + 0.7 * k);
};

// ---------------------------------------------------------------- las bolas
export type Bola = { n: number; x: number; y: number; vx: number; vy: number; wx: number; wy: number; wz: number; /** Ya cayó: en cuál tronera (−1: está en la mesa). */ en: number; quieta: boolean };
export const bola = (n: number, x: number, y: number): Bola => ({ n, x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, en: -1, quieta: true });

/** Lo que pasa en un tiro: dos bolas que chocan, una banda, una tronera. `v` es con cuánta fuerza (m/s). */
export type Hecho = { t: number; k: "choque"; a: number; b: number; v: number; x: number; y: number } | { t: number; k: "banda"; a: number; v: number; boca: boolean; x: number; y: number } | { t: number; k: "cae"; a: number; en: number; v: number };

const CASI = 1e-9;

export class Billar {
  t = 0;
  hechos: Hecho[] = [];
  constructor(readonly bolas: Bola[]) {}

  golpea(g: Golpe) {
    const b = this.bolas[0], [c, s] = rumbo(g.a), v = velocidad(g.f);
    let l = g.l / 100, h = g.h / 100;
    const m = Math.sqrt(l * l + h * h);
    if (m > 1) (l /= m), (h /= m);
    l *= EFECTO_MAX;
    h *= EFECTO_MAX;
    b.vx = v * c;
    b.vy = v * s;
    // pegar arriba la hace rodar hacia adelante; a un lado, girar como un trompo
    const w = (2.5 * v) / R;
    b.wx = -w * h * s;
    b.wy = w * h * c;
    b.wz = w * l;
    b.quieta = false;
  }

  get moviendo() {
    for (const b of this.bolas) if (!b.quieta) return true;
    return false;
  }

  /** Un paso de tiempo. Devuelve si algo se sigue moviendo. */
  paso(): boolean {
    const B = this.bolas, n = B.length;
    let queda = PASO;
    for (let vez = 0; vez < 400 && queda > 0; vez++) {
      let t = queda, p = -1, q = -1, que = 0; // que: 1 bola, 2 tramo, 3 punta, 4 tronera
      for (let i = 0; i < n; i++) {
        const a = B[i];
        if (a.en >= 0) continue;
        const va = a.quieta ? 0 : 1;
        for (let j = i + 1; j < n; j++) {
          const b = B[j];
          if (b.en >= 0 || (!va && b.quieta)) continue;
          const dx = b.x - a.x, dy = b.y - a.y, ux = b.vx - a.vx, uy = b.vy - a.vy;
          const s = dx * ux + dy * uy;
          if (s >= -CASI) continue; // se alejan
          const c = dx * dx + dy * dy - D * D, u2 = ux * ux + uy * uy;
          let k = 0;
          if (c > 0) {
            const r = s * s - u2 * c;
            if (r <= 0) continue;
            k = c / (-s + Math.sqrt(r));
          }
          if (k < t) (t = k), (p = i), (q = j), (que = 1);
        }
        if (!va) continue;
        // lejos de las orillas no hay nada que mirar
        const lejos = R + PUNTA + 0.02;
        if (a.x > -LARGO + lejos && a.x < LARGO - lejos && a.y > -ANCHO + lejos && a.y < ANCHO - lejos) continue;
        for (let j = 0; j < TRAMOS.length; j++) {
          const w = TRAMOS[j], vn = a.vx * w.nx + a.vy * w.ny;
          if (vn >= -CASI) continue;
          const d = (a.x - w.x1) * w.nx + (a.y - w.y1) * w.ny - R;
          if (d < -R) continue; // está del otro lado
          const k = d <= 0 ? 0 : d / -vn;
          if (k >= t) continue;
          const px = a.x + a.vx * k, py = a.y + a.vy * k, lx = w.x2 - w.x1, ly = w.y2 - w.y1;
          const e = (px - w.x1) * lx + (py - w.y1) * ly;
          if (e < 0 || e > lx * lx + ly * ly) continue;
          (t = k), (p = i), (q = j), (que = 2);
        }
        for (let j = 0; j < PUNTAS.length; j++) {
          const w = PUNTAS[j], dx = a.x - w.x, dy = a.y - w.y, s = dx * a.vx + dy * a.vy;
          if (s >= -CASI) continue;
          const rr = R + w.r, c = dx * dx + dy * dy - rr * rr, u2 = a.vx * a.vx + a.vy * a.vy;
          let k = 0;
          if (c > 0) {
            const r = s * s - u2 * c;
            if (r <= 0) continue;
            k = c / (-s + Math.sqrt(r));
          }
          if (k < t) (t = k), (p = i), (q = j), (que = 3);
        }
        for (let j = 0; j < TRONERAS.length; j++) {
          const w = TRONERAS[j], dx = a.x - w.x, dy = a.y - w.y, s = dx * a.vx + dy * a.vy;
          const c = dx * dx + dy * dy - w.r * w.r;
          let k = 0;
          if (c > 0) {
            if (s >= 0) continue;
            const r = s * s - (a.vx * a.vx + a.vy * a.vy) * c;
            if (r <= 0) continue;
            k = c / (-s + Math.sqrt(r));
          }
          if (k < t) (t = k), (p = i), (q = j), (que = 4);
        }
      }
      if (t > 0) {
        for (const b of B) if (!b.quieta) (b.x += b.vx * t), (b.y += b.vy * t);
        queda -= t;
        this.t += t;
      }
      if (que === 0) break;
      if (que === 1) this.choca(B[p], B[q], vez);
      else if (que === 2) this.rebota(B[p], TRAMOS[q].nx, TRAMOS[q].ny, TRAMOS[q].boca);
      else if (que === 3) {
        const a = B[p], w = PUNTAS[q], dx = a.x - w.x, dy = a.y - w.y, d = Math.sqrt(dx * dx + dy * dy);
        this.rebota(a, dx / d, dy / d, true);
      } else this.cae(B[p], q);
    }
    let sigue = false;
    for (const b of B) if (!b.quieta) sigue = this.frena(b) || sigue;
    return sigue;
  }

  /** Dos bolas que chocan. Si hay otras pegadas a ellas, el golpe pasa por todas a la vez. */
  private choca(a: Bola, b: Bola, vez: number) {
    let nx = b.x - a.x, ny = b.y - a.y;
    const d = Math.sqrt(nx * nx + ny * ny);
    nx /= d;
    ny /= d;
    const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (vn <= 0) return;
    if (vn > 0.03 && vez < 60) {
      const S = [a, b];
      for (let i = 0; i < S.length; i++)
        for (const q of this.bolas) {
          if (q.en >= 0 || S.includes(q)) continue;
          const dx = q.x - S[i].x, dy = q.y - S[i].y;
          if (dx * dx + dy * dy < (D + PEGADAS) * (D + PEGADAS)) S.push(q);
        }
      if (S.length > 2) return this.aprieta(S);
    }
    const J = ((1 + REBOTE_BOLA) / 2) * vn;
    a.vx -= J * nx;
    a.vy -= J * ny;
    b.vx += J * nx;
    b.vy += J * ny;
    this.roza(a, b, nx, ny, J);
    this.hechos.push({ t: this.t, k: "choque", a: a.n, b: b.n, v: vn, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  }

  /**
   * Un montón de bolas pegadas (el saque, sobre todo). De una en una, casi todo el golpe se iría a las de las esquinas; las de verdad se
   * hunden unas milésimas y se empujan todas a la vez. Aquí se calcula ese instante por dentro, de dos en dos millonésimas de segundo, y
   * solo se queda la velocidad con que sale cada una.
   */
  private aprieta(S: Bola[]) {
    const n = S.length, x = S.map((b) => b.x), y = S.map((b) => b.y), vx = S.map((b) => b.vx), vy = S.map((b) => b.vy);
    const pares: { i: number; j: number; /** A qué distancia se tocan. */ d0: number; /** Cuánto se empujaron. */ J: number }[] = [], tocan: typeof pares = [];
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.sqrt(dx * dx + dy * dy);
        if (d < D + 0.012) pares.push({ i, j, d0: d < D ? d : D, J: 0 });
      }
    for (let k = 0; k < 4000; k++) {
      let falta = false;
      for (const p of pares) {
        const { i, j, d0 } = p, dx = x[j] - x[i], dy = y[j] - y[i], d2 = dx * dx + dy * dy;
        if (d2 >= d0 * d0) {
          // (sigue mientras haya dos a punto de tocarse; las que se acercan despacio ya chocarán por su cuenta)
          if (!falta && d2 - d0 * d0 < -2 * ENSEGUIDA * ((vx[j] - vx[i]) * dx + (vy[j] - vy[i]) * dy)) falta = true;
          continue;
        }
        falta = true;
        const d = Math.sqrt(d2), s = d0 - d, nx = dx / d, ny = dy / d, entra = (vx[i] - vx[j]) * nx + (vy[i] - vy[j]) * ny > 0;
        // al separarse devuelven un poco menos: ahí se pierde la fuerza
        const J = DUREZA * s * Math.sqrt(s) * (entra ? 1 : REBOTE_BOLA * REBOTE_BOLA) * PASITO;
        if (p.J === 0) tocan.push(p);
        p.J += J;
        vx[i] -= J * nx;
        vy[i] -= J * ny;
        vx[j] += J * nx;
        vy[j] += J * ny;
      }
      if (!falta) break;
      for (let i = 0; i < n; i++) (x[i] += vx[i] * PASITO), (y[i] += vy[i] * PASITO);
    }
    for (let i = 0; i < n; i++) {
      const b = S[i];
      b.vx = vx[i];
      b.vy = vy[i];
      if (b.vx * b.vx + b.vy * b.vy > 1e-8) b.quieta = false;
      else b.vx = b.vy = 0;
    }
    for (const { i, j, J } of tocan) {
      const a = S[i], b = S[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy);
      this.roza(a, b, dx / d, dy / d, J);
      this.hechos.push({ t: this.t, k: "choque", a: a.n, b: b.n, v: (2 * J) / (1 + REBOTE_BOLA), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
  }

  /** El roce de una bola contra otra que la empuja con `J`: las desvía un poco y les pasa giro. */
  private roza(a: Bola, b: Bola, nx: number, ny: number, J: number) {
    // lo que resbala una contra otra: de lado (t) y hacia arriba (z)
    const tx = -ny, ty = nx;
    const wn = R * (a.wz + b.wz);
    const st = (a.vx - b.vx) * tx + (a.vy - b.vy) * ty + wn;
    const sz = R * ((a.wx + b.wx) * ny - (a.wy + b.wy) * nx);
    const s = Math.sqrt(st * st + sz * sz);
    if (s > 1e-7) {
      const c = 1.088 * s, roce = 0.01 + 0.108 / (1 + c + (c * c) / 2 + (c * c * c) / 6);
      const f = Math.min(roce * J, s / 7), ft = (f * st) / s, fz = (f * sz) / s;
      a.vx -= ft * tx;
      a.vy -= ft * ty;
      b.vx += ft * tx;
      b.vy += ft * ty;
      // el mismo roce tuerce las dos hacia el mismo lado
      const g = 2.5 / R, gx = -g * fz * ny, gy = g * fz * nx, gz = -g * ft;
      a.wx += gx;
      a.wy += gy;
      a.wz += gz;
      b.wx += gx;
      b.wy += gy;
      b.wz += gz;
    }
    a.quieta = b.quieta = false;
  }

  /** La banda: devuelve menos mientras más fuerte le pegan, y su roce usa el efecto. */
  private rebota(a: Bola, nx: number, ny: number, boca: boolean) {
    const vn = -(a.vx * nx + a.vy * ny);
    if (vn <= 0) return;
    const e = Math.max(0.55, 0.88 - 0.03 * vn) * (boca ? 0.8 : 1);
    const J = (1 + e) * vn, tx = -ny, ty = nx;
    const st = a.vx * tx + a.vy * ty - R * a.wz;
    const sz = R * (a.wy * nx - a.wx * ny);
    const s = Math.sqrt(st * st + sz * sz);
    a.vx += J * nx;
    a.vy += J * ny;
    if (s > 1e-7) {
      const f = Math.min(ROCE_BANDA * J, (2 * s) / 7), ft = (f * st) / s, fz = (f * sz) / s, g = 2.5 / R;
      a.vx -= ft * tx;
      a.vy -= ft * ty;
      a.wz += g * ft;
      a.wx += g * fz * ny;
      a.wy -= g * fz * nx;
    }
    this.hechos.push({ t: this.t, k: "banda", a: a.n, v: vn, boca, x: a.x - nx * R, y: a.y - ny * R });
  }

  private cae(a: Bola, en: number) {
    const v = Math.sqrt(a.vx * a.vx + a.vy * a.vy);
    a.en = en;
    a.quieta = true;
    this.hechos.push({ t: this.t, k: "cae", a: a.n, en, v });
    a.vx = a.vy = a.wx = a.wy = a.wz = 0;
  }

  /** El paño: mientras resbala, frena mucho y la va poniendo a rodar; rodando, frena poco. */
  private frena(b: Bola): boolean {
    const sx = b.vx - R * b.wy, sy = b.vy + R * b.wx, s = Math.sqrt(sx * sx + sy * sy);
    const g = FRENA_GIRO * PASO;
    b.wz = b.wz > g ? b.wz - g : b.wz < -g ? b.wz + g : 0;
    const quita = 3.5 * ROCE_PATINA * G * PASO;
    if (s > quita) {
      const ax = (-ROCE_PATINA * G * PASO * sx) / s, ay = (-ROCE_PATINA * G * PASO * sy) / s, k = 2.5 / R;
      b.vx += ax;
      b.vy += ay;
      b.wx += k * ay;
      b.wy -= k * ax;
      return true;
    }
    if (s > 0) {
      // lo que falta para rodar limpio
      b.vx -= (sx * 2) / 7;
      b.vy -= (sy * 2) / 7;
    }
    const v = Math.sqrt(b.vx * b.vx + b.vy * b.vy), f = ROCE_RUEDA * G * PASO;
    if (v <= f) {
      b.vx = b.vy = b.wx = b.wy = b.wz = 0;
      b.quieta = true;
      return false;
    }
    const k = 1 - f / v;
    b.vx *= k;
    b.vy *= k;
    b.wx = -b.vy / R;
    b.wy = b.vx / R;
    return true;
  }

  /** Hasta que todo se queda quieto (o pasa el tope, por si acaso). */
  corre(tope = 40): this {
    while (this.paso() && this.t < tope);
    for (const b of this.bolas) b.quieta = true;
    return this;
  }
}
