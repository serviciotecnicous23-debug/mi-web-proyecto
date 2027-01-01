/**
 * Las piezas de la maqueta de «Restaurador de calzadas» (docs/calzadas.md): las losas con su relieve, lo que crece en cada terreno, las
 * casas, las calzadas, Jerusalén y la casa de Dios etapa por etapa. Todo se hace aquí, con formas: no hay nada que bajar.
 *
 * Se pinta por puntos, para que casi todo use un solo material: cada punto lleva su color y, en `uv`, de qué es (x: 1, oro; 2, una
 * ventana, que de noche alumbra; 3, no toma el color de la familia) y cuánto lo mece el viento (y). Se mide en lugares: una losa tiene 1
 * de ancho, x va a la derecha, z hacia quien mira, y el suelo de una losa descubierta está en y = 0.
 */
import { BufferAttribute, BufferGeometry, Color, IcosahedronGeometry, Matrix4, Quaternion, Vector3 } from "three";
import { azarConSemilla } from "@shared/mesa";
import { FAMILIAS } from "./calzadas-dibujos";
import { junta } from "./geometria";

/** Del centro de una losa a su punta, y al borde que de verdad ocupa (queda una rendija entre losa y losa). */
export const PUNTA = 1 / Math.sqrt(3);
const BORDE = PUNTA - 0.011;
/** Lo que mide de grueso, y cuánto más abajo queda una losa cubierta. */
export const GRUESO3 = 0.26, HUNDE = 0.06;
export type P2 = [x: number, z: number];
/** Los seis lados, en el orden de `LADOS` de la plana: izquierda, derecha, los dos de atrás y los dos de adelante. */
export const LADOS3: P2[] = [[-0.5, 0], [0.5, 0], [-0.25, -0.433], [0.25, -0.433], [-0.25, 0.433], [0.25, 0.433]];
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k, entre = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const paso = (a: number, b: number, x: number) => { const k = entre((x - a) / (b - a)); return k * k * (3 - 2 * k); };

// ---------------------------------------------------------------- el azar que siempre sale igual
const suelto = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function ruido(x: number, z: number) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return mezcla(mezcla(suelto(i, j), suelto(i + 1, j), a), mezcla(suelto(i, j + 1), suelto(i + 1, j + 1), a), b);
}
const grumos = (x: number, z: number) => ruido(x, z) * 0.57 + ruido(x * 2.1 + 7, z * 2.1) * 0.29 + ruido(x * 4.3, z * 4.3 + 3) * 0.14;

// ---------------------------------------------------------------- el barro: caras sueltas que se juntan en una forma
type Tinta = { /** De qué es (ver arriba). */ tipo?: number; /** Cuánto lo mece el viento, arriba del todo. */ viento?: number; /** Cuánto se oscurece abajo. */ pie?: number; /** Cuánto cambia el tono de una cara a otra. */ motas?: number };
type Donde = { x?: number; y?: number; z?: number; giro?: number; ladea?: number; s?: number };
const C = new Color(), V = new Vector3(), Q = new Quaternion(), Q2 = new Quaternion(), E = new Vector3(), ARRIBA = new Vector3(0, 1, 0), FRENTE = new Vector3(0, 0, 1);
export class Barro {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  private uv: number[] = [];
  private m = new Matrix4();
  private az: () => number;
  constructor(semilla = 5) {
    this.az = azarConSemilla(semilla);
  }
  /** Lo que sigue se pone aquí. */
  en({ x = 0, y = 0, z = 0, giro = 0, ladea = 0, s = 1 }: Donde = {}) {
    this.m.compose(V.set(x, y, z), Q.setFromAxisAngle(ARRIBA, giro).multiply(Q2.setFromAxisAngle(FRENTE, ladea)), E.set(s, s, s));
    return this;
  }
  /** Una cara plana de tres o más esquinas (en contra del reloj, vista de frente). `luz`: el tono de cada esquina. */
  cara(p: number[][], color: string, { tipo = 0, viento = 0, motas = 0.06 }: Tinta = {}, luz?: number[], normales?: number[][]) {
    const q = p.map(([x, y, z]) => new Vector3(x, y, z).applyMatrix4(this.m)), n = new Vector3().subVectors(q[1], q[0]).cross(new Vector3().subVectors(q[2], q[0])).normalize(), t = 1 + (this.az() - 0.5) * 2 * motas;
    C.set(color);
    for (let i = 1; i < q.length - 1; i++)
      for (const k of [0, i, i + 1]) {
        const l = (luz?.[k] ?? 1) * t;
        this.pos.push(q[k].x, q[k].y, q[k].z);
        if (normales) V.fromArray(normales[k]).transformDirection(this.m), this.nor.push(V.x, V.y, V.z);
        else this.nor.push(n.x, n.y, n.z);
        this.col.push(C.r * l, C.g * l, C.b * l);
        this.uv.push(tipo, viento);
      }
    return this;
  }
  /** Un pilar de contorno cualquiera (en contra del reloj, visto de arriba), con el canto de arriba matado. */
  prisma(p: P2[], y0: number, y1: number, color: string, { c = 0.008, abre = 0, arriba = color, pie = 0.62, ...t }: Tinta & { c?: number; abre?: number; arriba?: string } = {}) {
    const n = p.length, haciaAdentro = p.map(([x, z], i) => {
      const [ax, az] = p[(i + n - 1) % n], [bx, bz] = p[(i + 1) % n], l1 = Math.hypot(x - ax, z - az) || 1, l2 = Math.hypot(bx - x, bz - z) || 1;
      const nx = (z - az) / l1 + (bz - z) / l2, nz = -(x - ax) / l1 - (bx - x) / l2, l = (nx * nx + nz * nz) / 2 || 1;
      return [nx / l, nz / l];
    });
    const e = (i: number, k: number, y: number) => [p[i % n][0] + haciaAdentro[i % n][0] * k, y, p[i % n][1] + haciaAdentro[i % n][1] * k];
    for (let i = 0; i < n; i++) {
      this.cara([e(i, 0, y1 - c), e(i, -abre, y0), e(i + 1, -abre, y0), e(i + 1, 0, y1 - c)], color, t, [1, pie, pie, 1]);
      if (c > 0) this.cara([e(i, c, y1), e(i, 0, y1 - c), e(i + 1, 0, y1 - c), e(i + 1, c, y1)], arriba, t, [1.08, 1.08, 1.08, 1.08]);
    }
    return this.cara(p.map((_, i) => e(i, c, y1)), arriba, t);
  }
  bloque(w: number, h: number, d: number, color: string, { x = 0, y = 0, z = 0, ...t }: Tinta & { x?: number; y?: number; z?: number; c?: number; abre?: number; arriba?: string } = {}) {
    return this.prisma([[x - w / 2, z - d / 2], [x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2]], y, y + h, color, t);
  }
  /** Un cono cortado (o entero, con `r1` en 0), redondo a la luz. `falda`: los picos de la orilla de abajo, como en las ramas. */
  cono(r0: number, r1: number, y0: number, y1: number, lados: number, color: string, { x = 0, z = 0, tapa = true, falda = 0, pie = 0.7, arriba = color, viento = 0, ...t }: Tinta & { x?: number; z?: number; tapa?: boolean; falda?: number; arriba?: string } = {}) {
    const cuesta = (r0 - r1) / (y1 - y0), e = (i: number, r: number, y: number) => { const a = (i / lados) * Math.PI * 2; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; }, no = (i: number) => { const a = (i / lados) * Math.PI * 2; return [Math.sin(a), cuesta, Math.cos(a)]; };
    for (let i = 0; i < lados; i++) {
      const b = (j: number) => (falda && j % 2 ? e(j, r0 * (1 + falda * 0.4), y0 - falda * r0) : e(j, r0, y0));
      this.cara(r1 > 0 ? [e(i, r1, y1), b(i), b(i + 1), e(i + 1, r1, y1)] : [e(i, 0, y1), b(i), b(i + 1)], color, { ...t, viento }, r1 > 0 ? [1, pie, pie, 1] : [1.12, pie, pie], r1 > 0 ? [no(i), no(i), no(i + 1), no(i + 1)] : [no(i + 0.5), no(i), no(i + 1)]);
    }
    if (tapa && r1 > 0) this.cara(Array.from({ length: lados }, (_, i) => e(i, r1, y1)), arriba, { ...t, viento });
    return this;
  }
  /** Una bola que no es del todo redonda (la copa de un árbol, una nube, una piedra). */
  bola(r: number, x: number, y: number, z: number, color: string, { achata = 1, fino = 1, terron = 0.16, abajo = 0.5, viento = 0, ...t }: Tinta & { achata?: number; fino?: number; terron?: number; abajo?: number } = {}) {
    const g = new IcosahedronGeometry(1, fino), p = g.getAttribute("position"), k = (v: Vector3) => 1 + (grumos(v.x * 1.7 + x * 40 + 9, v.y * 1.7 + v.z * 2.3 + z * 40) - 0.5) * 2 * terron;
    for (let i = 0; i < p.count; i += 3) {
      const q = [0, 1, 2].map((j) => new Vector3().fromBufferAttribute(p, i + j));
      this.cara(q.map((v) => [x + v.x * r * k(v), y + v.y * r * k(v) * achata, z + v.z * r * k(v)]), color, { ...t, viento }, q.map((v) => mezcla(abajo, 1.12, entre(v.y * 0.5 + 0.55))), q.map((v) => [v.x, v.y / achata, v.z]));
    }
    g.dispose();
    return this;
  }
  forma(): BufferGeometry {
    const g = new BufferGeometry();
    for (const [n, l, k] of [["position", this.pos, 3], ["normal", this.nor, 3], ["color", this.col, 3], ["uv", this.uv, 2]] as const) g.setAttribute(n, new BufferAttribute(new Float32Array(l), k));
    return g;
  }
}

// ---------------------------------------------------------------- por dónde pasa la calzada
/** El nudo: una plazuela adelante, para que la casa quede detrás. En Jerusalén, la plaza está junto a la puerta de adelante. */
export const NUDO: P2 = [0, 0.165], NUDO_CIUDAD: P2 = [0, 0.3];
/** La curva que va del nudo a la mitad de un lado. Llega derecha a la orilla, para seguir en la losa de al lado. */
export function rama(i: number, [nx, nz]: P2 = NUDO) {
  const [x, z] = LADOS3[i], l = Math.hypot(x, z), sale = z < 0 ? 0.09 : 0.14, c2 = [x - (x / l) * sale, z - (z / l) * sale], c1 = z < 0 ? [nx + x * 1.06, nz - 0.07] : z > 0 ? [nx + x * 0.3, nz + 0.07] : [nx + x * 0.42, nz - 0.03];
  return (t: number): P2 => {
    const a = (1 - t) ** 3, b = 3 * t * (1 - t) ** 2, c = 3 * t * t * (1 - t), d = t ** 3;
    return [a * nx + b * c1[0] + c * c2[0] + d * x, a * nz + b * c1[1] + c * c2[1] + d * z];
  };
}
const RAMAS = LADOS3.map((_, i) => { const f = rama(i); return Array.from({ length: 15 }, (__, k) => f(k / 14)); });
/** A qué distancia queda un punto de cada una de las seis calzadas que podrían pasar. */
export const lejosDeRama = (i: number, x: number, z: number) => Math.min(...RAMAS[i].map(([a, b]) => Math.hypot(a - x, b - z)));
export const lejosDelNudo = (x: number, z: number) => Math.hypot(x - NUDO[0], z - NUDO[1]);
/** El sitio de la casa, al fondo de la losa. */
export const SOLAR: P2 = [0, -0.14];
export const enSolar = (x: number, z: number, m = 0) => Math.abs(x - SOLAR[0]) < 0.17 + m && Math.abs(z - SOLAR[1]) < 0.155 + m;

// ---------------------------------------------------------------- el suelo de cada terreno
/** A qué altura queda el suelo de cada terreno. Por donde pasa la calzada es llano, y el solar de la casa también. */
export function suelo(k: number, x: number, z: number): number {
  const d = Math.min(lejosDelNudo(x, z) - 0.02, ...RAMAS.map((_, i) => lejosDeRama(i, x, z))), libre = paso(0.06, 0.15, d), orilla = 1 - paso(0.66, 0.86, Math.max(Math.abs(x) * 2, Math.abs(x) + Math.abs(z) * 1.732));
  const casa = 1 - paso(0.1, 0.2, Math.max(Math.abs(x - SOLAR[0]) - 0.05, Math.abs(z - SOLAR[1]) - 0.03));
  const n = grumos(x * 5 + k * 9, z * 5);
  if (k === 0) return (mezcla(0.02 + n * 0.1, 0.055, casa)) * libre * orilla;
  if (k === 1 || k === 5) return mezcla(n * 0.03, 0.014, casa) * libre * orilla;
  if (k === 2) return (n * 0.022) * libre * orilla;
  if (k === 3) { const p = Math.hypot(x / 0.25, (z + 0.13) / 0.17); return (p < 1.25 ? mezcla(-0.06, 0.018, paso(0.62, 1.1, p)) : n * 0.035) * (p < 1.25 ? 1 : libre) * orilla; }
  if (k === 4) { const f = z * 7.5 + Math.sin(x * 6 + 1) * 0.9 + 0.4, u = f - Math.floor(f); return mezcla((u < 0.66 ? paso(0, 0.66, u) : 1 - paso(0.66, 1, u)) * 0.075 + n * 0.02, 0.012, casa) * libre * orilla; }
  return 0;
}
/** De arriba abajo: la flor del suelo, su sombra, y las capas de roca del costado. La última es la de Jerusalén. */
const TIERRA: [string, string, string, string][] = [
  ["#6f993d", "#336326", "#7a6a44", "#57492f"], ["#d9c39a", "#a08863", "#94815f", "#665440"], ["#dca63d", "#98631f", "#96683a", "#5f3f22"],
  ["#79ae4b", "#3c7837", "#74714f", "#4e4a35"], ["#eebb6c", "#c27a35", "#ad7238", "#754a25"], ["#dfae80", "#b57a4e", "#9a6540", "#6c432b"], ["#dcc08a", "#b8965c", "#a18a63", "#6f5b40"],
];
const COLOR = new Color(), OTRO = new Color();
/** Una losa de tierra: arriba, el relieve; por los lados, capas de roca partida. */
export function losaDe(k: number): BufferGeometry {
  const N = 9, b = new Barro(k + 3), idx = new Map<string, number>(), pos: number[] = [], col: number[] = [], caras: number[] = [], [claro, hondo, roca, sombra] = TIERRA[k];
  const anillo = (q: number, r: number) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
  for (let q = -N; q <= N; q++)
    for (let r = -N; r <= N; r++) {
      const a = anillo(q, r);
      if (a > N) continue;
      // los anillos de adentro van parejos; el último hace el canto
      const e = a === 0 ? 0 : (a === N ? BORDE : ((BORDE - 0.022) * a) / (N - 1)) / a, x = (r * Math.sqrt(3) * e) / 2, z = (q + r / 2) * e, y = a === N ? -0.018 : suelo(k, x, z), n = grumos(x * 9 + k * 5, z * 9), m = grumos(x * 3.1 + 20, z * 3.1 + k);
      idx.set(`${q},${r}`, pos.length / 3);
      pos.push(x, y, z);
      COLOR.set(hondo).lerp(OTRO.set(claro), entre(0.3 + n * 0.75 + y * 3 + (m - 0.5) * 0.9));
      if (k === 2) COLOR.multiplyScalar(0.94 + 0.12 * Math.sin(z * 74 + Math.sin(x * 5) * 1.6));
      if (k === 1 && n > 0.56) COLOR.lerp(OTRO.set("#8f9a58"), 0.4);
      if (k === 3) COLOR.lerp(OTRO.set("#2c6a78"), 1 - paso(-0.05, 0.004, y));
      if (a === N) COLOR.multiplyScalar(1.12);
      col.push(COLOR.r, COLOR.g, COLOR.b);
    }
  for (let q = -N; q < N; q++)
    for (let r = -N; r <= N; r++) {
      const p = (dq: number, dr: number) => idx.get(`${q + dq},${r + dr}`), a = p(0, 0), s = p(1, 0), d = p(0, 1), i = p(1, -1);
      if (a !== undefined && s !== undefined && d !== undefined) caras.push(a, s, d);
      if (a !== undefined && s !== undefined && i !== undefined) caras.push(a, i, s);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(caras);
  g.computeVertexNormals();
  costado(b, [[0.018, hondo, 0], [0.05, hondo, 0.006], [0.085, roca, 0.016], [0.13, roca, 0.01], [0.175, sombra, 0.022], [GRUESO3, sombra, 0.014]], k);
  return junta(g, b.forma());
}
/** El costado de una losa, en capas: [qué tan abajo, color, cuánto se mete]. */
function costado(b: Barro, capas: [number, string, number][], semilla: number, lados = 5) {
  const p: P2[] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < lados; j++) {
    const a = (i / 6) * Math.PI * 2, c = ((i + 1) / 6) * Math.PI * 2, t = j / lados;
    p.push([mezcla(Math.sin(a), Math.sin(c), t) * BORDE, mezcla(Math.cos(a), Math.cos(c), t) * BORDE]);
  }
  const n = p.length, e = (i: number, f: number) => { const [y, , mete] = capas[f], [x, z] = p[i % n], k = 1 - mete * (f ? 0.5 + suelto(i % n, f * 7 + semilla) * 1.6 : 0); return [x * k, -y, z * k]; };
  for (let f = 1; f < capas.length; f++) for (let i = 0; i < n; i++) b.cara([e(i, f - 1), e(i, f), e(i + 1, f), e(i + 1, f - 1)], capas[f][1], { motas: 0.14 }, [1, 0.86, 0.86, 1]);
}
/** El contorno de una losa, de la punta de adelante hacia la derecha. */
export const hexagono = (r = BORDE): P2[] => Array.from({ length: 6 }, (_, i) => [Math.sin((i / 6) * Math.PI * 2) * r, Math.cos((i / 6) * Math.PI * 2) * r]);
/** Una losa cubierta: piedra labrada con su marco. La cara de arriba lleva la pintura (`uv` va de 0 a 1 sobre ella). */
export function losaCubierta(): { cuerpo: BufferGeometry; cara: BufferGeometry } {
  const b = new Barro(21), h = hexagono(), dentro = hexagono(BORDE * 0.9), e = (p: P2, y: number) => [p[0], y, p[1]];
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    b.cara([e(dentro[i], 0), e(hexagono(BORDE - 0.016)[i], 0), e(hexagono(BORDE - 0.016)[j], 0), e(dentro[j], 0)], "#9a9184", { motas: 0.05 });
    b.cara([e(hexagono(BORDE - 0.016)[i], 0), e(h[i], -0.016), e(h[j], -0.016), e(hexagono(BORDE - 0.016)[j], 0)], "#b2aa9c", { motas: 0.05 });
  }
  costado(b, [[0.016, "#857c6e", 0], [0.06, "#776d5e", 0.004], [0.11, "#625849", 0.012], [GRUESO3 - HUNDE, "#4f4538", 0.008]], 4, 4);
  const cara = new BufferGeometry(), pos: number[] = [], uv: number[] = [], r = BORDE * 0.9;
  for (let i = 0; i < 6; i++) for (const p of [[0, 0] as P2, dentro[i], dentro[(i + 1) % 6]]) pos.push(p[0], -0.007, p[1]), uv.push(0.5 + p[0] / (2 * r), 0.5 - p[1] / (2 * r));
  cara.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  cara.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  cara.computeVertexNormals();
  return { cuerpo: b.forma(), cara };
}
/** El aro de quien vive ahí: toma el color de la familia, con su filo oscuro para que se distinga sobre cualquier terreno. */
export function aro(): BufferGeometry {
  const b = new Barro(2), h = [0.772, 0.79, 0.885, 0.903].map((r) => hexagono(PUNTA * r)), capas = [[0.002, "#4d3a26"], [0.02, "#ffffff"], [0.02, "#4d3a26"], [0.002]] as [number, string][];
  for (let i = 0; i < 6; i++)
    for (let c = 0; c < 3; c++) { const e = (k: number, q: number) => [h[k][q % 6][0], capas[k][0], h[k][q % 6][1]]; b.cara([e(c, i), e(c + 1, i), e(c + 1, i + 1), e(c, i + 1)], capas[c][1], { motas: 0 }); }
  return b.forma();
}
/**
 * El brillo de un lugar: una cinta de luz en la orilla, con su filo oscuro para que se distinga sobre cualquier terreno, y un velo que
 * sube. Cada punto lleva cuánto se ve en la cuarta cifra de su color.
 */
export function velo(): BufferGeometry {
  const pos: number[] = [], col: number[] = [], capas: [r: number, y: number, tono: number, hay: number][] = [[0.01, 0.022, 1, 0.15], [0.7, 0.022, 1, 0.19], [0.875, 0.024, 1, 0.34], [0.888, 0.024, 0.03, 0.55], [0.9, 0.024, 1.15, 1], [0.975, 0.024, 1.15, 1], [0.983, 0.022, 0.03, 0.7], [1, 0.01, 0.03, 0]];
  const cara = (p: [x: number, y: number, z: number, tono: number, hay: number][]) => { for (const k of [0, 1, 2, 0, 2, 3]) { const [x, y, z, t, a] = p[k]; pos.push(x, y, z), col.push(t, t, t, a); } };
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6, h = hexagono(PUNTA), en = (q: number, r: number, y: number, t: number, a: number): [number, number, number, number, number] => [h[q][0] * r, y, h[q][1] * r, t, a];
    for (let c = 1; c < capas.length; c++) { const [r0, y0, t0, a0] = capas[c - 1], [r1, y1, t1, a1] = capas[c]; cara([en(i, r0, y0, t0, a0), en(i, r1, y1, t1, a1), en(j, r1, y1, t1, a1), en(j, r0, y0, t0, a0)]); }
    cara([en(i, 0.94, 0.16, 1, 0), en(i, 0.94, 0.024, 1, 0.55), en(j, 0.94, 0.024, 1, 0.55), en(j, 0.94, 0.16, 1, 0)]);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 4));
  return g;
}
/** El sello de una familia: un disco de barro, con su dibujo arriba. */
export function sello(): BufferGeometry {
  const pos: number[] = [], uv: number[] = [], n = 22, r = 0.108, h = 0.022;
  for (let i = 0; i < n; i++) {
    const e = (k: number, l: number, y: number, u = l / r): [number[], number[]] => { const a = (k / n) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); return [[x * l, y, z * l], [0.5 + x * u * 0.5, 0.5 - z * u * 0.5]]; }, q = [e(i, r, h), e(i, r, 0, 0.97), e(i + 1, r, 0, 0.97), e(i + 1, r, h)];
    for (const [p, t] of [e(0, 0, h), e(i, r, h), e(i + 1, r, h), q[0], q[1], q[2], q[0], q[2], q[3]]) pos.push(...p), uv.push(...t);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- lo que crece y lo que quedó
const TRONCO = "#7a5230";
export const pino = () => {
  const b = new Barro(31).cono(0.013, 0.008, 0, 0.05, 5, TRONCO, { tapa: false });
  [[0.066, 0.03, 0.1], [0.054, 0.072, 0.145], [0.039, 0.115, 0.2]].forEach(([r, y0, y1], i) => b.cono(r, 0, y0, y1, 8, ["#3f7a35", "#4b8a3b", "#62a045"][i], { falda: 0.22, pie: 0.55, viento: 0.1 + i * 0.16, motas: 0.1 }));
  return b.forma();
};
export const encina = () => {
  const b = new Barro(32).cono(0.016, 0.01, 0, 0.075, 5, TRONCO, { tapa: false });
  for (const [x, y, z, r] of [[-0.03, 0.1, 0.012, 0.05], [0.034, 0.105, 0.002, 0.046], [0.002, 0.135, -0.008, 0.052]]) b.bola(r, x, y, z, "#5b9142", { achata: 0.82, abajo: 0.42, viento: 0.28 });
  return b.forma();
};
export const canto = (fino = 1) => new Barro(33).bola(0.05, 0, 0.022, 0, "#d9c7a4", { achata: 0.66, fino, terron: 0.34, abajo: 0.55, motas: 0.1 }).forma();
/** La altura del cerro en (x, z), desde su centro: dos cumbres de peña. Se allana cuando alguien levanta ahí su casa («bájese todo monte», Isaías 40:4). */
export const cerroEn = (x: number, z: number) => {
  const loma = (cx: number, cz: number, rx: number, rz: number, alto: number) => alto * Math.max(0, 1 - Math.hypot((x - cx) / rx, (z - cz) / rz)) ** 1.15;
  return Math.max(loma(0.035, -0.02, 0.2, 0.19, 0.265), loma(-0.105, 0.035, 0.14, 0.13, 0.165)) * (1.3 - Math.abs(grumos(x * 13 + 3, z * 13 + 8) * 2 - 1) * 1.5);
};
export const cerro = () => {
  const b = new Barro(51), A = 8, N = 22, e = (i: number, j: number) => { const a = (j / N) * Math.PI * 2, r = i / A, x = Math.sin(a) * r * 0.245, z = Math.cos(a) * r * 0.215; return [x, i === A ? -0.055 : cerroEn(x, z), z]; };
  for (let i = 0; i < A; i++) for (let j = 0; j < N; j++) {
    const p = i ? [e(i, j), e(i + 1, j), e(i + 1, j + 1), e(i, j + 1)] : [e(0, 0), e(1, j), e(1, j + 1)], y = p.reduce((s, q) => s + q[1], 0) / p.length, roca = y + (suelto(i, j) - 0.5) * 0.03 > 0.055;
    b.cara(p, roca ? (y > 0.14 ? "#ddd3bb" : y > 0.09 ? "#c4b696" : "#a8996f") : i < A - 2 ? "#5f8834" : "#689238", { motas: roca ? 0.16 : 0.1 });
  }
  return b.forma();
};
/** Una peña de cima plana, en capas, como las del desierto de Judá. */
export const mogote = () => {
  const b = new Barro(52), capa = (r: number, y0: number, y1: number, color: string, abre: number, arriba = color, dx = 0) => b.prisma(Array.from({ length: 11 }, (_, i): P2 => { const a = (i / 11) * Math.PI * 2, k = r * (0.84 + suelto(i, 7) * 0.3); return [dx + Math.sin(a) * k * 1.15, Math.cos(a) * k * 0.86]; }), y0, y1, color, { c: 0.008, abre, arriba, motas: 0.12, pie: 0.72 });
  capa(0.15, -0.03, 0.045, "#d99c50", 0.05, "#e3ab62"), capa(0.128, 0.04, 0.088, "#c27f40", 0.008, "#dba058"), capa(0.112, 0.086, 0.13, "#d8944e", 0.006, "#f2c988"), capa(0.05, 0.12, 0.152, "#c98a48", 0.006, "#f2c988", 0.03);
  return b.forma();
};
/** Una piedra cortada: se escala para hacer muros, gradas y losas. */
export const sillar = () => new Barro(34).bloque(1, 1, 1, "#ffffff", { c: 0.09, pie: 0.78 }).forma();
/** Un tambor de columna, acanalado. */
export const tambor = () => {
  const b = new Barro(35), n = 10;
  for (let i = 0; i < n; i++) {
    const e = (j: number, r: number, y: number) => { const a = (j / n) * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
    b.cara([e(i, 0.5, 1), e(i, 0.5, 0), e(i + 1, 0.5, 0), e(i + 1, 0.5, 1)], "#efe2c6", { motas: 0 }, i % 2 ? [0.78, 0.6, 0.6, 0.78] : [1, 0.8, 0.8, 1]);
  }
  return b.cara(Array.from({ length: n }, (_, i) => [Math.sin((i / n) * Math.PI * 2) * 0.5, 1, Math.cos((i / n) * Math.PI * 2) * 0.5]), "#f8eed6", { motas: 0 }).forma();
};
/** Un puñado de espigas: se siembran muchos, en surcos. */
export const espigas = () => {
  const b = new Barro(36);
  for (const [x, z, a, l] of [[-0.014, 0.004, 0.24, 0.078], [0.013, 0.01, -0.2, 0.072], [0.002, -0.014, 0.04, 0.084]]) {
    const px = x + Math.sin(-a) * l * 0.5, c = (y: number) => mezcla(x, px, y / l), w = 0.0035, y0 = l * 0.56, r = 0.0105, m = l * 0.74;
    b.cara([[c(0) - w, 0, z], [c(0) + w, 0, z], [c(l) + w, l * 0.8, z], [c(l) - w, l * 0.8, z]], "#b9852e", { viento: 0.5, motas: 0.05 }, [0.5, 0.5, 1, 1]);
    for (let i = 0; i < 3; i++) {
      const e = (j: number) => { const g = (j / 3) * Math.PI * 2; return [c(m) + Math.sin(g) * r, m, z + Math.cos(g) * r]; };
      b.cara([[c(l + 0.02), l + 0.02, z], e(i), e(i + 1)], "#ffd766", { viento: 1, motas: 0.12 }, [1.1, 0.94, 0.94]);
      b.cara([[c(y0), y0, z], e(i + 1), e(i)], "#dc9c31", { viento: 0.8, motas: 0.1 });
    }
  }
  return b.forma();
};
export const gavilla = () => new Barro(37).cono(0.05, 0.025, 0, 0.062, 9, "#e3ad42", { tapa: false, pie: 0.85, motas: 0.2 }).cono(0.028, 0.028, 0.058, 0.067, 9, "#b8743a", { tapa: false }).cono(0.025, 0.046, 0.068, 0.106, 9, "#eeb945", { tapa: false, viento: 0.2, motas: 0.2 }).cono(0.046, 0.014, 0.106, 0.142, 9, "#f8d067", { arriba: "#ffe28a", viento: 0.25, motas: 0.24 }).forma();
/** Una mata de hierba. */
export const mata = () => {
  const b = new Barro(38);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), w = 0.006;
    b.cara([[x * 0.008 - z * w, 0, z * 0.008 + x * w], [x * 0.008 + z * w, 0, z * 0.008 - x * w], [x * 0.032, 0.05 + (i % 3) * 0.012, z * 0.032]], "#ffffff", { viento: 0.7 }, [0.5, 0.5, 1.1], [[x, 0.9, z], [x, 0.9, z], [x, 0.9, z]]);
    b.cara([[x * 0.008 + z * w, 0, z * 0.008 - x * w], [x * 0.008 - z * w, 0, z * 0.008 + x * w], [x * 0.032, 0.05 + (i % 3) * 0.012, z * 0.032]], "#ffffff", { viento: 0.7 }, [0.5, 0.5, 1], [[-x, 0.9, -z], [-x, 0.9, -z], [-x, 0.9, -z]]);
  }
  return b.forma();
};
/** Una flor de cinco pétalos, mirando al cielo (Isaías 35:1). */
export const flor = () => {
  const b = new Barro(39).cono(0.003, 0.002, 0, 0.034, 3, "#4f8a3c", { tapa: false, tipo: 3, viento: 0.4 });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, e = (g: number, r: number, y: number) => [Math.sin(g) * r, y, Math.cos(g) * r]; b.cara([e(a, 0.002, 0.034), e(a - 0.5, 0.02, 0.038), e(a, 0.03, 0.04), e(a + 0.5, 0.02, 0.038)], "#ffffff", { viento: 0.5 }); }
  return b.bola(0.007, 0, 0.037, 0, "#ffe28a", { fino: 0, tipo: 3, viento: 0.5 }).forma();
};
/** El agua de la fuente. */
export const ESTANQUE: P2 = [0, -0.13];
export const charco = () => {
  const g = new BufferGeometry(), n = 28, p: number[] = [], u: number[] = [];
  for (let i = 0; i < n; i++) for (const [a, r] of [[0, 0], [i, 1], [i + 1, 1]]) { const g0 = (a / n) * Math.PI * 2; p.push(Math.sin(g0) * 0.232 * r, 0, Math.cos(g0) * 0.155 * r); u.push(r, a / n); }
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(u), 2));
  g.computeVertexNormals();
  return g;
};

// ---------------------------------------------------------------- las casas
const PARED = "#f3e6c9", PRETIL = "#fbf1d9", MADERA = "#6d4423", VENTANA = "#4a2c16";
/** Una casa de techo plano, como las de Judá, con su escalera por fuera. Su toldo va aparte (`toldo`), del color de la familia. */
function hogar(b: Barro, d: Donde, { w = 0.25, h = 0.15, f = 0.19, escalera = true } = {}) {
  b.en(d).bloque(w, h, f, PARED, { c: 0.004, pie: 0.7, arriba: "#e7d3a8" });
  // el pretil
  for (const [x, z, a, l] of [[0, f / 2 - 0.009, w, 0.018], [0, -f / 2 + 0.009, w, 0.018], [-w / 2 + 0.009, 0, 0.018, f - 0.036], [w / 2 - 0.009, 0, 0.018, f - 0.036]]) b.bloque(a, 0.026, l, PRETIL, { x, y: h - 0.004, z, c: 0.004, pie: 0.9 });
  // la puerta y las ventanas
  const zf = f / 2 + 0.0015;
  b.cara([[-0.064, 0, zf], [-0.016, 0, zf], [-0.016, 0.078, zf], [-0.026, 0.092, zf], [-0.054, 0.092, zf], [-0.064, 0.078, zf]], "#4b2c14", { motas: 0 }).cara([[-0.057, 0, zf + 0.001], [-0.023, 0, zf + 0.001], [-0.023, 0.076, zf + 0.001], [-0.04, 0.086, zf + 0.001], [-0.057, 0.076, zf + 0.001]], "#8a5a2e", { motas: 0 });
  b.cara([[0.03, 0.066, zf], [0.062, 0.066, zf], [0.062, 0.108, zf], [0.03, 0.108, zf]], VENTANA, { tipo: 2, motas: 0 });
  const xr = w / 2 + 0.0015;
  b.cara([[xr, 0.072, 0.01], [xr, 0.072, -0.022], [xr, 0.11, -0.022], [xr, 0.11, 0.01]], VENTANA, { tipo: 2, motas: 0 }).cara([[-xr, 0.072, -0.03], [-xr, 0.072, 0.004], [-xr, 0.11, 0.004], [-xr, 0.11, -0.03]], VENTANA, { tipo: 2, motas: 0 });
  if (escalera) for (let i = 0; i < 4; i++) b.bloque(0.03, 0.028 + i * 0.031, 0.036, "#e2cfa6", { x: w / 2 + 0.015, z: f / 2 - 0.02 - i * 0.036, c: 0.003 });
}
/** El toldo: cuatro palos bajos y la tela, con rayas claras (`uv.x` 3). Lo demás toma el color de la familia. */
function toldo(b: Barro, d: Donde, { w = 0.2, f = 0.15, h = 0.15 } = {}) {
  b.en(d);
  const y = h + 0.062, x0 = -w / 2, n = 6, comba = (u: number, v: number) => y - 0.016 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI) + (0.5 - v) * 0.03;
  for (const [x, z] of [[x0, f / 2], [-x0, f / 2], [x0, -f / 2], [-x0, -f / 2]]) b.bloque(0.009, 0.062, 0.009, MADERA, { x, y: h, z, c: 0, tipo: 3 });
  const e = (i: number, j: number) => [x0 + (w * i) / n, comba(i / n, j / 3), -f / 2 + (f * j) / 3];
  for (let i = 0; i < n; i++) {
    const raya = i % 3 === 1, t = { tipo: raya ? 3 : 0, viento: 0.12, motas: 0.02 }, c = raya ? "#fff3d6" : "#ffffff", a = e(i, 3), q = e(i + 1, 3), g = e(i, 0), r = e(i + 1, 0);
    for (let j = 0; j < 3; j++) b.cara([e(i, j), e(i, j + 1), e(i + 1, j + 1), e(i + 1, j)], c, t);
    // el fleco de adelante
    b.cara([a, [a[0], a[1] - 0.02, a[2] + 0.004], [(a[0] + q[0]) / 2, a[1] - 0.03, a[2] + 0.004], [q[0], q[1] - 0.02, q[2] + 0.004], q], c, t, [0.86, 0.78, 0.74, 0.78, 0.86]);
    b.cara([r, [r[0], r[1] - 0.018, r[2]], [g[0], g[1] - 0.018, g[2]], g], c, t, [0.7, 0.6, 0.6, 0.7]);
  }
  for (const s of [0, n]) { const a = e(s, 0), q = e(s, 3), o = [[...a], [a[0], a[1] - 0.016, a[2]], [q[0], q[1] - 0.018, q[2]], [...q]]; b.cara(s ? o.reverse() : o, "#ffffff", { viento: 0.12, motas: 0.02 }, [0.8, 0.7, 0.7, 0.8]); }
}
const CASA: Donde = { x: -0.012, z: 0 }, ALDEA: [Donde, { w: number; h: number; f: number; escalera: boolean }][] = [
  [{ x: 0.11, z: -0.105, giro: -0.12 }, { w: 0.19, h: 0.165, f: 0.14, escalera: false }], [{ x: -0.115, z: -0.085, giro: 0.1 }, { w: 0.19, h: 0.14, f: 0.15, escalera: false }], [{ x: -0.005, z: 0.06, giro: 0.02 }, { w: 0.21, h: 0.13, f: 0.14, escalera: true }],
];
export const casa = () => { const b = new Barro(41); hogar(b, CASA); return b.en({ x: 0.09, z: 0.12 }).cono(0.016, 0.011, 0, 0.034, 7, "#b9693c", { arriba: "#5a2f18" }).forma(); };
export const casaToldo = () => { const b = new Barro(42); toldo(b, CASA); return b.forma(); };
/** Una aldea: tres casas y su pozo. */
const POZO: P2 = [0.168, 0.075];
export const aldea = () => {
  const b = new Barro(43);
  for (const [d, t] of ALDEA) hogar(b, d, t);
  return b.en({ x: POZO[0], z: POZO[1] }).cono(0.044, 0.042, 0, 0.042, 10, "#e9d9b4", { tapa: false, motas: 0.12 }).cono(0.042, 0.03, 0.042, 0.046, 10, "#fbf1da", { tapa: false }).cono(0.0301, 0.03, 0.02, 0.03, 10, "#2f86ae", { arriba: "#3aa0cc", motas: 0 }).forma();
};
export const aldeaToldo = () => { const b = new Barro(44); for (const [d, { w, h, f }] of ALDEA) toldo(b, d, { w: w - 0.04, h, f: f - 0.03 }); return b.forma(); };

// ---------------------------------------------------------------- el pueblo de cada región
const ADOBE = "#d79d6d", ADOBE2 = "#b47a4e";
/** El pueblo caído: la puerta rota, las casas sin techo y la tierra que los fue cubriendo. Se reconoce aunque su losa siga cubierta. */
export const puebloCaido = () => {
  const b = new Barro(45), viga = (x: number, y: number, z: number, ladea: number, giro = 0) => b.en({ x, y, z, ladea, giro }).cono(0.011, 0.009, 0, 0.13, 5, MADERA, { motas: 0.1 });
  b.en().bola(0.36, 0, -0.082, 0.02, "#a98660", { achata: 0.36, terron: 0.14, fino: 2, abajo: 0.7 });
  // dos casas abiertas al cielo: cada pared, de otro alto
  for (const [x, z, giro, alturas] of [[-0.235, -0.02, 0.12, [0.15, 0.09, 0.17, 0.12]], [0.24, -0.03, -0.14, [0.1, 0.16, 0.13, 0.17]]] as [number, number, number, number[]][]) {
    b.en({ x, z, giro });
    b.bloque(0.085, alturas[0], 0.03, ADOBE, { x: -0.05, z: 0.075, c: 0.006, arriba: "#f0c79d" }).bloque(0.04, alturas[1], 0.03, ADOBE, { x: 0.07, z: 0.075, c: 0.006, arriba: "#f0c79d" }).bloque(0.17, alturas[2], 0.03, ADOBE2, { z: -0.07, c: 0.006, arriba: "#f0c79d" });
    b.bloque(0.03, alturas[3], 0.12, ADOBE, { x: -0.085, z: 0.005, c: 0.006, arriba: "#f0c79d" }).bloque(0.03, alturas[1] * 0.8, 0.12, ADOBE, { x: 0.085, z: 0.005, c: 0.006, arriba: "#f0c79d" });
    b.cara([[-0.07, 0.03, 0.0915], [-0.035, 0.03, 0.0915], [-0.035, 0.085, 0.0915], [-0.07, 0.085, 0.0915]], VENTANA, { motas: 0 });
  }
  viga(-0.27, 0.08, 0.02, 0.5), viga(-0.19, 0.07, -0.02, -0.55, 0.6), viga(0.21, 0.08, 0.02, 0.45, -0.5), viga(0.29, 0.08, -0.02, -0.4);
  // la puerta: una jamba en pie con lo que queda del arco, y la otra a medias
  b.en({ z: 0.03 }).bloque(0.11, 0.13, 0.02, "#4b2c14", { c: 0, motas: 0 });
  b.en({ x: -0.1, z: 0.05 }).bloque(0.1, 0.25, 0.1, "#f0dfb8", { c: 0.008, pie: 0.66, arriba: "#fff4da" }).en({ x: -0.122, y: 0.248, z: 0.05 }).bloque(0.052, 0.036, 0.096, "#f6e8c8", { c: 0.006 });
  b.en({ x: 0.1, z: 0.05 }).bloque(0.1, 0.12, 0.1, "#e9d5aa", { c: 0.008, pie: 0.66, arriba: "#fff4da" }).en({ x: 0.118, y: 0.112, z: 0.05, ladea: 0.2 }).bloque(0.056, 0.05, 0.09, "#f6e8c8", { c: 0.006 });
  for (const [x, y, ladea] of [[-0.052, 0.212, 0.5], [-0.018, 0.244, 0.95]]) b.en({ x, y, z: 0.05, ladea: ladea - Math.PI / 2 }).bloque(0.046, 0.046, 0.09, "#fbeecf", { c: 0.006 });
  b.en({ x: 0.07, y: 0.03, z: 0.17, ladea: 0.12, giro: 0.3 }).bloque(0.13, 0.018, 0.06, "#8d5a30", { c: 0.003 });
  for (const [x, z, r] of [[-0.14, 0.16, 0.036], [-0.02, 0.19, 0.026], [0.19, 0.14, 0.032], [-0.3, 0.12, 0.024]]) b.en().bola(r, x, 0.022, z, "#ddc7a0", { achata: 0.7, terron: 0.34, abajo: 0.55 });
  return b.forma();
};
/** El mismo pueblo, otra vez en pie: la puerta entera y las casas con su techo. */
export const puebloAlzado = () => {
  const b = new Barro(46), cuarto = (x: number, z: number, w: number, h: number, f: number, giro: number) => {
    b.en({ x, z, giro }).bloque(w, h, f, PARED, { c: 0.004, pie: 0.7, arriba: "#e0b684" });
    for (const [px, pz, a, l] of [[0, f / 2 - 0.009, w, 0.018], [0, -f / 2 + 0.009, w, 0.018], [-w / 2 + 0.009, 0, 0.018, f - 0.036], [w / 2 - 0.009, 0, 0.018, f - 0.036]]) b.bloque(a, 0.024, l, ADOBE, { x: px, y: h - 0.004, z: pz, c: 0.004, arriba: "#f0c79d" });
    const zf = f / 2 + 0.0015;
    b.cara([[-0.045, 0, zf], [-0.008, 0, zf], [-0.008, 0.07, zf], [-0.045, 0.07, zf]], "#6d4423", { motas: 0 }).cara([[0.018, 0.058, zf], [0.046, 0.058, zf], [0.046, 0.094, zf], [0.018, 0.094, zf]], VENTANA, { tipo: 2, motas: 0 });
  };
  cuarto(-0.02, -0.15, 0.24, 0.17, 0.12, 0), cuarto(-0.245, -0.03, 0.16, 0.15, 0.15, 0.1), cuarto(0.25, -0.04, 0.15, 0.13, 0.15, -0.12);
  for (const s of [-1, 1]) {
    b.en({ x: s * 0.088, z: 0.06 }).bloque(0.076, 0.27, 0.085, "#f0e0bb", { c: 0.006, pie: 0.72 });
    for (const q of [-0.024, 0.024]) b.en({ x: s * 0.088 + q, y: 0.266, z: 0.06 }).bloque(0.026, 0.026, 0.085, "#fff4da", { c: 0.004 });
    // las hojas de la puerta, abiertas de par en par
    b.en({ x: s * 0.056, y: 0.004, z: 0.118, giro: s * 0.5 }).bloque(0.014, 0.15, 0.062, "#a66a38", { c: 0.002 });
  }
  b.en({ y: 0.168, z: 0.06 }).bloque(0.12, 0.09, 0.078, "#fbefd2", { c: 0.006 }).cara([[-0.05, -0.164, 0.03], [0.05, -0.164, 0.03], [0.05, 0, 0.03], [-0.05, 0, 0.03]], "#4b2c14", { motas: 0 });
  return b.forma();
};
/** El pendón de quien lo unió («alzad pendón a los pueblos», Isaías 62:10): un asta con su banderín de tres puntas. Lleva el color de la familia. */
export const pendon = () => {
  const b = new Barro(47).en({ y: 0.25, z: 0.06 }).cono(0.011, 0.008, 0, 0.33, 6, MADERA, { tipo: 3 }).bola(0.017, 0, 0.335, 0, "#f0b93a", { fino: 1, terron: 0, tipo: 3 }), n = 5, e = (i: number, s: number) => { const k = i / n; return [0.008 + k * 0.27, 0.235 + s * 0.085 * (1 - k), Math.sin(k * 5) * 0.022 * k]; };
  for (let i = 0; i < n; i++) b.cara(i < n - 1 ? [e(i, 1), e(i, -1), e(i + 1, -1), e(i + 1, 1)] : [e(i, 1), e(i, -1), e(n, 0)], "#ffffff", { viento: 0.1 + (i / n) * 0.9, motas: 0.02 });
  return b.forma();
};
/** Cuánto falta para unirlo: una tablilla de piedra (mide 1 de ancho: se estira) y, encima, una piedra por cada calzada del camino. */
export const tablilla = () => new Barro(48).bloque(1, 0.022, 0.118, "#fbefd2", { c: 0.006, pie: 0.6 }).forma();
export const piedrita = () => new Barro(49).cono(0.042, 0.034, 0, 0.022, 14, "#ffffff", { motas: 0, pie: 0.6 }).forma();
/** La luz que recorre un camino: una cinta que va por el medio de las calzadas (`trozos`, cortada en rayitas: por donde falta abrir). `l`, los lugares por los que pasa (del primero, solo la puerta); `en`, dónde está cada uno; `lado`, por cuál se pasa al siguiente. */
export function cinta(l: number[], en: (h: number) => P2, lado: (de: number, a: number) => number, ancho: number, trozos = false): BufferGeometry {
  const p: P2[] = [];
  l.slice(1).forEach((h, i) => {
    const sale = rama(lado(l[i], h), i ? NUDO : NUDO_CIUDAD), entra = rama(lado(h, l[i])), [x0, z0] = en(l[i]), [x, z] = en(h);
    for (let k = i ? 1 : 14; k <= 18; k++) { const [a, b] = sale(k / 18); p.push([x0 + a, z0 + b]); }
    for (let k = 17; k >= 0; k--) { const [a, b] = entra(k / 18); p.push([x + a, z + b]); }
  });
  const pos = new Float32Array((p.length - 1) * 18);
  const e = (i: number, s: number) => { const [ax, az] = p[Math.max(0, i - 1)], [bx, bz] = p[Math.min(p.length - 1, i + 1)], t = Math.hypot(bx - ax, bz - az) || 1; return [p[i][0] - ((bz - az) / t) * s * ancho, 0, p[i][1] + ((bx - ax) / t) * s * ancho]; };
  for (let i = 0; i < p.length - 1; i++) if (!trozos || i % 4 < 2) pos.set([...e(i, 1), ...e(i + 1, 1), ...e(i + 1, -1), ...e(i, 1), ...e(i + 1, -1), ...e(i, -1)], i * 18);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(pos, 3));
  return g;
}

// ---------------------------------------------------------------- las calzadas
type Tramo = { /** El lugar y dónde está. */ x: number; z: number; /** Quién la abrió (−1, las calles de Jerusalén). */ a: number; /** Hacia qué lados sale, y cuáles de esos se acaban de abrir. */ hacia: number[]; nuevas: number[]; /** ¿Se acaba de abrir la plazuela? */ estrena: boolean };
/** Hasta dónde llega la plazuela de cada nudo; en medio va el sello de quien abrió la calzada. */
const PLAZUELA = 0.118;
/** Las piedras de cada hilera, en dos maneras que se alternan: de un lado al otro. */
const HILERAS = [[[-0.048, -0.018], [-0.014, 0.017], [0.021, 0.048]], [[-0.048, -0.001], [0.003, 0.048]]];
/** El bordillo de cada familia, para quien no distingue bien los colores. Espiga, largo; racimo, una hilera sí y otra no; granada, corto; palmera, de dos en dos. */
const BORDILLOS = [[[[0, 1]], [[0, 1]]], [[[0, 1]], []], [[[0.1, 0.55]], [[0.1, 0.55]]], [[[0, 0.34], [0.5, 0.84]], [[0, 0.34], [0.5, 0.84]]]];
/**
 * La calzada de un lugar, piedra por piedra: el empedrado, el bordillo del color de quien la abrió y la plazuela. `nace` dice, en
 * segundos desde que se abrió, cuándo le toca caer a cada piedra (−1: ya estaba).
 */
export function calzada({ x, z, a, hacia, nuevas, estrena }: Tramo): BufferGeometry {
  const ciudad = a < 0, b = new Barro(51).en({ x, z }), nace: number[] = [], nudo = ciudad ? NUDO_CIUDAD : NUDO, color = ciudad ? "#c9a869" : FAMILIAS[a].color, y = ciudad ? 0.006 : 0.002, az = azarConSemilla(Math.round(x * 50 + z * 900 + 4000));
  const curvas = hacia.map((i) => rama(i, nudo)), puntos = curvas.map((c) => Array.from({ length: 24 }, (_, k) => c(k / 23)));
  /** ¿Queda fuera de la plazuela y sin pisar, a menos de `d`, a las otras calzadas que salen de ahí? */
  const libre = (p: P2[], j: number, d: number) => {
    const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length;
    return ciudad || (Math.hypot(cx - nudo[0], cz - nudo[1]) > PLAZUELA + 0.01 && puntos.every((l, k) => k === j || l.every(([px, pz]) => Math.hypot(px - cx, pz - cz) > (d || (k < j ? 0.05 : 0)))));
  };
  // una piedra baja, de lados inclinados; los que miran hacia atrás no se ven y no se hacen (`atras`: desde cuándo se cuentan así)
  const pon = (p: P2[], alto: number, tono: string, t: number, k = 1, atras = 0.25) => {
    if (p.reduce((s, [px, pz], i) => { const [qx, qz] = p[(i + 1) % p.length]; return s + px * qz - qx * pz; }, 0) > 0) p.reverse();
    const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length, m = 0.74, ar = p.map(([px, pz]) => [mezcla(cx, px, m), y + alto, mezcla(cz, pz, m)]), ab = p.map(([px, pz]) => [px, y - 0.004, pz]);
    b.cara(ar, tono, { motas: 0.1 * k });
    let n = (p.length - 2) * 3;
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length, dx = p[j][0] - p[i][0];
      if (dx > atras * Math.hypot(dx, p[j][1] - p[i][1])) b.cara([ar[i], ab[i], ab[j], ar[j]], tono, { motas: 0.06 * k }, [0.86, 0.5, 0.5, 0.86]), (n += 6);
    }
    while (n--) nace.push(t);
  };
  curvas.forEach((c, i) => {
    // en la ciudad solo se empiedra la entrada de cada puerta
    const de = ciudad ? 0.7 : 0.1, largo = ciudad ? 3 : 9, nueva = nuevas.includes(hacia[i]);
    const q = (t: number, u: number): P2 => { const [px, pz] = c(t), [ax, a0] = c(Math.max(0, t - 0.01)), [bx, b0] = c(Math.min(1, t + 0.01)), l = Math.hypot(bx - ax, b0 - a0) || 1; return [px - ((b0 - a0) / l) * u, pz + ((bx - ax) / l) * u]; };
    // el camino de tierra apisonada, que se ve entre piedra y piedra
    for (let j = 0; j < 7; j++) { const t0 = mezcla(de, 1, j / 7), t1 = mezcla(de, 1, (j + 1) / 7), e = (p: P2) => [p[0], y + 0.001, p[1]]; b.cara([e(q(t0, 0.062)), e(q(t1, 0.062)), e(q(t1, -0.062)), e(q(t0, -0.062))], "#8b6f46", { motas: 0 }); nace.push(-1, -1, -1, -1, -1, -1); }
    for (let j = 0; j < largo; j++) {
      const t0 = mezcla(de, 1, j / largo), t1 = mezcla(de, 1, (j + 0.91) / largo), n = nueva ? 0.08 + t0 * 0.42 + az() * 0.1 : -1;
      for (const [u0, u1] of HILERAS[j % 2]) { const p = [q(t0, u0), q(t1, u0), q(t1, u1), q(t0, u1)]; if (libre(p, i, 0)) pon(p, 0.012 + az() * 0.004, az() > 0.5 ? "#fbf0d4" : "#ead9b2", n); }
      for (const s of [-1, 1]) for (const [m, h] of ciudad ? [[0, 0.94]] : BORDILLOS[a][j % 2]) { const e = (k: number, u: number) => q(mezcla(t0, t1, k), s * u), p = [e(m, 0.051), e(h, 0.051), e(h, 0.08), e(m, 0.08)]; if (libre(p, i, 0.068)) pon(p, 0.02, color, n, 0.4, -0.2); }
    }
  });
  // la plazuela, redonda; alrededor lleva el color de la familia donde no sale ninguna calzada
  if (!ciudad)
    for (const [r, g, cuantas, tono] of [[0.07, 0.094, 12, "#f6e9ca"], [0.096, PLAZUELA, 18, color]] as const)
      for (let i = 0; i < cuantas; i++) {
        const e = (k: number, l: number): P2 => { const w = (k / cuantas) * Math.PI * 2; return [nudo[0] + Math.sin(w) * l, nudo[1] + Math.cos(w) * l]; }, [mx, mz] = e(i + 0.5, g);
        if (r < 0.09 || puntos.every((l) => l.every(([px, pz]) => Math.hypot(px - mx, pz - mz) > 0.056))) pon([e(i + 0.05, r), e(i + 0.05, g), e(i + 0.95, g), e(i + 0.95, r)], r < 0.09 ? 0.014 : 0.019, tono, estrena ? (i / cuantas) * 0.18 : -1, 0.6);
      }
  const g = b.forma();
  g.setAttribute("nace", new BufferAttribute(new Float32Array(nace), 1));
  return g;
}
