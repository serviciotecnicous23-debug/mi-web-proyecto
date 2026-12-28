/**
 * «Rumbo a la tierra prometida» (minigolf, pedido de Luis, 26-dic-2026): nueve hoyos, las paradas del pueblo desde Ramesés hasta el
 * Jordán (Éxodo 12 a Josué 4). Reglas puras (base.ts): la pantalla las pinta y el servidor las repite.
 *
 * x va a la derecha y z hacia quien juega: se sale de abajo y la bandera está arriba. La bola mide 0.2 de radio y un camino, unas
 * 3.4 de ancho. La mano solo dice algo en el cuadro del golpe: 1 + rumbo · 64 + fuerza (rumbo en medios grados, fuerza de 1 a 63).
 * Un 1 solo quiere decir «sigamos» en la tarjeta de cada hoyo.
 */
import type { NivelBot } from "../mesa";
import { CUADROS, coseno, entre, registra, seno, type Estado, type Inicio, type JuegoDeAccion } from "./base";

export type P = readonly [number, number];
/** x, z y qué tan redonda es la esquina. */
export type Esquina = readonly [number, number, number?];
export type Poste = { x: number; z: number; r: number; de: "cantaro" | "rueda" | "oveja" | "palma" | "roca" | "cesta" | "piedra" };
export type Movil = { de: P; a: P; r: number; largo: number; dura: number; que: "camello" | "codorniz" | "racimo" };
export type Hoyo = {
  id: string;
  nombre: string;
  ref: string;
  par: number;
  borde: readonly Esquina[];
  islas?: readonly { e: readonly Esquina[]; de: "adobe" | "roca" | "vid" }[];
  sale: P;
  copa: P;
  /** La altura del suelo de abajo hacia arriba: [z, altura]. */
  perfil?: readonly P[];
  /** Lomas (o hoyas, con altura negativa): suben suave hasta su centro. */
  lomas?: readonly { x: number; z: number; r: number; h: number }[];
  puente?: { a: P; b: P; ancho: number; h: number; muros?: boolean };
  /** El río del Jordán se corta un rato: [segundos seco, segundos corriendo]. */
  agua?: readonly { e: readonly Esquina[]; corre?: P }[];
  charcos?: readonly { x: number; z: number; r: number }[];
  arena?: readonly (readonly Esquina[])[];
  postes?: readonly Poste[];
  mueve?: readonly Movil[];
  provisiones: readonly P[];
};

export const BOLA = 0.2, COPA = 0.34, GOLPES = 7;
const PI = 3.141592653589793;

export const HOYOS: readonly Hoyo[] = [
  {
    id: "rameses", nombre: "Ramesés", ref: "Éxodo 12:37", par: 2,
    borde: [[-3.8, 7.8, 1.2], [-3.8, -4.6, 0.3], [-1, -7.4, 0.3], [3.8, -7.4, 1.4], [3.8, -3.9, 1.4], [-0.4, -3.9, 0.5], [-0.4, 7.8, 1.2]],
    sale: [-2.1, 6.4], copa: [2.4, -5.9],
    postes: [{ x: -3.05, z: 1.5, r: 0.36, de: "cantaro" }, { x: -1.1, z: -1.2, r: 0.36, de: "cantaro" }, { x: 0.7, z: -4.6, r: 0.3, de: "cantaro" }],
    provisiones: [[-2.1, 3], [-2.1, 0], [-2.1, -3], [-0.4, -6], [1, -6]],
  },
  {
    id: "mar", nombre: "El mar Rojo", ref: "Éxodo 14:22", par: 3,
    borde: [[-3.9, 7.8, 1.4], [-3.9, 1, 2.2], [0.5, -2.6, 2.2], [0.5, -7.8, 1.4], [3.9, -7.8, 1.4], [3.9, -1, 2.2], [-0.5, 2.6, 2.2], [-0.5, 7.8, 1.4]],
    sale: [-2.2, 6.5], copa: [2.2, -6.3],
    charcos: [{ x: -3.05, z: 3.4, r: 0.5 }, { x: 3.1, z: -3.5, r: 0.5 }],
    postes: [{ x: 0, z: 0, r: 0.52, de: "rueda" }, { x: -1.35, z: 4.4, r: 0.4, de: "rueda" }, { x: 1.35, z: -4.2, r: 0.4, de: "rueda" }],
    provisiones: [[-2.3, 3.6], [-1.6, 0.9], [-0.2, 1.1], [1.6, -0.9], [2.2, -3], [2.2, -4.6]],
  },
  {
    id: "mara", nombre: "Mara", ref: "Éxodo 15:25", par: 3,
    borde: [[-4.2, 7.8, 3.4], [-4.2, -7.8, 3.4], [4.2, -7.8, 3.4], [4.2, 7.8, 3.4]],
    sale: [-1, 6.3], copa: [0.6, -5.9],
    agua: [{ e: [[-2.3, 3, 1.9], [-2.3, -3.4, 1.9], [2.3, -3.4, 1.9], [2.3, 3, 1.9]] }],
    puente: { a: [-1.5, 3.3], b: [1.1, -3.7], ancho: 1, h: 0 },
    postes: [{ x: 3.3, z: 0.6, r: 0.42, de: "oveja" }, { x: -3.3, z: -1.8, r: 0.42, de: "oveja" }, { x: -2.3, z: -5, r: 0.36, de: "roca" }],
    provisiones: [[-3.2, 2.4], [3.2, 3], [3.2, -2], [-0.9, 1.6], [0.3, -1.5], [-3.1, -4]],
  },
  {
    id: "elim", nombre: "Elim", ref: "Éxodo 15:27", par: 3,
    borde: [[-4.3, 7.9, 2.6], [-4.3, -7.9, 2.6], [4.3, -7.9, 2.6], [4.3, 7.9, 2.6]],
    sale: [0, 6.7], copa: [0.7, -6.2],
    // las doce fuentes
    charcos: [
      { x: -2.6, z: 4.1, r: 0.46 }, { x: 0.2, z: 4, r: 0.42 }, { x: 2.7, z: 4.3, r: 0.46 }, { x: -3.5, z: 1.7, r: 0.42 }, { x: -1.2, z: 1.7, r: 0.46 }, { x: 1.6, z: 1.8, r: 0.42 },
      { x: 3.4, z: 1.2, r: 0.42 }, { x: -2.5, z: -1.1, r: 0.46 }, { x: 0.1, z: -1, r: 0.42 }, { x: 2.5, z: -1.3, r: 0.46 }, { x: -1, z: -3.7, r: 0.42 }, { x: 2, z: -3.9, r: 0.42 },
    ],
    // puestas donde su copa no tapa ninguna fuente, ni la bandera, ni de pie ni acostado
    postes: [{ x: 0.2, z: -2.2, r: 0.27, de: "palma" }, { x: -3.7, z: -0.5, r: 0.27, de: "palma" }, { x: 3.6, z: -2.6, r: 0.27, de: "palma" }, { x: -2.2, z: -5.2, r: 0.27, de: "palma" }, { x: 3.5, z: -5.5, r: 0.27, de: "palma" }],
    provisiones: [[-1.2, 3], [1.4, 3], [-2.4, 0.4], [1.3, 0.2], [-2.4, -2.7], [1.2, -2.7], [0.4, -4.8]],
  },
  {
    id: "mana", nombre: "El desierto de Sin", ref: "Éxodo 16:14", par: 4,
    borde: [[-4.3, 7.2, 1.5], [-4.3, -7.8, 3.3], [4.3, -7.8, 3.3], [4.3, 7.8, 1.5], [0.7, 7.8, 1.5], [0.7, -3.4, 0.7], [-0.7, -3.4, 0.7], [-0.7, 7.2, 1.5]],
    sale: [2.5, 6.6], copa: [-2.5, 5.3],
    arena: [[[1.1, 1.4, 0.5], [1.1, -0.8, 0.5], [2.7, -0.8, 0.7], [2.7, 1.4, 0.7]], [[-4.3, 0.6, 0.6], [-4.3, -1.8, 0.6], [-2.5, -1.8, 0.7], [-2.5, 0.6, 0.7]], [[-0.9, -4.6, 0.6], [-0.9, -6.2, 0.6], [1, -6.2, 0.6], [1, -4.6, 0.6]]],
    mueve: [{ de: [-3.7, 2.6], a: [-1.3, 2.6], r: 0.34, largo: 0, dura: 3.4, que: "codorniz" }],
    provisiones: [[2.5, 3.6], [3.5, 0.2], [3.4, -3], [2.6, -5.4], [0, -5.4], [0, -6.8], [-2.6, -5.4], [-3.4, -0.6], [-1.6, -0.4], [-2.5, 3.8]],
  },
  {
    id: "horeb", nombre: "La peña de Horeb", ref: "Éxodo 17:6", par: 3,
    borde: [[-3.9, 7.8, 1.5], [-3.9, 0.4, 2.4], [-1.7, -2.6, 1.6], [-1.7, -7.9, 2.6], [4.1, -7.9, 2.6], [4.1, -2.4, 2.6], [-0.3, 3.2, 2.6], [-0.3, 7.8, 1.5]],
    sale: [-2.1, 6.5], copa: [1.5, -5.7],
    agua: [{ e: [[-5, 1.5], [-5, 0], [5, 0], [5, 1.5]] }],
    puente: { a: [-2.1, 2.1], b: [-0.6, -0.6], ancho: 1.5, h: 0.42, muros: true },
    postes: [{ x: 0.2, z: -3.4, r: 0.4, de: "roca" }, { x: 3.2, z: -4, r: 0.34, de: "roca" }],
    provisiones: [[-2.1, 4], [-1.35, 0.75], [0.4, -1.9], [1.8, -3], [-0.5, -5.8], [3.1, -6.2]],
  },
  {
    id: "sinai", nombre: "El monte Sinaí", ref: "Éxodo 19:20", par: 4,
    borde: [[-3.9, 7.8, 1.4], [-3.9, -1.3, 1.3], [0.5, -1.3, 0.4], [0.5, -3.9, 0.4], [-2.6, -3.9, 1.1], [-2.6, -7.9, 1.7], [3.9, -7.9, 1.7], [3.9, 1.6, 1.3], [-0.3, 1.6, 0.4], [-0.3, 7.8, 1.4]],
    sale: [-2.1, 6.5], copa: [-1.1, -6],
    perfil: [[3.4, 0], [1.7, 0.85], [-1.5, 0.85], [-3.2, 1.7]],
    postes: [{ x: 0.9, z: 0.4, r: 0.38, de: "roca" }, { x: 1.4, z: -6.9, r: 0.36, de: "roca" }],
    provisiones: [[-2.1, 4.6], [-3, 0.2], [-0.6, -0.4], [2.6, 0.2], [2.2, -2.4], [2.6, -5.4], [0.4, -5.6]],
  },
  {
    id: "escol", nombre: "El valle de Escol", ref: "Números 13:23", par: 3,
    borde: [[-4.3, 7.8, 1.6], [-4.3, -7.8, 2.2], [4.3, -7.8, 2.2], [4.3, 7.8, 1.6]],
    islas: [{ e: [[-1.75, 4.2, 0.22], [-1.75, -2.2, 0.22], [-1.2, -2.2, 0.22], [-1.2, 4.2, 0.22]], de: "vid" }, { e: [[1.2, 4.2, 0.22], [1.2, -2.2, 0.22], [1.75, -2.2, 0.22], [1.75, 4.2, 0.22]], de: "vid" }],
    sale: [0, 6.5], copa: [0, -6.2],
    postes: [{ x: -3, z: 1.8, r: 0.38, de: "cesta" }, { x: 2.9, z: -0.4, r: 0.38, de: "cesta" }, { x: -3.2, z: -4.8, r: 0.38, de: "cesta" }],
    mueve: [{ de: [-2.7, -3.9], a: [2.7, -3.9], r: 0.3, largo: 2, dura: 6.4, que: "racimo" }],
    provisiones: [[0, 3], [0, 0.8], [0, -1.4], [-3, 3.6], [-3, -0.6], [3, 2.4], [3, -2.4], [2.4, -6]],
  },
  {
    id: "jordan", nombre: "El Jordán", ref: "Josué 3:17", par: 3,
    borde: [[-2, 7.9, 1.5], [-2, 4.4, 0.9], [-4.2, 3, 1.2], [-4.2, -7.9, 3], [4.2, -7.9, 3], [4.2, 3, 1.2], [2, 4.4, 0.9], [2, 7.9, 1.5]],
    sale: [0, 6.6], copa: [0, -5.1],
    agua: [{ e: [[-6, 1.9], [-6, -0.7], [6, -0.7], [6, 1.9]], corre: [3.2, 3] }],
    lomas: [{ x: 0, z: -5.1, r: 2.1, h: -0.34 }],
    // las doce piedras que sacaron del río (Josué 4)
    postes: ([[0.62, -2.78], [1.7, -3.4], [2.32, -4.48], [2.32, -5.72], [1.7, -6.8], [0.62, -7.42], [-0.62, -7.42], [-1.7, -6.8], [-2.32, -5.72], [-2.32, -4.48], [-1.7, -3.4], [-0.62, -2.78]] as P[]).map(([x, z]) => ({ x, z, r: 0.22, de: "piedra" as const })),
    provisiones: [[0, 4.6], [-2.8, 0.6], [0, 0.6], [2.8, 0.6], [-3.4, -3], [3.4, -3], [0, -3.8]],
  },
];

/** El reto de cada capítulo de la historia: qué hoyos, en cuántos golpes y cuántas provisiones. */
export const RETOS: readonly { hoyos: string; golpes: number; provisiones?: number }[] = [
  { hoyos: "1", golpes: 4 },
  { hoyos: "2", golpes: 4 },
  { hoyos: "34", golpes: 9 },
  { hoyos: "56", golpes: 10, provisiones: 6 },
  { hoyos: "7", golpes: 5 },
  { hoyos: "89", golpes: 8 },
];

const NIVEL: Record<NivelBot, { copa: number; tira: number; ritmo: number; por: number }> = {
  facil: { copa: 8, tira: 6, ritmo: 1.25, por: 1 },
  normal: { copa: 6.4, tira: 3, ritmo: 1, por: 1.25 },
  dificil: { copa: 5, tira: 0, ritmo: 0.8, por: 1.5 },
};

// ---------------------------------------------------------------- el terreno
/** Un contorno con sus esquinas redondas, en tramos rectos y cortos. Solo con raíces, para que salga igual en todas partes. */
export function redondea(e: readonly Esquina[], paso = 0.32): P[] {
  const o: P[] = [], n = e.length;
  for (let i = 0; i < n; i++) {
    const [x, z, r = 0] = e[i], a = e[(i + n - 1) % n], b = e[(i + 1) % n];
    if (!r) {
      o.push([x, z]);
      continue;
    }
    let ux = a[0] - x, uz = a[1] - z, vx = b[0] - x, vz = b[1] - z;
    const lu = Math.sqrt(ux * ux + uz * uz), lv = Math.sqrt(vx * vx + vz * vz);
    ux /= lu; uz /= lu; vx /= lv; vz /= lv;
    const c = ux * vx + uz * vz, cot = Math.sqrt((1 + c) / (1 - c)), lado = Math.min(r * cot, lu * 0.499, lv * 0.499), radio = lado / cot;
    const sx = ux + vx, sz = uz + vz, ls = Math.sqrt(sx * sx + sz * sz), h = radio / Math.sqrt((1 - c) / 2);
    const cx = x + (sx / ls) * h, cz = z + (sz / ls) * h, ax = x + ux * lado - cx, az = z + uz * lado - cz, bx = x + vx * lado - cx, bz = z + vz * lado - cz;
    const cuerda = Math.sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz)), m = entre(Math.floor((cuerda * 1.15) / paso) + 1, 2, 16);
    for (let k = 0; k <= m; k++) {
      const t = k / m, dx = ax + (bx - ax) * t, dz = az + (bz - az) * t, l = Math.sqrt(dx * dx + dz * dz);
      o.push([cx + (dx / l) * radio, cz + (dz / l) * radio]);
    }
  }
  return o;
}
export function dentro(p: readonly P[], x: number, z: number): boolean {
  let si = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, az] = p[i], [bx, bz] = p[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) si = !si;
  }
  return si;
}

export type Terreno = {
  h: Hoyo;
  borde: P[];
  islas: { p: P[]; de: "adobe" | "roca" | "vid" }[];
  agua: { p: P[]; corre?: P }[];
  arena: P[][];
  /** Sin cuestas: no hace falta mirarlas en cada paso. */
  plano: boolean;
  /** Las paredes: x1, z1, x2, z2, una tras otra. */
  muros: Float64Array;
};
const yaEstan: Terreno[] = [];
export function terreno(i: number): Terreno {
  if (yaEstan[i]) return yaEstan[i];
  const h = HOYOS[i], borde = redondea(h.borde), islas = (h.islas ?? []).map((x) => ({ p: redondea(x.e, 0.16), de: x.de })), s: number[] = [];
  for (const p of [borde, ...islas.map((x) => x.p)]) for (let k = 0; k < p.length; k++) s.push(p[k][0], p[k][1], p[(k + 1) % p.length][0], p[(k + 1) % p.length][1]);
  if (h.puente?.muros) for (const lado of ladosDe(h.puente)) s.push(...lado[0], ...lado[1]);
  return (yaEstan[i] = { h, borde, islas, agua: (h.agua ?? []).map((a) => ({ p: redondea(a.e), corre: a.corre })), arena: (h.arena ?? []).map((a) => redondea(a)), plano: !h.perfil && !h.lomas && !h.puente?.h, muros: new Float64Array(s) });
}
/** Los dos lados del puente, de punta a punta. */
export function ladosDe({ a, b, ancho }: { a: P; b: P; ancho: number }): [P, P][] {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.sqrt(dx * dx + dz * dz), nx = ((-dz / l) * ancho) / 2, nz = ((dx / l) * ancho) / 2;
  return [[[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz]], [[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz]]];
}
/** Dónde cae un punto en el puente: `t` de 0 a 1 a lo largo, o -1 si está afuera. */
function enPuente(h: Hoyo, x: number, z: number): number {
  const q = h.puente;
  if (!q) return -1;
  const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], l2 = dx * dx + dz * dz, px = x - q.a[0], pz = z - q.a[1];
  const t = (px * dx + pz * dz) / l2, lejos = Math.abs(px * dz - pz * dx) / Math.sqrt(l2);
  return t < 0 || t > 1 || lejos > q.ancho / 2 ? -1 : t;
}
export function altura(h: Hoyo, x: number, z: number): number {
  let y = 0;
  const p = h.perfil;
  if (p && z < p[0][0]) {
    y = p[p.length - 1][1];
    for (let k = 1; k < p.length; k++)
      if (z >= p[k][0]) {
        y = p[k - 1][1] + ((p[k][1] - p[k - 1][1]) * (z - p[k - 1][0])) / (p[k][0] - p[k - 1][0]);
        break;
      }
  }
  for (const l of h.lomas ?? []) {
    const q = ((x - l.x) * (x - l.x) + (z - l.z) * (z - l.z)) / (l.r * l.r);
    if (q < 1) y += l.h * (1 - q) * (1 - q);
  }
  if (h.puente?.h) {
    const t = enPuente(h, x, z);
    if (t >= 0) y += h.puente.h * 16 * t * t * (1 - t) * (1 - t);
  }
  return y;
}
/** ¿Hay agua aquí, a los `s` segundos? */
export function mojado(t: Terreno, x: number, z: number, s: number): boolean {
  if (enPuente(t.h, x, z) >= 0) return false;
  for (const c of t.h.charcos ?? []) if ((x - c.x) * (x - c.x) + (z - c.z) * (z - c.z) < (c.r - 0.06) * (c.r - 0.06)) return true;
  for (const a of t.agua) if ((!a.corre || corre(a.corre, s)) && dentro(a.p, x, z)) return true;
  return false;
}
/** El río: primero está cortado, después corre. */
export const corre = ([seco, si]: P, s: number) => s - Math.floor(s / (seco + si)) * (seco + si) >= seco;
/** Dónde va lo que se mueve. */
export function mueveA(m: Movil, s: number, ritmo: number): P {
  const k = 0.5 - 0.5 * coseno((s / (m.dura * ritmo)) * 2 * PI);
  return [m.de[0] + (m.a[0] - m.de[0]) * k, m.de[1] + (m.a[1] - m.de[1]) * k];
}

// ---------------------------------------------------------------- la bola
export type Bola = { x: number; z: number; vx: number; vz: number };
type Pasa = "rueda" | "quieta" | "agua" | "copa";
const FRENA = 3.3, PASOS = 4, PESO = 9;
let choque = 0, cual = "";

/** Un cuadro de la bola rodando. `quietos` ignora lo que se mueve (para dibujar por dónde irá). */
export function rueda(b: Bola, t: Terreno, s: number, nivel: NivelBot, quietos = false): Pasa {
  const h = t.h, n = NIVEL[nivel], dt = 1 / CUADROS / PASOS, w = t.muros;
  choque = 0;
  cual = "";
  let enArena = false;
  for (const a of t.arena) enArena = enArena || dentro(a, b.x, b.z);
  const frena = enArena ? FRENA * 3.4 : FRENA;
  for (let k = 0; k < PASOS; k++) {
    // la cuesta empuja
    const e = 0.04, gx = t.plano ? 0 : -((altura(h, b.x + e, b.z) - altura(h, b.x - e, b.z)) / (2 * e)) * PESO, gz = t.plano ? 0 : -((altura(h, b.x, b.z + e) - altura(h, b.x, b.z - e)) / (2 * e)) * PESO;
    b.vx += gx * dt;
    b.vz += gz * dt;
    const cx = h.copa[0] - b.x, cz = h.copa[1] - b.z, dc = Math.sqrt(cx * cx + cz * cz);
    let v = Math.sqrt(b.vx * b.vx + b.vz * b.vz);
    if (dc < COPA && v < n.copa) return "copa";
    if (dc < 0.75 && dc > 0.01 && v < n.copa) {
      b.vx += (cx / dc) * n.tira * dt;
      b.vz += (cz / dc) * n.tira * dt;
    }
    v = Math.sqrt(b.vx * b.vx + b.vz * b.vz);
    const pierde = (frena + v * 0.22) * dt;
    if (v <= pierde) {
      if (Math.sqrt(gx * gx + gz * gz) <= frena) return (b.vx = b.vz = 0), "quieta";
    } else {
      b.vx -= (b.vx / v) * pierde;
      b.vz -= (b.vz / v) * pierde;
    }
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    // las paredes
    for (let i = 0; i < w.length; i += 4) rebota(b, w[i], w[i + 1], w[i + 2], w[i + 3], BOLA, 0.74, 0, 0, "pared");
    for (const p of h.postes ?? []) rebota(b, p.x, p.z, p.x, p.z, BOLA + p.r, 0.82, 0, 0, p.de);
    if (!quietos)
      for (const m of h.mueve ?? []) {
        const [ax, az] = mueveA(m, s, n.ritmo), [bx, bz] = mueveA(m, s + 1 / CUADROS, n.ritmo);
        rebota(b, ax - m.largo / 2, az, ax + m.largo / 2, az, BOLA + m.r, 0.8, (bx - ax) * CUADROS, (bz - az) * CUADROS, m.que);
      }
    if (mojado(t, b.x, b.z, s)) return "agua";
  }
  return "rueda";
}
function rebota(b: Bola, ax: number, az: number, bx: number, bz: number, r: number, vuelve: number, mx: number, mz: number, de: string) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  const k = l2 ? entre(((b.x - ax) * dx + (b.z - az) * dz) / l2, 0, 1) : 0, px = b.x - (ax + dx * k), pz = b.z - (az + dz * k), d2 = px * px + pz * pz;
  if (d2 >= r * r || d2 === 0) return;
  const d = Math.sqrt(d2), nx = px / d, nz = pz / d;
  b.x += nx * (r - d);
  b.z += nz * (r - d);
  const vn = (b.vx - mx) * nx + (b.vz - mz) * nz;
  if (vn >= 0) return;
  b.vx -= (1 + vuelve) * vn * nx;
  b.vz -= (1 + vuelve) * vn * nz;
  if (-vn > choque) (choque = -vn), (cual = de);
}
/** Qué tan rápido sale con esa fuerza (1 a 63). */
export const saleA = (f: number) => 1 + (f / 63) * (6 + (8 * f) / 63);
export const golpeDe = (rumbo: number, fuerza: number) => 1 + rumbo * 64 + fuerza;
export function lanza(b: Bola, t: Terreno, rumbo: number, fuerza: number) {
  let v = saleA(fuerza);
  for (const a of t.arena) if (dentro(a, b.x, b.z)) v *= 0.72;
  b.vx = seno((rumbo * PI) / 360) * v;
  b.vz = -coseno((rumbo * PI) / 360) * v;
}

// ---------------------------------------------------------------- la partida
export type EstadoCanaan = Estado & {
  nivel: NivelBot;
  reto: number;
  /** Los hoyos de esta partida (números de HOYOS) y en cuál va. */
  hoyos: number[];
  k: number;
  gente: number;
  turno: number;
  /** Los golpes de cada quien en cada hoyo. */
  tarjeta: number[][];
  golpes: number;
  fase: "apunta" | "rueda" | "agua" | "copa" | "tarjeta";
  espera: number;
  /** Los cuadros de este hoyo: mueven lo que se mueve. */
  t: number;
  b: Bola;
  ax: number;
  az: number;
  desde: P;
  tomadas: boolean[];
  rebotes: number;
  /** Lo que dieron este hoyo y sus provisiones. */
  gana: number;
  cuenta: Record<string, number>;
};
/** Las misiones, los puntos y el récord son de quien abrió la partida: el primero en tirar. Los amigos solo llevan su tarjeta. */
const mas = (e: EstadoCanaan, q: string, n = 1) => void (e.turno || (e.cuenta[q] = (e.cuenta[q] ?? 0) + n));
const paga = (e: EstadoCanaan, dio: number) => ((e.gana += dio), e.turno || (e.puntos += dio));
export const hoyoDe = (e: EstadoCanaan) => HOYOS[e.hoyos[e.k]];
const puntosDe = (golpes: number, par: number) => (golpes === 1 ? 1000 : golpes > GOLPES ? 30 : golpes <= par - 2 ? 900 : golpes === par - 1 ? 700 : golpes === par ? 500 : golpes === par + 1 ? 350 : golpes === par + 2 ? 200 : 100);

function llega(e: EstadoCanaan) {
  const h = hoyoDe(e);
  Object.assign(e, { fase: "apunta", espera: 0, t: 0, golpes: 0, rebotes: 0, gana: 0, desde: h.sale, tomadas: h.provisiones.map(() => false), b: { x: h.sale[0], z: h.sale[1], vx: 0, vz: 0 }, ax: h.sale[0], az: h.sale[1] });
}
function cierra(e: EstadoCanaan, metio: boolean) {
  const h = hoyoDe(e), g = metio ? e.golpes : GOLPES + 1, dio = Math.round(puntosDe(g, h.par) * NIVEL[e.nivel].por);
  e.tarjeta[e.turno][e.k] = g;
  paga(e, dio);
  mas(e, "golpes", g);
  if (metio) {
    mas(e, "hoyos");
    if (g === 1) mas(e, "enUno");
    if (g < h.par) mas(e, "bajoPar");
    if (!e.turno && e.rebotes > (e.cuenta.carambola ?? 0)) e.cuenta.carambola = e.rebotes;
  }
  e.fase = "copa";
  e.espera = metio ? 66 : 30;
  e.sucesos.push({ t: metio ? "copa" : "recoge", x: h.copa[0], z: h.copa[1], n: g });
}
function seMoja(e: EstadoCanaan) {
  e.golpes++;
  mas(e, "agua");
  e.fase = "agua";
  e.espera = 54;
  e.sucesos.push({ t: "agua", x: e.b.x, z: e.b.z });
}
function sigue(e: EstadoCanaan) {
  if (e.turno < e.gente - 1) e.turno++;
  else {
    e.turno = 0;
    e.k++;
  }
  if (e.k < e.hoyos.length) {
    llega(e);
    return void e.sucesos.push({ t: "parada", n: e.k });
  }
  e.k = e.hoyos.length - 1;
  const total = e.cuenta.golpes ?? 0, par = e.hoyos.reduce((s, i) => s + HOYOS[i].par, 0), r = RETOS[e.reto - 1];
  if (r) e.fin = total <= r.golpes && (e.cuenta.provisiones ?? 0) >= (r.provisiones ?? 0) ? 1 : total <= r.golpes + 3 ? 0.5 : 0;
  else e.fin = total <= par + 4 ? 1 : total <= par + 12 ? 0.5 : 0;
}

export const CANAAN: JuegoDeAccion<EstadoCanaan> = registra({
  id: "canaan",
  // cuatro amigos por turnos, sin prisa, pasan de la media hora
  tope: CUADROS * 60 * 120,
  empezar({ nivel, opciones }: Inicio) {
    const reto = Number(opciones.reto) >= 1 && Number(opciones.reto) <= RETOS.length ? Math.floor(Number(opciones.reto)) : 0, quienes = opciones.gente ?? "1", gente = reto ? 1 : entre(Math.floor(Number(quienes[0]) || 1), 1, 4);
    const hoyos = (reto ? RETOS[reto - 1].hoyos : quienes.endsWith("c") ? "14679" : "123456789").split("").map((x) => Number(x) - 1);
    const e = { fin: null, puntos: 0, n: 0, sucesos: [], nivel, reto, hoyos, k: 0, gente, turno: 0, tarjeta: Array.from({ length: gente }, () => []), cuenta: {} } as unknown as EstadoCanaan;
    llega(e);
    return e;
  },
  cuadro(e, m) {
    if (e.fin !== null) return;
    e.n++;
    e.t++;
    const i = e.hoyos[e.k], t = terreno(i), b = e.b, s = e.t / CUADROS;
    e.ax = b.x;
    e.az = b.z;
    if (e.fase === "apunta") {
      // el río vuelve y se lleva la bola que se quedó en su cauce (Josué 4:18)
      if (mojado(t, b.x, b.z, s)) return seMoja(e);
      if (m < 2) return;
      const f = (m - 1) % 64, rumbo = (m - 1 - f) / 64;
      if (!f || rumbo > 719) return;
      if (!t.agua.some((a) => a.corre && dentro(a.p, b.x, b.z))) e.desde = [b.x, b.z];
      e.golpes++;
      e.rebotes = 0;
      lanza(b, t, rumbo, f);
      e.fase = "rueda";
      return void e.sucesos.push({ t: "golpe", x: b.x, z: b.z, n: f });
    }
    if (e.fase === "rueda") {
      const r = rueda(b, t, s, e.nivel);
      if (choque > 0.7) {
        e.rebotes++;
        e.sucesos.push({ t: cual === "pared" ? "pared" : "choca", x: b.x, z: b.z, n: choque, k: cual });
      }
      t.h.provisiones.forEach(([x, z], k) => {
        if (e.tomadas[k] || (x - b.x) * (x - b.x) + (z - b.z) * (z - b.z) > 0.2) return;
        const dio = Math.round(20 * NIVEL[e.nivel].por);
        e.tomadas[k] = true;
        mas(e, "provisiones");
        paga(e, dio);
        e.sucesos.push({ t: "provision", x, z, n: dio });
      });
      if (r === "copa") return cierra(e, true);
      if (r === "agua") return seMoja(e);
      if (r === "quieta") {
        if (e.golpes >= GOLPES) return cierra(e, false);
        e.fase = "apunta";
        e.sucesos.push({ t: "quieta" });
      }
      return;
    }
    if (e.fase === "agua") {
      if (--e.espera > 0) return;
      [b.x, b.z] = e.desde;
      b.vx = b.vz = 0;
      e.ax = b.x;
      e.az = b.z;
      if (e.golpes >= GOLPES) return cierra(e, false);
      e.fase = "apunta";
      return void e.sucesos.push({ t: "vuelve", x: b.x, z: b.z });
    }
    if (e.fase === "copa") {
      if (--e.espera > 0) return;
      e.fase = "tarjeta";
      e.espera = CUADROS * 30;
      return;
    }
    if (m === 1 || --e.espera <= 0) sigue(e);
  },
  hechos(e) {
    return { ...e.cuenta, agua: e.cuenta.agua ?? 0, golpes: e.cuenta.golpes ?? 0, gano: e.fin === 1 ? 1 : 0, marca: e.puntos, segundos: Math.floor(e.n / CUADROS) };
  },
});

// ---------------------------------------------------------------- apuntar
/** Por dónde rodará la bola con ese golpe, hasta `largo` de camino. No cuenta lo que se mueve. */
export function camino(i: number, x: number, z: number, rumbo: number, fuerza: number, largo: number, nivel: NivelBot): P[] {
  const t = terreno(i), b: Bola = { x, z, vx: 0, vz: 0 }, o: P[] = [[x, z]];
  lanza(b, t, rumbo, fuerza);
  for (let k = 0, va = 0; k < 600 && va < largo; k++) {
    const ax = b.x, az = b.z, r = rueda(b, t, 0, nivel, true);
    va += Math.sqrt((b.x - ax) * (b.x - ax) + (b.z - az) * (b.z - az));
    o.push([b.x, b.z]);
    if (r !== "rueda") break;
  }
  return o;
}
