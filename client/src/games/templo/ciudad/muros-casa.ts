/**
 * Los muros de las casas de los barrios (docs/guia-visual.md, sección 7). Se arman a mano, cara por cara, en una sola
 * geometría (como el enlosado de `tiles`), con su propio azar: el de la ciudad se gasta igual que antes y lo demás queda
 * como estaba.
 * - `sillares`: la piedra labrada en hiladas con las juntas trabadas. Cada piedra tiene su bisel y su tono, y las de las
 *   esquinas se traban con las de la cara de al lado (una larga y una corta, alternadas de hilada en hilada).
 * - `revoque`: el adobe revocado con barro, con manchas, el pie salpicado, lo alto gastado y los chorros de la lluvia.
 *   Donde se cayó el revoque se ven los ladrillos.
 */
import * as THREE from "three";
import { MATERIALES, envolverSuperficie, numeroDeCapa, suerteDe, type Capa } from "../three/pinturas";

export type Azar = () => number;
type V3 = [number, number, number];
/** Un punto de una cara: su lugar y, al final, sus medidas en ella (la pintura sigue derecha aunque la esquina sea redonda). */
type Punto = [number, number, number, number?, number?];

/** Un azar propio, con su semilla (el mismo de siempre: mulberry32). */
export function azarDe(semilla: number): Azar {
  let s = semilla | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Un azar con sus atajos. */
export function dadoDe(semilla: number) {
  const az = azarDe(semilla);
  return Object.assign(() => az(), {
    entre: (a: number, b: number) => a + (b - a) * az(),
    de: <X>(l: readonly X[]): X => l[Math.floor(az() * l.length)],
    si: (p: number) => az() < p,
    tono: (color: THREE.ColorRepresentation, q = 0.05) => new THREE.Color(color).multiplyScalar(1 + (az() - 0.5) * 2 * q),
  });
}

/** Un ruido suave entre 0 y 1 que depende solo del punto (sin azar). */
export function ruido2(x: number, y: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const h = (a: number, b: number) => {
    const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

export function suave(a: number, b: number, x: number) {
  const k = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
}

function normal(a: Punto, b: Punto, c: Punto): V3 {
  const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n: V3 = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
  const l = Math.hypot(n[0], n[1], n[2]) || 1;
  return [n[0] / l, n[1] / l, n[2] / l];
}

/**
 * Donde se juntan los triángulos de los muros (posición, normal, color y la pintura de su material, sin índice: lo que espera
 * `GeoBuilder.raw`).
 */
export class Lienzo {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  /** Por dónde va cada punto en su pintura (three/pinturas.ts); -1 en la capa: la que diga su color. */
  private mat: number[] = [];
  private pinta = { num: -1, ux: 1, uz: 0, ox: 0, oy: 0, oz: 0, mu: 1, mv: 1, du: 0, dv: 0, u0: 0, alReves: false };

  /**
   * La pintura de lo que sigue: el material, la cara donde va y el pedazo que muestra (`suerte`, de 0 a 1). `u0`: desde dónde se
   * mide a lo largo (una piedra de esquina, desde la esquina: así su pintura sigue en la cara de al lado). Con `derecha`, sin
   * darle la vuelta (un muro pintado, con sus hiladas a nivel); `ancho`: cuántos metros cubre la pintura a lo largo.
   */
  pintar(capa: Capa, c: Cara, suerte = 0, u0 = 0, derecha = false, ancho: number = MATERIALES[capa].m[0]) {
    // media vuelta a algunas piedras: el mismo pedazo no se reconoce
    this.pinta = { num: numeroDeCapa(capa), ux: c.u[0], uz: c.u[1], ox: c.o[0], oy: c.o[1], oz: c.o[2], mu: ancho, mv: MATERIALES[capa].m[1], du: suerte * 7.13, dv: suerte * 3.77, u0, alReves: !derecha && suerte > 0.5 };
  }

  private punto(p: Punto) {
    const q = this.pinta;
    if (q.num < 0) return void this.mat.push(0, 0, -1);
    const s = q.alReves ? -1 : 1;
    const u = p[3] === undefined ? (p[0] - q.ox) * q.ux + (p[2] - q.oz) * q.uz : p[3], v = p[4] ?? p[1] - q.oy;
    this.mat.push((s * (u - q.u0)) / q.mu + q.du, (s * v) / q.mv + q.dv, q.num);
  }

  /** Un cuadrilátero a, b, c, d en el orden contrario al reloj visto de frente, con un color por esquina. */
  quad(a: Punto, b: Punto, c: Punto, d: Punto, ca: THREE.Color, cb = ca, cc = ca, cd = ca, n?: V3) {
    const nn = n ?? normal(a, b, c);
    for (const [p, q] of [[a, ca], [b, cb], [c, cc], [a, ca], [c, cc], [d, cd]] as [Punto, THREE.Color][]) {
      this.pos.push(p[0], p[1], p[2]);
      this.nor.push(nn[0], nn[1], nn[2]);
      this.col.push(q.r, q.g, q.b);
      this.punto(p);
    }
  }

  /** Igual, con una normal por esquina (una superficie que se ondula suave). */
  quadN(a: Punto, b: Punto, c: Punto, d: Punto, ca: THREE.Color, cb: THREE.Color, cc: THREE.Color, cd: THREE.Color, na: V3, nb: V3, nc: V3, nd: V3) {
    for (const [p, q, n] of [[a, ca, na], [b, cb, nb], [c, cc, nc], [a, ca, na], [c, cc, nc], [d, cd, nd]] as [Punto, THREE.Color, V3][]) {
      this.pos.push(p[0], p[1], p[2]);
      this.nor.push(n[0], n[1], n[2]);
      this.col.push(q.r, q.g, q.b);
      this.punto(p);
    }
  }

  get vacio() {
    return this.pos.length === 0;
  }

  geometria(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    const mat = new Float32Array(this.mat);
    if (this.mat.some((q, i) => i % 3 === 2 && q < 0)) {
      const deColor = envolverSuperficie(g);
      for (let i = 0; i < mat.length; i += 3) if (mat[i + 2] < 0) mat.set(deColor.subarray(i, i + 3), i);
    }
    g.setAttribute("aMat", new THREE.BufferAttribute(mat, 3));
    return g;
  }
}

/**
 * Una cara de muro: su esquina de abajo a la izquierda vista de afuera (`o`), hacia dónde corre (`u`, horizontal y de
 * largo 1) y su largo. La normal mira hacia afuera. Con `redondo`, sus dos puntas se doblan en un arco de ese radio y se
 * juntan con las de las caras de al lado: la esquina queda gastada, no cortada con regla.
 */
export type Cara = { o: V3; u: [number, number]; largo: number; redondo?: number };

/** Cuánto se dobla la cara en `u` (el ángulo, con su lado) y dónde empieza a doblarse. */
function doblez(c: Cara, u: number): [number, number] {
  const r = c.redondo ?? 0;
  if (r > 0 && u > c.largo - r) return [((u - c.largo + r) / r) * (Math.PI / 4), c.largo - r];
  if (r > 0 && u < r) return [((u - r) / r) * (Math.PI / 4), r];
  return [0, 0];
}

/** Un punto de la cara: `u` a lo largo, `v` hacia arriba (desde la altura de `o`) y `e` hacia afuera. */
export function enCara(c: Cara, u: number, v: number, e: number): V3 {
  const [ux, uz] = c.u, [a, desde] = doblez(c, u);
  let q = u, f = e;
  if (a) {
    const r = c.redondo!;
    q = desde + (r + e) * Math.sin(a);
    f = -r + (r + e) * Math.cos(a);
  }
  const p: Punto = [c.o[0] + ux * q - uz * f, c.o[1] + v, c.o[2] + uz * q + ux * f, u, v];
  return p as unknown as V3;
}

/** La normal de la cara en `u`, inclinada `a` hacia donde corre y `b` hacia arriba (en radianes). */
export function normalEn(c: Cara, u: number, a = 0, b = 0): V3 {
  const [ux, uz] = c.u, g = doblez(c, u)[0] + a;
  const n = Math.cos(g) * Math.cos(b), t = Math.sin(g) * Math.cos(b);
  return [-uz * n + ux * t, Math.sin(b), ux * n + uz * t];
}

/** Las cuatro caras de una caja de muro, dando la vuelta desde el frente (que mira a +z). */
export function carasDeCaja(cx: number, y: number, cz: number, w: number, d: number, redondo = 0): Cara[] {
  return [
    { o: [cx - w / 2, y, cz + d / 2], u: [1, 0], largo: w, redondo },
    { o: [cx + w / 2, y, cz + d / 2], u: [0, -1], largo: d, redondo },
    { o: [cx + w / 2, y, cz - d / 2], u: [-1, 0], largo: w, redondo },
    { o: [cx - w / 2, y, cz - d / 2], u: [0, 1], largo: d, redondo },
  ];
}

/** Un rectángulo de la cara (en `u` y `v`): una puerta, una ventana, un marco, un pedazo sin revoque. */
export type Hueco = { u0: number; u1: number; v0: number; v1: number };

export type OpcionesSillares = {
  /** Las hiladas, de abajo hacia arriba ([desde, hasta] en `v`). */
  hiladas: [number, number][];
  color: THREE.Color;
  azar: Azar;
  /** Lo que no lleva piedras (las puertas, las ventanas y sus marcos). */
  huecos?: Hueco[];
  /** Solo un tramo de la cara (por defecto, toda). */
  desde?: number;
  hasta?: number;
  /** Cuánto miden las piedras a lo largo (de, a). */
  largos?: [number, number];
  /** Las esquinas trabadas: el número de la cara (0 a 3, dando la vuelta) y el largo de la piedra larga y de la corta. */
  esquinas?: { cara: number; largo: number; corto: number };
  /** Cuánto sale la piedra de la cara (0: al ras), lo hondo de la junta, el bisel y la separación entre piedras. */
  sale?: number;
  hondo?: number;
  bisel?: number;
  junta?: number;
  /**
   * Con bisel también a los lados (las juntas derechas). Sin él, cada piedra se distingue por su tono y la separación:
   * a la distancia de la cámara no se nota y la cara pesa casi la mitad.
   */
  biselLados?: boolean;
  /** Un tono por hilada (el zócalo, más oscuro). */
  tonoHilada?: (k: number) => number;
  /** Un tono por punto de la cara (las manchas de la lluvia: ver `manchasDeMuro`). */
  tonoPunto?: (u: number, v: number) => number;
  /**
   * La almohadilla: la cara de la piedra levantada en el medio (`alto`), con un margen labrado alrededor (`margen`),
   * como las piedras grandes de los muros de Jerusalén.
   */
  almohadilla?: { alto: number; margen: number };
  /** De qué son las piedras (por defecto, piedra labrada; los ladrillos de adobe, del mismo barro del revoque). */
  capa?: Capa;
  /**
   * Cuánto se ve abultada cada piedra (en radianes; 0: plana). No lleva más triángulos: la normal se abre hacia los bordes y la
   * luz cae como en una piedra gastada por los años.
   */
  bulto?: number;
};

/**
 * Las manchas de un muro al aire libre, como un tono por punto de la cara: manchas grandes y chicas, el pie salpicado
 * por la lluvia, lo alto gastado y los chorros que bajan desde arriba. Cada cara con las suyas.
 */
export function manchasDeMuro(o: { largo: number; v0: number; v1: number; azar: Azar; fuerza?: number }): (u: number, v: number) => number {
  const az = o.azar, f = o.fuerza ?? 1;
  const ox = az() * 60, oy = az() * 60;
  const chorros = Array.from({ length: 1 + Math.floor(az() * 3) }, () => ({ u: az() * o.largo, ancho: 0.08 + az() * 0.16, largo: 0.6 + az() * 1.3, fuerza: 0.07 + az() * 0.08 }));
  return (u, v) => {
    let k = (0.95 + ruido2(u * 1.3 + ox, v * 1.3 + oy) * 0.1) * (0.97 + ruido2(u * 4.6 + oy, v * 4.6 + ox) * 0.06);
    k *= 0.84 + 0.16 * suave(o.v0, o.v0 + 0.55, v);
    k *= 1 - 0.06 * suave(o.v1 - 0.3, o.v1, v);
    for (const ch of chorros) {
      const d = (u - ch.u) / ch.ancho;
      k *= 1 - ch.fuerza * Math.exp(-d * d) * suave(o.v1 - ch.largo, o.v1 - 0.1, v);
    }
    return 1 + (k - 1) * f;
  };
}

/**
 * Las manchas de las cuatro caras de una caja (ver `carasDeCaja`): las mismas de `manchasDeMuro`, pero junto a cada esquina
 * las dos caras tienen el mismo tono. Con las esquinas redondas, si no, se vería una raya de arriba abajo.
 */
export function manchasDeCaja(caras: Cara[], o: { v0: number; v1: number; azar: Azar; fuerza?: number }): ((u: number, v: number) => number)[] {
  const ox = o.azar() * 60;
  const esquina = (k: number, v: number) => 1 + ((0.95 + ruido2((k % 4) * 17.3 + ox, v * 1.3) * 0.1) * (0.84 + 0.16 * suave(o.v0, o.v0 + 0.55, v)) - 1) * (o.fuerza ?? 1);
  return caras.map((c, k) => {
    const propia = manchasDeMuro({ largo: c.largo, v0: o.v0, v1: o.v1, azar: o.azar, fuerza: o.fuerza });
    return (u, v) => {
      const a = 1 - suave(0, 0.5, u), b = 1 - suave(0, 0.5, c.largo - u);
      return propia(u, v) * (1 - a - b) + esquina(k, v) * a + esquina(k + 1, v) * b;
    };
  });
}

/** Las piedras labradas de una cara (ver arriba). */
export function sillares(l: Lienzo, cara: Cara, o: OpcionesSillares) {
  const az = o.azar;
  const sale = o.sale ?? 0, hondo = o.hondo ?? 0.025, bisel = o.bisel ?? 0.025, junta = o.junta ?? 0.012;
  const ua = o.desde ?? 0, ub = o.hasta ?? cara.largo;
  const [lmin, lmax] = o.largos ?? [0.55, 0.95];
  // si las piedras salen, las de las puntas se alargan eso mismo: así se juntan con las de la cara de al lado
  // (en las esquinas redondas no hace falta: la curva ya las junta)
  const ext = o.desde === undefined && o.hasta === undefined && !cara.redondo ? Math.max(0, sale) : 0;
  const huecos = o.huecos ?? [];
  const ux = cara.u[0];
  const r = cara.redondo ?? 0, bulto = o.bulto ?? 0.13;
  // lo que se cuenta igual desde las dos caras de una esquina (así la piedra de la esquina es una sola)
  const deEsquina = (u: number, p: number) => {
    const e = enCara({ ...cara, redondo: 0 }, u, p, 0).map((x) => Math.round(x * 100) / 100);
    return suerteDe(e[0], e[1] * 1.7, e[2]);
  };

  const piedra = (a: number, b: number, p: number, q: number, hk: number, esquina: boolean) => {
    const puntaIzq = a <= ua + 1e-3, puntaDer = b >= ub - 1e-3;
    // en las puntas de la cara no hay junta ni bisel: ahí la piedra se junta con la de la cara de al lado
    const u0 = a + (puntaIzq ? -ext : junta / 2), u1 = b - (puntaDer ? -ext : junta / 2);
    const v0 = p + junta / 2, v1 = q - junta / 2;
    if (u1 - u0 < 0.03 || v1 - v0 < 0.03) return;
    const dobla = r > 0 && o.desde === undefined && o.hasta === undefined;
    const curvaIzq = dobla && puntaIzq, curvaDer = dobla && puntaDer;
    // cada piedra muestra otro pedazo de su pintura (depende solo de su lugar: no gasta azar)
    const suerte = curvaDer || curvaIzq ? deEsquina(curvaDer ? cara.largo : 0, p) : suerteDe(a + cara.o[0], p + cara.o[1] * 1.7, cara.o[2] + ux * 3.1);
    l.pintar(o.capa ?? "sillar", cara, suerte, curvaDer ? cara.largo : 0);
    const conLados = o.biselLados ?? false;
    const bl = puntaIzq || !conLados ? 0 : Math.min(bisel, (u1 - u0) / 3), br = puntaDer || !conLados ? 0 : Math.min(bisel, (u1 - u0) / 3);
    const bv = Math.min(bisel, (v1 - v0) / 3);
    // el tono: unas más gastadas, otras repuestas, unas apenas más doradas y otras más frías; las de las esquinas, más
    // claras; y encima las manchas de la cara (la lluvia)
    const dado = [az(), az(), az(), az(), az(), az()].map((x, k) => (curvaDer || curvaIzq ? suerteDe(suerte * 91.7, k * 1.31, 3.7) : x));
    const f = (0.92 + dado[1] * 0.16) * hk * (dado[0] < 0.08 ? 0.9 : dado[0] > 0.95 ? 1.06 : 1) * (esquina ? 1.04 : 1);
    const c = o.color.clone().multiplyScalar(f);
    c.r *= 1 + (dado[2] - 0.5) * 0.05;
    c.b *= 1 + (dado[3] - 0.5) * 0.09;
    const K = (u: number, v: number, k = 1) => (o.tonoPunto ? c.clone().multiplyScalar(o.tonoPunto(u, v) * k) : k === 1 ? c : c.clone().multiplyScalar(k));
    const I = (u: number, v: number) => enCara(cara, u, v, sale), O = (u: number, v: number) => enCara(cara, u, v, sale - hondo);
    const iu0 = u0 + bl, iu1 = u1 - br, iv0 = v0 + bv, iv1 = v1 - bv;
    // la cara de la piedra, apenas inclinada: cada una recibe la luz a su modo; y abultada hacia los bordes
    const t1 = curvaIzq || curvaDer ? 0 : (dado[4] - 0.5) * 0.06, t2 = curvaIzq || curvaDer ? 0 : (dado[5] - 0.5) * 0.06;
    const alLado = (u: number) => t1 + (u <= iu0 + 1e-6 && !puntaIzq ? -bulto : 0) + (u >= iu1 - 1e-6 && !puntaDer ? bulto : 0);
    const nI = (u: number, arriba: -1 | 0 | 1) => normalEn(cara, u, alLado(u), t2 + arriba * bulto);
    const nB = (u: number, arriba: -1 | 1) => normalEn(cara, u, alLado(u), arriba * 0.95);
    // a lo largo, la piedra se parte donde empieza a doblarse la esquina
    const cols = [iu0];
    if (curvaIzq && r > iu0 + 0.01 && r < iu1 - 0.01) cols.push(r);
    if (curvaDer && cara.largo - r > cols[cols.length - 1] + 0.01 && cara.largo - r < iu1 - 0.01) cols.push(cara.largo - r);
    cols.push(iu1);
    // (en una piedra muy chica no cabe la almohadilla: va lisa)
    const alm = o.almohadilla && iu1 - iu0 > 2 * o.almohadilla.margen + 0.08 && iv1 - iv0 > 2 * o.almohadilla.margen + 0.08 ? o.almohadilla : null;
    const j = 0.84;
    if (alm) {
      // el margen labrado (al ras, más liso y claro) y la almohadilla levantada en el medio, con su bisel
      const bu0 = iu0 + alm.margen, bu1 = iu1 - alm.margen, bv0 = iv0 + alm.margen, bv1 = iv1 - alm.margen;
      const ib = Math.min(alm.alto * 1.2, (bu1 - bu0) / 4, (bv1 - bv0) / 4);
      const T = (u: number, v: number) => enCara(cara, u, v, sale + alm.alto);
      const lm = 1.03, plano = normalEn(cara, (iu0 + iu1) / 2);
      l.quad(I(iu0, iv0), I(iu1, iv0), I(bu1, bv0), I(bu0, bv0), K(iu0, iv0, lm), K(iu1, iv0, lm), K(bu1, bv0, lm), K(bu0, bv0, lm), plano);
      l.quad(I(bu0, bv1), I(bu1, bv1), I(iu1, iv1), I(iu0, iv1), K(bu0, bv1, lm), K(bu1, bv1, lm), K(iu1, iv1, lm), K(iu0, iv1, lm), plano);
      l.quad(I(iu0, iv0), I(bu0, bv0), I(bu0, bv1), I(iu0, iv1), K(iu0, iv0, lm), K(bu0, bv0, lm), K(bu0, bv1, lm), K(iu0, iv1, lm), plano);
      l.quad(I(bu1, bv0), I(iu1, iv0), I(iu1, iv1), I(bu1, bv1), K(bu1, bv0, lm), K(iu1, iv0, lm), K(iu1, iv1, lm), K(bu1, bv1, lm), plano);
      const tu0 = bu0 + ib, tu1 = bu1 - ib, tv0 = bv0 + ib, tv1 = bv1 - ib, cb = 0.97, g = 0.92;
      // la almohadilla es redonda: la normal se abre del medio a los bordes
      const N3 = (a1: number, b1: number) => normalEn(cara, (iu0 + iu1) / 2, t1 + a1, t2 + b1), m1 = 0.2, m2 = 0.85;
      l.quadN(I(bu0, bv0), I(bu1, bv0), T(tu1, tv0), T(tu0, tv0), K(bu0, bv0, g), K(bu1, bv0, g), K(tu1, tv0, cb), K(tu0, tv0, cb), N3(-m1, -m2), N3(m1, -m2), N3(m1, -m1), N3(-m1, -m1));
      l.quadN(T(tu0, tv1), T(tu1, tv1), I(bu1, bv1), I(bu0, bv1), K(tu0, tv1, cb), K(tu1, tv1, cb), K(bu1, bv1, g), K(bu0, bv1, g), N3(-m1, m1), N3(m1, m1), N3(m1, m2), N3(-m1, m2));
      l.quadN(I(bu0, bv0), T(tu0, tv0), T(tu0, tv1), I(bu0, bv1), K(bu0, bv0, g), K(tu0, tv0, cb), K(tu0, tv1, cb), K(bu0, bv1, g), N3(-m2, -m1), N3(-m1, -m1), N3(-m1, m1), N3(-m2, m1));
      l.quadN(T(tu1, tv0), I(bu1, bv0), I(bu1, bv1), T(tu1, tv1), K(tu1, tv0, cb), K(bu1, bv0, g), K(bu1, bv1, g), K(tu1, tv1, cb), N3(m1, -m1), N3(m2, -m1), N3(m2, m1), N3(m1, m1));
      l.quadN(T(tu0, tv0), T(tu1, tv0), T(tu1, tv1), T(tu0, tv1), K(tu0, tv0, cb), K(tu1, tv0, cb), K(tu1, tv1, cb), K(tu0, tv1, cb), N3(-m1, -m1), N3(m1, -m1), N3(m1, m1), N3(-m1, m1));
    }
    for (let i = 0; i < cols.length - 1; i++) {
      const [c0, c1] = [cols[i], cols[i + 1]];
      if (!alm) l.quadN(I(c0, iv0), I(c1, iv0), I(c1, iv1), I(c0, iv1), K(c0, iv0), K(c1, iv0), K(c1, iv1), K(c0, iv1), nI(c0, -1), nI(c1, -1), nI(c1, 1), nI(c0, 1));
      // los biseles de arriba y de abajo, más oscuros hacia la junta (por fuera, hasta la punta de la piedra)
      const o0 = i === 0 ? u0 : c0, o1 = i === cols.length - 2 ? u1 : c1;
      l.quadN(O(o0, v0), O(o1, v0), I(c1, iv0), I(c0, iv0), K(o0, v0, j), K(o1, v0, j), K(c1, iv0), K(c0, iv0), nB(c0, -1), nB(c1, -1), nI(c1, -1), nI(c0, -1));
      l.quadN(I(c0, iv1), I(c1, iv1), O(o1, v1), O(o0, v1), K(c0, iv1), K(c1, iv1), K(o1, v1, j), K(o0, v1, j), nI(c0, 1), nI(c1, 1), nB(c1, 1), nB(c0, 1));
    }
    const nL = (s: -1 | 1, arriba: -1 | 1) => normalEn(cara, s < 0 ? iu0 : iu1, s * 0.95, arriba * bulto);
    if (bl > 0) l.quadN(O(u0, v0), I(iu0, iv0), I(iu0, iv1), O(u0, v1), K(u0, v0, j), K(iu0, iv0), K(iu0, iv1), K(u0, v1, j), nL(-1, -1), nI(iu0, -1), nI(iu0, 1), nL(-1, 1));
    if (br > 0) l.quadN(I(iu1, iv0), O(u1, v0), O(u1, v1), I(iu1, iv1), K(iu1, iv0), K(u1, v0, j), K(u1, v1, j), K(iu1, iv1), nI(iu1, -1), nL(1, -1), nL(1, 1), nI(iu1, 1));
  };

  o.hiladas.forEach(([v0, v1], k) => {
    const hk = o.tonoHilada ? o.tonoHilada(k) : 1;
    // los huecos que tocan esta hilada parten la hilada en tramos
    const enHilada = huecos.filter((h) => h.v1 > v0 + 1e-3 && h.v0 < v1 - 1e-3 && h.u1 > ua && h.u0 < ub);
    const marcas = [ua, ub, ...enHilada.flatMap((h) => [h.u0, h.u1])].filter((u) => u >= ua - 1e-6 && u <= ub + 1e-6).sort((p, q) => p - q);
    const enteros: [number, number][] = [];
    for (let i = 0; i < marcas.length - 1; i++) {
      const a = marcas[i], b = marcas[i + 1];
      if (b - a < 1e-3) continue;
      const tapan = enHilada.filter((h) => h.u0 <= a + 1e-3 && h.u1 >= b - 1e-3);
      if (!tapan.length) {
        const ult = enteros[enteros.length - 1];
        if (ult && Math.abs(ult[1] - a) < 1e-3) ult[1] = b;
        else enteros.push([a, b]);
        continue;
      }
      // en este pedazo, lo que queda arriba y abajo de los huecos (una piedra más baja)
      let libres: [number, number][] = [[v0, v1]];
      for (const h of tapan)
        libres = libres.flatMap(([p, q]): [number, number][] => [[p, Math.min(q, h.v0)], [Math.max(p, h.v1), q]]).filter(([p, q]) => q - p > 1e-3);
      for (const [p, q] of libres) if (q - p >= 0.05) piedra(a, b, p, q, hk, false);
    }
    for (const [a, b] of enteros) {
      // en las puntas de la cara, la piedra de la esquina (larga o corta); en el medio, piedras de largo distinto
      const esq = o.esquinas;
      const izqEsq = !!esq && a <= ua + 1e-3, derEsq = !!esq && b >= ub - 1e-3;
      const largoEsq = esq ? ((k + esq.cara) % 2 === 0 ? esq.largo : esq.corto) : 0;
      const cortes = [a];
      let u = a;
      if (izqEsq) {
        u = Math.min(b, a + largoEsq);
        if (u < b - 1e-3) cortes.push(u);
      }
      const fin = derEsq ? Math.max(u, b - largoEsq) : b;
      while (fin - u > lmax) {
        let paso = lmin + (lmax - lmin) * az();
        // sin dejar una piedrita al final
        if (fin - u - paso < lmin * 0.6) paso = (fin - u) / 2;
        u += paso;
        cortes.push(u);
      }
      if (fin > u + 1e-3 && fin < b - 1e-3) cortes.push(fin);
      if (cortes[cortes.length - 1] < b - 1e-3) cortes.push(b);
      for (let i = 0; i < cortes.length - 1; i++) piedra(cortes[i], cortes[i + 1], v0, v1, hk, (i === 0 && izqEsq) || (i === cortes.length - 2 && derEsq));
    }
  });
}

export type OpcionesRevoque = {
  /** De dónde a dónde va el revoque (en `v`). */
  v0: number;
  v1: number;
  color: THREE.Color;
  azar: Azar;
  /** Las puertas y las ventanas: el revoque las rodea y se ve su canto (lo hondo del revoque). */
  huecos?: Hueco[];
  /** Donde se cayó el revoque: se ven los ladrillos. */
  parches?: Hueco[];
  ladrillo?: THREE.Color;
  /** Lo grueso del muro en los huecos (su canto; 0: sin él) y lo grueso del revoque en los pedazos caídos. */
  grueso?: number;
  caida?: number;
  paso?: number;
  /** Cuánto se ondula el barro hecho a mano (en metros; quieto junto a las esquinas, los huecos y los bordes). */
  ondula?: number;
  /** Un tono por punto (ver `manchasDeCaja`); si no, la cara tiene las suyas. */
  tonoPunto?: (u: number, v: number) => number;
  /** La pintura (por defecto, el revoque; un muro de piedras pintado, "muro"). */
  capa?: Capa;
  /**
   * Que la pintura dé la vuelta a la casa sin cortarse: cuántos metros van desde la primera cara (`desde`), cuántos mide la vuelta
   * entera (`vuelta`: la pintura se ajusta para que cierre justo) y qué pedazo muestra (`suerte`, de 0 a 1).
   */
  sigue?: { desde: number; vuelta: number; suerte: number };
  /** Cuánto sale de la cara (un zócalo), con su canto de arriba matado. */
  sale?: number;
};

/** El revoque de barro de una cara (ver arriba). */
export function revoque(l: Lienzo, cara: Cara, o: OpcionesRevoque) {
  const az = o.azar;
  const L = cara.largo, paso = o.paso ?? 0.5, grueso = o.grueso ?? 0.02, caida = o.caida ?? grueso * 0.6, ondula = o.ondula ?? 0;
  const huecos = o.huecos ?? [], parches = o.parches ?? [];
  // la grilla, con cortes justo en los bordes de los huecos y de los parches
  const cortes = (a: number, b: number, extra: number[]) => {
    const n = Math.max(1, Math.round((b - a) / paso));
    const fijos = extra.filter((x) => x > a + 1e-3 && x < b - 1e-3);
    const xs = [...Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), ...fijos].sort((p, q) => p - q);
    const out: number[] = [];
    for (const x of xs) {
      if (!out.length || x - out[out.length - 1] > 0.035) out.push(x);
      else if (fijos.includes(x)) out[out.length - 1] = x;
    }
    if (Math.abs(out[out.length - 1] - b) < 0.035) out[out.length - 1] = b;
    else out.push(b);
    out[0] = a;
    return out;
  };
  const todos = [...huecos, ...parches];
  const r = cara.redondo ?? 0;
  const us = cortes(0, L, [...(r ? [r / 2, r, L - r, L - r / 2] : []), ...todos.flatMap((h) => [h.u0, h.u1])]);
  const vs = cortes(o.v0, o.v1, todos.flatMap((h) => [h.v0, h.v1]));
  // las manchas (cada cara con las suyas), más marcadas que en la piedra: el barro se mancha más
  const manchas = o.tonoPunto ?? manchasDeMuro({ largo: L, v0: o.v0, v1: o.v1, azar: az, fuerza: 1.7 });
  const tono = (u: number, v: number) => o.color.clone().multiplyScalar(Math.max(0.68, manchas(u, v)));
  const uz = cara.u[1];
  const dentro = (u: number, v: number) => todos.some((h) => u > h.u0 && u < h.u1 && v > h.v0 && v < h.v1);
  // el barro ondulado: lomas suaves que la luz marca, quietas en los bordes (así las esquinas y los cantos cierran)
  const fx = az() * 30, fy = az() * 30;
  const quieto = (u: number, v: number) => {
    let d = Math.min(u, L - u, v - o.v0, o.v1 - v);
    for (const h of todos) d = Math.min(d, Math.hypot(Math.max(h.u0 - u, 0, u - h.u1), Math.max(h.v0 - v, 0, v - h.v1)));
    return suave(0, 0.2, d);
  };
  const alto = (u: number, v: number) => (ondula ? ondula * quieto(u, v) * (ruido2(u * 1.1 + fx, v * 1.1 + fy) * 2 - 1) : 0);
  const nor = (u: number, v: number): V3 => {
    if (!ondula) return normalEn(cara, u);
    const dd = 0.06;
    const gu = (alto(u + dd, v) - alto(u - dd, v)) / (2 * dd), gv = (alto(u, v + dd) - alto(u, v - dd)) / (2 * dd);
    return normalEn(cara, u, -Math.atan(gu), -Math.atan(gv));
  };
  const capa = o.capa ?? "revoque", sale = o.sale ?? 0;
  if (!o.sigue) l.pintar(capa, cara, suerteDe(cara.o[0], cara.o[1], cara.o[2] + uz * 2.3));
  else {
    const m = MATERIALES[capa].m[0];
    l.pintar(capa, cara, o.sigue.suerte, -o.sigue.desde, true, o.sigue.vuelta / Math.max(1, Math.round(o.sigue.vuelta / m)));
  }
  for (let i = 0; i < us.length - 1; i++) {
    for (let j = 0; j < vs.length - 1; j++) {
      const u0 = us[i], u1 = us[i + 1], v0 = vs[j], v1 = vs[j + 1];
      if (dentro((u0 + u1) / 2, (v0 + v1) / 2)) continue;
      const P = (u: number, v: number) => enCara(cara, u, v, sale + alto(u, v));
      l.quadN(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), tono(u0, v0), tono(u1, v0), tono(u1, v1), tono(u0, v1), nor(u0, v0), nor(u1, v0), nor(u1, v1), nor(u0, v1));
    }
    if (!sale) continue;
    // el canto de arriba de lo que sale: una pendiente corta hasta el muro
    const [u0, u1] = [us[i], us[i + 1]], v = o.v1, w = o.v1 + sale * 1.3;
    if (dentro((u0 + u1) / 2, v - 0.01)) continue;
    l.quadN(enCara(cara, u0, v, sale), enCara(cara, u1, v, sale), enCara(cara, u1, w, -0.002), enCara(cara, u0, w, -0.002), tono(u0, v), tono(u1, v), tono(u1, v), tono(u0, v), normalEn(cara, u0, 0, 0.35), normalEn(cara, u1, 0, 0.35), normalEn(cara, u1, 0, 1.0), normalEn(cara, u0, 0, 1.0));
  }
  // el canto del revoque alrededor de los huecos y de los parches (se ve que es grueso)
  const canto = (h: Hueco, hondo: number, abajo: boolean) => {
    const P = (u: number, v: number, e: number) => enCara(cara, u, v, e);
    const c = tono((h.u0 + h.u1) / 2, (h.v0 + h.v1) / 2).multiplyScalar(0.8);
    if (abajo && h.v0 > o.v0 + 1e-3) l.quad(P(h.u0, h.v0, 0), P(h.u1, h.v0, 0), P(h.u1, h.v0, -hondo), P(h.u0, h.v0, -hondo), c);
    if (h.v1 < o.v1 - 1e-3) l.quad(P(h.u0, h.v1, -hondo), P(h.u1, h.v1, -hondo), P(h.u1, h.v1, 0), P(h.u0, h.v1, 0), c);
    l.quad(P(h.u0, h.v0, -hondo), P(h.u0, h.v1, -hondo), P(h.u0, h.v1, 0), P(h.u0, h.v0, 0), c);
    l.quad(P(h.u1, h.v0, 0), P(h.u1, h.v1, 0), P(h.u1, h.v1, -hondo), P(h.u1, h.v0, -hondo), c);
  };
  if (grueso > 0) for (const h of huecos) canto(h, grueso, true);
  // en los parches, los ladrillos de adobe (más adentro que el revoque)
  const ladrillo = o.ladrillo ?? new THREE.Color("#ad916e");
  for (const p of parches) {
    l.pintar("revoque", cara, 0.21);
    canto(p, caida, true);
    const filas: [number, number][] = [];
    const n = Math.max(1, Math.round((p.v1 - p.v0) / 0.085));
    for (let k = 0; k < n; k++) filas.push([p.v0 + ((p.v1 - p.v0) * k) / n, p.v0 + ((p.v1 - p.v0) * (k + 1)) / n]);
    sillares(l, cara, { hiladas: filas, color: ladrillo, azar: az, desde: p.u0, hasta: p.u1, largos: [0.16, 0.26], sale: -caida, hondo: 0.01, bisel: 0.01, junta: 0.014, capa: "revoque" });
  }
}
