/**
 * La cabeza de las personas del juego (rehecha el 26-dic-2026; docs/guia-visual.md, sección 6): el cráneo con su quijada, los
 * ojos con iris, brillo, párpado y pestaña, la nariz con su puente, los labios, el pelo rizado y la barba de mechones.
 *
 * Las piezas van en las medidas de siempre (centro de la cabeza en 0,97 y radio 0,2) y no saben de quién son: quien las
 * arma (characters.ts) las pone con el color de la piel y del pelo de cada persona, del pueblo o con malla propia.
 */
import * as THREE from "three";
import type { Tf } from "./builder";

export type Que = "piel" | "pelo" | "fijo";
/** Pone una pieza: del color de la piel, del pelo o de un color fijo. */
export type Pon = (geo: THREE.BufferGeometry, que: Que, color?: string, t?: Tf) => void;

const Y = 0.97, R = 0.2;
const PESTANA = "#20140d";
const { clamp } = THREE.MathUtils;

/** El cráneo: la quijada más fina que las sienes, los pómulos y la barbilla que asoma un poco. */
export function craneo(lados = 26, alto = 18): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(R, lados, alto);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), z = p.getZ(i);
    const y = p.getY(i);
    const baja = clamp(-y / R, 0, 1);
    x *= 1 - 0.22 * baja * baja - 0.03 * clamp(1 - Math.abs(y - 0.06) / 0.07, 0, 1);
    if (z > 0) {
      const pomulo = clamp(1 - Math.hypot(Math.abs(x) - 0.105, y + 0.04) / 0.06, 0, 1);
      z += 0.012 * baja * (1 - Math.min(1, Math.abs(x) / 0.1)) + 0.008 * pomulo;
      x *= 1 + 0.05 * pomulo;
    }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g.translate(0, Y, 0) as THREE.BufferGeometry;
}

/**
 * Los ojos: grandes y abiertos (así se leen de lejos), con el iris, el brillo y el párpado que les da la mirada. Los del
 * pueblo (`fino` en falso) llevan menos piezas: hay decenas de personas a la vez y de lejos no se nota.
 */
export function ojos(pon: Pon, { iris = "#6b3f20", grande = 1, fino = true } = {}) {
  const [w, h] = fino ? [14, 10] : [7, 5], k = grande * (fino ? 1 : 1.06);
  for (const s of [-1, 1]) {
    const x = s * 0.073, y = Y + 0.014, ry = s * 0.3, dentro = x - s * 0.003;
    pon(new THREE.SphereGeometry(0.041 * k, w, h), "fijo", "#fbf7ef", { x, y, z: 0.168, sx: 1.04, sy: 0.88, sz: 0.52, ry });
    pon(new THREE.SphereGeometry(0.0278 * k, w, h), "fijo", fino ? iris : "#2a1710", { x: dentro, y: y - 0.001, z: 0.1782, sz: 0.5, ry: ry * 0.6 });
    if (fino) pon(new THREE.SphereGeometry(0.0158 * k, 8, 6), "fijo", "#140d09", { x: dentro, y, z: 0.1853, sz: 0.55 });
    pon(new THREE.SphereGeometry(0.0088 * k, fino ? 7 : 5, 4), "fijo", "#ffffff", { x: dentro - 0.009, y: y + 0.0115, z: 0.1918, sz: 0.55 });
    pon(new THREE.SphereGeometry(0.0432 * k, w, fino ? 5 : 3, 0, Math.PI * 2, 0, 0.9), "piel", undefined, { x, y: y + 0.001, z: 0.168, sx: 1.05, sy: 0.92, sz: 0.57, rx: 0.18, ry });
    pon(new THREE.TorusGeometry(0.0415 * k, 0.0046, fino ? 4 : 3, fino ? 12 : 5, 2.3), "fijo", PESTANA, { x, y: y + 0.001, z: 0.1742, sy: 0.84, rz: 0.42, ry });
  }
}

/** Los párpados cerrados (para parpadear, orar e inclinarse): tapan el ojo entero. */
export function parpados(pon: Pon) {
  for (const s of [-1, 1]) {
    const x = s * 0.073, y = Y + 0.014, ry = s * 0.3;
    pon(new THREE.SphereGeometry(0.0445, 14, 10), "piel", undefined, { x, y, z: 0.169, sx: 1.05, sy: 0.9, sz: 0.7, ry });
    pon(new THREE.TorusGeometry(0.04, 0.0044, 4, 10, 2.1), "fijo", PESTANA, { x, y: y + 0.004, z: 0.1835, sy: 0.42, rz: -Math.PI / 2 - 1.05, ry });
  }
}

export function cejas(pon: Pon, fino = true) {
  for (const s of [-1, 1]) pon(new THREE.TorusGeometry(0.052, 0.0088, fino ? 5 : 3, fino ? 8 : 5, 1.25), "pelo", undefined, { x: s * 0.075, y: Y + 0.029, z: 0.174, sy: 0.9, rz: Math.PI / 2 - 0.625 - s * 0.12, ry: s * 0.35 });
}

export function nariz(pon: Pon, fino = true) {
  const [w, h] = fino ? [9, 8] : [6, 5];
  pon(new THREE.SphereGeometry(0.017, w, h), "piel", undefined, { y: Y - 0.002, z: 0.1885, sx: 0.72, sy: 2.2, sz: 0.85, rx: -0.2 });
  pon(new THREE.SphereGeometry(0.0205, w, h), "piel", undefined, { y: Y - 0.036, z: 0.2035, sx: 0.95, sy: 0.82, sz: 0.9 });
  if (fino) for (const s of [-1, 1]) pon(new THREE.SphereGeometry(0.011, 6, 5), "piel", undefined, { x: s * 0.0165, y: Y - 0.04, z: 0.194 });
}

/** La boca: una sonrisa tranquila y el labio de abajo, más claro. */
export function boca(pon: Pon, fino = true) {
  pon(new THREE.TorusGeometry(0.05, 0.0062, fino ? 4 : 3, fino ? 12 : 6, 1.42), "fijo", "#8a4431", { y: Y - 0.036, z: 0.186, rz: -Math.PI / 2 - 0.71, rx: 0.1 });
  if (fino) pon(new THREE.SphereGeometry(0.018, 9, 6), "fijo", "#b86a57", { y: Y - 0.095, z: 0.1815, sx: 1.12, sy: 0.34, sz: 0.45 });
}

export function orejas(pon: Pon, fino = true) {
  for (const s of [-1, 1]) pon(new THREE.SphereGeometry(0.037, fino ? 8 : 6, fino ? 6 : 4), "piel", undefined, { x: s * 0.194, y: Y - 0.004, z: -0.004, sx: 0.42, sy: 1.1, sz: 0.76, rz: s * -0.12 });
}

const ADELANTE = new THREE.Vector3(0, 0, 1);
/** Acuesta una pieza sobre la cabeza: `th` desde la coronilla, `ph` alrededor (0 es la frente), a `sale` del cráneo. */
function sobreLaCabeza(geo: THREE.BufferGeometry, th: number, ph: number, sale: number, giro: number): THREE.BufferGeometry {
  const n = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
  const q = new THREE.Quaternion().setFromUnitVectors(ADELANTE, n).multiply(new THREE.Quaternion().setFromAxisAngle(ADELANTE, giro));
  return geo.applyMatrix4(new THREE.Matrix4().compose(n.clone().multiplyScalar(R + sale).setY(n.y * (R + sale) + Y), q, new THREE.Vector3(1, 1, 1)));
}
function rizo(pon: Pon, th: number, ph: number, tam: number, fino: boolean) {
  // cada rizo con su giro y su tamaño, siempre los mismos (nada al azar: la malla se arma igual cada vez)
  const k = Math.sin(th * 37.7 + ph * 12.9);
  const g = new THREE.SphereGeometry(tam * (1 + 0.12 * k), fino ? 8 : 5, fino ? 6 : 4).scale(1.12, 0.8, 0.62);
  pon(sobreLaCabeza(g, th, ph, tam * 0.16, k * 1.4), "pelo");
}

/** El casco de pelo (abierto en la cara) y, encima, los rizos. Debajo de un tocado va solo el casco, con la nuca. */
export function pelo(pon: Pon, como: "rizado" | "corto", fino = true) {
  const [w, h] = fino ? [20, 9] : [12, 5];
  pon(new THREE.SphereGeometry(R + 0.012, w, h, 0, Math.PI * 2, 0, 1.12).translate(0, Y + 0.01, 0) as THREE.BufferGeometry, "pelo");
  pon(new THREE.SphereGeometry(R + 0.01, w, h, Math.PI / 2 + 0.8, Math.PI * 2 - 1.6, 0, 1.78).translate(0, Y + 0.008, 0) as THREE.BufferGeometry, "pelo");
  const filas: [number, number, number][] = como === "corto" ? [[1.62, 9, 0.04]] : fino ? [[0.22, 4, 0.066], [0.66, 8, 0.064], [1.08, 11, 0.058], [1.46, 12, 0.052], [1.8, 11, 0.045]] : [[0.3, 4, 0.076], [0.92, 7, 0.072], [1.45, 9, 0.058]];
  for (const [th, n, tam] of filas)
    for (let i = 0; i < n; i++) {
      const ph = ((i + (n % 2 ? 0.5 : 0)) / n) * Math.PI * 2, frente = Math.abs(Math.atan2(Math.sin(ph), Math.cos(ph)));
      if (frente < (th > 1.3 ? 1.12 : th > 1 ? 0.8 : 0)) continue;
      rizo(pon, th, ph, tam, fino);
    }
  // las patillas: el borde del casco queda tapado por mechones, no en línea recta
  for (const s of [-1, 1]) for (const th of fino ? [1.24, 1.44, 1.62, 1.78] : [1.3, 1.62]) rizo(pon, th, s * (0.84 + (th - 1.24) * 0.12), fino ? 0.031 : 0.04, fino);
  if (como === "rizado") flequillo(pon, fino);
}
/** Los mechones de la frente (también los que asoman bajo un velo). */
export function flequillo(pon: Pon, fino = true, th = 1.02) {
  for (const ph of fino ? [-0.72, -0.4, -0.1, 0.22, 0.55, 0.82] : [-0.6, -0.15, 0.35, 0.7]) rizo(pon, th + Math.abs(ph) * 0.12, ph, fino ? 0.042 : 0.05, fino);
}

/** La barba: pegada a la quijada, con bigote y mechones que caen; la larga baja sobre el pecho. */
export function barba(pon: Pon, largo: "corta" | "media" | "larga", fino = true) {
  const casco = (desde: number, cuanto: number, th: number, tl: number, r: number) =>
    pon(new THREE.SphereGeometry(r, fino ? 10 : 6, fino ? 6 : 3, desde, cuanto, th, tl).translate(0, Y, 0) as THREE.BufferGeometry, "pelo");
  casco(Math.PI / 2 - 1.52, 0.98, 1.6, 0.95, R + 0.01);
  casco(Math.PI / 2 + 0.54, 0.98, 1.6, 0.95, R + 0.01);
  casco(Math.PI / 2 - 0.7, 1.4, 2.12, 0.75, R + 0.014);
  for (const s of [-1, 1]) pon(new THREE.SphereGeometry(0.021, fino ? 8 : 5, fino ? 6 : 4), "pelo", undefined, { x: s * 0.03, y: Y - 0.0635, z: 0.193, sx: 1.7, sy: 0.6, sz: 0.62, rz: -s * 0.32 });
  const filas = largo === "corta" ? 1 : largo === "media" ? 2 : fino ? 6 : 4;
  for (let f = 0; f < filas; f++) {
    const cae = 0.165 + f * (fino ? 0.062 : 0.09), n = Math.max(2, (fino ? 6 : 5) - Math.floor(f * 0.8)), ancho = 0.118 * (1 - f / (filas + 1.4));
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1, x = u * ancho;
      const sube = f === 0 ? Math.abs(u) * 0.045 : Math.abs(u) * 0.018;
      // (en el pueblo cae más hacia adelante: por encima del manto)
      const z = 0.158 - u * u * 0.045 + (fino ? 0.62 : 0.85) * Math.max(0, cae - 0.2);
      pon(new THREE.SphereGeometry(fino ? 0.036 : 0.047, fino ? 8 : 5, fino ? 6 : 4), "pelo", undefined, { x, y: Y - cae + sube, z, sx: 0.92, sy: largo === "corta" ? 1.15 : 1.75, sz: 0.74, rz: u * 0.4 });
    }
  }
}

/** La mano: la palma, los cuatro dedos apenas cerrados (hacia adentro, según el `lado`) y el pulgar adelante. */
export function mano(pon: (geo: THREE.BufferGeometry, t: Tf) => void, fina: boolean, lado = 0) {
  pon(new THREE.SphereGeometry(0.046, fina ? 10 : 7, fina ? 8 : 5), { y: -0.332, sx: 0.66, sy: 1.02, sz: 0.92 });
  if (fina) {
    [0.034, 0.042, 0.04, 0.031].forEach((largo, k) =>
      pon(new THREE.CapsuleGeometry(0.0108, largo, 2, 6), { x: -lado * 0.007, y: -0.372 - largo * 0.24, z: 0.027 - k * 0.0178, rz: -lado * 0.24, rx: (k - 1.5) * 0.07 }));
  } else pon(new THREE.SphereGeometry(0.03, 6, 4), { y: -0.38, sx: 0.58, sy: 1.15, sz: 1.12 });
  pon(new THREE.CapsuleGeometry(0.0118, 0.03, 2, fina ? 6 : 4), { x: -lado * 0.006, y: -0.34, z: 0.045, rx: -0.5 });
}
