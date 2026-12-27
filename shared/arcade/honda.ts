/**
 * «La honda de David» (1 Samuel 17), el pinball: cinco piedras lisas y un gigante al fondo de la mesa. Lo suyo:
 * - La armadura de Goliat son cinco blancos. Con los cinco en el suelo el gigante queda descubierto, y una sola piedra lo tumba.
 *   Si se le da mucho tiempo se vuelve a armar; y desde la segunda vez su escudero (17:41) le va levantando las piezas.
 * - El arroyo es el riel: cada tres vueltas suelta dos piedras más. El campamento es el hoyo donde David deja el pan (17:17).
 * - El león y el oso (17:36) y el arpa rebotan; la honda que gira en la calle izquierda da puntos por cada vuelta.
 * - Las cuatro luces de abajo multiplican los puntos; con cada paleta se corren de lugar.
 *
 * La física va en diez pasos por cuadro y solo con las cuentas de `base.ts`, para que salga igual en todos los aparatos.
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import { CUADROS, coseno, entre, registra, seno, type Estado, type Inicio } from "./base";

/** La piedra que rueda. */
export const R = 0.25;
/** El campo va de −4.5 a 4.5, y a su derecha la calle de salida; z de −8.6 (el fondo) a 9.2 (donde se pierde). */
export const CAMPO = { ancho: 4.5, calle: 5.05, borde: 5.4, asiento: 7.6, pierde: 9.2, arco: { x: 0.45, z: -3.65, r: 4.95 }, eje: { x: 2.2, z: 6.84 }, sensor: -2.5 };
export const REPOSO = 0.52, ARRIBA = -0.5;
/** Lo grueso de la paleta en el eje y en la punta. */
export const PALETA = { eje: 0.24, punta: 0.13 };
export const TOPES = [{ x: -1.5, z: -5.7, r: 0.7, k: "leon" }, { x: 1.5, z: -5.7, r: 0.7, k: "oso" }, { x: 0, z: -7.02, r: 0.7, k: "arpa" }] as const;
export const ARMAS = ["grebas", "coraza", "casco", "jabalina", "escudo"] as const;
export type Que = "" | "honda" | "blanco" | "gigante" | "puerta";
/** Un pedazo de pared: un segmento con su grueso y su rebote. `v`: cómo se dibuja (nada: lo tapa el mueble). */
export type Pieza = { x1: number; z1: number; x2: number; z2: number; r: number; e: number; q: Que; n: number; v: "" | "guia" | "honda" | "roca" };

// ---------------------------------------------------------------- la mesa
export const PIEZAS: Pieza[] = [];
const cadena = (p: number[], r: number, e: number, v: Pieza["v"] = "", q: Que = "", n = 0) => {
  for (let i = 0; i + 3 < p.length; i += 2) PIEZAS.push({ x1: p[i], z1: p[i + 1], x2: p[i + 2], z2: p[i + 3], r, e, q, n, v });
};
/** La misma a los dos lados. */
const dos = (p: number[], r: number, e: number, v: Pieza["v"], q: Que = "") => {
  cadena(p.map((x, i) => (i % 2 ? x : -x)), r, e, v, q, 0);
  cadena(p, r, e, v, q, 1);
};
cadena([-4.6, -3.65, -4.6, 9.8], 0.1, 0.4);
cadena([4.6, -3.55, 4.6, 9.8], 0.1, 0.4, "guia");
cadena([5.5, -3.65, 5.5, 9.8], 0.1, 0.25);
cadena([4.6, 7.95, 5.5, 7.95], 0.1, 0.1);
dos([4.6, 0.3, 4.05, 1.5, 4.6, 2.6], 0.08, 0.45, "guia");
dos([3.84, 3.4, 3.84, 5.5, 2.3, 6.557], 0.06, 0.3, "guia");
/** Las dos piezas de tres puntas sobre las paletas: la de adentro es la que empuja. */
export const TRES = [3.02, 3.55, 3.02, 5.02, 2.0, 5.72];
dos(TRES, 0.1, 0.5, "honda");
dos([TRES[0], TRES[1], TRES[4], TRES[5]], 0.1, 0.5, "honda", "honda");
// el arroyo a la izquierda y el campamento a la derecha: sus bocas, con techo inclinado para que nada se quede encima
dos([3.5, -3.9, 3.42, -2.6, 3.05, -0.9], 0.07, 0.3, "roca");
dos([2.4, -3.1, 2.3, -2.2, 1.86, -0.75], 0.07, 0.3, "roca");
dos([3.5, -3.75, 2.4, -3.1], 0.07, 0.35, "roca");
// donde está parado el gigante
cadena([-0.85, -2.95, -0.55, -4.65, 0, -4.95, 0.55, -4.65, 0.85, -2.95], 0.08, 0.4, "roca");
cadena([-0.85, -2.95, 0.85, -2.95], 0.08, 0.35, "roca", "gigante");
/** Los cinco blancos, en arco: lo que caiga detrás rueda hacia los lados. */
export const BLANCOS = [-1.14, -0.57, 0, 0.57, 1.14].map((x) => ({ x, z: -2.35 + 0.24 * x * x, m: 0.48 * x }));
BLANCOS.forEach((b, n) => cadena([b.x - 0.25, b.z - 0.25 * b.m, b.x + 0.25, b.z + 0.25 * b.m], 0.06, 0.35, "", "blanco", n));
cadena([4.66, -3.72, 5.42, -4.02], 0.04, 0.15, "", "puerta");

/** Qué piezas hay cerca de cada casilla de un paso: así cada piedra solo mira las suyas. */
const CX = 12, CZ = 21, REJA: Pieza[][] = Array.from({ length: CX * CZ }, () => []);
const casilla = (x: number, z: number) => entre(Math.floor(z + 10), 0, CZ - 1) * CX + entre(Math.floor(x + 6), 0, CX - 1);
for (const p of PIEZAS) {
  const m = p.r + R + 0.12;
  for (let i = 0; i < CX; i++)
    for (let j = 0; j < CZ; j++) {
      const x0 = i - 6, z0 = j - 10;
      if (Math.max(p.x1, p.x2) + m > x0 && Math.min(p.x1, p.x2) - m < x0 + 1 && Math.max(p.z1, p.z2) + m > z0 && Math.min(p.z1, p.z2) - m < z0 + 1) REJA[j * CX + i].push(p);
    }
}

// ---------------------------------------------------------------- el riel del arroyo
/** Por dónde va: x, z y a qué altura. */
export const RIEL: { x: number; z: number; y: number; s: number }[] = [];
{
  const c: [number, number, number][] = [[-2.9, -1.9, 0.28], [-3.02, -2.8, 0.85], [-3.55, -3.55, 1.35]];
  for (let k = 0; k <= 10; k++) {
    const a = 3.0 - (k * 2.86) / 10;
    c.push([4.05 * coseno(a), -4 - 4.05 * seno(a), 1.52 + 0.16 * seno(a)]);
  }
  c.push([4.05, -2, 1.36], [4.02, 0.1, 1.12], [3.78, 1.8, 0.8], [3.45, 3.05, 0.36]);
  const P = [c[0], ...c, c[c.length - 1]];
  let s = 0;
  for (let i = 1; i < P.length - 2; i++)
    for (let k = 0; k < 8; k++) {
      const t = k / 8, q = [0, 1, 2].map((j) => {
        const [a, b, d, f] = [P[i - 1][j], P[i][j], P[i + 1][j], P[i + 2][j]];
        return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - f) * t * t + (3 * b - a - 3 * d + f) * t * t * t);
      });
      const u = RIEL[RIEL.length - 1];
      if (u) s += Math.sqrt((q[0] - u.x) * (q[0] - u.x) + (q[1] - u.z) * (q[1] - u.z) + (q[2] - u.y) * (q[2] - u.y));
      RIEL.push({ x: q[0], z: q[1], y: q[2], s });
    }
}
export const LARGO_RIEL = RIEL[RIEL.length - 1].s;
export function enRiel(s: number): { x: number; z: number; y: number } {
  let i = entre(Math.floor((s / LARGO_RIEL) * (RIEL.length - 1)), 0, RIEL.length - 2);
  while (i > 0 && RIEL[i].s > s) i--;
  while (i < RIEL.length - 2 && RIEL[i + 1].s < s) i++;
  const a = RIEL[i], b = RIEL[i + 1], k = entre((s - a.s) / (b.s - a.s), 0, 1);
  return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, y: a.y + (b.y - a.y) * k };
}

// ---------------------------------------------------------------- los niveles y los retos
/**
 * `g` cuánto baja la mesa, `largo` el de las paletas, `salva` los segundos en que la piedra vuelve si se pierde, `tino` cuánto se le
 * perdona a un tiro que casi entra, `abierto` los segundos que el gigante tarda en volver a armarse, `escudero` cada cuántos le
 * levantan una pieza y `vale` lo que vale cada punto.
 */
export type Nivel = { g: number; largo: number; salva: number; tino: number; abierto: number; escudero: number; vale: number };
export const NIVELES: Record<NivelBot, Nivel> = {
  facil: { g: 12, largo: 1.86, salva: 16, tino: 0.5, abierto: 60, escudero: 20, vale: 1 },
  normal: { g: 15, largo: 1.8, salva: 11, tino: 0.42, abierto: 35, escudero: 15, vale: 2.5 },
  dificil: { g: 19, largo: 1.7, salva: 7, tino: 0.25, abierto: 30, escudero: 12, vale: 5 },
};
/** A dónde vale la pena tirar (las dos calles, el arroyo, el campamento y el gigante) y cuánto llama cada una. */
const METAS = [[-4.02, -1.7, 0.75], [-2.66, -1.5, 1.7], [0, -2.95, 1.3], [2.66, -1.5, 1.7], [4.02, -1.7, 0.75]];
export const PIEDRAS = 5;
/** Lo que pide cada capítulo de la historia: qué se cuenta y cuánto. */
export const RETOS: { que: string; n: number }[] = [
  { que: "animales", n: 10 }, { que: "panes", n: 3 }, { que: "armaduras", n: 3 }, { que: "arroyos", n: 5 }, { que: "giros", n: 60 }, { que: "gigantes", n: 1 },
];
export type Dadiva = "pan" | "por" | "escudo" | "arma" | "panes";
/** Lo que da el campamento, por turno. */
export const DADIVAS: Dadiva[] = ["pan", "por", "escudo", "arma", "panes"];

/**
 * `m`: 0 suelta, 1 en el riel, 2 en el campamento, 3 esperando en la calle. `a…`: dónde estaba en el cuadro de antes. `sola`: los
 * cuadros que faltan para que salga sin que la tiren; −1 cuando ya bajó al campo.
 */
export type Piedra = { i: number; x: number; z: number; ax: number; az: number; vx: number; vz: number; m: 0 | 1 | 2 | 3; s: number; as: number; t: number; sola: number };
export type EstadoHonda = Estado & {
  o: Inicio;
  nivel: Nivel;
  /** Todo lo que empuja va a este paso, para que los tiros lleguen igual con la mesa más o menos inclinada. */
  r: number;
  azar: Azar;
  reto: number;
  fase: "saque" | "juego" | "cae" | "gana";
  espera: number;
  piedras: number;
  bolas: Piedra[];
  /** Las dos paletas: su ángulo, el de antes, cómo gira y si está apretada. */
  flips: { a: number; aa: number; w: number; si: boolean }[];
  carga: number;
  blancos: boolean[];
  /** Cuadros que le quedan al gigante en el suelo (0: de pie). */
  tumbado: number;
  /** Cuántas veces ha caído, cuánto falta para que se vuelva a armar y para que el escudero levante una pieza. */
  ronda: number;
  abierto: number;
  escudero: number;
  arroyo: number;
  /** Las que faltan por salir solas cuando hay varias a la vez. */
  salen: number;
  varias: boolean;
  dadiva: number;
  salva: number;
  por: number;
  luces: boolean[];
  /** La honda de la calle: por dónde va, dónde iba y con qué fuerza. */
  giro: { a: number; aa: number; w: number };
  /** Cuándo pasó por lo más alto del arco, y hacia dónde iba. */
  arco: { va: number; n: number };
  cadena: { v: number; n: number };
  id: number;
  jugados: number;
  cuenta: Hechos;
};

const mas = (e: EstadoHonda, k: string, n = 1) => (e.cuenta[k] = (e.cuenta[k] ?? 0) + n);
const suma = (e: EstadoHonda, n: number) => (e.puntos += Math.round((n * e.nivel.vale) / 10) * 10 * e.por);
const pasa = (e: EstadoHonda, t: string, b: { x: number; z: number }, n?: number, k?: string) => e.sucesos.push({ t, x: b.x, z: b.z, n, k });

function nueva(e: EstadoHonda, sola = 0) {
  const { calle: x, asiento: z } = CAMPO;
  e.bolas.push({ i: ++e.id, x, z, ax: x, az: z, vx: 0, vz: 0, m: 3, s: 0, as: 0, t: 0, sola });
}
/** Un tiro de los buenos: si el de antes fue hace poco, la cadena sube y da más. */
function tiro(e: EstadoHonda, b: Piedra) {
  const c = e.cadena;
  c.v = e.n - c.n < 7 * CUADROS ? c.v + 1 : 1;
  c.n = e.n;
  if (c.v > (e.cuenta.cadena ?? 0)) e.cuenta.cadena = c.v;
  if (c.v > 1) {
    suma(e, 400 * Math.min(5, c.v - 1));
    pasa(e, "cadena", b, c.v);
  }
}
function cumple(e: EstadoHonda) {
  const r = RETOS[e.reto - 1];
  if (!r || e.fase === "gana" || (e.cuenta[r.que] ?? 0) < r.n) return;
  e.fase = "gana";
  e.espera = 100;
  e.sucesos.push({ t: "gana" });
}
/** Cada cuántos cuadros le levanta una pieza el escudero: más seguido con cada ronda. */
const cadaPieza = (e: EstadoHonda) => Math.max(6, (e.reto === 6 ? 9 : e.nivel.escudero) - 2 * e.ronda) * CUADROS;
function tumbaBlanco(e: EstadoHonda, n: number, b: { x: number; z: number }) {
  if (e.blancos[n]) return;
  e.blancos[n] = true;
  mas(e, "armas");
  suma(e, 300);
  pasa(e, "blanco", BLANCOS[n], n);
  if (e.escudero <= 0) e.escudero = cadaPieza(e);
  if (e.blancos.every(Boolean)) {
    mas(e, "armaduras");
    suma(e, 1500);
    // en el capítulo de la armadura de Saúl no hay gigante: se vuelve a parar sola
    e.abierto = (e.reto === 3 ? 3 : e.nivel.abierto) * CUADROS;
    pasa(e, "armadura", b);
  }
}

// ---------------------------------------------------------------- los golpes
/** Saca la piedra de lo que tocó (normal `nx`,`nz`; `mete` cuánto entró) y la rebota. Devuelve con qué fuerza venía. */
function rebota(b: Piedra, nx: number, nz: number, mete: number, e: number): number {
  b.x += nx * mete;
  b.z += nz * mete;
  const v = b.vx * nx + b.vz * nz;
  if (v >= 0) return 0;
  const k = 1 + (v < -1.5 ? e : 0);
  b.vx = (b.vx - k * v * nx) * 0.999;
  b.vz = (b.vz - k * v * nz) * 0.999;
  return -v;
}
/** La deja saliendo al menos a esa rapidez en esa dirección. */
function empuja(b: Piedra, nx: number, nz: number, v: number) {
  const va = b.vx * nx + b.vz * nz;
  if (va < v) (b.vx += (v - va) * nx), (b.vz += (v - va) * nz);
}
function golpea(e: EstadoHonda, b: Piedra, p: Pieza) {
  if (p.q === "blanco" && e.blancos[p.n]) return;
  const dx = p.x2 - p.x1, dz = p.z2 - p.z1, t = entre(((b.x - p.x1) * dx + (b.z - p.z1) * dz) / (dx * dx + dz * dz), 0, 1);
  let nx = b.x - p.x1 - dx * t, nz = b.z - p.z1 - dz * t;
  const d2 = nx * nx + nz * nz, tope = R + p.r;
  if (d2 >= tope * tope || d2 < 1e-9) return;
  const d = Math.sqrt(d2);
  nx /= d;
  nz /= d;
  // la puerta de la calle solo deja salir
  if (p.q === "puerta" && (nz > 0 || b.vx * nx + b.vz * nz >= 0)) return;
  const v = rebota(b, nx, nz, tope - d, p.e);
  if (p.v === "guia" && b.z > 5) (b.vx *= 0.9955), (b.vz *= 0.9955);
  if (p.q === "honda" && v > 2.4 * e.r) {
    empuja(b, nx, nz, (11.5 + e.azar() * 1.5) * e.r);
    suma(e, 20);
    pasa(e, "honda", b, p.n);
  } else if (p.q === "blanco" && v > 1.6) tumbaBlanco(e, p.n, b);
  else if (p.q === "gigante" && v > 2 && !e.tumbado) {
    if (e.blancos.every(Boolean)) {
      empuja(b, 0, 1, 7 * e.r);
      e.tumbado = 5 * CUADROS;
      e.abierto = 0;
      e.ronda++;
      mas(e, "gigantes");
      suma(e, 8000);
      tiro(e, b);
      pasa(e, "gigante", b, e.ronda);
    } else {
      suma(e, 50);
      pasa(e, "firme", b);
    }
  } else if (v > 3 && p.q !== "puerta") {
    // ninguna pared es perfecta: así la piedra nunca repite para siempre el mismo camino
    const a = (e.azar() - 0.5) * 0.09, s = seno(a), c = coseno(a), x = b.vx;
    b.vx = x * c - b.vz * s;
    b.vz = x * s + b.vz * c;
    pasa(e, "pared", b, v);
  }
}
function enPaleta(e: EstadoHonda, b: Piedra, i: number) {
  const f = e.flips[i], lado = i ? -1 : 1, px = lado * -CAMPO.eje.x, L = e.nivel.largo;
  const cx = lado * coseno(f.a), cz = seno(f.a), x = b.x - px, z = b.z - CAMPO.eje.z;
  const t = entre((x * cx + z * cz) / L, 0, 1), tope = R + PALETA.eje + (PALETA.punta - PALETA.eje) * t;
  let nx = x - cx * L * t, nz = z - cz * L * t;
  const d2 = nx * nx + nz * nz;
  if (d2 >= tope * tope || d2 < 1e-9) return;
  const d = Math.sqrt(d2);
  nx /= d;
  nz /= d;
  b.x += nx * (tope - d);
  b.z += nz * (tope - d);
  // la paleta se mueve: cuenta la rapidez del punto donde pega
  const ux = -lado * cz * L * t * f.w, uz = lado * lado * coseno(f.a) * L * t * f.w;
  const v = (b.vx - ux) * nx + (b.vz - uz) * nz;
  if (v >= 0) return;
  const k = 1 + (v < -1.5 ? (f.w ? 0.28 : 0.34) : 0);
  b.vx -= k * v * nx;
  b.vz -= k * v * nz;
  if (!f.w) (b.vx *= 0.9985), (b.vz *= 0.9985);
}

// ---------------------------------------------------------------- un paso de una piedra
const PASOS = 10, DT = 1 / (CUADROS * PASOS);
function mueve(e: EstadoHonda, b: Piedra) {
  b.vz += e.nivel.g * DT;
  const tope = 34 * e.r, v2 = b.vx * b.vx + b.vz * b.vz;
  if (v2 > tope * tope) {
    const k = tope / Math.sqrt(v2);
    b.vx *= k;
    b.vz *= k;
  }
  b.x += b.vx * DT;
  b.z += b.vz * DT;
  const A = CAMPO.arco;
  if (b.z < A.z) {
    const x = b.x - A.x, z = b.z - A.z, d2 = x * x + z * z, r = A.r - R;
    if (d2 > r * r) {
      const d = Math.sqrt(d2);
      rebota(b, -x / d, -z / d, d - r, 0.12);
    }
    if (b.z < -4.4)
      for (let k = 0; k < 3; k++) {
        const T = TOPES[k], tx = b.x - T.x, tz = b.z - T.z, q = tx * tx + tz * tz, s = R + T.r;
        if (q >= s * s || q < 1e-9) continue;
        const h = Math.sqrt(q), nx = tx / h, nz = tz / h;
        rebota(b, nx, nz, s - h, 0.4);
        empuja(b, nx, nz, (14.5 + e.azar() * 2.5) * e.r);
        suma(e, 100);
        if (k < 2) mas(e, "animales");
        pasa(e, "tope", b, k, T.k);
      }
  }
  const c = REJA[casilla(b.x, b.z)];
  for (let k = 0; k < c.length; k++) golpea(e, b, c[k]);
  if (b.z > 5.4) enPaleta(e, b, b.x < 0 ? 0 : 1);
}

/** Un tiro fuerte que casi va a una de las metas se endereza un poco hacia ella. */
function apunta(e: EstadoHonda, b: Piedra) {
  let cual: number[] | null = null, falta = e.nivel.tino;
  METAS.forEach((m, i) => {
    const d = Math.abs(b.x + (b.vx * (m[1] - b.z)) / b.vz - m[0]) / m[2];
    if (d < falta && (i !== 2 || (!e.tumbado && e.blancos.every(Boolean)))) (falta = d), (cual = m);
  });
  if (!cual) return;
  const dx = cual[0] - b.x, dz = cual[1] - b.z, v = Math.sqrt((b.vx * b.vx + b.vz * b.vz) / (dx * dx + dz * dz));
  b.vx = dx * v;
  b.vz = dz * v;
}
/** Lo que pisa al pasar de un cuadro a otro: calles, bocas y luces. */
function pisa(e: EstadoHonda, b: Piedra) {
  if (b.az > 2.8 && b.z <= 2.8 && b.vz < -13 * e.r) apunta(e, b);
  const cruza = (z: number) => (b.az - z) * (b.z - z) < 0 || (b.z === z && b.az !== z), x = b.x < 0 ? -b.x : b.x, lado = b.x < 0 ? -1 : 1;
  if (b.z > 0 && b.x < 4.5) b.sola = -1;
  // la que recién sale no cuenta como vuelta
  if (b.z < -7.9 && b.sola < 0 && (b.ax - 0.45) * (b.x - 0.45) < 0) e.arco = { va: b.vx < 0 ? -1 : 1, n: e.n };
  if (x > 3.5 && x < 4.6 && cruza(CAMPO.sensor)) {
    if (b.vz > 0 && e.arco.va === lado && e.n - e.arco.n < 3 * CUADROS) {
      e.arco.va = 0;
      mas(e, "vueltas");
      suma(e, 1000);
      pasa(e, "vuelta", b);
      tiro(e, b);
    }
    if (lado < 0) {
      e.giro.w = Math.min(16, e.giro.w + (b.vz < 0 ? -b.vz : b.vz) * 0.42 + 1);
      pasa(e, "calle", b);
    }
  }
  if (b.x < -2.4 && b.x > -3.5 && b.z < -1.9 && b.z > -3.3 && b.vz < -5 * e.r) {
    b.m = 1;
    b.s = b.as = 0;
    e.arroyo++;
    mas(e, "arroyos");
    suma(e, e.varias ? 6000 : 1000 * Math.min(3, e.arroyo));
    pasa(e, "arroyo", b, e.arroyo);
    tiro(e, b);
    if (e.arroyo >= 3 && !e.varias) {
      e.arroyo = 0;
      e.varias = true;
      e.salen = 2;
      e.salva = Math.max(e.salva, 12 * CUADROS);
      mas(e, "varias");
      pasa(e, "varias", b);
    } else if (e.varias) e.arroyo = 0;
  }
  if (b.x > 2.4 && b.x < 3.5 && b.z < -2.3 && b.z > -3.3) {
    const d = DADIVAS[e.dadiva % DADIVAS.length];
    b.m = 2;
    b.t = 70;
    b.x = 2.94;
    b.z = -2.62;
    b.vx = b.vz = 0;
    e.dadiva++;
    mas(e, "panes");
    if (d === "por") sube(e, b);
    else if (d === "escudo") e.salva = Math.max(e.salva, 15 * CUADROS);
    else if (d === "arma") {
      const n = [2, 1, 3, 0, 4].find((k) => !e.blancos[k]);
      if (n !== undefined) tumbaBlanco(e, n, b);
      else suma(e, 2000);
    } else suma(e, d === "pan" ? 1500 : 4000);
    suma(e, 500);
    pasa(e, "campamento", b, e.dadiva, d);
    tiro(e, b);
  }
  if (x > 3.1 && x < 4.6 && cruza(4.4) && b.vz > 0) {
    const n = b.x < 0 ? (x > 3.84 ? 0 : 1) : x > 3.84 ? 3 : 2;
    suma(e, 50);
    if (!e.luces[n]) {
      e.luces[n] = true;
      pasa(e, "luz", b, n);
      if (e.luces.every(Boolean)) {
        e.luces.fill(false);
        sube(e, b);
      }
    }
  }
}
function sube(e: EstadoHonda, b: Piedra) {
  e.por = Math.min(5, e.por + 1);
  if (e.por > (e.cuenta.por ?? 0)) e.cuenta.por = e.por;
  pasa(e, "por", b, e.por);
}

export const HONDA = registra<EstadoHonda>({
  id: "honda",
  empezar(o) {
    const nivel = NIVELES[o.nivel], reto = Math.floor(Number(o.opciones.reto));
    const e: EstadoHonda = {
      o, nivel, r: Math.sqrt(nivel.g / 15), azar: azarConSemilla(o.semilla), fin: null, puntos: 0, n: 0, sucesos: [], reto: reto >= 1 && reto <= RETOS.length ? reto : 0,
      fase: "saque", espera: 0, piedras: PIEDRAS, bolas: [], flips: [0, 1].map(() => ({ a: REPOSO, aa: REPOSO, w: 0, si: false })), carga: 0,
      blancos: BLANCOS.map(() => false), tumbado: 0, ronda: 0, abierto: 0, escudero: 0, arroyo: 0, salen: 0, varias: false, dadiva: 0, salva: 0, por: 1, luces: [false, false, false, false],
      giro: { a: 0, aa: 0, w: 0 }, arco: { va: 0, n: 0 }, cadena: { v: 0, n: -9999 }, id: 0, jugados: 0, cuenta: {},
    };
    nueva(e);
    return e;
  },
  /** La mano: 1 la paleta izquierda, 2 la derecha y 4 el tirador de la salida. */
  cuadro(e, m) {
    e.n++;
    for (const b of e.bolas) (b.ax = b.x), (b.az = b.z), (b.as = b.s);
    e.giro.aa = e.giro.a;
    if (e.giro.w > 0) {
      const antes = Math.floor(e.giro.a);
      e.giro.a += e.giro.w / CUADROS;
      e.giro.w = e.giro.w * 0.982 - 0.02;
      const n = Math.floor(e.giro.a) - antes;
      if (n > 0) {
        mas(e, "giros", n);
        suma(e, 40 * n);
        e.sucesos.push({ t: "giro", x: -4.05, z: CAMPO.sensor, n });
      }
      if (e.giro.w < 0.4) e.giro.w = 0;
    }
    if (e.tumbado && --e.tumbado === 0) {
      e.blancos.fill(false);
      e.sucesos.push({ t: "vuelve", x: 0, z: -3 });
    }
    if (e.fase === "juego") {
      if (e.abierto) {
        if (--e.abierto === 0) {
          e.blancos.fill(false);
          e.sucesos.push({ t: "armado", x: 0, z: -3 });
        }
      } else if (!e.tumbado && e.escudero > 0 && (e.ronda > 0 || e.reto === 6) && e.reto !== 3 && --e.escudero === 0) {
        const n = e.blancos.lastIndexOf(true);
        if (n >= 0) {
          e.blancos[n] = false;
          e.escudero = cadaPieza(e);
          e.sucesos.push({ t: "escudero", x: BLANCOS[n].x, z: BLANCOS[n].z, n });
        }
      }
    }
    [1, 2].forEach((bit, i) => {
      const f = e.flips[i], si = (m & bit) > 0 && (e.fase === "juego" || e.fase === "saque");
      f.aa = f.a;
      if (si && !f.si) {
        e.sucesos.push({ t: "paleta", x: i ? 2 : -2, z: 6.8, n: i });
        if (i) e.luces.unshift(e.luces.pop()!);
        else e.luces.push(e.luces.shift()!);
      }
      f.si = si;
    });

    if (e.fase === "cae" || e.fase === "gana") {
      if (--e.espera > 0) return e.fase === "gana" ? undefined : paletas(e);
      if (e.fase === "gana") return void (e.fin = 1);
      if (e.piedras <= 0) {
        const r = RETOS[e.reto - 1], c = r ? (e.cuenta[r.que] ?? 0) / r.n : e.cuenta.gigantes ? 1 : (e.cuenta.armas ?? 0) / 5;
        return void (e.fin = r ? (c >= 0.5 ? 0.5 : 0) : c >= 1 ? 1 : c >= 0.6 ? 0.5 : 0);
      }
      e.fase = "saque";
      e.por = 1;
      e.luces.fill(false);
      nueva(e);
      return;
    }

    e.jugados++;
    if (e.salva && e.fase === "juego") e.salva--;
    if (e.salen && e.n % 45 === 0 && !e.bolas.some((b) => b.m === 3 || (b.x > 4.6 && b.z > 2))) {
      e.salen--;
      nueva(e, 20);
    }
    // el tirador
    const q = e.bolas.find((b) => b.m === 3);
    if (q) {
      const suelta = (c: number) => {
        q.m = 0;
        q.vz = -(17 + 15.5 * c + e.azar() * 0.6) * e.r;
        q.sola = 0;
        if (e.fase === "saque") {
          e.fase = "juego";
          e.salva = Math.max(e.salva, e.nivel.salva * CUADROS);
        }
        pasa(e, "sale", q, c);
        e.carga = 0;
      };
      if (q.sola) {
        if (--q.sola <= 0) suelta(0.5 + e.azar() * 0.45);
      } else if (m & 4) e.carga = Math.min(1, e.carga + 1 / 48);
      else if (e.carga > 0) suelta(e.carga);
    }

    for (let k = 0; k < PASOS; k++) {
      paletas(e, 1 / PASOS);
      for (const b of e.bolas) if (b.m === 0) mueve(e, b);
      if (e.bolas.length > 1) chocan(e);
    }
    for (const b of e.bolas) {
      if (b.m === 0) {
        // la que no llegó a salir vuelve a esperar en su asiento
        if (b.x > 4.6 && b.z > CAMPO.asiento - 0.12 && b.vz > -0.4 && b.vz < 0.4) {
          Object.assign(b, { m: 3, x: CAMPO.calle, z: CAMPO.asiento, vx: 0, vz: 0, sola: e.varias || e.fase !== "saque" ? 20 : 0 });
          continue;
        }
        pisa(e, b);
        // si se queda quieta donde no debe, un empujoncito
        b.t = b.vx * b.vx + b.vz * b.vz < 0.12 && !(b.z > 5.4 && (e.flips[0].si || e.flips[1].si)) ? b.t + 1 : 0;
        if (b.t > 80) {
          b.t = 0;
          b.vx = (e.azar() < 0.5 ? -1 : 1) * 2.5;
          b.vz = -3;
        }
      } else if (b.m === 1) {
        const y = enRiel(b.s).y;
        b.s += ((17 - 3.4 * y) * e.r) / CUADROS;
        const p = enRiel(b.s);
        b.x = p.x;
        b.z = p.z;
        if (b.s >= LARGO_RIEL) {
          b.m = 0;
          b.vx = 0;
          b.vz = 4 * e.r;
          pasa(e, "baja", b);
        }
      } else if (b.m === 2 && --b.t <= 0) {
        b.m = 0;
        b.z = -2.2;
        b.vx = (-1.1 + e.azar() * 1.1) * e.r;
        b.vz = 8 * e.r;
        b.t = 0;
        pasa(e, "suelta", b);
      }
    }
    // las que se perdieron
    for (let i = e.bolas.length - 1; i >= 0; i--) {
      const b = e.bolas[i];
      if (b.z < CAMPO.pierde) continue;
      e.bolas.splice(i, 1);
      if (e.salva > 0) {
        pasa(e, "salvada", b);
        nueva(e, 30);
        continue;
      }
      if (e.bolas.length + e.salen > 0) pasa(e, "una", b);
      else {
        e.piedras--;
        mas(e, "perdidas");
        e.fase = "cae";
        e.espera = 80;
        e.varias = false;
        e.arroyo = 0;
        e.cadena.v = 0;
        pasa(e, "cae", b, e.piedras);
      }
    }
    if (e.varias && e.bolas.length + e.salen <= 1) {
      e.varias = false;
      e.sucesos.push({ t: "sola" });
    }
    cumple(e);
  },
  hechos(e) {
    return { ...e.cuenta, perdidas: e.cuenta.perdidas ?? 0, marca: e.puntos, gano: e.fin ?? 0, ...(e.fin === 1 && e.reto ? { segundos: Math.ceil(e.jugados / CUADROS) } : {}) };
  },
});

/** Las paletas suben de un golpe y bajan más despacio. `k`: qué parte del cuadro. */
function paletas(e: EstadoHonda, k = 1) {
  for (const f of e.flips) {
    const a = entre(f.a + (f.si ? -19 * e.r : 11) * (k / CUADROS), ARRIBA, REPOSO);
    f.w = ((a - f.a) * CUADROS) / k;
    f.a = a;
  }
}
function chocan(e: EstadoHonda) {
  for (let i = 0; i < e.bolas.length; i++)
    for (let j = i + 1; j < e.bolas.length; j++) {
      const a = e.bolas[i], b = e.bolas[j];
      if (a.m || b.m) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d2 = dx * dx + dz * dz;
      if (d2 >= 4 * R * R || d2 < 1e-9) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, mete = (2 * R - d) / 2, v = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz;
      a.x -= nx * mete;
      a.z -= nz * mete;
      b.x += nx * mete;
      b.z += nz * mete;
      if (v >= 0) continue;
      const k = 0.93 * v;
      a.vx += k * nx;
      a.vz += k * nz;
      b.vx -= k * nx;
      b.vz -= k * nz;
      if (v < -3) pasa(e, "chocan", a, -v);
    }
}
