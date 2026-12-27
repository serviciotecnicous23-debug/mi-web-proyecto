/**
 * Los muebles de la casa por dentro, dibujados en código (shared/casa-interior.ts): cada uno es un
 * grupo con su base en y = 0 y centrado en las celdas que ocupa sin girar (ancho × fondo).
 * Nada aquí parece una cruz ni el candelero del templo: el candelero de casa es una sola lámpara
 * en lo alto de su pie.
 */
import * as THREE from "three";
import { C, GeoBuilder, matrixOf, meshPair, shinyMat, type Tf } from "../three/builder";
import { compartido } from "../three/dibujantes";
import type { Capa } from "../three/pinturas";
import { CELDA, pieza } from "@shared/casa-interior";
import { almohadon, bloque, brocal, cargar, cesta, columna, maceta, piedraSuelta, poner, saco, tapete, tapeteColgado, vasija } from "../ciudad/piezas";

const CEDRO = "#a06f42";
const CEDRO_OSC = "#704829";
const CEDRO_CLARO = "#b98b58";
const BARRO = "#b27350";
const BARRO_CLARO = "#c48a62";
const LINO = "#e2d7c0";
const PIEDRA = "#a0968a";
const PERGAMINO = "#e6d5ad";
const GRANA = "#8a343a";
const AZUL = "#3f5684";

/** Dónde queda la llama de cada mueble que alumbra (para su luz y su brillo). */
export const LLAMA: Record<string, number> = { "lampara-casa": 0.42, candelero: 1.22, brasero: 0.5, olla: 0.18, fogon: 0.12 };

/**
 * Los muebles que se usan (shared/casa-interior.ts, usoDe): a qué altura se sienta uno (silla, banco, cojines, estera) o
 * se acuesta (los lechos). Las piezas finas, como el mueble de donde salen.
 */
export const ASIENTO: Record<string, number> = { silla: 0.27, "banco-cedro": 0.27, trono: 0.28, cojines: 0.05, estera: 0.0 };
/** Desde esta altura se sienta con los pies en el piso; más bajo, en el suelo. */
export const ASIENTO_ALTO = 0.15;
export const LECHO_ALTO: Record<string, number> = { lecho: 0.36, "lecho-cobertor": 0.41 };

type Color = THREE.ColorRepresentation;
const tono = (c: Color, k: number) => new THREE.Color(c).multiplyScalar(k);
const ESQUINAS = [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const;

/** Lo encendido (la llama, las brasas): se ve igual de vivo a cualquier hora. */
export const vivoMat = compartido(new THREE.MeshBasicMaterial({ vertexColors: true }));

/** Una pata torneada de cedro, de pie en (x, z). */
function pata(g: GeoBuilder, x: number, z: number, alto: number, r = 0.028, color: Color = CEDRO_OSC) {
  g.con("cedro").lathe([[r * 0.95, 0], [r * 1.35, alto * 0.05], [r * 0.85, alto * 0.14], [r * 1.05, alto * 0.42], [r * 1.6, alto * 0.55], [r * 0.85, alto * 0.63], [r * 1.25, alto * 0.8], [r * 1.25, alto]], color, { x, z }, 9);
}

/** Un tablero de `n` tablas a lo largo de x, cada una con su tono. La cara de arriba queda en `y`. */
function tablero(g: GeoBuilder, w: number, alto: number, d: number, y: number, n: number, color: Color = CEDRO, z = 0) {
  const a = d / n;
  for (let i = 0; i < n; i++) g.con("cedro").box(w - (i % 2) * 0.008, alto, a - 0.004, tono(color, 0.92 + ((i * 7) % 5) * 0.04), { y: y - alto / 2, z: z - d / 2 + a * (i + 0.5) });
}

/** Tela rellena (un colchón, una almohada): los cantos bien redondos. */
function relleno(g: GeoBuilder, w: number, h: number, d: number, color: Color, t: Tf, capa: Capa = "lana") {
  poner(g, t, (b) => void b.con(capa).box(w, h, d, color), { cantos: Math.min(0.055, h * 0.46) });
}

/** Un mantel que cae por los dos lados largos, con su franja. */
function mantel(g: GeoBuilder, w: number, d: number, y: number, cae: number, color: Color, franja: Color, x = 0) {
  g.con("lana").box(w, 0.008, d + 0.02, color, { x, y: y + 0.004 });
  for (const s of [-1, 1]) {
    g.box(w, cae, 0.008, color, { x, y: y - cae / 2 + 0.004, z: s * (d / 2 + 0.012), rx: s * -0.05 });
    g.box(w + 0.003, 0.02, 0.0105, franja, { x, y: y - cae + 0.032, z: s * (d / 2 + 0.0145), rx: s * -0.05 });
  }
}

const pan = (g: GeoBuilder, x: number, y: number, z: number, r: number) => {
  g.con("revoque").sphere(r, "#c98f4e", { x, y: y + r * 0.3, z, sy: 0.42 }, 12, 7);
  g.sphere(r * 0.62, "#dba864", { x, y: y + r * 0.46, z, sy: 0.4 }, 10, 5);
};

/** La llama de una lamparita, de cerca: la gota encendida y su corazón claro. En `v`, lo que siempre brilla. */
export function llamita(v: GeoBuilder, x: number, y: number, z: number, s = 1) {
  v.lathe([[0, 0], [0.012 * s, 0.006 * s], [0.018 * s, 0.022 * s], [0.013 * s, 0.045 * s], [0.005 * s, 0.068 * s], [0, 0.082 * s]], "#ffad3d", { x, y, z }, 9);
  v.lathe([[0, 0.002 * s], [0.0135 * s, 0.01 * s], [0.0195 * s, 0.02 * s], [0.0135 * s, 0.034 * s], [0, 0.036 * s]], "#fff0bd", { x, y, z }, 9);
}

/** El candil de barro, de cerca: la panza con su borde, el hoyo del aceite, el pico tiznado y el asa. La llama queda sobre el 0. */
export function candilFino(g: GeoBuilder, v: GeoBuilder, t: Tf, color: Color = "#b8704a") {
  poner(g, t, (b) => {
    const x = -0.125;
    b.con("barro").lathe([[0, 0], [0.042, 0], [0.05, 0.006], [0.078, 0.022], [0.082, 0.03], [0.072, 0.042], [0.05, 0.047], [0.034, 0.044], [0.03, 0.036], [0, 0.034]], color, { x }, 22);
    b.sphere(0.036, color, { x: x + 0.08, y: 0.03, sx: 1.5, sy: 0.55, sz: 0.85 }, 12, 7);
    b.con("liso").sphere(0.014, "#2b1a10", { x: x + 0.118, y: 0.042, sy: 0.4 }, 8, 5);
    b.con("barro").torus(0.026, 0.0075, color, { x: x - 0.088, y: 0.034 }, 6, 14);
  }, { cantos: 0, clave: `candil-fino:${new THREE.Color(color).getHexString()}` });
  const p = new THREE.Vector3(0, 0.043, 0).applyMatrix4(matrixOf(t));
  llamita(v, p.x, p.y, p.z, t.sx ?? 1);
}

/** Un rollo atado con su cinta, acostado a lo largo de z. */
function rollo(g: GeoBuilder, t: Tf, o: { largo?: number; r?: number; cinta?: string } = {}) {
  const l = o.largo ?? 0.24, r = o.r ?? 0.04, cinta = o.cinta ?? GRANA, rx = Math.PI / 2;
  poner(g, t, (b) => {
    b.con("revoque").cyl(r, r, l, PERGAMINO, { rx }, 11);
    b.con("cedro").cyl(0.011, 0.011, l + 0.06, CEDRO_OSC, { rx }, 6);
    for (const s of [-1, 1]) b.sphere(0.018, CEDRO, { z: s * (l / 2 + 0.032) }, 6, 5);
    b.con("lana").cyl(r + 0.003, r + 0.003, 0.024, cinta, { rx }, 11);
  }, { cantos: 0, clave: `rollo:${l}:${r}:${cinta}` });
}

/** Un pliego escrito, acostado: el cuero claro y sus renglones. */
function pliego(g: GeoBuilder, t: Tf, w: number, d: number, columnas = 2) {
  poner(g, t, (b) => {
    b.con("revoque").box(w, 0.006, d, PERGAMINO, { y: 0.003 });
    const a = w / columnas, filas = Math.max(3, Math.floor(d / 0.032));
    for (let c = 0; c < columnas; c++)
      for (let i = 0; i < filas - 1; i++) {
        const l = a * (i === filas - 2 ? 0.45 : 0.76 - ((i * 3 + c) % 4) * 0.03);
        // se escribe de derecha a izquierda: los renglones se emparejan a la derecha
        b.con("liso").box(l, 0.002, 0.006, "#5b4632", { x: -w / 2 + a * (c + 0.89) - l / 2, y: 0.0065, z: -d / 2 + 0.03 + i * ((d - 0.05) / (filas - 1)) });
      }
  }, { cantos: 0 });
}

/** Piedras sueltas de campo, en `en`: [x, z, radio]. */
function piedras(g: GeoBuilder, en: readonly (readonly [number, number, number])[], color: Color = PIEDRA) {
  for (const [x, z, r] of en) {
    const a = (Math.abs(x * 7.3 + z * 3.1) % 1), b = (Math.abs(x * 2.7 - z * 5.9) % 1);
    g.con("campo").add(new THREE.DodecahedronGeometry(r, 0), piedraSuelta(color, a, b), { x, y: r * 0.55, z, ry: a * 6, rz: b * 2, sy: 0.72 });
  }
}

/** Las brasas: un puñado encendido alrededor de (0, y, 0). */
function brasas(g: GeoBuilder, v: GeoBuilder, y: number, r: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, d = r * Math.sqrt((i + 0.4) / n), t = { x: Math.cos(a) * d, y: y + (1 - d / r) * 0.012, z: Math.sin(a) * d, ry: a, rx: a };
    if (i % 3 === 2) g.con("liso").add(new THREE.DodecahedronGeometry(0.034, 0), "#3a2a22", t);
    else v.add(new THREE.DodecahedronGeometry(0.032, 0), i % 3 ? "#ff8a2e" : "#e2561c", t);
  }
}

/** Un león sentado, de oro, mirando a +z (junto a los brazos del trono, 1 Reyes 10:19). */
function leon(m: GeoBuilder, t: Tf, color: Color) {
  poner(m, t, (b) => {
    b.con("metal");
    b.sphere(0.12, color, { y: 0.13, z: -0.08, sx: 0.92, sy: 0.98, sz: 1.05 }, 10, 8);
    b.sphere(0.1, color, { y: 0.23, z: 0.02, sx: 0.88, sy: 1.35, sz: 0.85 }, 10, 8);
    b.sphere(0.115, tono(color, 0.86), { y: 0.375, z: 0.03, sz: 0.82 }, 10, 8);
    b.sphere(0.078, tono(color, 1.08), { y: 0.385, z: 0.09 }, 9, 7);
    b.sphere(0.042, tono(color, 1.12), { y: 0.36, z: 0.155, sy: 0.8 }, 7, 5);
    for (const s of [-1, 1]) {
      b.sphere(0.024, color, { x: s * 0.062, y: 0.465, z: 0.06 }, 6, 5);
      b.cyl(0.03, 0.034, 0.22, color, { x: s * 0.055, y: 0.11, z: 0.09 }, 8);
      b.sphere(0.04, color, { x: s * 0.055, y: 0.022, z: 0.12, sy: 0.6, sz: 1.3 }, 7, 5);
      b.sphere(0.07, color, { x: s * 0.09, y: 0.07, z: -0.04, sx: 0.7, sz: 1.3 }, 8, 6);
    }
    b.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.05, 0.05, -0.19), new THREE.Vector3(0.15, 0.03, -0.19), new THREE.Vector3(0.115, 0.04, 0.0)), 8, 0.014, 5), color);
  }, { cantos: 0, clave: "leon" });
}

const ORO = new THREE.Color("#d9a93a");

/**
 * La pieza fina del artesano (shared/taller.ts): el mismo mueble, dorado. Cada color se acerca al oro y todo brilla
 * (como el metal), para que se note a primera vista cuál es la fina.
 */
function dorar(g: THREE.Group): THREE.Group {
  const tmp = new THREE.Color();
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    // lo encendido y las hojas quedan como son
    if (mesh.userData.vivo || mesh.name === "hojas") return;
    const col = mesh.geometry?.getAttribute("color") as THREE.BufferAttribute | undefined;
    if (!col) return;
    for (let i = 0; i < col.count; i++) {
      tmp.setRGB(col.getX(i), col.getY(i), col.getZ(i)).lerp(ORO, 0.55);
      col.setXYZ(i, tmp.r, tmp.g, tmp.b);
    }
    col.needsUpdate = true;
    mesh.material = shinyMat();
  });
  g.userData.fina = true;
  return g;
}

/** Arma un mueble. Devuelve null si no existe. */
export function construirMueble(id: string): THREE.Group | null {
  const mu = pieza(id);
  if (!mu) return null;
  if (mu.fina) {
    const base = construirMueble(mu.fina);
    return base ? dorar(base) : null;
  }
  const W = mu.w * CELDA, D = mu.d * CELDA;
  const g = new GeoBuilder({ cantos: 0.011 });
  const brillo = new GeoBuilder({ capa: "metal", cantos: 0.008 });
  const vivo = new GeoBuilder({ capa: "liso" });
  switch (id) {
    case "estera": {
      // juncos tejidos, con sus dos franjas teñidas, el borde cosido y las puntas sueltas
      const w = W - 0.1, d = D - 0.1;
      g.con("paja").box(w, 0.016, d, "#c9ab70", { y: 0.008 });
      for (const [z, a, c] of [[-0.3, 0.05, "#9a5a3c"], [-0.24, 0.018, "#6b5636"], [0.3, 0.05, "#9a5a3c"], [0.24, 0.018, "#6b5636"]] as [number, number, string][]) g.box(w - 0.02, 0.018, a, c, { y: 0.0085, z: z * d });
      for (const sz of [-1, 1]) g.box(w + 0.01, 0.022, 0.026, "#8b6c40", { y: 0.011, z: sz * (d / 2 - 0.004) });
      for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) g.box(0.05, 0.007, 0.01, i % 2 ? "#c9ab70" : "#b3935a", { x: sx * (w / 2 + 0.02), y: 0.005, z: -d / 2 + 0.03 + i * ((d - 0.06) / 11), ry: sx * (0.12 - (i % 3) * 0.12) });
      break;
    }
    case "alfombra": {
      // la alfombra de lana anudada, entera, con sus flecos
      const w = W - 0.18, d = D - 0.08;
      tapete(g, {}, w, d, "alfombraA");
      for (const sx of [-1, 1]) for (let i = 0; i < 16; i++) g.con("lana").box(0.055, 0.006, 0.011, "#dccba4", { x: sx * (w / 2 + 0.06), y: 0.004, z: -d / 2 + 0.03 + i * ((d - 0.06) / 15), ry: sx * (0.1 - (i % 3) * 0.1) });
      break;
    }
    case "cojines": {
      // tres almohadones bordados, uno recostado sobre los otros
      almohadon(g, { x: -0.09, z: -0.06, ry: 0.35 }, 0.34);
      almohadon(g, { x: 0.12, z: 0.09, ry: -0.4 }, 0.3, 1.25);
      almohadon(g, { x: 0.05, y: 0.075, z: -0.05, ry: 0.9, rx: -0.12 }, 0.24, 0.8);
      break;
    }
    case "mesa": {
      // la mesa de acacia servida: las tablas, el faldón, las patas torneadas, el camino de lino, el pan, la jarra y las aceitunas
      const w = W - 0.12, d = D - 0.12;
      tablero(g, w, 0.04, d, 0.415, 4);
      for (const s of [-1, 1]) {
        g.con("cedro").box(w - 0.14, 0.065, 0.022, CEDRO_OSC, { y: 0.342, z: s * (d / 2 - 0.05) });
        g.box(0.022, 0.065, d - 0.12, CEDRO_OSC, { x: s * (w / 2 - 0.05), y: 0.342 });
      }
      for (const [sx, sz] of ESQUINAS) pata(g, sx * (w / 2 - 0.055), sz * (d / 2 - 0.055), 0.375, 0.026);
      mantel(g, w * 0.5, d, 0.415, 0.13, LINO, AZUL);
      g.con("cedro").cyl(0.125, 0.115, 0.018, CEDRO_CLARO, { x: -0.13, y: 0.432, z: 0.01 }, 18);
      pan(g, -0.15, 0.44, -0.02, 0.07);
      pan(g, -0.09, 0.44, 0.055, 0.058);
      vasija(g, "jarra", { x: 0.32, y: 0.415, z: -0.07, sx: 0.72, sy: 0.72, sz: 0.72 }, { fina: true, franja: "#e9d2a4", color: BARRO_CLARO });
      poner(g, { x: 0.1, y: 0.423, z: 0.05 }, (b) => {
        b.con("barro").lathe([[0, 0], [0.04, 0], [0.075, 0.03], [0.082, 0.042], [0.072, 0.04], [0, 0.018]], BARRO, {}, 16);
        cargar(b, "aceitunas", 0.03, 0.055, () => 0.5, true);
      }, { cantos: 0 });
      for (const [x, z] of [[0.36, 0.13], [-0.37, -0.1]] as const) g.con("barro").lathe([[0, 0], [0.024, 0], [0.034, 0.05], [0.029, 0.05], [0, 0.012]], BARRO, { x, y: 0.415, z }, 12);
      break;
    }
    case "silla": {
      // el asiento de juncos trenzados en su marco, las patas torneadas y el respaldo de tablillas con su travesaño curvo
      for (const s of [-1, 1]) {
        g.con("cedro").box(0.4, 0.035, 0.04, CEDRO, { y: 0.245, z: s * 0.17 });
        g.box(0.04, 0.035, 0.38, CEDRO, { x: s * 0.18, y: 0.245 });
        g.box(0.024, 0.024, 0.32, CEDRO_OSC, { x: s * 0.175, y: 0.09 });
        pata(g, s * 0.178, 0.168, 0.24, 0.022);
        pata(g, s * 0.178, -0.168, 0.24, 0.022);
        g.con("cedro").lathe([[0.019, 0], [0.024, 0.06], [0.016, 0.12], [0.02, 0.3], [0.026, 0.36], [0.014, 0.4], [0, 0.415]], CEDRO_OSC, { x: s * 0.178, y: 0.255, z: -0.175 }, 9);
      }
      relleno(g, 0.33, 0.03, 0.31, "#cbb07a", { y: 0.256 }, "cesta");
      g.con("cedro").box(0.36, 0.022, 0.024, CEDRO_OSC, { y: 0.12, z: 0.168 });
      g.box(0.35, 0.055, 0.024, CEDRO, { y: 0.6, z: -0.178 });
      g.box(0.35, 0.034, 0.02, CEDRO, { y: 0.35, z: -0.178 });
      for (const x of [-0.1, -0.034, 0.034, 0.1]) g.box(0.034, 0.21, 0.014, CEDRO_CLARO, { x, y: 0.475, z: -0.178 });
      break;
    }
    case "lecho": {
      // la cama: postes torneados, la cabecera de tablas, el colchón de lana, la manta tejida con el embozo vuelto y la almohada
      const w = W - 0.08, d = D - 0.08;
      for (const s of [-1, 1]) g.con("cedro").box(w - 0.04, 0.1, 0.035, CEDRO, { y: 0.17, z: s * (d / 2 - 0.02) });
      g.box(0.035, 0.1, d - 0.04, CEDRO, { x: w / 2 - 0.02, y: 0.17 });
      for (const [sx, sz] of ESQUINAS) {
        const x = sx * (w / 2 - 0.025), z = sz * (d / 2 - 0.025), alto = sx < 0 ? 0.64 : 0.34;
        pata(g, x, z, alto, 0.026);
        g.con("cedro").sphere(0.036, CEDRO, { x, y: alto + 0.022, z }, 9, 7);
      }
      for (let i = 0; i < 5; i++) g.con("cedro").box(0.022, 0.24, (d - 0.14) / 5 - 0.005, tono(CEDRO, 0.9 + (i % 3) * 0.07), { x: -w / 2 + 0.026, y: 0.42, z: -(d - 0.14) / 2 + ((i + 0.5) * (d - 0.14)) / 5 });
      g.box(0.036, 0.04, d - 0.1, CEDRO_OSC, { x: -w / 2 + 0.026, y: 0.555 });
      relleno(g, w - 0.09, 0.13, d - 0.09, "#d9cbab", { x: 0.01, y: 0.275 });
      relleno(g, w * 0.62, 0.05, d - 0.05, "#7d8552", { x: w * 0.17, y: 0.335 });
      for (const [x, a, c] of [[0.36, 0.05, "#d9c08a"], [0.3, 0.02, GRANA], [0.42, 0.02, GRANA]] as [number, number, string][]) g.con("lana").box(a, 0.012, d - 0.09, c, { x: x * w, y: 0.357 });
      relleno(g, 0.09, 0.03, d - 0.045, LINO, { x: -w * 0.12, y: 0.366 });
      relleno(g, 0.25, 0.1, d - 0.2, "#ece3cf", { x: -w / 2 + 0.21, y: 0.38, rz: -0.1 });
      break;
    }
    case "arcon": {
      // el arcón de tablas con sus cantoneras de bronce, la tapa en arco y su cerradura
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) g.con("cedro").box(0.5, 0.098, 0.02, tono(CEDRO, 0.88 + ((i + (s > 0 ? 1 : 0)) % 3) * 0.08), { y: 0.095 + i * 0.1, z: s * 0.17 });
      for (const s of [-1, 1]) g.box(0.02, 0.298, 0.33, CEDRO, { x: s * 0.24, y: 0.195 });
      g.box(0.47, 0.02, 0.33, CEDRO_OSC, { y: 0.055 });
      poner(g, { y: 0.345, sy: 0.46 }, (b) => void b.con("cedro").add(new THREE.CylinderGeometry(0.185, 0.185, 0.52, 18, 1, false, 0, Math.PI), CEDRO, { rz: Math.PI / 2, ry: 0 }), { cantos: 0 });
      g.con("cedro").box(0.525, 0.022, 0.375, CEDRO_OSC, { y: 0.352 });
      for (const [sx, sz] of ESQUINAS) {
        brillo.box(0.05, 0.07, 0.05, C.bronce, { x: sx * 0.232, y: 0.075, z: sz * 0.162 });
        brillo.box(0.05, 0.05, 0.05, C.bronce, { x: sx * 0.232, y: 0.32, z: sz * 0.162 });
        g.con("cedro").sphere(0.032, CEDRO_OSC, { x: sx * 0.2, y: 0.026, z: sz * 0.13, sy: 0.85 }, 8, 6);
      }
      brillo.box(0.075, 0.09, 0.014, C.oroOsc, { y: 0.315, z: 0.186 });
      brillo.torus(0.026, 0.006, C.oroOsc, { y: 0.262, z: 0.192 }, 5, 14);
      break;
    }
    case "tinaja": {
      // la tinaja grande del agua en su aro de madera, con la tapa y el cazo
      vasija(g, "tinaja", { y: 0.02, sx: 0.92, sy: 1.02, sz: 0.92 }, { fina: true, franja: "#e2c795", suerte: 0.31 });
      g.con("viga").torus(0.185, 0.026, CEDRO_OSC, { y: 0.026, rx: Math.PI / 2 }, 6, 20);
      for (const s of [-1, 1]) g.con("barro").torus(0.052, 0.015, BARRO, { x: s * 0.205, y: 0.46, ry: 0, sx: 0.8 }, 6, 14);
      g.con("cedro").cyl(0.15, 0.15, 0.022, CEDRO, { y: 0.672 }, 20);
      g.box(0.05, 0.028, 0.15, CEDRO_OSC, { y: 0.694 });
      g.cyl(0.008, 0.008, 0.26, CEDRO_OSC, { x: 0.13, y: 0.72, z: 0.1, rz: 1.25, ry: -0.6 }, 6);
      g.con("barro").lathe([[0, 0], [0.03, 0.004], [0.042, 0.03], [0.036, 0.032], [0, 0.01]], BARRO_CLARO, { x: 0.02, y: 0.688, z: 0.03 }, 12);
      break;
    }
    case "vasijas": {
      // las tres del aceite: el ánfora, el cántaro y la jarra, tapadas con lino atado
      const de = [["anfora", -0.1, -0.08, 0.68, BARRO_CLARO], ["cantaro", 0.12, -0.02, 0.68, BARRO], ["jarra", -0.03, 0.15, 0.82, "#a8744e"]] as const;
      for (const [cual, x, z, e, c] of de) vasija(g, cual, { x, z, sx: e, sy: e, sz: e, ry: x * 9 }, { fina: true, color: c });
      for (const [x, z, y, r] of [[-0.1, -0.08, 0.492, 0.052], [0.12, -0.02, 0.35, 0.062], [-0.03, 0.15, 0.242, 0.055]] as const) {
        g.con("lana").sphere(r, LINO, { x, y, z, sy: 0.5 }, 12, 6);
        g.con("paja").torus(r * 0.92, 0.006, "#8a6a3f", { x, y: y - r * 0.18, z, rx: Math.PI / 2 }, 4, 14);
      }
      break;
    }
    case "cesta": {
      cesta(g, { sx: 1.12, sy: 1.05, sz: 1.12 }, "granadas", { fina: true, asa: true });
      break;
    }
    case "planta": {
      maceta(g, { sx: 0.98, sy: 0.98, sz: 0.98 }, { planta: "hierbas", fina: true, alto: 0.5, color: BARRO });
      break;
    }
    case "lampara-casa": {
      // el banquito torneado con su candil encendido
      g.con("cedro").cyl(0.155, 0.15, 0.03, CEDRO, { y: 0.293 }, 20);
      g.cyl(0.142, 0.142, 0.012, CEDRO_CLARO, { y: 0.311 }, 20);
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + 0.5;
        pata(g, Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.28, 0.018);
      }
      candilFino(g, vivo, { x: 0.06, y: 0.316 });
      break;
    }
    case "candelero": {
      // el pie de tres garras, la columna de bronce con sus nudos y el plato; arriba, una sola lámpara de barro
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + 0.52;
        poner(brillo, { ry: -a }, (b) => {
          b.con("metal").add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.02, 0.13, 0), new THREE.Vector3(0.12, 0.12, 0), new THREE.Vector3(0.155, 0.02, 0)), 7, 0.014, 6), C.bronceOsc);
          b.sphere(0.024, C.bronceOsc, { x: 0.165, y: 0.016, sx: 1.3, sy: 0.65 }, 8, 6);
        }, { cantos: 0 });
      }
      brillo.lathe([[0.022, 0.1], [0.042, 0.13], [0.03, 0.17], [0.018, 0.22], [0.017, 0.44], [0.034, 0.47], [0.034, 0.5], [0.017, 0.53], [0.016, 0.78], [0.032, 0.81], [0.032, 0.84], [0.016, 0.87], [0.016, 1.03], [0.03, 1.07], [0.085, 1.105], [0.09, 1.118], [0, 1.11]], C.bronce, {}, 16);
      candilFino(g, vivo, { x: 0.06, y: 1.114 });
      break;
    }
    case "molino": {
      // las dos muelas de basalto sobre su cuero, el mango, la harina que cae y el saco del grano
      g.con("lana").cyl(0.29, 0.29, 0.012, "#b7a17a", { y: 0.006 }, 28);
      g.con("sillar").lathe([[0, 0.012], [0.235, 0.012], [0.25, 0.04], [0.245, 0.1], [0, 0.112]], "#7f7a74", { x: -0.03, z: -0.03 }, 28);
      g.lathe([[0, 0.112], [0.205, 0.112], [0.215, 0.14], [0.2, 0.19], [0.07, 0.205], [0.05, 0.18], [0, 0.18]], "#97918a", { x: -0.03, z: -0.03 }, 28);
      g.con("cedro").cyl(0.016, 0.02, 0.17, CEDRO_OSC, { x: 0.11, y: 0.265, z: 0.02 }, 8);
      g.con("revoque").torus(0.243, 0.02, "#e9dfc8", { x: -0.03, y: 0.022, z: -0.03, rx: Math.PI / 2, sz: 0.6 }, 5, 22);
      saco(g, { x: 0.2, z: 0.19, sx: 0.5, sy: 0.52, sz: 0.5 }, { abierto: true });
      break;
    }
    case "banco-cedro": {
      // el banco de tablas con sus costados calados, el respaldo de balaustres y el cojín largo
      const w = W - 0.1;
      tablero(g, w, 0.036, 0.36, 0.246, 3);
      for (const s of [-1, 1]) {
        const x = s * (w / 2 - 0.07);
        g.con("cedro").box(0.036, 0.215, 0.09, CEDRO_OSC, { x, y: 0.108, z: 0.115 });
        g.box(0.036, 0.215, 0.09, CEDRO_OSC, { x, y: 0.108, z: -0.115 });
        g.box(0.036, 0.075, 0.16, CEDRO_OSC, { x, y: 0.178 });
        g.lathe([[0.02, 0], [0.026, 0.05], [0.017, 0.1], [0.022, 0.26], [0.028, 0.3], [0.015, 0.33], [0, 0.345]], CEDRO_OSC, { x: s * (w / 2 - 0.035), y: 0.245, z: -0.16 }, 9);
      }
      g.box(w - 0.09, 0.05, 0.026, CEDRO, { y: 0.52, z: -0.16 });
      g.box(w - 0.09, 0.03, 0.022, CEDRO, { y: 0.31, z: -0.16 });
      const n = Math.round(w / 0.11);
      for (let i = 1; i < n; i++) g.lathe([[0.008, 0], [0.013, 0.07], [0.008, 0.095], [0.013, 0.12], [0.008, 0.19]], CEDRO_CLARO, { x: -w / 2 + (i * w) / n, y: 0.32, z: -0.16 }, 7);
      relleno(g, w * 0.84, 0.05, 0.29, GRANA, { y: 0.272, z: 0.02 });
      for (const s of [-1, 1]) g.con("lana").box(0.022, 0.053, 0.28, "#d9c08a", { x: s * w * 0.36, y: 0.272, z: 0.02 });
      break;
    }
    case "mesa-pan": {
      // la mesa del pan: el lino, las hogazas en su tabla, la canasta y la jarra
      const w = W - 0.12, d = D - 0.14;
      tablero(g, w, 0.04, d, 0.415, 4, CEDRO_CLARO);
      for (const s of [-1, 1]) g.con("cedro").box(w - 0.14, 0.06, 0.022, CEDRO, { y: 0.345, z: s * (d / 2 - 0.05) });
      for (const [sx, sz] of ESQUINAS) pata(g, sx * (w / 2 - 0.055), sz * (d / 2 - 0.055), 0.375, 0.026, CEDRO);
      mantel(g, w * 0.72, d, 0.415, 0.1, "#e9dfc8", GRANA, -w * 0.08);
      g.con("cedro").box(0.5, 0.016, 0.22, CEDRO, { x: -0.16, y: 0.431, z: 0.02 });
      for (const [x, z, r] of [[-0.31, 0.03, 0.078], [-0.17, -0.02, 0.074], [-0.03, 0.05, 0.07]] as const) pan(g, x, 0.438, z, r);
      pan(g, -0.24, 0.475, 0.0, 0.062);
      cesta(g, { x: 0.3, y: 0.415, z: 0.02, sx: 0.62, sy: 0.62, sz: 0.62 }, "panes", { fina: true });
      vasija(g, "jarra", { x: 0.12, y: 0.42, z: -0.12, sx: 0.56, sy: 0.56, sz: 0.56 }, { fina: true, color: BARRO_CLARO });
      break;
    }
    case "telar-casa": {
      // el telar de pie: los dos postes, los enjulios, la urdimbre, la tela a medio tejer, la lanzadera y las pesas de barro
      const x0 = W / 2 - 0.12, w = W - 0.4, sube = 0.9;
      for (const s of [-1, 1]) {
        g.con("viga").box(0.06, 1.42, 0.06, CEDRO_OSC, { x: s * x0, y: 0.71 });
        g.box(0.07, 0.06, 0.36, CEDRO_OSC, { x: s * x0, y: 0.03 });
        g.box(0.045, 0.34, 0.045, CEDRO_OSC, { x: s * x0, y: 0.17, z: 0.1, rx: -0.6 });
      }
      g.con("cedro").cyl(0.034, 0.034, x0 * 2 + 0.16, CEDRO, { y: 1.33, rz: Math.PI / 2 }, 12);
      g.cyl(0.02, 0.02, x0 * 2 + 0.04, CEDRO_CLARO, { y: 0.74, z: 0.05, rz: Math.PI / 2 }, 10);
      const hilos = 21;
      for (let i = 0; i < hilos; i++) g.con("lana").box(0.006, sube - 0.36, 0.006, i % 2 ? "#e4d8bd" : "#d6c7a5", { x: -w / 2 + (i * w) / (hilos - 1), y: 0.52, z: i % 2 ? 0.014 : -0.008 });
      // lo ya tejido, colgando de arriba
      poner(g, { y: 1.31, z: 0.036 }, (b) => void b.con("cobertor").add(new THREE.PlaneGeometry(w + 0.03, 0.52, 1, 1), "#b8a49b", { y: -0.26 }), { cantos: 0 });
      poner(g, { y: 1.31, z: 0.032, ry: Math.PI }, (b) => void b.con("lana").add(new THREE.PlaneGeometry(w + 0.03, 0.52, 1, 1), "#9b8a72", { y: -0.26 }), { cantos: 0 });
      g.con("cedro").sphere(0.028, CEDRO_CLARO, { x: 0.12, y: 0.755, z: 0.09, sx: 4.2, sy: 0.6 }, 10, 6);
      for (let i = 0; i < 7; i++) g.con("barro").lathe([[0, 0], [0.026, 0.004], [0.032, 0.03], [0.02, 0.062], [0, 0.068]], i % 2 ? BARRO : BARRO_CLARO, { x: -w / 2 + 0.03 + (i * (w - 0.06)) / 6, y: 0.115 + (i % 2) * 0.02 }, 9);
      cesta(g, { x: x0 - 0.2, z: 0.2, sx: 0.52, sy: 0.6, sz: 0.52 }, "nada", { fina: true });
      for (const [x, z, c] of [[0, 0, GRANA], [0.05, 0.04, AZUL], [-0.05, 0.03, "#c9a45a"]] as const) g.con("lana").sphere(0.043, c, { x: x0 - 0.2 + x, y: 0.1, z: 0.2 + z }, 9, 7);
      break;
    }
    case "palomar": {
      // el palomar de tablas con su techo, sus nichos redondos con percha y dos palomas
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) g.con("cedro").box(0.45, 0.096, 0.018, tono(CEDRO_CLARO, 0.86 + ((i * 3 + (s > 0 ? 1 : 0)) % 4) * 0.06), { y: 0.13 + i * 0.1, z: s * 0.2 });
      for (const s of [-1, 1]) {
        g.box(0.018, 0.5, 0.4, CEDRO, { x: s * 0.216, y: 0.33 });
        for (let i = 0; i < 4; i++) g.con("viga").box(0.53, 0.02, 0.092, tono(CEDRO_OSC, 0.9 + (i % 3) * 0.09), { y: 0.715 - i * 0.042, z: s * (0.045 + i * 0.075), rx: s * 0.52 });
      }
      g.con("cedro").box(0.54, 0.03, 0.05, CEDRO_OSC, { y: 0.742 });
      g.con("campo").box(0.5, 0.075, 0.46, PIEDRA, { y: 0.038 });
      for (const [x, y] of [[-0.11, 0.46], [0.11, 0.46], [0, 0.25]] as const) {
        g.con("liso").cyl(0.052, 0.052, 0.012, "#1f150d", { x, y, z: 0.207, rx: Math.PI / 2 }, 18);
        g.con("cedro").torus(0.056, 0.011, CEDRO_OSC, { x, y, z: 0.212 }, 5, 18);
        g.cyl(0.008, 0.008, 0.075, CEDRO_OSC, { x, y: y - 0.075, z: 0.24, rx: Math.PI / 2 }, 6);
      }
      for (const [x, y, z, ry] of [[0.08, 0.79, 0, 0.5], [0, 0.215, 0.222, -1.1]] as const)
        poner(g, { x, y, z, ry }, (b) => {
          b.con("liso").sphere(0.052, "#e9e5dc", { y: 0.012, sx: 1.45, sy: 0.95 }, 11, 8);
          b.sphere(0.03, "#dfdad0", { x: 0.062, y: 0.062 }, 9, 7);
          b.sphere(0.036, "#d7d1c5", { x: 0.045, y: 0.03 }, 8, 6);
          b.box(0.1, 0.012, 0.045, "#cfc8ba", { x: -0.1, y: 0.014, rz: -0.14 });
          for (const s of [-1, 1]) b.sphere(0.04, "#d8d2c6", { x: -0.018, y: 0.022, z: s * 0.03, sx: 1.6, sy: 0.75, sz: 0.4 }, 8, 6);
          b.cone(0.008, 0.024, "#b98a54", { x: 0.098, y: 0.058, rz: -Math.PI / 2 }, 6);
        }, { cantos: 0 });
      break;
    }
    case "estante": {
      // el estante de cedro con su cornisa: rollos atados, tablillas y las vasijas donde se guardan los libros
      const x0 = W / 2 - 0.09;
      for (const s of [-1, 1]) g.con("cedro").box(0.04, 1.27, 0.28, CEDRO_OSC, { x: s * x0, y: 0.635 });
      for (const y of [0.05, 0.45, 0.85, 1.25]) g.box(x0 * 2 - 0.03, 0.032, 0.275, CEDRO, { y });
      g.box(x0 * 2 + 0.1, 0.035, 0.33, CEDRO_OSC, { y: 1.284 });
      g.box(x0 * 2 + 0.14, 0.028, 0.35, CEDRO, { y: 1.315 });
      const tablas = Math.round((x0 * 2) / 0.17);
      for (let i = 0; i < tablas; i++) g.box((x0 * 2) / tablas - 0.004, 1.2, 0.014, tono(CEDRO_OSC, 0.82 + (i % 3) * 0.07), { x: -x0 + ((i + 0.5) * x0 * 2) / tablas, y: 0.65, z: -0.13 });
      const cintas = [GRANA, AZUL, "#7d8552", "#b08a3e"];
      // de abajo hacia arriba: montones de rollos, y en el medio las vasijas
      const monton = (x: number, y: number, n: number, q: number) => {
        for (let k = 0; k < n; k++) rollo(g, { x: x + (k - (n - 1) / 2) * 0.084, y: y + 0.057, z: 0.01 }, { cinta: cintas[(k + q) % 4] });
        for (let k = 0; k < n - 1; k++) rollo(g, { x: x + (k - (n - 2) / 2) * 0.084, y: y + 0.127, z: 0.0 }, { cinta: cintas[(k + q + 2) % 4] });
      };
      monton(-x0 * 0.52, 0.866, 4, 0);
      monton(x0 * 0.5, 0.466, 4, 1);
      monton(x0 * 0.52, 0.066, 3, 2);
      vasija(g, "tinaja", { x: -x0 * 0.62, y: 0.466, z: 0.0, sx: 0.4, sy: 0.5, sz: 0.4 }, { fina: true, color: BARRO_CLARO });
      vasija(g, "tinaja", { x: -x0 * 0.2, y: 0.466, z: 0.0, sx: 0.36, sy: 0.44, sz: 0.36 }, { fina: true });
      vasija(g, "olla", { x: -x0 * 0.45, y: 0.066, sx: 0.8, sy: 0.9, sz: 0.8 }, { fina: true, franja: "#e9d2a4" });
      for (let k = 0; k < 3; k++) g.con("barro").box(0.15, 0.022, 0.11, tono("#b58c64", 0.9 + k * 0.08), { x: x0 * 0.55, y: 0.878 + k * 0.024, z: 0.03, ry: 0.15 - k * 0.14 });
      break;
    }
    case "brasero": {
      // el brasero de bronce: tres patas de garra, el cuenco labrado, las asas y las brasas
      for (let k = 0; k < 3; k++)
        poner(brillo, { ry: k * 2.094 }, (b) => {
          b.con("metal").add(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(new THREE.Vector3(0.13, 0.33, 0), new THREE.Vector3(0.22, 0.25, 0), new THREE.Vector3(0.1, 0.12, 0), new THREE.Vector3(0.18, 0.015, 0)), 9, 0.014, 6), C.bronceOsc);
          b.sphere(0.026, C.bronceOsc, { x: 0.19, y: 0.016, sx: 1.3, sy: 0.6 }, 8, 6);
        }, { cantos: 0 });
      brillo.lathe([[0, 0.29], [0.11, 0.295], [0.19, 0.345], [0.222, 0.4], [0.24, 0.408], [0.24, 0.424], [0.212, 0.424], [0.18, 0.372], [0, 0.35]], C.bronce, {}, 24);
      for (let k = 0; k < 12; k++) brillo.sphere(0.012, C.bronceOsc, { x: Math.cos(k * 0.5236) * 0.226, y: 0.385, z: Math.sin(k * 0.5236) * 0.226 }, 6, 5);
      for (const s of [-1, 1]) brillo.torus(0.034, 0.008, C.bronceOsc, { x: s * 0.252, y: 0.385, ry: Math.PI / 2 }, 5, 14);
      brasas(g, vivo, 0.4, 0.17, 16);
      break;
    }
    // ---- la casa viva: muebles nuevos
    case "fogon": {
      // el ruedo de piedras, los leños, las brasas y la olla de barro sobre tres piedras
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2, r = 0.055 + ((k * 5) % 4) * 0.006;
        g.con("campo").add(new THREE.DodecahedronGeometry(r, 0), piedraSuelta(PIEDRA, (k * 0.37) % 1, (k * 0.71) % 1), { x: Math.cos(a) * 0.215, y: r * 0.6, z: Math.sin(a) * 0.215, ry: a * 2, rz: k });
      }
      for (let k = 0; k < 3; k++) {
        g.con("corteza").cyl(0.022, 0.026, 0.3, "#6d5138", { x: Math.cos(k * 2.1) * 0.05, y: 0.035 + k * 0.012, z: Math.sin(k * 2.1) * 0.05, rz: Math.PI / 2, ry: k * 1.05 + 0.3 }, 8);
      }
      brasas(g, vivo, 0.04, 0.12, 9);
      vasija(g, "olla", { y: 0.1, sx: 0.98, sy: 1, sz: 0.98 }, { fina: true, color: "#9a5f41", franja: null });
      g.con("barro").lathe([[0.138, 0], [0.13, 0.014], [0.04, 0.034], [0.024, 0.042], [0.026, 0.062], [0, 0.066]], BARRO, { y: 0.334 }, 18);
      break;
    }
    case "cantaros": {
      // el banco de los cántaros: la tabla con sus huecos y tres cántaros, uno con su cazo
      g.con("cedro").box(0.52, 0.035, 0.44, CEDRO, { y: 0.128 });
      for (const [sx, sz] of ESQUINAS) pata(g, sx * 0.21, sz * 0.17, 0.112, 0.02);
      const de = [["cantaro", -0.13, -0.08, 0.86, BARRO], ["cantaro", 0.13, -0.06, 0.74, BARRO_CLARO], ["jarra", 0.0, 0.13, 0.92, "#a8744e"]] as const;
      for (const [cual, x, z, e, c] of de) {
        vasija(g, cual, { x, y: 0.14, z, sx: e, sy: e, sz: e, ry: 0.4 + x * 5 }, { fina: true, color: c });
        g.con("paja").torus(0.075 * e, 0.012, "#a88a52", { x, y: 0.15, z, rx: Math.PI / 2 }, 5, 16);
      }
      g.con("cedro").cyl(0.007, 0.007, 0.24, CEDRO_OSC, { x: -0.1, y: 0.62, z: -0.08, rz: -0.35 }, 6);
      break;
    }
    case "baul": {
      // el baúl de acacia: tablas, la tapa en arco, las bandas de bronce con sus clavos, las argollas y las patas torneadas
      const w = W - 0.16, d = D - 0.18, R = d / 2;
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) g.con("cedro").box(w, 0.098, 0.022, tono(CEDRO, 0.86 + ((i + (s > 0 ? 1 : 0)) % 3) * 0.08), { y: 0.11 + i * 0.1, z: s * (R - 0.011) });
      for (const s of [-1, 1]) g.box(0.022, 0.298, d - 0.03, CEDRO, { x: s * (w / 2 - 0.011), y: 0.21 });
      g.box(w - 0.03, 0.02, d - 0.03, CEDRO_OSC, { y: 0.07 });
      g.box(w + 0.02, 0.024, d + 0.02, CEDRO_OSC, { y: 0.366 });
      poner(g, { y: 0.374, sy: 0.6 }, (b) => void b.con("cedro").add(new THREE.CylinderGeometry(R, R, w, 20, 1, false, 0, Math.PI), CEDRO, { rz: Math.PI / 2 }), { cantos: 0 });
      // dos bandas de bronce a los lados y la chapa de la cerradura en el medio (nada en forma de cruz)
      for (const t of [-0.34, 0.34]) {
        for (const s of [-1, 1]) brillo.box(0.042, 0.3, 0.008, C.bronce, { x: t * w, y: 0.21, z: s * (R + 0.003) });
        poner(brillo, { x: t * w, y: 0.374, sy: 0.6 }, (b) => void b.con("metal").add(new THREE.CylinderGeometry(R + 0.006, R + 0.006, 0.042, 20, 1, false, 0, Math.PI), C.bronce, { rz: Math.PI / 2 }), { cantos: 0 });
        for (const y of [0.1, 0.2, 0.3]) brillo.sphere(0.01, C.oroOsc, { x: t * w, y, z: R + 0.008 }, 7, 5);
      }
      for (const s of [-1, 1]) brillo.torus(0.04, 0.008, C.bronceOsc, { x: s * (w / 2 + 0.01), y: 0.25, ry: Math.PI / 2 }, 5, 16);
      brillo.box(0.085, 0.1, 0.012, C.oroOsc, { y: 0.325, z: R + 0.006 });
      g.con("liso").box(0.012, 0.03, 0.004, "#1f150d", { y: 0.31, z: R + 0.013 });
      for (const [sx, sz] of ESQUINAS) g.con("cedro").sphere(0.038, CEDRO_OSC, { x: sx * (w / 2 - 0.05), y: 0.034, z: sz * (R - 0.05), sy: 0.92 }, 9, 7);
      break;
    }
    case "lecho-cobertor": {
      // la cama ancha: cabecera en arco con sus balaustres, postes torneados, el cobertor tejido que cae a los lados, dos almohadas y la manta a los pies
      const w = W - 0.08, d = D - 0.08;
      for (const s of [-1, 1]) g.con("cedro").box(w - 0.04, 0.12, 0.04, CEDRO, { y: 0.17, z: s * (d / 2 - 0.022) });
      for (const s of [-1, 1]) g.box(0.04, 0.12, d - 0.04, CEDRO, { x: s * (w / 2 - 0.022), y: 0.17 });
      for (const [sx, sz] of ESQUINAS) {
        const x = sx * (w / 2 - 0.026), z = sz * (d / 2 - 0.026), alto = sx < 0 ? 0.74 : 0.4;
        pata(g, x, z, alto, 0.03);
        g.con("cedro").sphere(0.042, CEDRO, { x, y: alto + 0.026, z }, 10, 8);
      }
      const a = d - 0.1, arco = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.62, -a / 2), new THREE.Vector3(0, 0.92, 0), new THREE.Vector3(0, 0.62, a / 2));
      g.con("cedro").add(new THREE.TubeGeometry(arco, 16, 0.024, 8), CEDRO, { x: -w / 2 + 0.026 });
      g.box(0.03, 0.05, a, CEDRO, { x: -w / 2 + 0.026, y: 0.42 });
      const n = Math.max(5, Math.round(a / 0.1));
      for (let i = 1; i < n; i++) {
        const u = i / n, y1 = arco.getPoint(u).y - 0.02;
        g.lathe([[0.009, 0], [0.015, (y1 - 0.44) * 0.35], [0.009, (y1 - 0.44) * 0.5], [0.013, (y1 - 0.44) * 0.8], [0.009, y1 - 0.44]], CEDRO_CLARO, { x: -w / 2 + 0.026, y: 0.44, z: arco.getPoint(u).z }, 7);
      }
      relleno(g, w - 0.09, 0.15, d - 0.07, "#ddd0b3", { x: 0.01, y: 0.3 });
      g.con("cobertor").box(w * 0.64, 0.022, d - 0.02, "#b8a49b", { x: w * 0.15, y: 0.385 });
      for (const s of [-1, 1]) g.con("lana").box(w * 0.64, 0.15, 0.014, "#8d4b45", { x: w * 0.15, y: 0.315, z: s * (d / 2 - 0.006), rx: s * -0.04 });
      relleno(g, 0.13, 0.028, d - 0.01, LINO, { x: -w * 0.15, y: 0.398 });
      for (const s of [-1, 1]) relleno(g, 0.26, 0.11, d / 2 - 0.1, "#ede4d1", { x: -w / 2 + 0.21, y: 0.42, z: s * (d / 4 - 0.025), rz: -0.14 });
      relleno(g, 0.2, 0.045, d - 0.04, GRANA, { x: w / 2 - 0.17, y: 0.41 });
      for (const s of [-1, 1]) g.con("lana").box(0.018, 0.047, d - 0.05, "#d9c08a", { x: w / 2 - 0.17 + s * 0.06, y: 0.4105 });
      break;
    }
    case "tapiz": {
      // el bastidor torneado y el tapiz tejido que cuelga de su vara
      const x0 = W / 2 - 0.09;
      for (const s of [-1, 1]) {
        g.con("cedro").lathe([[0.034, 0], [0.026, 0.1], [0.022, 0.6], [0.03, 0.66], [0.022, 0.72], [0.022, 1.22], [0.032, 1.28]], CEDRO_OSC, { x: s * x0 }, 10);
        g.box(0.06, 0.05, 0.36, CEDRO_OSC, { x: s * x0, y: 0.025 });
        g.sphere(0.036, CEDRO, { x: s * (x0 + 0.055), y: 1.3 }, 9, 7);
      }
      g.cyl(0.02, 0.02, x0 * 2 + 0.1, CEDRO, { y: 1.3, rz: Math.PI / 2 }, 10);
      tapeteColgado(g, { y: 1.285, z: 0.012 }, W - 0.32, 0.98, "tapiz");
      poner(g, { y: 1.285, z: -0.006, ry: Math.PI }, (b) => void b.con("lana").add(new THREE.PlaneGeometry(W - 0.32, 0.98), "#8b7c68", { y: -0.49 }), { cantos: 0 });
      break;
    }
    // ---- las piezas de los edificios (no se venden)
    case "atril": {
      // el atril de dos costados con la tabla inclinada y el rollo abierto
      for (const s of [-1, 1]) {
        g.con("cedro").box(0.036, 0.64, 0.1, CEDRO_OSC, { x: s * 0.17, y: 0.34 });
        g.box(0.045, 0.04, 0.32, CEDRO_OSC, { x: s * 0.17, y: 0.02 });
      }
      g.box(0.31, 0.05, 0.03, CEDRO, { y: 0.2 });
      g.box(0.31, 0.05, 0.03, CEDRO, { y: 0.5 });
      poner(g, { y: 0.68, rx: 0.42 }, (b) => {
        b.con("cedro").box(0.5, 0.026, 0.33, CEDRO);
        b.box(0.5, 0.03, 0.022, CEDRO_OSC, { y: 0.02, z: 0.16 });
        pliego(b, { y: 0.014, z: -0.005 }, 0.38, 0.24, 3);
        for (const s of [-1, 1]) {
          b.con("revoque").cyl(0.024, 0.024, 0.24, PERGAMINO, { x: s * 0.2, y: 0.034, z: -0.005, rx: Math.PI / 2 }, 12);
          b.con("cedro").cyl(0.009, 0.009, 0.32, CEDRO_OSC, { x: s * 0.2, y: 0.034, z: -0.005, rx: Math.PI / 2 }, 7);
        }
      });
      break;
    }
    case "trono": {
      // el trono de Salomón: gradas de piedra, marfil cubierto de oro, el respaldo redondo y un león junto a cada brazo (1 Reyes 10:18-20)
      bloque(g, W - 0.02, 0.12, D - 0.02, "#cdbd9c", { y: 0.06 }, 0.02);
      bloque(g, W - 0.24, 0.12, D - 0.3, "#c2b08c", { y: 0.18, z: -0.06 }, 0.02);
      bloque(g, W - 0.46, 0.12, D - 0.58, "#cdbd9c", { y: 0.3, z: -0.14 }, 0.02);
      g.con("lana").box(0.4, 0.008, D - 0.04, GRANA, { y: 0.366, z: -0.12 });
      brillo.box(0.62, 0.2, 0.5, C.oro, { y: 0.46, z: -0.18 });
      for (const y of [0.385, 0.535]) brillo.box(0.66, 0.03, 0.54, C.oroOsc, { y, z: -0.18 });
      relleno(g, 0.54, 0.09, 0.44, C.purpura, { y: 0.592, z: -0.155 });
      brillo.box(0.6, 1.02, 0.07, C.oro, { y: 1.04, z: -0.42 });
      brillo.cyl(0.3, 0.3, 0.07, C.oro, { y: 1.55, z: -0.42, rx: Math.PI / 2 }, 30);
      brillo.torus(0.3, 0.026, C.oroOsc, { y: 1.55, z: -0.4 }, 7, 34);
      for (const s of [-1, 1]) brillo.box(0.045, 0.98, 0.1, C.oroOsc, { x: s * 0.3, y: 1.04, z: -0.41 });
      relleno(g, 0.46, 0.84, 0.05, "#e8dcc4", { y: 1.06, z: -0.375 }, "liso");
      for (let k = 0; k < 9; k++) brillo.sphere(0.05, C.oroOsc, { x: Math.cos((k / 9) * 6.283) * 0.13, y: 1.56 + Math.sin((k / 9) * 6.283) * 0.13, z: -0.375, sx: 0.55, sz: 0.3, rz: (k / 9) * 6.283 }, 8, 6);
      brillo.sphere(0.06, C.oroOsc, { y: 1.56, z: -0.375, sz: 0.4 }, 12, 8);
      for (const s of [-1, 1]) {
        brillo.box(0.07, 0.05, 0.44, C.oroOsc, { x: s * 0.33, y: 0.82, z: -0.16 });
        brillo.lathe([[0.024, 0], [0.034, 0.06], [0.02, 0.13], [0.03, 0.24]], C.oro, { x: s * 0.33, y: 0.56, z: 0.03 }, 10);
        leon(brillo, { x: s * 0.46, y: 0.36, z: 0.04, sx: s * 0.98, sy: 0.98, sz: 0.98 }, C.oro);
      }
      break;
    }
    case "columna": {
      columna(g, {}, 0.17, 2.92, "#a06a42", "#b98f45", { capa: "cedro", delAdorno: "metal" });
      break;
    }
    case "pupitre": {
      // la mesa del escriba: el pliego a medio escribir, los rollos, el tintero y la caña
      const w = W - 0.14, d = D - 0.16;
      tablero(g, w, 0.04, d, 0.47, 3);
      for (const s of [-1, 1]) g.con("cedro").box(w - 0.12, 0.06, 0.02, CEDRO_OSC, { y: 0.4, z: s * (d / 2 - 0.045) });
      for (const [sx, sz] of ESQUINAS) pata(g, sx * (w / 2 - 0.05), sz * (d / 2 - 0.05), 0.43, 0.024);
      pliego(g, { x: -0.2, y: 0.471, z: 0.0, ry: 0.06 }, 0.44, 0.28);
      for (let k = 0; k < 3; k++) rollo(g, { x: 0.28 + k * 0.088, y: 0.512, z: -0.03, ry: 0.05 }, { cinta: [GRANA, AZUL, "#7d8552"][k] });
      rollo(g, { x: 0.324, y: 0.585, z: -0.03, ry: -0.06 }, { cinta: "#b08a3e" });
      g.con("barro").lathe([[0, 0], [0.036, 0.002], [0.044, 0.03], [0.026, 0.052], [0.03, 0.06], [0.02, 0.058], [0, 0.03]], "#6d4a36", { x: 0.1, y: 0.47, z: 0.09 }, 14);
      g.con("paja").cyl(0.005, 0.003, 0.2, "#cdb57c", { x: 0.13, y: 0.565, z: 0.09, rz: -0.42 }, 6);
      break;
    }
    case "olla": {
      // tres piedras, las brasas y la olla grande de bronce con su guiso
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + 0.4;
        g.con("campo").add(new THREE.DodecahedronGeometry(0.095, 0), piedraSuelta(PIEDRA, k * 0.4, k * 0.3), { x: Math.cos(a) * 0.18, y: 0.055, z: Math.sin(a) * 0.18, ry: a, sy: 0.9 });
      }
      brasas(g, vivo, 0.03, 0.13, 10);
      brillo.lathe([[0, 0.12], [0.13, 0.125], [0.215, 0.19], [0.245, 0.29], [0.22, 0.39], [0.2, 0.42], [0.228, 0.446], [0.222, 0.456], [0.19, 0.43], [0.19, 0.4]], "#a06b39", {}, 24);
      for (const s of [-1, 1]) brillo.torus(0.045, 0.011, C.bronceOsc, { x: s * 0.245, y: 0.36, ry: Math.PI / 2 }, 6, 14);
      g.con("tierra").cyl(0.192, 0.192, 0.012, "#7a4a2a", { y: 0.412 }, 22);
      for (let k = 0; k < 6; k++) g.con("liso").sphere(0.022, k % 2 ? "#a8743c" : "#8a8a48", { x: Math.cos(k * 2.4) * 0.05 * (1 + (k % 3)), y: 0.418, z: Math.sin(k * 2.4) * 0.05 * (1 + (k % 3)), sy: 0.6 }, 7, 5);
      g.con("cedro").cyl(0.01, 0.012, 0.42, CEDRO_OSC, { x: 0.1, y: 0.55, z: -0.06, rz: -0.42 }, 7);
      break;
    }
    // ---- las salas en ruinas: lo que se quita al restaurarlas (shared/restauracion.ts)
    case "escombros": {
      // un montón de tierra y piedras del techo caído
      g.con("tierra").sphere(0.26, "#a08a68", { y: 0, sy: 0.42, sx: 1.05 }, 12, 6, Math.PI * 2, Math.PI / 2);
      piedras(g, [[-0.14, 0.1, 0.09], [0.15, -0.06, 0.085], [0.02, -0.16, 0.075], [0.17, 0.14, 0.06], [-0.18, -0.12, 0.065], [0.05, 0.19, 0.05]], "#b3a487");
      bloque(g, 0.2, 0.12, 0.13, "#bdab88", { x: -0.02, y: 0.13, z: 0.0, ry: 0.5, rz: 0.24, rx: 0.1 }, 0.02);
      g.con("viga").box(0.3, 0.045, 0.055, CEDRO_OSC, { x: 0.02, y: 0.2, z: 0.07, ry: 0.7, rz: 0.24 });
      break;
    }
    case "viga-caida": {
      // una viga del techo tirada en diagonal, astillada, con un poco de tierra
      g.con("viga").box(W - 0.15, 0.14, 0.15, "#6e4c30", { y: 0.1, ry: 0.2, rz: 0.05 });
      g.con("tierra").sphere(0.16, "#a08a68", { x: W / 2 - 0.25, z: 0.12, sy: 0.4 }, 10, 5, Math.PI * 2, Math.PI / 2);
      piedras(g, [[W / 2 - 0.32, 0.16, 0.055], [-W / 2 + 0.3, -0.12, 0.07], [-W / 2 + 0.42, 0.13, 0.045]], "#b3a487");
      break;
    }
    case "estante-roto": {
      // el estante caído hacia atrás, con dos tablas sueltas y unos rollos en el piso
      g.con("cedro").box(0.04, 1.08, 0.26, CEDRO_OSC, { x: -(W / 2 - 0.12), y: 0.5, z: -0.06, rz: -0.35 });
      g.box(0.04, 0.7, 0.26, CEDRO_OSC, { x: W / 2 - 0.12, y: 0.33, z: -0.06, rz: 0.2 });
      g.box(W - 0.3, 0.03, 0.25, CEDRO, { y: 0.4, z: -0.05, rz: -0.25 });
      g.box(W * 0.45, 0.028, 0.19, CEDRO, { x: 0.15, y: 0.016, z: 0.16, ry: 0.4 });
      g.box(W * 0.35, 0.028, 0.17, CEDRO_CLARO, { x: -0.25, y: 0.016, z: 0.12, ry: -0.3 });
      rollo(g, { x: 0.3, y: 0.05, z: 0.06, ry: 1.1 });
      break;
    }
    case "vasija-rota": {
      // pedazos de barro en el piso (se camina por encima)
      for (const [x, z, ry, r] of [[-0.13, 0.05, 0.3, 0.1], [0.1, -0.1, 1.2, 0.085], [0.07, 0.14, 2.1, 0.07], [-0.08, -0.15, 2.8, 0.06]] as const) g.con("barro").add(new THREE.SphereGeometry(r, 9, 4, 0, 2.1, 0.5, 1.0), ry > 1.5 ? BARRO : BARRO_CLARO, { x, y: -r * 0.45, z, ry, sy: 0.8 });
      g.lathe([[0.066, 0], [0.05, 0.05], [0.052, 0.09], [0.07, 0.115]], BARRO, { x: 0.0, y: 0.06, z: 0.0, rz: 1.35, ry: 0.7 }, 12);
      break;
    }
    case "rollos-tirados": {
      rollo(g, { x: -0.11, y: 0.042, z: 0.05, ry: 0.4 });
      rollo(g, { x: 0.12, y: 0.042, z: -0.07, ry: -0.9 }, { cinta: AZUL });
      pliego(g, { x: 0.02, y: 0.002, z: 0.17, ry: 1.3 }, 0.24, 0.15, 1);
      g.con("barro").box(0.15, 0.024, 0.1, "#b58c64", { x: 0.17, y: 0.013, z: 0.14, ry: 0.5 });
      break;
    }
    case "polvo": {
      // manchas de tierra en el piso
      for (const [x, z, r, c, y] of [[0, 0, 0.42, "#a48d69", 0.005], [0.2, -0.15, 0.2, "#927b59", 0.007], [-0.25, 0.22, 0.16, "#b09a76", 0.007]] as const) g.con("tierra").cyl(W * r * 0.94, W * r, 0.008, c, { x, y, z, sz: 0.8 }, 16);
      piedras(g, [[0.1, 0.12, 0.018], [-0.2, -0.1, 0.022], [0.25, 0.05, 0.015]], "#b3a487");
      break;
    }
    // ---- lo que se pone al restaurarlas
    case "arpa": {
      // el arpa de los levitas: la caja, el cuello curvo, la columna y sus cuerdas
      g.con("cedro").box(0.3, 0.05, 0.2, CEDRO_OSC, { y: 0.025 });
      const cuello = new THREE.CubicBezierCurve3(new THREE.Vector3(-0.15, 0.96, 0), new THREE.Vector3(-0.02, 1.06, 0), new THREE.Vector3(0.05, 0.78, 0), new THREE.Vector3(0.2, 0.86, 0));
      const caja = new THREE.LineCurve3(new THREE.Vector3(0.1, 0.07, 0), new THREE.Vector3(-0.15, 0.96, 0));
      g.add(new THREE.TubeGeometry(cuello, 14, 0.026, 8), CEDRO);
      g.add(new THREE.TubeGeometry(caja, 6, 0.042, 8), CEDRO, { sz: 1.5 });
      g.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.12, 0.06, 0), new THREE.Vector3(0.27, 0.45, 0), new THREE.Vector3(0.2, 0.86, 0)), 10, 0.022, 8), CEDRO_OSC);
      for (let k = 0; k < 9; k++) {
        const u = 0.12 + k * 0.095, a = cuello.getPoint(u), b = caja.getPoint(0.94 - k * 0.095), l = a.distanceTo(b);
        brillo.box(0.004, l, 0.004, "#e3cf98", { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, rz: Math.atan2(a.x - b.x, b.y - a.y) + Math.PI });
        brillo.sphere(0.009, C.oroOsc, { x: a.x, y: a.y, z: 0.026 }, 6, 5);
      }
      for (const p of [cuello.getPoint(0), cuello.getPoint(1)]) brillo.sphere(0.034, C.oroOsc, { x: p.x, y: p.y }, 10, 8);
      break;
    }
    case "pila": {
      // la fuente de bronce con su basa, llena de agua (Éxodo 30:18)
      brillo.lathe([[0, 0], [0.17, 0], [0.175, 0.03], [0.13, 0.06], [0.06, 0.11], [0.048, 0.2], [0.07, 0.24], [0.048, 0.28], [0.055, 0.4], [0.1, 0.45]], C.bronceOsc, {}, 22);
      brillo.lathe([[0.06, 0.44], [0.2, 0.475], [0.285, 0.56], [0.29, 0.64], [0.306, 0.69], [0.298, 0.704], [0.272, 0.67], [0.26, 0.6], [0, 0.52]], C.bronce, {}, 28);
      for (let k = 0; k < 14; k++) brillo.sphere(0.03, C.bronceOsc, { x: Math.cos(k * 0.4488) * 0.262, y: 0.545, z: Math.sin(k * 0.4488) * 0.262, sy: 1.5, sx: 0.5, sz: 0.5 }, 7, 5);
      g.con("liso").cyl(0.27, 0.27, 0.01, "#4a6f73", { y: 0.655 }, 28);
      break;
    }
    case "pozo-patio": {
      // el brocal de piedras trabadas, el agua, los dos postes con su torno y el cántaro atado
      brocal(g, {}, 0.39, 0.5, 11, 3, "#bfae8b", { grueso: 0.13 });
      brocal(g, { y: 0.5 }, 0.39, 0.055, 9, 1, "#cdbd9c", { grueso: 0.17 });
      g.con("liso").cyl(0.33, 0.33, 0.01, "#2f5558", { y: 0.34 }, 22);
      for (const s of [-1, 1]) {
        g.con("viga").box(0.07, 0.86, 0.08, CEDRO_OSC, { x: s * 0.4, y: 0.98 });
        g.box(0.05, 0.05, 0.3, CEDRO_OSC, { x: s * 0.4, y: 0.58 });
      }
      g.con("cedro").cyl(0.05, 0.05, 0.86, CEDRO, { y: 1.3, rz: Math.PI / 2 }, 14);
      g.con("paja").cyl(0.064, 0.064, 0.24, "#a88a52", { y: 1.3, rz: Math.PI / 2 }, 14);
      g.cyl(0.008, 0.008, 0.38, "#a88a52", { x: 0.05, y: 1.08, z: 0.062 }, 6);
      vasija(g, "cantaro", { x: 0.05, y: 0.6, z: 0.062, sx: 0.58, sy: 0.58, sz: 0.58 }, { fina: true, suerte: 0.4 });
      break;
    }
    case "sacos": {
      saco(g, { x: -0.11, z: -0.07, sx: 0.88, sy: 0.95, sz: 0.88 });
      saco(g, { x: 0.14, z: -0.02, sx: 0.8, sy: 0.84, sz: 0.8 }, { color: "#c6ab7c" });
      saco(g, { x: -0.01, z: 0.17, sx: 0.66, sy: 0.6, sz: 0.66 }, { abierto: true });
      break;
    }
    default:
      g.con("cedro").box(W * 0.7, 0.4, D * 0.7, CEDRO, { y: 0.2 });
  }
  const grupo = meshPair(g, brillo);
  if (!vivo.empty) {
    const m = new THREE.Mesh(vivo.build(false), vivoMat);
    m.userData.vivo = true;
    grupo.add(m);
  }
  return grupo;
}
