/**
 * El escenario: el monte del templo, los atrios, la casa de Jehová y cada lugar de servicio.
 * Cada lugar tiene dos versiones: abandonado (como lo dejó el rey Acaz, 2 Crónicas 29:6-7)
 * y restaurado. Todo se dibuja con figuras simples pintadas por vértice y unidas en pocas mallas.
 */
import * as THREE from "three";
import { C, GeoBuilder, conOndas, matteMat, matteMatPropio, shinyMat, shinyMatPropio } from "./builder";
import { compartido } from "./dibujantes";
import { Telas } from "./telas";
import { Follaje } from "./follaje";
import { casaDeLejos } from "../ciudad/casa-lejos";
import { albardilla, almohadon, bloque, bolitas, brocal, cesta, columna, lena, oveja, piedraSuelta, poner, puertaDeCedro, saco, vasija } from "../ciudad/piezas";
import {
  ruinaDeAdentro, ruinaDeLaEnsenanza, ruinaDeLaLenera, ruinaDeLaPrensa, ruinaDeLaPuerta, ruinaDeLasBasas, ruinaDeLasCamaras, ruinaDelAltar, ruinaDelCoro, ruinaDelHorno,
  ruinaDelIncienso, ruinaDelMar, ruinaDelPortico,
} from "./ruinas";
import { MATERIALES, capaDeColor, numeroDeCapa, suerteDe, tonoDe, type Capa } from "./pinturas";
import { CHOIR_FLOOR, COURT, GATE, LAVERS, OUTER, OUTER_GATE, POS, TEMPLE as T } from "../layout";
import type { StationId } from "../data";

// ---------------------------------------------------------------- utilidades
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rnd = mulberry32(715);
const rr = (a: number, b: number) => a + (b - a) * rnd();
/** Arma algo nuevo sin gastar el azar compartido: lo que se arma después queda igual que antes. */
function sinGastarAzar<X>(armar: () => X): X {
  const guardado = rnd;
  rnd = () => 0.5;
  try {
    return armar();
  } finally {
    rnd = guardado;
  }
}
function pick<X>(arr: readonly X[]): X {
  return arr[Math.floor(rnd() * arr.length)];
}
function vary(hex: string, amt = 0.06): THREE.Color {
  const c = new THREE.Color(hex);
  const k = 1 + (rnd() - 0.5) * 2 * amt;
  c.r = Math.min(1, c.r * k);
  c.g = Math.min(1, c.g * k);
  c.b = Math.min(1, c.b * k);
  return tonoDe(hex, c);
}

const fadeMatte = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true });
const fadeShiny = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: new THREE.Color("#7a5a20"), transparent: true });
export const fadeMaterials = [compartido(fadeMatte), compartido(fadeShiny)];

type MeshOpts = { cast?: boolean; receive?: boolean; fade?: boolean };
function addMeshes(parent: THREE.Object3D, m: GeoBuilder | null, s?: GeoBuilder | null, o: MeshOpts = {}): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  const mk = (b: GeoBuilder, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(b.build(), mat);
    mesh.castShadow = o.cast ?? true;
    mesh.receiveShadow = o.receive ?? true;
    parent.add(mesh);
    out.push(mesh);
  };
  if (m && !m.empty) mk(m, o.fade ? fadeMatte : matteMat());
  if (s && !s.empty) mk(s, o.fade ? fadeShiny : shinyMat());
  if (m && !m.follaje.vacio) parent.add(m.follaje.malla(o.cast ?? true));
  return out;
}

/** Rampa (cuña): baja en +z, alta en -z. */
function wedge(w: number, h: number, d: number): THREE.BufferGeometry {
  const x0 = -w / 2, x1 = w / 2, z0 = -d / 2, z1 = d / 2;
  const A = [x0, 0, z1], B = [x1, 0, z1], Cc = [x1, 0, z0], D = [x0, 0, z0], E = [x0, h, z0], F = [x1, h, z0];
  const tris = [A, B, F, A, F, E, D, E, F, D, F, Cc, A, E, D, B, Cc, F, A, D, Cc, A, Cc, B];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

/**
 * El enlosado (docs/guia-visual.md, sección 7): losas de piedra en hileras trabadas, de largos distintos (no una
 * cuadrícula de baño), cada una con su bisel (los bordes agarran la luz), su tono, una inclinación apenas distinta (con el
 * sol bajo cada losa brilla distinto) y la junta más sucia. `tono(x, z)` oscurece o aclara cada punto: la sombra junto a
 * los muros y el desgaste del camino. Las hileras van a lo largo del lado más largo.
 */
export function tiles(
  minX: number, minZ: number, maxX: number, maxZ: number, size: number, palette: string[], y: number, gap: number, jitter: number,
  tono?: (x: number, z: number) => number, capa?: Capa,
) {
  // el azar compartido avanza como antes, así lo que se arma después queda igual; las losas tienen su propio azar
  const nx = Math.max(1, Math.round((maxX - minX) / size));
  const nz = Math.max(1, Math.round((maxZ - minZ) / size));
  for (let i = 0; i < nx * nz * 2; i++) rnd();
  const az = mulberry32((Math.round(minX * 131 + minZ * 977 + maxX * 37 + maxZ * 613 + size * 1009 + y * 7919) | 0) + 1);
  const porX = maxX - minX >= maxZ - minZ;
  const [u0, u1, v0, v1] = porX ? [minX, maxX, minZ, maxZ] : [minZ, maxZ, minX, maxX];
  const pos: number[] = [], nor: number[] = [], col: number[] = [], mat: number[] = [];
  const c = new THREE.Color();
  // la pintura de cada losa: otro pedazo de la misma piedra, a lo largo o a lo ancho (depende solo de su lugar)
  // las losas son de piedra labrada (o de oro, en la casa): nunca de tierra ni de revoque, aunque el color se le parezca
  const materiales = palette.map((q): Capa => capa ?? (capaDeColor(q) === "metal" ? "metal" : "sillar"));
  let pinta = { num: 0, mu: 1, mv: 1, du: 0, dv: 0, girada: false };
  const alto = y + 0.01, bajo = y - 0.016;
  const bisel = Math.min(0.055, size * 0.05);
  // un punto (u, alto, v) en el mundo
  const P = (u: number, h: number, v: number) => (porX ? [u, h, v] : [v, h, u]);
  const cara = (pts: number[][], n: number[] | null, cols: number[]) => {
    const [a, b, cc, d] = pts;
    // la normal de la cara (o la que se le da) y el orden para que mire hacia arriba
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [cc[0] - a[0], cc[1] - a[1], cc[2] - a[2]];
    let fn = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const orden = fn[1] < 0 ? [0, 3, 2, 0, 2, 1] : [0, 1, 2, 0, 2, 3];
    if (fn[1] < 0) fn = fn.map((q) => -q);
    const l = Math.hypot(fn[0], fn[1], fn[2]) || 1;
    const nn = n ?? fn.map((q) => q / l);
    for (const i of orden) {
      pos.push(...[a, b, cc, d][i]);
      nor.push(...nn);
      const k = cols[i] * (tono ? tono([a, b, cc, d][i][0], [a, b, cc, d][i][2]) : 1);
      col.push(c.r * k, c.g * k, c.b * k);
      const [px, , pz] = [a, b, cc, d][i];
      mat.push((pinta.girada ? pz : px) / pinta.mu + pinta.du, (pinta.girada ? px : pz) / pinta.mv + pinta.dv, pinta.num);
    }
  };
  const losa = (ua: number, va: number, ub: number, vb: number) => {
    const xa = ua + gap, xb = ub - gap, za = va + gap, zb = vb - gap;
    if (xb - xa < bisel * 2.5 || zb - za < bisel * 2.5) return;
    const cual = Math.floor(az() * palette.length), suerte = suerteDe(xa, y, za);
    c.set(palette[cual]);
    const suya = materiales[cual], m = MATERIALES[suya];
    pinta = { num: numeroDeCapa(suya), mu: m.m[0], mv: m.m[1], du: suerte * 7.13, dv: suerte * 3.77, girada: "veta" in m ? !porX : suerte > 0.5 };
    const r = az();
    // algunas losas más gastadas y otras repuestas (más claras)
    const f = (1 + (az() - 0.5) * jitter * 1.8) * (r < 0.08 ? 0.88 : r > 0.95 ? 1.06 : 1);
    const ia = xa + bisel, ib = xb - bisel, ja = za + bisel, jb = zb - bisel;
    // la cara de arriba, apenas inclinada
    const tu = (az() - 0.5) * 0.07, tv = (az() - 0.5) * 0.07;
    const tn = porX ? [tu, 1, tv] : [tv, 1, tu];
    const tl = Math.hypot(tn[0], tn[1], tn[2]);
    cara([P(ia, alto, ja), P(ib, alto, ja), P(ib, alto, jb), P(ia, alto, jb)], tn.map((q) => q / tl), [f, f, f, f]);
    // los cuatro biseles: abajo, en la junta, más oscuros
    const o = f * 0.86;
    cara([P(xa, bajo, za), P(xb, bajo, za), P(ib, alto, ja), P(ia, alto, ja)], null, [o, o, f, f]);
    cara([P(ib, alto, jb), P(ia, alto, jb), P(xa, bajo, zb), P(xb, bajo, zb)], null, [f, f, o, o]);
    cara([P(xa, bajo, za), P(ia, alto, ja), P(ia, alto, jb), P(xa, bajo, zb)], null, [o, f, f, o]);
    cara([P(ib, alto, ja), P(xb, bajo, za), P(xb, bajo, zb), P(ib, alto, jb)], null, [f, o, o, f]);
  };
  // las hileras (de ancho apenas distinto) y en cada una losas de largo distinto: las juntas no se alinean
  let v = v0;
  while (v < v1 - 1e-6) {
    let w = size * (0.8 + az() * 0.4);
    if (v1 - (v + w) < size * 0.45) w = v1 - v;
    let u = u0;
    let primera = true;
    while (u < u1 - 1e-6) {
      let l = size * (primera ? 0.45 + az() * 1.3 : 0.95 + az() * 1.05);
      primera = false;
      if (u1 - (u + l) < size * 0.5) l = u1 - u;
      losa(u, v, u + l, v + w);
      u += l;
    }
    v += w;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute("aMat", new THREE.Float32BufferAttribute(mat, 3));
  return g;
}

/**
 * Un piso liso (la tierra apisonada, el yeso del terrado) con su tono: la cara de arriba en cuadritos de `paso`, con
 * manchas suaves (la tierra pisada nunca es pareja) y la sombra junto a los muros que da `tono(x, z)`. El color puede
 * cambiar de un punto a otro (el campo que pasa al camino, en el huerto). Con `solo`, van nada más los cuadritos que diga.
 */
export function pisoConTono(
  minX: number, minZ: number, maxX: number, maxZ: number, color: string | ((x: number, z: number) => THREE.Color), y: number, paso: number,
  tono?: (x: number, z: number) => number, solo?: (x: number, z: number) => boolean,
) {
  const nx = Math.max(1, Math.round((maxX - minX) / paso)), nz = Math.max(1, Math.round((maxZ - minZ) / paso));
  const sx = (maxX - minX) / nx, sz = (maxZ - minZ) / nz;
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  const fijo = typeof color === "string" ? new THREE.Color(color) : null;
  // las manchas: dos ondas cruzadas (sin azar, así no cambia lo que se arma después)
  const k = (x: number, z: number) => (1 + Math.sin(x * 2.3 + z * 1.1) * 0.025 + Math.sin(x * 0.9 - z * 3.1 + 1.7) * 0.02) * (tono ? tono(x, z) : 1);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x0 = minX + i * sx, x1 = x0 + sx, z0 = minZ + j * sz, z1 = z0 + sz;
      if (solo && !solo((x0 + x1) / 2, (z0 + z1) / 2)) continue;
      for (const [x, z] of [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]]) {
        pos.push(x, y, z);
        nor.push(0, 1, 0);
        const f = k(x, z);
        const c = fijo ?? (color as (x: number, z: number) => THREE.Color)(x, z);
        col.push(c.r * f, c.g * f, c.b * f);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return g;
}

export type Course = { h: number; color: string; len: number; inset?: number };
/** Muro de sillares: hileras de bloques con juntas alternadas. Corre a lo largo de x o de z. */
export function blockWall(b: GeoBuilder, axis: "x" | "z", from: number, to: number, at: number, thick: number, courses: Course[], y0 = 0) {
  const L = to - from;
  let y = y0;
  courses.forEach((c, ci) => {
    const nBlocks = Math.max(1, Math.round(L / c.len));
    const bl = L / nBlocks;
    const off = ci % 2 ? bl / 2 : 0;
    const th = thick - (c.inset || 0);
    let s = from;
    const cuts: number[] = [from];
    for (let i = 0; i < nBlocks; i++) {
      const e = from + off + bl * (i + 1);
      if (e < to - 0.05) cuts.push(e);
    }
    cuts.push(to);
    for (let i = 0; i < cuts.length - 1; i++) {
      s = cuts[i];
      const e = cuts[i + 1];
      const len = e - s - 0.035;
      if (len <= 0.02) continue;
      const mid = (s + e) / 2;
      const col = vary(c.color, 0.07);
      if (axis === "x") b.box(len, c.h - 0.035, th, col, { x: mid, y: y + c.h / 2, z: at });
      else b.box(th, c.h - 0.035, len, col, { x: at, y: y + c.h / 2, z: mid });
    }
    // junta: el núcleo, un poco más delgado y más corto (si llega hasta la punta, tapa la cara de la última piedra)
    if (axis === "x") b.box(L - 0.07, c.h, th - 0.05, C.junta, { x: (from + to) / 2, y: y + c.h / 2, z: at });
    else b.box(th - 0.05, c.h, L - 0.07, C.junta, { x: at, y: y + c.h / 2, z: (from + to) / 2 });
    y += c.h;
  });
  return y;
}

/** Muro del atrio: tres hileras de piedras labradas y una de vigas de cedro (1 Reyes 6:36). */
function courtWall(b: GeoBuilder, axis: "x" | "z", from: number, to: number, at: number, thick: number, low = false) {
  const stone = low ? [0.55, 0.55] : [0.78, 0.78, 0.78];
  const courses: Course[] = stone.map((h, i) => ({ h, color: i === 0 ? C.piedraOsc : C.piedra, len: 1.5 }));
  courses.push({ h: 0.3, color: C.cedro, len: 3.2, inset: 0.06 });
  const top = blockWall(b, axis, from, to, at, thick, courses);
  // remate
  if (axis === "x") albardilla(b, from, at, to, at, top, thick + 0.08, 0.11, C.piedraClara, { largo: 1.15 });
  else albardilla(b, at, from, at, to, top, thick + 0.08, 0.11, C.piedraClara, { largo: 1.15 });
  return top + 0.1;
}

export function jar(b: GeoBuilder, x: number, y: number, z: number, s = 1, color: string = "#b27350") {
  const k = s * 0.86;
  vasija(b, s >= 1.2 ? "tinaja" : "cantaro", { x, y, z, sx: k, sy: k, sz: k }, { color: vary(color, 0.08) });
}

// ---------------------------------------------------------------- tipos públicos
export type StationVisual = {
  built: THREE.Group;
  ruin: THREE.Group;
  anchors: Record<string, THREE.Vector3>;
  parts: Record<string, THREE.Object3D>;
};

export type SkyUniforms = {
  top: { value: THREE.Color };
  horizon: { value: THREE.Color };
  sunDir: { value: THREE.Vector3 };
  sunColor: { value: THREE.Color };
  night: { value: number };
  /** Lo que se han corrido las nubes con el viento, y cuánto tapan el cielo (1, lloviendo). */
  deriva: { value: number };
  cubierto: { value: number };
};

export type WorldVisual = {
  root: THREE.Group;
  fadeMeshes: THREE.Mesh[];
  /** El techo de la casa de Jehová: se aclara al entrar pero sigue dando sombra (la penumbra del Lugar Santo). */
  techoMeshes: THREE.Mesh[];
  stations: Record<StationId, StationVisual>;
  gateDoors: THREE.Object3D[];
  /** El material de esas hojas: cerradas, se aclaran cuando tapan a quien juega. */
  gateMateriales: THREE.Material[];
  holyDoors: THREE.Object3D[];
  /** Lo que queda delante de la cámara cuando el jugador está adentro: las dos columnas y las hojas de la puerta. */
  alFrente: THREE.Object3D[];
  veil: { left: THREE.Object3D; right: THREE.Object3D; tear: THREE.Mesh };
  holiest: THREE.Group;
  holiestRoof: THREE.Mesh;
  holiestLightPos: THREE.Vector3;
  water: THREE.Mesh;
  torches: THREE.Vector3[];
  sky: THREE.Mesh;
  skyUniforms: SkyUniforms;
  stars: THREE.Points;
  heaps: THREE.Object3D[];
  ovenGlow: THREE.Mesh;
  millstone: THREE.Object3D;
  pillarLabels: { jaquin: THREE.Vector3; boaz: THREE.Vector3 };
  /** Adornos que se ganan con las jornadas (ocultos hasta entonces). */
  adornos: Record<string, THREE.Group>;
  braseros: THREE.Vector3[];
};

// ---------------------------------------------------------------- terreno y ciudad
function groundHeight(x: number, z: number): number {
  const minX = COURT.minX - COURT.wall - 0.6, maxX = OUTER.maxX + 1.4, maxZ = COURT.maxZ + COURT.wall + 0.6;
  const dx = Math.max(0, minX - x, x - maxX);
  const dz = Math.max(0, Math.abs(z) - maxZ);
  const d = Math.hypot(dx, dz);
  if (d === 0) return -3.4;
  let h = -3.2 - d * 0.1 + Math.sin(x * 0.11) * Math.cos(z * 0.13) * 0.8;
  // valle del Cedrón (al oriente) y monte de los Olivos
  h -= 7 * Math.exp(-((x - 54) ** 2) / 90);
  h += 16 * THREE.MathUtils.smoothstep(x, 60, 115);
  // la ciudad de David baja hacia el sur
  if (z > 0) h -= z * 0.03;
  return h;
}

function buildTerrain(root: THREE.Group) {
  const geo = new THREE.PlaneGeometry(320, 300, 96, 90);
  geo.rotateX(-Math.PI / 2);
  geo.translate(18, 0, 0);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  const dry = new THREE.Color("#c0a783"), grass = new THREE.Color("#7f8f4a"), olive = new THREE.Color("#6b7d45"), rock = new THREE.Color("#a89678");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const h = groundHeight(x, z);
    p.setY(i, h);
    const n = Math.sin(x * 0.37 + z * 0.21) * 0.5 + Math.cos(x * 0.13 - z * 0.29) * 0.5;
    c.copy(dry).lerp(grass, THREE.MathUtils.clamp(0.35 + n * 0.35, 0, 1));
    if (x > 62) c.lerp(olive, 0.6);
    if (h < -9) c.lerp(rock, 0.4);
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, matteMat());
  mesh.receiveShadow = true;
  root.add(mesh);

  // muro de contención del monte (la plataforma)
  const b = new GeoBuilder();
  const minX = COURT.minX - COURT.wall - 0.5, maxX = OUTER.maxX + 1.3, maxZ = COURT.maxZ + COURT.wall + 0.5;
  const depth = 6;
  blockWall(b, "x", minX, maxX, -maxZ, 0.8, Array.from({ length: 6 }, (_, i) => ({ h: depth / 6, color: i % 2 ? C.piedraOsc : C.piedra, len: 2.2 })), -depth);
  blockWall(b, "x", minX, maxX, maxZ, 0.8, Array.from({ length: 6 }, (_, i) => ({ h: depth / 6, color: i % 2 ? C.piedraOsc : C.piedra, len: 2.2 })), -depth);
  blockWall(b, "z", -maxZ, maxZ, minX, 0.8, Array.from({ length: 6 }, (_, i) => ({ h: depth / 6, color: i % 2 ? C.piedraOsc : C.piedra, len: 2.2 })), -depth);
  blockWall(b, "z", -maxZ, maxZ, maxX, 0.8, Array.from({ length: 6 }, (_, i) => ({ h: depth / 6, color: i % 2 ? C.piedraOsc : C.piedra, len: 2.2 })), -depth);
  // relleno de la plataforma entre el atrio exterior y el borde
  b.box(maxX - minX, 0.2, 2 * maxZ, C.piedraOsc, { x: (minX + maxX) / 2, y: -0.12, z: 0 });
  // escalinata de subida al monte, frente a la puerta oriental
  for (let i = 0; i < 9; i++) b.box(1.0, 0.36, 5.4 - i * 0.05, vary(C.piedra, 0.05), { x: maxX + 0.5 + i * 0.95, y: -0.18 - i * 0.36, z: 0 });
  addMeshes(root, b, null, { cast: false });

  // la ciudad: casas de techo plano en las laderas
  const city = new GeoBuilder();
  const placeHouse = (x: number, z: number, i: number) => {
    const w = rr(2.2, 4.4), d = rr(2.2, 4.2), h = rr(2.2, 3.8);
    // (el azar compartido avanza como siempre: así lo que se arma después queda en su lugar)
    for (let k = 0; k < 5; k++) rnd();
    if (rnd() < 0.7) rnd();
    if (rnd() < 0.35) for (let k = 0; k < 5; k++) rnd();
    casaDeLejos(city, { x, y: groundHeight(x, z) - 0.3, z }, w, d, h, { piedra: i % 3 === 0, semilla: 9100 + i, puertaX: ((i % 7) / 7 - 0.4) * w * 0.5 });
  };
  for (let i = 0; i < 170; i++) {
    const side = rnd();
    let x: number, z: number;
    if (side < 0.45) {
      x = rr(-58, 44);
      z = rr(20, 72);
    } else if (side < 0.75) {
      x = rr(-58, 40);
      z = -rr(20, 64);
    } else {
      x = -rr(24, 70);
      z = rr(-18, 18);
    }
    placeHouse(x, z, i);
  }
  for (const q of city.zonas(45)) addMeshes(root, q, null, { cast: false });

  // árboles: olivos en el monte de los Olivos y palmeras en la ciudad
  const trees = new GeoBuilder();
  for (let i = 0; i < 150; i++) {
    const x = rr(64, 120), z = rr(-70, 70);
    oliveTree(trees, x, groundHeight(x, z), z, rr(0.9, 1.4));
  }
  for (let i = 0; i < 40; i++) {
    const x = rr(-55, 45), z = (rnd() < 0.5 ? 1 : -1) * rr(18, 60);
    if (rnd() < 0.5) palmTree(trees, x, groundHeight(x, z), z, rr(0.8, 1.2));
    else oliveTree(trees, x, groundHeight(x, z), z, rr(0.8, 1.2));
  }
  for (const q of trees.zonas(55)) addMeshes(root, q, null, { cast: false });

  // montañas lejanas
  const hills = new GeoBuilder();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rr(-0.1, 0.1);
    const r = rr(170, 210);
    hills.add(new THREE.IcosahedronGeometry(1, 1), vary("#8f9467", 0.1), { x: Math.cos(a) * r + 20, y: -12, z: Math.sin(a) * r, sx: rr(30, 55), sy: rr(14, 30), sz: rr(25, 45) });
  }
  addMeshes(root, hills, null, { cast: false, receive: false });
}

/** Un tronco viejo y torcido: tramos que se corren de un lado al otro, anchos en la raíz, con dos ramas que se abren arriba. */
export function tronco(b: GeoBuilder, x: number, y: number, z: number, alto: number, r: number, tuerce = 0) {
  const a0 = suerteDe(x, y, z) * Math.PI * 2, n = 4;
  let px = x, pz = z;
  for (let k = 0; k < n; k++) {
    const t = k / n, paso = alto / n;
    const nx = x + Math.cos(a0 + k * 1.7) * r * 0.55 - tuerce * alto * (t + 1 / n) * 0.8, nz = z + Math.sin(a0 + k * 1.7) * r * 0.55;
    const l = Math.hypot(nx - px, paso, nz - pz);
    const ra = r * (k === 0 ? 1.5 : 1.02 - t * 0.35), rb = r * (1.02 - (t + 1 / n) * 0.35);
    b.cyl(rb, ra, l * 1.06, "#6e5a43", { x: (px + nx) / 2, y: y + paso * (k + 0.5), z: (pz + nz) / 2, rz: -Math.atan2(nx - px, paso), rx: Math.atan2(nz - pz, paso) }, 7, true);
    px = nx;
    pz = nz;
  }
  for (const s of [-1, 1]) b.cyl(r * 0.3, r * 0.6, alto * 0.55, "#6e5a43", { x: px + Math.cos(a0) * s * r * 1.3, y: y + alto * 1.12, z: pz + Math.sin(a0) * s * r * 1.3, rz: -Math.cos(a0) * s * 0.6, rx: Math.sin(a0) * s * 0.6 }, 5, true);
}

export function oliveTree(b: GeoBuilder, x: number, y: number, z: number, s: number) {
  tronco(b, x, y, z, 1.25 * s, 0.17 * s, rr(-0.15, 0.15));
  for (let k = 0; k < 3; k++)
    b.hojas("olivo", 0.6 * s, vary("#7b8a5c", 0.1), { x: x + rr(-0.4, 0.4) * s, y: y + (1.2 + rr(0, 0.4)) * s, z: z + rr(-0.4, 0.4) * s, sy: 0.7 });
}

export function palmTree(b: GeoBuilder, x: number, y: number, z: number, s: number) {
  const lean = rr(-0.18, 0.18);
  for (let k = 0; k < 6; k++) b.cyl(0.11 * s, 0.13 * s, 0.6 * s, k % 2 ? "#8a6d4a" : "#7a5f3f", { x: x + lean * k * 0.6 * s, y: y + (0.3 + k * 0.58) * s, z, rz: -lean }, 7);
  const tx = x + lean * 6 * 0.6 * s, ty = y + 3.6 * s;
  // (el azar compartido avanza como antes: un color por cada hoja de las de siempre)
  const verdes = Array.from({ length: 8 }, () => vary(C.hoja, 0.12));
  b.follaje.corona([tx, ty, z], 1.75 * s, 13, { tinte: Follaje.tinte("palma", verdes[0]) });
  b.sphere(0.16 * s, "#6b4a2b", { x: tx, y: ty, z }, 6, 4);
  // los racimos de dátiles, bajo la corona
  for (let k = 0; k < 3; k++) b.con("liso").sphere(0.1 * s, "#a8642c", { x: tx + Math.cos(k * 2.2) * 0.24 * s, y: ty - 0.24 * s, z: z + Math.sin(k * 2.2) * 0.24 * s, sy: 1.7 }, 6, 5).con(null);
}

// ---------------------------------------------------------------- atrios, muros y puertas
/** Cuánto oscurece un muro el piso a esta distancia (la sombra de rincón, docs/guia-visual.md, sección 3). */
function sombraDeMuro(d: number, alcance = 1.1, fuerza = 0.26) {
  if (d >= alcance) return 1;
  const s = 1 - Math.max(0, d) / alcance;
  return 1 - fuerza * s * s;
}

/** La distancia de un punto a un rectángulo (cero adentro). */
function aRect(x: number, z: number, x0: number, z0: number, x1: number, z1: number) {
  return Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1));
}

/**
 * El tono del piso de los atrios: la sombra junto a los muros (no en las puertas) y junto a la casa de Jehová, y el
 * camino gastado de la puerta del gran atrio hasta las gradas del pórtico y alrededor del altar (la piedra pisada se
 * pule y se aclara).
 */
function tonoAtrios(x: number, z: number): number {
  let k = 1;
  if (x <= COURT.maxX) {
    const lados = [x - COURT.minX, z - COURT.minZ, COURT.maxZ - z];
    if (Math.abs(z) > GATE.halfWidth) lados.push(COURT.maxX - x);
    k *= sombraDeMuro(Math.min(...lados));
    k *= sombraDeMuro(aRect(x, z, T.backX - T.wall - 0.4, -(T.halfW + T.wall + T.annex) - 0.1, T.porchX, T.halfW + T.wall + T.annex + 0.1), 0.9, 0.22);
  } else if (x >= OUTER.minX) {
    const lados = [z - OUTER.minZ, OUTER.maxZ - z];
    if (Math.abs(z) > GATE.halfWidth) lados.push(x - OUTER.minX);
    if (Math.abs(z) > OUTER_GATE.halfWidth) lados.push(OUTER.maxX - x);
    k *= sombraDeMuro(Math.min(...lados));
  } else k *= sombraDeMuro(GATE.halfWidth - Math.abs(z), 0.8, 0.2);
  // el camino gastado
  const camino = x > T.stepsX ? 1 - THREE.MathUtils.smoothstep(Math.abs(z), 1.2, 2.2) : 0;
  const altar = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - POS.altar[0], z - POS.altar[1]), 3, 4.6);
  return k * (1 + 0.055 * Math.max(camino, altar * 0.8));
}

/** El cuerpo de una torre de `w` × `d`: hileras de sillares trabadas en las esquinas (en una hilada mandan unas caras y en la que sigue, las otras). */
function torreDeSillares(m: GeoBuilder, x: number, z: number, w: number, d: number, alto: number, hiladas: number) {
  const h = alto / hiladas, g = Math.min(0.4, w * 0.3, d * 0.3);
  poner(m, { x, z }, (b) => {
    b.box(w - 0.05, alto - 0.02, d - 0.05, C.junta, { y: alto / 2 });
    for (let k = 0; k < hiladas; k++)
      for (const lado of [0, 1]) {
        const cara = lado ? d : w, hondo = lado ? w : d, largo = k % 2 === lado ? cara : cara - g * 2, n = Math.max(1, Math.round(largo / 0.82));
        for (const q of [-1, 1])
          for (let i = 0; i < n; i++) {
            const u = -largo / 2 + ((i + 0.5) * largo) / n, v = q * (hondo / 2 - g / 2), c = piedraSuelta(k ? C.piedra : C.piedraOsc, suerteDe(i + q, k, x), suerteDe(k, z, i + lado));
            b.con("sillar").box(lado ? g : largo / n - 0.018, h - 0.018, lado ? largo / n - 0.018 : g, c, { x: lado ? v : u, y: h * (k + 0.5), z: lado ? u : v });
          }
      }
    b.con(null);
  }, { cantos: 0.024 });
}

/** El remate de una torre de la puerta (`w` × `d`, desde la altura `y`): las cabezas de las vigas, la cornisa, el piso de arriba, el pretil y (con `almenas`) sus almenas. */
function remateDeTorre(m: GeoBuilder, s: GeoBuilder, x: number, z: number, w: number, d: number, y: number, almenas = true) {
  // lo que va debajo de la cornisa y el piso de arriba, sin biseles: casi no se ven
  poner(m, { x, y, z }, (b) => {
    b.con("cedro").box(w + 0.1, 0.12, d + 0.1, C.cedroOsc, { y: 0.06 });
    // las cabezas de las vigas, por los cuatro lados
    const nw = Math.round(w / 0.31), nd = Math.round(d / 0.31);
    for (const q of [-1, 1]) {
      for (let k = 0; k < nw; k++) b.con("viga").box(0.12, 0.12, 0.2, C.cedro, { x: -w / 2 + ((k + 0.5) * w) / nw, y: 0.17, z: q * (d / 2 + 0.05) });
      for (let k = 0; k < nd; k++) b.con("viga").box(0.2, 0.12, 0.12, C.cedro, { x: q * (w / 2 + 0.05), y: 0.17, z: -d / 2 + ((k + 0.5) * d) / nd });
    }
    b.con("sillar").box(w + 0.02, 0.12, d + 0.02, C.piedraOsc, { y: 0.17 });
    // el piso de arriba, un poco hundido: losas, no una sola plancha
    const lw = Math.max(2, Math.round(w / 0.55)), ld = Math.max(2, Math.round(d / 0.55));
    for (let i = 0; i < lw; i++)
      for (let k = 0; k < ld; k++) b.con("sillar").box((w - 0.2) / lw - 0.012, 0.06, (d - 0.2) / ld - 0.012, piedraSuelta(C.piedraOsc, suerteDe(i, k, x), suerteDe(k, z, i)), { x: -w / 2 + 0.1 + ((i + 0.5) * (w - 0.2)) / lw, y: 0.27, z: -d / 2 + 0.1 + ((k + 0.5) * (d - 0.2)) / ld });
  }, { cantos: 0 });
  // el pretil y sus almenas escalonadas, como las de los muros de aquel tiempo
  poner(m, { x, y, z }, (b) => {
    const almena = (px: number, pz: number, ry: number, k: number) => {
      const c = piedraSuelta(C.piedra, suerteDe(k, x, z), suerteDe(z, k, 1), 0.6);
      for (const [l, y0, a] of [[0.52, 0.5, 0.15], [0.34, 0.65, 0.12], [0.17, 0.77, 0.1]]) b.con("sillar").box(l, a, 0.19, c, { x: px, y: y0 + a / 2, z: pz, ry });
    };
    for (const lado of [0, 1]) {
      // en las caras de ±z el pretil va de esquina a esquina; en las de ±x, entre los otros dos
      const cara = lado ? d - 0.38 : w, hondo = (lado ? w : d) / 2 - 0.085, n = Math.max(1, Math.floor((cara + 0.12) / 0.7)), paso = n > 1 ? (cara - 0.52) / (n - 1) : 0;
      for (const q of [-1, 1]) {
        for (let k = 0; k < n; k++) {
          b.con("sillar").box(lado ? 0.19 : cara / n - 0.01, 0.15, lado ? cara / n - 0.01 : 0.19, piedraSuelta(C.piedra, suerteDe(k, q, x), suerteDe(q, z, k)), { x: lado ? q * hondo : -cara / 2 + ((k + 0.5) * cara) / n, y: 0.425, z: lado ? -cara / 2 + ((k + 0.5) * cara) / n : q * hondo });
          const u = (k - (n - 1) / 2) * paso;
          if (almenas) almena(lado ? q * hondo : u, lado ? u : q * hondo, lado ? Math.PI / 2 : 0, k * 4 + q + lado * 9);
        }
      }
    }
    b.con(null);
  }, { cantos: 0.014 });
  // la cornisa de piedra, donde se paran las almenas, y su filo de oro
  for (const q of [-1, 1]) {
    albardilla(m, x - w / 2 - 0.12, z + q * (d / 2), x + w / 2 + 0.12, z + q * (d / 2), y + 0.23, 0.32, 0.13, C.piedraClara, { largo: 0.62 });
    albardilla(m, x + q * (w / 2), z - d / 2 + 0.16, x + q * (w / 2), z + d / 2 - 0.16, y + 0.23, 0.32, 0.13, C.piedraClara, { largo: 0.62 });
    s.box(w + 0.26, 0.035, 0.03, C.oro, { x, y: y + 0.245, z: z + q * (d / 2 + 0.16) });
    s.box(0.03, 0.035, d + 0.3, C.oro, { x: x + q * (w / 2 + 0.16), y: y + 0.245, z });
  }
}

/** Una columna de los pórticos del gran atrio, con su basa y su capitel (liviana: son muchas). */
function columnaDeAtrio(m: GeoBuilder, x: number, z: number) {
  poner(m, { x, z }, (b) => {
    b.con("sillar").box(0.62, 0.17, 0.62, C.piedraOsc, { y: 0.085 });
    b.lathe([[0.29, 0.17], [0.325, 0.22], [0.25, 0.29], [0.262, 0.34], [0.235, 0.39], [0.228, 1.7], [0.192, 3.2], [0.225, 3.24], [0.2, 3.3], [0.31, 3.53]], C.piedraClara, {}, 14);
    b.box(0.64, 0.2, 0.64, C.piedraClara, { y: 3.63 });
  }, { cantos: 0.03, clave: "columna:atrio", tinte: 0.95 + suerteDe(x, 1, z) * 0.09 });
}

/** La fuente del gozo, junto a la puerta, donde se junta la luz que deja el pueblo: la grada, el pie torneado y el tazón de oro abierto como un lirio. */
function fuenteDelGozo(root: THREE.Group, m: GeoBuilder, s: GeoBuilder, x: number, z: number) {
  brocal(m, { x, z }, 0.4, 0.1, 11, 1, C.piedraOsc, { grueso: 0.2 });
  m.con("sillar").cyl(0.41, 0.41, 0.085, C.piedra, { x, y: 0.0425, z }, 22);
  m.lathe([[0.33, 0.085], [0.345, 0.12], [0.33, 0.155], [0.25, 0.18], [0.27, 0.205], [0.2, 0.26], [0.155, 0.36], [0.148, 0.46], [0.19, 0.52], [0.17, 0.55], [0.23, 0.6], [0.24, 0.63], [0, 0.63]], C.piedraClara, { x, z }, 26);
  m.con(null);
  poner(s, { x, z }, (b) => {
    b.con("metal").lathe([[0.2, 0.62], [0.3, 0.645], [0.41, 0.71], [0.49, 0.81], [0.525, 0.9], [0.555, 0.955], [0.605, 0.99], [0.61, 1.008], [0.585, 1.02], [0.53, 0.995], [0.5, 0.94], [0.45, 0.84], [0.34, 0.76], [0.18, 0.725], [0, 0.72]], C.oro, {}, 44);
    // los pétalos por fuera, el cordón del cuello y las cuentas del labio
    for (let k = 0; k < 14; k++) b.add(petaloDeLirio(0.4, 0.21, 0.13), k % 2 ? C.oroOsc : "#e6bf66", new THREE.Matrix4().makeRotationY((k * Math.PI) / 7).multiply(new THREE.Matrix4().makeTranslation(0.29, 0.62, 0)).multiply(new THREE.Matrix4().makeRotationZ(-0.62)));
    b.torus(0.215, 0.022, C.oroOsc, { y: 0.63, rx: Math.PI / 2 }, 7, 28);
    bolitas(b, Array.from({ length: 34 }, (_, k) => [Math.cos((k * Math.PI) / 17) * 0.597, 1.02, Math.sin((k * Math.PI) / 17) * 0.597] as const), 0.021, "#e6bf66");
  }, { cantos: 0, clave: "fuente:gozo" });
  const agua = new THREE.Mesh(
    new THREE.CircleGeometry(0.505, 36).rotateX(-Math.PI / 2),
    conOndas(new THREE.MeshPhongMaterial({ color: "#7fb7b4", shininess: 120, specular: new THREE.Color("#fff3d0"), transparent: true, opacity: 0.72 })),
  );
  agua.position.set(x, 0.945, z);
  root.add(agua);
}

function buildCourts(root: THREE.Group, out: Partial<WorldVisual>) {
  const m = new GeoBuilder();
  const s = new GeoBuilder({ capa: "metal" });
  // pisos
  m.raw(tiles(COURT.minX, COURT.minZ, COURT.maxX, COURT.maxZ, 1.0, ["#c6b494", "#d0be9e", "#beab8b", "#c9b698"], 0.0, 0.03, 0.08, tonoAtrios));
  // la junta, con la tierra de años (más oscura que la de los muros)
  m.box(COURT.maxX - COURT.minX, 0.06, COURT.maxZ - COURT.minZ, "#a89167", { x: 0, y: -0.035, z: 0 });
  m.raw(tiles(OUTER.minX, OUTER.minZ, OUTER.maxX, OUTER.maxZ, 1.4, ["#bfa988", "#b59e7d", "#c6b191"], 0.0, 0.04, 0.08, tonoAtrios));
  m.box(OUTER.maxX - OUTER.minX, 0.06, OUTER.maxZ - OUTER.minZ, "#9d8765", { x: (OUTER.minX + OUTER.maxX) / 2, y: -0.035, z: 0 });
  m.raw(tiles(COURT.maxX, -GATE.halfWidth, OUTER.minX, GATE.halfWidth, 0.8, ["#c6b494", "#d0be9e"], 0.0, 0.03, 0.06, tonoAtrios));
  m.box(OUTER.minX - COURT.maxX, 0.06, GATE.halfWidth * 2, "#a89167", { x: (COURT.maxX + OUTER.minX) / 2, y: -0.035, z: 0 });

  // muros del atrio de los sacerdotes
  const w = COURT.wall;
  courtWall(m, "x", COURT.minX - w, COURT.maxX + w, COURT.minZ - w / 2, w);
  courtWall(m, "x", COURT.minX - w, COURT.maxX + w, COURT.maxZ + w / 2, w);
  courtWall(m, "z", COURT.minZ, COURT.maxZ, COURT.minX - w / 2, w);
  // el muro oriental es bajo (deja ver la puerta y el pueblo)
  courtWall(m, "z", COURT.minZ, -GATE.towerHalf, COURT.maxX + w / 2, w, true);
  courtWall(m, "z", GATE.towerHalf, COURT.maxZ, COURT.maxX + w / 2, w, true);
  // muros del gran atrio
  courtWall(m, "x", OUTER.minX, OUTER.maxX + 0.8, OUTER.minZ - 0.4, 0.8);
  courtWall(m, "x", OUTER.minX, OUTER.maxX + 0.8, OUTER.maxZ + 0.4, 0.8);
  courtWall(m, "z", OUTER.minZ, -OUTER_GATE.halfWidth - 1.1, OUTER.maxX + 0.4, 0.8, true);
  courtWall(m, "z", OUTER_GATE.halfWidth + 1.1, OUTER.maxZ, OUTER.maxX + 0.4, 0.8, true);

  // torres de la puerta oriental del atrio
  const towerH = 2.75;
  for (const sg of [-1, 1]) {
    const zc = sg * (GATE.halfWidth + GATE.towerHalf) / 2;
    const zl = GATE.towerHalf - GATE.halfWidth;
    torreDeSillares(m, (GATE.towerMinX + GATE.towerMaxX) / 2, zc, GATE.towerMaxX - GATE.towerMinX, zl, towerH - 0.4, 5);
    remateDeTorre(m, s, (GATE.towerMinX + GATE.towerMaxX) / 2, zc, GATE.towerMaxX - GATE.towerMinX, zl, towerH - 0.4);
  }
  // puerta del gran atrio (al oriente)
  for (const sg of [-1, 1]) {
    const zc = sg * (OUTER_GATE.halfWidth + 0.55);
    torreDeSillares(m, OUTER.maxX + 0.4, zc, 1.2, 1.1, 3.6, 6);
    remateDeTorre(m, s, OUTER.maxX + 0.4, zc, 1.2, 1.1, 3.6, false);
  }

  // pórticos (columnas) en el gran atrio, al norte y al sur
  for (const sg of [-1, 1]) {
    const zc = sg * (OUTER.maxZ - 0.95);
    for (let x = OUTER.minX + 1.4; x < OUTER.maxX - 0.6; x += 2.4) {
      columnaDeAtrio(m, x, zc);
    }
    // el techo: las vigas de cedro, el terrado y su orilla de piedra
    const largo = OUTER.maxX - OUTER.minX - 0.4, xm = (OUTER.minX + OUTER.maxX) / 2, zt = sg * (OUTER.maxZ - 0.75), frente = zt - sg * 1.12;
    m.box(largo, 0.26, 2.1, C.cedro, { x: xm, y: 3.86, z: zt });
    poner(m, {}, (b) => {
      for (let k = 0; k < 40; k++) b.con("viga").box(0.13, 0.13, 0.3, C.cedroOsc, { x: xm - largo / 2 + ((k + 0.5) * largo) / 40, y: 3.89, z: zt - sg * 1.1 });
    }, { cantos: 0 });
    m.con("terrado").box(largo, 0.08, 2.26, "#cdbd9b", { x: xm, y: 4.02, z: zt });
    m.con(null);
    albardilla(m, xm - largo / 2, frente, xm + largo / 2, frente, 4.04, 0.24, 0.13, C.piedraClara, { largo: 0.95 });
  }

  fuenteDelGozo(root, m, s, POS.gozoBasin[0], POS.gozoBasin[1]);
  // la tarima de los diezmos: las tablas de cedro clavadas sobre dos travesaños
  poner(m, { x: POS.diezmoPile[0], z: POS.diezmoPile[1] }, (b) => {
    for (const q of [-1, 0, 1]) b.con("viga").box(0.12, 0.1, 1.16, "#6c4a2e", { x: q * 0.58, y: 0.05 });
    for (let k = 0; k < 6; k++) {
      const z = -0.5 + k * 0.2;
      b.con("cedro").box(1.5 - ((k * 3) % 4) * 0.02, 0.06, 0.182, new THREE.Color(k % 3 === 1 ? "#8f6238" : CEDRO).multiplyScalar(0.92 + ((k * 7) % 5) * 0.045), { x: ((k * 5) % 3) * 0.012 - 0.012, y: 0.13, z });
      for (const q of [-0.62, -0.54, 0.54, 0.62]) b.con("metal").cyl(0.013, 0.013, 0.01, C.bronceOsc, { x: q, y: 0.163, z: z + (q < 0 ? 0.03 : -0.03) }, 6);
    }
  }, { cantos: 0.012 });

  // el lugar de la ceniza, al oriente del altar (Levítico 1:16): el ruedo de piedras, el montón y los tizones apagados
  brocal(m, { x: POS.ashes[0], z: POS.ashes[1] }, 0.5, 0.13, 12, 1, "#c4b28e", { grueso: 0.16, capa: "campo", desparejo: 0.55 });
  poner(m, { x: POS.ashes[0], z: POS.ashes[1] }, (b) => {
    b.con("tierra").lathe([[0.52, 0], [0.47, 0.05], [0.38, 0.09], [0.29, 0.16], [0.2, 0.22], [0.1, 0.265], [0, 0.275]], "#a7a19a", {}, 20);
    b.lathe([[0.26, 0], [0.2, 0.06], [0.1, 0.1], [0, 0.11]], "#c1bcb4", { x: 0.1, y: 0.13, z: -0.08 }, 14);
    for (const [x, z, ry, l] of [[0.16, 0.2, 0.5, 0.3], [-0.2, 0.08, 1.9, 0.26], [-0.06, -0.26, 2.9, 0.34], [0.3, -0.05, 1.2, 0.2]]) b.con("corteza").cyl(0.022, 0.032, l, "#3a322d", { x, y: 0.262 - Math.hypot(x, z) * 0.36, z, ry, rz: Math.PI / 2 - 0.22 }, 7);
    b.con(null);
  }, { cantos: 0 });

  // antorchas (braseros) alrededor de los atrios
  const torches: THREE.Vector3[] = [];
  const torchSpots: [number, number][] = [
    [14.6, -12.2], [14.6, 12.2], [3.5, -12.3], [3.5, 12.3], [-13.6, -12.3], [-13.6, 12.3],
    [19.5, -9.6], [19.5, 9.6], [31.6, -9.6], [31.6, 9.6],
  ];
  for (const [x, z] of torchSpots) {
    bloque(m, 0.44, 0.1, 0.44, C.piedraOsc, { x, y: 0.05, z }, 0.025);
    poner(s, { x, z }, (b) => {
      // la vara con sus nudos, el plato y las hojas que lo sostienen
      b.con("metal").lathe([[0.15, 0.1], [0.155, 0.125], [0.1, 0.15], [0.05, 0.22], [0.036, 0.34], [0.033, 1.08], [0.058, 1.13], [0.033, 1.18], [0.033, 1.94], [0.056, 1.99], [0.036, 2.05], [0.06, 2.2], [0.09, 2.23]], C.bronceOsc, {}, 9);
      b.lathe([[0.05, 2.21], [0.1, 2.225], [0.19, 2.29], [0.235, 2.38], [0.262, 2.42], [0.25, 2.435], [0.215, 2.4], [0.15, 2.33], [0, 2.31]], C.bronce, {}, 16);
      for (let k = 0; k < 8; k++) b.add(petaloDeLirio(0.2, 0.13, 0.14), k % 2 ? C.bronceOsc : C.bronce, new THREE.Matrix4().makeRotationY((k * Math.PI) / 4).setPosition(0, 2.19, 0).multiply(new THREE.Matrix4().makeTranslation(0.085, 0, 0)));
    }, { cantos: 0, clave: "antorcha:atrio" });
    m.con("tierra").lathe([[0.2, 2.375], [0.12, 2.4], [0, 2.41]], "#2f2620", { x, z }, 12);
    m.con(null);
    torches.push(new THREE.Vector3(x, 2.37, z));
  }
  out.torches = torches;

  // árboles en el gran atrio (Salmo 92:13)
  const tr = new GeoBuilder();
  palmTree(tr, 31.4, 0, -6.4, 1.05);
  palmTree(tr, 31.4, 0, 6.4, 0.95);
  oliveTree(tr, 28.6, 0, -9.3, 1.1);
  oliveTree(tr, 28.8, 0, 9.4, 1.0);
  addMeshes(root, tr, null, { cast: true });

  addMeshes(root, m, s, { cast: true });

  // hojas de la puerta del atrio (de cedro con clavos de bronce): cerradas hasta que se abren
  const doors: THREE.Object3D[] = [], hoja = matteMatPropio(), clavos = shinyMatPropio();
  hoja.transparent = clavos.transparent = true;
  for (const sg of [-1, 1]) {
    const piv = new THREE.Group();
    piv.position.set(GATE.towerMinX + 0.12, 0, sg * GATE.halfWidth);
    const dm = new GeoBuilder(), ds = new GeoBuilder();
    const lz = -sg * GATE.halfWidth / 2;
    dm.box(0.12, 2.5, GATE.halfWidth - 0.04, C.cedro, { x: 0, y: 1.25, z: lz });
    for (let k = 0; k < 4; k++) dm.box(0.15, 0.1, GATE.halfWidth - 0.1, C.cedroOsc, { x: 0, y: 0.4 + k * 0.6, z: lz });
    for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) ds.sphere(0.035, C.bronce, { x: 0.08, y: 0.4 + r * 0.6, z: lz + (q - 1) * 0.6 }, 5, 4);
    const [madera, bronce] = addMeshes(piv, dm, ds);
    madera.material = hoja;
    bronce.material = clavos;
    root.add(piv);
    doors.push(piv);
  }
  out.gateDoors = doors;
  out.gateMateriales = [hoja, clavos];
}

// ---------------------------------------------------------------- la casa de Jehová
const talladas = new Map<string, THREE.BufferGeometry>();
/** Una hoja (pluma o pétalo) tallada en 14 triángulos, que solo se ve de frente: nace en el 0 y sube `largo`. */
function hojaTallada(largo: number, ancho: number, alto = 0.016): THREE.BufferGeometry {
  const clave = `${largo}:${ancho}:${alto}`;
  let g = talladas.get(clave);
  if (!g) {
    const p = [0, 0, 0], ix = [0, 2, 1, 0, 3, 2];
    for (const [v, w] of [[0.22, 0.72], [0.55, 1], [0.84, 0.62]]) p.push((-ancho / 2) * w, v * largo, 0, 0, v * largo, alto * w, (ancho / 2) * w, v * largo, 0);
    p.push(0, largo, 0);
    for (const a of [1, 4]) ix.push(a, a + 1, a + 4, a, a + 4, a + 3, a + 1, a + 2, a + 5, a + 1, a + 5, a + 4);
    ix.push(7, 8, 10, 8, 9, 10);
    g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)).setIndex(ix);
    g.computeVertexNormals();
    talladas.set(clave, g);
  }
  return g;
}

/** Cuentas redondas (granadas, botones) en esos puntos. */
function cuentas(m: GeoBuilder, en: readonly (readonly [number, number, number])[], r: number, color: string) {
  for (const [x, y, z] of en) m.sphere(r, color, { x, y, z }, 8, 6);
}

/** Un pétalo de lirio que sube y se vuelca hacia +x; se ve por las dos caras. */
function petaloDeLirio(largo: number, ancho: number, vuelo: number): THREE.BufferGeometry {
  const p: number[] = [], ix: number[] = [], F = 7;
  for (const cara of [0, 1])
    for (let f = 0; f <= F; f++) {
      const v = f / F, w = (ancho / 2) * Math.sin(Math.PI * (0.16 + 0.8 * v)) ** 0.8;
      for (const u of [-1, 0, 1]) p.push(vuelo * v ** 2.4 - (u ? 0 : 0.028) + cara * 0.008, largo * (v - 0.22 * v ** 5), u * w);
      if (f < F) for (const u of [0, 1]) {
        const a = cara * (F + 1) * 3 + f * 3 + u, b = a + 3;
        if (cara) ix.push(a, b, b + 1, a, b + 1, a + 1); else ix.push(a, b + 1, b, a, a + 1, b + 1);
      }
    }
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)).setIndex(ix);
  g.computeVertexNormals();
  return g;
}

/**
 * Un querubín en relieve, de frente y con las alas de plumas alzadas (1 Reyes 6:29; 2 Crónicas 3:14).
 * Mide cerca de 0,8 de alto; el 0 queda a la altura de la cintura y mira hacia +z del lugar donde se pone.
 */
function querubin(m: GeoBuilder, t: { x: number; y: number; z: number; ry?: number; sx?: number; sy?: number; sz?: number }, color: string, sombra: string) {
  poner(m, t, (b) => {
    b.con("metal");
    // la túnica, que se abre hacia abajo con sus pliegues, el pecho y la cabeza
    b.lathe([[0.1, -0.3], [0.066, -0.06], [0.074, 0.07], [0.05, 0.13], [0, 0.15]], color, { sz: 0.36 }, 10);
    for (const q of [-1, 0, 1]) b.add(hojaTallada(0.22, 0.03, 0.012), sombra, { x: q * 0.05, y: -0.28, z: q ? 0.02 : 0.034, rz: q * 0.1 });
    b.sphere(1, color, { y: 0.205, z: 0.008, sx: 0.046, sy: 0.056, sz: 0.035 }, 8, 6);
    for (const q of [-1, 1]) {
      // cinco plumas largas que suben en abanico y tres cortas encima
      [0.34, 0.37, 0.35, 0.3, 0.23].forEach((l, k) => b.add(hojaTallada(l, 0.07), k % 2 ? sombra : color, { x: q * 0.05, y: 0.08, z: 0.004 + k * 0.003, rz: -q * (0.26 + k * 0.3) }));
      for (let k = 0; k < 3; k++) b.add(hojaTallada(0.17, 0.056), color, { x: q * 0.045, y: 0.08, z: 0.02, rz: -q * (0.42 + k * 0.42) });
    }
  }, { cantos: 0, clave: `querubin:${color}:${sombra}` });
}

/** Una palmera en relieve, de 1,3 de alto (el 0 es su mitad): el tronco anillado, nueve hojas y sus dátiles. */
function palmeraTallada(m: GeoBuilder, t: { x: number; y: number; z: number; ry?: number; sx?: number; sy?: number; sz?: number }, color: string, sombra: string) {
  poner(m, t, (b) => {
    b.con("metal").lathe([[0.055, -0.65], [0.036, -0.52], [0.03, -0.1], [0.036, 0.3], [0, 0.31]], color, { sz: 0.45 }, 9);
    for (let k = 0; k < 7; k++) b.box(0.075, 0.016, 0.03, sombra, { y: -0.52 + k * 0.115, z: 0.006 });
    [-2.2, -1.65, -1.1, -0.52, 0, 0.52, 1.1, 1.65, 2.2].forEach((a, k) => {
      const l = 0.31 - Math.abs(Math.sin(a)) * 0.03;
      b.add(hojaTallada(l, 0.074), k % 2 ? sombra : color, { y: 0.3, z: 0.004 + (k % 2) * 0.006, rz: -a });
    });
    bolitas(b, [-1, 1].flatMap((q) => [0, 1, 2].map((k) => [q * (0.045 + (k % 2) * 0.03), 0.24 - k * 0.03, 0.018] as const)), 0.02, color);
  }, { cantos: 0, clave: `palmera:${color}:${sombra}` });
}

/**
 * Una flor abierta en relieve: los pétalos, los sépalos detrás y el botón. `r` es el largo del pétalo. La chica lleva seis: con
 * cuatro pétalos claros y cuatro oscuros, de lejos solo se ven los claros y parecen otra cosa.
 */
function florTallada(m: GeoBuilder, t: { x: number; y: number; z: number; ry?: number }, r: number, color: string, sombra: string) {
  poner(m, { ...t, sx: r / 0.2, sy: r / 0.2 }, (b) => {
    b.con("metal");
    const n = r > 0.15 ? 16 : 12;
    for (let k = 0; k < n; k++) b.add(hojaTallada(k % 2 ? 0.2 : 0.17, n > 12 ? 0.07 : 0.095), k % 2 ? sombra : color, { z: k % 2 ? 0 : 0.008, rz: (-k * Math.PI * 2) / n });
    bolitas(b, [[0, 0, 0.012]], 0.034, color, 0.8);
  }, { cantos: 0, clave: `flor:${r > 0.15}:${color}:${sombra}` });
}

/** Un ala extendida a lo largo de z: el hueso arriba y tres hileras de plumas que caen, más cortas hacia la punta. */
function ala(m: GeoBuilder, x: number, y: number, z: number, haciaZ: number, largo: number, sube: number) {
  const n = Math.round(largo / 0.105);
  for (let k = 0; k <= n; k++) {
    const u = k / n, zz = z + haciaZ * u * largo, yy = y + sube * Math.sin(u * 1.9), l = 0.62 * (1 - u * 0.62) * Math.min(1, 0.55 + u * 3);
    m.sphere(1, k % 2 ? C.oroOsc : C.oro, { x: x - 0.012, y: yy - l / 2, z: zz + haciaZ * l * 0.16, rx: -haciaZ * 0.32, sx: 0.022, sy: l / 2, sz: 0.066 }, 6, 6);
    m.sphere(1, C.oro, { x: x + 0.012, y: yy - l * 0.22, z: zz, rx: -haciaZ * 0.3, sx: 0.024, sy: l * 0.27, sz: 0.06 }, 6, 5);
    m.sphere(1, C.oro, { x, y: yy + 0.01, z: zz, sx: 0.045 - u * 0.015, sy: 0.055 - u * 0.02, sz: 0.09 }, 7, 5);
  }
}

/**
 * Una ventana de la casa, «ancha por dentro y estrecha por fuera» (1 Reyes 6:4): el hueco oscuro, el marco de piedra que
 * sobresale, y la celosía de tablitas paradas. `en` es el plano del muro y `cara` hacia dónde mira (1 o -1).
 */
function ventana(b: GeoBuilder, eje: "x" | "z", p: number, y: number, en: number, cara: number, w: number, h: number) {
  const pieza = (dp: number, dy: number, ancho: number, alto: number, desde: number, hasta: number, color: string) => {
    const prof = hasta - desde, fuera = en + cara * (desde + prof / 2);
    if (eje === "x") b.box(ancho, alto, prof, color, { x: p + dp, y: y + dy, z: fuera });
    else b.box(prof, alto, ancho, color, { x: fuera, y: y + dy, z: p + dp });
  };
  const j = w * 0.26;
  b.con("liso");
  pieza(0, 0, w, h, 0, 0.012, "#1d150e");
  b.con("cedro");
  const n = w > 0.32 ? 3 : 2;
  for (let k = 0; k < n; k++) pieza(((k + 0.5) / n - 0.5) * w, 0, w * 0.1, h, 0.012, 0.034, C.cedroOsc);
  b.con("sillar");
  for (const q of [-1, 1]) pieza(q * (w / 2 + j / 2), 0, j, h, 0, 0.065, C.piedraClara);
  pieza(0, h / 2 + j * 0.62, w + j * 2.7, j * 1.24, 0, 0.085, C.piedraClara);
  pieza(0, -h / 2 - j * 0.42, w + j * 2.5, j * 0.84, 0, 0.11, C.piedraClara);
  b.con(null);
}

function buildTemple(root: THREE.Group, out: Partial<WorldVisual>) {
  const solid = new GeoBuilder(), solidS = new GeoBuilder();
  const fade = new GeoBuilder(), fadeS = new GeoBuilder();
  // el techo se aclara como los muros al entrar, pero sigue dando sombra: adentro queda la penumbra del Lugar Santo
  const techo = new GeoBuilder();
  const F = T.floor;
  const H = T.height;
  const outerHalf = T.halfW + T.wall;
  const westX = T.backX - T.wall; // cara exterior del muro occidental
  const annexW = T.annex;
  const annexH = 4.6;

  // plataforma y gradas (sin gradas para el altar, pero sí para la casa)
  solid.box(T.porchX - (westX - annexW) + 0.1, F, 2 * (outerHalf + annexW) + 0.1, C.piedraOsc, { x: (T.porchX + westX - annexW) / 2, y: F / 2, z: 0 });
  for (let i = 0; i < 3; i++) {
    const h = (F * (i + 1)) / 3;
    const x0 = T.stepsX - ((T.stepsX - T.porchX) * i) / 3;
    solid.box((T.stepsX - T.porchX) / 3 + 0.02, h, 2 * outerHalf, vary(C.piedraClara, 0.04), { x: x0 - (T.stepsX - T.porchX) / 6, y: h / 2, z: 0 });
  }
  // piso de oro del interior (1 Reyes 6:30): láminas de oro pulido sobre el piso de ciprés, con sus juntas
  solidS.con("metal").box(T.frontX - T.backX, 0.02, 2 * T.halfW, "#5e4628", { x: (T.frontX + T.backX) / 2, y: F + 0.005, z: 0 });
  solidS.con(null);
  solidS.raw(sinGastarAzar(() => tiles(T.backX, -T.halfW, T.frontX, T.halfW, 1.15, ["#c39a4c", "#b58b40", "#cda656", "#a88039"], F + 0.012, 0.008, 0.045, undefined, "metal")));
  // piso del pórtico
  solid.raw(tiles(T.frontX + T.wall, -T.halfW, T.porchX, T.halfW, 0.7, [C.piedraClara, C.piedra], F + 0.005, 0.025, 0.05));

  // muros exteriores de sillares
  const wallCourses = (n: number, total: number): Course[] => Array.from({ length: n }, (_, i) => ({ h: total / n, color: i % 3 === 2 ? C.piedraClara : C.piedra, len: 1.7 }));
  // norte (sólido) y sur (se desvanece)
  blockWall(solid, "x", westX, T.frontX + T.wall, -T.halfW - T.wall / 2, T.wall, wallCourses(8, H), F);
  blockWall(fade, "x", westX, T.frontX + T.wall, T.halfW + T.wall / 2, T.wall, wallCourses(8, H), F);
  // occidente (sólido)
  blockWall(solid, "z", -T.halfW, T.halfW, T.backX - T.wall / 2, T.wall, wallCourses(8, H), F);
  // fachada: a los lados de la puerta y encima (se desvanece)
  blockWall(fade, "z", -T.halfW, -T.doorHalf, T.frontX + T.wall / 2, T.wall, wallCourses(8, H), F);
  blockWall(fade, "z", T.doorHalf, T.halfW, T.frontX + T.wall / 2, T.wall, wallCourses(8, H), F);
  const doorH = 3.4;
  fade.box(T.wall, H - doorH, 2 * T.doorHalf, C.piedra, { x: T.frontX + T.wall / 2, y: F + doorH + (H - doorH) / 2, z: 0 });
  fadeS.box(T.wall + 0.06, 0.22, 2 * T.doorHalf + 0.5, C.oro, { x: T.frontX + T.wall / 2, y: F + doorH + 0.11, z: 0 }); // dintel
  // ventanas anchas por dentro y estrechas por fuera (1 Reyes 6:4), arriba de las cámaras
  for (let x = westX + 1.4; x < T.frontX - 0.5; x += 1.9) {
    ventana(solid, "x", x, F + annexH + 1.05, -outerHalf, -1, 0.36, 0.84);
    ventana(fade, "x", x, F + annexH + 1.05, outerHalf, 1, 0.36, 0.84);
  }
  // franjas de cedro (una hilera de vigas), por encima de las ventanas: si pasan por delante se cruzan con sus tablitas
  solid.box(T.frontX + T.wall - westX, 0.22, 0.05, C.cedro, { x: (T.frontX + T.wall + westX) / 2, y: F + H - 0.17, z: -outerHalf - 0.02 });
  fade.box(T.frontX + T.wall - westX, 0.22, 0.05, C.cedro, { x: (T.frontX + T.wall + westX) / 2, y: F + H - 0.17, z: outerHalf + 0.02 });

  // cámaras laterales de tres pisos (1 Reyes 6:5-6)
  const annex = (b: GeoBuilder, axis: "x" | "z", from: number, to: number, at: number, faceSign: number) => {
    const courses: Course[] = Array.from({ length: 6 }, (_, i) => ({ h: annexH / 6, color: i % 2 ? C.piedraClara : C.piedra, len: 1.5 }));
    blockWall(b, axis, from, to, at, annexW, courses, F);
    for (let fl = 0; fl < 3; fl++) {
      const y = F + 0.75 + fl * (annexH / 3);
      for (let p = from + 0.9; p < to - 0.4; p += 1.6) {
        ventana(b, axis, p, y, at + faceSign * (annexW / 2), faceSign, 0.28, 0.44);
      }
      if (fl > 0) {
        if (axis === "x") b.box(to - from, 0.08, 0.1, C.piedraClara, { x: (from + to) / 2, y: F + fl * (annexH / 3), z: at + faceSign * (annexW / 2 + 0.03) });
        else b.box(0.1, 0.08, to - from, C.piedraClara, { x: at + faceSign * (annexW / 2 + 0.03), y: F + fl * (annexH / 3), z: (from + to) / 2 });
      }
    }
    // techo con pretil
    if (axis === "x") {
      b.box(to - from, 0.14, annexW, C.cedroOsc, { x: (from + to) / 2, y: F + annexH + 0.07, z: at });
      b.box(to - from, 0.3, 0.12, C.piedraClara, { x: (from + to) / 2, y: F + annexH + 0.25, z: at + faceSign * (annexW / 2 - 0.06) });
    } else {
      b.box(annexW, 0.14, to - from, C.cedroOsc, { x: at, y: F + annexH + 0.07, z: (from + to) / 2 });
      b.box(0.12, 0.3, to - from, C.piedraClara, { x: at + faceSign * (annexW / 2 - 0.06), y: F + annexH + 0.25, z: (from + to) / 2 });
    }
  };
  annex(solid, "x", westX - annexW, T.frontX + T.wall, -outerHalf - annexW / 2, -1);
  annex(fade, "x", westX - annexW, T.frontX + T.wall, outerHalf + annexW / 2, 1);
  annex(solid, "z", -outerHalf, outerHalf, westX - annexW / 2, -1);

  // techo de cedro con pretil y cornisa dorada (se desvanece)
  techo.box(T.frontX + T.wall - westX, 0.22, 2 * outerHalf, C.cedroOsc, { x: (T.frontX + T.wall + westX) / 2, y: F + H + 0.11, z: 0 });
  for (let x = westX + 0.5; x < T.frontX + T.wall; x += 1.1) techo.box(0.16, 0.06, 2 * outerHalf - 0.2, C.cedro, { x, y: F + H + 0.25, z: 0 });
  fadeS.box(T.frontX + T.wall - westX + 0.1, 0.1, 0.1, C.oro, { x: (T.frontX + T.wall + westX) / 2, y: F + H, z: outerHalf + 0.05 });
  fadeS.box(T.frontX + T.wall - westX + 0.1, 0.1, 0.1, C.oro, { x: (T.frontX + T.wall + westX) / 2, y: F + H, z: -outerHalf - 0.05 });
  fade.box(T.frontX + T.wall - westX, 0.36, 0.14, C.piedraClara, { x: (T.frontX + T.wall + westX) / 2, y: F + H + 0.4, z: outerHalf - 0.07 });
  fade.box(T.frontX + T.wall - westX, 0.36, 0.14, C.piedraClara, { x: (T.frontX + T.wall + westX) / 2, y: F + H + 0.4, z: -outerHalf + 0.07 });

  // interior cubierto de oro con querubines, palmeras y botones de flores (1 Reyes 6:29), en tableros enmarcados: el
  // fondo de cada tablero más oscuro y la talla en oro claro, para que se lea (oro sobre oro no se veía); abajo el
  // zócalo y arriba el friso con flores abiertas. Cada tablero tiene su marco aparte (no hay líneas que se crucen).
  const FONDO = "#7f5f35", TALLA = "#dfbb70";
  const carve = (b: GeoBuilder, axis: "x" | "z", from: number, to: number, at: number, faceSign: number) => {
    const len = to - from;
    if (axis === "x") b.box(len, H - 0.1, 0.03, C.oro, { x: (from + to) / 2, y: F + H / 2, z: at + faceSign * 0.016 });
    else b.box(0.03, H - 0.1, len, C.oro, { x: at + faceSign * 0.016, y: F + H / 2, z: (from + to) / 2 });
    // una pieza en el plano de la pared, a una profundidad (rot: giro dentro de ese plano)
    const pieza = (p: number, y: number, w: number, h: number, prof: number, color: string, rot = 0) => {
      b.con("metal"); // toda la casa va cubierta de oro (1 Reyes 6:21-22): el fondo es oro en sombra, no madera
      if (axis === "x") b.box(w, h, 0.02, color, { x: p, y, z: at + faceSign * prof, rz: rot });
      else b.box(0.02, h, w, color, { x: at + faceSign * prof, y, z: p, rx: -rot });
      b.con(null);
    };
    /** El lugar de una talla en esta pared, mirando hacia adentro. */
    const enPared = (p: number, y: number, prof: number) => (axis === "x" ? { x: p, y, z: at + faceSign * prof, ry: faceSign > 0 ? 0 : Math.PI } : { x: at + faceSign * prof, y, z: p, ry: (faceSign * Math.PI) / 2 });
    // el zócalo con su filete y el friso de arriba
    const medio = (from + to) / 2;
    pieza(medio, F + 0.32, len - 0.08, 0.5, 0.034, FONDO);
    pieza(medio, F + 0.6, len - 0.08, 0.05, 0.05, TALLA);
    pieza(medio, F + H - 0.55, len - 0.08, 0.34, 0.034, FONDO);
    pieza(medio, F + H - 0.36, len - 0.08, 0.04, 0.05, TALLA);
    pieza(medio, F + H - 0.74, len - 0.08, 0.04, 0.05, TALLA);
    for (let p = from + 0.45; p < to - 0.3; p += 0.75) florTallada(b, enPared(p, F + H - 0.55, 0.045), 0.12, TALLA, C.oro);
    let k = 0;
    for (let p = from + 0.45; p < to - 0.3; p += 0.75, k++) {
      for (const [row, y] of [[0, F + 1.55], [1, F + 3.75]] as [number, number][]) {
        // el tablero: el fondo y su marco
        pieza(p, y, 0.62, 1.7, 0.034, FONDO);
        pieza(p, y + 0.86, 0.66, 0.05, 0.05, C.oro);
        pieza(p, y - 0.86, 0.66, 0.05, 0.05, C.oro);
        pieza(p - 0.31, y, 0.05, 1.7, 0.05, C.oro);
        pieza(p + 0.31, y, 0.05, 1.7, 0.05, C.oro);
        // la talla, en oro claro sobre el fondo
        const motif = (k + row) % 3;
        if (motif === 0) {
          palmeraTallada(b, enPared(p, y - 0.02, 0.045), TALLA, C.oro);
        } else if (motif === 1) {
          // querubín con las alas hacia arriba
          querubin(b, { ...enPared(p, y - 0.05, 0.045), sy: 1.25 }, TALLA, C.oro);
        } else florTallada(b, enPared(p, y, 0.045), 0.22, TALLA, C.oro);
      }
    }
  };
  carve(solidS, "x", T.backX, T.frontX, -T.halfW, 1);
  carve(fadeS, "x", T.backX, T.frontX, T.halfW, -1);
  carve(solidS, "z", -T.halfW, T.halfW, T.backX, 1);
  // cara interior de la fachada
  fadeS.box(0.03, H - 0.1, 2 * T.halfW, C.oro, { x: T.frontX - 0.016, y: F + H / 2, z: 0 });
  // vigas del techo vistas desde adentro (con el techo)
  for (let x = T.backX + 0.5; x < T.frontX; x += 1.0) fade.box(0.18, 0.2, 2 * T.halfW, C.cedro, { x, y: F + H - 0.1, z: 0 });

  // pórtico: paredes laterales altas, dintel y techo (todo se desvanece cuando entras)
  const porchTop = 8.4;
  const porchLen = T.porchX - (T.frontX + T.wall);
  for (const sg of [-1, 1]) {
    blockWall(fade, "x", T.frontX + T.wall, T.porchX, sg * (T.halfW + T.wall / 2 - 0.08), T.wall + 0.16, wallCourses(10, porchTop - F), F);
    fadeS.box(porchLen + 0.06, 0.12, 0.08, C.oro, { x: (T.frontX + T.wall + T.porchX) / 2, y: porchTop - 0.5, z: sg * (outerHalf + 0.01) });
  }
  fade.box(0.45, porchTop - 6.2, 2 * outerHalf, C.piedra, { x: T.porchX - 0.22, y: (porchTop + 6.2) / 2, z: 0 }); // dintel del pórtico
  fadeS.box(0.06, 0.18, 2 * outerHalf, C.oro, { x: T.porchX + 0.02, y: 6.3, z: 0 });
  for (let k = 0; k < 9; k++) fadeS.sphere(0.07, C.carmesi, { x: T.porchX + 0.03, y: 6.75, z: -outerHalf + 0.5 + k * ((2 * outerHalf - 1) / 8) }, 6, 5); // granadas en la cadena
  fadeS.box(0.05, 0.05, 2 * outerHalf, C.oroOsc, { x: T.porchX + 0.03, y: 6.95, z: 0 });
  fade.box(porchLen + 0.5, 0.25, 2 * outerHalf + 0.2, C.cedroOsc, { x: (T.frontX + T.wall + T.porchX) / 2, y: porchTop + 0.12, z: 0 });
  fade.box(porchLen + 0.6, 0.35, 0.16, C.piedraClara, { x: (T.frontX + T.wall + T.porchX) / 2, y: porchTop + 0.42, z: outerHalf + 0.05 });
  fade.box(porchLen + 0.6, 0.35, 0.16, C.piedraClara, { x: (T.frontX + T.wall + T.porchX) / 2, y: porchTop + 0.42, z: -outerHalf - 0.05 });
  fade.box(0.16, 0.35, 2 * outerHalf + 0.2, C.piedraClara, { x: T.porchX + 0.25, y: porchTop + 0.42, z: 0 });

  // Jaquín (al sur, a la derecha) y Boaz (al norte), de bronce (1 Reyes 7:15-22). Van aparte: desde adentro quedan delante de la
  // cámara, y se quitan mientras tanto, igual que las hojas de la puerta (world.ts)
  const columna = new GeoBuilder(), columnaS = new GeoBuilder();
  for (const sg of [1, -1]) {
    const x = -2.95, z = sg * 2.55;
    bloque(columna, 1.06, 0.2, 1.06, C.piedraClara, { x, y: F + 0.1, z }, 0.03);
    columnaS.lathe([[0.5, 0.2], [0.53, 0.25], [0.47, 0.31], [0.505, 0.36], [0.43, 0.43], [0.41, 0.52], [0.398, 2.1], [0.385, 3.56], [0.43, 3.6], [0.43, 3.66], [0.39, 3.7]], C.bronce, { x, y: F, z }, 34);
    for (let k = 0; k < 16; k++) columnaS.cyl(0.02, 0.022, 2.96, C.bronceOsc, { x: x + Math.cos((k * Math.PI) / 8) * 0.392, y: F + 2.05, z: z + Math.sin((k * Math.PI) / 8) * 0.392 }, 6);
    const cy = F + 3.7;
    columnaS.lathe([[0.39, 0], [0.47, 0.04], [0.57, 0.16], [0.62, 0.38], [0.605, 0.64], [0.53, 0.84], [0.45, 0.93], [0.3, 1.02], [0, 1.03]], C.bronce, { x, y: cy, z }, 34);
    // la red de cadenas en zigzag, entre dos cordones, y las dos hileras de granadas
    const zig = Array.from({ length: 36 }, (_, k) => new THREE.Vector3(x + Math.cos((k * Math.PI) / 18) * 0.63, cy + (k % 2 ? 0.54 : 0.36), z + Math.sin((k * Math.PI) / 18) * 0.63));
    columnaS.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zig, true, "catmullrom", 0.05), 144, 0.013, 5, true), C.oroOsc);
    for (const y of [0.3, 0.6]) columnaS.torus(0.618, 0.024, C.bronceOsc, { x, y: cy + y, z, rx: Math.PI / 2 }, 7, 40);
    const granadas = Array.from({ length: 36 }, (_, k) => {
      const a = ((k % 18) / 18) * Math.PI * 2 + (k > 17 ? 0.175 : 0);
      return [x + Math.cos(a) * 0.65, cy + (k > 17 ? 0.66 : 0.24), z + Math.sin(a) * 0.65] as const;
    });
    cuentas(columnaS.con("liso"), granadas, 0.056, "#963f2c");
    bolitas(columnaS, granadas.map(([gx, gy, gz]) => [gx, gy + 0.058, gz] as const), 0.02, "#7c3324");
    columnaS.con("metal");
    // el capitel en forma de lirio: ocho pétalos que se vuelcan hacia afuera y ocho que asoman detrás (1 Reyes 7:19, 22)
    for (let k = 0; k < 16; k++) columnaS.add(k % 2 ? petaloDeLirio(0.46, 0.3, 0.12) : petaloDeLirio(0.62, 0.36, 0.34), k % 2 ? C.bronceOsc : C.bronce, new THREE.Matrix4().makeRotationY((k * Math.PI) / 8).setPosition(x, cy + 0.84, z).multiply(new THREE.Matrix4().makeTranslation(0.36, 0, 0)));
  }
  // sus nombres, a media columna: arriba del capitel quedaban fuera de la pantalla
  out.pillarLabels = { jaquin: new THREE.Vector3(-2.5, F + 1.3, 2.55), boaz: new THREE.Vector3(-2.5, F + 1.3, -2.55) };

  addMeshes(root, solid, solidS, { cast: true });
  out.alFrente = [...addMeshes(root, columna, columnaS, { cast: true })];
  const fadeMeshes = addMeshes(root, fade, fadeS, { cast: true, fade: true });
  out.fadeMeshes = fadeMeshes;
  out.techoMeshes = addMeshes(root, techo, null, { cast: true, fade: true });

  // puertas del Lugar Santo: de ciprés cubiertas de oro, con querubines y palmeras (1 Reyes 6:34-35)
  const doors: THREE.Object3D[] = [];
  for (const sg of [-1, 1]) {
    const piv = new THREE.Group();
    piv.position.set(T.frontX + T.wall + 0.02, F, sg * T.doorHalf);
    const dm = new GeoBuilder(), ds = new GeoBuilder();
    const lz = -sg * T.doorHalf / 2;
    ds.box(0.08, doorH, T.doorHalf - 0.03, C.oro, { x: 0, y: doorH / 2, z: lz });
    for (const y of [0.95, 2.45]) {
      // tablero enmarcado con una flor abierta (1 Reyes 6:32)
      ds.box(0.1, 0.05, 0.7, C.oroOsc, { x: 0, y: y + 0.58, z: lz });
      ds.box(0.1, 0.05, 0.7, C.oroOsc, { x: 0, y: y - 0.58, z: lz });
      ds.box(0.1, 1.16, 0.05, C.oroOsc, { x: 0, y, z: lz + 0.35 });
      ds.box(0.1, 1.16, 0.05, C.oroOsc, { x: 0, y, z: lz - 0.35 });
      ds.cyl(0.08, 0.08, 0.04, C.oroOsc, { x: 0.05, y, z: lz, rz: Math.PI / 2 }, 12);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        ds.sphere(0.055, C.oroOsc, { x: 0.05, y: y + Math.sin(a) * 0.16, z: lz + Math.cos(a) * 0.16 }, 6, 5);
      }
    }
    dm.box(0.04, doorH - 0.1, 0.06, C.cedroOsc, { x: -0.03, y: doorH / 2, z: -sg * 0.03 });
    addMeshes(piv, dm, ds);
    root.add(piv);
    doors.push(piv);
  }
  out.holyDoors = doors;
  out.alFrente.push(...doors);

  // el velo: azul, púrpura, carmesí y lino, con querubines (2 Crónicas 3:14)
  const veilH = H - 0.05;
  const stripe = ["#2b4775", "#563060", "#8f3236", "#ddd0b4"]; // los tintes de entonces: añil, múrice y grana, sobre lino
  const mkVeil = (sg: number) => {
    const piv = new THREE.Group();
    piv.position.set(T.veilX, F, sg * T.halfW);
    const vm = new GeoBuilder(), vs = new GeoBuilder();
    const n = 12;
    const w = T.halfW / n;
    for (let i = 0; i < n; i++) {
      const lz = -sg * (i + 0.5) * w;
      // la franja cae en pliegues que siguen de una a otra
      const g = new THREE.BoxGeometry(0.03, veilH, w + 0.002, 1, 1, 9), p = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) + 0.075 * Math.sin((p.getZ(k) + lz) * 13));
      g.computeVertexNormals();
      vm.con("lana").add(g, stripe[i % 4], { y: veilH / 2, z: lz });
    }
    for (let r = 0; r < 4; r++)
      for (let q = 0; q < 3; q++) {
        const lz = -sg * (0.6 + q * 1.15);
        const y = 0.9 + r * 1.45;
        // querubín bordado: cuerpo, cabeza y alas hacia arriba
        querubin(vs, { x: 0.09, y, z: lz, ry: Math.PI / 2, sx: 1.12, sy: 1.12 }, C.oro, C.oroOsc);
      }
    // la barra de la que cuelga, con sus corchetes de oro, y el fleco de abajo
    vs.cyl(0.045, 0.045, T.halfW, C.oro, { x: 0, y: veilH - 0.05, z: -sg * T.halfW / 2, rx: Math.PI / 2 }, 12);
    for (let k = 0; k < 14; k++) vs.torus(0.062, 0.013, C.oroOsc, { x: 0, y: veilH - 0.07, z: -sg * (0.14 + (k * (T.halfW - 0.25)) / 13) }, 4, 10);
    for (let k = 0; k < 40; k++) vs.sphere(1, k % 2 ? C.oro : C.oroOsc, { x: 0.075 * Math.sin(-sg * (0.05 + (k * (T.halfW - 0.1)) / 39) * 13), y: 0.05, z: -sg * (0.05 + (k * (T.halfW - 0.1)) / 39), sx: 0.024, sy: 0.06, sz: 0.024 }, 6, 4);
    addMeshes(piv, vm, vs, { cast: false });
    root.add(piv);
    return piv;
  };
  const left = mkVeil(-1), right = mkVeil(1);
  const tear = new THREE.Mesh(new THREE.BoxGeometry(0.1, veilH, 0.06), new THREE.MeshBasicMaterial({ color: "#fff6d5", toneMapped: false }));
  tear.position.set(T.veilX + 0.05, F + veilH, 0);
  tear.scale.y = 0.0001;
  tear.visible = false;
  root.add(tear);
  out.veil = { left, right, tear };

  // Lugar Santísimo: el arca con el propiciatorio y los dos grandes querubines (1 Reyes 6:23-28; 8:6-8)
  const holiest = new THREE.Group();
  const hm = new GeoBuilder(), hs = new GeoBuilder();
  const [ax, az] = POS.arca;
  // el arca de madera de acacia cubierta de oro, con su cornisa alrededor (Éxodo 25:10-11)
  hs.con("metal").box(0.64, 0.5, 1.08, C.oro, { x: ax, y: F + 0.35, z: az });
  hs.box(0.72, 0.07, 1.16, C.oroOsc, { x: ax, y: F + 0.09, z: az });
  hs.box(0.7, 0.05, 1.14, C.oroOsc, { x: ax, y: F + 0.58, z: az });
  hs.box(0.74, 0.06, 1.18, C.oro, { x: ax, y: F + 0.645, z: az }); // el propiciatorio
  for (const q of [-1, 1]) {
    for (let k = 0; k < 3; k++) hs.box(0.012, 0.34, 0.29, "#e2bd6c", { x: ax + q * 0.324, y: F + 0.34, z: az - 0.345 + k * 0.345 });
    for (let k = 0; k < 15; k++) hs.sphere(0.018, C.oroOsc, { x: ax + q * 0.365, y: F + 0.69, z: az - 0.55 + (k * 1.1) / 14 }, 7, 5);
    for (const p of [-1, 1]) hs.lathe([[0.05, 0], [0.06, 0.02], [0.035, 0.05], [0.045, 0.07]], C.oroOsc, { x: ax + q * 0.29, y: F, z: az + p * 0.5 }, 10);
  }
  for (const sg of [-1, 1]) {
    // los querubines del propiciatorio, arrodillados frente a frente, con las alas extendidas por encima (Éxodo 25:18-20)
    const kz = az + sg * 0.46;
    hs.lathe([[0, 0], [0.13, 0], [0.12, 0.05], [0.085, 0.13], [0.07, 0.2], [0.03, 0.26], [0, 0.26]], C.oro, { x: ax, y: F + 0.675, z: kz }, 14);
    hs.sphere(0.052, C.oro, { x: ax, y: F + 0.965, z: kz - sg * 0.03 }, 11, 9);
    for (const q of [-1, 1]) for (let k = 0; k < 5; k++) hs.sphere(1, k % 2 ? C.oroOsc : C.oro, { x: ax + q * (0.055 + k * 0.034), y: F + 1.0 - k * 0.026, z: kz - sg * (0.17 - k * 0.012), rx: sg * 0.42, sx: 0.022, sy: 0.012, sz: 0.215 - k * 0.018 }, 7, 6);
    // las varas, que se veían desde el Lugar Santo (1 Reyes 8:8), con sus anillos
    hs.cyl(0.03, 0.03, 2.4, C.oroOsc, { x: ax + 0.6, y: F + 0.2, z: az + sg * 0.62, rz: Math.PI / 2 }, 12);
    for (const p of [-0.24, 0.24]) hs.torus(0.045, 0.013, C.oroOsc, { x: ax + p, y: F + 0.2, z: az + sg * 0.6, ry: Math.PI / 2 }, 6, 14);
    // los grandes querubines de olivo cubiertos de oro, de cara a la casa: un ala toca la pared y la otra, la del compañero (2 Crónicas 3:10-13)
    const cz = sg * 1.9;
    hs.lathe([[0, 0], [0.44, 0], [0.43, 0.04], [0.36, 0.5], [0.3, 1.0], [0.23, 1.35], [0.26, 1.7], [0.24, 1.92], [0.12, 2.04], [0.085, 2.12], [0, 2.14]], C.oro, { x: ax, y: F, z: cz }, 26);
    for (let k = 0; k < 9; k++) { const a = -1.2 + k * 0.3; hs.sphere(1, C.oroOsc, { x: ax + Math.cos(a) * 0.36, y: F + 0.62, z: cz + Math.sin(a) * 0.36, sx: 0.02, sy: 0.56, sz: 0.02, rz: 0.12 * Math.cos(a), rx: -0.12 * Math.sin(a) }, 6, 6); }
    hs.torus(0.245, 0.03, C.oroOsc, { x: ax, y: F + 1.36, z: cz, rx: Math.PI / 2 }, 7, 24);
    hs.sphere(1, C.oro, { x: ax + 0.02, y: F + 2.3, z: cz, sx: 0.16, sy: 0.2, sz: 0.155 }, 16, 12);
    hs.sphere(1, C.oroOsc, { x: ax - 0.03, y: F + 2.35, z: cz, sx: 0.175, sy: 0.19, sz: 0.175 }, 14, 10);
    ala(hs, ax - 0.08, F + 1.92, cz - sg * 0.16, -sg, 1.68, 0.5);
    ala(hs, ax - 0.08, F + 1.92, cz + sg * 0.16, sg, T.halfW - 1.9 - 0.2, 0.5);
  }
  hm.box(0.02, 0.02, 0.02, C.oro, { x: ax, y: F, z: az });
  addMeshes(holiest, hm, hs, { cast: false });
  holiest.visible = false;
  root.add(holiest);
  const hr = new GeoBuilder();
  hr.box(T.veilX - T.backX + 0.02, 0.2, 2 * T.halfW + 0.02, C.cedroOsc, { x: (T.veilX + T.backX) / 2, y: F + 4.6, z: 0 });
  for (let x = T.backX + 0.4; x < T.veilX; x += 0.7) hr.box(0.12, 0.06, 2 * T.halfW, C.oroOsc, { x, y: F + 4.73, z: 0 });
  hr.box(0.24, H - 4.6, 2 * T.halfW, C.piedra, { x: T.veilX - 0.12, y: F + 4.6 + (H - 4.6) / 2, z: 0 });
  const holiestRoof = new THREE.Mesh(hr.build(), fadeMatte.clone());
  holiestRoof.castShadow = true;
  holiestRoof.receiveShadow = true;
  root.add(holiestRoof);
  out.holiestRoof = holiestRoof;
  out.holiest = holiest;
  out.holiestLightPos = new THREE.Vector3(ax + 0.4, F + 2.2, az);
}

// ---------------------------------------------------------------- lugares de servicio
function station(): StationVisual {
  return { built: new THREE.Group(), ruin: new THREE.Group(), anchors: {}, parts: {} };
}

/** Si se arman las ruinas: el templo que se ve desde la ciudad ya está restaurado y no las lleva. */
let conRuinas = true;
/** Lo que se ve de un lugar mientras no se restaura (three/ruinas.ts). */
function abandonado(st: StationVisual, armar: (r: GeoBuilder) => void) {
  if (!conRuinas) return;
  const r = new GeoBuilder({ cantos: 0.014 });
  armar(r);
  addMeshes(st.ruin, r);
}

// ---------------------------------------------------------------- piezas del servicio
const CEDRO = "#a06f42", CEDRO_OSC = "#704829", BARRO = "#b27350";

/** Una mesa de cedro de tablas, con sus patas torneadas: el tablero queda a la altura `h`. */
function mesaDeCedro(m: GeoBuilder, x: number, z: number, w: number, d: number, h: number, ry = 0) {
  poner(m, { x, z, ry }, (b) => {
    for (let k = 0; k < 4; k++) b.con("cedro").box(w - (k % 2) * 0.01, 0.05, d / 4 - 0.005, new THREE.Color(CEDRO).multiplyScalar(0.93 + ((k * 7) % 5) * 0.035), { y: h - 0.025, z: -d / 2 + ((k + 0.5) * d) / 4 });
    for (const q of [-1, 1]) {
      b.box(w - 0.16, 0.09, 0.03, CEDRO_OSC, { y: h - 0.095, z: q * (d / 2 - 0.07) });
      for (const p of [-1, 1]) b.lathe([[0.04, 0], [0.055, h * 0.05], [0.034, h * 0.14], [0.043, h * 0.42], [0.062, h * 0.55], [0.034, h * 0.64], [0.05, h * 0.8], [0.05, h - 0.05]], CEDRO_OSC, { x: p * (w / 2 - 0.08), z: q * (d / 2 - 0.08) }, 10);
    }
  }, { cantos: 0.012, clave: `mesa-cedro:${w}:${d}:${h}` });
}

/** Un cuerno del altar, que se abre hacia afuera. */
function cuerno(s: GeoBuilder, x: number, y: number, z: number, dx: number, dz: number, e = 1, color: string = C.bronce) {
  s.lathe([[0.17 * e, 0], [0.155 * e, 0.1 * e], [0.125 * e, 0.22 * e], [0.08 * e, 0.35 * e], [0.035 * e, 0.45 * e], [0, 0.48 * e]], color, { x, y, z, rx: dz * 0.2, rz: -dx * 0.2 }, 14);
}

/** Una lira de los levitas (el kinor): la caja, los dos brazos curvos, el yugo y sus cuerdas. De pie en el 0, hacia -z. */
function lira(m: GeoBuilder, s: GeoBuilder, t: { x: number; y: number; z: number; rz?: number }) {
  poner(m, t, (b) => {
    b.con("cedro").cuna(0.42, 0.24, 0.1, 0.05, CEDRO, { y: 0.12 });
    for (const p of [-1, 1]) b.add(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(new THREE.Vector3(p * 0.17, 0.2, 0), new THREE.Vector3(p * 0.3, 0.38, 0), new THREE.Vector3(p * 0.14, 0.52, 0), new THREE.Vector3(p * 0.26, 0.74, 0)), 12, 0.022, 7), CEDRO_OSC);
    b.cyl(0.018, 0.018, 0.6, CEDRO, { y: 0.71, rz: Math.PI / 2 }, 8);
  }, { cantos: 0, clave: "lira:madera" });
  poner(s, t, (b) => {
    for (let k = 0; k < 8; k++) b.con("metal").box(0.006, 0.55, 0.006, "#e3cf98", { x: -0.105 + k * 0.03, y: 0.44, z: -0.055 });
    b.box(0.26, 0.02, 0.02, C.oroOsc, { y: 0.16, z: -0.055 });
    for (const p of [-1, 1]) b.sphere(0.036, C.oro, { x: p * 0.3, y: 0.71 }, 9, 7);
    b.torus(0.05, 0.008, C.oroOsc, { y: 0.09, z: -0.055 }, 5, 16);
  }, { cantos: 0, clave: "lira:oro" });
}

/** Un toldo de lana que cae en ondas, con su fleco en el borde de abajo (`rx` lo inclina hacia +z). */
function toldo(m: GeoBuilder, x: number, y: number, z: number, w: number, d: number, rx: number, color: string) {
  const g = new THREE.BoxGeometry(w, 0.022, d, 16, 1, 6), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.09 * Math.cos((p.getX(i) / w) * Math.PI) * Math.cos((p.getZ(i) / d) * Math.PI) - 0.014 * Math.cos((p.getX(i) / w) * Math.PI * 8));
  g.computeVertexNormals();
  m.con("lana").add(g, color, { x, y, z, rx });
  const n = Math.round(w / 0.11), lado = rx < 0 ? -1 : 1, by = y - (Math.abs(Math.sin(rx)) * d) / 2, bz = z + (lado * Math.cos(rx) * d) / 2;
  for (let k = 0; k <= n; k++) m.lathe([[0, -0.13], [0.014, -0.12], [0.01, -0.05], [0.017, -0.03], [0, 0]], C.oroOsc, { x: x - w / 2 + 0.02 + (k * (w - 0.04)) / n, y: by - 0.014 * Math.cos((k / n - 0.5) * Math.PI * 8), z: bz }, 5);
  m.con(null);
}

/** Una rueda maciza de bronce con su aro y su cubo. */
function rueda(s: GeoBuilder, x: number, y: number, z: number, r: number, n = 18) {
  s.cyl(r * 0.86, r * 0.86, 0.03, C.bronceOsc, { x, y, z, rx: Math.PI / 2 }, n);
  s.torus(r * 0.9, r * 0.13, C.bronce, { x, y, z }, n < 18 ? 3 : 4, n < 18 ? n : 14);
  s.cyl(r * 0.24, r * 0.24, 0.07, C.bronce, { x, y, z, rx: Math.PI / 2 }, n < 18 ? 6 : 10);
}

/** El cuerpo del altar (el estrado de piedra y el bronce), con los cuernos de las esquinas que se pidan. */
function cuerpoDelAltar(m: GeoBuilder, s: GeoBuilder, x: number, z: number, top: number, cuernos: readonly (readonly [number, number])[]) {
  // el estrado de piedra, el zócalo y el cuerpo de bronce
  bloque(m, 3.9, 0.12, 3.9, "#d3bf9a", { x, y: 0.06, z }, 0.03);
  s.box(3.5, 0.2, 3.5, C.bronceOsc, { x, y: 0.2, z });
  s.box(3.38, 0.07, 3.38, C.oroOsc, { x, y: 0.33, z });
  s.box(3.2, 1.1, 3.2, C.bronce, { x, y: 0.88, z });
  for (let q = 0; q < 4; q++) {
    // en cada cara: cuatro tableros con su florón y, a media altura, el enrejado de bronce (Éxodo 27:4-5)
    poner(s, { x, z, ry: (q * Math.PI) / 2 }, (b) => {
      b.con("metal");
      for (let k = 0; k < 4; k++) {
        const px = -1.2 + k * 0.8;
        b.box(0.7, 0.4, 0.03, C.bronceOsc, { x: px, y: 0.6, z: 1.605 });
        b.box(0.6, 0.3, 0.035, C.bronce, { x: px, y: 0.6, z: 1.612 });
        florTallada(b, { x: px, y: 0.6, z: 1.628 }, 0.125, C.oroOsc, C.bronceOsc);
      }
      for (const y of [0.88, 1.16]) b.box(3.36, 0.045, 0.05, C.bronceOsc, { y, z: 1.65 });
      for (let k = 0; k < 24; k++) b.lathe([[0.012, 0], [0.024, 0.06], [0.012, 0.12], [0.024, 0.18], [0.012, 0.24]], C.bronce, { x: -1.61 + k * 0.14, y: 0.9, z: 1.65 }, 6);
    }, { cantos: 0.008, clave: "altar:cara" });
  }
  s.box(3.32, 0.1, 3.32, C.bronceOsc, { x, y: 1.3, z });
  s.box(3.5, 0.12, 3.5, C.oroOsc, { x, y: 1.42, z });
  for (const [dx, dz] of cuernos) cuerno(s, x + dx * 1.56, top - 0.03, z + dz * 1.56, dx, dz);
  m.con("tierra").box(2.96, 0.06, 2.96, "#3a332e", { x, y: top - 0.01, z });
  m.con(null);
}

/** La rampa del altar, al sur, con su pretil de piedra (en los lados que se pidan): no se sube por gradas (Éxodo 20:26). */
function rampaDelAltar(m: GeoBuilder, x: number, z: number, top: number, pretiles: readonly number[]) {
  m.add(wedge(1.5, top, 1.75), "#cfba94", { x, y: 0, z: z + 1.75 + 0.875 });
  for (const dx of pretiles) m.con("sillar").box(0.16, 0.15, 2.34, "#dccaa8", { x: x + dx * 0.78, y: top / 2 + 0.05, z: z + 2.625, rx: Math.atan2(top, 1.75) });
  m.con(null);
}

function buildAltar(): StationVisual {
  const st = station();
  const [x, z] = POS.altar;
  const top = 1.5;
  const m = new GeoBuilder({ cantos: 0.02 }), s = new GeoBuilder({ capa: "metal", cantos: 0.018 });
  cuerpoDelAltar(m, s, x, z, top, [[-1, -1], [-1, 1], [1, -1], [1, 1]]);
  // los anillos y las varas con que se llevaba (Éxodo 27:6-7)
  for (const dx of [-1, 1]) {
    for (const dz of [-1.1, 1.1]) s.torus(0.1, 0.025, C.oroOsc, { x: x + dx * 1.76, y: 0.74, z: z + dz }, 6, 16);
    s.cyl(0.05, 0.05, 3.7, C.bronce, { x: x + dx * 1.76, y: 0.74, z, rx: Math.PI / 2 }, 12);
    for (const dz of [-1.86, 1.86]) s.sphere(0.07, C.oroOsc, { x: x + dx * 1.76, y: 0.74, z: z + dz }, 10, 8);
  }
  rampaDelAltar(m, x, z, top, [-1, 1]);
  // los utensilios: el caldero, la pala, el garfio y los tazones (2 Crónicas 4:16)
  s.lathe([[0, 0.02], [0.15, 0.025], [0.24, 0.12], [0.25, 0.24], [0.22, 0.29], [0.25, 0.32], [0.235, 0.33], [0.2, 0.29], [0.21, 0.14], [0, 0.07]], C.bronce, { x: x + 2.25, y: 0, z: z + 1.4 }, 22);
  for (const q of [-1, 1]) s.torus(0.05, 0.012, C.bronceOsc, { x: x + 2.25 + q * 0.25, y: 0.24, z: z + 1.4, ry: Math.PI / 2 }, 6, 14);
  for (const [dz, largo] of [[0.72, 1.25], [0.5, 1.15]] as [number, number][]) s.cyl(0.018, 0.022, largo, C.bronceOsc, { x: x + 1.99, y: 0.6, z: z + dz, rz: 0.36 }, 8);
  s.box(0.03, 0.26, 0.22, C.bronce, { x: x + 2.24, y: 0.1, z: z + 0.72, rz: 0.36 });
  s.add(new THREE.TorusGeometry(0.07, 0.014, 6, 12, Math.PI * 1.3), C.bronce, { x: x + 2.2, y: 0.09, z: z + 0.5, rz: 2.4 });
  for (let k = 0; k < 3; k++) s.lathe([[0, 0], [0.05, 0], [0.12, 0.05], [0.13, 0.08], [0.11, 0.075], [0, 0.03]], k % 2 ? C.bronce : C.oroOsc, { x: x + 2.3, y: k * 0.045, z: z + 0.05 }, 18);
  addMeshes(st.built, m, s);
  st.anchors.fire = new THREE.Vector3(x, top + 0.05, z);
  st.anchors.offer = new THREE.Vector3(x, top + 0.35, z);

  abandonado(st, (r) => ruinaDelAltar(r, x, z, top, (p, b, cuernos) => cuerpoDelAltar(p, b, x, z, top, cuernos), (b) => cuerno(b, 0, 0, 0, 0, 0), (p, pretiles) => rampaDelAltar(p, x, z, top, pretiles)));
  return st;
}

/** Un buey de bronce fundido, de pie, mirando hacia `face`. */
function ox(b: GeoBuilder, x: number, z: number, face: number, color: THREE.ColorRepresentation) {
  poner(b, { x, z, ry: -face }, (g) => {
    g.con("metal");
    const osc = new THREE.Color(color).multiplyScalar(0.82);
    // el lomo, la cruz de los hombros, las ancas y la panza
    g.sphere(1, color, { x: -0.04, y: 0.6, sx: 0.46, sy: 0.235, sz: 0.215 }, 13, 9);
    g.sphere(1, color, { x: 0.22, y: 0.64, sx: 0.22, sy: 0.265, sz: 0.22 }, 11, 8);
    g.sphere(1, color, { x: -0.32, y: 0.62, sx: 0.19, sy: 0.24, sz: 0.215 }, 11, 8);
    // el cuello con su papada y la cabeza
    g.sphere(1, color, { x: 0.41, y: 0.72, sx: 0.19, sy: 0.17, sz: 0.135, rz: 0.35 }, 10, 7);
    g.sphere(1, osc, { x: 0.42, y: 0.56, sx: 0.09, sy: 0.15, sz: 0.045 }, 9, 7);
    g.sphere(1, color, { x: 0.58, y: 0.79, sx: 0.13, sy: 0.115, sz: 0.105, rz: -0.35 }, 10, 7);
    g.sphere(1, osc, { x: 0.685, y: 0.735, sx: 0.075, sy: 0.066, sz: 0.078, rz: -0.35 }, 8, 6);
    g.add(new THREE.TorusGeometry(0.135, 0.019, 5, 10, Math.PI), C.oroOsc, { x: 0.55, y: 0.95, ry: Math.PI / 2, rz: 0, rx: Math.PI });
    for (const q of [-1, 1]) {
      g.sphere(1, osc, { x: 0.52, y: 0.83, z: q * 0.13, sx: 0.03, sy: 0.034, sz: 0.066 }, 7, 5);
      g.sphere(0.015, "#2b1a10", { x: 0.655, y: 0.815, z: q * 0.082 }, 6, 5);
      for (const [px, adelante] of [[0.25, 1], [-0.33, 0]] as const) {
        g.sphere(1, color, { x: px, y: 0.45, z: q * 0.125, sx: 0.1, sy: 0.17, sz: 0.075 }, 9, 7);
        g.lathe([[0.046, 0.07], [0.034, 0.12], [0.032, 0.2], [0.046, 0.26], [0.058, 0.4]], color, { x: px + (adelante ? 0.01 : -0.02), z: q * 0.125 }, 9);
        g.lathe([[0.056, 0], [0.05, 0.05], [0.042, 0.08], [0, 0.08]], osc, { x: px + (adelante ? 0.015 : -0.015), z: q * 0.125 }, 9);
      }
    }
    // la cola, con su mechón
    g.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.48, 0.74, 0), new THREE.Vector3(-0.58, 0.6, 0.02), new THREE.Vector3(-0.53, 0.32, 0.03)), 8, 0.015, 5), osc);
    g.sphere(1, osc, { x: -0.53, y: 0.29, z: 0.03, sx: 0.025, sy: 0.06, sz: 0.025 }, 7, 5);
  }, { cantos: 0, clave: `buey:${new THREE.Color(color).getHexString()}` });
}

/** La basa de un lavatorio: sus molduras, un tablero en cada cara y las ruedas de bronce (1 Reyes 7:27-36). Sin `tableros` queda la armazón, y `coja`, con una rueda menos. */
function basa(b: GeoBuilder, tableros: boolean, coja = false) {
  if (tableros) b.con("metal").box(0.56, 0.46, 0.56, C.bronceOsc, { y: 0.47 });
  b.con("metal").box(0.68, 0.07, 0.68, C.bronce, { y: 0.22 });
  if (tableros) b.box(0.68, 0.07, 0.68, C.bronce, { y: 0.72 });
  else {
    for (const q of [-1, 1]) {
      b.box(0.68, 0.07, 0.08, C.bronce, { y: 0.72, z: q * 0.3 });
      b.box(0.08, 0.07, 0.52, C.bronce, { x: q * 0.3, y: 0.72 });
    }
    // del cuello redondo quedó un pedazo, donde lo arrancaron
    if (!coja) b.add(new THREE.LatheGeometry([[0.24, 0.7], [0.3, 0.7], [0.3, 0.76], [0.27, 0.83], [0.25, 0.83], [0.25, 0.76], [0.24, 0.7]].map(([r, y]) => new THREE.Vector2(r, y)), 7, 0.5, 1.7), C.bronceOsc);
  }
  for (let q = 0; q < 4; q++) {
    const S = Math.sin((q * Math.PI) / 2), K = Math.cos((q * Math.PI) / 2), ry = (q * Math.PI) / 2;
    b.box(0.06, 0.46, 0.06, C.bronce, { x: (S + K) * 0.29, y: 0.47, z: (K - S) * 0.29 });
    if (!tableros) continue;
    b.box(0.38, 0.3, 0.02, C.bronce, { x: S * 0.285, y: 0.47, z: K * 0.285, ry });
    // en los tableros, querubines y palmeras (1 Reyes 7:29, 36)
    if (q % 2) querubin(b, { x: S * 0.295, y: 0.46, z: K * 0.295, ry, sx: 0.36, sy: 0.38, sz: 0.6 }, C.oroOsc, C.bronce);
    else palmeraTallada(b, { x: S * 0.295, y: 0.465, z: K * 0.295, ry, sx: 0.25, sy: 0.2, sz: 0.5 }, C.oroOsc, C.bronce);
  }
  for (const dx of [-0.24, 0.24]) for (const dz of [-0.34, 0.34]) if (!coja || dx < 0 || dz < 0) rueda(b, dx, 0.145, dz, 0.145, tableros ? 18 : 12);
  for (const dx of [-0.24, 0.24]) b.cyl(0.022, 0.022, 0.72, C.bronceOsc, { x: dx, y: 0.145, rx: Math.PI / 2 }, 7);
}
/** La fuente redonda de un lavatorio, sobre su cuello (desde y = 0). */
function fuenteDeBasa(b: GeoBuilder, y = 0) {
  b.con("metal").lathe([[0.2, 0], [0.17, 0.04], [0.24, 0.08], [0.34, 0.17], [0.375, 0.25], [0.385, 0.27], [0.35, 0.27], [0.3, 0.19], [0, 0.15]], C.bronce, { y }, 26);
}

/** El tazón del mar de bronce, con el labio de lirio y sus calabazas (1 Reyes 7:23-26). `viejo`: el abandonado, con más puntos (para las manchas) y por dentro la costra que dejó el agua. */
function tazonDelMar(s: GeoBuilder, x: number, z: number, viejo = false) {
  const perfil: [number, number][] = [[0, 0.95], [1.0, 0.97], [1.35, 1.03], [1.62, 1.13], [1.84, 1.28], [2.0, 1.47], [2.1, 1.68], [2.15, 1.9], [2.19, 2.08], [2.27, 2.17], [2.38, 2.22], [2.39, 2.26], [2.33, 2.29], [2.2, 2.25], [2.1, 2.18], [2.06, 1.95], [1.98, 1.68], [1.8, 1.45], [1.45, 1.27], [0.9, 1.15], [0, 1.14]];
  if (viejo) {
    const fino = (l: [number, number][]) => l.flatMap((p, i) => {
      const q = l[i + 1], n = q && q[0] > 1.2 && p[0] > 1.2 ? Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.12)) : 1;
      return Array.from({ length: n }, (_, k): [number, number] => (q ? [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n] : p));
    });
    s.con("metal").lathe(fino(perfil.slice(2, 15)), C.bronce, { x, y: 0, z }, 64);
    s.lathe(fino([perfil[14], perfil[15]]), "#8d5c33", { x, y: 0, z }, 64);
    s.con("revoque").lathe(fino(perfil.slice(15)), "#77705a", { x, y: 0, z }, 64);
    s.con("metal");
  } else s.lathe(perfil, C.bronce, { x, y: 0, z }, 56);
  // el labio como flor de lirio y, debajo, dos hileras de calabazas (1 Reyes 7:24, 26)
  for (let k = 0; k < 28; k++) {
    const a = (k / 28) * Math.PI * 2;
    s.sphere(1, "#b5814e", { x: x + Math.cos(a) * 2.245, y: 2.06, z: z + Math.sin(a) * 2.245, ry: -a, rz: -0.36, sx: 0.045, sy: 0.2, sz: 0.2 }, 9, 7);
  }
  for (const [y, r, fila] of [[1.76, 2.13, 0], [1.6, 2.075, 1]] as const) {
    s.torus(r + 0.012, 0.014, C.bronceOsc, { x, y: y + 0.075, z, rx: Math.PI / 2 }, 5, 56);
    for (const par of [0, 1]) cuentas(s, Array.from({ length: 22 }, (_, k) => {
      const a = ((k * 2 + par + fila * 0.5) / 44) * Math.PI * 2;
      return [x + Math.cos(a) * (r + 0.02), y, z + Math.sin(a) * (r + 0.02)] as const;
    }), 0.054, par ? C.bronceOsc : C.oroOsc);
  }
}

function buildSea(out: Partial<WorldVisual>): StationVisual {
  const st = station();
  const [x, z] = POS.fuente;
  const s = new GeoBuilder({ capa: "metal" }), m = new GeoBuilder({ cantos: 0.02 });
  // el enlosado redondo donde se asienta
  m.con("sillar").cyl(2.34, 2.4, 0.07, C.piedraClara, { x, y: 0.035, z }, 44);
  // doce bueyes: tres miran a cada punto cardinal, con las ancas hacia adentro (1 Reyes 7:25)
  for (let q = 0; q < 4; q++) {
    const base = (q * Math.PI) / 2;
    for (const d of [-0.42, 0, 0.42]) {
      const a = base + d;
      ox(s, x + Math.cos(a) * 1.42, z + Math.sin(a) * 1.42, base, d ? C.bronce : "#b5814e");
    }
  }
  tazonDelMar(s, x, z);
  addMeshes(st.built, m, s);
  // los diez lavatorios sobre basas con ruedas (1 Reyes 7:27-39)
  const lav = new GeoBuilder({ capa: "metal" });
  for (const [lx, lz] of LAVERS) poner(lav, { x: lx, z: lz }, (b) => {
    basa(b, true);
    fuenteDeBasa(b, 0.75);
  }, { cantos: 0.012, clave: "basa" });
  addMeshes(st.built, null, lav);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(2.08, 56).rotateX(-Math.PI / 2),
    conOndas(new THREE.MeshPhongMaterial({ color: "#3f8199", shininess: 110, specular: new THREE.Color("#ffffff"), transparent: true, opacity: 0.92 })),
  );
  water.position.set(x, 1.98, z);
  st.built.add(water);
  out.water = water;
  st.anchors.water = new THREE.Vector3(x, 2.0, z);

  // abandonado: Acaz quitó el mar de sobre los bueyes y lo puso sobre un enlosado (2 Reyes 16:17)
  abandonado(st, (r) => ruinaDelMar(r, x, z, (b) => tazonDelMar(b, x, z, true)));
  abandonado(st, (r) => ruinaDeLasBasas(r, LAVERS, (b, coja) => basa(b, false, coja), fuenteDeBasa));
  return st;
}

function buildLenera(): StationVisual {
  const st = station();
  const [x, z] = POS.lenera;
  const m = new GeoBuilder();
  // los cuatro postes en su basa de piedra, las vigas, las cañas y el barro del techo
  for (const dx of [-1.75, 1.75]) for (const dz of [-1.05, 1.05]) {
    bloque(m, 0.36, 0.16, 0.36, C.piedraOsc, { x: x + dx, y: 0.08, z: z + dz }, 0.03);
    m.con("viga").cyl(0.085, 0.1, 2.2, "#7a5535", { x: x + dx, y: 1.24, z: z + dz }, 12);
  }
  for (const dz of [-1.05, 1.05]) m.con("viga").box(4.1, 0.16, 0.16, "#6c4a2e", { x, y: 2.36 - dz * 0.12, z: z + dz });
  for (let k = 0; k < 9; k++) m.con("viga").cyl(0.05, 0.055, 2.9, k % 2 ? "#7a5535" : "#6c4a2e", { x: x - 1.9 + k * 0.475, y: 2.47, z: z - 0.03, rx: Math.PI / 2 + 0.12 }, 9);
  m.con("paja").box(4.24, 0.07, 2.84, "#b59a68", { x, y: 2.55, z: z - 0.03, rx: 0.12 });
  m.con("terrado").box(4.3, 0.08, 2.76, "#c3b394", { x, y: 2.62, z: z - 0.03, rx: 0.12 });
  for (let k = 0; k < 12; k++) m.con("cedro").box(0.292, 1.96, 0.05, new THREE.Color(CEDRO_OSC).multiplyScalar(0.95 + ((k * 5) % 4) * 0.07), { x: x - 1.61 + k * 0.293, y: 1.0, z: z - 1.08 });
  // la leña apilada: dos rimeros, y otro de ramas delgadas
  lena(m, { x: x - 0.95, z: z - 0.42, ry: Math.PI / 2 }, { filas: [7, 6, 7, 6, 5, 4], largo: 1.15, r: 0.088 });
  lena(m, { x: x + 0.55, z: z - 0.42, ry: Math.PI / 2 }, { filas: [7, 6, 7, 6, 5], largo: 1.15, r: 0.088 });
  lena(m, { x: x - 0.7, z: z + 0.72 }, { filas: [6, 5, 4], largo: 0.9, r: 0.045 });
  // el tajo con su hacha clavada
  m.con("corteza").lathe([[0.31, 0], [0.27, 0.1], [0.265, 0.44], [0.255, 0.45]], "#7d6248", { x: x + 1.2, z: z + 0.7 }, 18);
  m.con("cedro").add(new THREE.CircleGeometry(0.258, 18), "#c49a66", { x: x + 1.2, y: 0.451, z: z + 0.7, rx: -Math.PI / 2 });
  m.con("cedro").cyl(0.02, 0.026, 0.72, CEDRO, { x: x + 1.4, y: 0.72, z: z + 0.7, rz: -0.95 }, 9);
  poner(m, { x: x + 1.12, y: 0.5, z: z + 0.7, rz: -0.95 }, (b) => void b.con("metal").add(new THREE.CylinderGeometry(0.1, 0.035, 0.17, 3, 1), "#9a9894", { rx: 0, sz: 0.28, y: -0.02 }), { cantos: 0 });
  m.con(null);
  addMeshes(st.built, m);
  st.anchors.pile = new THREE.Vector3(POS.lenaPile[0], 0, POS.lenaPile[1]);

  abandonado(st, (r) => ruinaDeLaLenera(r, x, z));
  return st;
}

function buildPrensa(out: Partial<WorldVisual>): StationVisual {
  const st = station();
  const [x, z] = POS.prensa;
  const m = new GeoBuilder();
  // la pila de piedra donde se machacan las olivas, con su pivote y la pasta
  m.con("sillar").lathe([[0, 0], [1.0, 0], [1.03, 0.06], [0.98, 0.12], [0.97, 0.44], [1.04, 0.52], [1.03, 0.6], [0.94, 0.63], [0.84, 0.58], [0.8, 0.38], [0, 0.33]], "#c2b496", { x, y: 0, z }, 34);
  m.con("tierra").cyl(0.8, 0.8, 0.03, "#565235", { x, y: 0.385, z }, 30);
  m.con("sillar").lathe([[0.24, 0.36], [0.2, 0.46], [0.14, 0.66], [0.13, 0.72], [0.17, 0.77], [0.17, 0.86], [0.1, 0.92], [0, 0.93]], "#c2b496", { x, z }, 18);
  for (let k = 0; k < 34; k++) m.con("liso").sphere(0.036, ["#4b5526", "#5a3048", "#5d6a30"][k % 3], { x: x + Math.cos(k * 2.4) * (0.2 + (k % 7) * 0.08), y: 0.415, z: z + Math.sin(k * 2.4) * (0.2 + (k % 7) * 0.08), sy: 0.85 }, 7, 5);
  for (let k = 0; k < 4; k++) vasija(m, k % 2 ? "cantaro" : "anfora", { x: x + 1.3, z: z - 0.75 + k * 0.42, sx: k % 2 ? 1.05 : 0.86, sy: k % 2 ? 1.05 : 0.86, sz: k % 2 ? 1.05 : 0.86 }, { fina: true });
  cesta(m, { x: x - 1.25, z: z + 0.5, sx: 1.6, sy: 1.6, sz: 1.6 }, "aceitunas", { fina: true, asa: true });
  // la prensa de viga: los pilares, el madero, los capachos que se exprimen y las piedras que cuelgan (nada en cruz)
  for (const dz of [-0.17, 0.17]) bloque(m, 0.34, 1.5, 0.2, "#c2b496", { x: x - 1.2, y: 0.75, z: z - 0.95 + dz * 1.25 }, 0.03);
  m.con("viga").cyl(0.085, 0.1, 2.75, "#7a5535", { x: x + 0.1, y: 1.12, z: z - 0.95, rz: Math.PI / 2 - 0.08 }, 12);
  for (let k = 0; k < 5; k++) m.con("cesta").cyl(0.27, 0.27, 0.085, k % 2 ? "#a5854f" : "#8f7040", { x: x - 0.55, y: 0.3 + k * 0.093, z: z - 0.95 }, 20);
  m.con("sillar").cyl(0.36, 0.4, 0.25, "#b8aa8c", { x: x - 0.55, y: 0.125, z: z - 0.95 }, 22);
  m.con("cedro").cyl(0.24, 0.24, 0.07, CEDRO, { x: x - 0.55, y: 0.79, z: z - 0.95 }, 18);
  m.cyl(0.05, 0.05, 0.3, CEDRO_OSC, { x: x - 0.55, y: 0.95, z: z - 0.95 }, 10);
  for (const dx of [0.75, 1.25]) {
    m.con("paja").cyl(0.018, 0.018, 0.5, "#a88a52", { x: x + dx, y: 0.8, z: z - 0.95 }, 7);
    m.con("campo").sphere(0.2, "#b3a68c", { x: x + dx, y: 0.42, z: z - 0.95, sy: 1.15, sx: 0.85, sz: 0.85 }, 12, 9);
  }
  m.con(null);
  addMeshes(st.built, m);
  // la muela que gira cuando hay trabajo
  const mill = new THREE.Group();
  mill.position.set(x, 0, z);
  const mb = new GeoBuilder();
  // la muela rueda de canto: su eje es el madero que se empuja
  mb.con("sillar").lathe([[0, -0.13], [0.36, -0.13], [0.42, -0.09], [0.42, 0.09], [0.36, 0.13], [0, 0.13]], "#b8ab90", { x: 0.42, y: 0.81, z: 0, rz: Math.PI / 2 }, 30);
  mb.con("viga").cyl(0.045, 0.055, 1.6, "#7a5535", { x: 0.8, y: 0.81, z: 0, rz: Math.PI / 2 }, 10);
  addMeshes(mill, mb);
  st.built.add(mill);
  st.parts.mill = mill;
  out.millstone = mill;
  st.anchors.pile = new THREE.Vector3(POS.prensaPile[0], 0, POS.prensaPile[1]);

  abandonado(st, (r) => ruinaDeLaPrensa(r, x, z));
  return st;
}

function buildHorno(out: Partial<WorldVisual>): StationVisual {
  const st = station();
  const [x, z] = POS.horno;
  const m = new GeoBuilder();
  // el horno de barro: el ruedo de piedras, la cúpula, la boca de dovelas y el respiradero
  brocal(m, { x: x - 0.4, z }, 0.9, 0.36, 15, 2, "#b9ab8e", { grueso: 0.18, capa: "campo", desparejo: 0.35 });
  m.con("revoque").lathe([[0.94, 0.34], [0.965, 0.55], [0.93, 0.82], [0.83, 1.08], [0.66, 1.29], [0.42, 1.43], [0.2, 1.49], [0.17, 1.62], [0.21, 1.66], [0.13, 1.67], [0.12, 1.5]], "#bb8762", { x: x - 0.4, z }, 34);
  m.con("liso").cyl(0.125, 0.125, 0.02, "#241710", { x: x - 0.4, y: 1.63, z }, 14);
  m.cyl(0.34, 0.34, 0.06, "#1d120c", { x: x - 0.4, y: 0.62, z: z - 0.94, rx: Math.PI / 2 }, 22);
  // el arco de la boca: nueve dovelas en cuña, con la clave arriba
  poner(m, { x: x - 0.4, y: 0.62, z: z - 0.95, rx: -Math.PI / 2 }, (b) => {
    for (let k = 0; k < 9; k++) {
      const a = (k / 8 - 0.5) * (Math.PI + 0.62);
      b.con("sillar").cuna(k === 4 ? 0.21 : 0.196, k === 4 ? 0.23 : 0.19, 0.16, 0.4, piedraSuelta("#c2b496", (k * 0.37) % 1, (k * 0.61) % 1), { x: Math.sin(a) * 0.4, z: Math.cos(a) * 0.4, ry: a });
    }
  }, { cantos: 0.014 });
  bloque(m, 0.95, 0.09, 0.34, "#c6b999", { x: x - 0.4, y: 0.33, z: z - 1.02 }, 0.02);
  // la mesa de amasar, con la masa, la harina y las tortas
  mesaDeCedro(m, x + 0.95, z + 0.1, 1.5, 0.8, 0.84);
  m.con("revoque").sphere(0.19, "#eadcbc", { x: x + 0.62, y: 0.87, z: z + 0.1, sy: 0.5 }, 16, 9);
  m.con("tierra").cyl(0.24, 0.26, 0.008, "#efe6d2", { x: x + 0.62, y: 0.845, z: z + 0.1 }, 18);
  for (let k = 0; k < 5; k++) m.con("revoque").lathe([[0, 0], [0.13, 0], [0.145, 0.018], [0.125, 0.036], [0, 0.042]], k % 2 ? "#cf9a5a" : "#c08a4c", { x: x + 1.2 + (k % 2) * 0.03, y: 0.84 + k * 0.036, z: z + 0.2 }, 18);
  m.con("cedro").cyl(0.028, 0.028, 0.4, CEDRO, { x: x + 0.95, y: 0.868, z: z - 0.12, rz: Math.PI / 2, ry: 0.5 }, 10);
  vasija(m, "jarra", { x: x + 1.5, y: 0.84, z: z - 0.1, sx: 0.8, sy: 0.8, sz: 0.8 }, { fina: true, color: BARRO });
  // los sacos de flor de harina y la leña
  saco(m, { x: x + 0.6, z: z - 0.75, sx: 1.45, sy: 1.4, sz: 1.45 }, { abierto: true });
  saco(m, { x: x + 1.15, z: z - 0.72, sx: 1.4, sy: 1.4, sz: 1.4 });
  lena(m, { x: x - 1.56, z: z + 0.62, ry: 0.15 }, { filas: [4, 3, 2], largo: 0.75, r: 0.062 });
  m.con(null);
  addMeshes(st.built, m);
  // lo que se ve adentro: rojo vivo abajo, junto a las brasas, y casi negro arriba
  const dentro = new THREE.CircleGeometry(0.33, 22), puntos = dentro.attributes.position, rojo = new Float32Array(puntos.count * 3);
  for (let i = 0; i < puntos.count; i++) {
    const k = Math.max(0, 0.62 - puntos.getY(i) * 1.7);
    rojo.set([0.05 + k * 0.75, 0.012 + k * k * 0.24, 0.006 + k * k * 0.025], i * 3);
  }
  dentro.setAttribute("color", new THREE.BufferAttribute(rojo, 3));
  const glow = new THREE.Mesh(dentro, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  glow.position.set(x - 0.4, 0.62, z - 0.975);
  glow.rotation.y = Math.PI;
  st.built.add(glow);
  out.ovenGlow = glow;
  st.anchors.pile = new THREE.Vector3(POS.hornoPile[0], 0, POS.hornoPile[1]);
  st.anchors.mouth = new THREE.Vector3(x - 0.4, 0.7, z - 1.0);

  abandonado(st, (r) => ruinaDelHorno(r, x, z));
  return st;
}

/** Una puerta de cedro con su marco de piedra, en un muro que mira a +z (o a -z). */
function portada(b: GeoBuilder, x: number, z: number, lado: number, w: number, h: number) {
  poner(b, { x, z, ry: lado > 0 ? 0 : Math.PI }, (g) => {
    for (const q of [-1, 1]) g.con("sillar").box(0.13, h, 0.12, C.piedraClara, { x: q * (w / 2 + 0.065), y: h / 2, z: 0.03 });
    g.con("sillar").box(w + 0.42, 0.18, 0.15, C.piedraClara, { y: h + 0.09, z: 0.035 });
    g.con("sillar").box(w + 0.3, 0.05, 0.2, C.piedraOsc, { y: 0.025, z: 0.06 });
  }, { cantos: 0.015, clave: `portada:${w}:${h}` });
  puertaDeCedro(b, { x, z: z + lado * 0.03, ry: lado > 0 ? 0 : Math.PI }, w, h);
}

function smallHouse(b: GeoBuilder, x: number, z: number, w: number, d: number, h: number, doorSide: number, color: string = C.piedra) {
  blockWall(b, "x", x - w / 2, x + w / 2, z, d, Array.from({ length: 4 }, (_, i) => ({ h: h / 4, color: i === 0 ? C.piedraOsc : color, len: 1.1 })));
  b.box(w + 0.2, 0.16, d + 0.2, C.cedroOsc, { x, y: h + 0.08, z });
  b.box(w + 0.24, 0.2, 0.1, C.piedraClara, { x, y: h + 0.26, z: z + doorSide * (d / 2 + 0.05) });
  portada(b, x, z + (doorSide * d) / 2, doorSide, 0.8, 1.5);
}

function buildCamIncienso(): StationVisual {
  const st = station();
  const [x, z] = POS.camIncienso;
  const m = new GeoBuilder(), s = new GeoBuilder({ capa: "metal" });
  smallHouse(m, x, z - 0.2, 3.0, 1.8, 2.5, 1);
  // el toldo y la mesa con el mortero y las especias aromáticas (Éxodo 30:34)
  toldo(m, x, 2.12, z + 1.12, 3.0, 1.15, 0.25, "#8d5147");
  for (const dx of [-1.42, 1.42]) m.con("viga").cyl(0.035, 0.045, 1.98, "#7a5535", { x: x + dx, y: 0.99, z: z + 1.6 }, 9);
  mesaDeCedro(m, x + 0.35, z + 1.0, 1.85, 0.66, 0.79);
  s.lathe([[0, 0], [0.1, 0], [0.085, 0.03], [0.1, 0.06], [0.145, 0.14], [0.16, 0.2], [0.14, 0.2], [0.11, 0.1], [0, 0.07]], C.bronce, { x: x - 0.32, y: 0.79, z: z + 1.0 }, 20);
  s.lathe([[0, 0], [0.03, 0.01], [0.034, 0.05], [0.016, 0.09], [0.018, 0.27], [0.026, 0.3], [0, 0.31]], C.bronceOsc, { x: x - 0.32, y: 0.86, z: z + 1.0, rz: 0.32 }, 9);
  const spice = ["#f3eedf", "#c99a4a", "#7a5a3a", "#9aa65a"];
  spice.forEach((c, i) => {
    m.con("barro").lathe([[0, 0], [0.055, 0], [0.06, 0.015], [0.11, 0.06], [0.125, 0.09], [0.11, 0.09], [0.09, 0.06], [0, 0.05]], BARRO, { x: x + 0.05 + i * 0.3, y: 0.79, z: z + 1.05 }, 18);
    m.con("tierra").lathe([[0.1, 0.075], [0.07, 0.115], [0.03, 0.15], [0, 0.16]], c, { x: x + 0.05 + i * 0.3, y: 0.79, z: z + 1.05 }, 14);
  });
  // las hierbas atadas, secándose bajo el toldo
  for (let k = 0; k < 6; k++) m.con("paja").lathe([[0, 0], [0.012, -0.04], [0.02, -0.08], [0.075, -0.24], [0.05, -0.31], [0, -0.32]], ["#7c8a48", "#9a8f55", "#6f7a3a"][k % 3], { x: x - 1.15 + k * 0.42, y: 2.1, z: z + 0.78 }, 9);
  vasija(m, "cantaro", { x: x + 1.55, z: z + 1.1, sx: 0.9, sy: 0.9, sz: 0.9 }, { fina: true });
  saco(m, { x: x - 1.15, z: z + 0.98, sx: 1.15, sy: 1.15, sz: 1.15 }, { abierto: true });
  m.con(null);
  addMeshes(st.built, m, s);
  st.anchors.pile = new THREE.Vector3(POS.camInciensoPile[0], 0, POS.camInciensoPile[1]);

  abandonado(st, (r) => ruinaDelIncienso(r, x, z));
  return st;
}

function buildCamaras(out: Partial<WorldVisual>): StationVisual {
  const st = station();
  const [x, z] = POS.camaras;
  const m = new GeoBuilder();
  const w = 8.0, d = 2.3, h = 3.0;
  blockWall(m, "x", x - w / 2, x + w / 2, z, d, Array.from({ length: 5 }, (_, i) => ({ h: h / 5, color: i === 0 ? C.piedraOsc : i === 4 ? C.piedraClara : C.piedra, len: 1.3 })));
  m.box(w + 0.3, 0.2, d + 0.3, C.cedroOsc, { x, y: h + 0.1, z });
  m.box(w + 0.3, 0.26, 0.12, C.piedraClara, { x, y: h + 0.32, z: z + d / 2 + 0.1 });
  m.box(w, 0.2, 0.05, C.cedro, { x, y: h - 0.6, z: z + d / 2 + 0.03 });
  for (const dx of [-3, -1, 1, 3]) {
    portada(m, x + dx, z + d / 2, 1, 0.9, 1.7);
  }
  // las cabezas de las vigas del techo asoman en la fachada
  for (let k = 0; k < 15; k++) m.con("viga").cyl(0.055, 0.055, 0.2, "#6c4a2e", { x: x - w / 2 + 0.3 + (k * (w - 0.6)) / 14, y: h - 0.32, z: z + d / 2 + 0.07, rx: Math.PI / 2 }, 9);
  for (const q of [-1, 1]) vasija(m, "tinaja", { x: x + q * 4.35, z: z + d / 2 + 0.35 }, { fina: true });
  m.con(null);
  addMeshes(st.built, m);
  // montones de diezmos que crecen con la abundancia (2 Crónicas 31:6)
  const heaps: THREE.Object3D[] = [];
  const heapSpots: [number, number, string][] = [
    [x - 2.0, z + 1.85, "#d9b44a"], [x + 2.0, z + 1.85, "#c79a3c"], [x - 3.4, z + 1.75, "#a8763c"], [x + 3.4, z + 1.75, "#d9b44a"],
  ];
  for (const [hx, hz, col] of heapSpots) {
    const g = new THREE.Group();
    g.position.set(hx, 0, hz);
    // el grano amontonado (lo que crece) y, junto al muro, una cesta y un saco
    const grano = new THREE.Group(), hb = new GeoBuilder(), aparte = new GeoBuilder();
    hb.con("paja").lathe([[0.64, 0], [0.57, 0.08], [0.43, 0.27], [0.27, 0.47], [0.13, 0.62], [0, 0.68]], col, {}, 24);
    for (let k = 0; k < 4; k++) hb.con("liso").sphere(0.06, pick(["#8c3040", "#5d6a30", "#c8752e"]), { x: rr(-0.4, 0.4), y: 0.06, z: 0.42 + rr(-0.3, 0.4) * 0.4 }, 10, 8);
    cesta(aparte, { x: 0.4, z: -0.46, sx: 1.2, sy: 1.2, sz: 1.2 }, heaps.length % 2 ? "higos" : "granadas", { fina: true });
    saco(aparte, { x: -0.34, z: -0.44, sx: 1.15, sy: 1.15, sz: 1.15 }, { abierto: heaps.length % 2 === 0 });
    addMeshes(grano, hb);
    g.add(grano);
    addMeshes(g, aparte);
    g.visible = false;
    st.built.add(g);
    heaps.push(g);
  }
  out.heaps = heaps;
  st.anchors.door = new THREE.Vector3(POS.camarasDoor[0], 0, POS.camarasDoor[1]);

  abandonado(st, (r) => ruinaDeLasCamaras(r, x, z));
  return st;
}

function buildCoro(): StationVisual {
  const st = station();
  const [x, z] = POS.coro;
  const m = new GeoBuilder(), s = new GeoBuilder({ capa: "metal" });
  const w = 5.2, d = 2.8;
  blockWall(m, "x", x - w / 2, x + w / 2, z, d, [{ h: CHOIR_FLOOR, color: C.piedraClara, len: 1.2 }]);
  m.raw(tiles(x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.7, [C.piedraClara, C.piedra], CHOIR_FLOOR + 0.002, 0.02, 0.05));
  for (let i = 0; i < 3; i++) m.box(2.0, (CHOIR_FLOOR * (i + 1)) / 3, 0.3, vary(C.piedra, 0.04), { x, y: (CHOIR_FLOOR * (i + 1)) / 6, z: z - d / 2 - 0.15 - (2 - i) * 0.3 });
  // la pared baja, con las arpas de David, los címbalos y las trompetas de plata (2 Crónicas 29:25-26)
  for (let k = 0; k < 5; k++) m.con("sillar").box(w / 5 - 0.012, 1.08, 0.25, k % 2 ? C.piedra : C.piedraClara, { x: x - w / 2 + ((k + 0.5) * w) / 5, y: CHOIR_FLOOR + 0.54, z: z + d / 2 - 0.12 });
  m.con("cedro").box(w + 0.12, 0.09, 0.36, CEDRO, { x, y: CHOIR_FLOOR + 1.125, z: z + d / 2 - 0.12 });
  for (const dx of [-2.05, -1.15, 1.15, 2.05]) lira(m, s, { x: x + dx, y: CHOIR_FLOOR + 0.02, z: z + d / 2 - 0.36, rz: dx * 0.02 });
  for (const dx of [-0.16, 0.16]) s.lathe([[0, 0], [0.012, 0], [0.012, 0.62], [0.02, 0.72], [0.05, 0.8], [0.085, 0.84], [0.08, 0.845], [0, 0.76]], "#d8d6cf", { x: x + dx, y: CHOIR_FLOOR + 0.12, z: z + d / 2 - 0.3 }, 14);
  for (const dx of [-0.52, 0.52]) {
    s.lathe([[0, 0.03], [0.05, 0.035], [0.07, 0.012], [0.17, 0.004], [0.175, 0], [0, 0.01]], C.oro, { x: x + dx, y: CHOIR_FLOOR + 0.72, z: z + d / 2 - 0.255, rx: -Math.PI / 2 }, 24);
    s.cyl(0.012, 0.012, 0.05, C.oroOsc, { x: x + dx, y: CHOIR_FLOOR + 0.72, z: z + d / 2 - 0.3, rx: Math.PI / 2 }, 8);
  }
  m.con(null);
  addMeshes(st.built, m, s);
  abandonado(st, (r) => ruinaDelCoro(r, x, z, (b) => lira(b, b, { x: 0, y: 0, z: 0 })));
  return st;
}

function buildEnsenanza(): StationVisual {
  const st = station();
  const [x, z] = POS.ensenanza;
  const m = new GeoBuilder();
  bloque(m, 4.7, 0.18, 2.5, C.piedraOsc, { x, y: 0.09, z: z + 0.3 }, 0.03);
  for (const dx of [-1.9, -0.65, 0.65, 1.9]) columna(m, { x: x + dx, y: 0.18, z: z - 0.55 }, 0.16, 2.9, vary(C.piedraClara, 0.03), C.piedraClara, { delAdorno: "sillar" });
  // el techo de cedro, con las cabezas de sus vigas
  m.con("cedro").box(4.8, 0.16, 2.6, CEDRO, { x, y: 3.24, z: z + 0.3 });
  for (let k = 0; k < 9; k++) m.con("viga").cyl(0.06, 0.06, 2.8, "#7a5535", { x: x - 2.2 + k * 0.55, y: 3.12, z: z + 0.3, rx: Math.PI / 2 }, 9);
  m.con("terrado").box(4.7, 0.1, 2.5, "#c3b394", { x, y: 3.36, z: z + 0.3 });
  for (let f = 0; f < 5; f++) for (let k = 0; k < 4; k++) m.con("sillar").box(1.14, 0.55, 0.25, [C.piedra, C.piedraClara, C.piedra][(f + k) % 3], { x: x - 1.725 + k * 1.15 + (f % 2 ? 0 : 0.001), y: 0.18 + 0.28 + f * 0.56, z: z + 1.4 });
  // el asiento del maestro, con su cojín, y la banca del pueblo
  bloque(m, 1.05, 0.42, 0.6, C.piedraClara, { x, y: 0.39, z: z + 0.92 }, 0.04);
  bloque(m, 1.05, 0.78, 0.14, C.piedraClara, { x, y: 0.95, z: z + 1.2 }, 0.05);
  for (const q of [-1, 1]) bloque(m, 0.13, 0.66, 0.56, C.piedraClara, { x: x + q * 0.53, y: 0.51, z: z + 0.92 }, 0.04);
  almohadon(m, { x, y: 0.6, z: z + 0.86, sx: 2.2, sy: 1.1, sz: 1.35 });
  const bz = POS.ensenanzaBench[1];
  for (let k = 0; k < 3; k++) m.con("cedro").box(1.6, 0.05, 0.135, new THREE.Color(CEDRO).multiplyScalar(0.94 + k * 0.05), { x, y: 0.245, z: bz - 0.14 + k * 0.14 });
  for (const q of [-1, 1]) m.con("cedro").box(0.09, 0.22, 0.36, CEDRO_OSC, { x: x + q * 0.62, y: 0.11, z: bz });
  // el atril con el rollo de la ley abierto
  m.con("cedro").lathe([[0.2, 0], [0.21, 0.03], [0.08, 0.07], [0.045, 0.14], [0.055, 0.4], [0.04, 0.5], [0.05, 0.72], [0.09, 0.78]], CEDRO_OSC, { x: x + 1.35, y: 0.18, z: z + 0.6 }, 14);
  poner(m, { x: x + 1.35, y: 1.0, z: z + 0.58, rx: -0.42 }, (b) => {
    b.con("cedro").box(0.62, 0.035, 0.4, CEDRO, {});
    b.con("liso").box(0.4, 0.012, 0.3, "#eee0c0", { y: 0.024 });
    for (let k = 0; k < 6; k++) b.con("liso").box(0.13, 0.002, 0.012, "#7b6345", { x: -0.09 + (k % 2) * 0.18, y: 0.031, z: -0.09 + Math.floor(k / 2) * 0.08 });
    for (const q of [-1, 1]) {
      b.con("liso").cyl(0.036, 0.036, 0.31, "#e6d5b0", { x: q * 0.215, y: 0.045, rx: Math.PI / 2 }, 14);
      b.con("cedro").cyl(0.013, 0.013, 0.42, CEDRO_OSC, { x: q * 0.215, y: 0.045, rx: Math.PI / 2 }, 9);
    }
  }, { cantos: 0.006, clave: "atril:rollo" });
  m.con(null);
  addMeshes(st.built, m);
  abandonado(st, (r) => ruinaDeLaEnsenanza(r, x, z));
  return st;
}

function buildPuertas(): StationVisual {
  // Las puertas abiertas son las hojas de la puerta (se animan aparte); aquí solo hay escombros en la entrada.
  const st = station();
  abandonado(st, (r) => ruinaDeLaPuerta(r, POS.reception[0] - 1.2, GATE.halfWidth, GATE.towerMinX));
  return st;
}

function buildSantuario(): StationVisual {
  // Las puertas del Lugar Santo se abren aparte; aquí, la basura que sacaron del templo (2 Crónicas 29:16).
  const st = station();
  abandonado(st, (r) => ruinaDelPortico(r, -3.6, T.floor));
  return st;
}

function buildCandelero(): StationVisual {
  const st = station();
  const [x, z] = POS.candelero;
  const F = T.floor;
  const s = new GeoBuilder({ capa: "metal" });
  // el pie en gradas y la caña con sus manzanas y sus copas de flor de almendro, labrado a martillo (Éxodo 25:31-36)
  s.lathe([[0, 0], [0.36, 0], [0.365, 0.03], [0.31, 0.045], [0.31, 0.08], [0.25, 0.095], [0.23, 0.13], [0.13, 0.17], [0.075, 0.25], [0.062, 0.33], [0, 0.33]], C.oro, { x, y: F, z }, 32);
  const cania: [number, number][] = [[0.045, 0.3], [0.036, 0.46]];
  for (const y of [0.6, 0.95, 1.18, 1.37]) cania.push([0.034, y - 0.1], [0.05, y - 0.07], [0.036, y - 0.045], [0.075, y], [0.036, y + 0.045], [0.058, y + 0.08], [0.034, y + 0.1]);
  cania.push([0.032, 1.52], [0.032, 1.62]);
  s.lathe(cania, C.oro, { x, y: F, z }, 18);
  const radii = [0.44, 0.3, 0.16];
  const top = F + 1.62;
  const flor = (px: number, py: number, giro: number, e: number) => {
    s.lathe([[0.02, -0.03], [0.04, -0.012], [0.034, 0], [0.052, 0.03], [0.056, 0.045], [0.03, 0.04], [0, 0.03]], C.oro, { x: px, y: py, z, rz: giro, sx: e, sy: e, sz: e }, 12);
    s.sphere(0.028 * e, C.oroOsc, { x: px, y: py, z, sy: 0.8 }, 9, 7);
  };
  for (const r of radii) {
    s.add(new THREE.TorusGeometry(r, 0.025, 10, 40, Math.PI), C.oro, { x, y: top, z, rz: Math.PI });
    for (const a of [0.12, 0.42, 0.72]) {
      const ang = a * (Math.PI / 2);
      for (const q of [-1, 1]) flor(x + q * Math.cos(ang) * r, top - Math.sin(ang) * r, -q * ang, r > 0.2 ? 1 : 0.8);
    }
  }
  const lamps: THREE.Vector3[] = [];
  for (const dx of [-0.44, -0.3, -0.16, 0, 0.16, 0.3, 0.44]) {
    s.lathe([[0.024, -0.03], [0.045, 0], [0.055, 0.006], [0.074, 0.035], [0.07, 0.055], [0.03, 0.05], [0, 0.04]], C.oro, { x: x + dx, y: top, z }, 18);
    s.sphere(1, C.oro, { x: x + dx, y: top + 0.045, z: z - 0.066, sx: 0.022, sy: 0.016, sz: 0.036 }, 8, 6);
    // en la punta del pico, donde asoma la mecha
    lamps.push(new THREE.Vector3(x + dx, top + 0.05, z - 0.09));
  }
  addMeshes(st.built, null, s);
  lamps.forEach((v, i) => (st.anchors[`lamp${i}`] = v));
  st.anchors.light = new THREE.Vector3(x, top + 0.4, z - 0.6);
  abandonado(st, (r) => ruinaDeAdentro(r, x, F, z, 2531));
  return st;
}

function buildMesa(): StationVisual {
  const st = station();
  const [x, z] = POS.mesa;
  const F = T.floor;
  const s = new GeoBuilder({ capa: "metal" });
  const topY = F + 0.78;
  s.box(1.15, 0.05, 0.6, C.oro, { x, y: topY, z });
  s.box(1.02, 0.012, 0.47, "#e2bd6c", { x, y: topY + 0.028, z });
  // la cornisa y la moldura de un palmo, coronadas de oro alrededor (Éxodo 25:24-25)
  for (const q of [-1, 1]) {
    for (const [y, h, afuera] of [[0.045, 0.06, 0.01], [-0.075, 0.1, -0.035]] as const) {
      s.box(1.17 + afuera * 2, h, 0.03, C.oroOsc, { x, y: topY + y, z: z + q * (0.295 + afuera) });
      s.box(0.03, h, 0.6 + afuera * 2, C.oroOsc, { x: x + q * (0.57 + afuera), y: topY + y, z });
    }
    for (let k = 0; k < 13; k++) s.sphere(0.017, C.oro, { x: x - 0.55 + (k * 1.1) / 12, y: topY + 0.08, z: z + q * 0.305 }, 7, 5);
    for (let k = 1; k < 6; k++) s.sphere(0.017, C.oro, { x: x + q * 0.58, y: topY + 0.08, z: z - 0.3 + k * 0.1 }, 7, 5);
    // los anillos y las varas para llevarla
    s.cyl(0.022, 0.022, 1.75, C.oro, { x, y: F + 0.55, z: z + q * 0.335, rz: Math.PI / 2 }, 10);
    for (const p of [-1, 1]) {
      s.torus(0.036, 0.011, C.oroOsc, { x: x + p * 0.5, y: F + 0.55, z: z + q * 0.325, ry: Math.PI / 2 }, 6, 14);
      s.sphere(0.034, C.oroOsc, { x: x + p * 0.875, y: F + 0.55, z: z + q * 0.335 }, 9, 7);
      s.lathe([[0.034, 0], [0.045, 0.03], [0.026, 0.08], [0.032, 0.26], [0.05, 0.34], [0.027, 0.42], [0.036, 0.58], [0.036, 0.74]], C.oro, { x: x + p * 0.5, y: F, z: z + q * 0.235 }, 14);
    }
  }
  s.box(0.98, 0.03, 0.44, C.oroOsc, { x, y: F + 0.28, z });
  // los platos, las cucharas y los tazones para libar (Éxodo 25:29)
  for (const dx of [-0.34, 0, 0.34]) s.lathe([[0, 0], [0.04, 0], [0.028, 0.02], [0.07, 0.055], [0.075, 0.085], [0.062, 0.08], [0, 0.035]], C.oro, { x: x + dx, y: F + 0.295, z }, 16);
  addMeshes(st.built, null, s);
  // dos hileras de seis panes (Levítico 24:6)
  for (let i = 0; i < 12; i++) {
    const row = i < 6 ? -1 : 1;
    st.anchors[`pan${i}`] = new THREE.Vector3(x + row * 0.27, topY + 0.05 + (i % 6) * 0.075, z);
  }
  st.anchors.incenseL = new THREE.Vector3(x - 0.27, topY + 0.56, z);
  st.anchors.incenseR = new THREE.Vector3(x + 0.27, topY + 0.56, z);
  abandonado(st, (r) => ruinaDeAdentro(r, x, F, z, 2523));
  return st;
}

function buildAltarIncienso(): StationVisual {
  const st = station();
  const [x, z] = POS.altarIncienso;
  const F = T.floor;
  const s = new GeoBuilder({ capa: "metal" });
  s.box(0.5, 0.9, 0.5, C.oro, { x, y: F + 0.46, z });
  s.box(0.6, 0.06, 0.6, C.oroOsc, { x, y: F + 0.03, z });
  s.box(0.55, 0.04, 0.55, C.oro, { x, y: F + 0.08, z });
  for (let q = 0; q < 4; q++) poner(s, { x, y: F, z, ry: (q * Math.PI) / 2 }, (b) => {
    // el tablero de cada cara, con su palmera entre dos listones
    b.con("metal").box(0.36, 0.56, 0.014, C.oroOsc, { y: 0.42, z: 0.252 });
    b.box(0.31, 0.51, 0.016, "#e2bd6c", { y: 0.42, z: 0.255 });
    b.box(0.022, 0.26, 0.014, C.oroOsc, { y: 0.33, z: 0.265 });
    for (const [a, l] of [[0.5, 0.13], [1.05, 0.14], [1.6, 0.13], [-0.5, 0.13], [-1.05, 0.14], [-1.6, 0.13], [0, 0.12]]) b.sphere(1, C.oroOsc, { x: (Math.sin(a) * l) / 2, y: 0.47 + (Math.cos(a) * l) / 2, z: 0.266, rz: -a, sx: 0.017, sy: l / 2, sz: 0.008 }, 7, 5);
    for (let k = 0; k < 9; k++) b.sphere(0.015, C.oro, { x: -0.26 + k * 0.065, y: 0.985, z: 0.285 }, 7, 5);
  }, { cantos: 0.004, clave: "altar-incienso" });
  s.box(0.6, 0.05, 0.6, C.oroOsc, { x, y: F + 0.945, z });
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) cuerno(s, x + dx * 0.245, F + 0.965, z + dz * 0.245, dx, dz, 0.3, C.oro);
  // los dos anillos debajo de la cornisa, con sus varas cubiertas de oro (Éxodo 30:4-5)
  for (const q of [-1, 1]) {
    s.cyl(0.02, 0.02, 1.25, C.oro, { x, y: F + 0.8, z: z + q * 0.32, rz: Math.PI / 2 }, 10);
    for (const p of [-1, 1]) s.torus(0.034, 0.01, C.oroOsc, { x: x + p * 0.2, y: F + 0.8, z: z + q * 0.31, ry: Math.PI / 2 }, 6, 14);
  }
  addMeshes(st.built, null, s);
  st.anchors.top = new THREE.Vector3(x, F + 1.0, z);
  abandonado(st, (r) => ruinaDeAdentro(r, x, F, z, 3001));
  return st;
}

// ---------------------------------------------------------------- cielo
function buildSky(out: Partial<WorldVisual>) {
  const uniforms: SkyUniforms = {
    top: { value: new THREE.Color("#5d9bd6") },
    horizon: { value: new THREE.Color("#f1e3c2") },
    sunDir: { value: new THREE.Vector3(0.3, 0.8, 0.4).normalize() },
    sunColor: { value: new THREE.Color("#fff1c9") },
    night: { value: 0 },
    deriva: { value: 0 },
    cubierto: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    // siempre detrás de todo: así se dibuja al final y solo se calcula donde de verdad se ve el cielo
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunColor; uniform float night; uniform float deriva; uniform float cubierto; varying vec3 vDir;
      float azar(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(azar(i), azar(i + vec2(1.0, 0.0)), f.x), mix(azar(i + vec2(0.0, 1.0)), azar(i + vec2(1.0, 1.0)), f.x), f.y); }
      float vapor(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * ruido(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return v; }
      void main(){
        vec3 d = normalize(vDir), sol = normalize(sunDir);
        float h = clamp(d.y, -0.2, 1.0);
        vec3 col = mix(horizon, top, smoothstep(-0.02, 0.55, h));
        float s = max(dot(d, sol), 0.0);
        col += sunColor * (pow(s, 600.0) * 2.5 + pow(s, 12.0) * 0.35) * (1.0 - night * 0.6);
        // las nubes: vapor en un techo muy alto, claro por el lado del sol y gris por debajo; se juntan cuando va a llover
        if (d.y > 0.015) {
          vec2 q = d.xz / (d.y + 0.2) * 1.7 + vec2(deriva, deriva * 0.35);
          float n = vapor(q), lado = vapor(q + normalize(sol.xz + 0.0001) * 0.2);
          float c = smoothstep(0.55 - cubierto * 0.38, 0.8 - cubierto * 0.25, n) * smoothstep(0.015, 0.2, d.y);
          float claro = clamp(0.62 + (n - lado) * 2.6 - smoothstep(0.72, 1.0, n) * 0.25, 0.0, 1.0);
          vec3 nube = mix(mix(horizon, top, 0.45) * 0.86, mix(vec3(1.0), sunColor, 0.4), claro * (1.0 - cubierto * 0.7));
          col = mix(col, mix(nube, top * 1.5 + 0.02, night * 0.9), c * (0.86 - night * 0.3));
        }
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 24, 16), mat);
  sky.frustumCulled = false;
  sky.renderOrder = 900;
  out.sky = sky;
  out.skyUniforms = uniforms;

  const n = 650;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = rnd(), v = rr(0.08, 1);
    const a = u * Math.PI * 2;
    const r = Math.sqrt(1 - v * v);
    pos[i * 3] = Math.cos(a) * r * 400;
    pos[i * 3 + 1] = v * 400;
    pos[i * 3 + 2] = Math.sin(a) * r * 400;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: "#fffaf0", size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  stars.frustumCulled = false;
  out.stars = stars;
}

// ---------------------------------------------------------------- adornos que se ganan con las jornadas
// los colores de las doce tribus, con los tintes de la época: rubia, índigo, granada, cúrcuma, nogal y lana cruda
const TRIBUS = ["#96473f", "#b39a52", "#55785a", "#477868", "#44587f", "#d8d2bf", "#b5744a", "#8b867c", "#6f5474", "#bf9f58", "#4a4038", "#677a4a"];

function buildAdornos(root: THREE.Group, out: Partial<WorldVisual>) {
  const groups: Record<string, THREE.Group> = {};
  const make = (id: string, fill: (m: GeoBuilder, s: GeoBuilder, telas: Telas) => void) => {
    const g = new THREE.Group();
    const m = new GeoBuilder(), s = new GeoBuilder({ capa: "metal" });
    // las telas con viento (three/telas.ts), si el adorno tiene banderas
    const telas = new Telas();
    fill(m, s, telas);
    addMeshes(g, m, s, { cast: true });
    if (!telas.vacia) g.add(telas.malla());
    g.visible = false;
    root.add(g);
    groups[id] = g;
  };
  // palmeras en las esquinas del atrio (Salmo 92:13)
  make("palmeras", (m) => {
    for (const [x, z] of [[-15.0, 12.0], [-15.0, -12.0], [11.2, 12.2], [11.2, -12.2], [-6.2, 12.3], [-6.2, -12.3]] as [number, number][]) {
      m.cyl(0.42, 0.5, 0.36, C.piedraOsc, { x, y: 0.18, z }, 10);
      palmTree(m, x, 0.3, z, 0.85);
    }
  });
  // estandartes de las doce tribus en el gran atrio (Números 2:2)
  make("estandartes", (m, s, telas) => {
    for (let i = 0; i < 12; i++) {
      const side = i < 6 ? -1 : 1;
      const x = OUTER.minX + 1.6 + (i % 6) * 2.4;
      const z = side * (OUTER.maxZ - 1.9);
      m.cyl(0.04, 0.05, 3.3, C.cedroOsc, { x, y: 1.65, z }, 6);
      s.sphere(0.07, C.oro, { x, y: 3.34, z }, 6, 5);
      // la bandera de su tribu, de tela, atada al asta y con su filo de oro abajo
      telas.pano([x, 3.23, z - side * 0.04], [0, -side], 0.72, 1.05, TRIBUS[i], "asta", { orla: C.oroOsc });
    }
  });
  // lirios y granados en macetas de piedra (1 Reyes 7:19-20)
  make("lirios", (m) => {
    for (const [x, z] of [[13.6, 7.4], [13.6, -7.4], [13.6, 10.2], [13.6, -10.2], [5.4, 6.2], [5.4, -6.2], [-1.6, 5.6], [-1.8, -5.8]] as [number, number][]) {
      m.con("sillar").lathe([[0, 0], [0.25, 0], [0.26, 0.05], [0.2, 0.1], [0.2, 0.14], [0.31, 0.32], [0.34, 0.46], [0.36, 0.5], [0.32, 0.51], [0.3, 0.46], [0, 0.45]], C.piedraClara, { x, z }, 22);
      m.con("tierra").cyl(0.29, 0.29, 0.03, C.tierra, { x, y: 0.465, z }, 18);
      m.con(null);
      m.follaje.mata("hierbas", [x, 0.44, z], 0.8, 0.5, { n: 3 });
      m.follaje.mata("lirios", [x, 0.46, z], 0.85, 0.95, { n: 4, tinte: "#fffdf4" });
      for (let k = 0; k < 3; k++) m.con("liso").sphere(0.06, "#a3452e", { x: x + (k - 1) * 0.12, y: 0.52, z: z + 0.2 }, 12, 9);
      m.con(null);
    }
  });
  // braseros de bronce (más luz de noche)
  const braseros: THREE.Vector3[] = [];
  make("braseros", (m, s) => {
    for (const [x, z] of [[9.0, -4.6], [9.0, 4.6], [-0.6, 3.6], [-0.6, -6.2], [22.0, 0.0 + 4.0], [26.0, -3.6]] as [number, number][]) {
      bloque(m, 0.56, 0.12, 0.56, C.piedraOsc, { x, y: 0.06, z }, 0.03);
      for (let k = 0; k < 3; k++) {
        // las tres patas, curvas, con su garra
        const a = (k / 3) * Math.PI * 2, X = Math.cos(a), Z = Math.sin(a), en = (r: number, y: number) => new THREE.Vector3(x + X * r, y, z + Z * r);
        s.add(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(en(0.24, 0.13), en(0.1, 0.5), en(0.08, 0.85), en(0.26, 1.22)), 12, 0.022, 7), C.bronceOsc);
        s.sphere(0.042, C.bronce, { x: x + X * 0.24, y: 0.15, z: z + Z * 0.24, sy: 0.7 }, 9, 7);
      }
      s.torus(0.12, 0.014, C.bronce, { x, y: 0.62, z, rx: Math.PI / 2 }, 6, 20);
      s.lathe([[0, 0], [0.1, 0], [0.22, 0.06], [0.31, 0.16], [0.36, 0.24], [0.37, 0.26], [0.33, 0.26], [0.26, 0.17], [0, 0.12]], C.bronce, { x, y: 1.12, z }, 24);
      for (const q of [-1, 1]) s.torus(0.05, 0.011, C.bronceOsc, { x: x + q * 0.35, y: 1.27, z, ry: Math.PI / 2 }, 6, 14);
      braseros.push(new THREE.Vector3(x, 1.31, z));
    }
  });
  out.braseros = braseros;
  // toldos para los peregrinos, junto a los muros del gran atrio
  make("toldos", (m) => {
    const telas = ["#8d5147", "#5f6b78", "#b39c6c", "#73656f"];
    for (let i = 0; i < 4; i++) {
      // dos de cada lado, lejos del pórtico de la enseñanza (al sur) y del corral (al norte)
      const [x, side] = [[20.2, -1], [28.9, 1], [24.4, -1], [19.4, 1]][i];
      const z = side * (OUTER.maxZ - 3.2);
      for (const dx of [-1.02, 1.02]) for (const dz of [-0.62, 0.62]) m.con("viga").cyl(0.032, 0.042, 2.42 + dz * 0.2, "#7a5535", { x: x + dx, y: 1.21 + dz * 0.1, z: z + side * (0.35 + dz) }, 9);
      toldo(m, x, 2.42, z + side * 0.35, 2.2, 1.4, -side * 0.2, telas[i]);
      for (const dx of [-0.45, 0.45]) almohadon(m, { x: x + dx, y: 0.01, z: z + side * 0.45, ry: dx }, 0.42);
      vasija(m, "jarra", { x: x + 0.05, z: z + side * 0.2 }, { fina: true });
    }
  });
  // corral de los corderos junto a la puerta del gran atrio (Éxodo 12:5)
  make("rebano", (m) => {
    const cx = OUTER.maxX - 4.4, cz = -5.6;
    for (const [dx, dz, len, rot] of [[0, -1.2, 3.0, 0], [0, 1.2, 3.0, 0], [-1.5, 0, 2.4, Math.PI / 2], [1.5, -0.6, 1.2, Math.PI / 2]] as [number, number, number, number][])
      for (const y of [0.24, 0.56]) poner(m, { x: cx + dx, y, z: cz + dz, ry: rot }, (b) => void b.con("viga").cyl(0.03, 0.038, len, "#8a6440", { rz: Math.PI / 2 }, 9), { cantos: 0 });
    for (const [dx, dz] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2], [0, -1.2], [0, 1.2], [-1.5, 0], [1.5, 0]] as [number, number][]) m.con("viga").cyl(0.05, 0.06, 0.76, "#6c4a2e", { x: cx + dx, y: 0.38, z: cz + dz }, 9);
    for (let k = 0; k < 5; k++) oveja(m, { x: cx - 0.9 + (k % 3) * 0.8, z: cz - 0.5 + Math.floor(k / 3) * 0.8, ry: 0.5 + k * 1.3, sx: 0.85, sy: 0.85, sz: 0.85 }, { pasta: k % 2 === 0 });
    // el pesebre con su paja
    for (const q of [-1, 1]) m.con("cedro").box(0.86, 0.2, 0.04, CEDRO, { x: cx + 0.95, y: 0.2, z: cz + 0.8 + q * 0.17, rx: q * 0.25 });
    for (const q of [-1, 1]) m.con("cedro").box(0.05, 0.3, 0.42, CEDRO_OSC, { x: cx + 0.95 + q * 0.42, y: 0.15, z: cz + 0.8 });
    m.con("paja").sphere(1, "#cfae62", { x: cx + 0.95, y: 0.25, z: cz + 0.8, sx: 0.4, sy: 0.12, sz: 0.17 }, 14, 8);
    m.con(null);
  });
  // pórtico adornado de oro (2 Crónicas 3:4-6)
  make("oro", (m, s) => {
    const F = T.floor;
    for (const sg of [-1, 1]) {
      // una cadena de oro que cuelga en ondas, con sus granadas (2 Crónicas 3:16)
      const cadena = Array.from({ length: 25 }, (_, k) => new THREE.Vector3(T.porchX + 0.08, 6.12 - 0.2 * Math.abs(Math.sin((k / 8) * Math.PI)), sg * (1.55 + k * 0.0875)));
      s.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cadena), 72, 0.02, 6), C.oro);
      cuentas(s, [0, 8, 16, 24].map((k) => [T.porchX + 0.09, 6.12, sg * (1.55 + k * 0.0875)] as const), 0.055, C.oroOsc);
      cuentas(s.con("liso"), [4, 12, 20].map((k) => [T.porchX + 0.09, 5.84, sg * (1.55 + k * 0.0875)] as const), 0.07, "#963f2c");
      s.con("metal");
      s.torus(0.5, 0.05, C.oro, { x: -2.95, y: F + 0.35, z: sg * 2.55, rx: Math.PI / 2 }, 6, 20);
    }
    s.box(0.1, 0.12, 2 * (T.halfW + T.wall), C.oro, { x: T.porchX + 0.04, y: 7.2, z: 0 });
    for (let k = 0; k < 7; k++) s.sphere(0.11, C.oro, { x: T.porchX + 0.06, y: 7.6, z: -3 + k }, 8, 6);
    m.box(0.02, 0.02, 0.02, C.oro, { x: 0, y: -1, z: 0 });
  });
  // enramadas de la fiesta de los tabernáculos junto a los muros del gran atrio (Levítico 23:40-42)
  make("enramadas", (m) => {
    for (const x of [19.6, 24.4, 29.2])
      for (const side of [-1, 1]) {
        const z = side * 9.85;
        for (const dx of [-0.75, 0.75]) for (const dz of [-0.55, 0.55]) m.cyl(0.04, 0.05, 1.9, C.cedroOsc, { x: x + dx, y: 0.95, z: z + dz }, 5);
        for (let k = 0; k < 5; k++) m.cyl(0.022, 0.026, 1.5, C.cedro, { x: x - 0.7 + k * 0.35, y: 1.9, z, rx: Math.PI / 2 }, 5);
        m.follaje.manta(side > 0 ? "olivo" : "arbusto", x - 0.9, z - 0.7, x + 0.9, z + 0.7, 1.96, 0.62);
      }
  });
  out.adornos = groups;
}

// ---------------------------------------------------------------- todo junto
export function buildWorld(): WorldVisual {
  rnd = mulberry32(715);
  const root = new THREE.Group();
  const out: Partial<WorldVisual> = {};
  buildTerrain(root);
  buildCourts(root, out);
  buildTemple(root, out);
  const stations = {
    puertas: buildPuertas(),
    lenera: buildLenera(),
    altar: buildAltar(),
    fuente: buildSea(out),
    santuario: buildSantuario(),
    prensa: buildPrensa(out),
    candelero: buildCandelero(),
    horno: buildHorno(out),
    mesa: buildMesa(),
    camIncienso: buildCamIncienso(),
    altarIncienso: buildAltarIncienso(),
    coro: buildCoro(),
    camaras: buildCamaras(out),
    ensenanza: buildEnsenanza(),
  } as Record<StationId, StationVisual>;
  for (const st of Object.values(stations)) {
    root.add(st.built);
    root.add(st.ruin);
  }
  out.stations = stations;
  buildAdornos(root, out);
  buildSky(out);
  root.add(out.sky!);
  root.add(out.stars!);
  out.root = root;
  return out as WorldVisual;
}

/** El cielo, las estrellas y las nubes (los usa también la ciudad de Jerusalén en línea). */
export function buildCielo(): Pick<WorldVisual, "sky" | "skyUniforms" | "stars"> {
  const out: Partial<WorldVisual> = {};
  buildSky(out);
  return { sky: out.sky!, skyUniforms: out.skyUniforms!, stars: out.stars! };
}

/**
 * El templo restaurado tal como se ve desde la ciudad (Jerusalén en línea): los atrios, la casa
 * de Jehová y sus lugares de servicio, con las puertas abiertas. Va en las mismas coordenadas
 * que el templo, así que la escalinata termina donde empieza la plaza.
 */
export function buildTemploParaCiudad(): THREE.Group {
  rnd = mulberry32(715);
  const root = new THREE.Group();
  const out: Partial<WorldVisual> = {};
  buildCourts(root, out);
  buildTemple(root, out);
  conRuinas = false;
  try {
    const lugares = [
      buildPuertas(), buildLenera(), buildAltar(), buildSea(out), buildSantuario(), buildPrensa(out), buildHorno(out),
      buildCamIncienso(), buildCamaras(out), buildCoro(), buildEnsenanza(),
    ];
    for (const st of lugares) root.add(st.built);
  } finally {
    conRuinas = true;
  }
  // las puertas del atrio y del Lugar Santo están abiertas
  out.gateDoors?.forEach((d, i) => (d.rotation.y = -(i === 0 ? -1 : 1) * (Math.PI / 2)));
  out.holyDoors?.forEach((d, i) => (d.rotation.y = -(i === 0 ? -1 : 1) * (Math.PI / 2) * 0.92));
  return root;
}

export function disposeWorld(w: WorldVisual) {
  w.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    if (mat && !Array.isArray(mat) && !mat.userData.compartido) mat.dispose();
  });
}
