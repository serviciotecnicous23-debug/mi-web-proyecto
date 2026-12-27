/**
 * Las poses y la animación de la gente (docs/guia-visual.md, sección 6): cómo camina, saluda, ora, carga, se sienta… Aquí
 * solo se calculan los ángulos; el esqueleto (esqueleto.ts) los convierte en huesos y gente.ts los dibuja. No usa three:
 * así se puede probar suelto (esqueleto.test.ts).
 */
import { ART, LARGO_BRAZO, bajaAlSentarse, musloSentado, type Movimiento } from "./esqueleto";

export type Pose = "idle" | "walk" | "cheer" | "kneel" | "play" | "sit" | "bow" | "offer" | "clap" | "gasp" | "talk" | "think" | "wave" | "point" | "arar" | "segar" | "regar" | "sembrar" | "recoger";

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
  /** Lo alto del asiento sobre `y`, en las medidas del lugar (un banco, una silla). Sin decirlo, se sienta en el suelo. */
  asiento?: number;
  /** La inercia de la animación (resortes): lo calcula computePose. */
  _ani?: Inercia;
};

type Inercia = {
  t: number; w: number; yaw: number; lean: number; leanV: number; bank: number; bankV: number;
  /** La tela: dónde estaba el cuerpo, el ruedo que lo sigue con un resorte (al costado y adelante) y su giro. */
  px: number; pz: number; hx: number; hz: number; hvx: number; hvz: number; g: number; gv: number;
  /** El paso de una pose a otra: de dónde viene cada ángulo y cuánto falta. */
  pose: string; de: number[]; va: number; va0?: number;
  /** Para dónde mira la cabeza cuando está quieto, y cuándo cambia. */
  mira: number; miraA: number; miraEn: number;
};

export function newRig(x = 0, z = 0, scale = 1): Rig {
  return { x, y: 0, z, yaw: 0, phase: Math.random() * 6, moving: 0, carrying: false, pose: "idle", t: Math.random() * 10, scale };
}

/**
 * La pose del momento. La tela (telaX, telaZ y telaGiro) es cuánto se corre el ruedo de la ropa: al costado y adelante, y
 * su giro. La usa telaMueve en la tarjeta de video.
 */
export type PoseOut = Movimiento & { telaX: number; telaZ: number; telaGiro: number };

const po: PoseOut = {
  bob: 0, drop: 0, corre: 0, tilt: 0, twist: 0, sway: 0, armL: 0, armR: 0, outL: 0, outR: 0, codoL: 0, codoR: 0, dentroL: 0, dentroR: 0, cabX: 0, cabY: 0, cabZ: 0,
  musloL: 0, musloR: 0, abreL: 0, abreR: 0, rodL: 0, rodR: 0, falda: 0.62, dobla: 0.238, aplasta: 1, punoL: 0, punoR: 0, pisa: true, telaX: 0, telaZ: 0, telaGiro: 0,
};
/** Los ángulos que pasan de a poco de una pose a la otra (los demás ya son continuos). */
const SUAVES = ["drop", "corre", "tilt", "armL", "armR", "outL", "outR", "codoL", "codoR", "dentroL", "dentroR", "cabX", "cabZ", "musloL", "musloR", "abreL", "abreR", "rodL", "rodR", "falda", "aplasta"] as const;
/** Lo que tarda en pasar de una pose a otra. */
const PASO_POSE = 0.26;

const entre = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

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
  const a = (r._ani ??= {
    t: r.t, w: r.moving, yaw: r.yaw, lean: 0, leanV: 0, bank: 0, bankV: 0, px: r.x, pz: r.z, hx: 0, hz: 0, hvx: 0, hvz: 0, g: 0, gv: 0,
    pose: "", de: [], va: 1, mira: 0, miraA: 0, miraEn: r.t + 1 + Math.random() * 3,
  });
  const dt = r.t - a.t;
  if (dt > 0 && dt < 0.2) {
    const acel = (r.moving - a.w) / dt;
    let dy = r.yaw - a.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    const objLean = entre(acel * 0.05, -0.1, 0.12);
    const objBank = entre((-dy / dt) * 0.035 * r.moving, -0.14, 0.14);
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
    const objX = entre(-vCos * 0.02 - vAde * vuelta * 0.008, -0.08, 0.08);
    const objZ = entre(-vAde * 0.02, -0.08, 0.08);
    const objG = entre(-vuelta * 0.06, -0.25, 0.25);
    const n = Math.ceil(dt * 60), h = dt / n;
    for (let k = 0; k < n; k++) {
      a.hvx += ((objX - a.hx) * 48 - a.hvx * 5.5) * h;
      a.hvz += ((objZ - a.hz) * 48 - a.hvz * 5.5) * h;
      a.hx += a.hvx * h;
      a.hz += a.hvz * h;
      a.gv += ((objG - a.g) * 40 - a.gv * 5) * h;
      a.g += a.gv * h;
    }
    // la cabeza se adelanta a la vuelta y, en quietud, mira a un lado y a otro
    if (r.t > a.miraEn) {
      a.miraA = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 1.1;
      a.miraEn = r.t + 1.6 + Math.random() * 3.6;
    }
    const obj = r.moving > 0.3 ? entre((dy / dt) * 0.12, -0.4, 0.4) : a.miraA;
    a.mira += (obj - a.mira) * (1 - Math.exp(-4.5 * dt));
  }
  a.t = r.t;
  a.w = r.moving;
  a.yaw = r.yaw;
  a.px = r.x;
  a.pz = r.z;
  return a;
}

/** Lo que dobla el codo para que la mano quede a esta distancia del hombro. */
const codoPara = (d: number) => 2 * Math.acos(entre(d / LARGO_BRAZO, 0.05, 1));
const MANOS_JUNTAS = codoPara(0.25), MANO_BARBILLA = codoPara(0.2), MANOS_SIEN = codoPara(0.2), MANOS_FALDA = codoPara(0.33);

/** De 0 a 1 con arranque y llegada suaves. */
const suave = (u: number) => { const k = entre(u, 0, 1); return k * k * (3 - 2 * k); };

/** La mano izquierda agarra la misma vara que la derecha, `mas` más abajo (la azada se toma con las dos). */
function lasDosEnLaVara(mas: number) {
  const d = LARGO_BRAZO * Math.cos(po.codoR / 2) + mas;
  const x = 2 * ART.hombro[0] + d * Math.sin(po.outR), largo = Math.hypot(x, d * Math.cos(po.outR));
  po.armL = po.armR;
  po.outL = -Math.asin(x / largo);
  po.codoL = codoPara(largo);
  po.dentroL = po.dentroR;
}

/** De pie, con un pie adelante y las rodillas un poco dobladas (si camina, manda el paso). */
function plantado(quieto: number, adelante: number, dobla: number) {
  po.musloL += (adelante + dobla * 0.5) * quieto;
  po.musloR += (dobla * 0.5 - adelante * 0.5) * quieto;
  po.rodL += dobla * quieto;
  po.rodR += dobla * quieto;
}

/** Del medio del asiento a donde se sienta de verdad, cerca del borde. */
const AL_BORDE = 0.1;

/** Los dos brazos iguales. */
function brazos(ang: number, abre: number, codo: number, dentro = 0.2) {
  po.armL = po.armR = ang;
  po.outL = po.outR = abre;
  po.codoL = po.codoR = codo;
  po.dentroL = po.dentroR = dentro;
}

/** Calcula la pose del momento (el paso, los brazos al cargar, alegría, oración...). */
export function computePose(r: Rig): PoseOut {
  const w = r.moving;
  const s = Math.sin(r.phase), c = Math.cos(r.phase);
  const a = inercia(r);
  const quieto = 1 - w;
  // en quietud: la respiración más pausada y un cambio de peso lento de un lado a otro (nadie queda congelado)
  const respira = Math.sin(r.t * 1.6);
  po.bob = 0;
  po.drop = 0;
  po.corre = 0;
  po.pisa = true;
  po.tilt = (r.hunch || 0) + w * 0.07 + a.lean + respira * 0.008 * (0.4 + 0.6 * quieto);
  po.sway = s * 0.05 * w + Math.sin(r.t * 0.45) * 0.022 * quieto + a.bank;
  // el contrapunto: el cuerpo gira un poco al compás del paso (los pies no)
  po.twist = s * 0.16 * w;
  // las piernas: el muslo va y viene, y la rodilla dobla cuando el pie pasa en el aire
  po.musloL = s * 0.4 * w + 0.02;
  po.musloR = -s * 0.4 * w + 0.02;
  po.rodL = (0.1 + 0.85 * Math.max(0, c)) * w + 0.03;
  po.rodR = (0.1 + 0.85 * Math.max(0, -c)) * w + 0.03;
  po.abreL = po.abreR = 0;
  po.falda = 0.62;
  po.aplasta = 1;
  // la cabeza: la mirada queda pareja aunque el cuerpo se incline o gire
  po.cabX = -po.tilt * 0.55 + Math.sin(r.t * 0.7) * 0.02 * quieto;
  po.cabY = a.mira - po.twist * 0.8;
  po.cabZ = -po.sway * 0.5 + Math.sin(r.t * 0.6 + 1.3) * 0.02 * quieto;
  // los brazos siguen al paso un poco detrás (seguimiento), con el codo suelto
  const swing = Math.sin(r.phase - 0.35) * 0.5 * w;
  po.armL = -0.03 + swing + Math.sin(r.t * 1.3) * 0.02;
  po.armR = -0.03 - swing - Math.sin(r.t * 1.3) * 0.02;
  po.outL = po.outR = 0.2 + respira * 0.006;
  po.codoL = 0.24 + 0.14 * w + Math.max(0, -swing) * 0.9;
  po.codoR = 0.24 + 0.14 * w + Math.max(0, swing) * 0.9;
  po.dentroL = po.dentroR = 0.55;
  if (r.carrying) brazos(-1.12 + Math.sin(r.phase * 2) * 0.03 * w, -0.1, 0.62, 0.15);
  const sentado = !!r.seated && r.pose !== "kneel";
  if (sentado || r.pose === "sit") {
    const alto = r.asiento ? r.asiento / r.scale : 0;
    po.pisa = false;
    po.twist = 0;
    po.sway *= 0.6;
    po.tilt = 0.04 + respira * 0.01;
    po.falda = 1;
    if (alto) {
      // en un banco: los muslos al frente y los pies abajo
      po.drop = bajaAlSentarse(alto);
      po.corre = AL_BORDE / r.scale;
      po.musloL = po.musloR = po.rodL = po.rodR = musloSentado(alto);
      po.abreL = po.abreR = 0.06;
      po.aplasta = 0.62;
    } else {
      // en el suelo: sobre los talones, con la túnica tapando las rodillas
      po.drop = 0.33;
      po.musloL = po.musloR = 1.42;
      po.rodL = 2.82;
      po.rodR = 2.76;
      po.abreL = po.abreR = 0.1;
      po.aplasta = 0.86;
    }
    po.cabX = -0.02 + Math.sin(r.t * 0.7) * 0.03;
    brazos(-0.62, -0.08, MANOS_FALDA, 0.35);
  }
  switch (r.pose) {
    case "cheer": {
      const j = Math.abs(Math.sin(r.t * 7));
      if (!sentado) {
        po.bob += j * 0.2;
        po.musloL = po.musloR = 0.12 + (1 - j) * 0.3;
        po.rodL = po.rodR = 0.2 + (1 - j) * 0.55;
      }
      brazos(-2.75 + Math.sin(r.t * 14) * 0.14, 0.34, 0.5, 0);
      po.cabX = -0.18;
      break;
    }
    case "kneel": {
      // de rodillas, con las manos juntas; cada tanto se inclina más
      const baja = Math.max(0, Math.sin(r.t * 0.9));
      po.pisa = false;
      po.drop = 0.2;
      po.musloL = po.musloR = 0.06;
      po.rodL = 1.62;
      po.rodR = 1.55;
      po.falda = 0.97;
      po.twist = 0;
      po.tilt = 0.16 + baja * 0.42;
      brazos(-1.12, -0.36, MANOS_JUNTAS, 0.1);
      po.cabX = 0.26 + baja * 0.16;
      po.cabY *= 0.25;
      break;
    }
    case "play":
      brazos(-1.0 + Math.sin(r.t * 6) * 0.12, -0.2, 0.95, 0.35);
      po.armR = -0.9 + Math.sin(r.t * 6 + 1.6) * 0.25;
      po.tilt += Math.sin(r.t * 3) * 0.03;
      po.cabZ = Math.sin(r.t * 3) * 0.07;
      po.cabX = 0.1;
      break;
    case "bow":
      po.tilt = 0.62;
      brazos(-0.5, 0, 0.6, 0.6);
      po.cabX = 0.32;
      po.cabY *= 0.2;
      break;
    case "offer":
      brazos(-1.85, -0.02, 0.45, 0);
      po.cabX = -0.1;
      break;
    case "clap": {
      // aplaudir: los brazos al frente y las manos que se juntan
      const k = Math.sin(r.t * 15);
      brazos(-1.15 + Math.sin(r.t * 2.3) * 0.05, -0.23 - k * 0.12, 1.2, 0.05);
      po.cabZ = Math.sin(r.t * 2.3) * 0.05;
      break;
    }
    case "gasp":
      // asombro: las manos a los lados de la cabeza (sin taparse la cara)
      brazos(-2.72 + Math.sin(r.t * 5) * 0.04, 0.3 + Math.sin(r.t * 7) * 0.03, MANOS_SIEN, -0.35);
      po.tilt = -0.08 + Math.sin(r.t * 9) * 0.015;
      po.cabX = -0.14;
      break;
    case "talk":
      // hablar con las manos (el presentador, los vecinos que conversan)
      po.armR = -0.95 + Math.sin(r.t * 3.1) * 0.34;
      po.outR = 0.1 + Math.sin(r.t * 2.3) * 0.12;
      po.codoR = 1.15 + Math.sin(r.t * 2.7) * 0.3;
      po.armL = -0.55 + Math.sin(r.t * 2.2 + 1.1) * 0.22;
      po.outL = 0.1 + Math.max(0, Math.sin(r.t * 1.7)) * 0.1;
      po.codoL = 1.0;
      po.dentroL = po.dentroR = 0.1;
      po.tilt += Math.sin(r.t * 2.6) * 0.025;
      po.cabX = Math.sin(r.t * 3.4) * 0.07;
      po.cabZ = Math.sin(r.t * 1.9) * 0.06;
      break;
    case "think":
      // pensar: una mano en la barbilla, la otra sostiene el codo, y la cabeza un poco ladeada
      po.armR = -2.42;
      po.outR = -0.62;
      po.codoR = MANO_BARBILLA;
      po.dentroR = 0;
      po.armL = -0.68;
      po.outL = -0.45;
      po.codoL = 1.5;
      po.dentroL = 0.6;
      po.tilt = 0.05 + Math.sin(r.t * 0.8) * 0.02;
      po.cabX = 0.06;
      po.cabZ = 0.12;
      break;
    case "wave":
      // saludar con la mano en alto
      po.armR = -2.6;
      po.outR = 0.42 + Math.sin(r.t * 9) * 0.2;
      po.codoR = 0.75 + Math.sin(r.t * 9) * 0.2;
      po.dentroR = -0.9;
      po.cabZ = -0.08;
      break;
    case "point":
      // señalar al frente
      po.armR = -1.5;
      po.outR = 0.04;
      po.codoR = 0.08;
      po.dentroR = 0.2;
      break;
    case "arar": {
      // la azada con las dos manos: la levanta, golpea la tierra y la trae hacia sí
      const u = (r.t * 0.8) % 1;
      const alto = u < 0.5 ? suave(u / 0.5) : u < 0.64 ? 1 - ((u - 0.5) / 0.14) ** 2 : 0;
      const trae = u > 0.68 ? suave((u - 0.68) / 0.32) : u < 0.5 ? 1 - suave(u / 0.5) : 0;
      po.tilt = 0.46 - 0.4 * alto - 0.05 * trae;
      po.twist *= 0.3;
      po.armR = -0.8 - 1.5 * alto + 0.24 * trae - po.tilt;
      po.outR = -0.3;
      po.codoR = codoPara(0.25);
      po.dentroR = 0.25;
      lasDosEnLaVara(0.12);
      plantado(quieto, 0.3, 0.26);
      po.cabX = 0.12 - po.tilt * 0.2;
      po.cabY *= 0.2;
      break;
    }
    case "segar": {
      // inclinado sobre el surco: una mano junta las cañas y la otra pasa la hoz de un lado al otro
      const u = (r.t * 1.05) % 1, corta = u < 0.34 ? suave(u / 0.34) : 1 - suave((u - 0.34) / 0.66);
      po.tilt = 0.62;
      po.twist = 0.24 - 0.42 * corta;
      po.armR = -1.36 - 0.12 * corta;
      po.outR = 0.55 - 0.85 * corta;
      po.codoR = codoPara(0.31);
      po.dentroR = 0.2;
      po.armL = -1.5;
      po.outL = -0.22;
      po.codoL = codoPara(0.31);
      po.dentroL = 0.2;
      plantado(quieto, 0.32, 0.42);
      po.cabX = 0.05;
      po.cabY *= 0.2;
      break;
    }
    case "regar":
      // el cántaro con las dos manos, al frente
      po.tilt = 0.2 + Math.sin(r.t * 2.1) * 0.02;
      brazos(-1.3 + Math.sin(r.t * 2.1) * 0.05, -0.02, codoPara(0.3), 0.3);
      plantado(quieto, 0.18, 0.12);
      po.cabX = 0.2;
      po.cabY *= 0.3;
      break;
    case "sembrar": {
      // la bolsa en la izquierda; la derecha toma un puñado y lo esparce en abanico
      const u = (r.t * 0.9) % 1, va = u < 0.3 ? 0 : u < 0.62 ? suave((u - 0.3) / 0.32) : 1 - suave((u - 0.62) / 0.38);
      po.tilt += 0.1;
      po.twist += -0.14 + 0.34 * va;
      po.armL = -0.66;
      po.outL = -0.26;
      po.codoL = 1.5;
      po.dentroL = 0.5;
      po.armR = -0.66 - 0.72 * va;
      po.outR = -0.5 + 0.95 * va;
      po.codoR = 1.5 - 1.1 * va;
      po.dentroR = 0.4 - 0.3 * va;
      po.cabX = 0.16;
      po.cabY = 0.3 * va - 0.1;
      break;
    }
    case "recoger": {
      // de rodillas, sacando algo de la tierra con una mano y con la otra
      const k = Math.sin(r.t * 5.2);
      po.pisa = false;
      po.drop = 0.2;
      po.musloL = po.musloR = 0.06;
      po.rodL = 1.62;
      po.rodR = 1.55;
      po.falda = 0.97;
      po.twist = k * 0.12;
      po.tilt = 0.5 + Math.sin(r.t * 2.6) * 0.05;
      brazos(-1.15, -0.1, codoPara(0.32), 0.2);
      po.armR -= Math.max(0, k) * 0.5;
      po.armL -= Math.max(0, -k) * 0.5;
      po.cabX = 0.1;
      po.cabY *= 0.25;
      break;
    }
    default:
      break;
  }
  // la tela: el resorte, un vaivén chico con los pasos y, en quietud, la brisa
  po.telaX = a.hx + Math.sin(r.phase - 0.6) * 0.008 * w + (Math.sin(r.t * 0.9) * 0.003 + Math.sin(r.t * 2.3 + 1.7) * 0.0012) * quieto;
  po.telaZ = a.hz + Math.sin(r.t * 0.7 + 2.1) * 0.0025 * quieto;
  po.telaGiro = a.g;
  pasar(r, a);
  return po;
}

/** De una pose a otra, los brazos y el cuerpo van de a poco (con una curva suave) y no de un salto. */
function pasar(r: Rig, a: Inercia) {
  const clave = `${r.pose}|${r.carrying ? 1 : 0}|${r.seated ? 1 : 0}`;
  if (a.pose !== clave) {
    if (a.pose && a.de.length) {
      a.va = 0;
      a.miraEn = Math.max(a.miraEn, r.t + 0.5);
    }
    a.pose = clave;
    a.de = a.de.length ? a.de.slice() : [];
    a.va0 = r.t;
  }
  if (a.va < 1) {
    a.va = entre((r.t - (a.va0 ?? r.t)) / PASO_POSE, 0, 1);
    const u = a.va * a.va * (3 - 2 * a.va);
    for (let i = 0; i < SUAVES.length; i++) po[SUAVES[i]] = a.de[i] + (po[SUAVES[i]] - a.de[i]) * u;
    if (a.va >= 1) for (let i = 0; i < SUAVES.length; i++) a.de[i] = po[SUAVES[i]];
  } else for (let i = 0; i < SUAVES.length; i++) a.de[i] = po[SUAVES[i]];
}
