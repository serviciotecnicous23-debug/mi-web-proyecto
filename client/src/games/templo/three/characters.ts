/**
 * Los personajes del juego (docs/guia-visual.md, sección 6). Cada uno sale de su pintura: gente.ts carga las mallas y las
 * dibuja, esqueleto.ts las mueve y pose.ts decide el gesto. Aquí está lo que usan los mundos:
 * - Figure: una persona suelta (el aprendiz, los maestros, los otros jugadores), con la ropa que compró en el mercado y lo
 *   que lleva en las manos o a la espalda.
 * - Crowd: el pueblo, los levitas y los vecinos, muchos a la vez; cada uno con sus colores.
 */
import * as THREE from "three";
import type { RopaVista } from "@shared/mercado";
import { detalleModesto, C, GeoFigura, shinyMat } from "./builder";
import { HUESO, armarHuesos, enLasDosManos, enPuno } from "./esqueleto";
import { COL, genteLista, materialGente, pedirGente, precargarGente, tenir, tinteDe, uniformesFigura, type Modelo, type NombreGente } from "./gente";
import { pedirPinturas } from "./pinturas";
import { pedirHojas } from "./follaje";
import { conFuegos } from "./luces";
import { computePose, newRig, type Pose, type Rig } from "./pose";

export { newRig, type NombreGente, type Pose, type Rig };

// ---------------------------------------------------------------- el pueblo (muchos a la vez)
export type CrowdVariant = "hombre" | "mujer" | "nino" | "anciano" | "levita" | "noble";
export type CrowdColors = { robe: string; accent: string; head: string; skin: string; hair: string };

/** Quiénes son de cada clase: el mismo vecino es siempre la misma persona (sale de sus colores). */
const QUIENES: Record<CrowdVariant, NombreGente[]> = {
  hombre: ["hombre1", "hombre2", "hombre3"],
  mujer: ["mujer1", "mujer2", "moza", "mujer1", "mujer2", "anciana"],
  nino: ["nino", "nina"],
  anciano: ["anciano"],
  levita: ["levita"],
  noble: ["noble"],
};
function quienEs(v: CrowdVariant, c: CrowdColors): NombreGente {
  const lista = QUIENES[v];
  let h = 7;
  for (const x of c.robe + c.head + c.skin + c.hair + c.accent) h = (h * 31 + x.charCodeAt(0)) >>> 0;
  return lista[(h >>> 3) % lista.length];
}

export type CrowdHandle = {
  variant: CrowdVariant; nombre: NombreGente; colores: CrowdColors;
  /** Tal cual la pintura, sin teñirle la ropa (el rey, Isaías). */
  propio: boolean;
  /** Su fila en la textura con los huesos de todos, y la parte que le toca. */
  fila: number; datos: Float32Array;
  m: THREE.Matrix4; ver: boolean; cerca: boolean; parpadeo: number;
};

type Grupo = { nombre: NombreGente; gente: Set<CrowdHandle>; modelo: Modelo | null; mat: THREE.MeshLambertMaterial | null; cerca: Tanda | null; lejos: Tanda | null };
type Tanda = { mesh: THREE.InstancedMesh; fila: THREE.InstancedBufferAttribute; cap: number };

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpV = new THREE.Vector3(), tinte = new THREE.Vector4();
/** Cuánta viveza pierden los colores de la gente del pueblo: así quedan como los tintes naturales de las pinturas. */
const TINTE_NATURAL = 0.22;
const tmpS = new THREE.Vector3();
const ARRIBA = new THREE.Vector3(0, 1, 0);
const esfera = new THREE.Sphere();

/** Una malla que comparte los datos de otra (con lo suyo aparte): al soltarla no se borran los datos compartidos. */
function mallaCompartida(g: THREE.BufferGeometry, fila: THREE.InstancedBufferAttribute): THREE.BufferGeometry {
  const n = new THREE.BufferGeometry();
  for (const [k, a] of Object.entries(g.attributes)) n.setAttribute(k, a);
  n.setIndex(g.index);
  n.setDrawRange(g.drawRange.start, g.drawRange.count);
  n.boundingSphere = g.boundingSphere;
  n.setAttribute("fila", fila);
  return n;
}
function soltarMalla(g: THREE.BufferGeometry) {
  for (const k of Object.keys(g.attributes)) if (k !== "fila") g.deleteAttribute(k);
  g.setIndex(null);
  g.dispose();
}

/**
 * Un grupo de gente. Los huesos y los colores de todos van en una sola textura (una fila por persona); cada clase de persona
 * se dibuja de una vez. Los que la cámara no ve no se calculan ni se dibujan, y los que quedan lejos usan una malla liviana.
 */
export class Crowd {
  group = new THREE.Group();
  private grupos = new Map<NombreGente, Grupo>();
  private filas: number;
  private datos: Float32Array;
  private textura: THREE.DataTexture;
  private uFilas: { value: THREE.DataTexture };
  private usadas: (CrowdHandle | null)[];
  private vista = { hay: false, frustum: new THREE.Frustum(), ojo: new THREE.Vector3(), alto: 1 };
  private muerto = false;

  constructor(cap = 64) {
    this.filas = Math.max(16, cap);
    this.datos = new Float32Array(COL.ancho * this.filas * 4);
    this.textura = this.nuevaTextura();
    this.uFilas = { value: this.textura };
    this.usadas = new Array(this.filas).fill(null);
  }

  private nuevaTextura() {
    const t = new THREE.DataTexture(this.datos, COL.ancho, this.filas, THREE.RGBAFormat, THREE.FloatType);
    t.needsUpdate = true;
    return t;
  }

  /** Si se llena, crece (cada persona conserva su fila). */
  private crecer() {
    const antes = this.datos;
    this.filas *= 2;
    this.datos = new Float32Array(COL.ancho * this.filas * 4);
    this.datos.set(antes);
    this.textura.dispose();
    this.textura = this.uFilas.value = this.nuevaTextura();
    while (this.usadas.length < this.filas) this.usadas.push(null);
    for (const h of this.usadas) if (h) h.datos = this.parte(h.fila);
  }

  private parte(fila: number) {
    return this.datos.subarray(fila * COL.ancho * 4, (fila + 1) * COL.ancho * 4);
  }

  private grupoDe(nombre: NombreGente): Grupo {
    let g = this.grupos.get(nombre);
    if (g) return g;
    g = { nombre, gente: new Set(), modelo: null, mat: null, cerca: null, lejos: null };
    this.grupos.set(nombre, g);
    const grupo = g;
    const llega = (m: Modelo | null) => {
      if (!m || this.muerto) return;
      grupo.modelo = m;
      grupo.mat = materialGente(m, "grupo", { uFilas: this.uFilas });
      for (const h of grupo.gente) this.pintar(h, m);
    };
    const ya = genteLista(nombre);
    if (ya) llega(ya);
    else void pedirGente(nombre).then(llega);
    return g;
  }

  private tanda(g: Grupo, cual: "cerca" | "lejos", hacen: number): Tanda {
    const t = g[cual];
    if (t && t.cap >= hacen) return t;
    if (t) {
      this.group.remove(t.mesh);
      soltarMalla(t.mesh.geometry);
      t.mesh.dispose();
    }
    const cap = Math.max(8, Math.ceil(hacen * 1.5));
    const fila = new THREE.InstancedBufferAttribute(new Float32Array(cap), 1);
    fila.setUsage(THREE.DynamicDrawUsage);
    const mesh = new THREE.InstancedMesh(mallaCompartida(cual === "cerca" ? g.modelo!.todo : g.modelo!.lejos, fila), g.mat!, cap);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = false;
    mesh.receiveShadow = true;
    mesh.onBeforeRender = (_r, _s, cam) => this.mirar(cam);
    this.group.add(mesh);
    return (g[cual] = { mesh, fila, cap });
  }

  /** Lo que ve la cámara (sirve para el cuadro siguiente). */
  private mirar(cam: THREE.Camera) {
    tmpM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.vista.frustum.setFromProjectionMatrix(tmpM);
    this.vista.ojo.setFromMatrixPosition(cam.matrixWorld);
    this.vista.alto = cam.projectionMatrix.elements[5] / 2;
    this.vista.hay = true;
  }

  private pintar(h: CrowdHandle, m: Modelo) {
    const o = COL.colores * 4, d = h.datos, c = h.colores;
    const pon = (i: number, prenda: "tunica" | "manto" | "cabeza" | "piel" | "pelo", hex: string) => {
      // el acento es el manto; si la pintura no tiene manto, es el cinto y cuenta su luz
      const md = prenda === "manto" && !m.medias.manto && m.medias.cinto ? { ...m, medias: { ...m.medias, manto: m.medias.cinto } } : m;
      tinteDe(md, prenda, hex, tinte, TINTE_NATURAL);
      d.set([tinte.x, tinte.y, tinte.z, h.propio ? 0 : tinte.w], o + i * 4);
    };
    pon(0, "tunica", c.robe);
    pon(1, "manto", c.accent);
    pon(2, "cabeza", c.head);
    pon(3, "piel", c.skin);
    pon(4, "pelo", c.hair);
  }

  /** Agrega a alguien. Con `modelo` sale esa persona tal cual su pintura (los que tienen nombre: el rey, Isaías). */
  add(variant: CrowdVariant, colors: CrowdColors, modelo?: NombreGente): CrowdHandle | null {
    let fila = this.usadas.indexOf(null);
    if (fila < 0) {
      fila = this.filas;
      this.crecer();
    }
    const nombre = modelo ?? quienEs(variant, colors);
    const h: CrowdHandle = { variant, nombre, propio: !!modelo, colores: colors, fila, datos: this.parte(fila), m: new THREE.Matrix4().makeScale(0, 0, 0), ver: false, cerca: true, parpadeo: Math.random() * 20 };
    this.usadas[fila] = h;
    const g = this.grupoDe(nombre);
    g.gente.add(h);
    if (g.modelo) this.pintar(h, g.modelo);
    return h;
  }

  remove(h: CrowdHandle) {
    if (this.usadas[h.fila] !== h) return;
    this.usadas[h.fila] = null;
    this.grupos.get(h.nombre)?.gente.delete(h);
  }

  update(h: CrowdHandle, r: Rig) {
    const g = this.grupos.get(h.nombre);
    const s = r.scale, v = this.vista;
    if (v.hay) {
      esfera.center.set(r.x, r.y + 0.6 * s, r.z);
      esfera.radius = 1.15 * s + 0.35;
      h.ver = v.frustum.intersectsSphere(esfera);
      if (h.ver) h.cerca = (1.17 * s * v.alto) / Math.max(0.1, v.ojo.distanceTo(esfera.center)) > (h.cerca ? 0.08 : 0.09);
    } else h.ver = true;
    if (!h.ver || !g?.modelo) return;
    const p = computePose(r);
    p.dobla = g.modelo.dobla;
    p.punoL = p.punoR = 0;
    armarHuesos(p, h.datos);
    const o = COL.tela * 4;
    h.datos[o] = p.telaX;
    h.datos[o + 1] = p.telaZ;
    h.datos[o + 2] = p.telaGiro;
    h.datos[o + 3] = pestaneo(h.parpadeo, r.pose);
    tmpQ.setFromAxisAngle(ARRIBA, r.yaw);
    h.m.compose(tmpV.set(r.x, r.y, r.z), tmpQ, tmpS.set(s, s, s));
  }

  flush() {
    for (const g of this.grupos.values()) {
      if (!g.modelo) continue;
      let nc = 0, nl = 0;
      for (const h of g.gente) if (h.ver) h.cerca ? nc++ : nl++;
      // aunque no se vea a nadie, una malla queda puesta: es la que avisa qué mira la cámara
      const cerca = this.tanda(g, "cerca", Math.max(1, nc)), lejos = nl || g.lejos ? this.tanda(g, "lejos", Math.max(1, nl)) : null;
      nc = nl = 0;
      for (const h of g.gente) {
        if (!h.ver) continue;
        const t = h.cerca ? cerca : lejos!, i = h.cerca ? nc++ : nl++;
        h.m.toArray(t.mesh.instanceMatrix.array, i * 16);
        t.fila.array[i] = h.fila;
      }
      for (const [t, n] of [[cerca, nc], [lejos, nl]] as [Tanda | null, number][]) {
        if (!t) continue;
        t.mesh.count = n;
        if (n) {
          t.mesh.instanceMatrix.needsUpdate = true;
          t.fila.needsUpdate = true;
        }
      }
    }
    this.textura.needsUpdate = true;
  }

  dispose() {
    this.muerto = true;
    for (const g of this.grupos.values()) {
      for (const t of [g.cerca, g.lejos]) {
        if (!t) continue;
        soltarMalla(t.mesh.geometry);
        t.mesh.dispose();
      }
      g.mat?.dispose();
    }
    this.textura.dispose();
  }
}

/** Cuánto cierra los ojos (0 a 1): pestañea cada tanto, y los cierra al orar o inclinarse. */
function pestaneo(fase: number, pose: Pose): number {
  if (pose === "kneel" || pose === "bow") return 1;
  const s = performance.now() / 1000 + fase;
  const a = s % 3.9, b = s % 11.3;
  const uno = (x: number) => (x < 0.17 ? Math.sin((x / 0.17) * Math.PI) : 0);
  return Math.max(uno(a), uno(b));
}

// colores del pueblo
const ROBES = ["#d9c7a0", "#b7884f", "#8f5a3a", "#6d7a4a", "#5a6f8f", "#9a4b3a", "#c9b48a", "#e0d6c2", "#a36b3f", "#7f8a6a"];
const ACCENTS = ["#7a2f2f", "#2f4a7a", "#c99a3b", "#4d6b2a", "#8a5a2a", "#5b3a6e", "#d4c4a0", "#3b5a5a", "#a8442f"];
const HEADS = ["#efe6d2", "#d8c8a6", "#b9a27a", "#8f3b2f", "#3f5a7a", "#e6dcc6", "#c9b07a"];
const SKINS = ["#c98c5f", "#b97a4f", "#d9a274", "#a86b45", "#e0b08a", "#8f5a3a"];
const HAIRS = ["#2b1d14", "#3b2a1e", "#1d1712", "#4a3526", "#6b4a32"];
const GREYS = ["#d9d4cc", "#bfb8ae", "#e8e4dc"];
const pk = <X>(a: readonly X[]) => a[Math.floor(Math.random() * a.length)];

const EXOTIC_ROBES = ["#f4f1ea", "#2a3f7a", "#7a1f3d", "#1f6b5c", "#c4632a", "#e8d36a"];
const EXOTIC_HEADS = ["#e04a2a", "#f2b632", "#2e9e8f", "#7d3c98", "#ffffff", "#1d4fa8"];
const EXOTIC_SKINS = ["#6b4226", "#8f5a3a", "#f0c8a0", "#5a3a22", "#d9a274"];

/** Una persona del pueblo; con `exotic`, a veces llega gente de tierras lejanas (1 Reyes 8:41-43). */
export function randomVisitor(exotic = false): { variant: CrowdVariant; colors: CrowdColors; scale: number } {
  const r = Math.random();
  const variant: CrowdVariant = r < 0.42 ? "hombre" : r < 0.82 ? "mujer" : r < 0.92 ? "anciano" : "nino";
  const far = exotic && variant !== "nino" && Math.random() < 0.28;
  const colors: CrowdColors = {
    robe: far ? pk(EXOTIC_ROBES) : pk(ROBES),
    accent: far ? pk(EXOTIC_HEADS) : pk(ACCENTS),
    head: far ? pk(EXOTIC_HEADS) : pk(HEADS),
    skin: far ? pk(EXOTIC_SKINS) : pk(SKINS),
    hair: variant === "anciano" ? pk(GREYS) : pk(HAIRS),
  };
  const scale = variant === "nino" ? 0.74 : variant === "mujer" ? 0.95 : variant === "anciano" ? 0.97 : 1;
  return { variant, colors, scale };
}

export function childColors(): CrowdColors {
  return { robe: pk(ROBES), accent: pk(ACCENTS), head: pk(HEADS), skin: pk(SKINS), hair: pk(HAIRS) };
}

export function leviteColors(sash: string): CrowdColors {
  return { robe: pk(["#efe6d2", "#e6dcc6", "#f2ead8"]), accent: sash, head: sash, skin: pk(SKINS), hair: pk(HAIRS) };
}

export function nobleColors(): CrowdColors {
  return { robe: pk(["#2f4a7a", "#7a2f2f", "#3b5a5a", "#5b3a6e"]), accent: pk(["#c99a3b", "#a8442f", "#d4c4a0"]), head: pk(["#efe6d2", "#c99a3b", "#e6dcc6"]), skin: pk(SKINS), hair: pk(HAIRS) };
}

// ---------------------------------------------------------------- los personajes sueltos
export type FigureLook = "aprendiz" | "sacerdote" | "turno" | "principal" | "sumo" | "lino" | "azarias" | "rey" | "profeta" | "oficial";

const MODELO: Record<FigureLook, NombreGente> = {
  aprendiz: "aprendiz", sacerdote: "sacerdote", turno: "sacerdote", principal: "principal", sumo: "sumo", lino: "lino", azarias: "azarias", rey: "rey", profeta: "profeta", oficial: "oficial",
};
/** El color de la túnica que se ve bajo el manto del mercado cuando no se compró otra. */
const TUNICA_PROPIA: Partial<Record<FigureLook, string>> = { aprendiz: "#dccbaa", rey: "#6a2f7a", profeta: "#7a5a3c", oficial: "#2f5f8a" };
const LINO = "#f2ead8";

/** Los personajes que hacen falta para dibujar a alguien con esta vestidura y esta ropa (para pedirlos antes). */
export function genteDe(look: FigureLook, ropa?: RopaVista | null): NombreGente[] {
  const p = planDe(look, ropa ?? null);
  return [...new Set([p.cuerpo, p.cabeza])];
}

/** Quiénes pueden salir de esta clase de persona. */
export const genteDeClase = (v: CrowdVariant): NombreGente[] => QUIENES[v];

/** La gente que se ve en las calles y en los atrios. */
const PUEBLO: NombreGente[] = [...new Set(Object.values(QUIENES).flat())];

/**
 * Antes de abrir un lugar: espera a los que se ven apenas se entra (con un tope, para no trabar la puerta) y después pide
 * a los demás de a uno, sin apuro. Así nadie aparece tarde y lo que sigue ya está.
 */
export async function alistarGente(primero: NombreGente[], tope = 7000): Promise<void> {
  // las pinturas de los materiales y de las hojas vienen a la par (si tardan más, lo que ya se ve se pinta al llegar)
  const pinturas = Promise.all([pedirPinturas(detalleModesto()), pedirHojas()]);
  await precargarGente(primero, tope);
  await Promise.race([pinturas, new Promise((r) => setTimeout(r, 2500))]);
  void (async () => {
    for (const n of [...PUEBLO, ...Object.values(MODELO), "tunica" as const]) await pedirGente(n);
  })();
}

type Plan = {
  cuerpo: NombreGente; cabeza: NombreGente;
  tunica?: string; manto?: string; cinto?: string; pies?: string; tocado?: string; franja?: string;
};

/** Qué cuerpo y qué cabeza le tocan: la ropa del mercado se ve de verdad (el manto cae, el turbante se enrolla). */
function planDe(look: FigureLook, r: RopaVista | null): Plan {
  const base = MODELO[look];
  const p: Plan = { cuerpo: base, cabeza: base };
  if (!r) return p;
  if (r.manto) {
    p.cuerpo = "hombre1";
    p.manto = r.manto;
    p.tunica = r.tunica ?? TUNICA_PROPIA[look] ?? LINO;
    p.cinto = r.faja ?? "#8a6a42";
  } else if (r.tunica) {
    p.cuerpo = "tunica";
    p.tunica = r.tunica;
    p.cinto = r.faja ?? r.franja ?? "#8a6a42";
  } else if (r.faja) p.cinto = r.faja;
  if (r.tunica && r.franja) p.franja = r.franja;
  if (r.pies) p.pies = r.pies;
  if (r.cabeza) {
    // el turbante, enrollado como el de los sacerdotes (con la barba de quien ya la tiene); el velo, el de las mujeres
    const barbado = look === "principal" || look === "sumo" || look === "lino" || look === "rey";
    p.cabeza = r.cabeza.forma === "velo" ? "mujer1" : look === "azarias" ? "anciano" : barbado ? "principal" : "sacerdote";
    p.tocado = r.cabeza.color;
  }
  return p;
}

let matFigura: THREE.MeshLambertMaterial | null = null;
/** El material de lo que se lleva en la mano. */
function matteFor() {
  matFigura ??= conFuegos(new THREE.MeshLambertMaterial({ vertexColors: true }), "figura", 1);
  return matFigura;
}

function pieza(m: GeoFigura, s?: GeoFigura): THREE.Group {
  const g = new THREE.Group();
  if (!m.empty) g.add(new THREE.Mesh(m.build(), matteFor()));
  if (s && !s.empty) g.add(new THREE.Mesh(s.build(), shinyMat()));
  return g;
}

/** Lo que cada uno lleva siempre en la mano, armado con el puño en el origen y hacia abajo, como cuelga el brazo. */
function cosaDe(look: FigureLook): { obj: THREE.Group; lado: "R" | "L" } | null {
  const m = new GeoFigura(), s = new GeoFigura();
  if (look === "turno") {
    // la trompeta de plata (Números 10:2)
    s.cyl(0.011, 0.014, 0.44, "#dfe4ea", { y: -0.03, z: 0.16, rx: 1.75 }, 10);
    s.cone(0.052, 0.13, "#dfe4ea", { y: -0.075, z: 0.41, rx: -1.39 }, 16);
    s.cyl(0.018, 0.012, 0.03, "#c9d0d8", { y: 0.01, z: -0.06, rx: 1.75 }, 10);
    return { obj: pieza(m, s), lado: "R" };
  }
  if (look === "principal" || look === "lino") {
    // el incensario de oro, colgado de sus cadenas
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5;
      s.cyl(0.0035, 0.0035, 0.2, C.oro, { x: Math.cos(a) * 0.024, y: -0.1, z: Math.sin(a) * 0.024, rz: Math.cos(a) * 0.24, rx: -Math.sin(a) * 0.24 }, 4);
    }
    s.lathe([[0, 0], [0.034, 0.004], [0.03, 0.014], [0.056, 0.04], [0.062, 0.066], [0.05, 0.07], [0, 0.05]], C.oro, { y: -0.265 }, 16);
    m.lathe([[0, 0.012], [0.03, 0.01], [0.048, 0]], "#ff8a3a", { y: -0.202 }, 10);
    return { obj: pieza(m, s), lado: "L" };
  }
  if (look === "rey") {
    s.cyl(0.011, 0.013, 0.66, C.oro, { y: 0.06, z: 0.02, rx: 0.14 }, 10);
    s.sphere(0.032, C.oro, { y: 0.4, z: 0.068 }, 12, 10);
    s.torus(0.017, 0.006, C.oro, { y: 0.35, z: 0.06, rx: Math.PI / 2 + 0.14 }, 6, 14);
    return { obj: pieza(m, s), lado: "R" };
  }
  if (look === "profeta") return { obj: cayado(false), lado: "R" };
  if (look === "oficial") return { obj: rollo(), lado: "L" };
  return null;
}

/** El cayado: la vara del profeta o, con la curva arriba, la del pastor (Salmos 23:4). */
function cayado(curva: boolean): THREE.Group {
  const m = new GeoFigura();
  m.cyl(0.0125, 0.0155, 1.16, "#7a5a3a", { y: 0.1, z: 0.022, rx: 0.045 }, 8);
  for (const [y, r] of [[0.42, 0.016], [0.2, 0.0165], [-0.2, 0.0175]]) m.sphere(r, "#6b4c30", { y, z: 0.022 + y * 0.045, sy: 0.8 }, 7, 6);
  if (curva) m.add(new THREE.TorusGeometry(0.062, 0.0125, 8, 18, Math.PI * 1.15), "#7a5a3a", { y: 0.68, z: 0.11, ry: Math.PI / 2, rz: -0.25 });
  else m.sphere(0.02, "#6b4c30", { y: 0.69, z: 0.05 }, 8, 6);
  return pieza(m);
}

function rollo(): THREE.Group {
  const m = new GeoFigura();
  m.cyl(0.03, 0.03, 0.2, "#efe1bd", { z: 0.02, rz: Math.PI / 2 }, 14);
  for (const sx of [-1, 1]) m.cyl(0.0095, 0.0095, 0.06, "#5e3a1f", { x: sx * 0.125, z: 0.02, rz: Math.PI / 2 }, 7);
  m.torus(0.031, 0.005, C.carmesi, { z: 0.02, ry: Math.PI / 2 }, 5, 14);
  return pieza(m);
}

/** El zurrón de cuero, a la cadera (la correa va pintada sobre la ropa). */
function zurron(color: string): THREE.Group {
  const m = new GeoFigura(), osc = `#${new THREE.Color(color).multiplyScalar(0.72).getHexString()}`;
  m.sphere(0.062, color, { x: -0.17, y: 0.405, z: 0.035, sx: 0.55, sy: 1.02 }, 14, 10);
  m.sphere(0.064, osc, { x: -0.173, y: 0.425, z: 0.035, sx: 0.56, sy: 0.72 }, 14, 6, Math.PI * 2, 1.45);
  m.sphere(0.0095, "#d9b25a", { x: -0.212, y: 0.405, z: 0.04 }, 8, 6);
  return pieza(m);
}

/** Una persona suelta: el aprendiz, Azarías, el rey, un vecino con nombre u otro jugador. */
export class Figure {
  root = new THREE.Group();
  look: FigureLook | null = null;
  private ropa: RopaVista | null = null;
  private u = uniformesFigura();
  private mallas: THREE.Mesh[] = [];
  private modelo: Modelo | null = null;
  /** Lo que se cuelga de cada puño y de la espalda sigue a esos huesos. */
  private puno = { R: new THREE.Group(), L: new THREE.Group() };
  private espalda = new THREE.Group();
  /** Lo que lleva siempre (la trompeta, el cetro) y lo de su ropa (el cayado, el rollo): se guarda si la mano lleva otra cosa. */
  private suyo: { obj: THREE.Group; lado: "R" | "L" }[] = [];
  private bolsa: THREE.Group | null = null;
  private enManos: { R: THREE.Object3D | null; L: THREE.Object3D | null; espalda: THREE.Object3D | null } = { R: null, L: null, espalda: null };
  private fase = Math.random() * 20;
  /** Para una foto: con los ojos abiertos, sin pestañear. */
  posando = false;
  private pedido = 0;
  private muerto = false;
  private rig: Rig | null = null;
  private lejos = false;

  constructor(look: FigureLook) {
    for (const g of [this.puno.R, this.puno.L, this.espalda]) {
      g.matrixAutoUpdate = false;
      this.root.add(g);
    }
    this.setLook(look);
  }

  /**
   * La ropa que compró en el mercado de la ciudad, de pies a cabeza: la túnica con sus franjas (y bordados), el manto,
   * la faja, el turbante o el velo, las sandalias, el cayado o el rollo en la mano y el zurrón. En el templo no se usa (se
   * sirve con las vestiduras sagradas, Éxodo 28:2).
   */
  setRopa(ropa: RopaVista | null | undefined) {
    const r: RopaVista | null = ropa && Object.values(ropa).some(Boolean) ? { ...ropa } : null;
    if (r) {
      if (!r.manto) delete r.mantoOro;
      if (!r.faja) delete r.fajaOro;
      for (const k of Object.keys(r) as (keyof RopaVista)[]) if (r[k] === undefined) delete r[k];
    }
    if (JSON.stringify(r) === JSON.stringify(this.ropa)) return;
    this.ropa = r;
    this.armar();
  }

  setLook(look: FigureLook) {
    if (this.look === look) return;
    this.look = look;
    this.armar();
  }

  /** Cuando ya está dibujado con lo que se le pidió (para sacarle una foto). */
  listo(): Promise<void> {
    return this.espera;
  }
  /** Si ya se ve (la primera vez tarda lo que tarda en llegar su malla). */
  get dibujado(): boolean {
    return this.mallas.length > 0;
  }
  private espera: Promise<void> = Promise.resolve();

  private armar() {
    const n = ++this.pedido, plan = planDe(this.look!, this.ropa);
    this.colgar();
    const a = genteLista(plan.cuerpo), b = genteLista(plan.cabeza);
    if (a && b) {
      this.montar(plan, a, b);
      this.espera = Promise.resolve();
      return;
    }
    // mientras llega, se queda con lo que tenía puesto
    this.espera = Promise.all([pedirGente(plan.cuerpo), pedirGente(plan.cabeza)]).then(async ([c, d]) => {
      if (n !== this.pedido || this.muerto) return;
      if (c && d) return this.montar(plan, c, d);
      // sin conexión para esa ropa: con su vestidura de siempre
      const m = await pedirGente(MODELO[this.look!]);
      if (n === this.pedido && !this.muerto && m) this.montar({ cuerpo: m.nombre, cabeza: m.nombre }, m, m);
    });
  }

  private montar(plan: Plan, cuerpo: Modelo, cabeza: Modelo) {
    this.desmontar();
    this.modelo = cuerpo;
    const r = this.ropa, u = this.u;
    const conRopa = !!r && (!!plan.franja || !!r.bordado || !!r.mantoOro || !!r.fajaOro || !!r.bolsa);
    tenir(cuerpo, u, "tunica", plan.tunica);
    tenir(cuerpo, u, "manto", plan.manto);
    tenir(cuerpo, u, "cinto", plan.cinto);
    tenir(cuerpo, u, "pies", plan.pies);
    tenir(cuerpo, u, "cabeza", cabeza === cuerpo ? plan.tocado : null);
    tenir(cuerpo, u, "piel", null);
    tenir(cuerpo, u, "pelo", null);
    const col = new THREE.Color();
    const poner = (v: THREE.Vector4, hex?: string) => (hex ? (col.set(hex), v.set(col.r, col.g, col.b, 1)) : v.set(0, 0, 0, 0));
    poner(u.uFranja.value, plan.franja);
    poner(u.uCorrea.value, r?.bolsa);
    u.uMedidas.value.set(cuerpo.ruedo, cuerpo.ruedoManto, 0, 0);
    u.uOro.value.set(r?.bordado ? 1 : 0, r?.mantoOro ? 1 : 0, r?.fajaOro ? 1 : 0);
    const todos = u as unknown as Record<string, { value: unknown }>;
    const malla = (g: THREE.BufferGeometry, mat: THREE.Material) => {
      const m = new THREE.Mesh(g, mat);
      m.castShadow = false;
      m.receiveShadow = true;
      // el cuerpo puede estar en cualquier pose: con un margen, no desaparece en el borde de la pantalla
      this.root.add(m);
      this.mallas.push(m);
      return m;
    };
    if (cuerpo === cabeza) {
      const m = malla(this.lejos ? cuerpo.lejos : cuerpo.todo, materialGente(cuerpo, "figura", todos, conRopa));
      // de lejos, la malla liviana (se decide en cada cuadro para el siguiente)
      m.onBeforeRender = (_r, _s, cam) => {
        const e = m.matrixWorld.elements, c = cam.matrixWorld.elements;
        const alto = (0.585 * Math.hypot(e[4], e[5], e[6]) * cam.projectionMatrix.elements[5]) / Math.max(0.1, Math.hypot(e[12] - c[12], e[13] - c[13], e[14] - c[14]));
        this.lejos = (cam as THREE.PerspectiveCamera).isPerspectiveCamera === true && alto < (this.lejos ? 0.08 : 0.07);
        m.geometry = this.lejos ? cuerpo.lejos : cuerpo.todo;
      };
    } else {
      malla(cuerpo.cuerpo, materialGente(cuerpo, "figura", todos, conRopa));
      // la cabeza es de otra pintura: su propio tocado, y el mismo tono de piel que las manos
      const uc = { ...u, uTinte: { value: u.uTinte.value.map(() => new THREE.Vector4(1, 1, 1, 0)) } };
      tenir(cabeza, uc, "cabeza", plan.tocado);
      const pc = cuerpo.medias.piel, ph = cabeza.medias.piel;
      if (pc && ph) u.uTinte.value[3].set(ph[0] / pc[0], ph[1] / pc[1], ph[2] / pc[2], 1);
      malla(cabeza.cabeza, materialGente(cabeza, "figura", uc as unknown as Record<string, { value: unknown }>));
    }
    if (this.rig) this.update(this.rig);
  }

  private desmontar() {
    for (const m of this.mallas) {
      this.root.remove(m);
      (m.material as THREE.Material).dispose();
    }
    this.mallas = [];
  }

  /** Lo que lleva por su vestidura y por su ropa: en la mano y el zurrón. */
  private colgar() {
    for (const c of this.suyo) {
      this.puno[c.lado].remove(c.obj);
      c.obj.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    }
    this.suyo = [];
    if (this.bolsa) {
      this.espalda.remove(this.bolsa);
      this.bolsa.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      this.bolsa = null;
    }
    const deLook = cosaDe(this.look!), deRopa = this.ropa?.mano ? { obj: this.ropa.mano === "cayado" ? cayado(true) : rollo(), lado: (this.ropa.mano === "cayado" ? "R" : "L") as "R" | "L" } : null;
    for (const c of [deRopa, deLook]) {
      // si compró algo para esa mano, deja lo de su oficio
      if (!c || this.suyo.some((x) => x.lado === c.lado)) continue;
      this.suyo.push(c);
      c.obj.visible = !this.enManos[c.lado];
      this.puno[c.lado].add(c.obj);
    }
    if (this.ropa?.bolsa) this.espalda.add((this.bolsa = zurron(this.ropa.bolsa)));
  }

  /**
   * Pone algo en la mano (armado con el puño en su origen y hacia abajo, como cuelga el brazo) o lo suelta con null. Lo
   * que se suelta no se libera: lo libera quien lo armó.
   */
  enMano(obj: THREE.Object3D | null, lado: "R" | "L" = "R") {
    const antes = this.enManos[lado];
    if (antes === obj) return;
    if (antes) this.puno[lado].remove(antes);
    this.enManos[lado] = obj;
    if (obj) {
      obj.position.set(0, 0, 0);
      this.puno[lado].add(obj);
    }
    for (const c of this.suyo) if (c.lado === lado) c.obj.visible = !obj;
  }

  /** Pone algo a la espalda (un fardo de gavillas, una bolsa) o lo quita con null. */
  aLaEspalda(obj: THREE.Object3D | null) {
    const antes = this.enManos.espalda;
    if (antes === obj) return;
    if (antes) this.espalda.remove(antes);
    this.enManos.espalda = obj;
    if (obj) this.espalda.add(obj);
  }

  update(r: Rig) {
    this.rig = r;
    const p = computePose(r);
    this.root.position.set(r.x, r.y, r.z);
    this.root.rotation.y = r.yaw;
    this.root.scale.setScalar(r.scale);
    const tiene = (lado: "R" | "L") => (this.enManos[lado] || this.suyo.some((c) => c.lado === lado) ? 1 : 0);
    p.punoR = tiene("R");
    // en la azada van las dos manos, y al segar la izquierda junta las cañas
    p.punoL = tiene("L") || (r.pose === "arar" ? 1 : r.pose === "segar" ? 0.6 : 0);
    p.dobla = this.modelo?.dobla ?? 0.238;
    const h = armarHuesos(p, this.u.uHuesos.value);
    this.u.uTela.value.set(p.telaX, p.telaZ, p.telaGiro, 0);
    this.u.uParpado.value = this.posando ? 0 : pestaneo(this.fase, r.pose);
    // las manos y la espalda siguen a sus huesos (lo que cuelga va casi derecho, aunque el brazo se abra)
    if (p.punoR) enPuno(h, 1, p.armR, p.outR - 0.12, this.puno.R.matrix.elements);
    if (p.punoL) enPuno(h, -1, p.armL, p.outL - 0.12, this.puno.L.matrix.elements);
    if (r.pose === "arar") enLasDosManos(this.puno.R.matrix.elements, this.puno.L.matrix.elements);
    const t = HUESO.torso * 12;
    this.espalda.matrix.set(h[t], h[t + 1], h[t + 2], h[t + 3], h[t + 4], h[t + 5], h[t + 6], h[t + 7], h[t + 8], h[t + 9], h[t + 10], h[t + 11], 0, 0, 0, 1);
    for (const g of [this.puno.R, this.puno.L, this.espalda]) g.matrixWorldNeedsUpdate = true;
  }

  dispose() {
    this.muerto = true;
    this.desmontar();
    for (const c of this.suyo) c.obj.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    this.bolsa?.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  }
}

// ---------------------------------------------------------------- instrumentos de los cantores
export function instrument(kind: number): THREE.Group {
  const g = new THREE.Group();
  const m = new GeoFigura(), s = new GeoFigura();
  if (kind === 0) {
    // arpa (kinnor)
    m.box(0.04, 0.4, 0.04, C.cedro, { x: -0.1, y: 0.2, rz: 0.15 });
    m.box(0.04, 0.4, 0.04, C.cedro, { x: 0.1, y: 0.2, rz: -0.15 });
    m.box(0.3, 0.04, 0.05, C.cedroOsc, { y: 0.4 });
    m.box(0.2, 0.08, 0.08, C.cedro, { y: 0.02 });
    for (let k = 0; k < 6; k++) m.box(0.006, 0.36, 0.006, "#f0e6c8", { x: -0.08 + k * 0.032, y: 0.21 });
  } else if (kind === 1) {
    // címbalos de bronce
    s.cyl(0.11, 0.11, 0.015, C.bronce, { x: -0.07, y: 0.26, rz: 1.3 }, 18);
    s.cyl(0.11, 0.11, 0.015, C.bronce, { x: 0.07, y: 0.26, rz: -1.3 }, 18);
  } else {
    // salterio (nebel)
    m.lathe([[0, 0], [0.12, 0.02], [0.14, 0.12], [0.08, 0.24], [0, 0.24]], C.cedro, { y: 0, sz: 0.4 }, 10);
    m.box(0.03, 0.34, 0.03, C.cedroOsc, { y: 0.4 });
    for (let k = 0; k < 4; k++) m.box(0.005, 0.4, 0.005, "#f0e6c8", { x: -0.03 + k * 0.02, y: 0.3, z: 0.03 });
  }
  if (!m.empty) g.add(new THREE.Mesh(m.build(), matteFor()));
  if (!s.empty) g.add(new THREE.Mesh(s.build(), shinyMat()));
  return g;
}

// ---------------------------------------------------------------- sombras redondas bajo los pies
export class BlobShadows {
  mesh: THREE.InstancedMesh;
  private n = 0;
  constructor(cap = 160) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(32, 32, 2, 32, 32, 31);
    grad.addColorStop(0, "rgba(0,0,0,0.55)");
    grad.addColorStop(0.6, "rgba(0,0,0,0.28)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    const geo = new THREE.PlaneGeometry(0.75, 0.75).rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -20 }), cap);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
    this.mesh.count = 0;
  }
  begin() {
    this.n = 0;
  }
  add(x: number, y: number, z: number, s = 1) {
    if (this.n >= this.mesh.instanceMatrix.count) return;
    tmpM.makeScale(s, 1, s);
    tmpM.setPosition(x, y + 0.034, z);
    this.mesh.setMatrixAt(this.n++, tmpM);
  }
  end() {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() {
    this.mesh.geometry.dispose();
    const mat = this.mesh.material as THREE.MeshBasicMaterial;
    mat.map?.dispose();
    mat.dispose();
  }
}
