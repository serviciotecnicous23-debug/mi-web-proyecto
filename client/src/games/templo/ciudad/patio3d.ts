/**
 * El patio de los juegos en 3D (shared/juegos-grupo.ts): en la franja del norte de la ciudad, junto al muro norte.
 * - `construirPatio`: lo que siempre está: el empedrado, los muros bajos con su portada y sus banderas de las tribus, los
 *   bancos, la grada, la mesa de los juegos con su toldo y la cantera de piedras. Nada con forma de cruz: las banderas
 *   cuelgan de un solo palo, y la portada es de dos pilares con su dintel.
 * - `EscenaJuegos`: lo que cambia con la partida: en la carrera, la luz dorada del lugar que toca y los círculos del
 *   recorrido; en el muro, el tramo que sube piedra por piedra, la cantera y el muro que brillan según lo que toca, y la
 *   piedra en las manos de quien la lleva.
 */
import * as THREE from "three";
import { C, GeoBuilder, matteMat } from "../three/builder";
import { oliveTree, pisoConTono } from "../three/structures";
import { Telas } from "../three/telas";
import { Ring, type Overlay } from "../three/overlay";
import { losasDeLaCalle } from "./barrio3d";
import { meshes } from "./escenario";
import { albardilla, almohadon, bancoDePiedra, bloque, brocal, cesta, piedraSuelta, poner, tapete, vasija } from "./piezas";
import { JARDINERAS_PATIO, JARDINERA_R, SUELO } from "./plano";
import {
  CANTERA, CARRERA, MURO, PATIO, PATIO_MESA, PATIO_PUERTA, PATIO_PUERTA_ANCHO, TRAMO, TRIBUS_EQUIPOS, type CarreraVista, type MuroVista,
} from "@shared/juegos-grupo";
import { htmlConIcono } from "../iconos";

const Y = SUELO;
const ALTO_MURO = 1.25;
const GRUESO = 0.45;

/** El azar fijo del patio (siempre se dibuja igual). */
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** La piedra del patio: la de sus muros, la labrada de los remates y la madera curada. */
const PIEDRA = "#c6b08c", LABRADA = "#d2bd99", VIGA = "#8a6640";
/** El medallón de piedras de colores del centro: el radio de cada ruedo, lo que mide, cuántas piedras lleva y sus colores. */
const MEDALLON: [number, number, number, string[]][] = [
  [3.42, 0.34, 46, ["#d8c6a2", "#d0bc97"]],
  [2.94, 0.58, 30, ["#b07d5e", "#d8c6a2"]],
  [2.36, 0.52, 28, ["#d8c6a2", "#cfba94"]],
  [1.8, 0.56, 18, ["#8d9a8c", "#d8c6a2", "#c3975c"]],
  [1.24, 0.5, 16, ["#d8c6a2", "#cfba94"]],
];

export function construirPatio(): THREE.Group {
  const g = new THREE.Group();
  g.name = "patio-juegos";
  const m = new GeoBuilder();
  const r = azar(5207);
  const [x0, z0, x1, z1] = PATIO, cx0 = (x0 + x1) / 2;
  // las banderas, los banderines y el toldo, con viento (three/telas.ts)
  const telas = new Telas();
  // el enlosado, como el de la plaza, más oscuro junto a los muros (no en la puerta)
  const p0 = PATIO_PUERTA[0] - PATIO_PUERTA_ANCHO / 2, p1 = PATIO_PUERTA[0] + PATIO_PUERTA_ANCHO / 2;
  const tonoPatio = (x: number, z: number) => {
    const lados = [x - x0, x1 - x, z - z0];
    if (x < p0 || x > p1) lados.push(z1 - z);
    const d = Math.min(...lados);
    if (d >= 0.9) return 1;
    const k = 1 - Math.max(0, d) / 0.9;
    return 1 - 0.26 * k * k;
  };
  m.raw(pisoConTono(x0, z0, x1, z1, losasDeLaCalle(23), Y + 0.014, 0.8, tonoPatio), "losas");
  // en el centro, el medallón de piedras de colores (la pista de la carrera sale de ahí)
  poner(m, { x: cx0, y: Y + 0.018, z: -60 }, (b) => {
    MEDALLON.forEach(([radio, hondo, n, colores], q) => {
      for (let k = 0; k < n; k++) {
        const a = ((k + (q % 2) * 0.5) / n) * Math.PI * 2;
        b.con("sillar").cuna(((2 * Math.PI * radio) / n) * 0.975, 0.03, hondo - 0.03, radio, piedraSuelta(colores[k % colores.length], r(), r(), 0.7), { x: Math.sin(a) * radio, y: 0.008, z: Math.cos(a) * radio, ry: a });
      }
    });
    // el sol del medio: doce rayos alrededor de una piedra redonda
    b.cyl(0.95, 0.95, 0.02, "#c9b48f", { y: 0.004 }, 24);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      b.cyl(0.02, 0.13, 0.46, piedraSuelta(k % 2 ? "#c3975c" : "#b07d5e", r(), r(), 0.6), { x: Math.sin(a) * 0.66, y: 0.014, z: Math.cos(a) * 0.66, rx: Math.PI / 2, ry: 0, rz: -a, sz: 0.09 }, 4);
    }
    b.cyl(0.36, 0.38, 0.03, "#d0a765", { y: 0.012 }, 18);
  }, { cantos: 0.012 });
  // los muros bajos, con su remate de lajas, y la puerta al sur
  const muro = (xa: number, za: number, xb: number, zb: number) => {
    const largo = Math.hypot(xb - xa, zb - za), alo = za === zb, x = (xa + xb) / 2, z = (za + zb) / 2;
    m.con("muro").box(alo ? largo : GRUESO, ALTO_MURO, alo ? GRUESO : largo, PIEDRA, { x, y: Y + ALTO_MURO / 2, z });
    m.con("campo").box(alo ? largo : GRUESO + 0.12, 0.22, alo ? GRUESO + 0.12 : largo, "#b39d7a", { x, y: Y + 0.11, z }).con(null);
    albardilla(m, xa, za, xb, zb, Y + ALTO_MURO - 0.01, GRUESO + 0.16, 0.17, LABRADA, { largo: 0.95, redondo: 0.04, desparejo: 1.2 });
  };
  const q = GRUESO / 2;
  muro(x0 - q, z0, x1 + q, z0);
  muro(x0, z0 + q, x0, z1 - q);
  muro(x1, z0 + q, x1, z1 - q);
  muro(x0 - q, z1, p0 - 0.9, z1);
  muro(p1 + 0.9, z1, x1 + q, z1);
  // la portada: dos pilares de sillares con una mata arriba, y su dintel de vigas con una guirnalda de banderines de las tribus
  for (const px of [p0 - 0.45, p1 + 0.45]) {
    bloque(m, 1.04, 0.3, 1.04, "#bca582", { x: px, y: Y + 0.15, z: z1 }, 0.04);
    for (let k = 0; k < 5; k++) bloque(m, 0.88 + (k % 2) * 0.02, 0.53, 0.88 + (k % 2) * 0.02, piedraSuelta(PIEDRA, r(), r()), { x: px, y: Y + 0.3 + 0.27 + k * 0.54, z: z1 }, 0.045);
    bloque(m, 1.08, 0.2, 1.08, LABRADA, { x: px, y: Y + 3.1, z: z1 }, 0.045);
    vasija(m, "olla", { x: px, y: Y + 3.19, z: z1, sx: 1.75, sy: 1.5, sz: 1.75 }, { suerte: r(), franja: null });
    m.follaje.mata("arbusto", [px, Y + 3.5, z1], 0.86, 0.62, { n: 3 });
  }
  for (const dz of [-0.17, 0.17]) m.con("viga").box(p1 - p0 + 1.9, 0.28, 0.26, dz > 0 ? VIGA : "#7d5a38", { x: PATIO_PUERTA[0], y: Y + 2.84, z: z1 + dz });
  for (let k = 0; k < 7; k++) m.con("viga").cyl(0.055, 0.055, 1.0, "#94703f", { x: p0 + 0.3 + (k * (p1 - p0 - 0.6)) / 6, y: Y + 3.03, z: z1, rx: Math.PI / 2 }, 6);
  m.con(null);
  // la guirnalda: una cuerda que cae en curva y sus banderines de tela, que se mecen
  const topes: [number, number][] = [];
  for (let k = 0; k < 9; k++) {
    const t = TRIBUS_EQUIPOS[k % TRIBUS_EQUIPOS.length];
    const x = p0 + 0.2 + (k * (p1 - p0 - 0.4)) / 8;
    const caida = Math.sin((k / 8) * Math.PI) * 0.35;
    const yTope = Y + 2.63 - caida;
    topes.push([x, yTope]);
    telas.pano([x - 0.17, yTope, z1 - 0.32], [1, 0], 0.34, 0.42, t.color, "arriba", { punta: true });
  }
  for (let k = 0; k < topes.length - 1; k++) {
    const [xa, ya] = topes[k], [xb, yb] = topes[k + 1];
    const largo = Math.hypot(xb - xa, yb - ya);
    m.con("lana").cyl(0.012, 0.012, largo, "#a58a60", { x: (xa + xb) / 2, y: (ya + yb) / 2 + 0.01, z: z1 - 0.32, rz: Math.atan2(yb - ya, xb - xa) - Math.PI / 2 }, 4).con(null);
  }
  // las banderas de las cuatro tribus, cada una en su asta, que sale de una jardinera redonda (en las esquinas de adentro)
  JARDINERAS_PATIO.forEach(([x, z], i) => {
    const t = TRIBUS_EQUIPOS[i];
    brocal(m, { x, y: Y + 0.01, z }, JARDINERA_R, 0.34, 10, 2, "#b9a180", { grueso: 0.15, capa: "campo", desparejo: 0.5 });
    m.con("surco").add(new THREE.CircleGeometry(JARDINERA_R, 12), "#6a4c30", { x, y: Y + 0.29, z, rx: -Math.PI / 2 }).con(null);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + i;
      m.follaje.mata(k % 2 ? "flores" : "hierbas", [x + Math.cos(a) * 0.23, Y + 0.28, z + Math.sin(a) * 0.23], 0.34, 0.3, { n: 2 });
    }
    m.con("viga").cyl(0.045, 0.062, 4.3, VIGA, { x, y: Y + 2.3, z }, 8);
    m.con("metal").lathe([[0.05, 0], [0.075, 0.03], [0.05, 0.06], [0.085, 0.14], [0.06, 0.2], [0, 0.26]], "#b98a45", { x, y: Y + 4.42, z }, 10).con(null);
    const lado = x < cx0 ? 1 : -1;
    // la bandera de tela, atada al asta, con su filo de oro abajo
    telas.pano([x + lado * 0.06, Y + 4.3, z], [lado, 0], 1.15, 0.8, t.color, "asta", { orla: C.oro });
  });
  // bancos de piedra junto al muro del poniente, con algún almohadón
  for (const bz of [-64.5, -60.5, -56.5]) {
    bancoDePiedra(m, { x: x0 + 0.72, y: Y, z: bz, ry: Math.PI / 2 }, 2.1);
    if (r() < 0.8) almohadon(m, { x: x0 + 0.7, y: Y + 0.48, z: bz - 0.6 + r() * 1.2, ry: Math.PI / 2 + (r() - 0.5) * 0.3 }, 0.36);
  }
  // la grada de madera del oriente, para mirar los juegos: las tablas del asiento, su frente y unos almohadones
  for (let k = 0; k < 3; k++) {
    const h = 0.4 + k * 0.4, x = 66.9 + k;
    poner(m, { x, y: Y, z: -61.3 }, (b) => {
      b.con("cedro");
      for (let t = 0; t < 3; t++) b.box(0.325, 0.055, 5.84, ["#a87a4c", "#9c6f45", "#b08355"][(t + k) % 3], { x: -0.333 + t * 0.333, y: h - 0.028 });
      for (let t = 0; t < Math.round(h / 0.2); t++) b.box(0.05, 0.185, 5.7, t % 2 ? "#83593a" : "#8d6340", { x: -0.45, y: 0.1 + t * 0.2 });
      for (const s of [-1, 1]) b.con("viga").box(0.9, h - 0.06, 0.08, "#7a5436", { y: (h - 0.06) / 2, z: s * 2.82 });
      b.con(null);
    }, { cantos: 0.012 });
    for (let t = 0; t < 2; t++) almohadon(m, { x: x + 0.05, y: Y + h, z: -63.4 + t * 2.6 + r() * 1.6, ry: Math.PI / 2 + (r() - 0.5) * 0.4 }, 0.38);
  }
  tapete(m, { x: 66.95, y: Y + 0.405, z: -59.3, ry: Math.PI / 2 }, 1.3, 0.7, "alfombraB");
  // la mesa de los juegos con su toldo de franjas (su círculo abre el patio)
  const [mx, mz] = PATIO_MESA;
  poner(m, { x: mx, y: Y, z: mz - 1.65 }, (b) => {
    b.con("cedro");
    for (let k = 0; k < 4; k++) b.box(1.92, 0.06, 0.232, ["#a87a4c", "#9a6d43", "#b08355", "#a27448"][k], { y: 0.87, z: -0.354 + k * 0.236 });
    for (const s of [-1, 1]) {
      b.box(1.7, 0.1, 0.05, "#83593a", { y: 0.78, z: s * 0.36 });
      b.box(0.05, 0.1, 0.72, "#83593a", { x: s * 0.84, y: 0.78 });
      for (const c of [-1, 1]) b.con("viga").box(0.09, 0.84, 0.09, "#7f5a3a", { x: s * 0.82, y: 0.42, z: c * 0.36 }).con("cedro");
    }
    // el tablero (casillas de dos maderas en su marco), unas fichas y dos rollos
    b.box(0.58, 0.03, 0.58, "#6f4a2d", { x: -0.37, y: 0.912, z: 0 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.box(0.122, 0.012, 0.122, (i + j) % 2 ? "#e2cda0" : "#7a5233", { x: -0.37 - 0.186 + i * 0.124, y: 0.932, z: -0.186 + j * 0.124 });
    for (const [i, j, k] of [[0, 1, 0], [1, 2, 0], [2, 1, 1], [3, 2, 1], [2, 3, 1]]) b.con("liso").cyl(0.036, 0.042, 0.03, k ? "#8c3f36" : "#efe2c4", { x: -0.37 - 0.186 + i * 0.124, y: 0.952, z: -0.186 + j * 0.124 }, 10);
    for (const [dx, a] of [[0.3, 0.12], [0.55, -0.16]]) {
      b.con("lana").cyl(0.045, 0.045, 0.42, "#e8dcbf", { x: dx, y: 0.945, z: 0.02, rx: Math.PI / 2, rz: a }, 10);
      b.con("cedro").cyl(0.018, 0.018, 0.56, "#8d6340", { x: dx, y: 0.945, z: 0.02, rx: Math.PI / 2, rz: a }, 6);
    }
    for (const dx of [-1.25, 1.25]) for (const dz of [0.9, -0.9]) b.con("viga").cyl(0.045, 0.056, 2.5, VIGA, { x: dx, y: 1.25, z: dz }, 7);
    b.con(null);
  }, { cantos: 0.008 });
  // cada franja cuelga un poco entre sus costuras y se mece con el viento
  for (let k = 0; k < 6; k++) telas.toldo([mx - 1.3 + (k + 0.5) * (2.6 / 6), Y + 2.52, mz - 1.65], [0, 1], 2.0, 2.6 / 6, k % 2 ? "#b0594c" : "#eadfc6");
  // la cantera: el montón de piedras labradas, junto al muro del oriente, con su cesto
  const [cx, cz] = CANTERA;
  for (let k = 0; k < 16; k++) {
    const capa = Math.floor(k / 6);
    bloque(m, 0.6 + r() * 0.08, 0.35, 0.43, piedraSuelta(PIEDRA, r(), r(), 1.3), { x: cx + 1.3 + (r() - 0.5) * 1.1, y: Y + 0.18 + capa * 0.36, z: cz + (r() - 0.5) * 1.8, ry: (r() - 0.5) * 0.6 }, 0.04);
  }
  cesta(m, { x: cx + 0.72, y: Y, z: cz - 1.25, sx: 1.7, sy: 1.7, sz: 1.7 }, "nada");
  // dos olivos en los rincones del norte
  oliveTree(m, x0 + 2.5, Y, z0 + 1.2, 0.8);
  oliveTree(m, x1 - 2.5, Y, z0 + 1.2, 0.8);
  meshes(g, m, null, true, true, 16);
  g.add(telas.malla());
  return g;
}

/** El tramo del muro: tantas piedras como se pusieron (de abajo hacia arriba), sobre su cimiento. */
const POR_HILERA = 20;
const HILERAS = 6;
function construirTramo(fraccion: number): THREE.Group {
  const g = new THREE.Group();
  const m = new GeoBuilder();
  const r = azar(811);
  const largo = TRAMO.x1 - TRAMO.x0;
  const ancho = largo / POR_HILERA;
  const alto = 0.4;
  // el cimiento
  albardilla(m, TRAMO.x0 - 0.15, TRAMO.z, TRAMO.x1 + 0.15, TRAMO.z, Y, 0.95, 0.22, "#b39d7a", { largo: 0.9, redondo: 0.04 });
  const n = Math.round(Math.max(0, Math.min(1, fraccion)) * POR_HILERA * HILERAS);
  for (let k = 0; k < n; k++) {
    const fila = Math.floor(k / POR_HILERA), col = k % POR_HILERA;
    // las hileras van trabadas (media piedra corrida una sí y otra no)
    const corre = fila % 2 ? ancho / 2 : 0;
    const x = TRAMO.x0 + ancho / 2 + col * ancho + corre;
    if (x > TRAMO.x1) continue;
    bloque(m, ancho - 0.02, alto - 0.015, 0.8, piedraSuelta(PIEDRA, r(), r(), 1.2), { x, y: Y + 0.22 + alto / 2 + fila * alto, z: TRAMO.z }, 0.035);
  }
  // el andamio, mientras no esté terminado: sus postes, el tablón y las diagonales
  if (n < POR_HILERA * HILERAS) {
    for (const x of [TRAMO.x0 + 0.6, (TRAMO.x0 + TRAMO.x1) / 2, TRAMO.x1 - 0.6]) m.con("viga").cyl(0.05, 0.062, 2.9, VIGA, { x, y: Y + 1.45, z: TRAMO.z + 0.9 }, 7);
    for (const dz of [-0.13, 0.13]) m.con("cedro").box(largo, 0.055, 0.25, dz > 0 ? "#a87a4c" : "#9a6d43", { x: (TRAMO.x0 + TRAMO.x1) / 2, y: Y + 1.6, z: TRAMO.z + 0.88 + dz });
    m.con(null);
  } else {
    // terminado: el remate de piedra labrada
    albardilla(m, TRAMO.x0 - 0.05, TRAMO.z, TRAMO.x1 + 0.05, TRAMO.z, Y + 0.22 + HILERAS * alto, 0.96, 0.18, LABRADA, { largo: 1.1, redondo: 0.045 });
  }
  meshes(g, m, null, true);
  return g;
}

export class EscenaJuegos {
  readonly group = new THREE.Group();
  private overlay: Overlay;
  private rings: Ring[] = [];
  private haz: THREE.Mesh;
  private hazMat: THREE.MeshBasicMaterial;
  private etiqueta: HTMLDivElement;
  private etiquetaPos = new THREE.Vector3();
  private tramo: THREE.Group | null = null;
  private tramoN = -1;
  private ringCantera: Ring;
  private ringMuro: Ring;
  private etiquetaCantera: HTMLDivElement;
  private etiquetaMuro: HTMLDivElement;
  private piedra: THREE.Mesh;
  private vista: CarreraVista | MuroVista | null = null;

  constructor(overlay: Overlay) {
    this.overlay = overlay;
    this.hazMat = new THREE.MeshBasicMaterial({ color: "#ffd25a", transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    this.haz = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.1, 34, 18, 1, true), this.hazMat);
    this.haz.visible = false;
    this.haz.renderOrder = 2;
    this.group.add(this.haz);
    this.etiqueta = overlay.make("tpl-pad", "");
    this.etiqueta.style.display = "none";
    this.ringCantera = new Ring(MURO.radioCantera, "#f0b45a", false);
    this.ringCantera.set(CANTERA[0], Y, CANTERA[1]);
    this.ringMuro = new Ring(MURO.radioTramo, "#ffd25a", false);
    this.ringMuro.set((TRAMO.x0 + TRAMO.x1) / 2, Y, TRAMO.z + 1.6);
    this.ringMuro.mesh.scale.set((TRAMO.x1 - TRAMO.x0 + 2 * MURO.radioTramo) / (2 * MURO.radioTramo), 1, 1);
    this.ringCantera.mesh.visible = this.ringMuro.mesh.visible = false;
    this.group.add(this.ringCantera.mesh, this.ringMuro.mesh);
    this.etiquetaCantera = overlay.make("tpl-pad", "🪨 La cantera<small>Toma una piedra</small>");
    this.etiquetaMuro = overlay.make("tpl-pad", "🧱 El muro<small>Pon aquí la piedra</small>");
    this.etiquetaCantera.style.display = this.etiquetaMuro.style.display = "none";
    const pg = new GeoBuilder();
    bloque(pg, 0.44, 0.32, 0.33, "#cdb893", {}, 0.035);
    this.piedra = new THREE.Mesh(pg.build(), matteMat());
    this.piedra.castShadow = true;
    this.piedra.visible = false;
    this.group.add(this.piedra);
    this.ponerTramo(0);
  }

  private ponerTramo(fraccion: number) {
    const n = Math.round(Math.max(0, Math.min(1, fraccion)) * POR_HILERA * HILERAS);
    if (n === this.tramoN) return;
    this.tramoN = n;
    if (this.tramo) {
      this.group.remove(this.tramo);
      this.tramo.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    }
    this.tramo = construirTramo(fraccion);
    this.group.add(this.tramo);
  }

  /** Lo que muestra la partida de ahora (la carrera o el muro), o nada. */
  poner(v: CarreraVista | MuroVista | null) {
    this.vista = v;
    // la carrera: un círculo por lugar (el que toca, dorado; los que siguen, tenues)
    const n = v?.juego === "carrera" ? v.puntos.length : 0;
    while (this.rings.length < n) {
      const ring = new Ring(CARRERA.radio, "#ffd25a", false);
      this.group.add(ring.mesh);
      this.rings.push(ring);
    }
    this.rings.forEach((ring, i) => {
      if (v?.juego !== "carrera" || i >= n) {
        ring.mesh.visible = false;
        return;
      }
      const l = v.puntos[i];
      ring.set(l.x, Y, l.z);
      ring.mesh.visible = i >= v.miSiguiente && v.miTiempo == null;
    });
    const sig = v?.juego === "carrera" && v.miTiempo == null ? v.puntos[v.saltoMio ? Math.max(0, v.miSiguiente - 1) : v.miSiguiente] : null;
    if (sig) {
      this.haz.position.set(sig.x, Y + 17, sig.z);
      this.etiquetaPos.set(sig.x, Y + 3.2, sig.z);
      this.etiqueta.innerHTML = htmlConIcono(`🏃 ${v?.juego === "carrera" && v.saltoMio ? "Vuelve aquí" : `${(v as CarreraVista).miSiguiente + 1}`} · ${sig.nombre}<small>${v?.juego === "carrera" && v.fase === "preparar" ? "Espera la salida" : "¡Corre hasta la luz!"}</small>`);
    }
    this.haz.visible = !!sig;
    if (!sig) this.etiqueta.style.display = "none";
    // el muro
    const muro = v?.juego === "muro" ? v : null;
    this.ponerTramo(muro ? muro.puestas / Math.max(1, muro.meta) : 0);
    this.ringCantera.mesh.visible = !!muro && !muro.llevo;
    this.ringMuro.mesh.visible = !!muro && muro.llevo;
    if (!muro) this.etiquetaCantera.style.display = this.etiquetaMuro.style.display = "none";
    this.piedra.visible = !!muro?.llevo;
  }

  /** Cada cuadro: el brillo de la luz y los círculos, las etiquetas y la piedra en las manos. */
  animar(dt: number, tiempo: number, jugador: { x: number; y: number; z: number; yaw: number }) {
    void dt;
    if (this.haz.visible) {
      this.hazMat.opacity = 0.24 + 0.12 * Math.sin(tiempo * 3.2);
      this.overlay.place(this.etiqueta, this.etiquetaPos);
    }
    for (const ring of this.rings) {
      if (!ring.mesh.visible) continue;
      const u = ring.mat.uniforms;
      u.uTime.value = tiempo;
      u.uPulse.value = 1;
      u.uOpacity.value = 0.9;
    }
    for (const ring of [this.ringCantera, this.ringMuro]) {
      if (!ring.mesh.visible) continue;
      const u = ring.mat.uniforms;
      u.uTime.value = tiempo;
      u.uPulse.value = 1;
      u.uOpacity.value = 0.9;
    }
    const muro = this.vista?.juego === "muro" ? this.vista : null;
    if (muro) {
      const cerca = (x: number, z: number) => Math.hypot(jugador.x - x, jugador.z - z) < 26;
      if (cerca(CANTERA[0], CANTERA[1])) this.overlay.place(this.etiquetaCantera, new THREE.Vector3(CANTERA[0] + 1.2, Y + 2.2, CANTERA[1]));
      else this.etiquetaCantera.style.display = "none";
      const mx = (TRAMO.x0 + TRAMO.x1) / 2;
      if (cerca(mx, TRAMO.z)) this.overlay.place(this.etiquetaMuro, new THREE.Vector3(mx, Y + 3.2, TRAMO.z));
      else this.etiquetaMuro.style.display = "none";
    }
    if (this.piedra.visible) {
      this.piedra.position.set(jugador.x + Math.sin(jugador.yaw) * 0.34, jugador.y + 1.02, jugador.z + Math.cos(jugador.yaw) * 0.34);
      this.piedra.rotation.y = jugador.yaw;
    }
  }

  destroy() {
    for (const ring of [...this.rings, this.ringCantera, this.ringMuro]) ring.dispose();
    this.haz.geometry.dispose();
    this.hazMat.dispose();
    this.piedra.geometry.dispose();
    this.tramo?.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    for (const el of [this.etiqueta, this.etiquetaCantera, this.etiquetaMuro]) el.remove();
  }
}
