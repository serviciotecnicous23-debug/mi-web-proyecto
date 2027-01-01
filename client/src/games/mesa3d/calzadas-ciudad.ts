/**
 * Jerusalén y la casa de Dios, etapa por etapa, para la mesa en 3D de «Restaurador de calzadas»; la gente, las palomas y la bandeja de
 * madera donde van las losas. Con el mismo barro y las mismas medidas que calzadas-piezas.ts. Nada lleva forma de cruz.
 */
import { BufferAttribute, BufferGeometry, Shape, ShapeGeometry, Vector2 } from "three";
import type { Mapa } from "@shared/mesa/calzadas-mapa";
import { FILA } from "@shared/mesa/calzadas-mapa";
import { Barro, GRUESO3, LADOS3, PUNTA, hexagono, type P2 } from "./calzadas-piezas";

const PIEDRA = "#f0dfba", CLARA = "#fff4da", SOMBRA = "#c9ad7c", ORO = "#f0b93a", CEDRO = "#8d5a30";
/** Un muro de piedras: cada piedra, de su tono. De (x0, z0) a (x1, z1), con la cara hacia la izquierda de la marcha. */
function lienzo(b: Barro, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, { filas = 4, piedra = 0.05, color = PIEDRA } = {}) {
  const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / piedra)), en = (u: number, y: number) => [x0 + ((x1 - x0) * u) / l, y, z0 + ((z1 - z0) * u) / l];
  for (let f = 0; f < filas; f++) {
    const a = y0 + ((y1 - y0) * f) / filas, c = y0 + ((y1 - y0) * (f + 1)) / filas, corre = f % 2 ? 0.5 : 0;
    for (let i = corre ? -1 : 0; i < n; i++) {
      const u0 = Math.max(0, ((i + corre) * l) / n), u1 = Math.min(l, ((i + corre + 1) * l) / n);
      if (u1 > u0) b.cara([en(u0, c), en(u0, a), en(u1, a), en(u1, c)], color, { motas: 0.07 }, [1, f ? 0.94 : 0.74, f ? 0.94 : 0.74, 1]);
    }
  }
}
/** Un cuarto de piedra (de x0 a x1 y de z0 a z1). */
function cuarto(b: Barro, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, o: { filas?: number; piedra?: number; color?: string } = {}) {
  lienzo(b, x0, z1, x1, z1, y0, y1, o);
  lienzo(b, x1, z1, x1, z0, y0, y1, o);
  lienzo(b, x1, z0, x0, z0, y0, y1, o);
  lienzo(b, x0, z0, x0, z1, y0, y1, o);
}
const tapa = (b: Barro, x0: number, x1: number, z0: number, z1: number, y: number, color: string, motas = 0.03) => b.cara([[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]], color, { motas });
function almenas(b: Barro, x0: number, z0: number, x1: number, z1: number, y: number, giro: number, n: number) {
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    b.en({ x: x0 + (x1 - x0) * k, y, z: z0 + (z1 - z0) * k, giro }).bloque(0.026, 0.022, 0.03, CLARA, { c: 0.004 });
  }
}
/** La ciudad: el muro con sus seis torres y, entre torre y torre, la puerta por donde entra la calzada. Adentro, el vecindario. */
export function ciudad(): BufferGeometry {
  const b = new Barro(61), R = 0.5, A = R * Math.cos(Math.PI / 6), alto = 0.125, grueso = 0.038;
  // el piso de losas grandes
  const piso = hexagono(R);
  b.cara(piso.map(([x, z]) => [x, 0.004, z]), "#ab8850", { motas: 0 });
  for (let i = 0; i < 6; i++) {
    const a = (i + 0.5) * (Math.PI / 3), nx = Math.sin(a), nz = Math.cos(a), tx = nz, tz = -nx, medio = R / 2;
    for (const s of [-1, 1]) {
      // de la torre a la jamba de la puerta
      const u0 = s * medio, u1 = s * 0.075, e = (u: number, d: number): P2 => [nx * (A + d) + tx * u, nz * (A + d) + tz * u], [p, q, r, t] = [e(u0, grueso / 2), e(u1, grueso / 2), e(u0, -grueso / 2), e(u1, -grueso / 2)];
      b.en();
      if (s < 0) lienzo(b, ...p, ...q, 0, alto, { filas: 3 }), lienzo(b, ...t, ...r, 0, alto, { filas: 3, color: SOMBRA });
      else lienzo(b, ...q, ...p, 0, alto, { filas: 3 }), lienzo(b, ...r, ...t, 0, alto, { filas: 3, color: SOMBRA });
      const arriba = [p, q, t, r].map(([x, z]) => [x, alto, z]);
      b.cara(s < 0 ? arriba : arriba.reverse(), CLARA, { motas: 0.02 });
      almenas(b, ...e(u0 * 0.84, grueso / 2 - 0.012), ...e(u1, grueso / 2 - 0.012), alto, a, 3);
      b.en({ x: nx * A + tx * s * 0.073, z: nz * A + tz * s * 0.073, giro: a }).bloque(0.032, alto + 0.034, 0.05, PIEDRA, { c: 0.005 });
    }
    b.en({ x: nx * A, y: alto + 0.012, z: nz * A, giro: a }).bloque(0.15, 0.022, 0.044, CLARA, { c: 0.004 });
  }
  for (const [x, z] of hexagono(R)) {
    b.en({ x, z }).cono(0.056, 0.049, 0, 0.19, 8, PIEDRA, { tapa: false, motas: 0.05 }).cono(0.049, 0.06, 0.19, 0.204, 8, CLARA, { tapa: false }).cono(0.06, 0.06, 0.204, 0.214, 8, CLARA, { arriba: "#c9a563" });
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; b.en({ x: x + Math.sin(a) * 0.045, y: 0.214, z: z + Math.cos(a) * 0.045, giro: a }).bloque(0.034, 0.024, 0.02, CLARA, { c: 0.004 }); }
  }
  // el vecindario, pegado al muro
  for (const [x, z, w, f, h, g] of [[-0.37, -0.12, 0.09, 0.1, 0.085, 0.05], [-0.36, 0.02, 0.1, 0.09, 0.065, -0.04], [-0.35, 0.13, 0.08, 0.08, 0.08, 0.03], [0.37, -0.11, 0.09, 0.11, 0.07, -0.05], [0.365, 0.03, 0.1, 0.09, 0.088, 0.04], [0.35, 0.14, 0.08, 0.08, 0.06, 0], [-0.16, 0.31, 0.09, 0.07, 0.062, 0.3], [0.17, 0.31, 0.1, 0.07, 0.072, -0.3], [-0.19, -0.35, 0.09, 0.06, 0.08, 0.4], [0.19, -0.35, 0.1, 0.06, 0.065, -0.4]]) {
    b.en({ x, z, giro: g }).bloque(w, h, f, "#edd3a0", { c: 0.003, pie: 0.6, arriba: "#cfae74" }).bloque(w, 0.013, 0.012, CLARA, { y: h, z: f / 2 - 0.006, c: 0.002 }).bloque(0.012, 0.013, f - 0.02, CLARA, { y: h, x: w / 2 - 0.006, c: 0.002 }).bloque(0.012, 0.013, f - 0.02, CLARA, { y: h, x: -w / 2 + 0.006, c: 0.002 });
    b.cara([[-0.012, h * 0.3, f / 2 + 0.001], [0.012, h * 0.3, f / 2 + 0.001], [0.012, h * 0.72, f / 2 + 0.001], [-0.012, h * 0.72, f / 2 + 0.001]], "#4a2c16", { tipo: 2, motas: 0 });
  }
  return b.forma();
}
/** El patio de la casa de Dios: a qué altura queda. */
export const PATIO = 0.048;
/** Dónde arde el fuego del altar en cada etapa: su altura y qué tan adelante queda. */
export const dondeArde = (n: number): [y: number, z: number] => [PATIO + 0.078, n > 1 ? 0.172 : -0.03];
/** El altar, de piedras enteras (Esdras 3:2), con sus cuatro cuernos. */
function altar(b: Barro, z: number) {
  b.en({ y: PATIO, z }).bloque(0.16, 0.018, 0.136, "#dcc28f", { c: 0.004 }).bloque(0.112, 0.06, 0.1, PIEDRA, { y: 0.018, c: 0.005, pie: 0.8, arriba: "#5a3c24", motas: 0.08 });
  for (const x of [-1, 1]) for (const f of [-1, 1]) b.bloque(0.02, 0.022, 0.02, CLARA, { x: x * 0.047, y: 0.078, z: f * 0.041, c: 0.005 });
}
/** La casa de Dios con `n` etapas hechas (0: solo quedaban ruinas; 1, el altar; 2, los cimientos; 3, los muros; 4, el techo; 5, dedicada). */
export function casaDeDios(n: number): BufferGeometry {
  const b = new Barro(70 + n), Y = PATIO, dorado = n === 5, filo = { tipo: dorado ? 1 : 0, c: 0.006 }, orilla = dorado ? ORO : "#fff3d2";
  b.en().bloque(0.5, Y, 0.62, "#d2b47c", { z: -0.05, c: 0.008, pie: 0.66, arriba: "#dfc591" });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) { const x = -0.2 + i * 0.1, z = -0.305 + j * 0.102; b.cara([[x - 0.046, Y + 0.0008, z - 0.047], [x - 0.046, Y + 0.0008, z + 0.047], [x + 0.046, Y + 0.0008, z + 0.047], [x + 0.046, Y + 0.0008, z - 0.047]], "#ead2a0", { motas: 0.08 }); }
  if (n < 2) {
    for (const [x, z, h] of [[-0.17, -0.2, 0.17], [0.18, -0.24, 0.1], [-0.19, 0.07, 0.07]]) b.en({ x, y: Y, z }).cono(0.044, 0.042, 0, 0.016, 10, CLARA).cono(0.032, 0.029, 0.016, h, 10, "#efdcb4", { motas: 0.1 });
    b.en({ x: 0.15, y: Y + 0.029, z: 0.08, giro: 0.5, ladea: Math.PI / 2 }).cono(0.031, 0.029, -0.08, 0.08, 10, "#e6d0a2", { motas: 0.1 });
    for (const [x, z, s, g] of [[0.02, -0.24, 1, 0.2], [-0.06, -0.27, 0.8, 0.9], [0.2, -0.02, 0.8, 0.4], [-0.2, -0.07, 0.9, 1.1], [0.08, -0.27, 0.6, 0.7], [0.18, -0.12, 0.6, 2]]) b.en({ x, y: Y, z, giro: g, s }).bloque(0.07, 0.042, 0.05, PIEDRA, { c: 0.006, motas: 0.14 });
    if (n) altar(b, -0.03);
    else b.en({ x: -0.02, y: Y, z: -0.03, giro: 0.4 }).bloque(0.09, 0.03, 0.07, SOMBRA, { c: 0.008 });
    return b.forma();
  }
  // los cimientos, de piedras grandes (Esdras 3:10), con sus gradas
  const x0 = -0.2, x1 = 0.2, z0 = -0.35, z1 = 0.03, C1 = Y + 0.05;
  b.en();
  cuarto(b, x0, x1, z0, z1, Y, C1, { filas: 1, piedra: 0.075, color: "#f0dcae" });
  tapa(b, x0, x1, z0, z1, C1, "#fbeecb");
  for (let i = 0; i < 3; i++) b.bloque(0.19, 0.0165 * (3 - i), 0.019, CLARA, { y: Y, z: z1 + 0.0095 + i * 0.019, c: 0.003 });
  altar(b, 0.172);
  if (n === 2) for (const [x, z, g, s] of [[-0.11, -0.22, 0.2, 1.1], [0.12, -0.25, -0.3, 1.1], [-0.11, -0.07, 0.1, 0.9], [0.11, -0.08, 0.6, 1], [0.01, -0.16, 1, 0.8], [0.02, -0.28, 0.3, 0.9]]) b.en({ x, y: C1, z, giro: g, s }).bloque(0.074, 0.044, 0.05, CLARA, { c: 0.005, motas: 0.12 });
  if (n < 3) return b.forma();
  // los muros, de piedras grandes con hileras de madera (Esdras 5:8)
  const a0 = -0.162, a1 = 0.162, f0 = -0.32, f1 = -0.045, T = C1 + (n === 3 ? 0.18 : 0.235), g = 0.034, zt = f1 + 0.0015;
  b.en();
  cuarto(b, a0, a1, f0, f1, C1, T, { filas: 7, piedra: 0.05, color: CLARA });
  for (const y of [0.36, 0.7]) b.bloque(a1 - a0 + 0.005, 0.011, f1 - f0 + 0.005, CEDRO, { y: C1 + (T - C1) * y, z: (f0 + f1) / 2, c: 0 });
  b.cara([[-0.042, C1, zt], [0.042, C1, zt], [0.042, C1 + 0.115, zt], [0, C1 + 0.136, zt], [-0.042, C1 + 0.115, zt]], "#3a2211", { motas: 0 });
  if (n === 3) {
    // sin techo: se ve el grueso del muro y, adentro, la sombra
    for (const [p, q, r, s] of [[a0, a1, f0, f0 + g], [a0, a1, f1 - g, f1], [a0, a0 + g, f0 + g, f1 - g], [a1 - g, a1, f0 + g, f1 - g]]) tapa(b, p, q, r, s, T, "#fff3d2");
    tapa(b, a0 + g, a1 - g, f0 + g, f1 - g, T - 0.06, "#4d3520");
    // la escalera de los albañiles, recostada, y las piedras que esperan
    b.en({ x: -0.23, y: Y, z: -0.16, ladea: -0.24 });
    for (const z of [-0.024, 0.024]) b.bloque(0.008, 0.27, 0.008, "#b98046", { z, c: 0 });
    for (let i = 1; i < 9; i++) b.bloque(0.006, 0.007, 0.05, "#a8733c", { y: i * 0.029, c: 0 });
    for (const [x, z, h] of [[0.21, 0.1, 0], [0.205, 0.17, 0], [0.208, 0.135, 0.04], [-0.205, 0.13, 0]]) b.en({ x, y: Y + h, z, giro: z * 3 }).bloque(0.066, 0.038, 0.048, CLARA, { c: 0.005, motas: 0.1 });
    return b.forma();
  }
  // el techo de cedro, con su cornisa; el día de la dedicación, blanco y con el oro puesto
  b.en();
  tapa(b, a0, a1, f0, f1, T, CEDRO, 0);
  for (let i = 0; i < 8; i++) b.bloque((a1 - a0) / 8 - 0.005, 0.007, f1 - f0 - 0.02, dorado ? (i % 2 ? "#fdf1d2" : "#f0dfb6") : i % 2 ? "#a46c3c" : "#96602f", { x: a0 + ((i + 0.5) * (a1 - a0)) / 8, y: T, z: (f0 + f1) / 2, c: 0.001 });
  for (const [x, z, w, f] of [[0, f0, a1 - a0 + 0.026, 0.024], [0, f1, a1 - a0 + 0.026, 0.024], [a0, (f0 + f1) / 2, 0.024, f1 - f0], [a1, (f0 + f1) / 2, 0.024, f1 - f0]]) b.bloque(w, 0.032, f, orilla, { x, y: T - 0.008, z, ...filo });
  // el pórtico, más alto que la casa, con sus dos columnas y su puerta
  const P = T + 0.075, p0 = f1 - 0.025, p1 = f1 + 0.04, zp = p1 + 0.0015;
  cuarto(b, -0.122, 0.122, p0, p1, C1, P, { filas: 8, piedra: 0.055, color: "#fff1cf" });
  tapa(b, -0.122, 0.122, p0, p1, P, "#efdcae");
  b.bloque(0.268, 0.032, p1 - p0 + 0.024, orilla, { y: P - 0.006, z: (p0 + p1) / 2, ...filo });
  b.cara([[-0.05, C1, zp], [0.05, C1, zp], [0.05, C1 + 0.168, zp], [0, C1 + 0.196, zp], [-0.05, C1 + 0.168, zp]], "#3a2211", { motas: 0 });
  for (const s of [-1, 1]) {
    const [u, v] = s < 0 ? [-0.041, -0.002] : [0.002, 0.041], [hu, hv] = s < 0 ? [0.163, 0.184] : [0.184, 0.163];
    b.cara([[u, C1, zp + 0.001], [v, C1, zp + 0.001], [v, C1 + hv, zp + 0.001], [u, C1 + hu, zp + 0.001]], dorado ? ORO : "#9a6232", { motas: 0, tipo: dorado ? 1 : 0 });
  }
  for (const x of [-0.09, 0.09]) b.en({ x, y: C1, z: p1 + 0.022 }).cono(0.025, 0.023, 0, 0.014, 10, ORO, { tipo: 1 }).cono(0.0175, 0.016, 0.014, 0.196, 10, "#fff8e4", { tapa: false, pie: 0.86 }).cono(0.016, 0.028, 0.196, 0.218, 10, ORO, { tipo: 1, tapa: false }).cono(0.028, 0.028, 0.218, 0.228, 10, ORO, { tipo: 1 });
  b.en();
  for (const s of [-1, 1]) for (const z of [-0.26, -0.19, -0.12]) { const x = s < 0 ? a0 - 0.0015 : a1 + 0.0015, e = [[x, C1 + 0.1, z - 0.014], [x, C1 + 0.1, z + 0.014], [x, C1 + 0.16, z + 0.014], [x, C1 + 0.16, z - 0.014]]; b.cara(s < 0 ? e : e.reverse(), dorado ? "#ffcf5c" : "#4a2c16", { tipo: 2, motas: 0 }); }
  return b.forma();
}

// ---------------------------------------------------------------- la gente y las palomas
/** Alguien que va de camino: la túnica toma su color; la cara y el manto de la cabeza, no. */
export const persona = () => new Barro(81).cono(0.021, 0.011, 0, 0.056, 7, "#ffffff", { tapa: false, pie: 0.72, motas: 0 }).cono(0.0155, 0.0135, 0.026, 0.031, 7, "#7a4a26", { tapa: false, tipo: 3 }).bola(0.0125, 0, 0.065, 0.001, "#c08a60", { fino: 0, terron: 0, tipo: 3 }).bola(0.0145, 0, 0.0675, -0.003, "#f7ecd6", { fino: 0, terron: 0, tipo: 3, achata: 0.9 }).forma();
/** Una paloma con las alas abiertas; en `uv.y` va cuánto sube y baja cada punta. */
export const paloma = () => {
  const b = new Barro(82).bola(0.014, 0, 0, 0, "#fffdf6", { fino: 0, terron: 0 });
  b.cara([[0, 0.004, -0.014], [-0.012, 0.002, -0.044], [0.012, 0.002, -0.044]], "#f4efe4");
  for (const s of [-1, 1]) {
    const p = [[s * 0.008, 0.004, 0.014], [s * 0.05, 0.004, 0.01], [s * 0.066, 0.004, -0.012], [s * 0.008, 0.004, -0.016]];
    b.cara(s < 0 ? p : p.reverse(), "#ffffff", { motas: 0 });
  }
  const g = b.forma(), p = g.getAttribute("position"), u = g.getAttribute("uv");
  for (let i = 0; i < p.count; i++) u.setXY(i, 0, Math.max(0, Math.abs(p.getX(i)) - 0.008) * 16);
  return g;
};

// ---------------------------------------------------------------- la bandeja
/** El contorno de todas las losas juntas, de punta a punta. */
function contornoDe(M: Mapa): P2[] {
  const llave = ([x, z]: P2) => `${Math.round(x * 100)},${Math.round(z * 100)}`, sigue = new Map<string, P2>(), esquinas = hexagono(PUNTA);
  let primera: P2 | null = null;
  M.x.forEach((mx, h) => {
    const cx = mx, cz = M.y[h] * FILA;
    LADOS3.forEach(([lx, lz]) => {
      if (M.vecinos[h].some((v) => Math.hypot(M.x[v] - cx - lx * 2, M.y[v] * FILA - cz - lz * 2) < 0.05)) return;
      // las dos puntas de ese lado, en contra del reloj visto de arriba
      const i = esquinas.findIndex((p, j) => { const q = esquinas[(j + 1) % 6]; return Math.hypot((p[0] + q[0]) / 2 - lx, (p[1] + q[1]) / 2 - lz) < 0.05; }), a = esquinas[i], b = esquinas[(i + 1) % 6], p: P2 = [cx + a[0], cz + a[1]], q: P2 = [cx + b[0], cz + b[1]];
      sigue.set(llave(p), q);
      primera ??= p;
    });
  });
  const l: P2[] = [primera!];
  for (let p = sigue.get(llave(l[0]))!; llave(p) !== llave(l[0]) && l.length < 400; p = sigue.get(llave(p))!) l.push(p);
  return l;
}
function corre(p: P2[], d: number): P2[] {
  const n = p.length;
  return p.map(([x, z], i) => {
    const [ax, az] = p[(i + n - 1) % n], [bx, bz] = p[(i + 1) % n], l1 = Math.hypot(x - ax, z - az), l2 = Math.hypot(bx - x, bz - z), nx = (z - az) / l1 + (bz - z) / l2, nz = -(x - ax) / l1 - (bx - x) / l2, k = (nx * nx + nz * nz) / 2;
    return [x - (nx / k) * d, z - (nz / k) * d];
  });
}
/** La bandeja de madera que abraza las losas: el marco y, debajo, la tierra que asoma por las rendijas. */
export function bandeja(M: Mapa): { marco: BufferGeometry; fondo: BufferGeometry } {
  const p = contornoDe(M), n = p.length, perfil: [number, number][] = [[0.012, -0.15], [0.02, -0.105], [0.035, -0.092], [0.115, -0.092], [0.14, -0.105], [0.148, -0.13], [0.16, -GRUESO3 - 0.03]], aros = perfil.map(([d]) => corre(p, d)), pos: number[] = [], uv: number[] = [];
  for (let f = 1; f < perfil.length; f++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = aros[f - 1][i], b = aros[f - 1][j], c = aros[f][j], d = aros[f][i], y0 = perfil[f - 1][1], y1 = perfil[f][1], l = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]), u = i * 0.37;
      const q: [number, number, number, number, number][] = [[a[0], y0, a[1], u, f * 0.06], [d[0], y1, d[1], u, f * 0.06 + 0.06], [c[0], y1, c[1], u + l * 0.5, f * 0.06 + 0.06], [b[0], y0, b[1], u + l * 0.5, f * 0.06]];
      for (const k of [0, 1, 2, 0, 2, 3]) pos.push(q[k][0], q[k][1], q[k][2]), uv.push(q[k][3], q[k][4]);
    }
  const marco = new BufferGeometry();
  marco.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  marco.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  marco.computeVertexNormals();
  const fondo = new ShapeGeometry(new Shape(corre(p, 0.03).map(([x, z]) => new Vector2(x, -z)))).rotateX(-Math.PI / 2).translate(0, -GRUESO3 + 0.01, 0);
  return { marco, fondo };
}
/** Dónde arde la lámpara que hay en la mesa. */
export const LAMPARA: [x: number, y: number, z: number] = [4.35, -GRUESO3 + 0.08, 2.95];
/**
 * Lo que hay en la mesa, junto a la bandeja: el plano de la casa en un rollo y, del otro lado, el cordel de medir, la plomada
 * (Zacarías 2:1 y 4:10) y una lámpara de barro. En el teléfono no caben a la vista; en una pantalla ancha, sí.
 */
export function utiles(): BufferGeometry {
  const b = new Barro(95), PIEL = "#ecd9ae", RX = -4.02, RZ = 2.4, CX = -4.2, CZ = 3.42, w = 1.15, l = 0.8, N = 10, alza = (u: number) => 0.012 + 0.05 * Math.abs(u * 2 - 1) ** 5 + 0.008 * Math.sin(u * 7);
  // el rollo, con sus dos varas y el plano dibujado
  b.en({ x: RX, z: RZ, giro: 0.24 });
  const e = (u: number, z: number, y = 0) => [(u - 0.5) * w, alza(u) + y, z];
  for (let i = 0; i < N; i++) b.cara([e(i / N, -l / 2), e(i / N, l / 2), e((i + 1) / N, l / 2), e((i + 1) / N, -l / 2)], PIEL, { motas: 0.03 });
  const raya = (u0: number, z0: number, u1: number, z1: number, g = 0.007) => { const a = (u1 - u0) * w, c = z1 - z0, k = g / (Math.hypot(a, c) || 1), px = (-c * k) / w, pz = a * k; for (let j = 0, n = Math.max(1, Math.round(Math.abs(u1 - u0) * N)); j < n; j++) { const p = (t: number, s: number) => e(u0 + (u1 - u0) * t + px * s, z0 + c * t + pz * s, 0.0025), q = [p(j / n, -1), p(j / n, 1), p((j + 1) / n, 1), p((j + 1) / n, -1)]; b.cara(q, "#7c5430", { motas: 0 }); } };
  for (const [u, z, a, f] of [[0.5, 0, 0.3, 0.3], [0.5, -0.06, 0.1, 0.16], [0.5, 0.17, 0.05, 0.05]]) for (const s of [-1, 1]) raya(u - a, z + s * f, u + a, z + s * f), raya(u + s * a, z - f, u + s * a, z + f);
  for (const s of [-1, 1]) {
    b.en({ x: RX + s * Math.cos(0.24) * w * 0.52, z: RZ - s * Math.sin(0.24) * w * 0.52, y: 0.055, giro: 0.24 + Math.PI / 2, ladea: Math.PI / 2 });
    b.cono(0.055, 0.055, -l / 2 - 0.01, l / 2 + 0.01, 12, PIEL, { pie: 1 }).cono(0.02, 0.02, l / 2, l / 2 + 0.1, 8, CEDRO, { pie: 1 }).cono(0.02, 0.02, -l / 2 - 0.1, -l / 2, 8, CEDRO, { pie: 1, tapa: false }).cono(0.034, 0.034, l / 2 + 0.07, l / 2 + 0.1, 8, CEDRO, { pie: 1 });
  }
  // el cordel, enrollado, con la plomada en su punta
  const vuelta = (k: number, d: number, y: number) => { const a = k * 0.42; return [CX + Math.cos(a) * (0.2 + d), y, CZ + Math.sin(a) * (0.17 + d)]; };
  b.en();
  for (let k = 0; k < 62; k++) { const y = 0.012 + Math.floor(k / 15) * 0.016 + (k % 2) * 0.004, r = (k % 15) * 0.0016; b.cara([vuelta(k, r, y + 0.022), vuelta(k + 1, r, y + 0.022), vuelta(k + 1, r + 0.03, y), vuelta(k, r + 0.03, y)], k % 2 ? "#d9bd84" : "#c3a266", { motas: 0.05 }).cara([vuelta(k, r - 0.02, y), vuelta(k + 1, r - 0.02, y), vuelta(k + 1, r, y + 0.022), vuelta(k, r, y + 0.022)], "#b08f56", { motas: 0.05 }); }
  for (let i = 0; i < 9; i++) { const p = (t: number) => [CX + 0.21 + t * 0.4, 0.012, CZ + 0.04 + Math.sin(t * 4) * 0.05], [x0, y0, z0] = p(i / 9), [x1, , z1] = p((i + 1) / 9); b.cara([[x0, y0, z0 - 0.012], [x0, y0, z0 + 0.012], [x1, y0, z1 + 0.012], [x1, y0, z1 - 0.012]], i % 2 ? "#d9bd84" : "#c3a266", { motas: 0 }); }
  b.en({ x: CX + 0.62, y: 0.05, z: CZ, giro: 0.1, ladea: -Math.PI / 2 - 0.12 }).cono(0.018, 0.05, 0, 0.03, 12, "#8d8f95", { pie: 1, tapa: false }).cono(0.05, 0.05, 0.03, 0.08, 12, "#9fa2a8", { pie: 1, tapa: false }).cono(0.05, 0.004, 0.08, 0.2, 12, "#8d8f95", { pie: 1 });
  // la lámpara: una vasija baja con su pico, donde arde la mecha
  b.en({ x: LAMPARA[0] - 0.16, z: LAMPARA[2] });
  b.cono(0.1, 0.15, 0, 0.05, 16, "#b8683a", { tapa: false }).cono(0.15, 0.085, 0.05, 0.105, 16, "#c97a48", { pie: 1, tapa: false }).cono(0.085, 0.06, 0.105, 0.11, 16, "#d98d5a", { pie: 1, arriba: "#5a2f18" });
  b.prisma([[0.08, -0.06], [0.08, 0.06], [0.17, 0.036], [0.2, 0], [0.17, -0.036]], 0.035, 0.098, "#c97a48", { c: 0.012, arriba: "#a85c32" });
  return b.cono(0.014, 0.01, 0.09, 0.118, 6, "#4a2f1c", { x: 0.16 }).forma();
}
