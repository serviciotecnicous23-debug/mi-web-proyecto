/**
 * La tierra de «Los viajes de Pablo»: la ruta con sus curvas, las islas que pasan a los lados y la costa adonde se llega, con sus
 * ciudades tierra adentro. Cada casa tiene su ventana, y se enciende sola. No sabe de reglas.
 */
import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, ExtrudeGeometry, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Path, PlaneGeometry, Quaternion, Shape, Vector3, type Group, type Material,
} from "three";
import { azarConSemilla } from "@shared/mesa";
import type { Tramo } from "@shared/arcade/viajes-puertos";
import { Plantas, type Fotos, type Sembrada } from "./campo3d";
import { caja, junta, pinta } from "./viajes-barco";
import { conAire, orillaDe, type Ambiente } from "./viajes-mar";

const C = new Color(), D = new Color(), M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), E = new Vector3(), Y = new Vector3(0, 1, 0);
const sube = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const H = (i: number, j: number) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
function ruido(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v;
}
const monte = (x: number, y: number) => ruido(x, y) * 0.55 + ruido(x * 2.1 + 7, y * 2.1) * 0.3 + ruido(x * 4.3, y * 4.3 + 3) * 0.15;

// ---------------------------------------------------------------- la ruta
/** Una ruta con curvas suaves que termina derecho, en el centro del mundo: la costa queda siempre en el mismo sitio. */
export class Ruta {
  private t: Float32Array;
  constructor(readonly largo: number, semilla: number) {
    const az = azarConSemilla(semilla), f = az() * 6, g = az() * 6, n = Math.ceil(largo) + 62;
    this.t = new Float32Array(n * 3);
    let x = 0, z = 0;
    // de adelante hacia atrás: del muelle a 60 más allá de la salida
    for (let i = 0; i < n; i++) {
      const s = largo - i, h = (0.19 * Math.sin(s / 56 + f) + 0.1 * Math.sin(s / 30 + g)) * sube(20, 120, i);
      this.t.set([x, z, h], i * 3);
      x -= Math.sin(h);
      z += Math.cos(h);
    }
  }
  /** Hacia dónde va la ruta en `s` (0: de frente a la costa; positivo: a la derecha). */
  rumbo(s: number) {
    return this.lugar(s, 0).h;
  }
  lugar(s: number, u: number): { x: number; z: number; h: number } {
    const q = this.largo - s;
    if (q <= 0) return { x: u, z: q, h: 0 };
    const i = Math.min(this.t.length / 3 - 2, Math.floor(q)), k = Math.min(1, q - i), t = this.t, o = i * 3, h = t[o + 2] + (t[o + 5] - t[o + 2]) * k;
    return { x: t[o] + (t[o + 3] - t[o]) * k + Math.cos(h) * u, z: t[o + 1] + (t[o + 4] - t[o + 1]) * k + Math.sin(h) * u, h };
  }
}

// ---------------------------------------------------------------- las casas
/** Con las caras bien marcadas, como piedra cortada. */
const facetas = (g: BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); n.setIndex(Array.from({ length: n.getAttribute("position").count }, (_, i) => i)); return n; };
/** Una ventana: la que se enciende. La marca es su `uv`, que se sale de lo normal. */
function ventana(w: number, h: number, x: number, y: number, z: number, giro = 0) {
  const g = pinta(new PlaneGeometry(w, h).rotateY(giro).translate(x, y, z), "#171009", 0), uv = g.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 9, 9);
  return g;
}
const marco = (w: number, h: number, x: number, y: number, z: number, c = "#8a6a45") => [caja(w + 0.1, 0.06, 0.07, x, y - h / 2 - 0.02, z, c), caja(w + 0.1, 0.06, 0.07, x, y + h / 2 + 0.02, z, c)];
const MURO = (x: number, y: number) => (y < 0.16 ? "#a8977b" : (Math.floor(y * 5) + Math.floor(x * 3 + (Math.floor(y * 5) % 2) * 0.5)) % 5 === 0 ? "#dccdb0" : "#eadfc8");
const azotea = (w: number, d: number, y: number, c = "#d9c7a4") => [caja(w, 0.05, d, 0, y, 0, "#bfa67c"), ...[-1, 1].flatMap((s) => [caja(w + 0.08, 0.24, 0.1, 0, y + 0.1, (s * d) / 2, c), caja(0.1, 0.24, d + 0.08, (s * w) / 2, y + 0.1, 0, c)])];
const cuerpo = (w: number, alto: number, d: number) => pinta(new BoxGeometry(w, alto + 1.6, d, 3, 6, 3).translate(0, (alto - 1.6) / 2, 0), MURO, 0.05);
const puerta = (x: number, z: number) => [caja(0.46, 0.86, 0.05, x, 0.43, z, "#5a3820"), caja(0.58, 0.09, 0.12, x, 0.9, z, "#8a6a45")];
function casaPlana() {
  return junta([cuerpo(1.7, 1.46, 1.6), ...azotea(1.7, 1.6, 1.47), ...puerta(-0.38, 0.81), ventana(0.34, 0.4, 0.4, 0.84, 0.815), ...marco(0.34, 0.4, 0.4, 0.84, 0.81), ventana(0.3, 0.36, 0.865, 0.86, 0.1, Math.PI / 2), ventana(0.3, 0.36, -0.865, 0.86, 0.1, -Math.PI / 2),
    ...[-0.6, -0.2, 0.2, 0.6].map((x) => caja(0.1, 0.1, 0.16, x, 1.26, 0.84, "#7a5634")), ...[0, 1, 2, 3, 4].map((i) => caja(0.34, 0.28 * (i + 1), 0.24, 1.02, 0.14 * (i + 1), 0.62 - i * 0.24, "#cdbb98"))]);
}
function casaAlta() {
  const v = [0.42, -0.42].flatMap((x) => [ventana(0.3, 0.42, x, 1.86, 0.765), ...marco(0.3, 0.42, x, 1.86, 0.76)]);
  return junta([cuerpo(1.6, 2.5, 1.5), ...azotea(1.6, 1.5, 2.51), ...puerta(0.34, 0.76), ventana(0.3, 0.36, -0.36, 0.84, 0.765), ...marco(0.3, 0.36, -0.36, 0.84, 0.76), ...v, ventana(0.3, 0.4, 0.815, 1.8, 0, Math.PI / 2), ventana(0.3, 0.4, -0.815, 1.8, 0, -Math.PI / 2),
    ...[0, 1, 2, 3].map((i) => pinta(new BoxGeometry(0.24, 0.03, 0.62).rotateX(0.5).translate(-0.02 + i * 0.24, 1.14, 1.02), i % 2 ? "#eadbb8" : "#a8432a", 0.03)), caja(0.8, 0.62, 0.72, -0.3, 2.84, -0.3, "#e6d8bb"), caja(0.9, 0.07, 0.82, -0.3, 3.16, -0.3, "#c9b48c"), ventana(0.24, 0.28, -0.3, 2.86, 0.065)]);
}
const tejado = (w: number, d: number, y: number, alto = 0.66, c = "#b75a38") => pinta(facetas(new ConeGeometry(Math.SQRT1_2, 1, 4, 5).rotateY(Math.PI / 4).scale(w, alto, d).translate(0, y + alto / 2, 0)), (x, yy, z) => (Math.floor((x + z) * 9) % 2 ? c : "#a34c2e"), 0.1);
function casaTeja() {
  return junta([cuerpo(1.7, 1.4, 1.5), tejado(2.06, 1.86, 1.38), caja(2.0, 0.07, 1.8, 0, 1.38, 0, "#8a5a34"), ...puerta(0.36, 0.76), ventana(0.34, 0.42, -0.36, 0.84, 0.765), ...marco(0.34, 0.42, -0.36, 0.84, 0.76), ventana(0.3, 0.38, 0.865, 0.84, 0, Math.PI / 2), ventana(0.3, 0.38, -0.865, 0.84, 0, -Math.PI / 2)]);
}
// ---------------------------------------------------------------- lo que distingue a una ciudad
const col = (x: number, z: number, y0: number, h: number, r = 0.16, c = "#efe6d2") => [pinta(new CylinderGeometry(r * 0.84, r, h, 10).translate(x, y0 + h / 2, z), c, 0.03), caja(r * 2.5, 0.1, r * 2.5, x, y0 + h + 0.03, z, c), caja(r * 2.5, 0.1, r * 2.5, x, y0 + 0.03, z, c)];
function templo() {
  const l = [caja(6.6, 2.2, 8.6, 0, -0.9, 0, "#cfc2a6"), caja(6.1, 0.24, 8.1, 0, 0.3, 0, "#ddd2b8"), caja(5.7, 0.24, 7.7, 0, 0.52, 0, "#e8dec8"), caja(3.5, 2.5, 5.4, 0, 1.85, 0, "#e3d8c0"), ventana(0.9, 1.7, 0, 1.5, 2.715)];
  for (let i = 0; i < 6; i++) for (const z of [-3.5, 3.5]) l.push(...col(-2.5 + i, z, 0.62, 2.5));
  for (let i = 1; i < 7; i++) for (const x of [-2.5, 2.5]) l.push(...col(x, -3.5 + i, 0.62, 2.5));
  const s = new Shape([[-2.9, 0], [2.9, 0], [0, 1.15]].map(([x, y]) => ({ x, y })) as never), g = facetas(new ExtrudeGeometry(s, { depth: 7.7, bevelEnabled: false }).translate(0, 3.56, -3.85));
  l.push(caja(5.7, 0.34, 7.6, 0, 3.4, 0, "#efe6d2"), pinta(g, (_x, y) => (y > 3.7 ? "#c08a5c" : "#e9dfc9"), 0.05));
  return junta(l);
}
function arcos() {
  const s = new Shape(), n = 9, w = 2.3;
  s.moveTo((-n * w) / 2, -2.4).lineTo((n * w) / 2, -2.4).lineTo((n * w) / 2, 4.7).lineTo((-n * w) / 2, 4.7);
  for (let i = 0; i < n; i++) for (const [y0, y1, r] of [[-2.4, 1.3, 0.76], [2.7, 3.45, 0.62]] as const) {
    const h = new Path(), x = (i - (n - 1) / 2) * w;
    h.moveTo(x - r, y0 + 0.001).lineTo(x - r, y1).absarc(x, y1, r, Math.PI, 0, true).lineTo(x + r, y0 + 0.001);
    s.holes.push(h);
  }
  return junta([pinta(facetas(new ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false, curveSegments: 7 }).translate(0, 0, -0.45)), (x, y) => ((Math.floor(y * 3) + Math.floor(x * 2)) % 3 ? "#d2b68c" : "#c2a377"), 0.07), caja(n * w, 0.14, 1.1, 0, 2.3, 0, "#dcc49c"), caja(n * w, 0.2, 1.16, 0, 4.76, 0, "#dcc49c")]);
}
function torre() {
  return junta([caja(2.5, 4.6, 2.5, 0, 0.7, 0, "#e2d6ba"), caja(2.8, 0.2, 2.8, 0, 3.06, 0, "#c9b48c"), pinta(new CylinderGeometry(0.78, 0.92, 2.4, 8).translate(0, 4.3, 0), "#eadfc6", 0.05), caja(1.9, 0.16, 1.9, 0, 5.5, 0, "#c9b48c"), ...[0, 1, 2, 3].map((i) => caja(0.13, 0.8, 0.13, Math.cos(i * 1.571 + 0.785) * 0.7, 5.95, Math.sin(i * 1.571 + 0.785) * 0.7, "#8a6a45")), tejado(1.8, 1.8, 6.35, 0.6), ventana(0.5, 0.8, 0, 1.9, 1.26), ventana(0.34, 0.5, 0, 4.4, 0.93),
    ...[0, 1, 2, 3].map((i) => ventana(0.62, 0.56, Math.sin(i * 1.571) * 0.34, 5.92, Math.cos(i * 1.571) * 0.34, i * 1.571))]);
}
/** El templo de Jerusalén: blanco, con su oro arriba y los atrios delante. */
function santuario() {
  const l = [caja(11.4, 4, 13, 0, -1.7, 0, "#d9ccb0"), caja(2.9, 5.2, 4.6, 0, 2.9, -2.6, "#f4ecda"), caja(4.9, 5.0, 1.1, 0, 2.8, 0.1, "#f7f0e0"), caja(5.1, 0.2, 1.3, 0, 5.3, 0.1, "#dca63c"), caja(3.1, 0.2, 4.8, 0, 5.5, -2.6, "#dca63c"), caja(1.5, 3.0, 0.1, 0, 1.9, 0.68, "#d8a63e"), ventana(1.1, 2.5, 0, 1.75, 0.74), ...[0, 1, 2, 3, 4].map((i) => caja(3.4 - i * 0.16, 0.14, 0.34, 0, 0.37 + i * 0.07, 2.3 - i * 0.32, "#e6dbc4"))];
  for (const x of [-1.6, 1.6]) for (const z of [0.78]) l.push(...col(x, z, 0.3, 4.3, 0.2, "#e9c069"));
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) l.push(...col(s * 5.2, -5.6 + i * 1.4, 0.3, 1.6, 0.13));
  for (const s of [-1, 1]) l.push(caja(1.0, 0.16, 12.6, s * 5.2, 2.05, 0, "#b75a38"));
  for (let i = 0; i < 6; i++) l.push(caja(0.34, 0.36, 0.34, -2.1 + i * 0.84, 5.56, 0.1, "#dca63c"));
  return junta(l);
}
function muralla() {
  const l = [caja(20, 3.6, 0.9, 0, 0.5, 0, "#cdb78d"), caja(2.9, 4.6, 1.5, 0, 0.9, 0, "#d9c49b"), ventana(1.25, 1.7, 0, 0.95, 0.77)];
  for (let i = 0; i < 18; i++) if (Math.abs(i - 8.5) > 1.2) l.push(caja(0.62, 0.42, 0.92, -9.5 + i * 1.12, 2.5, 0, "#d9c49b"));
  for (const x of [-10, -5, 5, 10]) l.push(caja(1.6, 4.5, 1.6, x, 0.9, 0, "#d3be94"), ...[-0.55, 0.55].flatMap((a) => [-0.55, 0.55].map((b) => caja(0.42, 0.4, 0.42, x + a, 3.34, b, "#d9c49b"))), ventana(0.3, 0.6, x, 1.9, 0.82));
  return junta(l);
}
const FORMAS = { plana: casaPlana, alta: casaAlta, teja: casaTeja, templo, arcos, torre, santuario, muralla };
type Forma = keyof typeof FORMAS;
/** Cómo son las casas de cada ciudad y lo que se ve de lejos. */
const CARA: Record<string, [casas: "oriente" | "griega" | "mezcla", ...senas: Forma[]]> = {
  salamina: ["griega", "templo"], pafos: ["griega", "templo"], perge: ["griega", "torre"], "antioquia-pisidia": ["griega", "arcos"], iconio: ["mezcla"], listra: ["mezcla", "templo"], derbe: ["oriente"], antioquia: ["mezcla", "templo", "arcos"], filipos: ["griega", "templo"],
  tesalonica: ["griega", "torre"], berea: ["griega"], atenas: ["griega", "templo"], corinto: ["griega", "templo"], efeso: ["griega", "templo"], colosas: ["mezcla"], laodicea: ["griega", "arcos"], mileto: ["griega", "templo"], tiro: ["oriente", "torre"], tolemaida: ["oriente", "torre"],
  cesarea: ["mezcla", "torre", "arcos"], jerusalen: ["oriente", "santuario", "muralla"], mira: ["griega", "templo"], "buenos-puertos": ["oriente"], lasea: ["oriente", "torre"], malta: ["oriente", "torre"], puteoli: ["griega", "torre"], foro: ["griega"], tabernas: ["griega", "arcos"], roma: ["griega", "templo", "arcos"],
};
/** Las islas y las tierras que se ven por el camino, como las nombra el viaje: en qué parte de la ruta y de qué lado (Hechos 16, 20, 21, 27 y 28). */
export const VISTAS: Record<string, [nombre: string, donde: number, lado: 1 | -1][]> = {
  salamina: [["Chipre", 0.68, 1]], antioquia: [["Cilicia", 0.32, -1], ["Chipre", 0.58, 1]], filipos: [["Samotracia", 0.46, 1]], atenas: [["Eubea", 0.5, 1]], efeso: [["Samos", 0.72, 1]], mileto: [["Mitilene", 0.22, 1], ["Quío", 0.46, 1], ["Samos", 0.7, 1]],
  tiro: [["Cos", 0.16, 1], ["Rodas", 0.35, 1], ["Pátara", 0.5, -1], ["Chipre", 0.72, -1]], cesarea: [["Monte Carmelo", 0.42, -1]], mira: [["Sidón", 0.2, 1], ["Chipre", 0.42, -1], ["Panfilia", 0.7, 1]], "buenos-puertos": [["Gnido", 0.3, 1], ["Salmón", 0.66, 1]],
  malta: [["Clauda", 0.16, 1]], puteoli: [["Siracusa", 0.32, -1], ["Regio", 0.6, 1]], perge: [["Panfilia", 0.66, 1]],
};

// ---------------------------------------------------------------- el paraje de un tramo
export type Pueblo = { id: string; x: number; d: number; ancho: number; fondo: number; casas: Vector3[]; cima: Vector3 };
type Puesta = { f: Forma; x: number; y: number; z: number; giro: number; k: number; tinte: number; luz: number; pueblo: number; i: number };
/** Cuánto mide el agua entre el barco ya atracado y la orilla. */
export const ORILLA = 13;
const TIERRA = ["#dcc48d", "#9aa35c", "#7c8f4c", "#b59c64", "#8f8069"].map((x) => new Color(x));

export class Paraje {
  readonly pueblos: Pueblo[] = [];
  /** Las islas: dónde están, qué tan grandes son, cuánto suben y cómo se llaman. */
  readonly islas: { x: number; z: number; r: number; alto: number; nombre: string; s: number }[] = [];
  private largoTierra = 0;
  private cosas: { dispose(): void }[] = [];
  private mallas: Mesh[] = [];
  private plantas: Plantas;
  private casas: InstancedMesh[] = [];
  private donde: { im: InstancedMesh; j: number }[][] = [];
  private va: { a: InstancedBufferAttribute; j: number; quiere: number }[] = [];
  constructor(private mundo: Group, private a: Ambiente, fotos: Fotos, readonly t: Tramo, readonly ruta: Ruta, semilla: number, quieto = false) {
    const az = azarConSemilla(semilla), puestas: Puesta[] = [], siembra: Sembrada[] = [];
    this.traza();
    this.levanta(az, puestas, siembra);
    this.reparte(az, puestas, siembra);
    this.construye(puestas);
    this.plantas = new Plantas(mundo, fotos, siembra, quieto);
    mundo.children.forEach((m) => { const q = (m as InstancedMesh).material as Material | undefined; if ((m as InstancedMesh).isInstancedMesh && q?.customProgramCacheKey() === "planta") conAire(q, a); });
    void fotos.listas().then(() => this.plantas.otraVez());
  }
  private malla(g: BufferGeometry, m: Material, sombra = false) {
    const x = new Mesh(g, m);
    x.frustumCulled = false;
    x.receiveShadow = true;
    x.castShadow = sombra;
    this.mundo.add(x);
    this.mallas.push(x);
    this.cosas.push(g, m);
    return x;
  }
  /** Dónde va cada ciudad: una detrás de otra, tierra adentro, cada una en la falda de su monte. */
  private traza() {
    let d = 7;
    this.t.pueblos.forEach(([id, n], k) => {
      const ancho = Math.min(8.2, Math.sqrt(n) * 1.02 + 2.2), fondo = Math.max(7.5, (n * 7) / (2 * ancho)), sena = (CARA[id] ?? ["mezcla"]).length > 1 ? 7 : 2;
      this.pueblos.push({ id, x: k ? (k % 2 ? 1 : -1) * 8 : 0, d: d + fondo / 2, ancho, fondo, casas: [], cima: new Vector3() });
      d += fondo + sena + 21;
    });
    this.largoTierra = d + 34;
  }
  private camino(d: number) {
    const l = this.pueblos;
    if (d <= l[0].d) return l[0].x * sube(0, l[0].d, d);
    for (let i = 1; i < l.length; i++) if (d <= l[i].d) return l[i - 1].x + (l[i].x - l[i - 1].x) * sube(l[i - 1].d + l[i - 1].fondo * 0.5, l[i].d - l[i].fondo * 0.5, d);
    return l[l.length - 1].x;
  }
  /** Lo alto de la tierra a `d` de la línea de la costa. */
  alto(x: number, d: number): number {
    const o = orillaDe(x, d);
    if (o < 0) return Math.max(-3.5, o * 0.28);
    const lejos = Math.abs(x - this.camino(d)), ladera = sube(9, 46, lejos), fin = this.pueblos[this.pueblos.length - 1];
    let y = Math.min(1, o * 0.17) + sube(4, 60, o) * 1.6 + monte(x * 0.045 + 3, d * 0.045) ** 1.5 * 22 * ladera * sube(3, 26, o) + (monte(x * 0.13, d * 0.13) - 0.4) * 1.3 * sube(3, 14, o) * sube(3, 10, lejos);
    y += sube(fin.d + fin.fondo * 0.5 + 9, this.largoTierra, d) * (9 + monte(x * 0.05, d * 0.06) * 14);
    for (const p of this.pueblos) {
      const q = (x - p.x) / (p.ancho * 1.25), c = (d - (p.d + p.fondo * 0.62)) / (p.fondo * 0.62 + 2), h = 2.6 + p.fondo * 0.36, b = h * 1.22 * Math.exp(-q * q * 0.72) * Math.exp(-(Math.min(0, c) ** 2) * 1.25 - (Math.max(0, c - 0.45) * 1.3) ** 2);
      y += Math.min(b, h);
    }
    return y;
  }
  private levanta(az: () => number, puestas: Puesta[], siembra: Sembrada[]) {
    // la tierra
    const nx = 54, paso = 2.1, nd = Math.ceil((this.largoTierra + 12) / paso), p: number[] = [], ix: number[] = [], c: number[] = [];
    for (let j = 0; j <= nd; j++) for (let i = 0; i <= nx; i++) {
      const q = (i / nx) * 2 - 1, x = Math.sign(q) * (Math.abs(q) * 24 + Math.abs(q) ** 2.6 * 62), d = j * paso - 12;
      p.push(x, this.alto(x, d), -ORILLA - d);
      if (i < nx && j < nd) { const o = j * (nx + 1) + i; ix.push(o, o + 1, o + nx + 1, o + 1, o + nx + 2, o + nx + 1); }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    const n = g.getAttribute("normal");
    for (let i = 0; i < p.length / 3; i++) {
      const x = p[i * 3], y = p[i * 3 + 1], d = -ORILLA - p[i * 3 + 2];
      this.tono(x, y, d, n.getY(i), y < 0 ? 0 : orillaDe(x, d));
      C.lerp(D.set("#dcc79a"), sube(1.5, 0.5, Math.abs(x - this.camino(d))) * 0.8 * sube(1, 4, d));
      c.push(C.r, C.g, C.b);
    }
    g.setAttribute("color", new BufferAttribute(new Float32Array(c), 3));
    this.malla(g, conAire(new MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.9 }), this.a, 0.28));
    // las ciudades: por filas, subiendo la falda, con una calle en medio
    this.pueblos.forEach((q, k) => {
      const [, casas] = this.t.pueblos[k], [estilo, ...senas] = CARA[q.id] ?? ["mezcla"], filas = Math.max(2, Math.round(Math.sqrt((casas * q.fondo) / (2 * q.ancho)) * 0.98)), l: { x: number; d: number }[] = [];
      for (let f = 0, quedan = casas; f < filas; f++) {
        const cuantas = Math.round(quedan / (filas - f));
        quedan -= cuantas;
        for (let i = 0; i < cuantas; i++) {
          const u = cuantas === 1 ? 0 : ((i + 0.5) / cuantas) * 2 - 1;
          l.push({ x: q.x + u * (q.ancho - 0.9) + Math.sign(u || 1) * 0.55 + (az() - 0.5) * 0.5, d: q.d - q.fondo / 2 + ((f + 0.5) / filas) * q.fondo + (az() - 0.5) * 0.5 });
        }
      }
      // se encienden de abajo hacia arriba
      l.sort((m, o) => m.d - o.d + (Math.abs(m.x - q.x) - Math.abs(o.x - q.x)) * 0.12).forEach(({ x, d }, i) => {
        const y = this.alto(x, d + 0.5), r = az(), f: Forma = estilo === "oriente" ? (r < 0.66 ? "plana" : "alta") : estilo === "griega" ? (r < 0.72 ? "teja" : r < 0.88 ? "alta" : "plana") : r < 0.4 ? "teja" : r < 0.78 ? "plana" : "alta", e = 0.9 + az() * 0.22;
        puestas.push({ f, x, y, z: -ORILLA - d, giro: (az() - 0.5) * 0.7 - (x - q.x) * 0.035, k: e, tinte: az(), luz: 0, pueblo: k, i });
        q.casas.push(new Vector3(x, y + (f === "alta" ? 1.7 : 0.95) * e, -ORILLA - d + 0.8 * e));
      });
      const atras = q.d + q.fondo / 2 + 4.6;
      q.cima.set(q.x, this.alto(q.x, atras) + 3.5, -ORILLA - atras);
      senas.forEach((f, i) => {
        const x = f === "arcos" ? q.x + (i ? 13 : 12) * (k % 2 ? -1 : 1) : q.x + (f === "torre" ? (k ? 0 : -q.ancho - 3.4) : 0), d = f === "muralla" ? q.d - q.fondo / 2 - 1.9 : f === "arcos" ? q.d + q.fondo * 0.2 : f === "torre" && !k ? 3.4 : atras + (f === "santuario" ? 1.6 : 0);
        puestas.push({ f, x, y: this.alto(x, d) + (f === "templo" || f === "santuario" ? 0.3 : 0), z: -ORILLA - d, giro: f === "arcos" ? (k % 2 ? 0.5 : -0.5) : 0, k: f === "templo" ? 0.92 : 1, tinte: 0.9, luz: f === "torre" ? 0.6 : 0, pueblo: k, i: -1 });
      });
    });
    // el muelle, a la derecha del barco
    const m = [caja(1.9, 0.14, 15.5, 2.75, 0.72, -7.6, "#a97c4c")];
    for (let i = 0; i < 31; i++) m.push(caja(1.96, 0.05, 0.42, 2.75, 0.81, 0.02 - i * 0.5, i % 3 ? "#b98b58" : "#9c7143", (az() - 0.5) * 0.04));
    for (let i = 0; i < 8; i++) for (const x of [1.95, 3.55]) m.push(pinta(new CylinderGeometry(0.11, 0.13, 2.6, 7).translate(x, 0, 0 - i * 2.1), "#6b4a2d"));
    for (const [x, z] of [[3.2, -3.2], [3.3, -6.8], [2.3, -10.2]]) m.push(caja(0.5, 0.44, 0.5, x, 1.05, z, "#a87a45", 0.3), caja(0.36, 0.32, 0.36, x - 0.42, 1, z + 0.35, "#8f6336", 0.8));
    this.malla(junta(m), conAire(new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), this.a), true);
    // los árboles
    const arbol = (tries: number, pon: () => [number, number]) => { for (let i = 0; i < tries; i++) {
      const [x, d] = pon(), o = orillaDe(x, d), y = this.alto(x, d);
      if (o < 2.2 || this.pueblos.some((q) => Math.abs(x - q.x) < q.ancho + 1.2 && d > q.d - q.fondo / 2 - 1 && d < q.d + q.fondo / 2 + 9) || Math.abs(x - this.camino(d)) < 1.8) continue;
      const r = az(), n = o < 9 && r < 0.55 ? "palma" : r < 0.45 ? "olivo" : r < 0.78 ? "cipres" : r < 0.9 ? "higuera" : "retama";
      siembra.push({ n, x, z: -ORILLA - d, y: y - 0.12, alto: n === "cipres" ? 3 + az() * 1.8 : n === "palma" ? 3.4 + az() * 1.4 : n === "retama" ? 1 + az() * 0.5 : 2 + az() * 1.1, espejo: az() < 0.5, gris: 0.78 + az() * 0.25 });
    } };
    arbol(70, () => [(az() * 2 - 1) * 30, 1 + az() * this.largoTierra * 0.9]);
    for (const q of this.pueblos) arbol(16, () => [q.x + (az() < 0.5 ? -1 : 1) * (q.ancho + 1.4 + az() * 5), q.d + (az() - 0.5) * (q.fondo + 8)]);
  }
  /** El color de la tierra según su altura y lo empinada que es. */
  private tono(x: number, y: number, d: number, plano: number, orilla: number) {
    const m = monte(x * 0.09 + 11, d * 0.09);
    C.copy(TIERRA[1]).lerp(TIERRA[2], sube(0.3, 0.62, m)).lerp(TIERRA[3], sube(0.52, 0.8, monte(x * 0.05, d * 0.05 + 9)));
    C.lerp(TIERRA[4], sube(0.82, 0.6, plano) * 0.85).lerp(TIERRA[0], sube(5.2, 1.6, orilla));
    return C.multiplyScalar(0.86 + 0.28 * ruido(x * 0.7, y + d * 0.7));
  }
  /** Las islas de los lados: las que tienen nombre y unos islotes. */
  private reparte(az: () => number, puestas: Puesta[], siembra: Sembrada[]) {
    const { ruta } = this, L = ruta.largo, p: number[] = [], ix: number[] = [], c: number[] = [];
    const pone = (nombre: string, s: number, lado: number, r: number, alto: number, lejos: number) => {
      const o = ruta.lugar(s, lado * (r + lejos)), a = az() * 6, b = az() * 6, cima = az() * 6, base = p.length / 3, R = 13, T = 32, en = (k: number, g: number) => {
        const q = (k / R) * 1.16, x = Math.cos(g) * q * r, z = Math.sin(g) * q * r, rim = 1 + 0.13 * Math.sin(2 * g + a) + 0.07 * Math.sin(3 * g + b), f = 1 - (q / rim) ** 2;
        return [o.x + x, f > 0 ? alto * f ** 1.05 * (0.2 + 1.5 * monte((o.x + x) * (2.3 / r) + cima, (o.z + z) * (2.3 / r)) ** 1.25) + Math.min(0.6, f * 2) : f * 5, o.z + z, f] as const;
      };
      for (let k = 0; k <= R; k++) for (let i = 0; i < T; i++) {
        const [x, y, z, f] = en(k, (i / T) * Math.PI * 2);
        p.push(x, y, z);
        this.tono(x, y, z, 1 - sube(0.34, 0.9, y / alto) * 0.5 * monte(x * 0.5, z * 0.5) * 1.7, f * r * 1.5);
        c.push(C.r, C.g, C.b);
        if (k < R) { const q = base + k * T + i, w = base + k * T + ((i + 1) % T); ix.push(q, w, q + T, w, w + T, q + T); }
      }
      this.islas.push({ x: o.x, z: o.z, r: r * 0.96, alto, nombre, s });
      // su caserío, del lado por donde pasa el barco, y sus árboles
      const hacia = Math.atan2(ruta.lugar(s, 0).z - o.z, ruta.lugar(s, 0).x - o.x) + 0.55;
      if (nombre) for (let i = 0; i < 7; i++) { const g = hacia + (i - 3) * 0.17, [x, y, z] = en(6.6 + (i % 2) * 1.9 + az(), g); puestas.push({ f: (["plana", "teja", "alta", "plana"] as const)[i % 4], x, y: y - 0.1, z, giro: Math.PI / 2 - g, k: 0.85, tinte: az(), luz: 0.34, pueblo: -1, i: -1 }); }
      for (let i = 0; i < (nombre ? 9 : 4); i++) { const [x, y, z, f] = en(2 + az() * 7, hacia + (az() - 0.5) * 4.4); if (f > 0.25) siembra.push({ n: az() < 0.5 ? "olivo" : az() < 0.6 ? "cipres" : "palma", x, y: y - 0.15, z, alto: 1.9 + az() * 1.6, espejo: az() < 0.5, gris: 0.8 + az() * 0.2 }); }
    };
    const con = VISTAS[this.t.a] ?? [];
    for (const [nombre, donde, lado] of con) pone(nombre, donde * L, lado, 10 + az() * 3, 5.5 + az() * 2.5, 8.6);
    for (let i = 0, l = az() < 0.5 ? 1 : -1; i < 9; i++, l = -l) {
      const s = 46 + ((L - 150) * (i + az() * 0.6)) / 9, r = 2.6 + az() * 4.2;
      if (con.some(([, d, k]) => k === l && Math.abs(d * L - s) < 26)) continue;
      pone("", s, l, r, 1.6 + r * (0.4 + az() * 0.4), 9.5 + az() * 11);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
    g.setAttribute("color", new BufferAttribute(new Float32Array(c), 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    this.malla(g, conAire(new MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.9 }), this.a, 0.28));
  }
  private construye(l: Puesta[]) {
    const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.92, envMapIntensity: 0.85 });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aLuz; varying float vLuz, vVid;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLuz = aLuz; vVid = step(5., uv.x);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vLuz, vVid;").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += mix(vec3(1., .40, .12) * .085 * vLuz, mix(vec3(.01, .012, .02), vec3(1., .50, .12) * 2.3, vLuz), vVid);");
    };
    m.customProgramCacheKey = () => "casa";
    conAire(m, this.a);
    this.cosas.push(m);
    this.donde = this.pueblos.map(() => []);
    for (const f of new Set(l.map((x) => x.f))) {
      const q = l.filter((x) => x.f === f), g = FORMAS[f](), luz = new InstancedBufferAttribute(new Float32Array(q.length), 1), im = new InstancedMesh(g, m, q.length);
      g.setAttribute("aLuz", luz);
      q.forEach((x, j) => {
        im.setMatrixAt(j, M.compose(P.set(x.x, x.y, x.z), Q.setFromAxisAngle(Y, x.giro), E.setScalar(x.k)));
        im.setColorAt(j, C.set("#ffffff").lerp(D.set(x.tinte < 0.33 ? "#e8cda2" : x.tinte < 0.6 ? "#e2c4ae" : "#ffffff"), 0.75).multiplyScalar(0.9 + (x.tinte % 0.2)));
        luz.setX(j, x.luz);
        if (x.pueblo >= 0 && x.i >= 0) this.donde[x.pueblo][x.i] = { im, j };
        else if (x.pueblo >= 0) (this.senas[x.pueblo] ??= []).push({ im, j });
      });
      im.frustumCulled = false;
      im.castShadow = im.receiveShadow = true;
      this.mundo.add(im);
      this.casas.push(im);
      this.cosas.push(g);
    }
  }
  private senas: { im: InstancedMesh; j: number }[][] = [];
  /** Enciende una casa (o, sin decir cuál, lo que distingue a la ciudad). */
  prende(k: number, i?: number, quiere = 1) {
    for (const x of i === undefined ? (this.senas[k] ?? []) : [this.donde[k][i]]) this.va.push({ a: x.im.geometry.getAttribute("aLuz") as InstancedBufferAttribute, j: x.j, quiere });
  }
  mueve(dt: number, camara: Quaternion) {
    this.plantas.mira(camara, dt);
    this.va = this.va.filter((x) => {
      const de = x.a.getX(x.j), n = de + (x.quiere - de) * Math.min(1, dt * 5.5);
      x.a.setX(x.j, n);
      x.a.needsUpdate = true;
      return Math.abs(n - x.quiere) > 0.01;
    });
  }
  suelta() {
    this.plantas.suelta();
    for (const m of [...this.mallas, ...this.casas]) this.mundo.remove(m);
    this.casas.forEach((x) => x.dispose());
    this.cosas.forEach((x) => x.dispose());
  }
}
