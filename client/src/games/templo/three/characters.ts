/**
 * Personajes con proporciones tiernas (cabeza grande, túnica larga).
 * - El pueblo y los levitas se dibujan "en grupo" (instancias): una malla por tipo de persona,
 *   y los colores de cada uno (túnica, manto, velo, piel y cabello) se pintan en la tarjeta de video.
 * - El aprendiz, Azarías y el rey Ezequías tienen mallas propias con sus vestiduras (Éxodo 28).
 */
import * as THREE from "three";
import { C, GeoBuilder, GeoFigura, matrixOf, shinyMat, shinyMatPropio, type Tf } from "./builder";
import { barba, boca, cejas, craneo, flequillo, mano, nariz, ojos, orejas, parpados, pelo, type Pon } from "./cabeza";
import { conFuegos } from "./luces";

// ---------------------------------------------------------------- las proporciones (docs/guia-visual.md, sección 6)
/**
 * Las figuras se arman con las medidas de siempre (cabeza grande con el centro en 0,97) y al final se proporcionan: la
 * cabeza, con la cara, el pelo y el tocado, se achica alrededor de su centro y queda con la coronilla a la misma altura;
 * el cuerpo se estira de los pies al cuello, y el cuello se afina de a poco. Así el personaje queda de unas 4,5 cabezas (los
 * niños, de unas 3,8), como en sus pinturas, sin cambiar la altura total, los pies, los asientos ni las etiquetas de los
 * nombres. (Hasta el 26-dic-2026 eran 5,5: en el teléfono la cara no se leía.)
 */
const Y_PIES = 0.05, Y_CORTE = 0.77, Y_CABEZA = 0.97, R_CABEZA = 0.2, Y_CORONILLA = 1.17;
export const K_ADULTO = 0.66;
export const K_NINO = 0.78;
function medidasDe(k: number) {
  const r = R_CABEZA * k, centro = Y_CORONILLA - r;
  return { centro, f: (centro - r - Y_PIES) / (Y_CORTE - Y_PIES) };
}
/** La altura nueva de un punto del cuerpo (por ejemplo el hombro o la cadera), con las proporciones de adulto. */
export function alturaNueva(y: number, k = K_ADULTO): number {
  const { f } = medidasDe(k);
  return y <= Y_PIES ? y : Y_PIES + (y - Y_PIES) * f;
}
/** El hombro (de donde cuelga el brazo) y la mano (al final del brazo, más largo). */
const HOMBRO_Y = alturaNueva(0.68);
const ESTIRA_BRAZO = medidasDe(K_ADULTO).f;
export const MANO_Y = -0.33 * ESTIRA_BRAZO;
/** Las mangas, un poco más finas (con la cabeza más chica, los brazos gruesos se veían como tubos). */
const BRAZO_FINO = 0.8;
/** Lo que baja el cuerpo al sentarse o arrodillarse: lo de siempre más lo que subió la cadera. */
const SUBE_CADERA = alturaNueva(0.3) - 0.3;

/** Proporciona la geometría de un cuerpo (o de la ropa que va sobre el cuerpo). */
export function proporcionarCuerpo<G extends THREE.BufferGeometry>(geo: G, k = K_ADULTO): G {
  const { centro, f } = medidasDe(k);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = geo.attributes.normal as THREE.BufferAttribute | undefined;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (y >= Y_CORTE) {
      // la cabeza (y lo que lleva): más chica alrededor de su centro (las normales no cambian)
      x *= k;
      z *= k;
      y = centro + (y - Y_CABEZA) * k;
    } else if (y > Y_PIES) {
      // el cuerpo: más alto; el cuello y el escote se afinan de a poco antes del corte
      const u = Math.min(1, Math.max(0, (y - (Y_CORTE - 0.06)) / 0.06));
      const s = 1 + (k - 1) * u * u * (3 - 2 * u);
      x *= s;
      z *= s;
      y = Y_PIES + (y - Y_PIES) * f;
      if (nor) {
        const nx = nor.getX(i) / s, ny = nor.getY(i) / f, nz = nor.getZ(i) / s;
        const n = Math.hypot(nx, ny, nz) || 1;
        nor.setXYZ(i, nx / n, ny / n, nz / n);
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  if (nor) nor.needsUpdate = true;
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Una pieza de la cabeza que baja de la barbilla (la barba): se corre para que, después de proporcionar el cuerpo, quede del
 * tamaño de la cabeza y no del cuerpo. Es la cuenta de proporcionarCuerpo al revés.
 */
export function enCabeza<G extends THREE.BufferGeometry>(geo: G, k = K_ADULTO): G {
  const { centro, f } = medidasDe(k);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y >= Y_CORTE) continue;
    const antes = Math.min(Y_CORTE - 1e-4, Y_PIES + (centro + (y - Y_CABEZA) * k - Y_PIES) / f);
    const u = Math.min(1, Math.max(0, (antes - (Y_CORTE - 0.06)) / 0.06));
    const s = k / (1 + (k - 1) * u * u * (3 - 2 * u));
    pos.setXYZ(i, pos.getX(i) * s, antes, pos.getZ(i) * s);
  }
  pos.needsUpdate = true;
  return geo;
}

/** Proporciona un brazo (colgado del hombro en su origen): más largo hasta la mano; la mano y lo que tiene, iguales. */
export function proporcionarBrazo<G extends THREE.BufferGeometry>(geo: G): G {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const nor = geo.attributes.normal as THREE.BufferAttribute | undefined;
  const corte = -0.3;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    // el codo suelto: de ahí para abajo, el brazo va un poco hacia adelante
    const dobla = y < -0.12 ? 0.05 * Math.min(1.2, Math.pow((-0.12 - y) / 0.25, 1.5)) : 0;
    if (y >= corte) {
      // la manga, más larga y más fina (la mano y lo que tiene quedan iguales)
      pos.setXYZ(i, pos.getX(i) * BRAZO_FINO, y * ESTIRA_BRAZO, pos.getZ(i) * BRAZO_FINO + dobla);
      if (nor) {
        const nx = nor.getX(i) / BRAZO_FINO, ny = nor.getY(i) / ESTIRA_BRAZO, nz = nor.getZ(i) / BRAZO_FINO;
        const n = Math.hypot(nx, ny, nz) || 1;
        nor.setXYZ(i, nx / n, ny / n, nz / n);
      }
    } else pos.setXYZ(i, pos.getX(i), y + corte * (ESTIRA_BRAZO - 1), pos.getZ(i) + dobla);
  }
  pos.needsUpdate = true;
  if (nor) nor.needsUpdate = true;
  geo.computeBoundingSphere();
  return geo;
}
import type { RopaVista } from "@shared/mercado";

// ---------------------------------------------------------------- pose y animación
export type Pose = "idle" | "walk" | "cheer" | "kneel" | "play" | "sit" | "bow" | "offer" | "clap" | "gasp" | "talk" | "think" | "wave" | "point";

export type Rig = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  phase: number; // avanza al caminar
  moving: number; // 0..1
  carrying: boolean;
  pose: Pose;
  t: number; // reloj propio (para que no se muevan todos igual)
  scale: number;
  hunch?: number;
  /** Sentado (en un banco o una silla): las poses de brazos se hacen sentado, sin saltar. */
  seated?: boolean;
  /** La inercia de la animación (resortes): lo calcula computePose. */
  _ani?: Inercia;
};

type Inercia = {
  t: number; w: number; yaw: number; lean: number; leanV: number; bank: number; bankV: number;
  /** La tela: dónde estaba el cuerpo, el ruedo que lo sigue con un resorte (al costado y adelante) y su giro. */
  px: number; pz: number; hx: number; hz: number; hvx: number; hvz: number; g: number; gv: number;
};

export function newRig(x = 0, z = 0, scale = 1): Rig {
  return { x, y: 0, z, yaw: 0, phase: Math.random() * 6, moving: 0, carrying: false, pose: "idle", t: Math.random() * 10, scale };
}

/**
 * La pose del momento. La tela (telaX, telaZ, telaGiro y telaPaso) es cuánto se corre el ruedo de la ropa: al costado
 * y adelante, su giro y lo que avanza el pie izquierdo (el derecho va al revés). La usa telaMueve en la tarjeta.
 */
type PoseOut = {
  bob: number; tilt: number; sway: number; twist: number; armL: number; armR: number; outL: number; outR: number;
  footL: number; footR: number; liftL: number; liftR: number; drop: number;
  telaX: number; telaZ: number; telaGiro: number; telaPaso: number;
};
const po: PoseOut = { bob: 0, tilt: 0, sway: 0, twist: 0, armL: 0, armR: 0, outL: 0, outR: 0, footL: 0, footR: 0, liftL: 0, liftR: 0, drop: 0, telaX: 0, telaZ: 0, telaGiro: 0, telaPaso: 0 };

/** Más rápido que esto en un cuadro es un salto (entrar a otro lugar): la tela no se arrastra. */
const SALTO = 9;

/**
 * La inercia (docs/guia-visual.md, sección 6): resortes un poco blandos (amortiguación de 0,5 a 0,8, no rígidos). El
 * cuerpo se inclina al arrancar y se asienta al frenar, y se ladea en las curvas.
 *
 * La tela es un resorte más blando (amortiguación de alrededor de 0,4): el ruedo se queda atrás al andar (el aire), se
 * abre hacia afuera en las curvas y el giro del cuerpo lo deja un poco atrás. Al frenar pasa un poco de largo y vuelve.
 */
function inercia(r: Rig) {
  const a = (r._ani ??= { t: r.t, w: r.moving, yaw: r.yaw, lean: 0, leanV: 0, bank: 0, bankV: 0, px: r.x, pz: r.z, hx: 0, hz: 0, hvx: 0, hvz: 0, g: 0, gv: 0 });
  const dt = r.t - a.t;
  if (dt > 0 && dt < 0.2) {
    const acel = (r.moving - a.w) / dt;
    let dy = r.yaw - a.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    const objLean = Math.max(-0.1, Math.min(0.12, acel * 0.05));
    const objBank = Math.max(-0.14, Math.min(0.14, (-dy / dt) * 0.035 * r.moving));
    a.leanV += (objLean - a.lean) * 70 * dt;
    a.leanV *= Math.exp(-10 * dt);
    a.lean += a.leanV * dt;
    a.bankV += (objBank - a.bank) * 60 * dt;
    a.bankV *= Math.exp(-9 * dt);
    a.bank += a.bankV * dt;
    // la tela: la velocidad vista desde el cuerpo (adelante y al costado) y la vuelta
    let vx = (r.x - a.px) / dt, vz = (r.z - a.pz) / dt;
    if (Math.hypot(vx, vz) > SALTO) vx = vz = 0;
    const sn = Math.sin(r.yaw), cs = Math.cos(r.yaw);
    const vAde = vx * sn + vz * cs, vCos = vx * cs - vz * sn;
    const vuelta = dy / dt;
    const objX = THREE.MathUtils.clamp(-vCos * 0.02 - vAde * vuelta * 0.008, -0.08, 0.08);
    const objZ = THREE.MathUtils.clamp(-vAde * 0.02, -0.08, 0.08);
    const objG = THREE.MathUtils.clamp(-vuelta * 0.06, -0.25, 0.25);
    const n = Math.ceil(dt * 60), h = dt / n;
    for (let k = 0; k < n; k++) {
      a.hvx += ((objX - a.hx) * 48 - a.hvx * 5.5) * h;
      a.hvz += ((objZ - a.hz) * 48 - a.hvz * 5.5) * h;
      a.hx += a.hvx * h;
      a.hz += a.hvz * h;
      a.gv += ((objG - a.g) * 40 - a.gv * 5) * h;
      a.g += a.gv * h;
    }
  }
  a.t = r.t;
  a.w = r.moving;
  a.yaw = r.yaw;
  a.px = r.x;
  a.pz = r.z;
  return a;
}

/** Calcula la pose del momento (balanceo al caminar, brazos al cargar, alegría, oración...). */
export function computePose(r: Rig): PoseOut {
  const w = r.moving;
  const s = Math.sin(r.phase);
  const a = inercia(r);
  const quieto = 1 - w;
  // en quietud: la respiración más pausada y un cambio de peso lento de un lado a otro (nadie queda congelado)
  const breathe = Math.sin(r.t * 1.6) * 0.009 * (0.4 + 0.6 * quieto);
  po.bob = Math.abs(s) * 0.045 * w + breathe;
  po.tilt = (r.hunch || 0) + w * 0.05 + a.lean;
  po.sway = s * 0.045 * w + Math.sin(r.t * 0.45) * 0.022 * quieto + a.bank;
  // el contrapunto: el cuerpo gira un poco al compás del paso (los pies no)
  po.twist = s * 0.09 * w;
  po.footL = s * 0.1 * w;
  po.footR = -s * 0.1 * w;
  po.liftL = Math.max(0, Math.cos(r.phase)) * 0.05 * w;
  po.liftR = Math.max(0, -Math.cos(r.phase)) * 0.05 * w;
  po.drop = 0;
  // los brazos siguen al paso un poco detrás (seguimiento)
  const swing = Math.sin(r.phase - 0.35) * 0.58 * w;
  po.armL = -swing + Math.sin(r.t * 1.3) * 0.04;
  po.armR = swing - Math.sin(r.t * 1.3) * 0.04;
  po.outL = 0.08;
  po.outR = 0.08;
  if (r.carrying) {
    po.armL = po.armR = -1.15 + Math.sin(r.phase * 2) * 0.03 * w;
    po.outL = po.outR = -0.12;
  }
  switch (r.pose) {
    case "cheer": {
      const j = Math.abs(Math.sin(r.t * 7));
      po.bob += j * 0.22;
      po.armL = po.armR = -2.7 + Math.sin(r.t * 14) * 0.15;
      po.outL = po.outR = 0.35;
      break;
    }
    case "kneel":
      po.drop = 0.26 + SUBE_CADERA;
      po.tilt = 0.32 + Math.max(0, Math.sin(r.t * 0.9)) * 0.35;
      po.armL = po.armR = -1.3;
      po.outL = po.outR = -0.32;
      break;
    case "sit":
      po.drop = 0.24 + SUBE_CADERA;
      po.tilt = 0.05;
      po.armL = po.armR = -0.7;
      po.outL = po.outR = -0.15;
      break;
    case "play":
      po.armL = -1.0 + Math.sin(r.t * 6) * 0.12;
      po.armR = -0.9 + Math.sin(r.t * 6 + 1.6) * 0.25;
      po.outL = po.outR = -0.2;
      po.bob += Math.abs(Math.sin(r.t * 3)) * 0.03;
      break;
    case "bow":
      po.tilt = 0.45;
      po.armL = po.armR = -0.4;
      break;
    case "offer":
      po.armL = po.armR = -1.9;
      po.outL = po.outR = -0.05;
      break;
    case "clap": {
      // aplaudir: los brazos al frente y las manos que se juntan
      const c = Math.sin(r.t * 15);
      po.armL = po.armR = -1.2 + Math.sin(r.t * 2.3) * 0.05;
      po.outL = po.outR = -0.22 - c * 0.16;
      po.bob += Math.abs(c) * 0.008;
      break;
    }
    case "gasp":
      // asombro: las manos a los lados de la cabeza (sin taparse la cara)
      po.armL = po.armR = -2.85 + Math.sin(r.t * 5) * 0.04;
      po.outL = po.outR = 0.2 + Math.sin(r.t * 7) * 0.03;
      po.tilt = -0.08 + Math.sin(r.t * 9) * 0.015;
      break;
    case "talk":
      // hablar con las manos (el presentador, los vecinos que conversan)
      po.armR = -0.95 + Math.sin(r.t * 3.1) * 0.38;
      po.outR = 0.16 + Math.sin(r.t * 2.3) * 0.12;
      po.armL = -0.35 + Math.sin(r.t * 2.2 + 1.1) * 0.22;
      po.outL = 0.1 + Math.max(0, Math.sin(r.t * 1.7)) * 0.1;
      po.tilt += Math.sin(r.t * 2.6) * 0.025;
      break;
    case "think":
      // pensar: una mano en la barbilla y el cuerpo un poco adelante
      po.armR = -2.15;
      po.outR = -0.52;
      po.armL = -0.62;
      po.outL = -0.42;
      po.tilt = 0.08 + Math.sin(r.t * 0.8) * 0.02;
      break;
    case "wave":
      // saludar con la mano en alto
      po.armR = -2.65;
      po.outR = 0.35 + Math.sin(r.t * 9) * 0.32;
      break;
    case "point":
      // señalar al frente
      po.armR = -1.5;
      po.outR = 0.06;
      break;
    default:
      break;
  }
  if (r.seated && r.pose !== "sit" && r.pose !== "kneel") {
    // sentado: el cuerpo baja, no se salta y las piernas no caminan
    po.drop = Math.max(po.drop, 0.24 + SUBE_CADERA);
    po.bob = Math.min(po.bob, 0.03);
    po.footL = po.footR = 0.06;
    po.liftL = po.liftR = 0;
    po.twist = 0;
  }
  // la tela: el resorte, un vaivén chico con los pasos y, en quietud, la brisa
  po.telaX = a.hx + Math.sin(r.phase - 0.6) * 0.008 * w + (Math.sin(r.t * 0.9) * 0.003 + Math.sin(r.t * 2.3 + 1.7) * 0.0012) * quieto;
  po.telaZ = a.hz + Math.sin(r.t * 0.7 + 2.1) * 0.0025 * quieto;
  po.telaGiro = a.g;
  po.telaPaso = (po.footL - po.footR) / 2;
  return po;
}

// ---------------------------------------------------------------- la tela que se mueve
/**
 * La tela (docs/guia-visual.md, sección 6), en la tarjeta de video: de la cintura para abajo la ropa sigue al ruedo
 * (que se mueve con un resorte, en computePose), tanto más cuanto más abajo. El corrimiento depende solo de la altura:
 * todas las capas (la túnica, el manto, la orla, las campanillas) se corren juntas y ninguna atraviesa a la otra. Abajo
 * de las rodillas, la pierna que avanza empuja la tela de adelante y la que queda atrás, la de atrás. Las alturas son
 * las del cuerpo ya proporcionado.
 */
const TELA_SUELTA = alturaNueva(0.55).toFixed(4);
const TELA_RODILLA = alturaNueva(0.3).toFixed(4);
const TELA_RUEDO = Y_PIES.toFixed(4);
const TELA_GLSL = `
vec3 telaMueve(vec3 p, vec4 t) {
  float u = clamp((${TELA_SUELTA} - p.y) / (${TELA_SUELTA} - ${TELA_RUEDO}), 0.0, 1.0);
  float w = u * u;
  float ga = t.z * w;
  float cg = cos(ga), sg = sin(ga);
  p.xz = vec2(p.x * cg + p.z * sg, p.z * cg - p.x * sg);
  p.x += t.x * w;
  p.z += t.y * w;
  float rod = clamp((${TELA_RODILLA} - p.y) / (${TELA_RODILLA} - ${TELA_RUEDO}), 0.0, 1.0);
  float lado = mix(t.w, -t.w, smoothstep(-0.12, 0.12, p.x));
  float frente = smoothstep(-0.12, 0.16, p.z);
  p.z += (max(lado, 0.0) * frente + min(lado, 0.0) * (1.0 - frente)) * 0.42 * rod;
  return p;
}
`;

/** Agrega la tela a un material: `fuente` es de dónde sale el corrimiento (un atributo por persona o un uniforme). */
function parcheTela(vs: string, declarar: string, fuente: string) {
  return vs
    .replace("#include <common>", `#include <common>\n${declarar}\n${TELA_GLSL}`)
    .replace("#include <begin_vertex>", `#include <begin_vertex>\ntransformed = telaMueve(transformed, ${fuente});`);
}

/** El material mate de la ropa de un personaje con malla propia: cada uno tiene el suyo, con su corrimiento. */
function telaMate(u: { value: THREE.Vector4 }) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTela = u;
    shader.vertexShader = parcheTela(shader.vertexShader, "uniform vec4 uTela;", "uTela");
  };
  mat.customProgramCacheKey = () => "templo-tela-mate";
  return conFuegos(mat, "tela", 1);
}

/** El oro que va en la ropa (la orla, las campanillas, el efod): brilla como el metal y se mueve con la tela. */
function telaOro(u: { value: THREE.Vector4 }) {
  const mat = shinyMatPropio();
  const antes = mat.onBeforeCompile;
  const clave = mat.customProgramCacheKey;
  mat.onBeforeCompile = (shader, renderer) => {
    antes.call(mat, shader, renderer);
    shader.uniforms.uTela = u;
    shader.vertexShader = parcheTela(shader.vertexShader, "uniform vec4 uTela;", "uTela");
  };
  mat.customProgramCacheKey = () => `${clave.call(mat)}-tela`;
  return mat;
}

// ---------------------------------------------------------------- materiales y piezas
/**
 * Material del pueblo: elige el color de cada pieza según su "casilla" (túnica, manto, velo, piel, cabello). La tela de
 * cada persona se corre con su atributo `tela` (los brazos y los pies lo tienen en cero).
 */
function crowdMaterial() {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = parcheTela(shader.vertexShader, "attribute vec4 tela;", "tela")
      .replace(
        "#include <common>",
        `#include <common>
attribute float slot;
attribute vec3 c0; attribute vec3 c1; attribute vec3 c2; attribute vec3 c3; attribute vec3 c4;`,
      )
      .replace(
        "#include <color_vertex>",
        `#include <color_vertex>
vec3 sc = color;
if (slot < 0.5) sc = c0; else if (slot < 1.5) sc = c1; else if (slot < 2.5) sc = c2; else if (slot < 3.5) sc = c3; else if (slot < 4.5) sc = c4;
vColor.rgb = sc;`,
      );
  };
  mat.customProgramCacheKey = () => "templo-pueblo-tela";
  return conFuegos(mat, "pueblo", 1);
}

/** Como GeoBuilder, pero cada pieza guarda su casilla de color (5 = color fijo). */
class SlotBuilder {
  private parts: THREE.BufferGeometry[] = [];
  add(geo: THREE.BufferGeometry, slot: number, fixed: THREE.ColorRepresentation = "#ffffff", t?: Tf) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    geo.dispose();
    if (t) g.applyMatrix4(matrixOf(t));
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    const n = g.attributes.position.count;
    const c = new THREE.Color(fixed);
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("slot", new THREE.BufferAttribute(new Float32Array(n).fill(slot), 1));
    this.parts.push(g);
    return this;
  }
  build() {
    const merged = mergeAll(this.parts);
    this.parts = [];
    return merged;
  }
}

function mergeAll(parts: THREE.BufferGeometry[]) {
  // unión sencilla (todas las piezas tienen los mismos atributos)
  let total = 0;
  for (const p of parts) total += p.attributes.position.count;
  const out = new THREE.BufferGeometry();
  for (const name of Object.keys(parts[0].attributes)) {
    const size = parts[0].attributes[name].itemSize;
    const arr = new Float32Array(total * size);
    let off = 0;
    for (const p of parts) {
      arr.set(p.attributes[name].array as Float32Array, off);
      off += p.attributes[name].count * size;
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  for (const p of parts) p.dispose();
  out.computeBoundingSphere();
  return out;
}

const SKIN = 3, ROBE = 0, ACCENT = 1, HEAD = 2, HAIR = 4, FIXED = 5;
/** Casquete abierto al frente (para que el cabello o el velo no tapen la cara). */
const OPEN_START = Math.PI / 2 + 0.72;
const OPEN_LEN = Math.PI * 2 - 1.44;
/** Un torno con el perfil dado ([radio, alto]): la ropa lleva más lados que antes, para que se vean los pliegues. */
function torno(pts: number[][], seg = 20, phiStart = 0, phiLength = Math.PI * 2): THREE.LatheGeometry {
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg, phiStart, phiLength);
}

/**
 * Los pliegues de la ropa (docs/guia-visual.md, sección 6): la tela de un torno se ondula hacia abajo, con n pliegues
 * más hondos cerca del ruedo (yRuedo) y ninguno arriba de yLibre (donde la ciñe el cinto o la sostienen los hombros).
 * Son dos ondas sumadas: la tela no cae en un dibujo perfecto. La tela solo se abomba hacia afuera (los valles quedan
 * donde estaba), así no asoma lo que va debajo, como el cinto bajo el manto. Lo que va sobre la tela (franjas, orlas,
 * bordes) se pasa por aquí con los mismos números y sigue los mismos pliegues.
 */
function conPliegues<G extends THREE.LatheGeometry>(geo: G, n: number, hondo: number, yLibre: number, yRuedo: number): G {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const t = THREE.MathUtils.clamp((yLibre - y) / (yLibre - yRuedo), 0, 1);
    if (t <= 0 || Math.hypot(x, z) < 1e-4) continue;
    const a = Math.atan2(x, z);
    const onda = Math.sin(a * n) * 0.7 + Math.sin(a * (n + 3) + 1.3) * 0.3;
    const k = 1 + (0.5 + 0.5 * onda) * hondo * t * t;
    p.setXYZ(i, x * k, y, z * k);
  }
  geo.computeVertexNormals();
  // la costura del torno (adelante) con una sola normal, para que no se vea una raya
  const { segments, points, phiLength } = geo.parameters;
  if (Math.abs(phiLength - Math.PI * 2) < 1e-6) {
    const nr = geo.attributes.normal, np = points.length;
    for (let j = 0; j < np; j++) {
      const a = j, b = segments * np + j;
      const nx = nr.getX(a) + nr.getX(b), ny = nr.getY(a) + nr.getY(b), nz = nr.getZ(a) + nr.getZ(b);
      const l = Math.hypot(nx, ny, nz) || 1;
      nr.setXYZ(a, nx / l, ny / l, nz / l);
      nr.setXYZ(b, nx / l, ny / l, nz / l);
    }
  }
  return geo;
}

/** Las piezas de la cabeza (cabeza.ts) en las casillas de color de cada persona del pueblo. */
const ponPueblo = (b: SlotBuilder, k: number): Pon => (geo, que, color, tf) => {
  if (tf) geo.applyMatrix4(matrixOf(tf));
  b.add(enCabeza(geo, k), que === "piel" ? SKIN : que === "pelo" ? HAIR : FIXED, color);
};

function robe(b: SlotBuilder, hem: number, top: number, slot = ROBE) {
  b.add(conPliegues(torno([[0, 0.075], [hem, 0.075], [hem - 0.012, 0.2], [hem - 0.045, 0.36], [0.178, 0.44], [0.186, 0.56], [0.188, 0.65], [0.166, 0.705], [0.118, top], [0, top + 0.01]]), 9, 0.075, 0.4, 0.075), slot);
}

/** La manga: del hombro redondo a la boca ancha del puño (la mano asoma por ella). */
const MANGA = [[0, 0.062], [0.05, 0.046], [0.066, 0], [0.06, -0.1], [0.067, -0.2], [0.09, -0.287], [0.08, -0.291], [0.05, -0.25]];
/** Los hombros: unen la túnica (o el manto) con las mangas. */
const HOMBROS = [-1, 1].map((s): Tf => ({ x: s * 0.158, y: 0.668, sy: 0.92, sz: 0.86 }));

export type CrowdVariant = "hombre" | "mujer" | "nino" | "anciano" | "levita" | "noble";

function bodyGeometry(v: CrowdVariant): THREE.BufferGeometry {
  const b = new SlotBuilder();
  const headY = 0.97, r = 0.2;
  if (v === "mujer") robe(b, 0.27, 0.75);
  else if (v === "nino") robe(b, 0.23, 0.74);
  else robe(b, 0.25, 0.75);
  // cinto o faja
  for (const h of HOMBROS) b.add(new THREE.SphereGeometry(0.072, 8, 6), v === "hombre" || v === "anciano" || v === "noble" ? ACCENT : ROBE, "#fff", h);
  b.add(new THREE.TorusGeometry(0.19, v === "levita" ? 0.038 : 0.026, 5, 16), ACCENT, "#fff", { y: 0.43, rx: Math.PI / 2 });
  if (v === "levita") {
    b.add(new THREE.BoxGeometry(0.06, 0.26, 0.02), ACCENT, "#fff", { x: 0.08, y: 0.3, z: 0.2, rz: 0.1 });
    b.add(new THREE.BoxGeometry(0.06, 0.22, 0.02), ACCENT, "#fff", { x: 0.15, y: 0.31, z: 0.17, rz: -0.08 });
  }
  // manto sobre los hombros
  if (v === "hombre" || v === "anciano" || v === "noble") {
    b.add(conPliegues(torno([[0.225, 0.4], [0.222, 0.56], [0.2, 0.7], [0.14, 0.77], [0.1, 0.78]]), 7, 0.055, 0.62, 0.4), ACCENT);
    if (v === "noble") for (let k = 0; k < 10; k++) b.add(new THREE.SphereGeometry(0.018, 4, 3), FIXED, C.oro, { x: Math.cos((k / 10) * 6.28) * 0.227, y: 0.41, z: Math.sin((k / 10) * 6.28) * 0.227 });
  }
  if (v === "mujer") b.add(new THREE.TorusGeometry(0.21, 0.035, 5, 16), ACCENT, "#fff", { y: 0.46, rx: Math.PI / 2 });
  // cuello y cabeza
  b.add(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 8), SKIN, "#fff", { y: 0.78 });
  const pon = ponPueblo(b, v === "nino" ? K_NINO : K_ADULTO);
  pon(craneo(14, 10), "piel");
  ojos(pon, { grande: v === "nino" ? 1.14 : 1, fino: false });
  cejas(pon, false);
  nariz(pon, false);
  boca(pon, false);
  orejas(pon, false);
  switch (v) {
    case "hombre":
    case "anciano": {
      // turbante de tela con cordón y paño atrás
      b.add(new THREE.SphereGeometry(r + 0.018, 14, 6, 0, Math.PI * 2, 0, 1.12), HEAD, "#fff", { y: headY + 0.01 });
      b.add(new THREE.SphereGeometry(r + 0.016, 14, 8, OPEN_START, OPEN_LEN, 0, 1.85), HEAD, "#fff", { y: headY + 0.01 });
      b.add(new THREE.BoxGeometry(0.34, 0.3, 0.04), HEAD, "#fff", { y: headY - 0.14, z: -0.17, rx: 0.12 });
      b.add(new THREE.TorusGeometry(r + 0.01, 0.018, 5, 16), ACCENT, "#fff", { y: headY + 0.085, rx: Math.PI / 2 + 0.06 });
      barba(pon, v === "anciano" ? "larga" : "corta", false);
      break;
    }
    case "noble": {
      for (let k = 0; k < 3; k++) b.add(new THREE.TorusGeometry(r + 0.02 - k * 0.025, 0.04, 6, 16), HEAD, "#fff", { y: headY + 0.125 + k * 0.05, rx: Math.PI / 2 });
      b.add(new THREE.SphereGeometry(r * 0.75, 10, 6, 0, Math.PI * 2, 0, 1.4), HEAD, "#fff", { y: headY + 0.12 });
      b.add(new THREE.SphereGeometry(0.03, 6, 5), FIXED, C.oro, { y: headY + 0.13, z: r + 0.02 });
      barba(pon, "media", false);
      break;
    }
    case "mujer": {
      // velo que enmarca la cara y cae por la espalda
      b.add(new THREE.SphereGeometry(r + 0.025, 14, 6, 0, Math.PI * 2, 0, 1.1), HEAD, "#fff", { y: headY + 0.005 });
      b.add(new THREE.SphereGeometry(r + 0.036, 14, 9, OPEN_START, OPEN_LEN, 0, 2.0), HEAD, "#fff", { y: headY + 0.005 });
      b.add(new THREE.LatheGeometry([[0.25, 0.52], [0.252, 0.63], [0.24, 0.7], [0.246, 0.74], [0.248, 0.762], [0.24, 0.78], [0.238, 0.92]].map(([x, y]) => new THREE.Vector2(x, y)), 16, 0.95, Math.PI * 2 - 1.9), HEAD, "#fff");
      flequillo(pon, false, 1.08);
      break;
    }
    case "nino": {
      pelo(pon, "rizado", false);
      break;
    }
    case "levita": {
      pelo(pon, "corto", false);
      b.add(new THREE.TorusGeometry(r + 0.012, 0.022, 5, 16), ACCENT, "#fff", { y: headY + 0.11, rx: Math.PI / 2 });
      barba(pon, "corta", false);
      break;
    }
  }
  return proporcionarCuerpo(b.build(), v === "nino" ? K_NINO : K_ADULTO);
}

function armGeometry(): THREE.BufferGeometry {
  const b = new SlotBuilder();
  b.add(torno(MANGA, 8), ROBE);
  mano((geo, tf) => b.add(geo, SKIN, "#fff", tf), false);
  return proporcionarBrazo(b.build());
}

function footGeometry(): THREE.BufferGeometry {
  const b = new SlotBuilder();
  b.add(new THREE.BoxGeometry(0.095, 0.05, 0.16), FIXED, "#6a4a2c", { y: 0.025, z: 0.02 });
  b.add(new THREE.SphereGeometry(0.045, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2), SKIN, "#fff", { y: 0.04, z: 0.04, sz: 1.3 });
  return b.build();
}

// ---------------------------------------------------------------- el pueblo (instancias)
const tmpM = new THREE.Matrix4();
const tmpB = new THREE.Matrix4();
const tmpL = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpV = new THREE.Vector3();
const tmpS = new THREE.Vector3();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

export type CrowdColors = { robe: string; accent: string; head: string; skin: string; hair: string };

class SlotPool {
  mesh: THREE.InstancedMesh;
  used: boolean[];
  attrs: THREE.InstancedBufferAttribute[];
  /** El corrimiento de la tela de cada uno (en los brazos y los pies queda en cero). */
  tela: THREE.InstancedBufferAttribute;
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, cap: number) {
    this.attrs = [0, 1, 2, 3, 4].map((i) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
      geo.setAttribute(`c${i}`, a);
      return a;
    });
    this.tela = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
    this.tela.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("tela", this.tela);
    this.mesh = new THREE.InstancedMesh(geo, mat, cap);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    this.used = new Array(cap).fill(false);
  }
  alloc(): number {
    const i = this.used.indexOf(false);
    if (i < 0) return -1;
    this.used[i] = true;
    if (i + 1 > this.mesh.count) this.mesh.count = i + 1;
    return i;
  }
  free(i: number) {
    if (i < 0) return;
    this.used[i] = false;
    this.mesh.setMatrixAt(i, ZERO);
    let c = this.mesh.count;
    while (c > 0 && !this.used[c - 1]) c--;
    this.mesh.count = c;
  }
  setColors(i: number, cols: THREE.Color[]) {
    cols.forEach((c, k) => {
      this.attrs[k].setXYZ(i, c.r, c.g, c.b);
      this.attrs[k].needsUpdate = true;
    });
  }
}

export type CrowdHandle = { variant: CrowdVariant; body: number; arms: [number, number]; feet: [number, number] };

export class Crowd {
  group = new THREE.Group();
  private bodies: Record<CrowdVariant, SlotPool>;
  private arms: SlotPool;
  private feet: SlotPool;
  private mat = crowdMaterial();

  constructor(cap = 64) {
    const variants: CrowdVariant[] = ["hombre", "mujer", "nino", "anciano", "levita", "noble"];
    this.bodies = {} as Record<CrowdVariant, SlotPool>;
    for (const v of variants) {
      const pool = new SlotPool(bodyGeometry(v), this.mat, v === "levita" ? 16 : v === "noble" ? 6 : cap);
      this.bodies[v] = pool;
      this.group.add(pool.mesh);
    }
    this.arms = new SlotPool(armGeometry(), this.mat, cap * 4);
    this.feet = new SlotPool(footGeometry(), this.mat, cap * 4);
    this.group.add(this.arms.mesh, this.feet.mesh);
  }

  add(variant: CrowdVariant, colors: CrowdColors): CrowdHandle | null {
    const body = this.bodies[variant].alloc();
    if (body < 0) return null;
    const a1 = this.arms.alloc(), a2 = this.arms.alloc(), f1 = this.feet.alloc(), f2 = this.feet.alloc();
    const cols = [colors.robe, colors.accent, colors.head, colors.skin, colors.hair].map((h) => new THREE.Color(h));
    this.bodies[variant].setColors(body, cols);
    for (const a of [a1, a2]) this.arms.setColors(a, cols);
    for (const f of [f1, f2]) this.feet.setColors(f, cols);
    return { variant, body, arms: [a1, a2], feet: [f1, f2] };
  }

  remove(h: CrowdHandle) {
    this.bodies[h.variant].free(h.body);
    this.arms.free(h.arms[0]);
    this.arms.free(h.arms[1]);
    this.feet.free(h.feet[0]);
    this.feet.free(h.feet[1]);
  }

  update(h: CrowdHandle, r: Rig) {
    const p = computePose(r);
    const s = r.scale;
    // cuerpo
    tmpE.set(p.tilt, r.yaw + p.twist, p.sway, "YXZ");
    tmpQ.setFromEuler(tmpE);
    tmpV.set(r.x, r.y + (p.bob - p.drop) * s, r.z);
    tmpS.set(s, s, s);
    tmpB.compose(tmpV, tmpQ, tmpS);
    const cuerpo = this.bodies[h.variant];
    cuerpo.mesh.setMatrixAt(h.body, tmpB);
    cuerpo.tela.setXYZW(h.body, p.telaX, p.telaZ, p.telaGiro, p.telaPaso);
    // brazos (se cuelgan del hombro)
    for (let k = 0; k < 2; k++) {
      const sg = k === 0 ? -1 : 1;
      tmpE.set(k === 0 ? p.armL : p.armR, 0, sg * (k === 0 ? p.outL : p.outR), "XYZ");
      tmpQ.setFromEuler(tmpE);
      tmpV.set(sg * 0.215, HOMBRO_Y, 0);
      tmpS.set(1, 1, 1);
      tmpL.compose(tmpV, tmpQ, tmpS);
      tmpM.multiplyMatrices(tmpB, tmpL);
      this.arms.mesh.setMatrixAt(h.arms[k], tmpM);
    }
    // pies
    tmpE.set(0, r.yaw, 0);
    tmpQ.setFromEuler(tmpE);
    tmpV.set(r.x, r.y - p.drop * s * 0.2, r.z);
    tmpS.set(s, s, s);
    tmpB.compose(tmpV, tmpQ, tmpS);
    for (let k = 0; k < 2; k++) {
      const sg = k === 0 ? -1 : 1;
      tmpL.makeTranslation(sg * 0.085, k === 0 ? p.liftL : p.liftR, k === 0 ? p.footL : p.footR);
      tmpM.multiplyMatrices(tmpB, tmpL);
      this.feet.mesh.setMatrixAt(h.feet[k], tmpM);
    }
  }

  flush() {
    for (const pool of Object.values(this.bodies)) {
      pool.mesh.instanceMatrix.needsUpdate = true;
      pool.tela.needsUpdate = true;
    }
    this.arms.mesh.instanceMatrix.needsUpdate = true;
    this.feet.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    for (const pool of Object.values(this.bodies)) pool.mesh.geometry.dispose();
    this.arms.mesh.geometry.dispose();
    this.feet.mesh.geometry.dispose();
    this.mat.dispose();
  }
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

// ---------------------------------------------------------------- personajes con vestiduras propias
export type FigureLook = "aprendiz" | "sacerdote" | "turno" | "principal" | "sumo" | "lino" | "azarias" | "rey" | "profeta" | "oficial";

const STONES = ["#b3242f", "#c9c24a", "#2e8b57", "#1f9e6e", "#2a4fbf", "#e8f4ff", "#e07a2a", "#8c8c8c", "#7d3c98", "#e6c84a", "#1d1a17", "#4f7a37"];

function figureParts(look: FigureLook, tocado = true) {
  const m = new GeoFigura(), s = new GeoFigura();
  const armM = new GeoFigura(), armS = new GeoFigura();
  const armLM = new GeoFigura(), armLS = new GeoFigura();
  const skin = look === "azarias" ? "#c48a5e" : look === "rey" ? "#bf8457" : "#d39a6c";
  const hair = look === "azarias" ? "#ece8e0" : look === "rey" ? "#2b1d14" : "#3b2a1e";
  const old = look === "azarias";
  const priestly = look !== "aprendiz" && look !== "rey" && look !== "profeta" && look !== "oficial";
  const high = look === "sumo" || look === "azarias";
  const linen = look === "lino" ? "#ffffff" : "#fbf8ef";
  const headY = 0.97, r = 0.2;
  const lathe = (pts: number[][], col: THREE.ColorRepresentation, t?: Tf, seg = 16) => m.lathe(pts as [number, number][], col, t, seg);

  // túnica
  let robeCol: string = linen;
  if (look === "aprendiz") robeCol = "#e2d3b4";
  if (look === "rey") robeCol = C.purpura;
  // el profeta: vestido de pelo (2 Reyes 1:8); el siervo del rey: túnica azul
  if (look === "profeta") robeCol = "#6b4f35";
  if (look === "oficial") robeCol = "#2f5f8a";
  // hasta el tobillo (se ven las sandalias); la de los sacerdotes, hasta los pies
  const ruedo = look === "aprendiz" || look === "profeta" || look === "oficial" ? 0.112 : 0.058;
  m.add(conPliegues(torno([[0, ruedo], [0.245, ruedo], [0.236, 0.2], [0.206, 0.35], [0.176, 0.44], [0.186, 0.56], [0.19, 0.645], [0.168, 0.705], [0.118, 0.748], [0, 0.76]], 28), 9, 0.06, 0.4, ruedo), robeCol);
  const hombro = high ? C.azul : look === "rey" ? C.carmesi : look === "profeta" ? "#8b6b47" : robeCol;
  for (const h of HOMBROS) m.add(new THREE.SphereGeometry(high ? 0.076 : 0.072, 14, 10), hombro, h);
  if (look === "aprendiz") m.torus(0.1, 0.011, "#cbb48a", { y: 0.751, rx: Math.PI / 2 }, 5, 18);
  if (high) {
    // manto del efod, todo de azul, con campanillas de oro y granadas en el borde (Éxodo 28:31-35)
    m.add(conPliegues(torno([[0.265, 0.2], [0.24, 0.42], [0.205, 0.58], [0.192, 0.7], [0.13, 0.765], [0.0, 0.77]]), 9, 0.03, 0.45, 0.2), C.azul);
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2;
      const gold = k % 2 === 0;
      (gold ? s : m).sphere(gold ? 0.022 : 0.026, gold ? C.oro : pick3(k), { x: Math.cos(a) * 0.268, y: 0.19, z: Math.sin(a) * 0.268 }, 6, 5);
    }
    // efod de oro, azul, púrpura y carmesí, con su cinto
    lathe([[0.215, 0.36], [0.205, 0.5], [0.196, 0.62], [0.19, 0.7]], C.oro, undefined, 16);
    for (const [y, c] of [[0.39, C.azul], [0.44, C.purpura], [0.49, C.carmesi]] as [number, string][]) m.torus(0.214, 0.012, c, { y, rx: Math.PI / 2 }, 4, 18);
    s.torus(0.218, 0.025, C.oro, { y: 0.43, rx: Math.PI / 2 }, 5, 18);
    // hombreras con piedras de ónice (Éxodo 28:9-12)
    for (const sg of [-1, 1]) {
      s.box(0.1, 0.03, 0.14, C.oro, { x: sg * 0.13, y: 0.735, z: 0 });
      m.sphere(0.035, "#17463a", { x: sg * 0.13, y: 0.76, z: 0.02 }, 8, 6);
    }
    // pectoral con doce piedras en cuatro hileras (Éxodo 28:15-21)
    s.box(0.17, 0.19, 0.02, C.oro, { y: 0.6, z: 0.205, rx: -0.12 });
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 3; col++)
        m.box(0.035, 0.03, 0.02, STONES[row * 3 + col], { x: (col - 1) * 0.048, y: 0.665 - row * 0.042, z: 0.218 - row * 0.005, rx: -0.12 });
    for (const sg of [-1, 1]) s.cyl(0.006, 0.006, 0.14, C.oro, { x: sg * 0.08, y: 0.71, z: 0.17, rx: 0.6 }, 4); // cadenillas
  } else if (priestly) {
    // cinto de lino torcido, azul, púrpura y carmesí (Éxodo 39:29)
    const sash: [number, string][] = look === "lino" ? [[0.43, "#ffffff"], [0.46, "#f4f1ea"], [0.49, "#ffffff"]] : [[0.42, C.azul], [0.45, C.purpura], [0.48, C.carmesi]];
    for (const [y, c] of sash) m.torus(0.19, 0.017, c, { y, rx: Math.PI / 2 }, 5, 18);
    m.box(0.05, 0.3, 0.015, look === "lino" ? "#ffffff" : C.carmesi, { x: 0.07, y: 0.28, z: 0.21, rz: 0.06 });
    m.box(0.05, 0.26, 0.015, look === "lino" ? "#f4f1ea" : C.azul, { x: 0.13, y: 0.3, z: 0.19, rz: -0.08 });
  } else if (look === "aprendiz") {
    m.torus(0.186, 0.02, "#8a6a42", { y: 0.43, rx: Math.PI / 2 }, 5, 16);
    m.box(0.03, 0.2, 0.02, "#8a6a42", { x: 0.09, y: 0.33, z: 0.2 });
  } else if (look === "profeta") {
    // cinto de cuero y manto sobre los hombros
    m.torus(0.188, 0.024, "#4a2f1a", { y: 0.43, rx: Math.PI / 2 }, 5, 16);
    m.add(conPliegues(torno([[0.235, 0.36], [0.225, 0.5], [0.205, 0.62], [0.19, 0.7], [0.13, 0.76], [0.06, 0.775]]), 7, 0.055, 0.6, 0.36), "#8b6b47");
  } else if (look === "oficial") {
    // cinto bordado de oro y una franja clara
    s.torus(0.19, 0.02, C.oro, { y: 0.43, rx: Math.PI / 2 }, 5, 18);
    m.box(0.05, 0.3, 0.015, "#e8d9b0", { x: 0.0, y: 0.27, z: 0.215 });
  } else if (look === "rey") {
    // manto carmesí con orla de oro
    m.add(conPliegues(torno([[0.27, 0.12], [0.25, 0.4], [0.225, 0.58], [0.2, 0.7], [0.14, 0.77], [0.1, 0.78]]), 9, 0.03, 0.5, 0.12), C.carmesi);
    s.torus(0.27, 0.014, C.oro, { y: 0.13, rx: Math.PI / 2 }, 4, 20);
    s.torus(0.21, 0.024, C.oro, { y: 0.45, rx: Math.PI / 2 }, 5, 18);
  }
  // cuello y cabeza (cabeza.ts). El aprendiz es un muchacho; de principal en adelante ya le salió la barba
  m.cyl(0.06, 0.07, 0.08, skin, { y: 0.78 }, 10);
  const pon = (en: GeoFigura): Pon => (geo, que, color, tf) => {
    if (tf) geo.applyMatrix4(matrixOf(tf));
    en.add(enCabeza(geo), que === "piel" ? skin : que === "pelo" ? hair : color ?? "#ffffff");
  };
  const cara = pon(m), cerrados = new GeoFigura();
  parpados(pon(cerrados));
  cara(craneo(), "piel");
  ojos(cara);
  cejas(cara);
  nariz(cara);
  boca(cara);
  orejas(cara);
  if (old) barba(cara, "larga");
  else if (look === "rey") barba(cara, "media");
  else if (look === "principal" || look === "sumo" || look === "lino") barba(cara, "corta");
  pelo(cara, tocado && (look === "aprendiz" || look === "profeta" || look === "oficial") ? "rizado" : "corto");
  // tocados (sin tocado si lleva un turbante o un velo del mercado: shared/mercado.ts, la ropa de pies a cabeza)
  if (!tocado) {
    /* la cabeza la cubre la ropa */
  } else if (high) {
    // mitra de lino con la lámina de oro: SANTIDAD A JEHOVÁ (Éxodo 28:36-38)
    for (let k = 0; k < 4; k++) m.torus(r + 0.02 - k * 0.012, 0.045, linen, { y: headY + 0.135 + k * 0.06, rx: Math.PI / 2 }, 6, 18);
    m.sphere(r * 0.86, linen, { y: headY + 0.29 }, 14, 8, Math.PI * 2, 1.45);
    s.box(0.13, 0.045, 0.02, C.oro, { y: headY + 0.165, z: r + 0.055 });
    m.torus(r + 0.04, 0.008, C.azul, { y: headY + 0.165, rx: Math.PI / 2 }, 4, 18);
  } else if (priestly) {
    // tiara de lino (Éxodo 28:40)
    for (let k = 0; k < 2; k++) m.torus(r + 0.015 - k * 0.02, 0.04, linen, { y: headY + 0.135 + k * 0.055, rx: Math.PI / 2 }, 6, 18);
    m.sphere(r * 0.9, linen, { y: headY + 0.16 }, 14, 8, Math.PI * 2, 1.35);
  } else if (look === "oficial") {
    // cinta en la frente
    m.torus(r + 0.012, 0.022, "#e8d9b0", { y: headY + 0.1, rx: Math.PI / 2 }, 5, 18);
  } else if (look === "rey") {
    s.cyl(r + 0.03, r + 0.02, 0.08, C.oro, { y: headY + 0.13 }, 16, true);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      s.cone(0.03, 0.08, C.oro, { x: Math.cos(a) * (r + 0.025), y: headY + 0.21, z: Math.sin(a) * (r + 0.025) }, 5);
    }
    m.sphere(0.025, C.carmesi, { y: headY + 0.14, z: r + 0.04 }, 6, 5);
  }
  // brazos: manga y mano
  const sleeve = high ? C.azul : robeCol;
  for (const [bm, lado] of [[armM, 1], [armLM, -1]] as [GeoBuilder, number][]) {
    bm.add(torno(MANGA, 16), sleeve);
    if (high) bm.cyl(0.075, 0.078, 0.05, linen, { y: -0.29 }, 8);
    mano((geo, tf) => bm.add(geo, skin, tf), true, lado);
  }
  // trompeta de plata (sacerdote de turno) e incensario de oro (principal)
  if (look === "turno") {
    armS.cyl(0.012, 0.012, 0.42, "#dfe4ea", { y: -0.36, z: 0.15, rx: 1.2 }, 6);
    armS.cone(0.045, 0.1, "#dfe4ea", { y: -0.44, z: 0.36, rx: -1.94 }, 10);
  }
  if (look === "principal" || look === "lino") {
    for (const dx of [-0.02, 0.02]) armLS.cyl(0.004, 0.004, 0.22, C.oro, { x: dx, y: -0.45, z: 0 }, 3);
    armLS.lathe([[0, 0], [0.05, 0.005], [0.07, 0.05], [0.065, 0.07], [0, 0.05]], C.oro, { y: -0.62 }, 10);
  }
  if (look === "rey") armS.cyl(0.012, 0.012, 0.7, C.oro, { y: -0.4, z: 0.08, rx: 0.2 }, 6);
  // el cayado del profeta y el rollo del siervo del rey
  if (look === "profeta") armS.cyl(0.016, 0.016, 1.05, "#7a5a3a", { y: -0.5, z: 0.07, rx: 0.12 }, 6);
  if (look === "oficial") armLS.cyl(0.032, 0.032, 0.2, "#efe3c2", { y: -0.36, z: 0.08, rz: Math.PI / 2 }, 8);
  return { m, s, armM, armS, armLM, armLS, cerrados, robe: robeCol };
}

function pick3(k: number) {
  return [C.azul, C.purpura, C.carmesi][Math.floor(k / 2) % 3];
}

/** Personaje con malla propia (aprendiz, Azarías, el rey). */
export class Figure {
  root = new THREE.Group();
  private body = new THREE.Group();
  private armL = new THREE.Group();
  private armR = new THREE.Group();
  private footL = new THREE.Group();
  private footR = new THREE.Group();
  look: FigureLook | null = null;
  private ropa: RopaVista | null = null;
  private ropaG: THREE.Group | null = null;
  /** Las sandalias (en cada pie), las mangas de la túnica y lo que lleva en la mano por su ropa (el cayado o el rollo). */
  private sandalias: THREE.Mesh[] = [];
  /** Lleva un turbante o un velo: la vestidura se dibuja sin su tocado (la tiara, la mitra, la corona o la cinta). */
  private sinTocado = false;
  private accesorio: { obj: THREE.Object3D; lado: "R" | "L" } | null = null;
  /** El regazo con la túnica (se ve cuando está sentado). */
  private regazo: THREE.Mesh | null = null;
  /** Los ojos cerrados: parpadea cada tanto, y los cierra al orar o inclinarse. */
  private parpados: THREE.Mesh | null = null;
  private fase = Math.random() * 20;
  /** La tela que se mueve: el corrimiento de este personaje y sus materiales (el mate y el oro de la ropa). */
  private uTela = { value: new THREE.Vector4() };
  private matTela = telaMate(this.uTela);
  private oroTela = telaOro(this.uTela);

  constructor(look: FigureLook) {
    this.root.add(this.body, this.footL, this.footR);
    this.body.add(this.armL, this.armR);
    this.armL.position.set(-0.215, HOMBRO_Y, 0);
    this.armR.position.set(0.215, HOMBRO_Y, 0);
    const fb = new GeoFigura();
    // la suela, el pie y dos correas
    fb.add(new THREE.CapsuleGeometry(0.047, 0.09, 3, 10), "#5a3d26", { y: 0.014, z: 0.03, rx: Math.PI / 2, sz: 0.32 });
    fb.cyl(0.027, 0.032, 0.17, "#d39a6c", { y: 0.125, z: -0.004 }, 10);
    fb.torus(0.034, 0.007, "#5a3d26", { y: 0.084, z: -0.002, rx: Math.PI / 2 }, 4, 12);
    fb.sphere(0.042, "#d39a6c", { y: 0.038, z: 0.034, sx: 0.95, sy: 0.75, sz: 1.75 }, 10, 8);
    for (const z of [0.0, 0.062]) fb.box(0.09, 0.012, 0.022, "#5a3d26", { y: 0.066, z });
    const fg = fb.build();
    for (const f of [this.footL, this.footR]) {
      const mesh = new THREE.Mesh(fg, matteFor());
      f.add(mesh);
    }
    this.footL.position.x = -0.085;
    this.footR.position.x = 0.085;
    this.setLook(look);
  }

  /**
   * La ropa que compró en el mercado de la ciudad, de pies a cabeza: la túnica con sus franjas (y bordados), el manto
   * abierto por delante, la faja, el turbante o el velo, las sandalias, el cayado o el rollo en la mano y el zurrón.
   * En el templo no se usa (se sirve con las vestiduras sagradas, Éxodo 28:2).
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
    // con turbante o velo, la vestidura va sin su tocado: se vuelve a armar (y la ropa se pone encima)
    const sin = !!r?.cabeza;
    if (sin !== this.sinTocado && this.look) {
      this.sinTocado = sin;
      const l = this.look;
      this.look = null;
      this.setLook(l);
      return;
    }
    this.ponerRopa(r);
  }

  private quitarRopa() {
    if (this.ropaG) {
      this.body.remove(this.ropaG);
      this.ropaG.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      this.ropaG = null;
    }
    for (const s of this.sandalias) {
      s.parent?.remove(s);
      s.geometry.dispose();
    }
    this.sandalias = [];
    if (this.accesorio) {
      const brazo = this.accesorio.lado === "R" ? this.armR : this.armL;
      brazo.remove(this.accesorio.obj);
      this.accesorio.obj.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      this.accesorio = null;
    }
  }

  private ponerRopa(r: RopaVista | null) {
    this.quitarRopa();
    if (!r) return;
    const b = new GeoFigura();
    // la orla de oro de la ropa fina del artesano (shared/taller.ts) y los bordados: brillan como el metal
    const oro = new GeoFigura();
    if (r.tunica) {
      // la túnica sobre la vestidura, con dos franjas de los hombros al ruedo y el ruedo del color de las franjas
      const perfil = [[0.272, 0.055], [0.264, 0.2], [0.235, 0.42], [0.203, 0.58], [0.192, 0.68], [0.132, 0.752], [0.06, 0.765]].map(([x, y]) => new THREE.Vector2(x, y));
      const pl = (g: THREE.LatheGeometry) => conPliegues(g, 9, 0.02, 0.42, 0.055);
      b.add(pl(new THREE.LatheGeometry(perfil, 20)), r.tunica);
      const franja = r.franja ?? r.tunica;
      const encima = perfil.map((v) => new THREE.Vector2(v.x + 0.004, v.y));
      for (const centro of [-0.42, 0.42]) b.add(pl(new THREE.LatheGeometry(encima.slice(0, 6), 4, centro - 0.055, 0.11)), franja);
      b.torus(0.271, 0.012, franja, { y: 0.085, rx: Math.PI / 2 }, 4, 22);
      for (const h of HOMBROS) b.add(new THREE.SphereGeometry(0.0755, 12, 8), r.tunica, h);
      for (const brazo of [this.armL, this.armR]) {
        const mb = new GeoFigura();
        mb.add(torno(MANGA.map(([x, y]) => [x && x + 0.004, y]), 16), r.tunica);
        mb.torus(0.088, 0.007, franja, { y: -0.282, rx: Math.PI / 2 }, 4, 16);
        const manga = new THREE.Mesh(proporcionarBrazo(mb.build()), matteFor());
        brazo.add(manga);
        this.sandalias.push(manga);
      }
      if (r.bordado) {
        // los bordados: dos bandas de oro (en el ruedo y en el cuello) y flores de colores en el ruedo
        oro.torus(0.27, 0.007, C.oro, { y: 0.115, rx: Math.PI / 2 }, 3, 22);
        oro.torus(0.13, 0.008, C.oro, { y: 0.748, rx: Math.PI / 2 }, 3, 16);
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * Math.PI * 2;
          b.sphere(0.014, k % 2 ? C.carmesi : C.azul, { x: Math.sin(a) * 0.272, y: 0.1, z: Math.cos(a) * 0.272 }, 5, 4);
        }
      }
    }
    if (r.manto) {
      // el manto cae de los hombros y queda abierto por delante
      const perfil = [[0.245, 0.24], [0.238, 0.42], [0.218, 0.58], [0.2, 0.7], [0.14, 0.768], [0.07, 0.785]].map(([x, y]) => new THREE.Vector2(x, y));
      const pm = (g: THREE.LatheGeometry) => conPliegues(g, 7, 0.035, 0.6, 0.24);
      b.add(pm(new THREE.LatheGeometry(perfil, 22, 0.75, Math.PI * 2 - 1.5)), r.manto);
      for (const h of HOMBROS) b.add(new THREE.SphereGeometry(0.079, 12, 8), r.manto, h);
      if (r.mantoOro) {
        // el ruedo y los dos bordes de la abertura
        const ruedo = [[0.249, 0.235], [0.252, 0.25], [0.248, 0.29], [0.243, 0.29]].map(([x, y]) => new THREE.Vector2(x, y));
        oro.add(pm(new THREE.LatheGeometry(ruedo, 22, 0.75, Math.PI * 2 - 1.5)), C.oro);
        const borde = perfil.map((v) => new THREE.Vector2(v.x + 0.005, v.y));
        oro.add(pm(new THREE.LatheGeometry(borde, 2, 0.75, 0.09)), C.oro);
        oro.add(pm(new THREE.LatheGeometry(borde, 2, Math.PI * 2 - 0.84, 0.09)), C.oro);
      }
    }
    if (r.faja) {
      b.torus(0.213, 0.026, r.faja, { y: 0.43, rx: Math.PI / 2 }, 5, 18);
      b.box(0.05, 0.24, 0.016, r.faja, { x: -0.08, y: 0.31, z: 0.205, rz: -0.05 });
      if (r.fajaOro) {
        for (const y of [0.405, 0.455]) oro.torus(0.236, 0.007, C.oro, { y, rx: Math.PI / 2 }, 3, 18);
        oro.box(0.06, 0.05, 0.02, C.oro, { x: -0.08, y: 0.43, z: 0.236 });
      }
    }
    if (r.cabeza) {
      const hy = 0.97;
      if (r.cabeza.forma === "turbante") {
        // el lino enrollado: tres vueltas, la copa de arriba y el nudo al frente
        for (let k = 0; k < 3; k++) b.torus(0.205 - k * 0.022, 0.042, r.cabeza.color, { y: hy + 0.11 + k * 0.052, rx: Math.PI / 2, rz: k * 0.4 }, 6, 18);
        b.sphere(0.175, r.cabeza.color, { y: hy + 0.15 }, 14, 8, Math.PI * 2, 1.25);
        b.sphere(0.04, r.cabeza.color, { y: hy + 0.16, z: 0.205, sx: 1.3 }, 6, 5);
      } else {
        // el velo: cubre la cabeza (deja la cara libre) y cae sobre los hombros y la espalda
        b.add(new THREE.SphereGeometry(0.246, 20, 12, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, 2.15), r.cabeza.color, { y: hy + 0.01 });
        // (el torno cuenta desde el frente y la esfera desde el costado: así la abertura queda centrada en la cara)
        const caida = [[0.262, 0.54], [0.262, 0.63], [0.245, 0.7], [0.25, 0.74], [0.252, 0.762], [0.246, 0.78], [0.247, 0.9]].map(([x, y]) => new THREE.Vector2(x, y));
        b.add(new THREE.LatheGeometry(caida, 20, 0.95, Math.PI * 2 - 1.9), r.cabeza.color);
      }
    }
    if (r.bolsa) {
      // el zurrón cuelga a un lado, con su correa cruzada sobre el pecho
      b.sphere(0.075, r.bolsa, { x: -0.235, y: 0.36, z: 0.05, sx: 0.7, sy: 1.05 }, 8, 6);
      b.box(0.1, 0.04, 0.02, r.bolsa, { x: -0.235, y: 0.43, z: 0.09 });
      b.torus(0.25, 0.01, r.bolsa, { y: 0.57, rz: 0.75, ry: Math.PI / 2 }, 3, 20);
    }
    if (!b.empty || !oro.empty) {
      const g = new THREE.Group();
      if (!b.empty) {
        const mesh = new THREE.Mesh(proporcionarCuerpo(b.build()), this.matTela);
        mesh.castShadow = true;
        g.add(mesh);
      }
      if (!oro.empty) g.add(new THREE.Mesh(proporcionarCuerpo(oro.build()), this.oroTela));
      this.ropaG = g;
      this.body.add(g);
    }
    if (r.pies) {
      // las sandalias asoman bajo la túnica: la suela, los dedos y dos correas de lado a lado (se ven de arriba; nada
      // en forma de cruz) y la del tobillo
      const sb = new GeoFigura();
      sb.box(0.12, 0.018, 0.3, "#5a3d26", { y: 0.009, z: 0.12 });
      sb.sphere(0.05, "#d39a6c", { y: 0.035, z: 0.22, sx: 1.05, sy: 0.55, sz: 1.2 }, 8, 5);
      for (const z of [0.15, 0.23]) sb.box(0.125, 0.024, 0.035, r.pies, { y: 0.05, z });
      sb.torus(0.05, 0.009, r.pies, { y: 0.075, z: 0.0, rx: Math.PI / 2 }, 3, 10);
      const geo = sb.build();
      for (const f of [this.footL, this.footR]) {
        const m = new THREE.Mesh(f === this.footL ? geo : geo.clone(), matteFor());
        f.add(m);
        this.sandalias.push(m);
      }
    }
    if (r.mano) {
      const ab = new GeoFigura();
      let lado: "R" | "L" = "R";
      if (r.mano === "cayado") {
        // el cayado del pastor: la vara y la curva de arriba (Salmos 23:4)
        ab.cyl(0.016, 0.019, 1.32, "#7a5a3a", { y: 0.1, z: 0.05, rx: 0.06 }, 6);
        ab.add(new THREE.TorusGeometry(0.075, 0.016, 5, 12, Math.PI * 1.15), "#7a5a3a", { y: 0.79, z: 0.12, ry: Math.PI / 2, rz: -0.25 });
      } else {
        // el rollo en la otra mano: el pergamino enrollado con sus dos varas
        lado = "L";
        ab.cyl(0.035, 0.035, 0.22, "#efe1bd", { y: -0.02, z: 0.07, rz: Math.PI / 2 }, 10);
        for (const sx of [-1, 1]) ab.cyl(0.011, 0.011, 0.07, "#5e3a1f", { x: sx * 0.14, y: -0.02, z: 0.07, rz: Math.PI / 2 }, 5);
        ab.torus(0.036, 0.006, C.carmesi, { y: -0.02, z: 0.07, ry: Math.PI / 2 }, 3, 10);
      }
      const obj = new THREE.Group();
      obj.add(new THREE.Mesh(ab.build(), matteFor()));
      obj.position.set(0, MANO_Y, 0);
      // si la mano ya lleva algo (una herramienta), el accesorio espera a que se suelte
      obj.visible = !this.enManos[lado];
      (lado === "R" ? this.armR : this.armL).add(obj);
      this.accesorio = { obj, lado };
    }
  }

  setLook(look: FigureLook) {
    if (this.look === look) return;
    this.look = look;
    for (const g of [this.body, this.armL, this.armR]) {
      for (const c of [...g.children]) {
        if (c === this.armL || c === this.armR) continue;
        // lo que lleva en las manos o a la espalda se queda (y la ropa se vuelve a poner abajo)
        if (c === this.enManos.R || c === this.enManos.L || c === this.enManos.espalda) continue;
        if (c === this.ropaG || c === this.accesorio?.obj) continue;
        g.remove(c);
        (c as THREE.Mesh).geometry?.dispose();
      }
    }
    const p = figureParts(look, !this.sinTocado);
    this.ponerRegazo(p.robe);
    const put = (g: THREE.Group, mb: GeoBuilder, sb: GeoBuilder, brazo = false) => {
      const prop = (geo: THREE.BufferGeometry) => (brazo ? proporcionarBrazo(geo) : proporcionarCuerpo(geo));
      // el cuerpo lleva la tela que se mueve; los brazos, los materiales de siempre
      if (!mb.empty) g.add(new THREE.Mesh(prop(mb.build()), brazo ? matteFor() : this.matTela));
      if (!sb.empty) g.add(new THREE.Mesh(prop(sb.build()), brazo ? shinyMat() : this.oroTela));
    };
    put(this.body, p.m, p.s);
    this.parpados = new THREE.Mesh(proporcionarCuerpo(p.cerrados.build()), matteFor());
    this.parpados.visible = false;
    this.body.add(this.parpados);
    // la ropa del mercado se vuelve a poner sobre la vestidura nueva (sin tocado si la vestidura ya tiene el suyo)
    if (this.ropa) this.ponerRopa(this.ropa);
    put(this.armR, p.armM, p.armS, true);
    put(this.armL, p.armLM, p.armLS, true);
    this.root.traverse((o) => {
      o.castShadow = false;
      o.receiveShadow = true;
    });
  }

  /** Las rodillas cubiertas por la túnica hacia adelante: así se ve sentado y no de pie. */
  private ponerRegazo(color: string) {
    if (this.regazo) {
      this.body.remove(this.regazo);
      this.regazo.geometry.dispose();
    }
    const b = new GeoFigura();
    b.box(0.36, 0.13, 0.34, color, { y: 0.27, z: 0.17 });
    b.cyl(0.07, 0.065, 0.24, color, { x: -0.09, y: 0.12, z: 0.32 }, 8);
    b.cyl(0.07, 0.065, 0.24, color, { x: 0.09, y: 0.12, z: 0.32 }, 8);
    this.regazo = new THREE.Mesh(proporcionarCuerpo(b.build()), matteFor());
    this.regazo.visible = false;
    this.body.add(this.regazo);
  }

  /** Lo que lleva en cada mano y a la espalda (las herramientas del huerto, la cosecha, el cayado, el rollo...). */
  private enManos: { R: THREE.Object3D | null; L: THREE.Object3D | null; espalda: THREE.Object3D | null } = { R: null, L: null, espalda: null };

  /**
   * Pone algo en la mano (armado con el puño en su origen y hacia abajo, como cuelga el brazo) o lo suelta con null. Lo
   * que se suelta no se libera: lo libera quien lo armó.
   */
  enMano(obj: THREE.Object3D | null, lado: "R" | "L" = "R") {
    const brazo = lado === "R" ? this.armR : this.armL;
    const antes = this.enManos[lado];
    if (antes === obj) return;
    if (antes) brazo.remove(antes);
    this.enManos[lado] = obj;
    if (obj) {
      obj.position.set(0, MANO_Y, 0);
      brazo.add(obj);
    }
    // el cayado o el rollo de su ropa se guarda mientras la mano lleva otra cosa
    if (this.accesorio?.lado === lado) this.accesorio.obj.visible = !obj;
  }

  /** Pone algo a la espalda (un fardo de gavillas, una bolsa) o lo quita con null. */
  aLaEspalda(obj: THREE.Object3D | null) {
    const antes = this.enManos.espalda;
    if (antes === obj) return;
    if (antes) this.body.remove(antes);
    this.enManos.espalda = obj;
    if (obj) this.body.add(obj);
  }

  update(r: Rig) {
    const p = computePose(r);
    const s = r.scale;
    if (this.regazo) this.regazo.visible = !!r.seated || r.pose === "sit";
    if (this.parpados) {
      const seg = performance.now() / 1000 + this.fase;
      this.parpados.visible = r.pose === "kneel" || r.pose === "bow" || seg % 3.9 < 0.12 || seg % 11.3 < 0.1;
    }
    this.root.position.set(r.x, r.y, r.z);
    this.root.rotation.y = r.yaw;
    this.root.scale.setScalar(s);
    this.body.position.y = p.bob - p.drop;
    this.body.rotation.set(p.tilt, p.twist, p.sway);
    this.armL.rotation.set(p.armL, 0, -p.outL);
    this.armR.rotation.set(p.armR, 0, p.outR);
    this.footL.position.set(-0.085, p.liftL, p.footL);
    this.footR.position.set(0.085, p.liftR, p.footR);
    this.uTela.value.set(p.telaX, p.telaZ, p.telaGiro, p.telaPaso);
  }

  dispose() {
    this.root.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    this.matTela.dispose();
    this.oroTela.dispose();
  }
}

let matFigura: THREE.MeshLambertMaterial | null = null;
/** El material de los brazos, los pies y lo que se lleva puesto: como la tela del cuerpo, con su contraluz. */
function matteFor() {
  matFigura ??= conFuegos(new THREE.MeshLambertMaterial({ vertexColors: true }), "figura", 1);
  return matFigura;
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
    s.cyl(0.11, 0.11, 0.015, C.bronce, { x: -0.1, y: 0.1, rz: 1.2 }, 14);
    s.cyl(0.11, 0.11, 0.015, C.bronce, { x: 0.1, y: 0.1, rz: -1.2 }, 14);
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
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }), cap);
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
    tmpM.setPosition(x, y + 0.012, z);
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
