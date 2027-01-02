/**
 * El barco de «Los viajes de Pablo», hecho tabla por tabla, y lo que se encuentra en el agua: rocas, maderos, otras naves, el bote de
 * quien sube y los delfines. También cómo se abre en pedazos cuando encalla. No sabe de reglas.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion,
  SRGBColorSpace, SphereGeometry, TubeGeometry, Vector2, Vector3, type Material,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { azarConSemilla } from "@shared/mesa";
import { canto } from "./campo3d";
import type { Ambiente } from "./viajes-mar";

type V3 = [number, number, number];
const C = new Color(), D = new Color(), M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), Y = new Vector3(0, 1, 0), NADA = new Matrix4().makeScale(0, 0, 0);
const azar = (a: number, b: number) => a + Math.random() * (b - a);

// ---------------------------------------------------------------- tallar
/** Le da color a una forma, con un grano parejo para que ninguna cara se vea lisa. */
export function pinta(g: BufferGeometry, color: string | ((x: number, y: number, z: number) => string), varia = 0.09): BufferGeometry {
  const p = g.getAttribute("position"), c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.sin(x * 37.1 + y * 61.7 + z * 23.3) * 43758.5;
    C.set(typeof color === "string" ? color : color(x, y, z)).multiplyScalar(1 - varia + (q - Math.floor(q)) * varia * 2);
    c.set([C.r, C.g, C.b], i * 3);
  }
  g.setAttribute("color", new BufferAttribute(c, 3));
  return g;
}
/** Una vara de un punto a otro. */
export function vara(a: V3, b: V3, r0: number, r1: number, color: string, lados = 7): BufferGeometry {
  const A = new Vector3(...a), B = new Vector3(...b), l = A.distanceTo(B), g = new CylinderGeometry(r1, r0, l, lados);
  g.applyMatrix4(M.compose(A.clone().add(B).multiplyScalar(0.5), Q.setFromUnitVectors(Y, B.clone().sub(A).normalize()), S.set(1, 1, 1)));
  return pinta(g, color);
}
export const caja = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, giro = 0) => pinta(new BoxGeometry(w, h, d).rotateY(giro).translate(x, y, z), color);
/** Una superficie hecha con dos números que van de 0 a 1. */
export function hoja(nu: number, nv: number, en: (u: number, v: number) => V3, color: (u: number, v: number, y: number) => string, varia = 0.07): BufferGeometry {
  const p: number[] = [], t: number[] = [], c: number[] = [], ix: number[] = [], az = azarConSemilla(nu * 31 + nv);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, q = en(u, v);
    p.push(...q);
    t.push(u, v);
    C.set(color(u, v, q[1])).multiplyScalar(1 - varia + az() * varia * 2);
    c.push(C.r, C.g, C.b);
    if (i < nu && j < nv) { const o = j * (nu + 1) + i; ix.push(o, o + nu + 1, o + 1, o + 1, o + nu + 1, o + nu + 2); }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(t), 2));
  g.setAttribute("color", new BufferAttribute(new Float32Array(c), 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
export const junta = (l: BufferGeometry[]): BufferGeometry => {
  const g = mergeGeometries(l.map((x) => (x.getAttribute("uv") ? x : (x.setAttribute("uv", new BufferAttribute(new Float32Array(x.getAttribute("position").count * 2), 2)), x))))!;
  l.forEach((x) => x.dispose());
  return g;
};
const lienzo = (w: number, h: number, dibuja: (x: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  (c.width = w), (c.height = h);
  dibuja(c.getContext("2d")!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
/** Las tablas del casco: juntas oscuras, clavos y veta. Se multiplica con el color de la forma. */
function tablones(): CanvasTexture {
  return lienzo(1024, 512, (x) => {
    const az = azarConSemilla(12);
    x.fillStyle = "#e9e2d8";
    x.fillRect(0, 0, 1024, 512);
    for (let j = 0; j < 20; j++) {
      const y = j * 25.6;
      for (let i = -1, a = az() * 200; a < 1024; a += 190 + az() * 150, i++) {
        x.fillStyle = `rgba(${60 + az() * 60},${34 + az() * 36},${16 + az() * 20},${0.05 + az() * 0.2})`;
        x.fillRect(a, y, 190 + az() * 150, 25.6);
        x.fillStyle = "#2a1a10c0";
        x.fillRect(a, y, 2.4, 25.6);
        for (const d of [8, 18]) x.beginPath(), x.arc(a + 9, y + d, 1.7, 0, 7), x.fill();
      }
      x.strokeStyle = "#5a3d2822";
      for (let k = 0; k < 7; k++) { const q = y + 3 + az() * 20; x.beginPath(); x.moveTo(0, q); for (let a = 0; a <= 1024; a += 64) x.lineTo(a, q + (az() - 0.5) * 3); x.stroke(); }
      x.fillStyle = "#1d120bd8";
      x.fillRect(0, y, 1024, 2.6);
    }
  });
}
/** La vela: paños cosidos, cabos que la recogen y una llama en medio. */
function pano(color: string, llama: boolean): CanvasTexture {
  return lienzo(512, 420, (x) => {
    const az = azarConSemilla(7);
    x.fillStyle = color;
    x.fillRect(0, 0, 512, 420);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${az() < 0.5 ? "90,60,30" : "255,250,235"},${az() * 0.05})`; x.fillRect(az() * 512, az() * 420, 2 + az() * 46, 1 + az() * 2); }
    for (let i = 1; i < 8; i++) { x.fillStyle = "#6b4a2a55"; x.fillRect(i * 64 - 1, 0, 2, 420); x.fillStyle = "#fff6e030"; x.fillRect(i * 64 + 2, 0, 3, 420); }
    for (let j = 1; j < 5; j++) { x.fillStyle = "#6b4a2a2c"; x.fillRect(0, j * 84, 512, 2); for (let i = 0; i < 8; i++) x.fillStyle = "#5a3a1e", x.beginPath(), x.arc(i * 64 + 32, j * 84, 3, 0, 7), x.fill(); }
    if (llama) {
      const f = (k: number, c: string) => {
        x.save();
        x.translate(256, 262);
        x.scale(k, k);
        x.beginPath();
        x.moveTo(0, 92);
        x.bezierCurveTo(-76, 88, -82, 8, -40, -34);
        x.bezierCurveTo(-38, -8, -24, -2, -18, -14);
        x.bezierCurveTo(-32, -62, 2, -98, 18, -132);
        x.bezierCurveTo(20, -86, 74, -46, 66, 20);
        x.bezierCurveTo(62, 66, 36, 92, 0, 92);
        x.fillStyle = c;
        x.fill();
        x.restore();
      };
      f(1.16, "#a4331699"); f(1.06, "#c24a1d"); f(0.74, "#e8912f"); x.translate(0, 18); f(0.42, "#ffe3a0"); x.translate(0, -18);
    }
    const o = x.createRadialGradient(256, 210, 130, 256, 210, 330);
    o.addColorStop(0, "#00000000");
    o.addColorStop(1, "#4a2c1270");
    x.fillStyle = o;
    x.fillRect(0, 0, 512, 420);
    x.strokeStyle = "#7a5430";
    x.lineWidth = 9;
    x.strokeRect(4, 4, 504, 412);
  });
}

// ---------------------------------------------------------------- el casco
const MANGA = 1.08, LARGO = 3.1;
const ancho = (q: number) => MANGA * Math.max(0.02, 1 - Math.abs(q) ** 2.5) ** 0.6, borde = (q: number) => 0.66 + 0.5 * q * q + (q < 0 ? 0.24 * (-q) ** 3 : 0.16 * q ** 3), quilla = (q: number) => -0.45 + 1.06 * Math.abs(q) ** 3.6;
/** A qué altura queda la cubierta. `z`: la proa va hacia −z. */
export const cubierta = (z: number) => borde(-z / LARGO) - 0.31;
function casco(): BufferGeometry {
  const en = (u: number, v: number): V3 => {
    const q = u * 2 - 1, k = Math.abs(v * 2 - 1), baja = 1 - k, b = ancho(q), s = borde(q), y = s + (quilla(q) - s) * baja;
    return [Math.sign(v - 0.5) * b * (1 - baja ** 2.7) ** 0.5 * (1 + 0.08 * (1 - baja)), y, -q * LARGO - (y - 0.4) * 0.2 * q];
  };
  return hoja(46, 32, en, (_u, v, y) => { const b = 1 - Math.abs(v * 2 - 1); return b < 0.07 ? "#c98f4c" : b < 0.2 ? "#9a3a20" : b < 0.265 ? "#ecd9aa" : y < 0.02 ? "#4a3224" : "#93603a"; }, 0.03);
}
/** La madera del barco: lo que no se mueve. */
function maderas(): BufferGeometry {
  const l: BufferGeometry[] = [];
  l.push(hoja(34, 6, (u, v) => { const q = (u * 2 - 1) * 0.965; return [(v * 2 - 1) * ancho(q) * 0.95, borde(q) - 0.31, -q * LARGO * 0.985]; }, () => "#b78753"));
  // la regala y dos cintas que refuerzan los costados
  for (const l2 of [-1, 1]) for (const [b, r, c] of [[0, 0.05, "#d2a05c"], [0.3, 0.036, "#6d4327"]] as const) {
    const q: Vector3[] = [];
    for (let i = 0; i <= 24; i++) { const x = ((i / 24) * 2 - 1) * 0.985, y = borde(x) + (quilla(x) - borde(x)) * b; q.push(new Vector3(l2 * ancho(x) * (1 - b ** 2.7) ** 0.5 * 1.07, y + 0.02, -x * LARGO - (y - 0.4) * 0.2 * x)); }
    l.push(pinta(new TubeGeometry(new CatmullRomCurve3(q), 40, r, 6), c));
  }
  const curva = (p: V3[], r: number, c: string) => l.push(pinta(new TubeGeometry(new CatmullRomCurve3(p.map((x) => new Vector3(...x))), 16, r, 8), c));
  curva([[0, 0.5, 3.0], [0, 1.35, 3.3], [0, 2.1, 3.34], [0, 2.52, 3.02], [0, 2.42, 2.62]], 0.095, "#b57c42");
  curva([[0, 0.7, -3.05], [0, 1.4, -3.42], [0, 1.95, -3.62]], 0.1, "#b57c42");
  l.push(pinta(new SphereGeometry(0.15, 12, 9).translate(0, 2.4, 2.58), "#e0ad4c"), pinta(new SphereGeometry(0.13, 12, 9).translate(0, 2.0, -3.64), "#e0ad4c"));
  // el palo llega justo a la verga, y la vela lo tapa de frente
  l.push(vara([0, 0.3, -0.25], [0, 4.56, -0.25], 0.095, 0.065, "#a8794a", 9));
  for (const s of [-1, 1]) {
    l.push(vara([0, 4.5, -0.36], [s * 2.0, 4.72, -0.36], 0.062, 0.032, "#8a5d36"));
    for (const [z, b] of [[0.85, 0.2], [1.35, 0.3]] as const) l.push(vara([s * 0.04, 4.45, -0.22], [s * (ancho(-z / LARGO) * 1.02), borde(-z / LARGO), z], 0.014 + b * 0.002, 0.014, "#d8c39a", 4));
    l.push(vara([s * 1.7, 1.95, -0.6], [s * 0.9, borde(-0.2), 0.7], 0.012, 0.012, "#d8c39a", 4));
    // los dos remos de gobernar
    l.push(vara([s * 0.72, 1.5, 1.95], [s * 1.02, -0.32, 2.85], 0.038, 0.032, "#8a5d36"), caja(0.05, 0.62, 0.26, s * 1.02, -0.22, 2.84, "#a8713a"));
  }
  l.push(vara([0, 4.4, -0.3], [0, 1.86, -3.55], 0.013, 0.013, "#d8c39a", 4), vara([0, 4.4, -0.2], [0, 1.4, 3.05], 0.013, 0.013, "#d8c39a", 4));
  // la carga: cajas, tinajas y costales
  const y = cubierta(0);
  l.push(caja(0.46, 0.4, 0.46, -0.42, y + 0.2, -1.05, "#a87a45", 0.2), caja(0.36, 0.32, 0.4, 0.05, y + 0.16, -1.35, "#8f6336", -0.3), caja(0.32, 0.28, 0.32, -0.38, y + 0.54, -1.02, "#bd8f57", 0.5));
  const t = [[0, 0], [0.1, 0.02], [0.2, 0.2], [0.21, 0.34], [0.12, 0.5], [0.08, 0.58], [0.11, 0.64]].map(([a, b]) => new Vector2(a, b));
  for (const [x, z, k] of [[0.5, -0.85, 1], [0.6, -1.3, 0.85], [0.28, -0.62, 0.8]]) l.push(pinta(new LatheGeometry(t, 12).scale(k, k, k).translate(x, cubierta(z), z), "#b9653a"));
  for (const [x, z] of [[-0.55, 0.35], [-0.5, 0.75]]) l.push(pinta(new SphereGeometry(0.26, 10, 8).scale(1, 0.72, 0.9).translate(x, cubierta(z) + 0.14, z), "#cdb583"));
  // el farol de popa
  l.push(vara([0, 1.2, 2.72], [0, 1.98, 2.72], 0.028, 0.024, "#6d4327"), pinta(new CylinderGeometry(0.11, 0.13, 0.05, 8).translate(0, 1.98, 2.72), "#8c6a34"), pinta(new ConeGeometry(0.17, 0.14, 8).translate(0, 2.34, 2.72), "#8c6a34"));
  return junta(l);
}
/** Dónde va la luz del farol, desde el centro del barco. */
export const FAROL: V3 = [0, 2.14, 2.72];

export class Barco {
  readonly g = new Group();
  private cuerpo: Mesh[] = [];
  private vela: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private tira: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private toldo: Mesh<BufferGeometry, MeshStandardMaterial>;
  private cosas: { dispose(): void }[] = [];
  private t = 0;
  private hincha = 0.5;
  private tinte = new Color("#ffffff");
  /** Cuánto falta para que el toldo termine de abrirse (1) o de irse (0). */
  private abre = 0;
  constructor(donde: Group) {
    const tabla = tablones(), dura = new MeshStandardMaterial({ vertexColors: true, map: tabla, bumpMap: tabla, bumpScale: 1.4, roughness: 0.74, side: DoubleSide, envMapIntensity: 0.9 }), lisa = new MeshStandardMaterial({ vertexColors: true, roughness: 0.78, envMapIntensity: 0.85, side: DoubleSide });
    for (const [g, m] of [[casco(), dura], [maderas(), lisa]] as const) {
      const x = new Mesh(g, m);
      x.castShadow = x.receiveShadow = true;
      this.cuerpo.push(x);
      this.cosas.push(g, m);
      this.g.add(x);
    }
    const tela = pano("#f1e3c4", true), mv = new MeshStandardMaterial({ map: tela, side: DoubleSide, roughness: 0.92, emissive: "#ffffff", emissiveMap: tela, emissiveIntensity: 0.2, envMapIntensity: 0.8 });
    this.vela = new Mesh(new PlaneGeometry(1, 1, 16, 12), mv);
    this.vela.castShadow = true;
    const mt = new MeshStandardMaterial({ color: "#c2371f", side: DoubleSide, roughness: 0.8, emissive: "#5a1408", emissiveIntensity: 0.5 });
    this.tira = new Mesh(new PlaneGeometry(1, 1, 10, 1), mt);
    const rayas = lienzo(256, 64, (x) => { for (let i = 0; i < 8; i++) (x.fillStyle = i % 2 ? "#f0e0bd" : "#a9472b"), x.fillRect(i * 32, 0, 32, 64); }), mo = new MeshStandardMaterial({ map: rayas, side: DoubleSide, roughness: 0.9, emissive: "#ffffff", emissiveMap: rayas, emissiveIntensity: 0.12 });
    this.toldo = new Mesh(hoja(10, 4, (u, v) => [(u * 2 - 1) * 1.02, 2.2 - ((u * 2 - 1) ** 2) * 0.4, 0.55 + v * 1.55], () => "#ffffff", 0), mo);
    this.toldo.visible = false;
    for (const x of [this.vela, this.tira, this.toldo]) this.g.add(x), this.cosas.push(x.geometry, x.material);
    this.cosas.push(tabla, tela, rayas);
    donde.add(this.g);
  }
  /** `viento`: cuánto sopla (1 lo normal) · `gira`: cuánto se va de lado · `purpura`: la vela de Lidia. */
  mueve(dt: number, { viento = 1, gira = 0, purpura = false, toldo = false, quieto = false } = {}) {
    this.t += dt;
    const T = quieto ? 0 : this.t, p = this.vela.geometry.getAttribute("position") as BufferAttribute;
    this.hincha += (Math.min(1.5, 0.35 + viento * 0.6) - this.hincha) * Math.min(1, dt * 2.6);
    const h = this.hincha;
    for (let j = 0, i = 0; j <= 12; j++) for (let k = 0; k <= 16; k++, i++) {
      const u = (k / 16) * 2 - 1, v = j / 12, panza = Math.sin(Math.PI * Math.min(1, v * 0.96 + 0.03)) ** 0.75 * (1 - Math.abs(u) ** 2.6), aire = (Math.sin(T * 7.3 + u * 4 + v * 6) * 0.02 + Math.sin(T * 11.7 - u * 7) * 0.012) * (1.6 - h) * v;
      p.setXYZ(i, u * (1.93 - v * 0.2 - 0.08 * Math.sin(v * Math.PI)) + gira * panza * 0.16, 4.5 + 0.22 * Math.abs(u) - v * (2.72 - 0.16 * u * u), -0.4 - h * (0.95 * panza + 0.28 * v) + aire);
    }
    p.needsUpdate = true;
    this.vela.geometry.computeVertexNormals();
    this.tinte.lerp(D.set(purpura ? "#a765d8" : "#ffffff"), Math.min(1, dt * 3));
    this.vela.material.color.copy(this.tinte);
    this.vela.material.emissive.copy(this.tinte);
    const q = this.tira.geometry.getAttribute("position") as BufferAttribute;
    for (let k = 0; k <= 10; k++) { const a = k / 10, x = Math.sin(T * 6 - a * 5) * 0.16 * a + gira * 0.3 * a, y = 4.66 + Math.sin(T * 4.3 - a * 4) * 0.07 * a; q.setXYZ(k, x, y + 0.11 * (1 - a * 0.7), -0.25 - a * (0.7 + viento * 0.35)); q.setXYZ(k + 11, x, y - 0.11 * (1 - a * 0.7), -0.25 - a * (0.7 + viento * 0.35)); }
    q.needsUpdate = true;
    this.abre += ((toldo ? 1 : 0) - this.abre) * Math.min(1, dt * (toldo ? 5 : 14));
    this.toldo.visible = this.abre > 0.02;
    this.toldo.scale.set(1, 0.6 + 0.4 * this.abre, this.abre);
  }
  /** Para el naufragio: esconde lo que se abrió. */
  ver(si: boolean) {
    this.cuerpo.forEach((x) => (x.visible = si));
    this.vela.visible = this.tira.visible = si;
  }
  suelta() {
    this.cosas.forEach((x) => x.dispose());
  }
}

/** Una nave de lejos, entera en una sola forma: la que cruza por delante. */
export function naveEntera(vela: string): { g: BufferGeometry; m: Material } {
  const l = [casco(), maderas(), hoja(10, 8, (u, v) => { const x = u * 2 - 1; return [x * (1.93 - v * 0.2), 4.5 + 0.2 * Math.abs(x) - v * 2.7, -0.4 - (0.95 * Math.sin(Math.PI * v) ** 0.75 * (1 - Math.abs(x) ** 2.6) + 0.28 * v)]; }, (u) => (Math.floor(u * 8) % 2 ? vela : "#efe0c0"))];
  return { g: junta(l), m: new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: DoubleSide }) };
}
/** El bote de quien espera: un casco chico con dos remos. */
export function bote(): Mesh {
  const b = junta([casco().scale(0.56, 0.5, 0.42), hoja(12, 3, (u, v) => { const q = (u * 2 - 1) * 0.9; return [(v * 2 - 1) * ancho(q) * 0.5, borde(q) * 0.5 - 0.2, -q * LARGO * 0.41]; }, () => "#a87a45"), vara([-0.5, 0.36, 0.1], [-1.5, 0.02, 0.5], 0.03, 0.03, "#c29a63"), vara([0.5, 0.36, 0.1], [1.5, 0.02, 0.5], 0.03, 0.03, "#c29a63")]);
  const m = new Mesh(b, new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: DoubleSide }));
  return m;
}

// ---------------------------------------------------------------- lo que hay en el agua
const mojada = (_x: number, y: number) => (y < 0.16 ? "#2f3431" : y < 0.34 ? "#565247" : y < 1.1 ? "#8b806b" : "#b3a688");
/** Las cuatro rocas: cada una, tres piedras juntas. */
export function rocas(): BufferGeometry[] {
  return [0, 1, 2, 3].map((k) => {
    const az = azarConSemilla(300 + k * 17), l = [canto(11 + k * 7, 0.92, 2.1 + az() * 0.9)];
    for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.28 + az() * 1.4; l.push(canto(40 + k * 9 + i, 0.42 + az() * 0.3, 0.7 + az() * 0.9).translate(Math.cos(a) * 0.72, -0.05, Math.sin(a) * 0.72)); }
    return pinta(junta(l), mojada, 0.13);
  });
}
/** Un madero con sus cabos, o un barril con dos tablas. */
export function maderos(): BufferGeometry[] {
  return [
    junta([vara([-1.25, 0, 0], [1.25, 0.05, 0.1], 0.2, 0.16, "#6e4a2c", 9), vara([0.5, 0.05, 0], [0.95, 0.62, -0.25], 0.07, 0.04, "#7d5735"), vara([-0.35, -0.21, 0], [-0.35, 0.23, 0], 0.22, 0.22, "#d8c39a", 9)]),
    junta([pinta(new CylinderGeometry(0.34, 0.34, 0.9, 12).rotateZ(Math.PI / 2), "#9a683a"), ...[-0.3, 0, 0.3].map((x) => pinta(new CylinderGeometry(0.36, 0.36, 0.06, 12).rotateZ(Math.PI / 2).translate(x, 0, 0), "#4d4a46")), caja(1.5, 0.07, 0.24, 0.5, -0.02, 0.62, "#a87a45", 0.5), caja(1.2, 0.07, 0.2, -0.7, 0, -0.5, "#8f6336", -0.3)]),
  ];
}
/** El cuenco de barro donde flota cada luz. */
export const cuenco = () => pinta(new LatheGeometry([[0, -0.1], [0.2, -0.08], [0.34, 0.06], [0.37, 0.16], [0.31, 0.15], [0.24, 0.06], [0, 0.03]].map(([a, b]) => new Vector2(a, b)), 14), "#c0703f");

/** Un delfín que salta: el lomo oscuro y la panza clara. */
export function delfin(): BufferGeometry {
  const cuerpo = hoja(14, 18, (u, v) => {
    const a = v * Math.PI * 2, z = -1.15 + 2.25 * u, r = 0.34 * Math.sin(Math.PI * Math.min(1, u ** 0.7 * 0.985 + 0.015)) ** 0.8 * (u < 0.13 ? 0.45 + u * 4.2 : 1);
    return [Math.cos(a) * r * 0.82, Math.sin(a) * r - 0.17 * z * z, z];
  }, (_u, v) => (Math.sin(v * Math.PI * 2) < -0.25 ? "#dfe9ea" : "#4f6b7c"), 0.03);
  const aleta = (x: number, y: number, z: number, h: number, rx: number, rz: number) => pinta(new ConeGeometry(0.15, h, 5).scale(0.34, 1, 1).rotateX(rx).rotateZ(rz).translate(x, y, z), "#425b6b");
  return junta([cuerpo, aleta(0, 0.34, 0.08, 0.42, 0.55, 0), aleta(-0.28, -0.14, -0.3, 0.42, 1.0, 1.9), aleta(0.28, -0.14, -0.3, 0.42, 1.0, -1.9), pinta(new ConeGeometry(0.24, 0.44, 5).scale(1.5, 1, 0.22).rotateX(Math.PI / 2 + 0.5).translate(0, -0.27, 1.22), "#425b6b")]);
}

/** Tablas que saltan, caen al agua y se quedan flotando: de un golpe, de un madero o del barco entero. */
export class Tablas {
  private m: InstancedMesh;
  private p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; eje: Vector3; a: number; va: number; t: number; w: number; l: number; flota: boolean }[] = [];
  private sigue = 0;
  activas = false;
  constructor(donde: Group, private a: Ambiente, private n = 70) {
    this.m = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ roughness: 0.82 }), n);
    this.m.frustumCulled = false;
    this.m.castShadow = true;
    for (let i = 0; i < n; i++) this.p.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, eje: new Vector3(0, 1, 0), a: 0, va: 0, t: 0, w: 0, l: 0, flota: false }), this.m.setMatrixAt(i, NADA), this.m.setColorAt(i, C.set("#fff"));
    donde.add(this.m);
  }
  salta(x: number, y: number, z: number, cuantas: number, { fuerza = 1, ancho = 0.5, tam = 1, dura = 3, colores = ["#93603a", "#b78753", "#9a3a20", "#6d4327"] } = {}) {
    for (let k = 0; k < cuantas; k++) {
      const i = this.sigue, p = this.p[i];
      this.sigue = (this.sigue + 1) % this.n;
      Object.assign(p, { x: x + azar(-ancho, ancho), y: y + azar(0, 0.5), z: z + azar(-ancho, ancho), vx: azar(-3, 3) * fuerza, vy: azar(2.4, 6.5) * fuerza, vz: azar(-3, 3) * fuerza, a: azar(0, 6), va: azar(-9, 9), t: dura * azar(0.75, 1.25), w: azar(0.1, 0.24) * tam, l: azar(0.5, 1.3) * tam, flota: false });
      p.eje.set(azar(-1, 1), azar(-1, 1), azar(-1, 1)).normalize();
      this.m.setColorAt(i, C.set(colores[Math.floor(Math.random() * colores.length)]).multiplyScalar(azar(0.75, 1.15)));
    }
    this.m.instanceColor!.needsUpdate = true;
    this.activas = true;
  }
  /** Las quita todas de una vez. */
  limpia() {
    this.p.forEach((p, i) => ((p.t = 0), this.m.setMatrixAt(i, NADA)));
    this.m.instanceMatrix.needsUpdate = true;
  }
  avanza(dt: number) {
    if (!this.activas) return;
    this.activas = false;
    this.p.forEach((p, i) => {
      if (p.t <= 0) return;
      p.t -= dt;
      this.activas = true;
      if (p.t <= 0) return this.m.setMatrixAt(i, NADA);
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      const mar = this.a.altura(p.x, p.z);
      if (!p.flota) {
        p.vy -= 15 * dt;
        p.y += p.vy * dt;
        p.a += p.va * dt;
        if (p.y < mar && p.vy < 0) (p.flota = true), (p.vx *= 0.25), (p.vz *= 0.25), p.eje.set(p.eje.x * 0.14, 1, p.eje.z * 0.14).normalize();
      } else (p.y += (mar + 0.03 - p.y) * Math.min(1, dt * 7)), (p.a += p.va * dt * 0.05), (p.vx *= 1 - dt * 0.5), (p.vz *= 1 - dt * 0.5);
      const s = Math.min(1, p.t * 2);
      this.m.setMatrixAt(i, M.compose(P.set(p.x, p.y, p.z), Q.setFromAxisAngle(p.eje, p.a), S.set(p.l * s, 0.055 * s, p.w * s)));
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
  suelta() {
    this.m.geometry.dispose();
    (this.m.material as Material).dispose();
    this.m.dispose();
  }
}
