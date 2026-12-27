/**
 * El esqueleto de la gente (docs/guia-visual.md, sección 6): diecisiete huesos que mueven la malla de cada personaje, sacada de
 * su pintura. Todos los personajes miden lo mismo (salieron del mismo muñeco), así que comparten estas articulaciones.
 *
 * Las mallas están con los brazos abiertos, como en la pintura. Cada hueso es una matriz de 3×4 por filas (doce números),
 * lista para la tarjeta de video. No usa three: así se puede probar suelto (esqueleto.test.ts).
 */

/** Los huesos, en el orden en que los guarda cada malla (herramientas-remodelacion/figura/hueso.py usa el mismo). */
export const HUESO = {
  cadera: 0, torso: 1, cabeza: 2, brazoL: 3, anteL: 4, brazoR: 5, anteR: 6,
  musloL: 7, canillaL: 8, musloR: 9, canillaR: 10, faldaL: 11, ruedoL: 12, faldaR: 13, ruedoR: 14, dedosL: 15, dedosR: 16,
} as const;
export const N_HUESOS = 17;
export const LARGO_HUESOS = N_HUESOS * 12;

/** Las articulaciones, en las medidas del juego (el adulto sin tocado mide 1,17). «L» es el lado de las x negativas. */
export const ART = {
  cadera: [0, 0.46, 0], cintura: [0, 0.57, 0], cuello: [0, 0.905, -0.012],
  hombro: [0.117, 0.83, -0.036], codo: [0.2115, 0.661, -0.041], nudillo: [0.308, 0.488, -0.02], puno: [0.3, 0.503, 0.012],
  ingle: [0.058, 0.46, -0.01], rodilla: [0.066, 0.238, -0.022], tobillo: [0.07, 0.045, -0.03],
} as const;
/** Cuánto abre el brazo la pintura (de la vertical) y el largo de cada mitad. */
const ABRE = Math.atan2(ART.codo[0] - ART.hombro[0], ART.hombro[1] - ART.codo[1]);
export const LARGO_BRAZO = 2 * Math.hypot(ART.codo[0] - ART.hombro[0], ART.codo[1] - ART.hombro[1]);
/** El radio del muslo: lo que queda entre la articulación y el asiento. */
const GRUESO_MUSLO = 0.07;

/** Lo que mueve al esqueleto en un momento (lo calcula computePose, en characters.ts). */
export type Movimiento = {
  /** Lo que sube el cuerpo (saltar, respirar) y lo que baja (sentarse, arrodillarse). */
  bob: number; drop: number;
  /** Lo que se corre hacia adelante (sentado, hasta el borde del asiento: así las piernas cuelgan por delante). */
  corre: number;
  /** El torso: adelante, girado y ladeado. */
  tilt: number; twist: number; sway: number;
  /** El brazo: hacia dónde queda la mano vista desde el hombro (0 cuelga, −1,57 al frente, −3,14 arriba) y cuánto se abre. */
  armL: number; armR: number; outL: number; outR: number;
  /** Lo que dobla el codo (la mano sigue en la misma dirección, más cerca) y lo que gira el brazo hacia adentro. */
  codoL: number; codoR: number; dentroL: number; dentroR: number;
  /** La cabeza: abajo, al costado y ladeada. */
  cabX: number; cabY: number; cabZ: number;
  /** Las piernas: el muslo hacia adelante, lo que se abre y lo que dobla la rodilla. La falda sigue al muslo en esta parte. */
  musloL: number; musloR: number; abreL: number; abreR: number; rodL: number; rodR: number; falda: number;
  /** Dónde dobla la falda: en la rodilla o, si la túnica es corta, un poco arriba del ruedo (cae sobre las rodillas). */
  dobla: number;
  /** Lo que se aplasta la falda contra las piernas (1: nada). Sentado, así queda sobre los muslos y no como un cojín. */
  aplasta: number;
  /** Cuánto cierra cada mano (0 abierta, 1 en puño, sosteniendo algo). */
  punoL: number; punoR: number;
  /** Si los pies tienen que quedar en el piso (de pie y caminando): el cuerpo sube o baja lo justo. */
  pisa: boolean;
};

type M = Float32Array | number[];
const IDENT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

/** r = a·b (giros de 3×3 sueltos, por filas). */
function por(a: number[], b: number[], r: number[]) {
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r;
}
const gx = (a: number, r: number[]) => { const c = Math.cos(a), s = Math.sin(a); r[0] = 1; r[1] = 0; r[2] = 0; r[3] = 0; r[4] = c; r[5] = -s; r[6] = 0; r[7] = s; r[8] = c; return r; };
const gy = (a: number, r: number[]) => { const c = Math.cos(a), s = Math.sin(a); r[0] = c; r[1] = 0; r[2] = s; r[3] = 0; r[4] = 1; r[5] = 0; r[6] = -s; r[7] = 0; r[8] = c; return r; };
const gz = (a: number, r: number[]) => { const c = Math.cos(a), s = Math.sin(a); r[0] = c; r[1] = -s; r[2] = 0; r[3] = s; r[4] = c; r[5] = 0; r[6] = 0; r[7] = 0; r[8] = 1; return r; };
const A = new Array(9).fill(0), B = new Array(9).fill(0), C = new Array(9).fill(0), G = new Array(9).fill(0), T = new Array(9).fill(0);

/** El hueso `h` de `o`: el de su padre y, además, el giro `g` alrededor de la articulación (px, py, pz). */
function cuelga(o: M, h: number, padre: M, hp: number, g: number[], px: number, py: number, pz: number) {
  const a = hp * 12, b = h * 12;
  const dx = px - (g[0] * px + g[1] * py + g[2] * pz), dy = py - (g[3] * px + g[4] * py + g[5] * pz), dz = pz - (g[6] * px + g[7] * py + g[8] * pz);
  for (let i = 0; i < 3; i++) {
    const p0 = padre[a + i * 4], p1 = padre[a + i * 4 + 1], p2 = padre[a + i * 4 + 2], p3 = padre[a + i * 4 + 3];
    o[b + i * 4] = p0 * g[0] + p1 * g[3] + p2 * g[6];
    o[b + i * 4 + 1] = p0 * g[1] + p1 * g[4] + p2 * g[7];
    o[b + i * 4 + 2] = p0 * g[2] + p1 * g[5] + p2 * g[8];
    o[b + i * 4 + 3] = p0 * dx + p1 * dy + p2 * dz + p3;
  }
}

/** El brazo: del hombro a la mano en la dirección pedida; el codo dobla hacia adelante (o hacia adentro). */
function brazo(o: M, sg: number, ang: number, abre: number, codo: number, dentro: number, puno: number) {
  const hb = sg < 0 ? HUESO.brazoL : HUESO.brazoR, ha = sg < 0 ? HUESO.anteL : HUESO.anteR;
  // del marco de la pintura (brazo abierto) al del brazo que cuelga, y de ahí a la pose
  gz(-sg * ABRE, G);
  gy(-sg * dentro, A);
  por(A, G, B);
  gz(sg * abre, A);
  por(A, B, C);
  gx(ang + codo / 2, A);
  por(A, C, T);
  cuelga(o, hb, o, HUESO.torso, T, sg * ART.hombro[0], ART.hombro[1], ART.hombro[2]);
  // el codo, en el marco del brazo que cuelga
  gx(-codo, A);
  por(A, G, B);
  gz(sg * ABRE, A);
  por(A, B, C);
  cuelga(o, ha, o, hb, C, sg * ART.codo[0], ART.codo[1], ART.codo[2]);
  // los dedos: se cierran hacia la palma
  gx(-puno * 1.85, A);
  por(A, G, B);
  gz(sg * ABRE, A);
  por(A, B, C);
  cuelga(o, sg < 0 ? HUESO.dedosL : HUESO.dedosR, o, ha, C, sg * ART.nudillo[0], ART.nudillo[1], ART.nudillo[2]);
}

/** Aplasta lo que mueve un hueso, de adelante hacia atrás, sin mover su articulación. */
function aplasta(o: M, h: number, e: number, pz: number) {
  const a = h * 12;
  for (let i = 0; i < 3; i++) {
    const c = o[a + i * 4 + 2];
    o[a + i * 4 + 3] += c * pz * (1 - e);
    o[a + i * 4 + 2] = c * e;
  }
}

function pierna(o: M, sg: number, hm: number, hc: number, muslo: number, abre: number, rod: number, dobla: number) {
  gx(-muslo, A);
  gz(sg * abre, B);
  por(A, B, C);
  cuelga(o, hm, o, HUESO.cadera, C, sg * ART.ingle[0], ART.ingle[1], ART.ingle[2]);
  gx(rod, A);
  cuelga(o, hc, o, hm, A, sg * ART.rodilla[0], dobla, ART.rodilla[2]);
}

/** La altura de un punto movido por un hueso. */
const altura = (o: M, h: number, x: number, y: number, z: number) => o[h * 12 + 4] * x + o[h * 12 + 5] * y + o[h * 12 + 6] * z + o[h * 12 + 7];

/** Los huesos de esta pose, en el espacio del personaje (sin su lugar, su giro ni su tamaño). */
export function armarHuesos(m: Movimiento, o: Float32Array): Float32Array {
  // la cadera acompaña al torso un poco: se ladea y gira menos, y lo que se inclina el cuerpo sale casi todo de la cintura
  por(gy(m.twist * 0.35, A), gz(-m.sway * 0.5, B), C);
  por(C, gx(m.tilt * 0.18, A), G);
  cuelga(o, HUESO.cadera, IDENT, 0, G, ART.cadera[0], ART.cadera[1], ART.cadera[2]);
  o[7] += m.bob - m.drop;
  o[11] += m.corre;
  pierna(o, -1, HUESO.musloL, HUESO.canillaL, m.musloL, m.abreL, m.rodL, ART.rodilla[1]);
  pierna(o, 1, HUESO.musloR, HUESO.canillaR, m.musloR, m.abreR, m.rodR, ART.rodilla[1]);
  if (m.pisa) {
    // los pies en el piso: el cuerpo sube o baja lo que haga falta (menos lo que salta)
    const pie = (h: number, sg: number) => Math.min(altura(o, h, sg * 0.075, 0, -0.07), altura(o, h, sg * 0.095, 0, 0.085));
    const baja = Math.min(pie(HUESO.canillaL, -1), pie(HUESO.canillaR, 1)) - Math.max(0, m.bob);
    for (const h of [HUESO.cadera, HUESO.musloL, HUESO.canillaL, HUESO.musloR, HUESO.canillaR]) o[h * 12 + 7] -= baja;
  }
  // la falda acompaña al muslo; el ruedo corto cae sobre las rodillas y el largo se dobla con la pierna
  const tope = m.dobla > 0.26 ? 1.45 : 2.7, f2 = m.falda * m.falda;
  pierna(o, -1, HUESO.faldaL, HUESO.ruedoL, m.musloL * m.falda, m.abreL * m.falda, Math.min(tope, m.rodL * f2), m.dobla);
  pierna(o, 1, HUESO.faldaR, HUESO.ruedoR, m.musloR * m.falda, m.abreR * m.falda, Math.min(tope, m.rodR * f2), m.dobla);
  if (m.aplasta !== 1) {
    for (const h of [HUESO.faldaL, HUESO.faldaR]) aplasta(o, h, m.aplasta, ART.ingle[2]);
    for (const h of [HUESO.ruedoL, HUESO.ruedoR]) aplasta(o, h, m.aplasta, ART.rodilla[2]);
  }
  por(gy(m.twist * 0.65, A), gx(m.tilt * 0.82, B), C);
  por(C, gz(-m.sway * 0.5, A), G);
  cuelga(o, HUESO.torso, o, HUESO.cadera, G, ART.cintura[0], ART.cintura[1], ART.cintura[2]);
  por(gy(m.cabY, A), gx(m.cabX, B), C);
  por(C, gz(m.cabZ, A), G);
  cuelga(o, HUESO.cabeza, o, HUESO.torso, G, ART.cuello[0], ART.cuello[1], ART.cuello[2]);
  brazo(o, -1, m.armL, m.outL, m.codoL, m.dentroL, m.punoL);
  brazo(o, 1, m.armR, m.outR, m.codoR, m.dentroR, m.punoR);
  return o;
}

/**
 * Dónde queda lo que se lleva en la mano (una matriz de 4×4 por columnas, como las de three): en el puño, y derecho según
 * la dirección del brazo entero (así una vara o una lámpara no se tuerce cuando el codo se dobla).
 */
export function enPuno(o: Float32Array, sg: number, ang: number, abre: number, salida: number[] | Float32Array): void {
  const h = (sg < 0 ? HUESO.anteL : HUESO.anteR) * 12, x = sg * ART.puno[0], y = ART.puno[1], z = ART.puno[2];
  por(gx(ang, A), gz(sg * abre, B), C);
  // el giro del torso, y encima el del brazo
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) A[i * 3 + j] = o[HUESO.torso * 12 + i * 4 + j];
  por(A, C, G);
  for (let j = 0; j < 3; j++) {
    salida[j * 4] = G[j]; salida[j * 4 + 1] = G[3 + j]; salida[j * 4 + 2] = G[6 + j]; salida[j * 4 + 3] = 0;
  }
  for (let i = 0; i < 3; i++) salida[12 + i] = o[h + i * 4] * x + o[h + i * 4 + 1] * y + o[h + i * 4 + 2] * z + o[h + i * 4 + 3];
  salida[15] = 1;
}

/** Una vara que se toma con las dos manos: sale de la derecha y pasa justo por la izquierda (matrices de enPuno). */
export function enLasDosManos(der: number[] | Float32Array, izq: number[] | Float32Array): void {
  let dx = der[12] - izq[12], dy = der[13] - izq[13], dz = der[14] - izq[14];
  const l = Math.hypot(dx, dy, dz);
  if (l < 0.02) return;
  dx /= l; dy /= l; dz /= l;
  // el eje de la vara va de una mano a la otra; el costado queda lo más parecido al que tenía
  const k = der[0] * dx + der[1] * dy + der[2] * dz;
  let ax = der[0] - dx * k, ay = der[1] - dy * k, az = der[2] - dz * k;
  const n = Math.hypot(ax, ay, az) || 1;
  ax /= n; ay /= n; az /= n;
  der[0] = ax; der[1] = ay; der[2] = az;
  der[4] = dx; der[5] = dy; der[6] = dz;
  der[8] = ay * dz - az * dy; der[9] = az * dx - ax * dz; der[10] = ax * dy - ay * dx;
}

/** Lo que baja el cuerpo para quedar sentado con el asiento a esta altura (0: en el suelo). */
export const bajaAlSentarse = (asiento: number) => ART.ingle[1] - GRUESO_MUSLO - asiento;

/** Cuánto va el muslo hacia adelante, sentado a esta altura, con la canilla derecha (en un asiento alto, a los niños les cuelgan los pies). */
export function musloSentado(asiento: number): number {
  const s = (asiento + GRUESO_MUSLO - ART.rodilla[1]) / (ART.ingle[1] - ART.rodilla[1]);
  return Math.PI / 2 - Math.asin(Math.max(-0.25, Math.min(0.42, s)));
}
