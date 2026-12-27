/**
 * Piezas 3D dibujadas en código. Cada estructura se arma con figuras simples (cajas, cilindros,
 * esferas, tornos) pintadas por vértice y se une en UNA sola malla: así el celular dibuja todo
 * el templo con pocas llamadas a la tarjeta de video.
 */
import * as THREE from "three";
import { compartido } from "./dibujantes";
import { conFuegos } from "./luces";
import { CAPAS, capaDeColor, envolver, envolverSuperficie, materialDe, pinturasMateriales, suerteDe, type Capa } from "./pinturas";
import { Follaje, type Racimo } from "./follaje";

export const C = {
  piedra: "#e3d5b6",
  piedraOsc: "#cdbb95",
  piedraClara: "#efe4c9",
  junta: "#b9a37a",
  arena: "#d9c49a",
  tierra: "#b79a6a",
  cedro: "#8a5a32",
  cedroOsc: "#5e3a1f",
  oro: "#dcb053",
  oroOsc: "#ab8439",
  bronce: "#a87545",
  bronceOsc: "#70492b",
  lino: "#f5f1e6",
  linoSombra: "#ddd6c4",
  azul: "#27468f",
  purpura: "#5b2a6e",
  carmesi: "#b3242f",
  verdeOliva: "#5f6f2c",
  hoja: "#4f7a37",
  hojaClara: "#6f9a48",
  agua: "#5aa7c8",
  ceniza: "#4a4440",
  brasa: "#ff7a1a",
  piel: "#c98c5f",
  pielClara: "#e0a77a",
  pielOsc: "#9c6440",
  pelo: "#3b2a1e",
  peloCanoso: "#d9d4cc",
  negro: "#1d1a17",
  blanco: "#ffffff",
} as const;

for (const c of [C.oro, C.oroOsc, C.bronce, C.bronceOsc]) materialDe(c, "metal");

const tmpColor = new THREE.Color();
const tmpMatrix = new THREE.Matrix4();
const tmpQuat = new THREE.Quaternion();
const tmpEuler = new THREE.Euler();
const tmpScale = new THREE.Vector3();
const tmpPos = new THREE.Vector3();

export type Tf = {
  x?: number; y?: number; z?: number;
  rx?: number; ry?: number; rz?: number;
  sx?: number; sy?: number; sz?: number;
};

export function matrixOf(t: Tf = {}): THREE.Matrix4 {
  tmpPos.set(t.x || 0, t.y || 0, t.z || 0);
  tmpEuler.set(t.rx || 0, t.ry || 0, t.rz || 0);
  tmpQuat.setFromEuler(tmpEuler);
  tmpScale.set(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1);
  return tmpMatrix.clone().compose(tmpPos, tmpQuat, tmpScale);
}

/**
 * Una caja con los cantos matados: el sol agarra el filo y no parece cortada con regla. `c` es lo que se mata. Abajo va derecha
 * (todo se mira desde arriba): así son 32 triángulos y no 44.
 */
function cajaConCantos(w: number, h: number, d: number, c: number): THREE.BufferGeometry {
  const X = w / 2, Y = h / 2, Z = d / 2, x = X - c, y = Y - c, z = Z - c;
  const pos: number[] = [], nor: number[] = [], idx: number[] = [];
  // cada punto lleva la normal de su cara: el canto pasa suave de una a la otra
  const punto = (px: number, py: number, pz: number, eje: 0 | 1 | 2, s: number) => {
    pos.push(px, py, pz);
    nor.push(eje === 0 ? s : 0, eje === 1 ? s : 0, eje === 2 ? s : 0);
    return pos.length / 3 - 1;
  };
  const cuatro = (a: number, b: number, e: number, f: number, alReves: boolean) => void (alReves ? idx.push(a, e, b, a, f, e) : idx.push(a, b, e, a, e, f));
  // los puntos de cada cara, una sola vez: [lado, arriba, atrás o adelante]
  const signos = [-1, 1], de = (s: number) => (s > 0 ? 1 : 0);
  const pcx = signos.map((sx) => signos.map((sy) => signos.map((sz) => punto(sx * X, sy > 0 ? y : -Y, sz * z, 0, sx))));
  const pcz = signos.map((sx) => signos.map((sy) => signos.map((sz) => punto(sx * x, sy > 0 ? y : -Y, sz * Z, 2, sz))));
  const pcy = signos.map((sx) => signos.map((sz) => punto(sx * x, Y, sz * z, 1, 1)));
  const pb = signos.map((sx) => signos.map((sz) => punto(sx * X, -Y, sz * Z, 1, -1)));
  const cx = (sx: number, sy: number, sz: number) => pcx[de(sx)][de(sy)][de(sz)];
  const cz = (sx: number, sy: number, sz: number) => pcz[de(sx)][de(sy)][de(sz)];
  const cy = (sx: number, sz: number) => pcy[de(sx)][de(sz)];
  const base = (sx: number, sz: number) => pb[de(sx)][de(sz)];
  cuatro(cy(-1, 1), cy(1, 1), cy(1, -1), cy(-1, -1), false);
  cuatro(base(-1, 1), base(1, 1), base(1, -1), base(-1, -1), true);
  for (const s of [1, -1]) {
    const r = s < 0;
    cuatro(cx(s, -1, 1), cx(s, -1, -1), cx(s, 1, -1), cx(s, 1, 1), r);
    cuatro(cz(-1, -1, s), cz(1, -1, s), cz(1, 1, s), cz(-1, 1, s), r);
    cuatro(cz(1, 1, s), cy(1, s), cy(-1, s), cz(-1, 1, s), r); // los cantos de arriba, a lo largo de x
    cuatro(cx(s, 1, 1), cy(s, 1), cy(s, -1), cx(s, 1, -1), !r); // y de z
    for (const q of [1, -1]) {
      cuatro(cx(s, -1, q), cz(s, -1, q), cz(s, 1, q), cx(s, 1, q), s * q > 0); // los derechos
      if (s * q > 0) idx.push(cx(s, 1, q), cy(s, q), cz(s, 1, q));
      else idx.push(cx(s, 1, q), cz(s, 1, q), cy(s, q));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  // para la pintura es una caja como las de siempre (three/pinturas.ts)
  Object.assign(g, { type: "BoxGeometry", parameters: { width: w, height: h, depth: d } });
  return g;
}

/**
 * Una parte ya pintada: de cada punto, dónde está, hacia dónde mira, su color y su pintura (tres números cada uno), y de qué
 * puntos sale cada triángulo. Los triángulos vecinos comparten sus puntos: la malla ocupa menos de la mitad de la memoria y la
 * tarjeta de video calcula cada punto una sola vez.
 */
type Parte = { pos: Float32Array; nor: Float32Array; col: Float32Array; mat: Float32Array; idx: ArrayLike<number> };

let mesa = new Int32Array(0);
/**
 * Junta los puntos iguales (mismo lugar, misma luz, mismo color y misma pintura) de una superficie que viene triángulo por
 * triángulo. Se buscan en una tabla por sus bits: cuesta un repaso, sin comparar todos con todos.
 */
function soldar(pos: Float32Array, nor: Float32Array, col: Float32Array, mat: Float32Array): Parte {
  const n = pos.length / 3, idx = new Uint32Array(n);
  let lados = 64;
  while (lados < n * 1.6) lados *= 2;
  if (mesa.length < lados) mesa = new Int32Array(lados);
  mesa.fill(-1, 0, lados);
  const listas = [pos, nor, col, mat], bits = listas.map((l) => new Int32Array(l.buffer, l.byteOffset, l.length)), de = new Uint32Array(n);
  const [bp, bn, bc, bm] = bits;
  let k = 0;
  for (let i = 0; i < n; i++) {
    const a = i * 3;
    let h = Math.imul(bp[a], 73856093) ^ Math.imul(bp[a + 1], 19349663) ^ Math.imul(bp[a + 2], 83492791) ^ Math.imul(bn[a] ^ Math.imul(bn[a + 1], 31) ^ Math.imul(bn[a + 2], 131), 50331653);
    h ^= Math.imul(bc[a] ^ bm[a] ^ Math.imul(bm[a + 1], 17), 25165843);
    h ^= h >>> 15;
    let q = h & (lados - 1), v = mesa[q];
    while (v >= 0) {
      const e = de[v] * 3;
      if (
        bp[e] === bp[a] && bp[e + 1] === bp[a + 1] && bp[e + 2] === bp[a + 2] && bn[e] === bn[a] && bn[e + 1] === bn[a + 1] && bn[e + 2] === bn[a + 2] &&
        bc[e] === bc[a] && bc[e + 1] === bc[a + 1] && bc[e + 2] === bc[a + 2] && bm[e] === bm[a] && bm[e + 1] === bm[a + 1] && bm[e + 2] === bm[a + 2]
      ) break;
      q = (q + 1) & (lados - 1);
      v = mesa[q];
    }
    if (v < 0) {
      v = k++;
      de[v] = i;
      mesa[q] = v;
    }
    idx[i] = v;
  }
  const elegir = (l: Float32Array) => {
    const r = new Float32Array(k * 3);
    for (let v = 0; v < k; v++) {
      const e = de[v] * 3;
      r[v * 3] = l[e];
      r[v * 3 + 1] = l[e + 1];
      r[v * 3 + 2] = l[e + 2];
    }
    return r;
  };
  return { pos: elegir(pos), nor: elegir(nor), col: elegir(col), mat: elegir(mat), idx };
}

/** Los números de un atributo (los que ya vienen listos, sin copiarlos). */
const numeros = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute): Float32Array => {
  if (a instanceof THREE.BufferAttribute && a.array instanceof Float32Array && a.itemSize === 3 && !a.normalized) return a.array;
  const r = new Float32Array(a.count * 3);
  for (let i = 0; i < a.count; i++) r.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3);
  return r;
};

const giroNormal = new THREE.Matrix3();
/** Lleva los puntos y las normales con `m` a su lugar (en listas nuevas). */
function llevar(pos: Float32Array, nor: Float32Array, m: THREE.Matrix4): [Float32Array, Float32Array] {
  const e = m.elements, q = giroNormal.getNormalMatrix(m).elements, p2 = new Float32Array(pos.length), n2 = new Float32Array(nor.length);
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2], a = nor[i], b = nor[i + 1], c = nor[i + 2];
    p2[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
    p2[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
    p2[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    const nx = q[0] * a + q[3] * b + q[6] * c, ny = q[1] * a + q[4] * b + q[7] * c, nz = q[2] * a + q[5] * b + q[8] * c, l = Math.hypot(nx, ny, nz) || 1;
    n2[i] = nx / l;
    n2[i + 1] = ny / l;
    n2[i + 2] = nz / l;
  }
  return [p2, n2];
}

/**
 * Junta figuras pintadas en una geometría: cada cara con su color y con la pintura de su material (three/pinturas.ts). El
 * material sale del color (el marrón es cedro, el anaranjado es barro…); `con("barro")` lo dice a mano para lo que sigue.
 * Con `cantos`, las cajas salen con los filos matados (lo que se mira de cerca: los muebles, las puertas).
 */
export class GeoBuilder {
  private parts: Parte[] = [];
  private capa: Capa | null = null;
  /** Las llamas de lo que alumbra: x, y, z, alto y clase, de cinco en cinco. Van aparte, en su propia malla (three/llamas.ts). */
  private lumbres: number[] = [];
  /** Las hojas de lo sembrado: van aparte, con su propio material (three/follaje.ts). */
  readonly follaje = new Follaje();

  /** `cantos`: cuánto se matan los filos de las cajas. `capa`: de qué es todo, si no se dice otra cosa (el bronce y el oro: "metal"). */
  constructor(private readonly o: { cantos?: number; capa?: Capa } = {}) {}

  /** El material de lo que se agregue de aquí en adelante (null: el que diga cada color). */
  con(capa: Capa | null) {
    this.capa = capa;
    return this;
  }

  add(geo: THREE.BufferGeometry, color: THREE.ColorRepresentation, t?: Tf | THREE.Matrix4, jitter = 0) {
    // sin normales, cada triángulo mira para su lado (y no comparte sus puntos)
    let g = geo;
    if (!g.attributes.normal) {
      g = geo.index ? geo.toNonIndexed() : geo.clone();
      g.computeVertexNormals();
      Object.assign(g, { type: geo.type, parameters: (geo as { parameters?: unknown }).parameters });
    }
    const m = t ? (t instanceof THREE.Matrix4 ? t : matrixOf(t)) : null;
    const esc: [number, number, number] = m ? [Math.hypot(m.elements[0], m.elements[1], m.elements[2]), Math.hypot(m.elements[4], m.elements[5], m.elements[6]), Math.hypot(m.elements[8], m.elements[9], m.elements[10])] : [1, 1, 1];
    const suerte = m ? suerteDe(m.elements[12], m.elements[13], m.elements[14]) : 0.5;
    // la pintura va por esquina de triángulo: un mismo punto puede llevar dos (en el filo de una caja)
    const total = g.attributes.position.count, n = g.index ? g.index.count : total;
    const esquinas: ArrayLike<number> = g.index ? g.index.array : { length: n };
    const de = g.index ? (i: number) => esquinas[i] : (i: number) => i;
    const pint = envolver(g, n, de, esc, this.capa ?? this.o.capa ?? capaDeColor(color), suerte);
    const primero = new Int32Array(total).fill(-1), otra = new Int32Array(n), sale = new Uint32Array(n), idx = new Uint32Array(n);
    let k = 0;
    for (let i = 0; i < n; i++) {
      const q = de(i), a = i * 3;
      let v = primero[q];
      while (v >= 0) {
        const e = sale[v] * 3;
        if (pint[e] === pint[a] && pint[e + 1] === pint[a + 1] && pint[e + 2] === pint[a + 2]) break;
        v = otra[v];
      }
      if (v < 0) {
        v = k++;
        sale[v] = i;
        otra[v] = primero[q];
        primero[q] = v;
      }
      idx[i] = v;
    }
    const p0 = numeros(g.attributes.position), n0 = numeros(g.attributes.normal);
    let pos: Float32Array = new Float32Array(k * 3), nor: Float32Array = new Float32Array(k * 3);
    const col = new Float32Array(k * 3), mat = new Float32Array(k * 3);
    tmpColor.set(color);
    for (let v = 0; v < k; v++) {
      const i = sale[v], q = de(i) * 3, a = v * 3, w = i * 3;
      const j = jitter ? 1 + (Math.random() - 0.5) * jitter : 1;
      for (let c = 0; c < 3; c++) {
        pos[a + c] = p0[q + c];
        nor[a + c] = n0[q + c];
        mat[a + c] = pint[w + c];
      }
      col[a] = tmpColor.r * j;
      col[a + 1] = tmpColor.g * j;
      col[a + 2] = tmpColor.b * j;
    }
    if (m) [pos, nor] = llevar(pos, nor, m);
    this.parts.push({ pos, nor, col, mat, idx });
    return this;
  }

  /** Una llama con el pie en (x, y, z), de `alto` metros: 0, la de una lámpara; 1, un fuego de leña; 2, una lengua suelta. */
  lumbre(x: number, y: number, z: number, alto: number, clase: 0 | 1 | 2 = 0) {
    this.lumbres.push(x, y, z, alto, clase);
    return this;
  }

  box(w: number, h: number, d: number, color: THREE.ColorRepresentation, t?: Tf, jitter = 0) {
    const fino = Math.min(w, h, d);
    const c = Math.min(this.o.cantos ?? 0, fino * 0.28);
    return this.add(c > 0.003 && fino > 0.022 ? cajaConCantos(w, h, d, c) : new THREE.BoxGeometry(w, h, d), color, t, jitter);
  }

  /** Una piedra de un ruedo de radio `r` (un brocal, un alcorque): más angosta hacia adentro, para que las vecinas se junten. `w` es lo que mide por fuera. */
  cuna(w: number, h: number, d: number, r: number, color: THREE.ColorRepresentation, t?: Tf) {
    const c = Math.min(this.o.cantos ?? 0, Math.min(w, h, d) * 0.28), g = c > 0.003 ? cajaConCantos(w, h, d, c) : new THREE.BoxGeometry(w, h, d);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, (p.getX(i) * (r + p.getZ(i))) / (r + d / 2));
    return this.add(g, color, t);
  }

  cyl(rTop: number, rBottom: number, h: number, color: THREE.ColorRepresentation, t?: Tf, seg = 12, open = false) {
    return this.add(new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open), color, t);
  }

  sphere(r: number, color: THREE.ColorRepresentation, t?: Tf, ws = 10, hs = 8, phiLen = Math.PI * 2, thetaLen = Math.PI) {
    return this.add(new THREE.SphereGeometry(r, ws, hs, 0, phiLen, 0, thetaLen), color, t);
  }

  cone(r: number, h: number, color: THREE.ColorRepresentation, t?: Tf, seg = 10) {
    return this.add(new THREE.ConeGeometry(r, h, seg), color, t);
  }

  torus(r: number, tube: number, color: THREE.ColorRepresentation, t?: Tf, rs = 6, ts = 16) {
    return this.add(new THREE.TorusGeometry(r, tube, rs, ts), color, t);
  }

  lathe(points: [number, number][], color: THREE.ColorRepresentation, t?: Tf, seg = 16) {
    return this.add(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg), color, t);
  }

  /**
   * Agrega una geometría que ya trae posición, normal y color. Si no trae su pintura (`aMat`), se le pone la de `capa` (o la que
   * diga `con`, o la del color de cada cara), por sus medidas. Con `mat` se lleva a su lugar, y `tinte` la aclara u oscurece.
   */
  raw(geo: THREE.BufferGeometry, capa?: Capa, mat?: THREE.Matrix4, tinte = 1) {
    const g = geo.index && !geo.attributes.aMat ? geo.toNonIndexed() : geo;
    const at = g.attributes, pint = at.aMat ? numeros(at.aMat) : envolverSuperficie(g, capa ?? this.capa ?? this.o.capa);
    let parte: Parte = { pos: numeros(at.position), nor: numeros(at.normal), col: numeros(at.color), mat: pint, idx: g.index?.array ?? [] };
    if (!g.index) parte = soldar(parte.pos, parte.nor, parte.col, parte.mat);
    if (mat) [parte.pos, parte.nor] = llevar(parte.pos, parte.nor, mat);
    if (tinte !== 1) parte.col = parte.col.map((x) => x * tinte);
    this.parts.push(parte);
    // sus llamas la siguen (y crecen con ella)
    const l = (geo.userData.lumbres as number[] | undefined) ?? [], crece = mat ? Math.hypot(mat.elements[4], mat.elements[5], mat.elements[6]) : 1;
    for (let i = 0; i < l.length; i += 5) {
      const p = new THREE.Vector3(l[i], l[i + 1], l[i + 2]);
      if (mat) p.applyMatrix4(mat);
      this.lumbres.push(p.x, p.y, p.z, l[i + 3] * crece, l[i + 4]);
    }
    return this;
  }

  /**
   * Una bola de hojas (un pedazo de la copa de un árbol, de una parra, de una mata): racimos pintados alrededor de un corazón
   * oscuro. El color dice cuánto se aparta del de siempre de esas hojas.
   */
  hojas(racimo: Racimo, r: number, color: THREE.ColorRepresentation, t: Tf = {}, n = 7) {
    const q: [number, number, number] = [r * (t.sx ?? 1), r * (t.sy ?? 1), r * (t.sz ?? 1)];
    const tinte = Follaje.tinte(racimo, color);
    this.follaje.copa(racimo, [t.x ?? 0, t.y ?? 0, t.z ?? 0], q, n, { tinte });
    if (r > 0.2) this.add(new THREE.IcosahedronGeometry(1, 0), Follaje.corazon(racimo, tinte), { ...t, sx: q[0] * 0.55, sy: q[1] * 0.55, sz: q[2] * 0.55 });
    return this;
  }

  /** Agrega una figura plana (por ejemplo un arco) ya armada como geometría de three. */
  shape(geo: THREE.BufferGeometry, color: THREE.ColorRepresentation, t?: Tf) {
    return this.add(geo, color, t);
  }

  get empty() {
    return this.parts.length === 0 && this.lumbres.length === 0;
  }

  /**
   * Reparte lo agregado en zonas cuadradas de `lado` metros, cada una para su malla: la cámara dibuja solo las que tiene delante
   * (y el sol, solo las de alrededor). Cada pieza va a la zona de su medio; lo muy largo (un muro, el terreno), triángulo por
   * triángulo. Este queda vacío.
   */
  zonas(lado: number): GeoBuilder[] {
    const hechas = new Map<string, GeoBuilder>();
    const en = (x: number, z: number) => {
      const clave = `${Math.floor(x / lado)},${Math.floor(z / lado)}`;
      let b = hechas.get(clave);
      if (!b) hechas.set(clave, (b = new GeoBuilder(this.o)));
      return b;
    };
    for (const q of this.parts) {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (let i = 0; i < q.pos.length; i += 3) {
        x0 = Math.min(x0, q.pos[i]);
        x1 = Math.max(x1, q.pos[i]);
        z0 = Math.min(z0, q.pos[i + 2]);
        z1 = Math.max(z1, q.pos[i + 2]);
      }
      if (Math.max(x1 - x0, z1 - z0) <= lado * 0.6) {
        en((x0 + x1) / 2, (z0 + z1) / 2).parts.push(q);
        continue;
      }
      const grupos = new Map<GeoBuilder, number[]>();
      for (let t = 0; t < q.idx.length; t += 3) {
        const [a, b, c] = [q.idx[t], q.idx[t + 1], q.idx[t + 2]];
        const donde = en((q.pos[a * 3] + q.pos[b * 3] + q.pos[c * 3]) / 3, (q.pos[a * 3 + 2] + q.pos[b * 3 + 2] + q.pos[c * 3 + 2]) / 3);
        const l = grupos.get(donde);
        if (l) l.push(a, b, c);
        else grupos.set(donde, [a, b, c]);
      }
      for (const [donde, l] of grupos) {
        const nuevo = new Map<number, number>();
        const idx = l.map((v) => {
          let k = nuevo.get(v);
          if (k === undefined) nuevo.set(v, (k = nuevo.size));
          return k;
        });
        const elegir = (de: Float32Array) => {
          const r = new Float32Array(nuevo.size * 3);
          for (const [v, k] of nuevo) for (let c = 0; c < 3; c++) r[k * 3 + c] = de[v * 3 + c];
          return r;
        };
        donde.parts.push({ pos: elegir(q.pos), nor: elegir(q.nor), col: elegir(q.col), mat: elegir(q.mat), idx });
      }
    }
    this.parts = [];
    this.follaje.repartir((x, z) => en(x, z).follaje);
    return [...hechas.values()];
  }

  /** Une todo en una geometría. Con `oclusion` (por defecto) lo de abajo de los costados queda un poco más oscuro. */
  build(oclusion = true): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    let puntos = 0, esquinas = 0;
    for (const q of this.parts) {
      puntos += q.pos.length;
      esquinas += q.idx.length;
    }
    const pos = new Float32Array(puntos), nor = new Float32Array(puntos), col = new Float32Array(puntos), mat = new Float32Array(puntos);
    const idx = puntos / 3 > 65535 ? new Uint32Array(esquinas) : new Uint16Array(esquinas);
    let a = 0, i = 0;
    for (const q of this.parts) {
      pos.set(q.pos, a);
      nor.set(q.nor, a);
      col.set(q.col, a);
      mat.set(q.mat, a);
      const base = a / 3;
      for (let k = 0; k < q.idx.length; k++) idx[i++] = q.idx[k] + base;
      a += q.pos.length;
    }
    this.parts = [];
    if (this.lumbres.length) g.userData.lumbres = this.lumbres;
    this.lumbres = [];
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aMat", new THREE.BufferAttribute(mat, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    if (oclusion) hornearOclusion(g);
    g.computeBoundingSphere();
    return g;
  }
}

/** Para los personajes: sin oclusión horneada (les ensuciaría el ruedo y los pies). */
export class GeoFigura extends GeoBuilder {
  build(): THREE.BufferGeometry {
    return super.build(false);
  }
}

/**
 * La oclusión horneada (docs/guia-visual.md, sección 3): en las caras de los costados (no en los pisos ni en las mesas),
 * lo que está cerca del suelo de la malla se oscurece un poco, como en los rincones de verdad. Así todo queda asentado en
 * el piso aunque el aparato no calcule la oclusión en pantalla. Cuesta solo al armar la malla.
 */
const OCLUSION_ALTO = 0.5;
const OCLUSION_MIN = 0.68;
function hornearOclusion(g: THREE.BufferGeometry) {
  const pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color;
  if (!pos || !nor || !col) return;
  let yMin = Infinity;
  for (let i = 0; i < pos.count; i++) yMin = Math.min(yMin, pos.getY(i));
  for (let i = 0; i < pos.count; i++) {
    // las caras de arriba y de abajo no (el piso no se oscurece entero)
    if (Math.abs(nor.getY(i)) > 0.75) continue;
    const h = pos.getY(i) - yMin;
    if (h >= OCLUSION_ALTO) continue;
    const s = h / OCLUSION_ALTO;
    const k = OCLUSION_MIN + (1 - OCLUSION_MIN) * s * s * (3 - 2 * s);
    col.setXYZ(i, col.getX(i) * k, col.getY(i) * k, col.getZ(i) * k);
  }
  col.needsUpdate = true;
}

// ---------------------------------------------------------------- la pintura de las superficies
/**
 * Cómo se pinta todo lo que se arma con GeoBuilder: cada cara trae su material (`aMat`: por dónde va en su pintura y la capa) y
 * la tarjeta de video multiplica el color de la cara por la pintura, le saca el relieve y le pone su brillo al sol. Encima van
 * unas manchas grandes, para que no se note que la pintura se repite. En equipos modestos, sin relieve.
 */
type Detalle = "alto" | "medio" | "bajo";
let detalle: Detalle = (() => {
  try {
    const nucleos = navigator.hardwareConcurrency || 4;
    const memoria = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4;
    const tactil = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    return !tactil ? "alto" : nucleos <= 4 || memoria <= 3 ? "bajo" : "medio";
  } catch {
    return "medio";
  }
})();
/** ¿Es un equipo modesto? (pinturas a la mitad de tamaño y sin relieve) */
export const detalleModesto = () => detalle === "bajo";
/** Lo que mide cada pintura de los materiales en este equipo (three/pinturas.ts). */
export const ladoDePinturas = () => (detalle === "bajo" ? 256 : detalle === "medio" ? 384 : 512);
/**
 * El reloj de los materiales (el viento en las hojas y el brillo del agua): lo avanza el mundo que se dibuja. Lo usan
 * también la hierba de la ciudad (ciudad/suelo-vivo.ts), para que todo se mezca con el mismo viento.
 */
export const tiempoMateriales = { value: 0 };
export function avanzarMateriales(dt: number) {
  tiempoMateriales.value = (tiempoMateriales.value + dt) % 3600;
}

/**
 * Las ondas del agua: la inclinación de la superficie en (q = x, z del mundo) al tiempo w. Son cuatro, cada una para su lado y
 * con su largo (derechas y parejas se verían como una cuadrícula).
 */
const ONDAS = `
vec2 ondasAgua(vec2 q, float w) {
  q += vec2(sin(q.y * 1.7 + w * 0.6), sin(q.x * 1.3 - w * 0.5)) * 0.22;
  return vec2(0.92, 0.39) * cos(dot(q, vec2(0.92, 0.39)) * 5.3 + w * 1.9) * 0.42
       + vec2(-0.47, 0.88) * cos(dot(q, vec2(-0.47, 0.88)) * 7.9 - w * 2.3) * 0.32
       + vec2(0.21, -0.98) * cos(dot(q, vec2(0.21, -0.98)) * 12.1 + w * 3.1) * 0.22
       + vec2(-0.83, -0.56) * cos(dot(q, vec2(-0.83, -0.56)) * 17.3 - w * 3.9) * 0.15;
}
`;

const DETALLE_PARS = `
varying vec3 vMundo;
varying vec3 vMat;
uniform float uTiempo;
uniform float uPunto;
uniform vec4 uCapas[${CAPAS.length}];
uniform sampler2DArray uPinturas;
uniform float uMojado;
uniform vec3 uCieloMojado;
float gMoja = 0.0;
float gBrillo = 0.0;
float gCerrado = 10.0;
float dHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float dRuido(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dHash(i), dHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(dHash(i + vec3(0.0, 1.0, 0.0)), dHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
             mix(mix(dHash(i + vec3(0.0, 0.0, 1.0)), dHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(dHash(i + vec3(0.0, 1.0, 1.0)), dHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z);
}
float dClaro(vec3 c) { return dot(c, vec3(0.3, 0.58, 0.12)); }
`;

const DETALLE_COLOR = `
#include <color_fragment>
float dLejos = 1.0 - smoothstep(22.0, 70.0, length(vViewPosition)) * 0.8;
// el color como se ve (los colores de las caras están en espacio lineal)
vec3 dc = sqrt(max(diffuseColor.rgb, vec3(0.0)));
float dMx = max(dc.r, max(dc.g, dc.b));
float dMn = min(dc.r, min(dc.g, dc.b));
float dSat = (dMx - dMn) / max(dMx, 0.001);
float dLum = dot(dc, vec3(0.299, 0.587, 0.114));
// la pintura del material: gris medio = igual; más claro o más oscuro, y con su matiz
float dCapa = floor(vMat.z + 0.5);
vec4 dProp = uCapas[int(dCapa)];
vec3 dT = texture(uPinturas, vec3(vMat.xy, dCapa)).rgb;
float dH = dClaro(dT);
float dH0 = dH;
#ifndef DETALLE_BAJO
// la tierra y el pasto cubren mucho suelo: a manchas se asoma otra copia de su pintura, girada y más grande, y no se nota que se repite
float dSuelo = ${CAPAS.map((c, i) => (c === "tierra" || c === "pasto" ? `step(${i - 0.5}, dCapa) * step(dCapa, ${i + 0.5})` : "")).filter(Boolean).join(" + ")};
vec2 dOtra = mat2(0.788, 0.616, -0.616, 0.788) * vMat.xy * 0.41 + 0.37;
vec2 dOx = dFdx(dOtra), dOy = dFdy(dOtra);
if (dSuelo > 0.5) {
  dSuelo = smoothstep(0.38, 0.62, dRuido(vec3(vMundo.xz * 0.42, 1.7)));
  dT = mix(dT, textureGrad(uPinturas, vec3(dOtra, dCapa), dOx, dOy).rgb, dSuelo);
  dH = dClaro(dT);
}
#endif
// un tejido con dibujo va con todo su color; lo demás, con la mitad del matiz y la fuerza de su material
if (dProp.w >= 0.0) dT = mix(vec3(0.5), mix(vec3(dH), dT, 0.5), dProp.w);
diffuseColor.rgb *= dT * dT * 4.0;
gBrillo = dProp.y;
gCerrado = dProp.z;
vec3 dp = vMundo;
#ifdef DETALLE_METAL
float dAgua = 0.0;
#else
if (dCapa > 0.5) {
  // manchas grandes de sol y de tiempo: unas zonas más doradas y otras más apagadas
#ifdef DETALLE_BAJO
  float dM = dRuido(dp * 0.8);
#else
  float dM = dRuido(dp * 0.5) * 0.6 + dRuido(dp * 1.7 + 5.3) * 0.4;
#endif
  diffuseColor.rgb *= mix(vec3(0.86, 0.88, 0.92), vec3(1.11, 1.09, 1.04), smoothstep(0.2, 0.8, dM));
} else {
  // lo verde y lo liso, con un grano muy suave
  diffuseColor.rgb *= 1.0 + (dRuido(dp * 5.5) - 0.5) * 0.18 * dLejos;
}
// el agua (azul claro): un brillo que se mueve
float dAgua = step(dCapa, 0.5) * step(dc.r * 1.25, dc.b) * step(dc.g * 0.95, dc.b) * step(0.45, dLum) * step(0.25, dSat);
diffuseColor.rgb *= 1.0 + dAgua * (sin(uTiempo * 2.2 + dp.x * 3.1 + sin(dp.z * 2.7 + uTiempo * 1.3) * 1.5) * 0.09 + 0.03);
#endif
`;

const DETALLE_RELIEVE = `
#include <normal_fragment_maps>
#ifndef DETALLE_BAJO
if (dProp.x > 0.0) {
  // el relieve de la pintura: lo claro sale y lo oscuro se hunde (en metros, así una piedra se ve igual de lejos o de cerca)
#ifdef DETALLE_ALTO
  vec2 dG = vec2(dClaro(texture(uPinturas, vec3(vMat.xy + vec2(uPunto, 0.0), dCapa)).rgb), dClaro(texture(uPinturas, vec3(vMat.xy + vec2(0.0, uPunto), dCapa)).rgb)) - dH0;
  dG *= (1.0 - dSuelo * 0.7) / uPunto;
  float dHx = dot(dG, dFdx(vMat.xy));
  float dHy = dot(dG, dFdy(vMat.xy));
#else
  float dHx = dFdx(dH);
  float dHy = dFdy(dH);
#endif
  vec3 dPv = -vViewPosition;
  vec3 dPx = dFdx(dPv);
  vec3 dPy = dFdy(dPv);
  vec3 dR1 = cross(dPy, normal);
  vec3 dR2 = cross(normal, dPx);
  float dDet = dot(dPx, dR1);
  vec3 dGrad = sign(dDet) * (dHx * dR1 + dHy * dR2);
  normal = normalize(abs(dDet) * normal - dGrad * dProp.x);
}
#endif
#ifndef DETALLE_METAL
if (uMojado > 0.0) {
  // la lluvia: lo que mira al cielo se oscurece y, en lo hondo de la piedra, queda un charco liso que refleja las nubes
  vec3 dArriba = normalize(mat3(viewMatrix) * vec3(0.0, 1.0, 0.0));
  float dPlano = smoothstep(0.55, 0.96, dot(normal, dArriba));
  // (de lejos no se ven charcos: en los cerros parecían manchas)
  float dCharco = smoothstep(0.52, 0.72, dRuido(vec3(vMundo.xz * 0.55, 3.7)) + (0.5 - dH) * 0.5) * (1.0 - smoothstep(26.0, 55.0, length(vViewPosition)));
  gMoja = uMojado * dPlano * (0.3 + 0.7 * dCharco);
  diffuseColor.rgb *= 1.0 - uMojado * (0.14 + 0.26 * dPlano);
  normal = normalize(mix(normal, dArriba, 0.75 * dCharco * gMoja));
}
#endif
// el agua acostada (la superficie de un pozo, una fuente o un estanque): ondas que se mueven y le cambian la normal
float dAguaN = dAgua * step(0.85, dot(normal, normalize(mat3(viewMatrix) * vec3(0.0, 1.0, 0.0))));
// de arriba se ve lo hondo, verde azulado; el cielo se refleja después (DETALLE_AGUA)
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.2, 0.22, 0.16), dAguaN);
#ifndef DETALLE_BAJO
if (dAguaN > 0.0) {
  vec2 dOnda = ondasAgua(vMundo.xz, uTiempo);
  normal = normalize(normal + mat3(viewMatrix) * vec3(dOnda.x, 0.0, dOnda.y) * 0.14 * dLejos);
}
#endif
`;

/** La luz del sol sobre un material mate, más el brillo suave que tiene cada uno (el cedro cepillado, el barro, la losa gastada). */
const LUZ_CON_BRILLO = `
#include <lights_lambert_pars_fragment>
void RE_Direct_Pintado(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  vec3 irradiance = saturate(dot(geometryNormal, directLight.direction)) * directLight.color;
  reflectedLight.directDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
  if (gBrillo > 0.0) reflectedLight.directSpecular += irradiance * gBrillo * pow(saturate(dot(geometryNormal, normalize(directLight.direction + geometryViewDir))), gCerrado) * 0.32;
}
#undef RE_Direct
#define RE_Direct RE_Direct_Pintado
`;

/** Lo mojado que está todo (0 seco, 1 lloviendo) y el color de las nubes que se reflejan en los charcos. Lo pone la ciudad. */
export const mojadoMateriales = { uMojado: { value: 0 }, uCieloMojado: { value: new THREE.Color() } };

/**
 * El brillo del agua (docs/guia-visual.md, sección 7): el cielo que se refleja, más fuerte a ras del agua, y el destello
 * del sol en las ondas. Solo en el agua acostada que reconoce DETALLE_COLOR. Y el del metal: arriba refleja el cielo, a la
 * altura de los ojos la luz tibia del horizonte y abajo el suelo (sin un espejo de verdad, que en el teléfono cuesta).
 */
const DETALLE_AGUA = `
#ifdef DETALLE_METAL
{
  vec3 dRf = inverseTransformDirection(reflect(-normalize(vViewPosition), normal), viewMatrix);
  // el metal casi no tiene color propio: se ve lo que refleja, teñido. Abajo el piso tibio, arriba el cielo y, entre los dos, la
  // franja clara del horizonte; un poco de vaivén, que ningún metal batido es un espejo
  float dRy = dRf.y + (dRuido(vMundo * 2.3 + 3.1) - 0.5) * 0.16;
  vec3 dCielo = mix(mix(vec3(0.66, 0.5, 0.36), vec3(0.34, 0.25, 0.18), 1.0 - smoothstep(-0.7, -0.02, dRy)), mix(vec3(1.25, 1.12, 0.96), vec3(0.6, 0.76, 1.05), smoothstep(0.05, 0.9, dRy)), smoothstep(-0.08, 0.1, dRy)) + vec3(1.5, 1.2, 0.8) * pow(max(1.0 - abs(dRy - 0.07), 0.0), 14.0);
  outgoingLight += reflectedLight.indirectDiffuse * (dCielo * 1.75 - 1.0) - reflectedLight.directDiffuse * 0.4;
}
#else
outgoingLight += reflectedLight.directSpecular;
if (gMoja > 0.0) {
  float dRas = 1.0 - max(dot(normal, normalize(vViewPosition)), 0.0);
  outgoingLight = mix(outgoingLight, uCieloMojado, (0.1 + 0.9 * dRas * dRas) * gMoja);
}
#endif
#if NUM_DIR_LIGHTS > 0
if (dAguaN > 0.0) {
  vec3 dV = normalize(vViewPosition);
  vec3 dL = directionalLights[0].direction;
  float dEsp = pow(max(dot(normal, normalize(dL + dV)), 0.0), 260.0);
  // el reflejo, con las ondas a la mitad: enteras, a lo lejos, el agua parecía un piso de cuadros
  float dFres = pow(1.0 - max(dot(normalize(normal + mat3(viewMatrix) * vec3(0.0, 1.0, 0.0)), dV), 0.0), 3.0);
  vec3 dSol = directionalLights[0].color;
  // de día refleja el cielo claro; de noche, con la luna sola, el agua queda honda y oscura
  float dDeDia = clamp(dClaro(dSol) * 0.36, 0.1, 1.0);
  outgoingLight = mix(outgoingLight, mix(dClaro(outgoingLight) * vec3(0.3, 0.42, 0.56), outgoingLight, dDeDia), dAguaN);
  outgoingLight = mix(outgoingLight, vec3(0.34, 0.52, 0.56) * dClaro(dSol) * 0.42 * dDeDia, clamp(dFres * 0.8 + 0.06, 0.0, 0.72) * dAguaN);
  // el destello: el del sol deslumbra, el de la luna apenas platea
  outgoingLight += dSol * dClaro(dSol) * dEsp * 0.45 * dDeDia * dAguaN;
}
#endif
#include <opaque_fragment>
`;

function conDetalle<M extends THREE.MeshLambertMaterial | THREE.MeshPhongMaterial>(mat: M, metal: boolean): M {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTiempo = tiempoMateriales;
    shader.uniforms.uPinturas = pinturasMateriales.uPinturas;
    shader.uniforms.uCapas = pinturasMateriales.uCapas;
    shader.uniforms.uPunto = pinturasMateriales.uPunto;
    shader.uniforms.uMojado = mojadoMateriales.uMojado;
    shader.uniforms.uCieloMojado = mojadoMateriales.uCieloMojado;
    if (metal) shader.defines = { ...(shader.defines ?? {}), DETALLE_METAL: "" };
    if (detalle !== "medio") shader.defines = { ...(shader.defines ?? {}), [detalle === "bajo" ? "DETALLE_BAJO" : "DETALLE_ALTO"]: "" };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aMat;\nvarying vec3 vMat;\nvarying vec3 vMundo;\nuniform float uTiempo;")
      .replace(
        "#include <project_vertex>",
        `vMat = aMat;
#if defined(USE_COLOR) && !defined(DETALLE_METAL)
{
  // el viento mueve un poco las hojas (lo verde)
  vec3 vc = sqrt(max(color.rgb, vec3(0.0)));
  float vMx = max(vc.r, max(vc.g, vc.b));
  float vHoja = step(aMat.z, 0.5) * step(vc.r * 1.04, vc.g) * step(vc.b, vc.g) * step(0.12, (vMx - min(vc.r, min(vc.g, vc.b))) / max(vMx, 0.001));
  vec4 vW = modelMatrix * vec4(transformed, 1.0);
  transformed.x += sin(uTiempo * 1.6 + vW.x * 0.7 + vW.z * 0.5) * 0.03 * vHoja;
  transformed.z += cos(uTiempo * 1.3 + vW.z * 0.6 + vW.x * 0.3) * 0.022 * vHoja;
}
#endif
#include <project_vertex>
vec4 dMundo = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
dMundo = instanceMatrix * dMundo;
#endif
vMundo = (modelMatrix * dMundo).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${DETALLE_PARS}\n${ONDAS}`)
      .replace("#include <lights_lambert_pars_fragment>", LUZ_CON_BRILLO)
      .replace("#include <color_fragment>", DETALLE_COLOR)
      .replace("#include <normal_fragment_maps>", DETALLE_RELIEVE)
      .replace("#include <opaque_fragment>", DETALLE_AGUA);
  };
  mat.customProgramCacheKey = () => `templo-pintado-${metal ? "metal" : "mate"}-${detalle}`;
  return mat;
}

/** El agua que tiene su propio material con brillo (el mar de bronce): las mismas ondas que el agua de siempre. */
export function conOndas<M extends THREE.MeshPhongMaterial>(mat: M): M {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTiempo = tiempoMateriales;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMundoO;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvMundoO = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vMundoO;\nuniform float uTiempo;\n${ONDAS}`)
      .replace(
        "#include <normal_fragment_maps>",
        "#include <normal_fragment_maps>\n{ vec2 o = ondasAgua(vMundoO.xz, uTiempo); normal = normalize(normal + mat3(viewMatrix) * vec3(o.x, 0.0, o.y) * 0.12); }",
      );
  };
  mat.customProgramCacheKey = () => "templo-agua-ondas";
  return mat;
}

// Materiales compartidos: mate (Lambert) y brillante para el oro y el bronce (Phong), los dos con textura.
let matte: THREE.MeshLambertMaterial | null = null;
let shiny: THREE.MeshPhongMaterial | null = null;

export function matteMat() {
  if (!matte) matte = compartido(matteMatPropio());
  return matte;
}

/** El mate de siempre, pero propio: para lo que cambia por su cuenta (una puerta que se aclara). */
export function matteMatPropio() {
  return conFuegos(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true }), false), "detalle");
}

export function shinyMat() {
  if (!shiny) shiny = compartido(shinyMatPropio());
  return shiny;
}

let matteViento: THREE.MeshLambertMaterial | null = null;
/**
 * El material de lo sembrado (el trigo, la cebada, los olivitos del huerto): el de siempre, más el viento. La planta se
 * mece más arriba que abajo (el pie queda quieto en la tierra), con ráfagas que pasan por el campo, como la hierba.
 */
export function matteMatViento() {
  if (matteViento) return matteViento;
  const mat = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true }), false);
  const antes = mat.onBeforeCompile;
  const clave = mat.customProgramCacheKey;
  mat.onBeforeCompile = (shader, renderer) => {
    antes.call(mat, shader, renderer);
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
{
  float vAlto = smoothstep(0.03, 0.6, transformed.y);
  vec4 vWp = modelMatrix * vec4(transformed, 1.0);
  float vRafaga = 0.5 + 0.5 * sin(uTiempo * 0.6 - vWp.x * 0.25 - vWp.z * 0.1);
  float vMece = vAlto * vAlto * (0.45 + 0.55 * vRafaga);
  transformed.x += (sin(uTiempo * 2.1 + vWp.x * 1.3 + vWp.z * 0.7) * 0.035 + 0.025) * vMece;
  transformed.z += cos(uTiempo * 1.7 + vWp.x * 0.9 + vWp.z * 0.4) * 0.02 * vMece;
}`,
    );
  };
  mat.customProgramCacheKey = () => `${clave.call(mat)}-viento`;
  matteViento = compartido(conFuegos(mat, "viento"));
  return matteViento;
}

/**
 * La onda de una tela (three/telas.ts): cuánto se corre el punto por su normal y cuánto se inclina la normal. Crece con
 * lo libre del paño (aTela.x: 0 donde está atado, 1 en la punta), lo recorren ondas y pasan ráfagas; cada paño tiene su
 * fase (aTela.y). La normal se inclina hacia donde crece lo libre (aTela.zw, o hacia abajo si es un estandarte colgado).
 */
const ONDA_TELA = `
vec2 ondaTela(vec3 p) {
  vec4 wp = modelMatrix * vec4(p, 1.0);
  float l = aTela.x;
  float raf = 0.55 + 0.45 * sin(uTiempo * 0.7 + wp.x * 0.05 + wp.z * 0.03 + aTela.y);
  float fase = uTiempo * 3.4 + aTela.y + l * 5.5 - wp.y * 0.4;
  float a = 0.1 * raf;
  return vec2(a * l * sin(fase), a * (sin(fase) + l * 5.5 * cos(fase)) * 0.6);
}
`;

let matteTela: THREE.MeshLambertMaterial | null = null;
/**
 * El material de las telas con viento (las banderas, los estandartes, los banderines): el de siempre, por las dos caras,
 * con la onda de la tela. Solo para las mallas de three/telas.ts, que traen el atributo aTela.
 */
export function matteMatTela() {
  if (matteTela) return matteTela;
  const mat = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), false);
  const antes = mat.onBeforeCompile;
  const clave = mat.customProgramCacheKey;
  mat.onBeforeCompile = (shader, renderer) => {
    antes.call(mat, shader, renderer);
    shader.vertexShader = shader.vertexShader
      // después de la declaración del reloj (la pone conDetalle), así la función ya lo conoce
      .replace("uniform float uTiempo;", `uniform float uTiempo;\nattribute vec4 aTela;\n${ONDA_TELA}`)
      .replace(
        "#include <beginnormal_vertex>",
        `#include <beginnormal_vertex>
{
  vec3 eT = length(aTela.zw) > 0.01 ? vec3(aTela.z, 0.0, aTela.w) : vec3(0.0, -1.0, 0.0);
  objectNormal = normalize(objectNormal - eT * ondaTela(position).y);
}`,
      )
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += normal * ondaTela(position).x;");
  };
  mat.customProgramCacheKey = () => `${clave.call(mat)}-tela`;
  matteTela = compartido(conFuegos(mat, "tela-viento"));
  return matteTela;
}

/** Un metal como el compartido pero propio (lo que se mueve con su dueño, como el oro de la ropa de los personajes). */
export function shinyMatPropio() {
  return conFuegos(conDetalle(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: new THREE.Color("#7a5a20") }), true), "metal");
}

/** Arma un grupo con una malla mate y otra brillante (si hay piezas de metal). */
export function meshPair(matteB: GeoBuilder, shinyB?: GeoBuilder, shadows = true): THREE.Group {
  const g = new THREE.Group();
  if (!matteB.empty) {
    const m = new THREE.Mesh(matteB.build(), matteMat());
    m.castShadow = shadows;
    m.receiveShadow = true;
    g.add(m);
  }
  if (shinyB && !shinyB.empty) {
    const s = new THREE.Mesh(shinyB.build(), shinyMat());
    s.castShadow = shadows;
    s.receiveShadow = true;
    g.add(s);
  }
  if (!matteB.follaje.vacio) g.add(matteB.follaje.malla(shadows));
  return g;
}

export function disposeGroup(obj: THREE.Object3D) {
  obj.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
  });
}
