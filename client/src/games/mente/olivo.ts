/**
 * El olivo de «De generación en generación», pintado con código: dónde va cada casa de la familia según el sitio que haya, el tronco y las
 * ramas que suben hasta ella (trazos de SVG que se afinan), y las hojas que se mecen en su lienzo y brotan cuando la casa se completa.
 */
import type { Arbol } from "@shared/mente/familias";
import { quieto } from "@/games/chispa";

type P = [x: number, y: number];
export type Planta = {
  /** El tamaño del medallón, el de la letra, y el centro de cada persona y de cada casa. */
  D: number;
  letra: number;
  cabe: number;
  gente: P[];
  casas: P[];
  /** La rama que llega a cada casa (la primera es el tronco, desde la tierra). */
  ramas: { c: number; pts: P[]; a: number; b: number; n: number }[];
  /** Varitas que no llevan a nadie: solo hojas, donde hay lugar. */
  varas: { c: number; pts: P[] }[];
  /** A cuántas casas de la tierra está cada una. */
  hondo: number[];
  suelo: number;
};
/** Cada medallón con su nombre ocupa esto de ancho y de alto, contando en medallones; y los de una pareja van a esto uno del otro. */
const AN = 1.15, AL = 1.38, PAR = 1.07;
type Caja = { c: number; x: number; y: number; w: number };

/** Azar que siempre sale igual para el mismo árbol. */
const dado = (n: number) => () => (((n = (n * 16807) % 2147483647) - 1) / 2147483646);
const semilla = (x: string) => [...x].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1;

/** Cómo se acomodan los hijos de una casa: a la par, unos más arriba que otros, en columna, en dos columnas trabadas, subiendo de lado, tendidos de lado, o en filas (de `FILA` en adelante). */
const PAREJOS = 0, ALTOS = 1, BAJOS = 2, COLUMNA = 3, TRABADOS = 4, DERECHA = 5, IZQUIERDA = 6, TENDIDA = 7, TENDIDA_I = 8, FILA = 10;
function maneras(a: Arbol, hijos: number[][], c: number, ancha: boolean): number[] {
  const n = hijos[c].length, sueltos = n > 1 && hijos[c].every((h) => !hijos[h].length && a.casas[h].g.length === 1);
  if (!n) return [PAREJOS];
  if (n === 1) return ancha ? [DERECHA, IZQUIERDA, TENDIDA, TENDIDA_I] : [DERECHA, IZQUIERDA, PAREJOS];
  return sueltos ? [PAREJOS, ...(n > 2 ? [ALTOS, BAJOS] : []), COLUMNA, TRABADOS, ...Array.from({ length: Math.max(0, n - 2) }, (_, i) => FILA + i + 2)] : [PAREJOS, ALTOS, BAJOS];
}
/** Arma una casa con todo lo que le sale encima. */
function arma(a: Arbol, hijos: number[][], como: number[], c: number): Caja[] {
  const mia: Caja = { c, x: 0, y: 0, w: a.casas[c].g.length > 1 ? PAR + AN : AN }, l = hijos[c], m = como[c];
  if (!l.length) return [mia];
  if (m === COLUMNA) return [mia, ...l.map((h, i) => ({ c: h, x: 0, y: AL * (i + 1), w: AN }))];
  if (m === TRABADOS) return [mia, ...l.map((h, i) => ({ c: h, x: (i % 2 ? 0.5 : -0.5) * AN, y: AL + i * AL * 0.52, w: AN }))];
  if (m > FILA) {
    const de = m - FILA, filas = Math.ceil(l.length / de);
    return [mia, ...l.map((h, i) => { const f = Math.floor(i / de), en = f === filas - 1 ? l.length - f * de : de; return { c: h, x: ((i % de) - (en - 1) / 2) * AN, y: AL * (f + 1), w: AN }; })];
  }
  const sub = l.map((h) => arma(a, hijos, como, h));
  if (m >= DERECHA && m <= TENDIDA_I) {
    const s = (m === DERECHA || m === TENDIDA ? 1 : -1) * (mia.w + sub[0][0].w) * 0.5;
    return [mia, ...sub[0].map((k) => ({ ...k, x: k.x + s, y: k.y + AL * (m < TENDIDA ? 0.56 : 0.3) }))];
  }
  // lado a lado, cada una tan cerca de la anterior como se pueda sin tocarla
  const van: Caja[] = [], pie: number[] = [];
  sub.forEach((s, i) => {
    // entre los hijos de una casa y los de otra, un poco de aire
    const aire = s.length > 1 || sub[i - 1]?.length > 1 ? 0.14 : 0;
    const y = AL + (m !== PAREJOS && i % 2 === (m === ALTOS ? 1 : 0) ? AL * 0.62 : 0), x = van.length ? Math.max(...s.map((k) => Math.max(-99, ...van.filter((v) => Math.abs(v.y - k.y - y) < AL * 0.985).map((v) => v.x + v.w / 2 + k.w / 2 - k.x + aire))), pie[i - 1] + 0.5) : 0;
    pie.push(x);
    van.push(...s.map((k) => ({ ...k, x: k.x + x, y: k.y + y })));
  });
  const medio = (pie[0] + pie[pie.length - 1]) / 2;
  return [mia, ...van.map((v) => ({ ...v, x: v.x - medio }))];
}
/** La planta del árbol para una caja de `w`×`h`: la manera de acomodarlo en que los medallones salen más grandes. */
export function planta(a: Arbol, w: number, h: number, tope = 96): Planta {
  const hijos = a.casas.map((_, c) => a.casas.flatMap((x, i) => (x.de === c ? [i] : []))), todas = a.casas.map((_, c) => maneras(a, hijos, c, w > h * 1.25));
  const suelo = h - 15, alto = suelo - 2, como: number[] = [];
  let mejor: { D: number; van: Caja[]; nota: number } | null = null;
  const prueba = (c: number) => {
    if (c < todas.length) return todas[c].forEach((m) => ((como[c] = m), prueba(c + 1)));
    const van = arma(a, hijos, como, 0);
    if (van.some((v, i) => van.some((u, j) => j > i && Math.abs(u.y - v.y) < AL * 0.98 && Math.abs(u.x - v.x) < (u.w + v.w) * 0.49))) return;
    const x0 = Math.min(...van.map((v) => v.x - v.w / 2)), x1 = Math.max(...van.map((v) => v.x + v.w / 2)), y1 = Math.max(...van.map((v) => v.y));
    const D = Math.min(tope, w / (x1 - x0), alto / (y1 + 1.5));
    // a igual tamaño, el que mejor llena su sitio, con el tronco al medio, y que suba de un lado a otro y no derecho como un poste
    const recto = como.filter((m, i) => hijos[i].length === 1 && (m === PAREJOS || (m < TENDIDA && a.casas[i].de >= 0 && como[a.casas[i].de] === m))).length;
    const nota = D * (1 + 0.08 * Math.min(1, ((x1 - x0) * D) / w) + 0.06 * Math.min(1, ((y1 + 1.5) * D) / alto) - Math.abs(x0 + x1) * 0.05 - recto * 0.04 - como.filter((m) => m === TRABADOS).length * 0.01);
    if (!mejor || nota > mejor.nota) mejor = { D, van, nota };
  };
  prueba(0);
  const { D, van } = mejor!, x0 = Math.min(...van.map((v) => v.x - v.w / 2)), x1 = Math.max(...van.map((v) => v.x + v.w / 2)), y1 = Math.max(...van.map((v) => v.y));
  // lo que sobra se reparte: el árbol llena su sitio
  const fx = Math.min(1.45, w / ((x1 - x0) * D)), fy = Math.min(1.75, (alto - 1.5 * D) / Math.max(0.01, y1 * D)), azar = dado(semilla(a.id));
  const casas: P[] = [], gente: P[] = [], hondo: number[] = [], pesa: number[] = [];
  for (const v of van) casas[v.c] = [Math.round(w / 2 + (v.x - (x0 + x1) / 2) * D * fx), Math.round(suelo - D * 0.92 - v.y * D * fy)];
  a.casas.forEach((k, c) => {
    hondo[c] = k.de < 0 ? 0 : hondo[k.de] + 1;
    const [x, y] = casas[c], s = k.g.length > 1 ? (PAR * D * Math.min(fx, 1.12)) / 2 : 0;
    k.g.forEach((d, i) => (gente[d] = [x + (i ? s : -s), y]));
  });
  const cuenta = (c: number): number => (pesa[c] = a.casas[c].g.length + hijos[c].reduce((s, h2) => s + cuenta(h2), 0));
  cuenta(0);
  const gordo = Math.max(20, Math.min(58, D * 0.66));
  const ramas = a.casas.map((k, c) => {
    const [x, y] = casas[c], n = pesa[c];
    if (k.de < 0) return { c, pts: curva([x, suelo + 8], [x, suelo - D * 0.4], [x + gordo * 0.25, y + D * 0.3], [x, y - D * 0.2], azar, 1), a: gordo * 1.12, b: gordo * 0.86, n };
    const [px, py] = casas[k.de], dy = py - y, ancho = Math.max(5, gordo * 0.8 * Math.sqrt(n / pesa[0]));
    return { c, pts: curva([px, py], [px + (x - px) * 0.08, py - dy * 0.62], [x - (x - px) * 0.06, y + dy * 0.5], [x, y], azar, Math.min(9, D * 0.1)), a: ancho * 1.1, b: Math.max(4, ancho * 0.6), n };
  });
  const varas: Planta["varas"] = [], lejos = (x: number, y: number, r: number) => x > 6 && x < w - 6 && y > D * 0.2 && y < suelo - D * 0.5 && gente.every(([gx, gy]) => Math.hypot(gx - x, gy - y) > D * r);
  for (const r of ramas.slice(1)) for (const [i, s] of [[6, 1], [6, -1], [11, 1], [11, -1], [15, 1], [15, -1]]) {
    const [x, y] = r.pts[i], [x2, y2] = r.pts[i + 1], m = Math.hypot(x2 - x, y2 - y) || 1, l = D * (0.72 + azar() * 0.5), dx = (x2 - x) / m * 0.45 - ((y2 - y) / m) * s, dy = (y2 - y) / m * 0.45 + ((x2 - x) / m) * s - 0.25, f: P = [x + dx * l, y + dy * l - l * 0.12];
    if (lejos(...f, 0.86) && lejos(x + dx * l * 0.55, y + dy * l * 0.5, 0.62) && !varas.some((v) => Math.hypot(v.pts[18][0] - f[0], v.pts[18][1] - f[1]) < D * 0.55)) varas.push({ c: r.c, pts: curva([x, y], [x + dx * l * 0.3, y + dy * l * 0.2], [x + dx * l * 0.75, y + dy * l * 0.6], f, azar, 2) });
  }
  return { D, letra: Math.max(12, Math.min(17, D * 0.19)), cabe: AN * D * fx, gente, casas, ramas, varas, hondo, suelo };
}
/** Una curva con algún nudo, hecha de puntos. */
function curva(a: P, b: P, c: P, d: P, azar: () => number, nudo: number): P[] {
  const f = azar() * 6, n = 18;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t, x = u ** 3 * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t ** 3 * d[0], y = u ** 3 * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t ** 3 * d[1];
    return [x + Math.sin(t * 7 + f) * nudo * 4 * t * u, y + Math.cos(t * 5 + f) * nudo * t * u] as P;
  });
}

// ------------------------------------------------------------ la madera
const r1 = (x: number) => Math.round(x * 10) / 10;
/** Una cinta a lo largo de unos puntos, hasta donde va creciendo (`k`): ancha de `a` a `b`, y corrida hacia un lado. */
function cinta(pts: P[], a: number, b: number, k: number, lado = 0, gordura = 1, pie = 0): string {
  const n = pts.length - 1, hasta = Math.max(0.06, k) * n, izq: string[] = [], der: string[] = [];
  for (let i = 0; i <= Math.ceil(hasta); i++) {
    const q = Math.min(i, hasta), j = Math.min(n - 1, Math.floor(q)), f = q - j, x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f;
    const dx = pts[j + 1][0] - pts[j][0], dy = pts[j + 1][1] - pts[j][1], m = Math.hypot(dx, dy) || 1, t = q / n;
    // la punta que crece es fina; el tronco se ensancha al llegar a la tierra
    const w = ((a + (b - a) * t) * (1 + 0.07 * Math.sin(t * 15 + a)) * Math.min(1, 0.25 + (hasta - q) * 0.5 + (k >= 1 ? 1 : 0)) + pie * Math.exp(-t * 8)) / 2, cx = x + (-dy / m) * lado * w, cy = y + (dx / m) * lado * w;
    izq.push(`${r1(cx - (dy / m) * w * gordura)} ${r1(cy + (dx / m) * w * gordura)}`);
    der.unshift(`${r1(cx + (dy / m) * w * gordura)} ${r1(cy - (dx / m) * w * gordura)}`);
  }
  return `M${[...izq, ...der].join("L")}Z`;
}
/** Los cuatro trazos de la madera: el bulto, el lado de la sombra, el de la luz y las vetas. `k(c)`: cuánto ha crecido cada rama. */
export function madera(p: Planta, k: (c: number) => number): { bulto: string; sombra: string; luz: string; vetas: string } {
  const bulto: string[] = [], sombra: string[] = [], luz: string[] = [], vetas: string[] = [], g = p.ramas[0].a, [x0] = p.casas[0], y = p.suelo;
  for (const r of p.ramas) {
    const va = k(r.c);
    if (va <= 0) continue;
    const pie = r === p.ramas[0] ? g * 0.9 : 0;
    bulto.push(cinta(r.pts, r.a, r.b, va, 0, 1, pie));
    sombra.push(cinta(r.pts, r.a, r.b, va, -0.58, 0.42, pie));
    luz.push(cinta(r.pts, r.a, r.b, va, 0.5, 0.26, pie));
    if (va >= 1 && r.a > 9) for (let i = 0; i < Math.min(5, r.a / 7); i++) {
      const u = ((i + 0.5) / Math.min(5, r.a / 7) - 0.5) * 0.72, de = 1 + ((i * 5) % 4), a = r.pts.length - 2 - ((i * 7) % 5);
      vetas.push(`M${r.pts.slice(de, a).map(([x, yy], j) => { const t = (j + de) / r.pts.length, w = r.a + (r.b - r.a) * t, [nx, ny] = r.pts[j + de + 1], m = Math.hypot(nx - x, ny - yy) || 1; return `${r1(x - ((ny - yy) / m) * u * w + Math.sin(j * 1.7 + i) * 0.9)} ${r1(yy + ((nx - x) / m) * u * w)}`; }).join("L")}`);
    }
  }
  for (const v of p.varas) {
    const va = k(v.c) * 2 - 1;
    if (va > 0) (bulto.push(cinta(v.pts, Math.max(4, g * 0.13), 2, va)), luz.push(cinta(v.pts, Math.max(4, g * 0.13), 2, va, 0.4, 0.3)));
  }
  // las raíces, que se agarran de la tierra
  const va = Math.min(1, k(0) * 1.6);
  for (const [s, largo, w] of [[-1, 1.75, 0.5], [1, 1.95, 0.46], [-1, 1.05, 0.4], [1, 1.15, 0.4]]) {
    const pts = curva([x0 + s * g * 0.18, y - g * 0.5], [x0 + s * g * 0.6, y - g * 0.05], [x0 + s * g * largo * 0.72, y - 3], [x0 + s * g * largo, y + 7], () => 0.3 * largo, 2);
    bulto.push(cinta(pts, g * w, 5, va));
    luz.push(cinta(pts, g * w, 4, va, s > 0 ? 0.55 : -0.55, 0.16));
  }
  return { bulto: bulto.join(""), sombra: sombra.join(""), luz: luz.join(""), vetas: vetas.join("") };
}
/** El camino de la savia de la casa de sus padres hasta ella (o desde la tierra). */
export const savia = (p: Planta, c: number) => `M${p.ramas[c].pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}`;

// ------------------------------------------------------------ las hojas
const VERDES = [["#55753a", "#6e9148"], ["#64853f", "#83a556"], ["#4b6a37", "#617f45"], ["#7d9a5e", "#b3c493"]], HONDOS = [["#33502a", "#3f5f31"], ["#3c5a2d", "#4b6b38"]];
function hojita(g: CanvasRenderingContext2D, x: number, y: number, a: number, l: number, [oscuro, claro]: string[]) {
  const w = l * 0.15;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  for (const [s, c] of [[1, oscuro], [-1, claro]] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(l * 0.45, s * w * 2, l, 0);
    g.quadraticCurveTo(l * 0.5, s * w * 0.12, 0, 0);
    g.fill();
  }
  g.restore();
}
const M = 76;
/** Una ramita pintada una sola vez; después solo se gira. */
function ramita(n: number, hondo: boolean, dpr: number): HTMLCanvasElement {
  const c = document.createElement("canvas"), g = c.getContext("2d")!, azar = dado(n * 977 + 13), de = hondo ? HONDOS : VERDES, curvo = (azar() - 0.5) * 16;
  c.width = c.height = M * dpr;
  g.scale(dpr, dpr);
  g.translate(M / 2, M - 3);
  const en = (t: number): P => [curvo * t * t, -(M * 0.72) * t];
  g.strokeStyle = hondo ? "#4a4a2c" : "#7c6a48";
  g.lineWidth = 1.7;
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(0, -M * 0.4, ...en(1));
  g.stroke();
  const pares = hondo ? 7 : 6;
  for (let i = 0; i < pares; i++) for (const s of [-1, 1]) {
    const t = 0.1 + (i + (s > 0 ? 0.35 : 0)) / (pares + 0.3) * 0.9, [x, y] = en(t), l = (hondo ? 22 : 20) * (1.08 - t * 0.35) * (0.85 + azar() * 0.3);
    if (!hondo && i && i < 4 && azar() < 0.22) {
      // una aceituna en vez de una hoja
      const ax = x + s * 6, ay = y + 4;
      g.fillStyle = azar() < 0.5 ? "#3c3148" : "#6c7c2c";
      g.beginPath();
      g.ellipse(ax, ay, 3, 4.1, s * 0.3, 0, 7);
      g.fill();
      g.fillStyle = "#ffffff85";
      g.beginPath();
      g.ellipse(ax - 1, ay - 1.5, 0.8, 1.2, 0, 0, 7);
      g.fill();
    } else hojita(g, x, y, -Math.PI / 2 + s * (0.62 + azar() * 0.5) + curvo * 0.02 * t, l, de[Math.floor(azar() * de.length)]);
  }
  hojita(g, ...en(1), -Math.PI / 2 + curvo * 0.05, 16, de[1]);
  return c;
}
/** Un ramito de flores de olivo. */
function florecita(n: number, dpr: number): HTMLCanvasElement {
  const c = document.createElement("canvas"), g = c.getContext("2d")!, azar = dado(n * 499 + 5);
  c.width = c.height = 30 * dpr;
  g.scale(dpr, dpr);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + azar(), d = i ? 5 + azar() * 4.5 : 0, x = 15 + Math.cos(a) * d, y = 15 + Math.sin(a) * d, r = 2.5 + azar() * 0.9;
    g.fillStyle = i % 2 ? "#fffef6" : "#fff3dc";
    for (let p = 0; p < 4; p++) {
      const b = a + (p * Math.PI) / 2;
      g.beginPath();
      g.ellipse(x + Math.cos(b) * r * 0.8, y + Math.sin(b) * r * 0.8, r * 0.85, r * 0.55, b, 0, 7);
      g.fill();
    }
    g.fillStyle = "#f2b93b";
    g.beginPath();
    g.arc(x, y, r * 0.42, 0, 7);
    g.fill();
  }
  return c;
}
type Brote = { c: number; x: number; y: number; a: number; s: number; cual: number; hondo: boolean; f: number; lejos: number; nace: number; flor: number; fx: number; fy: number };

/** Las hojas del olivo en su lienzo. Solo trabaja mientras se ve: en pausa, oculto o con «reducir movimiento» pinta una vez y para. */
export class Follaje {
  private g: CanvasRenderingContext2D;
  private brotes: Brote[] = [];
  private cuadro = 0;
  private antes = 0;
  private t = 0;
  private anda = false;
  private dpr = Math.min(2, devicePixelRatio || 1);
  private frente = Array.from({ length: 6 }, (_, i) => ramita(i + 1, false, this.dpr));
  private atras = Array.from({ length: 4 }, (_, i) => ramita(i + 11, true, this.dpr));
  private flores = Array.from({ length: 4 }, (_, i) => florecita(i + 1, this.dpr));
  private golpes = new Map<number, number>();
  constructor(private c: HTMLCanvasElement, private margen = 24) {
    this.g = c.getContext("2d")!;
  }
  /** Otro árbol, u otro tamaño. `vivas`: las casas que ya tienen hojas; `nace`: cuándo brotan al empezar, en milisegundos. */
  siembra(a: Arbol, p: Planta, w: number, h: number, vivas: (c: number) => boolean, nace: ((c: number) => number) | null) {
    const azar = dado(semilla(a.id) + 3), D = p.D, m = this.margen, todos = a.casas.every((_, c) => vivas(c));
    this.c.width = (w + m * 2) * this.dpr;
    this.c.height = (h + m * 2) * this.dpr;
    this.brotes = [];
    p.ramas.forEach((r) => {
      const [cx, cy] = p.casas[r.c], dos = a.casas[r.c].g.length > 1, ancho = D * (dos ? 1.05 : 0.5), ultima = !p.ramas.some((o) => a.casas[o.c].de === r.c);
      const pon = (hondo: boolean, x: number, y: number, an: number, s: number) => {
        const fa = an - Math.PI / 2, l = M * 0.5 * s;
        this.brotes.push({ c: r.c, x, y, a: an, s, cual: Math.floor(azar() * 12), hondo, f: azar() * 6.3, lejos: p.hondo[r.c] + azar() * 0.7, nace: vivas(r.c) ? (nace ? nace(r.c) + azar() * 260 : -1e4) : Infinity, flor: Infinity, fx: x + Math.cos(fa) * l, fy: y + Math.sin(fa) * l });
      };
      // la copa: detrás de cada medallón, hacia todos lados y más hacia arriba
      const vueltas = Math.round((ultima ? 9 : 7) * (dos ? 1.5 : 1)), esc = Math.max(0.6, Math.min(1.15, D / 74));
      for (let i = 0; i < vueltas; i++) {
        const an = ((i + azar() * 0.6) / vueltas) * Math.PI * 2, arriba = Math.max(0, Math.cos(an));
        if (r.c === 0 && Math.cos(an) < -0.2) continue;
        pon(true, cx + Math.sin(an) * ancho * 0.62, cy - Math.cos(an) * D * 0.3, an * 1 + (azar() - 0.5) * 0.5, esc * (0.72 + arriba * 0.32));
      }
      for (let i = 0; i < Math.round(vueltas * 0.8); i++) {
        const an = ((i + 0.3 + azar() * 0.6) / Math.round(vueltas * 0.8)) * Math.PI * 2;
        if (r.c === 0 && Math.cos(an) < 0) continue;
        pon(false, cx + Math.sin(an) * ancho * 0.72, cy - Math.cos(an) * D * 0.38, an + (azar() - 0.5) * 0.6, esc * (0.62 + azar() * 0.3));
      }
      // y a los lados de la rama que llega hasta ella
      if (r.c) for (let i = 4; i < 15; i += 3) {
        const [x, y] = r.pts[i], [x2, y2] = r.pts[i + 1], s = i % 2 ? 1 : -1;
        pon(false, x, y, Math.atan2(y2 - y, x2 - x) + Math.PI / 2 + s * (0.7 + azar() * 0.5), esc * (0.5 + azar() * 0.25));
      }
    });
    const esc = Math.max(0.6, Math.min(1.15, D / 74)), uno = (c: number, x: number, y: number, an: number, s: number, hondo: boolean, l = p.hondo[Math.max(0, c)]) => this.brotes.push({ c, x, y, a: an, s, cual: Math.floor(azar() * 12), hondo, f: azar() * 6.3, lejos: l + azar() * 0.7, nace: (c < 0 ? todos : vivas(c)) ? (nace ? nace(Math.max(0, c)) + azar() * 260 : -1e4) : Infinity, flor: Infinity, fx: x + Math.sin(an) * M * 0.5 * s, fy: y - Math.cos(an) * M * 0.5 * s });
    for (const v of p.varas) for (let i = 5; i < 19; i += 2) {
      const [x, y] = v.pts[i], [x0, y0] = v.pts[i - 1], an = Math.atan2(y - y0, x - x0) + Math.PI / 2, s = (i >> 1) % 2 ? 1 : -1;
      uno(v.c, x, y, i > 16 ? an : an + s * (0.5 + azar() * 0.5), esc * (0.5 + azar() * 0.25), i % 4 === 1);
    }
    // y lo que solo sale cuando la familia está completa: la copa se cierra
    for (const r of p.ramas.slice(1)) for (let i = 0; i < 7; i++) {
      const [x, y] = r.pts[6 + Math.floor(azar() * 12)], an = azar() * 6.3, d = D * (0.25 + azar() * 0.75), x1 = x + Math.sin(an) * d, y1 = Math.min(p.suelo - D * 0.6, y - Math.cos(an) * d);
      uno(-1, x1, y1, an + (azar() - 0.5), esc * (0.6 + azar() * 0.35), i % 3 !== 0, p.hondo[r.c] + 0.5);
    }
    this.brotes.sort((x, y) => Number(y.hondo) - Number(x.hondo) || x.y - y.y);
    this.t = 0;
    this.pinta();
    this.sigue();
  }
  /** Brotan las hojas de una casa (o se caen todas las flores), y su rama se sacude. */
  brota(c: number, tarda = 0) {
    for (const b of this.brotes) if (b.c === c && b.nace === Infinity) b.nace = quieto() ? -1e4 : this.t + tarda + Math.random() * 320;
    this.sacude(c);
    if (quieto() || !this.anda) this.pinta();
  }
  sacude(c: number) {
    if (!quieto()) this.golpes.set(c, this.t);
  }
  /** Florece entero, de la tierra a la punta. Devuelve cuánto tarda. */
  florece(): number {
    const ultimo = Math.max(...this.brotes.map((b) => b.lejos)), paso = Math.min(260, 1100 / Math.max(1, ultimo));
    for (const b of this.brotes) {
      if (b.nace === Infinity) b.nace = quieto() ? -1e4 : this.t + b.lejos * paso * 0.8;
      if (!b.hondo) b.flor = quieto() ? -1e4 : this.t + b.lejos * paso;
    }
    if (quieto() || !this.anda) this.pinta();
    return ultimo * paso + 300;
  }
  anima(si: boolean) {
    this.anda = si;
    this.sigue();
  }
  private sigue = () => {
    cancelAnimationFrame(this.cuadro);
    this.antes = performance.now();
    if (this.anda && !document.hidden && !quieto()) this.cuadro = requestAnimationFrame(this.paso);
  };
  private paso = (ya: number) => {
    this.cuadro = requestAnimationFrame(this.paso);
    // con treinta cuadros por segundo basta para el viento
    if (ya - this.antes < 30) return;
    this.t += Math.min(80, ya - this.antes);
    this.antes = ya;
    this.pinta();
  };
  private pinta() {
    const { g, dpr, t } = this, s = t / 1000, racha = 0.55 + 0.45 * Math.sin(s * 0.37) * Math.sin(s * 0.21 + 1);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.c.width, this.c.height);
    for (const b of this.brotes) {
      const k = (t - b.nace) / 420;
      if (k <= 0) continue;
      const crece = k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2, da = this.golpes.get(b.c), q = da === undefined ? 9 : (t - da) / 1000;
      const giro = b.a + (b.hondo ? 0.6 : 1) * racha * (Math.sin(s * 1.15 + b.x * 0.012 + b.y * 0.006) * 0.075 + Math.sin(s * 2.7 + b.f) * 0.035) + (q < 1.6 ? Math.sin(q * 17 + b.f) * 0.2 * Math.exp(-q * 2.8) : 0), e = b.s * crece;
      const co = Math.cos(giro) * e, se = Math.sin(giro) * e;
      g.setTransform(co, se, -se, co, (b.x + this.margen) * dpr, (b.y + this.margen) * dpr);
      const im = b.hondo ? this.atras[b.cual % 4] : this.frente[b.cual % 6];
      g.drawImage(im, (-M / 2) * dpr, -(M - 3) * dpr);
      const f = (t - b.flor) / 380;
      if (f > 0) {
        const z = Math.min(1, f) * (f < 1 ? 1 + 0.5 * Math.sin(f * Math.PI) : 1);
        for (const [u, v] of [[0.42, -1], [0.74, 1]]) {
          const l = u * M * 0.72;
          g.setTransform(co * z, se * z, -se * z, co * z, (b.x + this.margen + se * l + co * v * 5) * dpr, (b.y + this.margen - co * l + se * v * 5) * dpr);
          g.drawImage(this.flores[(b.cual + (v > 0 ? 1 : 0)) % 4], -15 * dpr, -15 * dpr);
        }
      }
    }
  }
  /** Dónde soltar pétalos: unas cuantas ramitas, en la pantalla. */
  puntas(n: number): P[] {
    const r = this.c.getBoundingClientRect(), l = this.brotes.filter((b) => !b.hondo);
    return Array.from({ length: n }, () => l[Math.floor(Math.random() * l.length)]).filter(Boolean).map((b) => [r.left + b.fx + this.margen, r.top + b.fy + this.margen]);
  }
  enciende() {
    document.addEventListener("visibilitychange", this.sigue);
  }
  apaga() {
    cancelAnimationFrame(this.cuadro);
    document.removeEventListener("visibilitychange", this.sigue);
  }
}
