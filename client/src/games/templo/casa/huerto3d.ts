/**
 * El huerto de la casa en 3D (Jerusalén en línea, shared/huerto.ts): se sale a él por la puerta del huerto de la casa
 * por dentro. Tiene sus surcos (tantos como dice el servidor: la casa y la obra «ensanchar»), el pozo del camino o el
 * del barrio (o la cisterna de la casa), el granero, los olivos y la higuera.
 *
 * Se camina como en la casa y cada tarea se hace con su gesto, nunca sola al acercarse:
 * - deslizar el dedo a lo largo del surco para arar con la azada, sembrar, abonar y segar con la hoz;
 * - mantener apretado para regar con el cántaro, para sacar agua del pozo y para guardar las gavillas en el granero;
 * - tocar cada mala hierba para arrancarla y cada ave para espantarla.
 * Al terminar el gesto se le pide la tarea al servidor (server/huerto.ts), que decide; la escena muestra lo que él dice.
 * Las plantas crecen por etapas, las hierbas salen y las aves llegan con el tiempo (con los segundos que dice el
 * servidor), y la lluvia del calendario cae también aquí.
 */
import * as THREE from "three";
import { Vista } from "../motor/vista";
import { BlobShadows, Figure, newRig, type FigureLook, type Rig } from "../three/characters";
import { NavGrid, collide } from "../three/nav";
import { Overlay, Ring } from "../three/overlay";
import { C, GeoBuilder, avanzarMateriales, disposeGroup, matteMat, matteMatViento, mojadoMateriales } from "../three/builder";
import { Follaje, TINTE_MIES, type Racimo } from "../three/follaje";
import { tronco } from "../three/structures";
import { cerrarDibujante, compartido, nuevoDibujante } from "../three/dibujantes";
import { mallaDeLuz } from "../three/llamas";
import { apagarFuegos, luzDeLaHora, nublar, ponerFuegos, titila, type Cielo, type Fuego } from "../three/luces";
import { hierbaCon, type SueloVivo } from "../ciudad/suelo-vivo";
import { ventanaMat } from "../ciudad/casas3d";
import { cuboDePozo } from "../ciudad/barrio3d";
import { bolitas, cesta, saco } from "../ciudad/piezas";
import { LABRADO, TORNO_ALTO, escenaDelHuerto, gavilla } from "./huerto-escena";
import { mezclaDelHuerto, oscuridadDe } from "../ambiente";
import type { TempleAudio } from "../audio";
import { gameStore, type AccionHuertoHud, type HuertoHud } from "../store";
import type { Circle, Rect, V2 } from "../layout";
import { relojEnLinea } from "@shared/calendario";
import { diaEnJerusalen } from "@shared/anio";
import { ETAPAS, HERRAMIENTAS, NOMBRE_CALIDAD, NOMBRE_FUENTE, etapaDe, type SemillaId } from "@shared/huerto";
import { articulo, type MercadoEstado, type Parcela, type RopaVista } from "@shared/mercado";
import { Entrada, vibrar } from "../motor/entrada";
import { CamaraCerca, entre, haciaElPiso, SOBRE_LA_CABEZA } from "../motor/camara";
import { Lluvia } from "../ciudad/clima";

// ---------------------------------------------------------------- el plano del huerto (metros)
const LARGO = 4.8;
const ANCHO = 0.62;
const SEP = 1.3;
const TRAMOS = 12;
/**
 * El muro de la casa con su puerta va al fondo (norte); el campo baja hacia la cámara (sur): el primer surco es el más
 * cerca de la casa.
 */
const Z0 = -1.35;
const ZCASA = -3.6;
const PUERTA: V2 = [0, -3.08];
const POZO: V2 = [-4.35, -0.75];
const GRANERO: V2 = [4.75, -0.4];
/** Donde se apilan las gavillas segadas mientras nadie las lleva al granero. */
const GAVILLAS: V2 = [3.0, -2.6];
const PLAYER_R = 0.22;
/** Del pasillo de atrás del surco (entre el surco y la casa): ahí se pone quien trabaja, mirando a la cámara. */
const PASILLO = ANCHO / 2 + 0.37;
/** Lo que mide cada zona de la escena quieta, y el asa del cubo del pozo (de ahí sale la soga). */
const ZONA = 13, ASA_DEL_CUBO = 0.35;

const zSurco = (i: number) => Z0 + i * SEP;
const xTramo = (k: number) => -LARGO / 2 + ((k + 0.5) * LARGO) / TRAMOS;

export type AccionHuerto = "arar" | "sembrar" | "regar" | "llenar" | "hierbas" | "aves" | "abonar" | "cosechar" | "granero";
export type RespuestaHuerto = MercadoEstado & {
  message?: string;
  cosecha?: { bien: "harina" | "aceite"; cuanto: number; estrellas: number; comidas: number; hoz: number; rincon?: number };
  gozoHuerto?: number;
  tareasCumplidas?: { titulo: string; icono: string; gozo: number }[];
  tareasTodas?: number;
  quitadas?: number;
  espantadas?: string;
  guardado?: { harina: number; aceite: number };
  quedan?: { harina: number; aceite: number };
};

export type HuertoOpts = {
  audio: TempleAudio;
  look: FigureLook;
  ropa?: RopaVista;
  /** El nivel de la casa: el muro con la puerta se ve como la casa (la tienda, adobe o piedra). */
  nivel: number;
  alSalir: () => void;
  /** Pide la tarea al servidor; vuelve el estado nuevo, o null si no se pudo (el mensaje ya se mostró). */
  pedir: (accion: AccionHuerto, body: Record<string, unknown>) => Promise<RespuestaHuerto | null>;
};

type GestoDeslizar = { tipo: "deslizar"; accion: "arar" | "sembrar" | "abonar" | "cosechar"; surco: number; extra: Record<string, unknown>; tramos: boolean[]; ultimo: number | null; dedoX: number | null };
type GestoMantener = { tipo: "mantener"; accion: "regar" | "llenar" | "granero"; surco: number | null; progreso: number; apretado: boolean };
type GestoTocar = { tipo: "tocar"; accion: "hierbas" | "aves"; surco: number };
type Gesto = (GestoDeslizar | GestoMantener | GestoTocar) & { terminado: boolean };

type SurcoVisual = { g: THREE.Group; tramos: THREE.Group[]; hierbas: THREE.Group[]; firma: string };
type Ave = {
  g: THREE.Group;
  alas: THREE.Object3D[];
  surco: number;
  x: number;
  y: number;
  z: number;
  t: number;
  estado: "llega" | "come" | "vuela";
  desde: THREE.Vector3;
  vel: THREE.Vector3;
};
type Particula = { o: THREE.Object3D; v: THREE.Vector3; vida: number; max: number; gira?: number; cae?: boolean; encoge?: boolean; /** su forma es compartida: no se libera */ compartida?: boolean };

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function turn(a: number, b: number, k: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * Math.min(1, k);
}

const tiempo = (s: number) => {
  const m = Math.floor(s / 60);
  return m >= 1 ? `${m} min` : `${Math.max(1, Math.ceil(s))} s`;
};

/** Lo armado, en su malla (con sus hojas, si tiene). Con `viento` se mece: más arriba que abajo, el pie queda quieto en la tierra. */
function malla(b: GeoBuilder, sombra = true, viento = false): THREE.Object3D {
  const hojas = b.follaje.vacio ? null : b.follaje.malla(sombra);
  if (b.empty) return hojas ?? new THREE.Group();
  const m = new THREE.Mesh(b.build(), viento ? matteMatViento() : matteMat());
  m.castShadow = sombra;
  m.receiveShadow = true;
  if (hojas) m.add(hojas);
  return m;
}

/**
 * El corte del surco ([desplazamiento, alto, tono]): arado, dos lomos redondeados con su hondonada (más oscura) y la
 * tierra que baja a los lados; sin arar, un lomo bajo y duro.
 */
const PERFIL_ARADO: [number, number, number][] = [
  [-0.41, 0.012, 0.78], [-0.33, 0.045, 0.86], [-0.24, 0.1, 1.0], [-0.15, 0.122, 1.08], [-0.07, 0.098, 0.95], [0, 0.072, 0.8],
  [0.07, 0.098, 0.95], [0.15, 0.122, 1.08], [0.24, 0.1, 1.0], [0.33, 0.045, 0.86], [0.41, 0.012, 0.78],
];
const PERFIL_DURO: [number, number, number][] = [[-0.41, 0.012, 0.85], [-0.28, 0.04, 0.96], [-0.1, 0.055, 1.02], [0.1, 0.055, 1.02], [0.28, 0.04, 0.96], [0.41, 0.012, 0.85]];

/**
 * La tierra de un surco: el corte que corre a lo largo del surco, con los extremos que bajan redondeados y el lomo que
 * sube y baja un poco (la azada no deja nada parejo). Sin azar: lo que se siembra encima sale igual que antes.
 */
function tierraDelSurco(z: number, arado: boolean, color: string, semilla: number, x0 = -LARGO / 2 - 0.12, x1 = LARGO / 2 + 0.12): THREE.BufferGeometry {
  // en la orilla toma el color de lo labrado de alrededor: no queda una faja cortada con regla
  const orilla = new THREE.Color(LABRADO);
  const perfil = arado ? PERFIL_ARADO : PERFIL_DURO, n = Math.max(4, Math.round((x1 - x0) * 10)), m = perfil.length;
  const base = new THREE.Color(color);
  const f = semilla * 1.7;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const punta = Math.sqrt(Math.max(0, Math.min(1, (x - x0) / 0.16, (x1 - x) / 0.16)));
    const onda = 1 + Math.sin(x * 7.3 + f) * 0.1 + Math.sin(x * 13.7 + f * 2.3) * 0.06;
    const ancho = (0.62 + 0.38 * punta) * (1 + Math.sin(x * 5.1 + f) * 0.06 + Math.sin(x * 11.7 + f * 1.9) * 0.045);
    for (const [dz, h, tono] of perfil) {
      pos.push(x, 0.012 + (h - 0.012) * onda * punta, z + dz * ancho);
      const k = tono * (1 + Math.sin(x * 21 + dz * 37 + f) * 0.04), q = Math.max(Math.min(1, Math.max(0, (Math.abs(dz) - 0.24) / 0.17)), 1 - punta);
      col.push(base.r * k + (orilla.r - base.r * k) * q, base.g * k + (orilla.g - base.g * k) * q, base.b * k + (orilla.b - base.b * k) * q);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m - 1; j++) {
      const a = i * m + j, b = a + 1, c = a + m, d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const sin = g.toNonIndexed();
  g.dispose();
  return sin;
}

// ---------------------------------------------------------------- herramientas y lo que se lleva (en la mano)
/** La azada: el mango de madera y la hoja de hierro (o de madera endurecida), que mira hacia quien ara. */
function herramientaAzada(hierro: boolean): THREE.Group {
  const b = new GeoBuilder({ cantos: 0.004 });
  const hoja = hierro ? "#767b83" : "#8a6a42", capa = hierro ? "metal" : "viga";
  b.con("viga").cyl(0.014, 0.019, 0.96, "#96704a", { y: -0.34 }, 9);
  b.con(capa).cyl(0.028, 0.026, 0.06, hierro ? "#5a5f66" : "#6f5433", { y: -0.8 }, 10);
  // la hoja se abre hacia el filo, que está gastado y brilla
  b.box(0.1, 0.018, 0.07, hoja, { y: -0.806, z: -0.045, rx: 0.16 });
  b.box(0.14, 0.015, 0.08, hoja, { y: -0.82, z: -0.115, rx: 0.2 });
  b.box(0.155, 0.007, 0.03, hierro ? "#c3c8ce" : "#a98757", { y: -0.832, z: -0.165, rx: 0.24 });
  const g = new THREE.Group();
  g.add(malla(b, false));
  return g;
}
/** La hoz: el mango corto y la hoja curva (de piedra o de hierro). */
function herramientaHoz(hierro: boolean): THREE.Group {
  const b = new GeoBuilder();
  b.con("viga").lathe([[0, -0.12], [0.02, -0.115], [0.022, -0.09], [0.015, -0.04], [0.018, 0.03], [0.016, 0.055], [0, 0.058]], "#7d5a3b", {}, 9);
  b.con("metal").torus(0.017, 0.004, "#6d4a2a", { y: -0.108, rx: Math.PI / 2 }, 4, 9);
  // la hoja sale del mango y vuelve hacia adentro, para cortar trayéndola: ancha, delgada y con el filo claro
  const hoja = { x: -0.115, y: -0.13, rz: -Math.PI * 1.12 };
  b.con(hierro ? "metal" : "campo").add(new THREE.TorusGeometry(0.118, 0.014, 5, 18, Math.PI * 1.12), hierro ? "#80858d" : "#8d8475", { ...hoja, sz: 0.4 });
  b.add(new THREE.TorusGeometry(0.106, 0.005, 4, 18, Math.PI * 1.1), hierro ? "#cfd4da" : "#b8ae9c", { ...hoja, sz: 0.5 });
  const g = new THREE.Group();
  g.add(malla(b, false));
  return g;
}
/** El cántaro derecho y volcado, visto desde los brazos que lo llevan al frente. */
const CANTARO_DERECHO = 1.2, CANTARO_VOLCADO = 2.85;
/** El cántaro de barro (o el grande), con agua o vacío. */
function herramientaCantaro(grande: boolean): THREE.Group {
  const k = grande ? 1.25 : 1;
  const b = new GeoBuilder();
  b.con("barro").lathe([[0, 0], [0.05 * k, 0.005 * k], [0.095 * k, 0.07 * k], [0.105 * k, 0.13 * k], [0.09 * k, 0.2 * k], [0.045 * k, 0.26 * k], [0.04 * k, 0.29 * k], [0.056 * k, 0.32 * k], [0.044 * k, 0.32 * k], [0.03 * k, 0.28 * k]], "#b8673a", { y: -0.15 * k }, 18);
  b.torus(0.05 * k, 0.005 * k, "#e0c9a0", { y: 0.075 * k, rx: Math.PI / 2 }, 4, 18);
  for (const sx of [-1, 1]) b.torus(0.032 * k, 0.009 * k, "#a35a32", { x: sx * 0.072 * k, y: 0.095 * k }, 5, 12);
  // entre las dos manos; se vuelca girando el grupo de adentro (animarGesto)
  const dentro = malla(b, false);
  dentro.name = "cantaro";
  dentro.position.set(-0.112, -0.01, 0);
  dentro.rotation.x = CANTARO_DERECHO;
  const g = new THREE.Group();
  g.add(dentro);
  return g;
}
/** La bolsa de las semillas (o la canasta del abono). */
function herramientaBolsa(abono: boolean): THREE.Group {
  const b = new GeoBuilder();
  if (abono) {
    cesta(b, { y: -0.17, z: 0.05, ry: 0, sx: 0.62, sy: 0.72, sz: 0.62 }, "nada", { asa: true });
    b.con("surco").sphere(0.1, "#4a3320", { y: -0.075, z: 0.05, sy: 0.35 }, 10, 5, Math.PI * 2, Math.PI / 2);
  } else {
    saco(b, { y: -0.2, z: 0.045, ry: 0, rz: 0, sx: 0.55, sy: 0.72, sz: 0.55 }, { abierto: true });
  }
  // cuelga derecha de la mano izquierda, que va al frente
  const dentro = malla(b, false);
  dentro.rotation.x = 0.56;
  const g = new THREE.Group();
  g.add(dentro);
  return g;
}
/** Las gavillas a cuestas (o la cesta de olivas). */
function cargaDeGavillas(aceite: boolean): THREE.Group {
  const b = new GeoBuilder();
  if (aceite) cesta(b, { y: 0.47, z: -0.25, ry: 0, sx: 0.95, sy: 1.15, sz: 0.95 }, "aceitunas");
  else {
    // tres haces atados con su soga, con las espigas hacia arriba
    for (const [x, z, rz] of [[-0.1, -0.2, 0.16], [0.1, -0.2, -0.16], [0, -0.29, 0.02]] as const) gavilla(b, { x, y: 0.28, z, rz, rx: -0.06, sx: 1.15, sy: 1.4, sz: 1.15 });
    b.con("paja").torus(0.17, 0.014, "#94713f", { y: 0.6, z: -0.23, rx: Math.PI / 2, sz: 1, sy: 0.72 }, 4, 16);
  }
  const g = new THREE.Group();
  g.add(malla(b, false));
  return g;
}

// ---------------------------------------------------------------- las plantas, las hierbas y las aves
/**
 * Las hojas angostas del cereal que nace (y las de las malas hierbas): cada una en dos tramos, ancha abajo y doblada en la punta.
 * Se ven por los dos lados y la luz las toma como al suelo donde crecen.
 */
function briznas(b: GeoBuilder, x: number, y: number, z: number, o: { n: number; alto: number; ancho: number; abre: number; abajo: string; arriba: string }, rnd: () => number) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], a0 = rnd() * 6.28;
  const abajo = new THREE.Color(o.abajo), arriba = new THREE.Color(o.arriba), medio = abajo.clone().lerp(arriba, 0.55);
  for (let i = 0; i < o.n; i++) {
    const a = a0 + (i / o.n) * Math.PI * 2 + rnd() * 0.7, dx = Math.cos(a), dz = Math.sin(a), alto = o.alto * (0.75 + rnd() * 0.4), inc = o.abre * (0.5 + rnd() * 0.8);
    const en = (t: number, inclina: number, de: [number, number, number]): [number, number, number] => [de[0] + dx * Math.sin(inclina) * alto * t, de[1] + Math.cos(inclina) * alto * t, de[2] + dz * Math.sin(inclina) * alto * t];
    const p0: [number, number, number] = [x + dx * o.ancho * 0.4, y, z + dz * o.ancho * 0.4], p1 = en(0.55, inc, p0), p2 = en(0.5, inc + 0.55, p1);
    const lado = (q: [number, number, number], s: number): [number, number, number] => [q[0] - dz * o.ancho * s, q[1], q[2] + dx * o.ancho * s];
    const v = [lado(p0, 0.5), lado(p0, -0.5), lado(p1, -0.36), lado(p1, 0.36), p2], c = [abajo, abajo, medio, medio, arriba];
    for (const [q, w, r] of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) for (const k of [q, w, r, q, r, w]) {
      pos.push(...v[k]);
      nor.push(dx * 0.25, 0.95, dz * 0.25);
      col.push(c[k].r, c[k].g, c[k].b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  b.raw(g, "liso");
}

/** La tierra de los surcos: sin arar, arada y recién regada. */
const TIERRA = { dura: "#ad9067", arada: "#6d4d32", mojada: "#4b3523" };
/** Lo que crece en el surco en las etapas 1 a 4 (Marcos 4:28): la hierba, la caña, la espiga y el grano lleno. */
const MIES: { racimo: Racimo; alto: number; hileras: number[]; /** cuánto se recuesta, para verse de arriba */ echa: number }[] = [
  { racimo: "brotes", alto: 0.24, hileras: [-0.17, 0, 0.17], echa: 0.55 },
  { racimo: "brotes", alto: 0.42, hileras: [-0.23, -0.08, 0.07, 0.22], echa: 0.26 },
  { racimo: "mies", alto: 0.56, hileras: [-0.25, -0.12, 0, 0.12, 0.25], echa: 0.1 },
  { racimo: "trigal", alto: 0.64, hileras: [-0.25, -0.12, 0, 0.12, 0.25], echa: 0.1 },
];
/** Lo que hay en un tramo del surco según la semilla y su etapa (Marcos 4:28). */
function plantasDelTramo(b: GeoBuilder, s: SemillaId, e: number, k: number, z: number, rnd: () => number) {
  const x = xTramo(k);
  if (s === "olivo") {
    // tres olivos por surco
    if (k % 4 !== 1) return;
    const xo = x + 0.2, tinte = Follaje.tinte("olivo", rnd() < 0.5 ? "#7b8a5c" : "#86946a");
    // el alcorque: la tierra levantada alrededor, que guarda el agua
    b.con("surco").torus(0.2, 0.05, "#5f452c", { x: xo, y: 0.1, z, rx: Math.PI / 2, sz: 0.7 }, 5, 14).con(null);
    if (e < 2) {
      const alto = e === 0 ? 0.2 : 0.36;
      b.con("corteza").cyl(0.009, 0.014, alto, "#77634a", { x: xo, y: 0.08 + alto / 2, z, rz: 0.06 }, 6).con(null);
      b.follaje.mata("olivo", [xo, 0.1, z], e === 0 ? 0.2 : 0.4, e === 0 ? 0.24 : 0.44, { n: 2 + e, tinte });
      return;
    }
    const alto = [0, 0, 0.42, 0.56, 0.62][e], r = [0, 0, 0.21, 0.29, 0.32][e];
    tronco(b, xo, 0.06, z, alto, 0.03 + e * 0.012);
    const copas = [[0, 0.55, 0, 1], [0.62, 0.12, 0.2, 0.74], [-0.6, 0.18, -0.12, 0.78], [0.08, 0.2, 0.55, 0.68]];
    for (const [dx, dy, dz, q] of copas) b.hojas("olivo", r * q, e === 2 ? "#86946a" : "#7b8a5c", { x: xo + dx * r, y: alto + dy * r + 0.08, z: z + dz * r, sy: 0.82 }, 9);
    // la flor blanca, y después las aceitunas, asomadas entre las hojas de afuera
    if (e >= 3) for (let i = 0; i < 18; i++) {
      const [dx, dy, dz, q] = copas[i % 4], a = rnd() * Math.PI * 2, c = rnd() * 1.2 - 0.25, d = r * q * (0.8 + rnd() * 0.14), fruto = rnd();
      b.con("liso").sphere(e === 3 ? 0.015 : 0.024, e === 3 ? "#f6f0df" : fruto < 0.65 ? "#3b2a3f" : "#61702f", { x: xo + dx * r + Math.cos(a) * Math.cos(c) * d, y: alto + dy * r + 0.08 + Math.sin(c) * d * 0.82, z: z + dz * r + Math.sin(a) * Math.cos(c) * d, sy: e === 3 ? 1 : 1.3 }, 7, 5).con(null);
    }
    return;
  }
  const cebada = s === "cebada";
  if (e === 0) {
    // la semilla recién caída, a medio tapar
    for (const dz of [-0.14, 0.14])
      for (let i = 0; i < 3; i++) {
        const xx = x + (i - 1) * 0.13 + (rnd() - 0.5) * 0.05, zz = z + dz + (rnd() - 0.5) * 0.06;
        b.con("surco").sphere(0.034, "#5a4028", { x: xx, y: 0.115, z: zz, sy: 0.5 }, 6, 3).con(null);
        bolitas(b, [[xx + 0.03, 0.128, zz + 0.012], [xx - 0.02, 0.13, zz - 0.02]], 0.012, cebada ? "#e6d59a" : "#d9b765", 0.75);
      }
    return;
  }
  // el sembrado parado en hileras a lo largo del surco, más alto en el medio, y una mata de lado en cada tramo
  const { racimo, alto, hileras, echa } = MIES[e - 1], tinte = TINTE_MIES[cebada ? "cebada" : "trigo"][e - 1];
  const mata = (xx: number, zz: number, giro: number, k: number) =>
    b.follaje.parada(racimo, [xx, 0.05, zz], 0.42 + rnd() * 0.12, alto * k * (0.86 + rnd() * 0.24), { tinte, giro, recuesta: echa + rnd() * 0.24, claro: 0.9 + rnd() * 0.18 });
  for (const dz of hileras) mata(x + (rnd() - 0.5) * 0.12, z + dz + (rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.6, 1 - Math.abs(dz) * 0.5);
  if (e > 1) mata(x + (rnd() - 0.5) * 0.3, z + (rnd() - 0.5) * 0.3, (rnd() < 0.5 ? -1 : 1) * (0.5 + rnd() * 0.4), 1);
  // entre hilera e hilera, las matas de adentro en su sombra: así de arriba no se ve la tierra
  if (e > 1) b.follaje.parada(racimo, [x, 0.05 + alto * 0.34, z + 0.28], (LARGO / TRAMOS) * 1.3, 0.56, { tinte, recuesta: 1.42, claro: 0.62 });
}

/** Una mala hierba (un cardo: espinoso, con su flor morada: Oseas 10:8), lista para arrancarse de un toque. */
function malaHierba(rnd: () => number): THREE.Group {
  const b = new GeoBuilder();
  briznas(b, 0, 0.02, 0, { n: 9, alto: 0.24, ancho: 0.05, abre: 1.0, abajo: "#3f5a2c", arriba: "#8a9c62" }, rnd);
  briznas(b, 0, 0.06, 0, { n: 6, alto: 0.2, ancho: 0.034, abre: 0.6, abajo: "#4a6a32", arriba: "#9aab70" }, rnd);
  for (const [a, alto, r] of [[0.4, 0.36, 0.03], [2.6, 0.29, 0.024], [4.7, 0.25, 0.02]]) {
    const x = Math.cos(a) * 0.05, z = Math.sin(a) * 0.05;
    b.con("liso").cyl(0.006, 0.01, alto, "#5a7a3a", { x: x * 0.7, y: alto / 2, z: z * 0.7, rx: Math.sin(a) * 0.14, rz: -Math.cos(a) * 0.14 }, 5);
    // el botón espinoso y el penacho morado
    b.sphere(r, "#6f8a4a", { x: x * 1.35, y: alto + r * 0.4, z: z * 1.35 }, 8, 6);
    b.cyl(r * 1.25, r * 0.6, r * 1.5, "#8f4aa3", { x: x * 1.4, y: alto + r * 1.6, z: z * 1.4 }, 9);
    b.cone(r * 0.95, r * 0.9, "#b877c8", { x: x * 1.4, y: alto + r * 2.6, z: z * 1.4 }, 9);
  }
  const g = new THREE.Group();
  g.add(malla(b, false));
  return g;
}

/** Un ave (un gorrión): cuerpo, cabeza, pico, cola y dos alas que se mueven. */
function construirAve(rnd: () => number): { g: THREE.Group; alas: THREE.Object3D[] } {
  const g = new THREE.Group();
  const b = new GeoBuilder();
  const plumas = rnd() < 0.5 ? "#7a6a58" : "#8a7560";
  b.sphere(0.06, plumas, { sx: 1.35, sy: 1, sz: 1 }, 8, 6);
  b.sphere(0.05, "#d8c8a8", { x: 0.01, y: -0.02, sx: 1.2, sy: 0.7, sz: 0.85 }, 6, 4);
  b.sphere(0.04, plumas, { x: 0.07, y: 0.045 }, 8, 6);
  b.cone(0.014, 0.04, "#e0a030", { x: 0.115, y: 0.04, rz: -Math.PI / 2 }, 5);
  for (const sg of [-1, 1]) b.sphere(0.008, C.negro, { x: 0.095, y: 0.055, z: sg * 0.028 }, 4, 3);
  b.box(0.08, 0.012, 0.05, "#5a4a3a", { x: -0.1, y: 0.02, rz: 0.35 });
  for (const sg of [-1, 1]) b.cyl(0.004, 0.004, 0.05, "#c08a40", { x: 0.0, y: -0.07, z: sg * 0.02 }, 3);
  g.add(malla(b, false));
  const alas: THREE.Object3D[] = [];
  for (const sg of [-1, 1]) {
    const ab = new GeoBuilder();
    ab.box(0.09, 0.01, 0.07, "#5f5040", { z: sg * 0.035 });
    const ala = malla(ab, false);
    ala.position.set(-0.005, 0.03, sg * 0.04);
    g.add(ala);
    alas.push(ala);
  }
  return { g, alas };
}

// ---------------------------------------------------------------- el mundo del huerto
export class HuertoWorld {
  private _estado: MercadoEstado;
  private recibido = performance.now();
  readonly audio: TempleAudio;
  private opts: HuertoOpts;
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  /** La tubería de imagen (motor/vista.ts): tono, gradación, oclusión, resplandor y calidad. */
  private vista: Vista | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  private hemi = new THREE.HemisphereLight("#fff1d8", "#6a5a3a", 1.1);
  private sol = new THREE.DirectionalLight("#fff0d0", 1.5);
  private estaticos = new THREE.Group();
  /** El cielo (aquí la cámara mira al suelo: solo pone el color del fondo y de la niebla) y las ventanas encendidas, de noche. */
  private cielo: Cielo = { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, night: { value: 0 }, sunDir: { value: new THREE.Vector3() } };
  private ventanas: THREE.Mesh | null = null;
  private sombraDe = "";
  /** La hierba con viento junto al cerco, al muro y a los árboles (ciudad/suelo-vivo.ts). */
  private hierba: SueloVivo | null = null;
  /** De noche, la luz de la casa que sale por la puerta y la lámpara de al lado (three/luces.ts); y cuánto es de día (updateLuz). */
  private luzPuerta: Fuego = { x: 0, y: 1.05, z: ZCASA + 0.3, fuerza: 0, recorte: [-6.6, ZCASA - 0.05, 6.6, 40], alto: [-0.3, 3], alcance: 5.5 };
  private lampara: Fuego = { x: -0.86, y: 1.42, z: ZCASA + 0.34, fuerza: 0, recorte: [-6.6, ZCASA - 0.05, 6.6, 40], alto: [-0.3, 3], alcance: 6 };
  private dia = 1;
  private surcos: SurcoVisual[] = [];
  private gavillasG = new THREE.Group();
  private efectos = new THREE.Group();
  private particulas: Particula[] = [];
  private aves: Ave[] = [];
  /** El cubo del pozo y su soga (se mueven al sacar agua). */
  private cubo: THREE.Group | null = null;
  private soga: THREE.Object3D | null = null;
  private overlay: Overlay;
  private entrada: Entrada;
  private sombras = new BlobShadows(4);
  private lluvia: Lluvia;
  private player: { fig: Figure; rig: Rig; vx: number; vz: number; step: number };
  private puerta: { ring: Ring; etiqueta: HTMLDivElement; inside: boolean };
  private etiquetas: { el: HTMLDivElement; p: THREE.Vector3 }[] = [];
  private rects: Rect[] = [];
  private circles: Circle[] = [];
  private nav: NavGrid | null = null;
  private ruta: V2[] = [];
  private marca: Ring;
  private marcaT = 0;
  private stepAlt = false;
  private camTarget = new THREE.Vector3();
  private camDist = 9;
  private camPh = 0.95;
  private camCerca = new CamaraCerca();
  private gesto: Gesto | null = null;
  private capa: HTMLDivElement;
  private esperando = false;
  private llevando = false;
  private enMano: { id: string; g: THREE.Group; lado: "L" | "R" } | null = null;
  private carga: THREE.Group | null = null;
  private avisoTemporal: { texto: string; hasta: number } | null = null;
  private refrescoEn = 0;
  private ultimoRefresco = 0;
  /** Donde termina el campo, hacia la cámara. */
  private zSur = 0;
  private raf = 0;
  private last = 0;
  private running = true;
  private paused = false;
  private time = 0;
  private hudT = 0;
  private relojT = 0;
  private w = 1;
  private h = 1;
  private resizeObs: ResizeObserver;

  constructor(container: HTMLElement, estado: MercadoEstado, opts: HuertoOpts) {
    this.container = container;
    this._estado = estado;
    this.opts = opts;
    this.audio = opts.audio;
    this.audio.lugar("huerto");
    const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    this.renderer = nuevoDibujante({ antialias: !coarse || (window.devicePixelRatio || 1) < 2, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // la sombra se vuelve a hacer solo cuando algo cambia o el sol camina (updateLuz)
    this.renderer.shadowMap.autoUpdate = false;
    const canvas = this.renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none;outline:none;position:absolute;inset:0";
    canvas.setAttribute("aria-label", "El huerto de tu casa");
    container.appendChild(canvas);

    // la capa de los gestos: mientras se hace una tarea, el dedo trabaja el surco (no mueve al personaje)
    this.capa = document.createElement("div");
    this.capa.style.cssText = "position:absolute;inset:0;touch-action:none;display:none;z-index:2;cursor:crosshair";
    this.capa.setAttribute("data-testid", "huerto-capa-gesto");
    container.appendChild(this.capa);
    this.capa.addEventListener("pointerdown", this.onGestoDown);
    this.capa.addEventListener("pointermove", this.onGestoMove);
    this.capa.addEventListener("pointerup", this.onGestoUp);
    this.capa.addEventListener("pointercancel", this.onGestoUp);

    // la luz del día (y de noche, la luna) y su sombra, que alcanza todo el huerto y el pie de la casa
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
    const sc = this.sol.shadow.camera;
    sc.left = -11;
    sc.right = 11;
    sc.top = 9;
    sc.bottom = -9;
    sc.near = 1;
    sc.far = 60;
    this.sol.shadow.bias = -0.0005;
    this.sol.shadow.normalBias = 0.03;
    this.scene.add(this.hemi, this.sol, this.sol.target);
    this.scene.background = new THREE.Color();
    this.scene.fog = new THREE.Fog("#f8d9b8", 16, 60);
    this.lluvia = new Lluvia(coarse, 0, { radio: 16, alto: 14, anillo: 0.6 });
    this.scene.add(this.lluvia.group);

    this.zSur = zSurco(Math.max(1, estado.huerto.length) - 1) + 1.6;
    this.construirEscenario();
    this.scene.add(this.estaticos, this.gavillasG, this.efectos, this.sombras.mesh);
    this.overlay = new Overlay(container, this.camera);

    // quien sale de la casa: aparece en la puerta del huerto, mirando al campo
    const fig = new Figure(opts.look);
    fig.setRopa(opts.ropa);
    const rig = newRig(PUERTA[0], PUERTA[1] + 0.7);
    rig.yaw = 0;
    this.player = { fig, rig, vx: 0, vz: 0, step: 0 };
    this.scene.add(fig.root);
    this.camTarget.set(rig.x, 0, rig.z + 1.5);

    const ring = new Ring(0.45, "#ffe08a", true);
    ring.set(PUERTA[0], 0.02, PUERTA[1]);
    this.scene.add(ring.mesh);
    this.puerta = { ring, etiqueta: this.overlay.make("tpl-pad", "🏠 Volver a la casa"), inside: false };
    this.marca = new Ring(0.4, "#ffffff", false);
    this.marca.mesh.visible = false;
    this.scene.add(this.marca.mesh);
    // los letreros del pozo y del granero
    for (const [texto, x, z, y] of [
      [`🏺 ${NOMBRE_FUENTE[estado.labranza?.fuente ?? "pozo"]}`, POZO[0], POZO[1], 2.0],
      [estado.labranza?.granero ? "🌾 El granero (con tu granero de las obras)" : "🌾 El granero", GRANERO[0], GRANERO[1], 2.75],
    ] as [string, number, number, number][]) {
      const el = this.overlay.make("tpl-tag", texto);
      this.etiquetas.push({ el, p: new THREE.Vector3(x, y, z) });
    }

    this.dibujarTodo();
    this.reconstruirChoques();
    this.entrada = new Entrada(container, canvas, this.overlay, { ocupado: () => gameStore.busy || !!this.gesto, alPrimerToque: () => this.audio.ensure() });
    document.addEventListener("visibilitychange", this.onVisibility);
    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);
    this.resize();
    const lab = estado.labranza;
    if (lab && lab.gavillas.harina + lab.gavillas.aceite > 0) this.aviso("Tienes gavillas segadas junto al camino: llévalas al granero.", 6000);
    else this.aviso("Camina hasta un surco y elige qué hacer. Cada tarea se hace con tu dedo.", 6000);
    this.pushHud();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  get estado(): MercadoEstado {
    return this._estado;
  }

  // ================================================================ el escenario fijo
  /** Cuánto verdea el campo según la estación del año (verde en las lluvias, dorado en la siega, seco en verano). */
  private verdor(): number {
    const e = diaEnJerusalen().estacion.id;
    return e === "invierno" || e === "siembra" ? 1 : e === "cebada" ? 0.8 : e === "trigo" ? 0.4 : e === "verano" ? 0.05 : 0.2;
  }

  private construirEscenario() {
    const g = this.estaticos;
    for (const c of [...g.children]) {
      g.remove(c);
      disposeGroup(c);
    }
    this.hierba?.dispose();
    const lab = this._estado.labranza, verde = this.verdor(), cisterna = lab?.fuente === "cisterna";
    const e = escenaDelHuerto(
      { largo: LARGO, z0: Z0, zCasa: ZCASA, zSur: this.zSur, finCampo: zSurco(this._estado.huerto.length - 1) + 0.75, pozo: POZO, granero: GRANERO },
      { nivel: this.opts.nivel, cisterna, granero: lab?.granero ?? false, ovejas: lab?.abono.ovejas ?? 0, verde },
    );
    this.rects = e.rects;
    this.circles = e.circles;
    // por zonas: la cámara dibuja solo las que tiene delante
    for (const b of e.m.zonas(ZONA)) g.add(malla(b));
    g.add(e.telas.malla());
    this.hierba = hierbaCon(e.matas, 0.12 + verde * 0.7, 23);
    g.add(this.hierba.grupo);
    this.ventanas = mallaDeLuz(e.v, ventanaMat(), false);
    if (this.ventanas) g.add(this.ventanas);
    // el cubo del pozo, con su soga hasta el torno
    const cb = new GeoBuilder(), sb = new GeoBuilder();
    cuboDePozo(cb, {}, cisterna);
    sb.con("paja").cyl(0.009, 0.009, 1, "#d3c19a", { y: 0.5 }, 5);
    this.soga = malla(sb, false);
    this.soga.position.y = ASA_DEL_CUBO;
    this.cubo = new THREE.Group();
    this.cubo.add(malla(cb, false), this.soga);
    this.cubo.position.set(POZO[0], 0, POZO[1] + 0.085);
    g.add(this.cubo);
    this.bajarCubo(0);
    this.renderer.shadowMap.needsUpdate = true;
  }

  /** Baja el cubo hasta el agua y lo sube (0 arriba, 1 en el agua); la soga llega siempre hasta el torno. */
  private bajarCubo(k: number) {
    if (!this.cubo || !this.soga) return;
    this.cubo.position.y = 0.74 - k * 0.5;
    this.soga.scale.y = TORNO_ALTO - 0.05 - this.cubo.position.y - ASA_DEL_CUBO;
  }

  // ================================================================ los surcos
  /** Cómo está un surco ahora en la pantalla (con el tiempo que pasó desde lo que dijo el servidor). */
  private ahoraDe(n: number): { p: Parcela; faltan: number; etapa: number; hierbas: number; aves: boolean; avesPronto: number | null } {
    const p = this._estado.huerto[n];
    const pasado = (performance.now() - this.recibido) / 1000;
    const faltan = p.semilla ? Math.max(0, (p.faltan ?? 0) - pasado) : 0;
    const etapa = p.semilla ? etapaDe(p.total ? 1 - faltan / p.total : 1) : 0;
    const hierbas = Math.min(3, (p.hierbas ?? 0) + (p.semilla && p.hierbaEn != null && pasado >= p.hierbaEn ? 1 : 0));
    let aves = !!p.aves && (p.avesHasta == null || pasado < p.avesHasta);
    if (!p.aves && p.semilla && p.avesEn != null && pasado >= p.avesEn) aves = true;
    return { p, faltan, etapa, hierbas, aves, avesPronto: !p.aves && p.avesEn != null ? Math.max(0, p.avesEn - pasado) : null };
  }

  private dibujarTodo() {
    const n = this._estado.huerto.length;
    while (this.surcos.length > n) {
      const sv = this.surcos.pop()!;
      this.scene.remove(sv.g);
      disposeGroup(sv.g);
    }
    for (let i = 0; i < n; i++) this.dibujarSurco(i);
    this.dibujarGavillas();
  }

  /**
   * Vuelve a dibujar un surco si cambió lo que se ve (la tierra, lo sembrado y su etapa, el riego, el abono, las hierbas). Para
   * segarlo va `partido` en sus tramos: cada uno cae por su lado (lo demás del tiempo, todo en una malla).
   */
  private dibujarSurco(i: number, forzar = false, partido = false) {
    const a = this.ahoraDe(i);
    const p = a.p;
    const firma = `${p.semilla}|${a.etapa}|${p.arado ? 1 : 0}|${p.regado ? 1 : 0}|${p.abono ? 1 : 0}|${a.hierbas}`;
    const antes = this.surcos[i];
    if (antes && antes.firma === firma && !forzar) return;
    if (antes) {
      this.scene.remove(antes.g);
      disposeGroup(antes.g);
    }
    const z = zSurco(i);
    const g = new THREE.Group();
    const rnd = mulberry32(1000 + i * 31 + (p.plantado ? p.plantado.length : 0));
    // la tierra
    const b = new GeoBuilder();
    const arado = !!p.arado || !!p.semilla;
    const mojado = !!p.regado;
    const lugar = (ancho: number, y: number) => ({ x: (rnd() - 0.5) * LARGO, y, z: z + (rnd() - 0.5) * ancho });
    b.raw(tierraDelSurco(z, arado, arado ? (mojado ? TIERRA.mojada : TIERRA.arada) : TIERRA.dura, i + 1), arado ? "surco" : "tierra");
    if (arado) {
      // los terrones que dejó la azada y, recién regado, el agua en la hondonada de en medio
      for (let k = 0; k < 34; k++) b.con("surco").sphere(0.018 + rnd() * 0.026, mojado ? "#4d3724" : "#785636", { ...lugar(0.62, 0.105), sy: 0.7, ry: rnd() * 6 }, 5, 3);
      if (mojado) for (let k = 0; k < 9; k++) b.con("liso").add(new THREE.CircleGeometry(1, 12), C.agua, { ...lugar(0.03, 0.088), rx: -Math.PI / 2, sx: 0.12 + rnd() * 0.14, sy: 0.035 + rnd() * 0.02 });
      // el abono: oscuro, con algo de paja
      if (p.abono) for (let k = 0; k < 46; k++) b.con(k % 5 ? "surco" : "paja").sphere(0.016 + rnd() * 0.018, k % 5 ? "#38281a" : "#a08348", { ...lugar(0.44, 0.122), sy: 0.6 }, 5, 3);
    } else {
      // sin arar: tierra dura, rastrojo seco y piedritas
      for (let k = 0; k < 22; k++) {
        const t = lugar(0.6, 0.04);
        briznas(b, t.x, t.y, t.z, { n: 4, alto: 0.12 + rnd() * 0.07, ancho: 0.013, abre: 0.7, abajo: "#9c8450", arriba: "#d9c38a" }, rnd);
      }
      for (let k = 0; k < 14; k++) b.con("campo").sphere(0.022 + rnd() * 0.026, k % 2 ? "#b9ab8f" : "#a99878", { ...lugar(0.6, 0.05), sy: 0.6, ry: rnd() * 6 }, 6, 4);
    }
    g.add(malla(b.con(null)));
    // lo sembrado
    const tramos: THREE.Group[] = [];
    let pb = new GeoBuilder();
    if (p.semilla) for (let k = 0; k < TRAMOS; k++) {
      plantasDelTramo(pb, p.semilla, a.etapa, k, z, rnd);
      if (!partido && k < TRAMOS - 1) continue;
      const tg = new THREE.Group();
      tg.add(malla(pb, true, true));
      g.add(tg);
      if (partido) tramos.push(tg);
      pb = new GeoBuilder();
    }
    // las malas hierbas (cada una se arranca con un toque)
    const hierbas: THREE.Group[] = [];
    const lugares: [number, number][] = [[2, -0.29], [7, 0.29], [10, -0.29]];
    for (let h = 0; h < a.hierbas; h++) {
      const hg = malaHierba(rnd);
      const [k, dz] = lugares[h];
      hg.position.set(xTramo(k) + 0.08, 0.04, z + dz);
      hg.rotation.y = rnd() * 6;
      g.add(hg);
      hierbas.push(hg);
    }
    this.scene.add(g);
    this.surcos[i] = { g, tramos, hierbas, firma };
    this.renderer.shadowMap.needsUpdate = true;
  }

  /** Las aves que están: llegan volando, picotean y se van al espantarlas (o al comer). */
  private actualizarAves() {
    const n = this._estado.huerto.length;
    for (let i = 0; i < n; i++) {
      const a = this.ahoraDe(i);
      const tiene = this.aves.filter((x) => x.surco === i && x.estado !== "vuela");
      if (a.aves && !tiene.length) {
        const rnd = mulberry32(Math.floor(performance.now()) + i);
        const cuantas = a.etapa >= 4 ? 3 : 2;
        for (let k = 0; k < cuantas; k++) {
          const { g, alas } = construirAve(rnd);
          const x = xTramo(2 + Math.floor(rnd() * 8)) + (rnd() - 0.5) * 0.2;
          const z = zSurco(i) + (rnd() - 0.5) * 0.3;
          const desde = new THREE.Vector3(x + (rnd() - 0.5) * 6, 4 + rnd() * 2, z - 6 - rnd() * 3);
          g.position.copy(desde);
          this.scene.add(g);
          this.aves.push({ g, alas, surco: i, x, y: a.etapa >= 3 ? 0.5 : a.etapa === 2 ? 0.3 : 0.12, z, t: rnd() * 2, estado: "llega", desde, vel: new THREE.Vector3() });
        }
        if (this.opts.audio) this.audio.coo(0.6);
        this.pedirRefresco();
      } else if (!a.aves && tiene.length) {
        for (const av of tiene) this.espantarAve(av, false);
        // las de la siembra se fueron porque comieron
        if (a.p.avesHasta != null) {
          this.aviso(`🐦 Las aves se comieron parte de la semilla del surco ${i + 1} (Mateo 13:4). La próxima vez, espántalas.`, 5000);
          this.pedirRefresco();
        }
      }
    }
  }

  private espantarAve(av: Ave, conSonido = true) {
    if (av.estado === "vuela") return;
    av.estado = "vuela";
    av.t = 0;
    const a = Math.random() * Math.PI * 2;
    av.vel.set(Math.cos(a) * 2.2, 3.2 + Math.random(), -2.6 + Math.sin(a) * 1.2);
    if (conSonido) {
      this.audio.page();
      vibrar(12);
    }
  }

  private updateAves(dt: number) {
    for (let i = this.aves.length - 1; i >= 0; i--) {
      const av = this.aves[i];
      av.t += dt;
      const aleteo = Math.sin(av.t * 38) * 0.9;
      if (av.estado === "llega") {
        const k = Math.min(1, av.t / 1.4);
        const e = 1 - (1 - k) * (1 - k);
        av.g.position.set(av.desde.x + (av.x - av.desde.x) * e, av.desde.y + (av.y - av.desde.y) * e, av.desde.z + (av.z - av.desde.z) * e);
        av.g.rotation.y = Math.atan2(-(av.z - av.desde.z), av.x - av.desde.x);
        for (const al of av.alas) al.rotation.x = aleteo * (al.position.z > 0 ? 1 : -1);
        if (k >= 1) {
          av.estado = "come";
          av.t = Math.random();
        }
      } else if (av.estado === "come") {
        // salta y picotea
        const salto = Math.max(0, Math.sin(av.t * 5)) * 0.05;
        av.g.position.set(av.x + Math.sin(av.t * 0.7) * 0.15, av.y + salto, av.z);
        av.g.rotation.z = Math.max(0, Math.sin(av.t * 9)) * 0.5;
        av.g.rotation.y = Math.sin(av.t * 0.5) * 2.5;
        for (const al of av.alas) al.rotation.x = 0;
      } else {
        av.g.position.addScaledVector(av.vel, dt);
        av.vel.y += 0.6 * dt;
        av.g.rotation.y = Math.atan2(-av.vel.z, av.vel.x);
        for (const al of av.alas) al.rotation.x = aleteo * (al.position.z > 0 ? 1 : -1);
        if (av.t > 3) {
          this.scene.remove(av.g);
          disposeGroup(av.g);
          this.aves.splice(i, 1);
        }
      }
    }
  }

  /** Las gavillas (o cestas de olivas) segadas que esperan junto al camino para ir al granero. */
  private dibujarGavillas() {
    for (const c of [...this.gavillasG.children]) {
      this.gavillasG.remove(c);
      disposeGroup(c);
      this.renderer.shadowMap.needsUpdate = true;
    }
    const lab = this._estado.labranza;
    if (!lab || this.llevando) return;
    const harina = Math.min(12, lab.gavillas.harina);
    const aceite = Math.min(6, lab.gavillas.aceite);
    if (!harina && !aceite) return;
    const b = new GeoBuilder();
    const [x0, z0] = GAVILLAS;
    // los haces, acostados en hileras y cruzados arriba
    for (let i = 0; i < harina; i++) {
      const fila = i % 4, piso = Math.floor(i / 4);
      gavilla(b, { x: x0 - 0.36 + fila * 0.23, y: 0.09 + piso * 0.14, z: z0 + 0.2 - piso * 0.05, rx: -Math.PI / 2, rz: ((i * 7) % 5) * 0.06 - 0.12, sx: 1.15, sy: 1.1, sz: 1.15 });
    }
    for (let i = 0; i < aceite; i++) cesta(b, { x: x0 + 0.75 + (i % 2) * 0.36, z: z0 + Math.floor(i / 2) * 0.36 - 0.3, sx: 0.88, sy: 1.05, sz: 0.88 }, "aceitunas", { asa: i % 3 === 0 });
    this.gavillasG.add(malla(b));
    this.renderer.shadowMap.needsUpdate = true;
  }

  // ================================================================ lo que hay cerca y las tareas
  private cercaDe(): NonNullable<HuertoHud["cerca"]> | null {
    const r = this.player.rig;
    const lab = this._estado.labranza;
    const est = this._estado;
    const total = lab ? lab.gavillas.harina + lab.gavillas.aceite : 0;
    // el granero (con las gavillas a cuestas o pendientes)
    const puertaGranero: V2 = [GRANERO[0] - 1.25, GRANERO[1] + 0.1];
    if (Math.hypot(r.x - puertaGranero[0], r.z - puertaGranero[1]) < 1.35) {
      const acciones: AccionHuertoHud[] = [];
      if (this.llevando) acciones.push({ id: "granero", nombre: "Guardar las gavillas en el granero", icono: "🌾" });
      else if (total) acciones.push({ id: "granero", nombre: "Guardar las gavillas", icono: "🌾", no: "Primero carga las gavillas que están junto al camino." });
      return {
        tipo: "granero",
        titulo: "El granero",
        estado: `Cabe en tu alfolí: ${lab?.libre.harina ?? 0} de harina y ${lab?.libre.aceite ?? 0} de aceite.${total ? ` Segadas: ${total}.` : ""}`,
        acciones,
      };
    }
    if (total && !this.llevando && Math.hypot(r.x - GAVILLAS[0] - 0.2, r.z - GAVILLAS[1]) < 1.3) {
      return {
        tipo: "gavillas",
        titulo: lab?.gavillas.aceite && !lab.gavillas.harina ? "Las cestas de olivas" : "Las gavillas segadas",
        estado: `${lab?.gavillas.harina ? `${lab.gavillas.harina} de harina` : ""}${lab?.gavillas.harina && lab?.gavillas.aceite ? " y " : ""}${lab?.gavillas.aceite ? `${lab.gavillas.aceite} de aceite` : ""}: llévalas al granero.`,
        acciones: [{ id: "cargar", nombre: "Cargar las gavillas", icono: "🧺" }],
      };
    }
    // el pozo
    if (Math.hypot(r.x - POZO[0], r.z - POZO[1]) < 1.45 && lab) {
      const lleno = lab.agua >= lab.carga;
      const tope = lab.pozo.max !== null && lab.pozo.hoy >= lab.pozo.max;
      return {
        tipo: "pozo",
        titulo: NOMBRE_FUENTE[lab.fuente],
        estado: `Tu cántaro: ${lab.agua} de ${lab.carga} riegos.${lab.pozo.max !== null ? ` Hoy sacaste ${lab.pozo.hoy} de ${lab.pozo.max} cántaros.` : " Sin tope de cántaros."}`,
        acciones: [{ id: "llenar", nombre: "Sacar agua y llenar el cántaro", icono: "🏺", ...(lleno ? { no: "Tu cántaro ya está lleno." } : tope ? { no: "Por hoy ya sacaste todos los cántaros del pozo." } : {}) }],
      };
    }
    // el surco más cercano
    let mejor = -1;
    let dist = 0.95;
    for (let i = 0; i < est.huerto.length; i++) {
      const z = zSurco(i);
      const dx = Math.max(0, Math.abs(r.x) - LARGO / 2);
      const dz = Math.max(0, Math.abs(r.z - z) - ANCHO / 2);
      const d = Math.hypot(dx, dz);
      if (d < dist) {
        dist = d;
        mejor = i;
      }
    }
    if (mejor >= 0) return this.cercaSurco(mejor);
    if (Math.hypot(r.x - PUERTA[0], r.z - PUERTA[1]) < 1.4) return { tipo: "puerta", titulo: "La puerta de la casa", estado: "Párate en el círculo para volver a la casa.", acciones: [] };
    return null;
  }

  private cercaSurco(i: number): NonNullable<HuertoHud["cerca"]> {
    const a = this.ahoraDe(i);
    const p = a.p;
    const lab = this._estado.labranza;
    const acciones: AccionHuertoHud[] = [];
    let estado: string;
    const titulo = `Surco ${i + 1}${p.semilla ? ` · ${articulo(p.semilla)?.icono ?? ""} ${p.semilla === "olivo" ? "olivos" : p.semilla}` : ""}`;
    if (!p.semilla) {
      if (!p.arado) {
        estado = "Tierra dura: hay que ararla con la azada antes de sembrar.";
        acciones.push({ id: "arar", nombre: lab?.herramientas.azada === 2 ? "Arar con la azada de hierro" : "Arar con la azada", icono: "⛏️" });
      } else {
        estado = "Arado y listo para sembrar.";
        const tengo = (["trigo", "cebada", "olivo"] as const).filter((s) => (this._estado.semillas[s] || 0) > 0);
        const cultivo = diaEnJerusalen().estacion.cultivo;
        if (!tengo.length) acciones.push({ id: "sembrar", nombre: "Sembrar", icono: "🌱", no: "No tienes semillas: cómpralas al sembrador del mercado." });
        for (const s of tengo)
          acciones.push({
            id: "sembrar",
            nombre: `Sembrar ${s === "olivo" ? "olivos" : s} (${this._estado.semillas[s]})${cultivo === s ? " · de la estación" : ""}`,
            icono: articulo(s)?.icono ?? "🌱",
            extra: { semilla: s },
          });
      }
    } else {
      const etapa = ETAPAS[p.semilla][a.etapa];
      const cuidados = [p.regado ? (p.lluvia ? "🌧️ regado por la lluvia" : p.cisterna ? "💧 regado por la cisterna" : "💧 regado") : "sin regar", p.abono ? "🐑 abonado" : null, a.hierbas ? `🌿 ${a.hierbas} ${a.hierbas === 1 ? "mala hierba" : "malas hierbas"}` : "sin hierbas", a.aves ? "🐦 ¡hay aves!" : null]
        .filter(Boolean)
        .join(" · ");
      const listo = a.faltan <= 0;
      const estrellas = Math.max(0, Number(p.regado) + Number(!a.hierbas) + Number(!!p.abono));
      estado = `${etapa}${listo ? "" : ` · ${tiempo(a.faltan)}`}${/[!.]$/.test(etapa) && listo ? "" : "."} ${cuidados}.${estrellas ? ` ${"⭐".repeat(estrellas)}` : ""}`;
      if (a.aves) acciones.push({ id: "aves", nombre: "Espantar las aves", icono: "🐦" });
      if (a.hierbas) acciones.push({ id: "hierbas", nombre: `Arrancar las malas hierbas (${a.hierbas})`, icono: "🌿" });
      if (!listo && !p.regado) acciones.push({ id: "regar", nombre: "Regar con el cántaro", icono: "💧", ...(lab && lab.agua < 1 ? { no: "Tu cántaro está vacío: llénalo en el pozo." } : {}) });
      if (!listo && !p.abono)
        acciones.push({
          id: "abonar",
          nombre: "Abonar con lo del redil",
          icono: "🐑",
          ...(lab && lab.abono.hay < 1 ? { no: lab.abono.ovejas ? `Tu redil todavía no tiene abono${lab.abono.proxima ? `: sale en ${tiempo(lab.abono.proxima)}` : ""}.` : "Hacen falta ovejas en tu redil (Tu casa → Oficios)." } : {}),
        });
      if (listo) {
        acciones.push({ id: "cosechar", nombre: lab?.herramientas.hoz === 2 ? "Segar con la hoz de hierro" : "Segar con la hoz", icono: "🌾" });
        if (lab && lab.rincones.hoy < lab.rincones.max) acciones.push({ id: "cosechar", nombre: "Segar y dejar el rincón para el pobre", icono: "🤲", extra: { rincon: true } });
      }
    }
    return { tipo: "surco", n: i, titulo, estado, acciones };
  }

  /** Empieza una tarea (desde un botón de la pantalla): el gesto, o cargar las gavillas. */
  empezar(accion: string, extra: Record<string, unknown> = {}) {
    if (this.gesto || this.esperando) return;
    const cerca = this.cercaDe();
    const r = this.player.rig;
    this.ruta = [];
    this.player.vx = this.player.vz = 0;
    if (accion === "cargar") {
      this.llevando = true;
      this.dibujarGavillas();
      const lab = this._estado.labranza;
      this.carga = cargaDeGavillas(!!lab && lab.gavillas.aceite > 0 && !lab.gavillas.harina);
      this.player.fig.aLaEspalda(this.carga);
      this.audio.pickup(0);
      this.aviso("Lleva las gavillas al granero (a la derecha) y guárdalas allí.", 5000);
      this.pushHud();
      return;
    }
    if (accion === "llenar") {
      this.empezarMantener("llenar", null);
      r.yaw = Math.atan2(POZO[0] - r.x, POZO[1] - r.z);
      this.ponerEnMano("cantaro");
      return;
    }
    if (accion === "granero") {
      if (!this.llevando) return;
      this.empezarMantener("granero", null);
      r.yaw = Math.atan2(GRANERO[0] - r.x, GRANERO[1] - r.z);
      return;
    }
    const n = cerca?.tipo === "surco" ? cerca.n ?? -1 : -1;
    if (n < 0) return;
    // el personaje se pone en el pasillo de atrás del surco, mirando al surco (y a la cámara: así no lo tapa)
    r.z = zSurco(n) - PASILLO;
    r.x = Math.max(-LARGO / 2, Math.min(LARGO / 2, r.x));
    r.yaw = 0;
    if (accion === "arar" || accion === "sembrar" || accion === "abonar" || accion === "cosechar") {
      this.gesto = { tipo: "deslizar", accion, surco: n, extra, tramos: Array(TRAMOS).fill(false), ultimo: null, dedoX: null, terminado: false };
      this.ponerEnMano(accion === "arar" ? "azada" : accion === "cosechar" ? "hoz" : accion === "abonar" ? "abono" : "semillas");
      if (accion === "cosechar") this.dibujarSurco(n, true, true);
    } else if (accion === "regar") {
      this.empezarMantener("regar", n);
      this.ponerEnMano("cantaro");
    } else if (accion === "hierbas" || accion === "aves") {
      this.gesto = { tipo: "tocar", accion, surco: n, terminado: false };
      this.ponerEnMano(null);
      const hay = accion === "hierbas" ? (this.surcos[n]?.hierbas.length ?? 0) : this.aves.filter((a) => a.surco === n && a.estado !== "vuela").length;
      if (!hay) {
        void this.completar();
        return;
      }
    } else return;
    this.capa.style.display = "block";
    this.audio.page();
    this.pushHud();
  }

  private empezarMantener(accion: "regar" | "llenar" | "granero", surco: number | null) {
    this.gesto = { tipo: "mantener", accion, surco, progreso: 0, apretado: false, terminado: false };
    this.capa.style.display = "block";
    this.audio.page();
    this.pushHud();
  }

  /** Deja la tarea a medias (lo que se hizo con el dedo se deshace). */
  cancelar() {
    if (!this.gesto || this.gesto.terminado) return;
    this.terminarGesto();
    if (this.surcos.length) for (let i = 0; i < this.surcos.length; i++) this.dibujarSurco(i, true);
    this.player.rig.pose = "idle";
    this.pushHud();
  }

  private terminarGesto() {
    this.gesto = null;
    this.capa.style.display = "none";
    this.limpiarEfectos();
    this.ponerEnMano(null);
  }

  private limpiarEfectos() {
    for (const c of [...this.efectos.children]) {
      this.efectos.remove(c);
      disposeGroup(c);
    }
  }

  private ponerEnMano(id: "azada" | "hoz" | "cantaro" | "semillas" | "abono" | null) {
    if ((this.enMano?.id ?? null) === id) return;
    if (this.enMano) {
      this.player.fig.enMano(null, this.enMano.lado);
      disposeGroup(this.enMano.g);
      this.enMano = null;
    }
    if (!id) return;
    const lab = this._estado.labranza;
    const g =
      id === "azada"
        ? herramientaAzada(lab?.herramientas.azada === 2)
        : id === "hoz"
          ? herramientaHoz(lab?.herramientas.hoz === 2)
          : id === "cantaro"
            ? herramientaCantaro(lab?.herramientas.cantaro === 2)
            : herramientaBolsa(id === "abono");
    // la bolsa (o la canasta) va en la izquierda: la derecha esparce
    const lado = id === "semillas" || id === "abono" ? "L" : "R";
    this.player.fig.enMano(g, lado);
    this.enMano = { id, g, lado };
  }

  // ---------------------------------------------------------------- los gestos con el dedo
  private puntoDe(e: PointerEvent): [number, number] | null {
    const rc = this.container.getBoundingClientRect();
    return haciaElPiso(this.camera, (e.clientX - rc.left) / this.w, (e.clientY - rc.top) / this.h, 0.08);
  }

  private onGestoDown = (e: PointerEvent) => {
    const g = this.gesto;
    if (!g || g.terminado) return;
    e.preventDefault();
    try {
      this.capa.setPointerCapture(e.pointerId);
    } catch {
      /* sin captura */
    }
    this.audio.ensure();
    if (g.tipo === "deslizar") this.marcarTramo(e);
    else if (g.tipo === "mantener") g.apretado = true;
    else this.tocarObjeto(e);
  };

  private onGestoMove = (e: PointerEvent) => {
    const g = this.gesto;
    if (!g || g.terminado || g.tipo !== "deslizar" || !(e.buttons & 1 || e.pointerType === "touch")) return;
    this.marcarTramo(e);
  };

  private onGestoUp = () => {
    const g = this.gesto;
    if (!g) return;
    if (g.tipo === "deslizar") g.ultimo = null;
    else if (g.tipo === "mantener") g.apretado = false;
  };

  private marcarTramo(e: PointerEvent) {
    const g = this.gesto;
    if (!g || g.tipo !== "deslizar" || g.terminado) return;
    const pt = this.puntoDe(e);
    if (!pt) return;
    const [x, z] = pt;
    if (Math.abs(z - zSurco(g.surco)) > 1.0 || Math.abs(x) > LARGO / 2 + 0.45) return;
    const k = Math.max(0, Math.min(TRAMOS - 1, Math.floor(((x + LARGO / 2) / LARGO) * TRAMOS)));
    g.dedoX = Math.max(-LARGO / 2, Math.min(LARGO / 2, x));
    const desde = g.ultimo ?? k;
    const [a, b] = desde < k ? [desde, k] : [k, desde];
    for (let t = a; t <= b; t++) {
      if (g.tramos[t]) continue;
      g.tramos[t] = true;
      this.efectoTramo(g, t);
    }
    g.ultimo = k;
    const hechos = g.tramos.filter(Boolean).length;
    if (hechos >= TRAMOS - 2) void this.completar();
    this.pushHud();
  }

  /** Lo que se ve en cada tramo mientras se trabaja: la tierra volteada, la semilla, el abono o la mies segada. */
  private efectoTramo(g: GestoDeslizar, k: number) {
    const z = zSurco(g.surco);
    const x = xTramo(k);
    const b = new GeoBuilder();
    const rnd = mulberry32(k * 97 + g.surco);
    const lugar = (ancho: number, y: number) => ({ x: x + ((rnd() - 0.5) * LARGO) / TRAMOS, y, z: z + (rnd() - 0.5) * ancho });
    if (g.accion === "arar") {
      // la tierra volteada: el mismo surco que queda, un pelo más alto
      const mitad = LARGO / TRAMOS / 2 + 0.05;
      const t = tierraDelSurco(z, true, TIERRA.arada, g.surco + 1, x - mitad, x + mitad);
      t.translate(0, 0.006, 0);
      b.raw(t, "surco");
      for (let i = 0; i < 9; i++) b.con("surco").sphere(0.022 + rnd() * 0.03, "#785636", { ...lugar(0.6, 0.12), sy: 0.75, ry: rnd() * 6 }, 5, 3);
      this.polvo(x, z, "#8a6a42", 5);
      this.audio.footstep(k % 2 === 0);
    } else if (g.accion === "sembrar") {
      for (let i = 0; i < 14; i++) {
        const q = lugar(0.42, 0.13);
        bolitas(b, [[q.x, q.y, q.z]], 0.013, i % 2 ? "#e0c98a" : "#d1b06a", 0.75);
      }
      this.semillasAlAire(x, z, "#e0c98a");
    } else if (g.accion === "abonar") {
      for (let i = 0; i < 12; i++) b.con(i % 5 ? "surco" : "paja").sphere(0.018 + rnd() * 0.018, i % 5 ? "#38281a" : "#a08348", { ...lugar(0.44, 0.13), sy: 0.6 }, 5, 3);
      this.semillasAlAire(x, z, "#3b2a1a");
    } else {
      // segar: el tramo cae y queda el rastrojo
      const sv = this.surcos[g.surco];
      const t = sv?.tramos[k];
      if (t) t.visible = false;
      const s = this._estado.huerto[g.surco]?.semilla;
      if (s === "olivo") {
        if (k % 4 === 1) for (let i = 0; i < 6; i++) this.particula(b2Oliva(), x + 0.2, 0.9, z, (Math.random() - 0.5) * 0.6, 0.4, (Math.random() - 0.5) * 0.6, 1.0);
        if (k % 4 === 1) {
          // el olivo queda, ya sin aceitunas (como en la etapa de antes de la flor, pero crecido)
          tronco(b, x + 0.2, 0.06, z, 0.62, 0.078);
          for (const [dx, dy, dz, q] of [[0, 0.55, 0, 1], [0.62, 0.12, 0.2, 0.74], [-0.6, 0.18, -0.12, 0.78], [0.08, 0.2, 0.55, 0.68]]) b.hojas("olivo", 0.32 * q, "#7b8a5c", { x: x + 0.2 + dx * 0.32, y: 0.7 + dy * 0.32, z: z + dz * 0.32, sy: 0.82 }, 9);
        }
      } else {
        for (let i = 0; i < 9; i++) {
          const q = lugar(0.5, 0.1);
          for (let h = 0; h < 4; h++) b.con("paja").cyl(0.005, 0.006, 0.07 + rnd() * 0.05, h % 2 ? "#d9b765" : "#c39c4c", { x: q.x + (rnd() - 0.5) * 0.04, y: 0.13, z: q.z + (rnd() - 0.5) * 0.04, rx: (rnd() - 0.5) * 0.3, rz: (rnd() - 0.5) * 0.3 }, 4);
        }
        for (let i = 0; i < 3; i++) this.particula(b2Espiga(), x + (Math.random() - 0.5) * 0.3, 0.4, z + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.8, 0.9, 0.6 + Math.random() * 0.4, 0.9, 4);
      }
      this.audio.flour();
    }
    if (!b.empty) this.efectos.add(malla(b, false));
    vibrar(8);
  }

  /** Tocar una mala hierba o un ave (la más cercana al dedo, en la pantalla). */
  private tocarObjeto(e: PointerEvent) {
    const g = this.gesto;
    if (!g || g.tipo !== "tocar" || g.terminado) return;
    const rc = this.container.getBoundingClientRect();
    const px = e.clientX - rc.left, py = e.clientY - rc.top;
    const v = new THREE.Vector3();
    const enPantalla = (o: THREE.Object3D) => {
      o.getWorldPosition(v);
      v.y += 0.1;
      v.project(this.camera);
      return Math.hypot((v.x * 0.5 + 0.5) * this.w - px, (-v.y * 0.5 + 0.5) * this.h - py);
    };
    const radio = Math.max(46, Math.min(this.w, this.h) * 0.09);
    if (g.accion === "hierbas") {
      const sv = this.surcos[g.surco];
      const lista = sv?.hierbas.filter((h) => h.visible) ?? [];
      let mejor: THREE.Group | null = null;
      let d0 = radio;
      for (const h of lista) {
        const d = enPantalla(h);
        if (d < d0) {
          d0 = d;
          mejor = h;
        }
      }
      if (!mejor) return;
      // la hierba sale de raíz y vuela a un lado
      mejor.visible = false;
      const copia = mejor.clone();
      copia.visible = true;
      this.scene.add(copia);
      this.particulas.push({ o: copia, v: new THREE.Vector3((Math.random() - 0.5) * 1.5, 2.6, 1.2), vida: 0, max: 1.1, gira: 6, cae: true, encoge: true });
      this.polvo(mejor.position.x, mejor.position.z, "#6b5033", 4);
      this.audio.pickup(1);
      vibrar(15);
      this.player.rig.x = Math.max(-LARGO / 2, Math.min(LARGO / 2, mejor.position.x));
      if (!lista.some((h) => h !== mejor)) void this.completar();
    } else {
      const lista = this.aves.filter((a) => a.surco === g.surco && a.estado !== "vuela");
      let mejor: Ave | null = null;
      let d0 = radio * 1.2;
      for (const a of lista) {
        const d = enPantalla(a.g);
        if (d < d0) {
          d0 = d;
          mejor = a;
        }
      }
      if (!mejor) return;
      this.espantarAve(mejor);
      this.player.rig.pose = "wave";
      this.player.rig.x = Math.max(-LARGO / 2, Math.min(LARGO / 2, mejor.x));
      if (!lista.some((a) => a !== mejor)) void this.completar();
    }
    this.pushHud();
  }

  /** El gesto llegó al final: se le pide la tarea al servidor. */
  private async completar() {
    const g = this.gesto;
    if (!g || g.terminado) return;
    g.terminado = true;
    this.esperando = true;
    this.pushHud();
    const accion: AccionHuerto = g.accion;
    const body: Record<string, unknown> = g.tipo === "deslizar" ? { surco: g.surco, ...g.extra } : g.tipo === "tocar" ? { surco: g.surco } : g.surco !== null ? { surco: g.surco } : {};
    const antes = this._estado;
    const d = await this.opts.pedir(accion, body);
    if (!this.running) return;
    this.esperando = false;
    this.terminarGesto();
    this.player.rig.pose = "idle";
    if (!d) {
      // no se pudo: se vuelve a dibujar como estaba
      this.ponerEstado(antes, true);
      this.pushHud();
      return;
    }
    if (accion === "granero") {
      this.llevando = false;
      this.player.fig.aLaEspalda(null);
      if (this.carga) disposeGroup(this.carga);
      this.carga = null;
    }
    this.ponerEstado(d, true);
    this.alTerminar(accion, d);
    this.pushHud();
  }

  /** Lo que se dice y se ve al terminar cada tarea. */
  private alTerminar(accion: AccionHuerto, d: RespuestaHuerto) {
    const r = this.player.rig;
    const lab = d.labranza;
    const p = new THREE.Vector3(r.x, SOBRE_LA_CABEZA + 0.2, r.z);
    switch (accion) {
      case "arar":
        gameStore.toast("⛏️ Surco arado: ya puedes sembrarlo.", "info");
        break;
      case "sembrar":
        gameStore.toast("🌱 Sembrado. Cuídalo: riégalo, arráncale las hierbas y espanta las aves que vienen por la semilla.", "gold");
        this.audio.sack();
        break;
      case "regar":
        gameStore.toast(`💧 Regado: crece más rápido y da una gavilla más. Te ${lab?.agua === 1 ? "queda 1 riego" : `quedan ${lab?.agua ?? 0} riegos`}.`, "info");
        break;
      case "llenar":
        gameStore.toast(`🏺 Cántaro lleno: ${lab?.agua ?? 0} riegos.`, "info");
        this.audio.water();
        break;
      case "hierbas":
        gameStore.toast(`🌿 Arrancaste ${d.quitadas ?? 1} ${(d.quitadas ?? 1) === 1 ? "mala hierba" : "malas hierbas"}: el surco quedó limpio.`, "info");
        break;
      case "aves":
        gameStore.toast("🐦 ¡Espantaste las aves!", "info");
        break;
      case "abonar":
        gameStore.toast("🐑 Abonado con lo de tu redil: una estrella más (Lucas 13:8).", "info");
        break;
      case "cosechar": {
        const c = d.cosecha;
        if (c) {
          const cosa = c.bien === "aceite" ? (c.cuanto === 1 ? "cesta de olivas" : "cestas de olivas") : c.cuanto === 1 ? "gavilla" : "gavillas";
          gameStore.toast(
            `🌾 ${NOMBRE_CALIDAD[c.estrellas] ?? "Cosecha"} ${"⭐".repeat(c.estrellas)}: ${c.cuanto} ${cosa}${c.comidas ? ` (las aves se comieron ${c.comidas})` : ""}${c.hoz ? " · +1 por la hoz de hierro" : ""}. Llévalas al granero.`,
            "gold",
          );
          if (c.rincon) gameStore.toast(`🤲 Dejaste el rincón para el pobre y el extranjero: +${c.rincon} de gozo (Levítico 23:22).`, "gold");
          // la cosecha se carga a cuestas enseguida
          this.llevando = true;
          this.dibujarGavillas();
          this.carga = cargaDeGavillas(c.bien === "aceite");
          this.player.fig.aLaEspalda(this.carga);
          this.audio.coin(2);
        }
        break;
      }
      case "granero": {
        const gu = d.guardado ?? { harina: 0, aceite: 0 };
        const q = d.quedan ?? { harina: 0, aceite: 0 };
        gameStore.toast(`🌾 Guardaste en el alfolí ${gu.harina ? `${gu.harina} de flor de harina` : ""}${gu.harina && gu.aceite ? " y " : ""}${gu.aceite ? `${gu.aceite} de aceite` : ""}${q.harina + q.aceite ? `. No cupo todo: quedan ${q.harina + q.aceite} junto al camino.` : "."}`, "gold");
        this.audio.offering();
        break;
      }
    }
    for (const t of d.tareasCumplidas ?? []) gameStore.toast(`✅ ${t.icono} ${t.titulo}: +${t.gozo} de gozo`, "gold");
    if (d.tareasTodas) gameStore.toast(`🎉 Las tres tareas del huerto de hoy: +${d.tareasTodas} de gozo de más`, "gold");
    if (d.gozoHuerto) {
      this.overlay.float(`+${d.gozoHuerto} de gozo`, p);
      this.audio.correct();
    }
    vibrar(20);
  }

  /** Lo que dijo el servidor: se dibuja de nuevo lo que cambió. */
  ponerEstado(m: MercadoEstado, forzar = false) {
    const cambiaN = m.huerto.length !== this._estado.huerto.length;
    const fuente = m.labranza?.fuente !== this._estado.labranza?.fuente || m.labranza?.granero !== this._estado.labranza?.granero;
    this._estado = m;
    this.recibido = performance.now();
    if (cambiaN || fuente) {
      this.zSur = zSurco(Math.max(1, m.huerto.length) - 1) + 1.6;
      this.construirEscenario();
      this.reconstruirChoques();
    }
    for (let i = 0; i < m.huerto.length; i++) this.dibujarSurco(i, forzar);
    while (this.surcos.length > m.huerto.length) {
      const sv = this.surcos.pop()!;
      this.scene.remove(sv.g);
      disposeGroup(sv.g);
    }
    this.dibujarGavillas();
    this.actualizarAves();
    this.pushHud();
  }

  /** Pedir otra vez el estado al servidor un momento después (las aves llegaron, salió una hierba...). */
  private pedirRefresco() {
    if (!this.refrescoEn) this.refrescoEn = performance.now() + 1800;
  }

  private async refrescar() {
    this.refrescoEn = 0;
    if (performance.now() - this.ultimoRefresco < 9000 || this.gesto || this.esperando) return;
    this.ultimoRefresco = performance.now();
    try {
      const r = await fetch("/api/jerusalen/mercado", { credentials: "include", cache: "no-store" });
      if (!r.ok || !this.running) return;
      const d = (await r.json()) as MercadoEstado;
      if (!this.gesto && !this.esperando) this.ponerEstado(d);
    } catch {
      /* sin conexión: se sigue con lo que hay */
    }
  }

  // ---------------------------------------------------------------- partículas
  private particula(o: THREE.Object3D, x: number, y: number, z: number, vx: number, vy: number, vz: number, max: number, gira = 0) {
    o.position.set(x, y, z);
    this.scene.add(o);
    this.particulas.push({ o, v: new THREE.Vector3(vx, vy, vz), vida: 0, max, gira, cae: true });
  }

  private polvo(x: number, z: number, color: string, n: number) {
    for (let i = 0; i < n; i++) {
      const b = new GeoBuilder();
      b.con("surco").sphere(0.022 + Math.random() * 0.028, color, {}, 5, 3);
      const o = malla(b, false);
      this.particula(o, x + (Math.random() - 0.5) * 0.3, 0.1, z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 0.5, (Math.random() - 0.5) * 0.6, 0.6);
    }
  }

  private semillasAlAire(x: number, z: number, color: string) {
    const r = this.player.rig;
    for (let i = 0; i < 5; i++) {
      const b = new GeoBuilder();
      b.sphere(0.014, color, {}, 4, 3);
      this.particula(malla(b, false), r.x + 0.15, 0.9, r.z - 0.2, (x - r.x) * 0.9 + (Math.random() - 0.5) * 0.4, 1.2 + Math.random() * 0.6, (z - r.z) * 1.4 + (Math.random() - 0.5) * 0.3, 0.75);
    }
  }

  private gotas(x: number, z: number) {
    const r = this.player.rig;
    for (let i = 0; i < 2; i++) {
      const o = new THREE.Mesh(gotaGeo(), gotaMat());
      this.particula(o, r.x + 0.12, 0.85, r.z - 0.35, (x - r.x) * 0.6 + (Math.random() - 0.5) * 0.4, 0.2, (z - r.z) * 1.1 + (Math.random() - 0.5) * 0.2, 0.55);
      this.particulas[this.particulas.length - 1].compartida = true;
    }
  }

  private updateParticulas(dt: number) {
    for (let i = this.particulas.length - 1; i >= 0; i--) {
      const pa = this.particulas[i];
      pa.vida += dt;
      if (pa.cae) pa.v.y -= 6.5 * dt;
      pa.o.position.addScaledVector(pa.v, dt);
      if (pa.gira) pa.o.rotation.z += pa.gira * dt;
      if (pa.encoge) pa.o.scale.setScalar(Math.max(0.05, 1 - pa.vida / pa.max));
      if (pa.o.position.y < 0.03 && pa.cae) {
        pa.o.position.y = 0.03;
        pa.v.set(0, 0, 0);
      }
      if (pa.vida >= pa.max) {
        this.scene.remove(pa.o);
        if (!pa.compartida) disposeGroup(pa.o);
        this.particulas.splice(i, 1);
      }
    }
  }

  // ================================================================ caminar
  private reconstruirChoques() {
    const n = this._estado.huerto.length;
    const rects = this.rects.slice();
    // los surcos no se pisan: se camina por los pasillos de en medio
    for (let i = 0; i < n; i++) rects.push([-LARGO / 2, zSurco(i) - ANCHO / 2 + 0.02, LARGO / 2, zSurco(i) + ANCHO / 2 - 0.02]);
    this.rectsTodos = rects;
    this.nav = new NavGrid(rects, this.circles, PLAYER_R + 0.03, {
      minX: -6.2,
      maxX: 6.2,
      minZ: ZCASA + 0.1,
      maxZ: this.zSur + 0.3,
      cell: 0.15,
      walkable: (x, z) => x > -6.2 && x < 6.2 && z > ZCASA + 0.1 && z < this.zSur + 0.3,
    });
  }
  private rectsTodos: Rect[] = [];

  /** Caminar solo hasta el pozo, el granero, las gavillas, la puerta o un surco. */
  irA(lugar: "pozo" | "granero" | "gavillas" | "puerta" | number) {
    if (this.gesto) return;
    const r = this.player.rig;
    const destino: V2 =
      lugar === "pozo"
        ? [POZO[0] + 0.95, POZO[1] + 0.5]
        : lugar === "granero"
          ? [GRANERO[0] - 1.45, GRANERO[1] + 0.1]
          : lugar === "gavillas"
            ? [GAVILLAS[0] - 0.6, GAVILLAS[1] + 0.2]
            : lugar === "puerta"
              ? [PUERTA[0], PUERTA[1]]
              : [Math.max(-LARGO / 2 + 0.3, Math.min(LARGO / 2 - 0.3, r.x)), zSurco(lugar) - PASILLO];
    this.ruta = this.nav?.path(r.x, r.z, destino[0], destino[1]) ?? [destino];
    this.marca.set(destino[0], 0.03, destino[1]);
    this.marca.mesh.visible = true;
    this.marcaT = 1.4;
  }

  private irAlToque() {
    const t = this.entrada.tomarToque();
    if (!t) return;
    const p = haciaElPiso(this.camera, t.x / this.w, t.y / this.h, 0);
    if (!p) return;
    let [x, z] = p;
    // tocar un surco lleva a su pasillo de atrás
    for (let i = 0; i < this._estado.huerto.length; i++) {
      if (Math.abs(z - zSurco(i)) < ANCHO / 2 + 0.05 && Math.abs(x) < LARGO / 2 + 0.05) {
        z = zSurco(i) - PASILLO;
        break;
      }
    }
    x = Math.max(-6.1, Math.min(6.1, x));
    z = Math.max(ZCASA + 0.2, Math.min(this.zSur + 0.2, z));
    [x, z] = collide(x, z, PLAYER_R, this.rectsTodos, this.circles);
    const r = this.player.rig;
    this.ruta = this.nav?.path(r.x, r.z, x, z) ?? [[x, z]];
    this.marca.set(x, 0.03, z);
    this.marca.mesh.visible = true;
    this.marcaT = 0.9;
  }

  private movePlayer(dt: number) {
    const p = this.player;
    const r = p.rig;
    this.irAlToque();
    const [ix, iy] = this.entrada.vector();
    let dx = 0, dz = 0;
    if (Math.hypot(ix, iy) > 0.01) {
      this.ruta = [];
      dx = ix;
      dz = -iy;
    } else if (this.ruta.length) {
      const [tx, tz] = this.ruta[0];
      const ex = tx - r.x, ez = tz - r.z;
      const d = Math.hypot(ex, ez);
      if (d < 0.18) this.ruta.shift();
      else {
        dx = ex / d;
        dz = ez / d;
      }
    }
    if (this.marcaT > 0) {
      this.marcaT -= dt;
      if (this.marcaT <= 0 || !this.ruta.length) this.marca.mesh.visible = false;
    }
    const sp = 2.5 * (this.entrada.corre ? 1.35 : 1) * (this.llevando ? 0.85 : 1);
    const k = Math.min(1, dt * 14);
    p.vx += (dx * sp - p.vx) * k;
    p.vz += (dz * sp - p.vz) * k;
    const ox = r.x, oz = r.z;
    let nx = r.x + p.vx * dt, nz = r.z + p.vz * dt;
    nx = Math.max(-6.15, Math.min(6.15, nx));
    nz = Math.max(ZCASA + 0.15, Math.min(this.zSur + 0.25, nz));
    [nx, nz] = collide(nx, nz, PLAYER_R, this.rectsTodos, this.circles);
    const moved = Math.hypot(nx - ox, nz - oz);
    r.x = nx;
    r.z = nz;
    r.moving += (Math.min(1, moved / Math.max(dt, 1e-4) / 2) - r.moving) * Math.min(1, dt * 10);
    r.phase += moved * 7.6;
    r.carrying = false;
    if (Math.hypot(p.vx, p.vz) > 0.25) r.yaw = turn(r.yaw, Math.atan2(p.vx, p.vz), dt * 12);
    p.step += moved;
    if (p.step > 0.5) {
      p.step = 0;
      this.stepAlt = !this.stepAlt;
      this.audio.footstep(this.stepAlt);
    }
    // la puerta de la casa: se vuelve al pisar su círculo
    const dentro = Math.hypot(r.x - PUERTA[0], r.z - PUERTA[1]) < 0.45;
    if (dentro && !this.puerta.inside) {
      this.puerta.inside = true;
      if (this.llevando) {
        this.aviso("Primero guarda las gavillas en el granero: si no, se quedan junto al camino.", 3500);
        this.llevando = false;
        this.player.fig.aLaEspalda(null);
        if (this.carga) disposeGroup(this.carga);
        this.carga = null;
        this.dibujarGavillas();
      }
      this.audio.page();
      this.opts.alSalir();
      return;
    }
    if (!dentro) this.puerta.inside = false;
  }

  /** Mientras se hace el gesto: el personaje trabaja (y sigue al dedo a lo largo del surco). */
  private animarGesto(dt: number) {
    const g = this.gesto;
    const r = this.player.rig;
    r.moving += (0 - r.moving) * Math.min(1, dt * 8);
    if (!g) return;
    if (g.tipo === "deslizar") {
      if (g.dedoX !== null) {
        const nx = r.x + (g.dedoX - r.x) * Math.min(1, dt * 6);
        r.phase += Math.abs(nx - r.x) * 7.6;
        r.moving = Math.min(1, Math.abs(nx - r.x) / Math.max(dt, 1e-4) / 2);
        r.x = nx;
      }
      r.pose = g.accion === "arar" ? "arar" : g.accion === "cosechar" ? "segar" : "sembrar";
      r.yaw = 0;
    } else if (g.tipo === "mantener") {
      if (g.apretado && !g.terminado) {
        const dur = g.accion === "regar" ? 1.6 : g.accion === "llenar" ? 2.0 : 1.4;
        g.progreso = Math.min(1, g.progreso + dt / dur);
        if (g.accion === "regar" && g.surco !== null) {
          if (Math.random() < dt * 30) this.gotas(r.x + (Math.random() - 0.5) * 0.6, zSurco(g.surco));
        } else if (g.accion === "llenar" && this.cubo) {
          this.bajarCubo(Math.sin(g.progreso * Math.PI));
          if (Math.random() < dt * 4) this.audio.water();
        } else if (g.accion === "granero" && Math.random() < dt * 5) {
          const b = new GeoBuilder();
          gavilla(b, { y: -0.2 });
          this.particula(malla(b, false), r.x, 1.0, r.z, (GRANERO[0] - 1.0 - r.x) * 1.3, 1.4, (GRANERO[1] - r.z) * 1.3, 0.8, 4);
        }
        if (g.progreso >= 1) void this.completar();
        this.pushHud();
      }
      r.pose = g.accion === "granero" ? "offer" : "regar";
      // el cántaro se vuelca mientras riega
      const jarro = this.enMano?.g.getObjectByName("cantaro");
      if (jarro) jarro.rotation.x += ((g.accion === "regar" && g.apretado ? CANTARO_VOLCADO : CANTARO_DERECHO) - jarro.rotation.x) * Math.min(1, dt * 7);
    } else {
      r.pose = g.accion === "hierbas" ? "recoger" : r.pose === "wave" ? "wave" : "point";
    }
  }

  // ================================================================ ciclo
  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.time += dt;
    avanzarMateriales(dt);
    const live = !this.paused && !gameStore.busy;
    if (live && !this.gesto && !this.esperando) this.movePlayer(dt);
    else {
      this.entrada.tomarToque();
      this.animarGesto(dt);
    }
    if (!this.gesto && !this.esperando && this.player.rig.pose !== "idle" && this.player.rig.moving > 0.1) this.player.rig.pose = "idle";
    // cada segundo: crecen las plantas, salen las hierbas y llegan las aves (con los tiempos del servidor)
    this.relojT += dt;
    if (this.relojT > 1) {
      this.relojT = 0;
      for (let i = 0; i < this.surcos.length; i++) {
        const antes = this.surcos[i]?.firma;
        if (this.gesto && "surco" in this.gesto && this.gesto.surco === i) continue;
        this.dibujarSurco(i);
        if (antes !== this.surcos[i]?.firma && this.ahoraDe(i).faltan <= 0 && this._estado.huerto[i].semilla) this.pedirRefresco();
      }
      this.actualizarAves();
    }
    if (this.refrescoEn && now > this.refrescoEn) void this.refrescar();
    this.animate(dt, now);
    this.dibujar();
    this.hudT += dt;
    if (this.hudT > 0.15) {
      this.hudT = 0;
      this.pushHud();
    }
  };

  /** Dibuja un cuadro: con la luz de la puerta y de la lámpara, y mojado si llueve (valen solo para este dibujo). */
  private dibujar() {
    const noche = 1 - this.dia;
    this.luzPuerta.fuerza = (0.15 + 0.85 * noche) * 0.95 * titila(this.time, 3);
    this.lampara.fuerza = noche * 0.8 * titila(this.time, 5);
    ponerFuegos([this.luzPuerta, this.lampara]);
    mojadoMateriales.uMojado.value = this.lluvia.mojado;
    mojadoMateriales.uCieloMojado.value.copy(this.cielo.horizon.value).multiplyScalar(0.95);
    (this.vista ??= new Vista(this.renderer, this.scene, this.camera)).render();
    mojadoMateriales.uMojado.value = 0;
    apagarFuegos();
  }

  private fondoCada = 0;
  /** Lo que se oye en el huerto: los pájaros y las hojas, los grillos de noche, la lluvia y el pozo (ambiente.ts). */
  private updateFondo(dt: number) {
    if ((this.fondoCada -= dt) > 0) return;
    this.fondoCada = 0.5;
    const hora = relojEnLinea().hora, r = this.player.rig;
    const agua = Math.max(0, 1 - Math.hypot(r.x - POZO[0], r.z - POZO[1]) / 3.5) * 0.35;
    this.audio.fondo(mezclaDelHuerto({ hora, agua, lluvia: this.lluvia.intensidad }), oscuridadDe(hora));
  }

  private animate(dt: number, now: number) {
    const r = this.player.rig;
    r.t += dt;
    if (this.llevando && !this.gesto) r.hunch = 0.1;
    else r.hunch = 0;
    this.player.fig.update(r);
    this.updateAves(dt);
    this.updateParticulas(dt);
    this.sombras.begin();
    this.sombras.add(r.x, 0, r.z, 0.85);
    this.sombras.end();
    this.updateLuz();
    this.lluvia.setLluvia(!!this._estado.labranza?.llueve);
    this.lluvia.update(dt, this.camTarget.x, this.camTarget.z);
    this.updateFondo(dt);
    this.updateCamera(dt);
    this.updateEtiquetas(dt);
    this.overlay.update(now);
  }

  /** La luz de la hora, la misma de la ciudad (three/luces.ts); cuando llueve se nubla. */
  private updateLuz() {
    const luz = { cielo: this.cielo, niebla: this.scene.fog as THREE.Fog, sol: this.sol, ambiente: this.hemi };
    const { dia, hacia } = luzDeLaHora(relojEnLinea().hora, luz, { luna: 1.7, cielo: 2.5 });
    nublar(this.lluvia.intensidad, dia, luz);
    this.dia = dia;
    this.renderer.toneMappingExposure = 0.95 - 0.02 * dia;
    (this.scene.background as THREE.Color).copy(this.cielo.horizon.value);
    if (this.ventanas) this.ventanas.visible = dia < 0.6;
    // el sol da sobre el medio del huerto (que entero cabe en su sombra); al caminar un poco, la sombra se vuelve a hacer
    const zc = (ZCASA - 1 + this.zSur) / 2;
    this.sol.target.position.set(0, 0, zc);
    this.sol.position.set(hacia.x * 30, hacia.y * 30, zc + hacia.z * 30);
    const de = `${Math.round(hacia.x * 60)},${Math.round(hacia.y * 60)},${zc}`;
    if (de !== this.sombraDe) {
      this.sombraDe = de;
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  private updateCamera(dt: number) {
    const portrait = this.camera.aspect < 0.85;
    const r = this.player.rig;
    const g = this.gesto;
    let focus: THREE.Vector3;
    let d0: number;
    let ph: number;
    if (g && (g.tipo !== "mantener" || g.accion === "regar") && "surco" in g && g.surco !== null) {
      // de cerca y desde arriba: el surco entero a lo ancho de la pantalla
      focus = new THREE.Vector3(0, 0, zSurco(g.surco) + (portrait ? 0.7 : 0.25));
      d0 = portrait ? 7.4 : 5.2;
      ph = 1.12;
    } else if (g && g.tipo === "mantener" && g.accion === "llenar") {
      focus = new THREE.Vector3(POZO[0] + 0.4, 0.4, POZO[1] + 0.3);
      d0 = portrait ? 5.2 : 4.2;
      ph = 0.85;
    } else if (g && g.tipo === "mantener" && g.accion === "granero") {
      focus = new THREE.Vector3(GRANERO[0] - 0.9, 0.5, GRANERO[1] + 0.2);
      d0 = portrait ? 6 : 4.8;
      ph = 0.8;
    } else {
      focus = new THREE.Vector3(Math.max(-3.6, Math.min(3.6, r.x)), 0, Math.max(ZCASA + 1.3, Math.min(this.zSur - 0.6, r.z)) + (portrait ? 0.8 : 0.3));
      const c = this.camCerca.paso(dt, Math.hypot(this.player.vx, this.player.vz) > 0.25);
      d0 = (portrait ? entre(9.4, 7, c) : entre(8, 6.4, c)) * this.entrada.zoom;
      ph = entre(0.9, 0.76, c);
    }
    const k = 1 - Math.exp(-dt * 4.5);
    this.camTarget.lerp(focus, k);
    this.camDist += (d0 - this.camDist) * (1 - Math.exp(-dt * 4));
    this.camPh += (ph - this.camPh) * (1 - Math.exp(-dt * 4));
    const d = this.camDist;
    this.camera.position.set(this.camTarget.x, this.camTarget.y + Math.sin(this.camPh) * d, this.camTarget.z + Math.cos(this.camPh) * d);
    this.camera.lookAt(this.camTarget.x, this.camTarget.y + 0.3, this.camTarget.z);
  }

  private updateEtiquetas(dt: number) {
    const r = this.player.rig;
    const u = this.puerta.ring.mat.uniforms;
    const cerca = Math.max(0, 1 - Math.hypot(r.x - PUERTA[0], r.z - PUERTA[1]) / 4);
    u.uTime.value = this.time;
    u.uPulse.value += (Math.max(cerca, 0.35) - u.uPulse.value) * Math.min(1, dt * 4);
    u.uOpacity.value = 0.5 + 0.45 * u.uPulse.value;
    if (!this.gesto && Math.hypot(r.x - PUERTA[0], r.z - PUERTA[1]) < 3.2) this.overlay.place(this.puerta.etiqueta, new THREE.Vector3(PUERTA[0], 0.9, PUERTA[1]));
    else this.puerta.etiqueta.style.display = "none";
    for (const e of this.etiquetas) {
      if (!this.gesto && Math.hypot(r.x - e.p.x, r.z - e.p.z) < 5) this.overlay.place(e.el, e.p);
      else e.el.style.display = "none";
    }
  }

  // ================================================================ pantalla
  private aviso(texto: string, ms = 4200) {
    this.avisoTemporal = { texto, hasta: performance.now() + ms };
    this.pushHud();
  }

  private textoGesto(g: Gesto): string {
    if (g.tipo === "deslizar") {
      const que = g.accion === "arar" ? "arar con la azada" : g.accion === "sembrar" ? "esparcir la semilla" : g.accion === "abonar" ? "echar el abono" : "segar con la hoz";
      return `Desliza el dedo a lo largo del surco, de punta a punta, para ${que}.`;
    }
    if (g.tipo === "mantener")
      return g.accion === "regar"
        ? "Mantén apretado sobre el surco para regarlo con tu cántaro."
        : g.accion === "llenar"
          ? "Mantén apretado: baja el cubo, sácalo y llena tu cántaro."
          : "Mantén apretado para guardar las gavillas en el granero.";
    return g.accion === "hierbas" ? "Toca cada mala hierba para arrancarla de raíz." : "Toca las aves para espantarlas.";
  }

  private progresoGesto(g: Gesto): number {
    if (g.tipo === "deslizar") return g.tramos.filter(Boolean).length / (TRAMOS - 2);
    if (g.tipo === "mantener") return g.progreso;
    if (g.accion === "hierbas") {
      const sv = this.surcos[g.surco];
      const total = sv?.hierbas.length || 1;
      return 1 - (sv?.hierbas.filter((h) => h.visible).length ?? 0) / total;
    }
    const total = Math.max(1, this.aves.filter((a) => a.surco === g.surco).length);
    return 1 - this.aves.filter((a) => a.surco === g.surco && a.estado !== "vuela").length / total;
  }

  private textoAviso(cerca: HuertoHud["cerca"]): string {
    if (this.esperando) return "Guardando lo que hiciste…";
    // mientras se hace un gesto, lo dice su panel
    if (this.gesto) return "";
    if (this.avisoTemporal && performance.now() < this.avisoTemporal.hasta) return this.avisoTemporal.texto;
    if (this.llevando) return "Llevas las gavillas: ve al granero (a la derecha) y guárdalas.";
    if (cerca) return cerca.acciones.length ? "Elige qué hacer abajo: cada tarea se hace con tu dedo." : cerca.estado;
    const est = this._estado;
    const lab = est.labranza;
    if (lab && lab.gavillas.harina + lab.gavillas.aceite > 0) return "Hay gavillas junto al camino: cárgalas y llévalas al granero.";
    const listos = est.huerto.filter((_, i) => this.ahoraDe(i).faltan <= 0 && est.huerto[i].semilla).length;
    if (listos) return `${listos === 1 ? "Un surco está listo" : `${listos} surcos están listos`} para segar: camina hasta él.`;
    if (est.huerto.some((_, i) => this.ahoraDe(i).aves)) return "🐦 ¡Llegaron aves a tu huerto! Ve a espantarlas.";
    if (est.huerto.some((p) => !p.semilla && !p.arado)) return "Camina hasta un surco: primero se ara con la azada.";
    return "Camina por los pasillos entre los surcos y elige qué hacer en cada uno.";
  }

  private pushHud() {
    const g = this.gesto;
    const cerca = g || this.esperando ? null : this.cercaDe();
    const hud: HuertoHud = {
      cerca,
      gesto: g ? { accion: g.accion, texto: this.textoGesto(g), progreso: Math.min(1, this.progresoGesto(g)) } : null,
      aviso: this.textoAviso(cerca),
      esperando: this.esperando,
      llevando: this.llevando,
    };
    gameStore.setHuerto(hud);
  }

  /** Las herramientas (para la pantalla de mejorarlas). */
  get herramientas() {
    return HERRAMIENTAS;
  }

  // ================================================================ tamaño, pausa y cierre
  private resize() {
    const r = this.container.getBoundingClientRect();
    this.w = Math.max(1, Math.round(r.width));
    this.h = Math.max(1, Math.round(r.height));
    this.renderer.setSize(this.w, this.h, false);
    this.vista?.setSize(this.w, this.h);
    this.camera.aspect = this.w / this.h;
    this.camera.fov = this.camera.aspect < 0.85 ? 52 : this.camera.aspect < 1.2 ? 46 : 42;
    this.camera.updateProjectionMatrix();
    this.overlay.resize(this.w, this.h);
    this.lluvia.setAlto(this.h * this.renderer.getPixelRatio());
  }

  setPaused(p: boolean) {
    this.paused = p;
  }

  private onVisibility = () => {
    if (!document.hidden) this.last = performance.now();
  };

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    const canvas = this.renderer.domElement;
    this.entrada.destruir();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.resizeObs.disconnect();
    this.capa.remove();
    this.puerta.ring.dispose();
    this.overlay.remove(this.puerta.etiqueta);
    for (const e of this.etiquetas) this.overlay.remove(e.el);
    this.marca.dispose();
    this.player.fig.dispose();
    this.sombras.dispose();
    this.lluvia.dispose();
    this.hierba?.dispose();
    apagarFuegos();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry && m.geometry !== _gotaGeo) m.geometry.dispose();
    });
    this.overlay.dispose();
    gameStore.setHuerto(null);
    this.vista?.dispose();
    cerrarDibujante(this.renderer);
    canvas.remove();
  }
}

// ---------------------------------------------------------------- piezas sueltas (las que vuelan)
let _gotaGeo: THREE.SphereGeometry | null = null;
let _gotaMat: THREE.MeshBasicMaterial | null = null;
function gotaGeo() {
  return (_gotaGeo ??= compartido(new THREE.SphereGeometry(0.025, 5, 4)));
}
function gotaMat() {
  return (_gotaMat ??= compartido(new THREE.MeshBasicMaterial({ color: "#8fc8ea", transparent: true, opacity: 0.85 })));
}
function b2Oliva(): THREE.Object3D {
  const b = new GeoBuilder();
  bolitas(b, [[0, 0, 0]], 0.03, Math.random() < 0.6 ? "#3b2a3f" : "#61702f", 1.3);
  return malla(b, false);
}
function b2Espiga(): THREE.Object3D {
  const b = new GeoBuilder();
  b.follaje.mata("trigo", [Math.random() * 0.01, -0.16, 0], 0.17, 0.34, { n: 1 });
  return malla(b, false);
}
