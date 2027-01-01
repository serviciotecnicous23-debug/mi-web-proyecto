/**
 * Lo que se ve en la ciudad de la tercera historia de la temporada, «Los quince años de Ezequías» (shared/capitulos.ts;
 * las cuentas las da el servidor):
 * - Capítulo 1, «Los montones de las ofrendas»: junto a la cámara de los sacerdotes crecen con la meta los montones de
 *   trigo, cebada, grano y frutos, y los levitas y el pueblo traen más (2 Crónicas 31:5-7). El rey y el sacerdote los
 *   miran y bendicen a Jehová (31:8-10). Desde el capítulo 2, lo que llegó está guardado junto a la puerta (31:11-12).
 * - Capítulo 2, «El rey enfermo»: los vecinos oran de rodillas delante del palacio, cada uno con su candil, más cuanto más
 *   sirve la ciudad; Isaías sale, llega a la mitad del patio y vuelve (2 Reyes 20:4).
 * - Capítulo 3, «La sombra que volvió atrás»: en el reloj de Acaz la sombra del pilar baja las diez gradas y vuelve atrás
 *   sola (2 Reyes 20:11): la señal es de Dios, no de la meta. La meta enciende una lámpara en cada grada; cuando están
 *   todas, el rey da gracias en el atrio (Isaías 38:20).
 * - Capítulo 4, «Los enviados de Babilonia»: llegan a pie con cofres y cartas (2 Reyes 20:12); arriba de la escalinata, la
 *   anunciadora de Sion consuela al pueblo (Isaías 40:9), y con la meta se encienden las luces del consuelo de la plaza.
 *   En la fiesta final, la plaza adornada, los cantores, el pueblo que se alegra y el rey que da gracias.
 * Solo se dibuja la temporada en que se cuenta esta historia. Todo en pocas mallas, como el resto de la ciudad. Nada con
 * forma de cruz.
 */
import * as THREE from "three";
import { GeoBuilder, matteMat, type Tf } from "../three/builder";
import { Crowd, Figure, leviteColors, newRig, nobleColors, randomVisitor, type CrowdColors, type CrowdHandle, type CrowdVariant, type Rig } from "../three/characters";
import { TINTE_MIES, matHojas } from "../three/follaje";
import type { Overlay } from "../three/overlay";
import type { Circle } from "../layout";
import { liberar, meshes } from "./escenario";
import { ventanaMat } from "./casas3d";
import { mallaDeLuz } from "../three/llamas";
import { sombrasDeContacto, titila, type Fuego } from "../three/luces";
import { candil, cesta, poner, racimoDeUvas, saco, vasija, type Carga } from "./piezas";
import * as P from "./plano";
import { construirFiesta, genteDeFiesta, mulberry32, vary, type EscenaDeHistoria, type TomaDeCine } from "./capitulos3d";
import { QUINCE_ANIOS, arcoDeTemporada, type CapitulosVista } from "@shared/capitulos";
import { rotular } from "../iconos";

const Y = P.SUELO;

/** Lo que hay que dibujar, sacado de lo que dice el servidor. */
export type EstadoQuince = {
  /** Esta temporada cuenta esta historia (si no, no se dibuja nada). */
  activa: boolean;
  /** El capítulo de esta semana (0 si no hay). */
  hoy: number;
  /** El avance (0 a 1) de cada capítulo. */
  montones: number;
  suplicas: number;
  lamparas: number;
  consuelo: number;
  fiesta: "no" | "semana" | "fiesta" | "vivo";
  /** Ya dio gracias en la fiesta (en la gran alabanza se puede otra vez). */
  gracias: boolean;
};

const NADA: EstadoQuince = { activa: false, hoy: 0, montones: 0, suplicas: 0, lamparas: 0, consuelo: 0, fiesta: "no", gracias: false };

const avance = (c: { meta: number | null; puntos: number; cumplido: boolean } | undefined) =>
  !c ? 0 : c.cumplido ? 1 : c.meta ? Math.max(0, Math.min(1, c.puntos / c.meta)) : 0;

export function estadoDeQuince(v: CapitulosVista | null): EstadoQuince {
  if (!v || arcoDeTemporada(v.temporada)?.id !== QUINCE_ANIOS.id) return NADA;
  const c = (n: number) => v.capitulos.find((x) => x.n === n);
  const hoy = v.hoy?.n ?? 0;
  return {
    activa: true,
    hoy,
    montones: avance(c(1)),
    suplicas: avance(c(2)),
    lamparas: avance(c(3)),
    consuelo: avance(c(4)),
    fiesta: hoy === 4 ? (v.fiesta.momento === "vivo" ? "vivo" : v.fiesta.momento === "fiesta" ? "fiesta" : "semana") : "no",
    gracias: v.fiesta.yo.fui && (v.fiesta.momento !== "vivo" || v.fiesta.yo.enVivo),
  };
}
const esFiesta = (e: EstadoQuince) => e.fiesta === "fiesta" || e.fiesta === "vivo";

// ---------------------------------------------------------------- los lugares
type Monton = "trigo" | "cebada" | "grano" | "frutos" | "sacos";
/** Los montones, en el orden en que aparecen (el primero, junto a la puerta de la cámara): dónde, de qué y su giro. */
const MONTONES: [number, number, Monton, number][] = [[41.4, -4.0, "trigo", 0], [49.8, -11.6, "frutos", -0.25], [48.2, -13.0, "cebada", 1.8], [46.2, -12.4, "grano", 0.1], [43.8, -12.6, "sacos", -0.2]];
/** Cuánto ha crecido el montón `i` (0 a 1): empiezan uno tras otro; el primero ya se ve el primer día. */
const crecido = (i: number, k: number) => Math.max(i ? 0 : 0.2, Math.min(1, (k * 6.2 - i * 1.05) / 2));

/** Donde ora cada vecino, delante del palacio y en el orden en que llegan. */
const ORANTES: [number, number][] = [
  [13.6, 16.6], [15, 16.6], [19.2, 16.6], [12.2, 16.6], [13.6, 17.6], [15, 17.6], [19.2, 17.6], [10.8, 16.6], [12.2, 17.6],
  [10.8, 17.6], [9.4, 16.6], [12.2, 18.6], [9.4, 17.6], [10.8, 18.6], [8, 16.6], [9.4, 18.6], [8, 18.6], [22, 18.6],
];

/** Las luces del consuelo, a los dos lados de la plaza: se encienden de la escalinata hacia la puerta. */
const LUCES: [number, number][] = Array.from({ length: 22 }, (_, i) => [45 + Math.floor(i / 2) * 2.8, i % 2 ? 12.7 : -12.7]);
/** En la fiesta, otras cinco suben por los lados de la escalinata hasta el rey. */
const LUCES_FIESTA: [number, number][] = [[39.5, 2.42], [39.5, -2.42], [36.7, 2.42], [36.7, -2.42], [34.8, -1.85]];

/** Desde donde anuncia la mujer de Sion: lo más alto de la escalinata (Isaías 40:9). */
const ANUNCIADORA: [number, number] = [34.8, 0.9];
/** En la fiesta, los que dan gracias al pie de la escalinata, sin tapar el camino del medio. */
const AL_PIE: [number, number][] = [[45.6, -1.8], [46.0, -2.9], [46.9, -3.5], [47.4, -2.55], [45.5, 2.3], [46.1, 3.2], [47.2, 3.8], [47.4, 2.4]];

/** El piso de un punto: el gran atrio arriba, los escalones que suben a él, el pórtico del palacio (con el suyo) y las calles. */
function piso(x: number, z: number): number {
  if (x < P.ESCALINATA.x0 && Math.abs(z) < P.MONTE[3]) return 0;
  // aquí nadie sube ni baja: cada uno se para en su escalón (de 0,95 de hondo y 0,36 de alto: escenario.ts)
  if (P.enEscalinata(x, z)) return -0.36 * Math.floor((x - P.ESCALINATA.x0) / 0.95);
  const [x0, z0, x1] = P.PALACIO_PORTICO;
  if (x > x0 && x < x1 && z > z0 - 0.3) return Y + 0.25 * Math.min(1, (z - z0 + 0.3) / 0.3);
  return P.alturaCiudad(x, z);
}

type Verso = { text: string; ref: string };
const [, , , ENVIADOS] = QUINCE_ANIOS.capitulos;
/** Lo que anuncia la mujer de Sion: las palabras de consuelo de Isaías 40. */
const CONSUELO: Verso[] = [ENVIADOS.verso, QUINCE_ANIOS.fiesta.verso, ...(["isaias", "eleazar", "etan"] as const).flatMap((q) => ENVIADOS.chismes[q]?.[0].verso ?? [])];
/** Lo que canta el rey cuando sana (Isaías 38). */
const GRATITUD: Verso[] = [QUINCE_ANIOS.fiesta.gracias, QUINCE_ANIOS.lema];

// ---------------------------------------------------------------- los caminos
type Camino = { puntos: [number, number][]; largos: number[]; total: number };
function camino(puntos: [number, number][]): Camino {
  const largos = puntos.slice(1).map((b, i) => Math.hypot(b[0] - puntos[i][0], b[1] - puntos[i][1]));
  return { puntos, largos, total: largos.reduce((a, b) => a + b, 0) };
}
/** El punto a cierta distancia del principio, y hacia dónde se camina. */
function enCamino(c: Camino, d: number): { x: number; z: number; yaw: number } {
  let resto = ((d % c.total) + c.total) % c.total;
  for (let i = 0; i < c.largos.length; i++) {
    const a = c.puntos[i], b = c.puntos[i + 1];
    if (resto <= c.largos[i]) {
      const k = c.largos[i] ? resto / c.largos[i] : 0;
      return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) };
    }
    resto -= c.largos[i];
  }
  const u = c.puntos[c.puntos.length - 1];
  return { x: u[0], z: u[1], yaw: 0 };
}

/** De la plaza a la puerta de la cámara con las ofrendas, y de vuelta con las manos libres. */
const TRAER: [number, number][] = [[56, -3.6], [51, -7.4], [42.3, -7.7]];
const OFRENDAS = camino([...TRAER, [42.3, -8.3], [51, -8.2], [56, -4.4], TRAER[0]]);
/** Los enviados: de la puerta de la ciudad al palacio por el sur de la plaza, y de vuelta a su tierra. */
const LLEGAN: [number, number][] = [[75.4, 0.4], [66.6, 0.6], [66.6, 4.2], [67.5, 6.2], [67.5, 10.4], [66.2, 13.0], [65.4, 13.4], [39, 13.4], [36.9, 14.1], [35.3, 15.1], [33, 15.5], [18.4, 15.6]];
const EMBAJADA = camino([
  ...LLEGAN, [18.4, 16.5], [29, 16.5], [34, 17.1], [37.2, 16.8], [38.6, 14.5], [41, 14.1], [67.5, 14.1], [68.8, 12.7], [68.4, 11.2], [68.4, 5.6], [71.2, 3.4], [72.4, -0.4], [75.4, -0.4], LLEGAN[0],
]);
/** Hasta aquí del camino llevan los brazos llenos (de vuelta van con las manos libres). */
const LARGO_TRAER = camino(TRAER).total, LARGO_LLEGAN = camino(LLEGAN).total;
/** Lo que llevan andado los enviados cuando empiezan a pasar junto a las luces del consuelo: ahí se enseñan. */
const JUNTO_A_LAS_LUCES = camino([...LLEGAN.slice(0, 7), [60.2, 13.4]]).total;
/** Isaías sale del palacio y llega hasta la mitad del patio. */
const PATIO = camino([[17, 21.4], [17, 16.0], [18.4, 15.5], [25.5, 15.4]]);
/** En qué segundo llega ahí, oye a Jehová y, más de prisa, está otra vez adentro. */
const SALE = PATIO.total / 1.15, OYE = SALE + 4.5, ENTRA = OYE + PATIO.total / 1.9;

// ---------------------------------------------------------------- las piezas
/** Una gavilla parada: el haz de cañas con su atadura y, arriba, las espigas que se abren. */
function gavilla(m: GeoBuilder, t: Tf, mies: "trigo" | "cebada" = "trigo") {
  poner(m, t, (b) => {
    b.con("viga").lathe([[0.088, 0], [0.07, 0.1], [0.048, 0.2], [0.057, 0.29], [0.052, 0.36], [0, 0.38]], mies === "trigo" ? "#b2905a" : "#c3b186", {}, 9);
    b.con("vellon").add(new THREE.CircleGeometry(0.088, 9), "#a58a56", { rx: Math.PI / 2 });
    b.con("paja").torus(0.051, 0.014, "#7d6034", { y: 0.2, rx: Math.PI / 2 }, 4, 8).con(null);
    // la luz les da por arriba: las de cebada son para acostarlas, y arriba les queda el costado
    const medio: [number, number, number] = mies === "trigo" ? [0, 0.2, 0] : [0.8, 0.3, 0];
    // seis tarjetas: desde donde se mire, la de adelante da la cara (por detrás se ven oscuras)
    for (let i = 0; i < 6; i++) {
      const a = 0.35 + (i * Math.PI) / 3, giro = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.08, a, 0, "YXZ"));
      b.follaje.tarjeta("trigo", [Math.sin(a) * 0.022, 0.43, Math.cos(a) * 0.022], 0.46, 0.55, giro, medio, TINTE_MIES[mies][3], 1.04 - (i % 3) * 0.05);
    }
  }, { clave: `gavilla:${mies}` });
}

/** Un saco lleno y acostado, con el fondo cosido y la boca atada. */
function costal(m: GeoBuilder, t: Tf, color: string) {
  poner(m, t, (b) => {
    b.con("lana").lathe([[0, 0], [0.13, 0.006], [0.185, 0.06], [0.195, 0.16], [0.165, 0.28], [0.05, 0.36], [0.085, 0.43], [0, 0.415]], color, { x: 0.2, y: 0.13, rz: Math.PI / 2, sx: 0.68 }, 12);
    b.con("paja").torus(0.052, 0.013, "#8a6a3f", { x: -0.16, y: 0.13, ry: Math.PI / 2 }, 4, 8).con(null);
  }, { clave: `costal:${color}` });
}

/** Los lugares de una capa apretada: uno en el medio y seis alrededor, a `paso` uno de otro; después, tres encima y la punta. */
function enPila(i: number, paso: number, alto: number): { x: number; y: number; z: number } {
  const a = i < 7 ? (i * Math.PI) / 3 : i * 2.094 + 0.5, r = i === 0 || i === 10 ? 0 : i < 7 ? paso : paso * 0.58;
  return { x: Math.cos(a) * r, y: i < 7 ? 0 : i < 10 ? alto : alto * 2, z: Math.sin(a) * r };
}

/** Cómo se arma cada montón, alrededor del (0, 0) y cada vez más alto con `k` (0 a 1). */
const ARMAR: Record<Monton, (m: GeoBuilder, k: number, rnd: () => number) => void> = {
  // las gavillas de pie, recostadas unas en otras: primero las del medio, después la rueda de afuera y al final la punta
  trigo(m, k, rnd) {
    let quedan = Math.round(3 + 25 * k);
    for (const [n, r, y, cae] of [[5, 0.2, 0, 0.24], [11, 0.66, 0, 0.5], [7, 0.34, 0.36, 0.42], [4, 0.13, 0.68, 0.2], [1, 0.3, 0.8, 0.9]])
      for (let i = 0; i < n && quedan > 0; i++, quedan--) {
        const a = ((i + rnd() * 0.5) / n) * Math.PI * 2 + n, s = 1 + rnd() * 0.2, d = r * (0.94 + rnd() * 0.14);
        gavilla(m, { x: Math.cos(a) * d, y: y + rnd() * 0.05, z: Math.sin(a) * d, ry: -a, rz: cae + (rnd() - 0.5) * 0.2, sx: s, sy: s, sz: s });
      }
  },
  // las de cebada, acostadas unas sobre otras, y dos vasijas al lado
  cebada(m, k, rnd) {
    let quedan = Math.round(3 + 17 * k);
    [6, 5, 4, 3, 2].forEach((n, f) => {
      for (let i = 0; i < n && quedan > 0; i++, quedan--) {
        const s = 1.08 + rnd() * 0.14;
        gavilla(m, { x: -0.42 + rnd() * 0.12, y: 0.12 + f * 0.17, z: (i - (n - 1) / 2) * 0.25 - 0.1, rz: -Math.PI / 2 + 0.05, ry: (rnd() - 0.5) * 0.24, sx: s, sy: s, sz: s }, "cebada");
      }
    });
    vasija(m, "cantaro", { x: 0.66, z: -0.42, sx: 1.1, sy: 1.1, sz: 1.1 }, { suerte: 0.3 });
    if (k > 0.5) vasija(m, "tinaja", { x: 0.72, z: 0.1 }, { suerte: 0.8 });
  },
  // el grano suelto, con su pala y las medidas
  grano(m, k, rnd) {
    const r = 0.46 + 0.4 * k, h = r * 0.6;
    m.con("vellon").lathe([[r, 0], [r * 0.84, h * 0.17], [r * 0.52, h * 0.57], [r * 0.22, h * 0.9], [0, h]], "#c6a263", { x: -0.16, z: -0.1, sz: 0.94 }, 22);
    m.lathe([[r * 0.6, 0], [r * 0.34, h * 0.32], [0, h * 0.52]], "#c9a669", { x: r * 0.62 - 0.16, z: r * 0.5 }, 16).con(null);
    // la pala de madera, acostada sobre el grano
    poner(m, { x: -0.14, y: h * 0.64, z: r * 0.3, ry: 0.5, rz: -0.44 }, (b) => {
      b.con("viga").cyl(0.016, 0.019, 0.86, "#8f6b45", { x: 0.3, rz: Math.PI / 2 }, 7);
      b.con("cedro").box(0.26, 0.022, 0.19, "#a27a50", { x: -0.22 });
    });
    for (let i = 0; i < Math.round(1 + 4 * k); i++) {
      const a = 0.32 + i * 0.6;
      cesta(m, { x: Math.cos(a) * 0.82, z: Math.sin(a) * 0.8, ry: rnd() * 6 }, "grano", { asa: i % 2 === 1 });
    }
  },
  // las primicias de los frutos: cestas sobre cestas, y las ánforas del aceite y del vino
  frutos(m, k, rnd) {
    const frutos: Carga[] = ["higos", "uvas", "granadas", "aceitunas"], n = Math.round(3 + 8 * k);
    for (let i = 0; i < n; i++) {
      const { x, y, z } = enPila(i, 0.42, 0.2);
      cesta(m, { x: x + (rnd() - 0.5) * 0.04, y, z: z + (rnd() - 0.5) * 0.04, ry: rnd() * 6, sx: 1.1, sy: 1.1, sz: 1.1 }, frutos[(i * 3 + (i >> 2)) % 4], { asa: i % 3 === 1, fina: true });
    }
    for (let i = 0; i < 1 + Math.round(2 * k); i++) vasija(m, i % 2 ? "cantaro" : "anfora", { x: -0.76 + i * 0.12, z: -0.42 + i * 0.42 }, { suerte: i * 0.35 });
    for (const [x, z] of [[0.72, 0.3], [0.62, -0.48]]) racimoDeUvas(m, [x, 0.13, z], 0.95);
  },
  // los sacos, unos sobre otros, y delante dos abiertos
  sacos(m, k, rnd) {
    const telas = ["#cdb68c", "#b99f72", "#d8c7a2", "#ad9168"], n = Math.round(3 + 8 * k);
    for (let i = 0; i < n; i++) {
      const { x, y, z } = enPila(i, 0.39, 0.3);
      if (i < 7) saco(m, { x: x - 0.12, z: z - 0.1, ry: rnd() * 6, rz: (rnd() - 0.5) * 0.16 }, { color: telas[i % 4] });
      else costal(m, { x: x - 0.12, y: y + 0.06, z: z - 0.1, ry: i * 1.9 + rnd() * 0.5, rz: (rnd() - 0.5) * 0.12 }, telas[i % 4]);
    }
    saco(m, { x: 0.66, z: 0.3 }, { abierto: true });
    if (k > 0.5) saco(m, { x: 0.56, z: -0.5 }, { abierto: true, color: "#b99f72" });
  },
};

/** Una luz de la escena con su fuerza de noche. */
type Luz = Fuego & { base: number };
/** Lo que se va armando: el cuerpo de las piezas, las llamas, las sombras de contacto, las luces y los bultos que la gente rodea. */
type Obra = { b: GeoBuilder; v: GeoBuilder; sombras: Parameters<typeof sombrasDeContacto>[0]; luces: Luz[]; bultos: Circle[] };

/** Los montones junto a la cámara. `cuantos`: los cinco en su semana; después queda el de la puerta (lo demás ya está guardado). */
function montones(o: Obra, k: number, cuantos: number) {
  MONTONES.slice(0, cuantos).forEach(([x, z, que, ry], i) => {
    const c = crecido(i, k), rnd = mulberry32(3106 + i);
    if (c <= 0) return;
    poner(o.b, { x, y: Y, z, ry }, (m) => {
      // cada uno sobre su estera
      const lado = 1.25 + 0.4 * c;
      if (i) m.con("paja").box(lado, 0.018, lado, vary(rnd, "#cdb27d", 0.04), { y: 0.009, ry: 0.1 }).con(null);
      ARMAR[que](m, c, rnd);
    });
    const ancho = 1 + 0.6 * c;
    o.sombras.push({ x, z, w: ancho, d: ancho, giro: ry, y: Y + 0.03 });
    o.bultos.push([x, z, ancho / 2]);
  });
}

/** Las lamparitas vecinas alumbran como una sola luz: la ciudad solo puede llevar unas pocas a la vez (three/luces.ts). */
function juntar(puntos: [number, number, number][], cerca: number, alcance: number): Luz[] {
  const grupos: [number, number, number][][] = [];
  for (const p of puntos) {
    const g = grupos.find(([q]) => Math.hypot(q[0] - p[0], q[2] - p[2]) < cerca);
    if (g) g.push(p);
    else grupos.push([p]);
  }
  return grupos.map((g) => {
    const medio = (i: number) => g.reduce((a, p) => a + p[i], 0) / g.length;
    return { x: medio(0), y: medio(1), z: medio(2), fuerza: 0, alcance, base: Math.min(1.1, 0.45 + 0.16 * g.length) };
  });
}

/** Un candil encendido delante de cada vecino que ora (un poco al lado: no toca los pies del que está más adelante). */
function candiles(o: Obra, n: number) {
  const donde = ORANTES.slice(0, n).map(([x, z]): [number, number, number] => [x + 0.24, Y, z + 0.5]);
  donde.forEach(([x, y, z], i) => {
    candil(o.b, o.v, { x, y, z, ry: -0.6 + ((i * 7) % 5) * 0.3, sx: 1.5, sy: 1.6, sz: 1.5 }, ["#a35f3d", "#b07048", "#935236"][i % 3]);
    o.sombras.push({ x, z, w: 0.24, d: 0.2, y: Y + 0.03 });
  });
  o.luces.push(...juntar(donde.map(([x, y, z]) => [x, y + 0.35, z]), 1.9, 5));
}

/** Una lámpara de bronce: el pie, el tazón con su aceite y, si está encendida, la llama. */
function lampara(m: GeoBuilder, v: GeoBuilder | null, x: number, y: number, z: number, s = 1) {
  poner(m, { x, y, z, sx: s, sy: s, sz: s }, (b) => {
    b.con("metal").lathe([[0.075, 0], [0.078, 0.014], [0.03, 0.035], [0.026, 0.06], [0.07, 0.085], [0.125, 0.13], [0.136, 0.165], [0.122, 0.162], [0.1, 0.135]], "#a8743c", {}, 14);
    b.con("liso").add(new THREE.CircleGeometry(0.108, 14), "#3b2512", { y: 0.142, rx: -Math.PI / 2 }).con(null);
  }, { clave: "lampara-de-bronce" });
  v?.lumbre(x, y + 0.14 * s, z, 0.3 * s);
}

/** Las diez lámparas del reloj de Acaz, una en la zanca de cada grada: se encienden de abajo hacia arriba. */
function lamparasDelReloj(o: Obra, encendidas: number) {
  const { n, alto, zanca } = P.GRADAS_ACAZ, x = P.RELOJ_ACAZ[2] - zanca / 2;
  const donde = Array.from({ length: n }, (_, k): [number, number, number] => {
    const g = P.gradaDeAcaz(k);
    return [x, Y + g.y + alto, g.z];
  });
  donde.forEach((p, k) => lampara(o.b, k < encendidas ? o.v : null, ...p));
  o.luces.push(...juntar(donde.slice(0, encendidas).map(([, y, z]) => [x + 0.2, y + 0.4, z]), 1.6, 5));
}

/**
 * Las luces del consuelo: cada lámpara en su pie, y entre una y otra una guirnalda de olivo y flores, más alta que la gente.
 * La de la anunciadora, arriba de la escalinata, siempre arde: de ella se encienden las demás.
 */
function lucesDelConsuelo(o: Obra, encendidas: number, fiesta: boolean) {
  const { b } = o, alto = 1.72;
  const [ax, az] = ANUNCIADORA, suya: [number, number, number] = [ax, piso(ax, az), az + 0.95];
  const pies: [number, number, number][] = [suya, ...LUCES.map(([x, z]): [number, number, number] => [x, Y, z])];
  const suben = fiesta ? LUCES_FIESTA.map(([x, z]): [number, number, number] => [x, piso(x, z), z]) : [];
  [...pies, ...suben].forEach(([x, y, z], i) => {
    b.con("sillar").cyl(0.15, 0.2, 0.15, "#cdbb98", { x, y: y + 0.075, z, ry: i }, 9);
    b.con("viga").cyl(0.03, 0.044, alto - 0.12, "#8a6640", { x, y: y + 0.12 + (alto - 0.12) / 2, z }, 7).con(null);
    lampara(b, fiesta || i <= encendidas ? o.v : null, x, y + alto, z, 1.35);
    o.sombras.push({ x, z, w: 0.4, d: 0.4, y: y + 0.03 });
    b.follaje.mata("olivo", [x, y + alto - 0.24, z], 0.38, 0.28, { n: 2 });
    const otra = i ? pies[i + 2] : null;
    if (!otra) return;
    // la cuerda cae un poco en el medio, y los racimos se tocan unos con otros
    const largo = otra[0] - x, cae = (u: number) => y + alto - 0.1 - Math.sin(u * Math.PI) * 0.26, n = 11;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n, sube = cae((k + 1) / n) - cae(k / n), paso = largo / n;
      b.con("lana").cyl(0.009, 0.009, Math.hypot(paso, sube), "#7d6a45", { x: x + largo * u, y: cae(u), z, rz: Math.atan2(sube, paso) - Math.PI / 2 }, 4).con(null);
      const flor = k % 5 === 2, r = flor ? 0.1 : 0.13;
      b.follaje.copa(flor ? "flores" : "olivo", [x + largo * u, cae(u) - 0.05, z], [r * 1.25, r * 0.8, r * 0.85], flor ? 4 : 5, { tam: 1.9 });
    }
  });
  const llama = ([x, y, z]: [number, number, number]): [number, number, number] => [x, y + alto + 0.4, z];
  const arden = pies.slice(0, encendidas + 1).map(llama);
  // en la fiesta alumbran juntas las que rodean al rey, y desde el pie de la escalinata otra les da de frente a los levitas
  if (fiesta) o.luces.push(...juntar(suben.slice(2).map(llama), 9, 8), { x: 44, y: Y + 2.4, z: 0, fuerza: 0, alcance: 9, base: 1 });
  // de a pocas y por filas: la de arriba, las del norte y las del sur
  o.luces.push(...juntar(arden.slice(0, 1), 1, 7), ...[-1, 1].flatMap((s) => juntar(arden.slice(1).filter(([, , z]) => z * s > 0), 6, 9)));
}

/** Cuánto hay de cada cosa esta semana. */
type Cuentas = { oran: number; gradas: number; luces: number };
/** Lo que está quieto esta semana, todo en una malla (con la de sus hojas, la de las llamas y la de las sombras): así cuesta poco. */
function construirObra(e: EstadoQuince, { oran, gradas, luces }: Cuentas): { grupo: THREE.Group; luces: Luz[]; bultos: Circle[] } {
  const o: Obra = { b: new GeoBuilder(), v: new GeoBuilder(), sombras: [], luces: [], bultos: [] }, grupo = new THREE.Group();
  montones(o, e.montones, e.hoy === 1 ? MONTONES.length : 1);
  candiles(o, oran);
  if (e.hoy >= 3) lamparasDelReloj(o, gradas);
  if (e.hoy === 4) lucesDelConsuelo(o, luces, esFiesta(e));
  meshes(grupo, o.b, null, true);
  for (const m of [mallaDeLuz(o.v, ventanaMat()), sombrasDeContacto(o.sombras, 0.6), esFiesta(e) ? construirFiesta() : null]) if (m) grupo.add(m);
  return { grupo, luces: o.luces, bultos: o.bultos };
}

/**
 * La sombra del pilar sobre las gradas: una tira pegada a la piedra, del pie del pilar a la calle. Su pintura tiene la forma
 * del pilar (con su capitel y su remate) y se corre a lo largo: `bajar(p)` pone la punta en la grada de arriba (0) o la de
 * abajo (1). La otra tira es el sol que vuelve a las gradas que la sombra deja (Isaías 38:8).
 */
type Tira = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
function construirSombra(): { grupo: THREE.Group; sombra: Tira; sol: Tira; bajar: (p: number) => void } {
  const { n, hondo, alto } = P.GRADAS_ACAZ, [x0, z0, x1, z1] = P.RELOJ_ACAZ, x = (x0 + x1) / 2, ze = z0 + n * hondo, e = 0.014;
  // el camino de la sombra, de arriba abajo: el estrado y, en cada grada, su huella y su contrahuella
  const linea: [number, number][] = [[(ze + z1) / 2 - 0.42, P.gradaDeAcaz(n - 1).y + alto + 0.12 + e]];
  linea.push([ze - 0.035 - e, linea[0][1]]);
  for (let k = n - 1; k >= 0; k--) {
    const g = P.gradaDeAcaz(k);
    linea.push([linea[linea.length - 1][0], g.y + e], [g.z - 0.25 - e, g.y + e]);
  }
  const largo = linea[0][0] - linea[linea.length - 1][0], grupo = new THREE.Group(), pinturas: THREE.DataTexture[] = [];
  const suave = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);
  /** Una tira de cierto ancho. `tinta(u, d)`: cuánto se pinta a `u` del medio (0 a 1) y a `d` metros de la punta (hacia el pilar, positivo). */
  const tira = (mide: number, color: string, luz: boolean, tinta: (u: number, d: number) => number): Tira => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    linea.forEach(([z, y], i) => {
      for (const s of [0, 1]) {
        pos.push(x + (s - 0.5) * mide, Y + y, z);
        uv.push(s, (linea[0][0] - z) / largo);
      }
      if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    // la punta está en el medio de la pintura
    const ancho = 32, alta = 256, datos = new Uint8Array(ancho * alta * 4);
    for (let j = 0; j < alta; j++)
      for (let i = 0; i < ancho; i++)
        datos.set([255, 255, 255, Math.round(255 * tinta(Math.abs((i + 0.5) / ancho - 0.5) * 2, (0.5 - (j + 0.5) / alta) * 2 * largo))], (j * ancho + i) * 4);
    const map = new THREE.DataTexture(datos, ancho, alta);
    map.magFilter = map.minFilter = THREE.LinearFilter;
    map.repeat.set(1, 0.5);
    map.needsUpdate = true;
    pinturas.push(map);
    const mat = new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, blending: luz ? THREE.AdditiveBlending : THREE.NormalBlending });
    const malla = new THREE.Mesh(g, mat);
    malla.renderOrder = 2;
    grupo.add(malla);
    return malla;
  };
  // la media anchura del pilar, de la punta hacia atrás: el remate, el capitel y la columna
  const pilar = (d: number) => (d < 0 ? 0 : d < 0.36 ? 0.42 * Math.sqrt(Math.min(1, d / 0.2)) : d < 0.56 ? 0.82 : 0.62);
  const sombra = tira(0.74, "#0d0b1c", false, (u, d) => (1 - suave(pilar(d) - 0.16, pilar(d) + 0.16, u)) * suave(0, 0.12, d));
  const sol = tira(1.7, "#ffc870", true, (u, d) => (d > 0 ? 0 : (1 - suave(0.55, 1, u)) * suave(0, 0.1, -d) * (1 - suave(0.5, 2, -d))));
  return { grupo, sombra, sol, bajar: (p) => pinturas.forEach((t) => t.offset.set(0, 0.5 - p / 2)) };
}

// ---------------------------------------------------------------- lo que llevan en los brazos
type Carga3D = "gavilla" | "frutos" | "cartas" | "cofre" | "mantos";
/** Cada carga, armada alrededor de las manos (el frente es +z). */
const EN_BRAZOS: Record<Carga3D, (b: GeoBuilder) => void> = {
  gavilla: (b) => gavilla(b, { x: 0.27, y: -0.13, rz: Math.PI / 2 - 0.42 }),
  frutos: (b) => cesta(b, { y: -0.17 }, "granadas", { fina: true }),
  // las cartas del rey de Babilonia, enrolladas y selladas, sobre un almohadón
  cartas(b) {
    b.con("lana").sphere(0.17, "#7a2438", { y: -0.02, sx: 1.05, sy: 0.3, sz: 0.72 }, 12, 7);
    for (const [z, y] of [[-0.05, 0.045], [0.05, 0.045], [0, 0.085]]) {
      b.con("lana").cyl(0.026, 0.026, 0.27, "#ead9ae", { y, z, rz: Math.PI / 2 }, 9);
      b.con("liso").cyl(0.03, 0.03, 0.03, "#a3262b", { y, z, rz: Math.PI / 2 }, 9);
    }
  },
  // un cofre de cedro con sus flejes dorados y la tapa abombada
  cofre(b) {
    b.con("cedro").box(0.38, 0.13, 0.23, "#7a4b30", { y: -0.02, z: 0.03 }).cyl(0.115, 0.115, 0.38, "#86553a", { y: 0.045, z: 0.03, rz: Math.PI / 2, sx: 0.6 }, 14);
    for (const x of [-0.13, 0.13]) b.con("metal").box(0.035, 0.14, 0.24, "#c4964a", { x, y: -0.02, z: 0.03 }).cyl(0.121, 0.121, 0.035, "#c4964a", { x, y: 0.045, z: 0.03, rz: Math.PI / 2, sx: 0.61 }, 14);
    b.con("metal").box(0.06, 0.07, 0.02, "#d3a75a", { y: 0.03, z: 0.15 });
  },
  // mantos de Babilonia, doblados uno sobre otro
  mantos(b) {
    [["#5b2a6e", "#dcb053"], ["#24477a", "#e7d5a8"], ["#8c2a35", "#dcb053"]].forEach(([tela, orla], i) => {
      b.con("lana").box(0.36 - i * 0.02, 0.055, 0.25, tela, { y: -0.03 + i * 0.056 });
      b.con("lana").box(0.05, 0.058, 0.254, orla, { x: 0.1, y: -0.03 + i * 0.056 });
    });
  },
};
/** Una malla por clase de carga (y otra con sus espigas), con una copia para cada uno que la lleva. */
function construirCarga(que: Carga3D, cuantos: number): THREE.InstancedMesh[] {
  const b = new GeoBuilder({ cantos: 0.012 });
  EN_BRAZOS[que](b);
  const mallas: [THREE.BufferGeometry, THREE.Material][] = b.follaje.vacio ? [] : [[b.follaje.malla().geometry, matHojas()]];
  mallas.push([b.build(false), matteMat()]);
  return mallas.map(([g, mat]) => {
    const m = new THREE.InstancedMesh(g, mat, cuantos);
    m.receiveShadow = true;
    return m;
  });
}

// ---------------------------------------------------------------- la escena
type Persona = {
  handle: CrowdHandle;
  rig: Rig;
  hace: "camina" | "ora" | "mira" | "anuncia" | "canta" | "alaba";
  d: number;
  camino?: Camino;
  /** Sus mallas, cuál copia es la suya y hasta dónde del camino la lleva. */
  carga?: { mallas: THREE.InstancedMesh[]; i: number; hasta: number };
};
type Etiqueta = { el: HTMLDivElement; p: THREE.Vector3; r: number; ver?: () => boolean };
/** Lo que se oye en una burbuja: quién lo dice y dónde está. */
type Dicho = Verso & { quien: string; p: THREE.Vector3 };
type Quien = "rey" | "principal" | "profeta";

/** Quienes traen las ofrendas: los levitas, sus gavillas, y con ellos la gente del pueblo. */
const TRAEN: Carga3D[] = ["gavilla", "gavilla", "frutos", "gavilla", "frutos", "gavilla"];
/** Los enviados, uno detrás de otro, con mantos de colores de su tierra (el manto es `accent`; la túnica, `robe`). */
const BABILONIOS: { lleva: Carga3D; colors: CrowdColors }[] = [
  { lleva: "cartas", colors: { robe: "#d8b45f", accent: "#3a5796", head: "#9c3a40", skin: "#b97a4f", hair: "#1d1712" } },
  { lleva: "cofre", colors: { robe: "#e2d3ae", accent: "#9a3b42", head: "#d8b45f", skin: "#a86b45", hair: "#1d1712" } },
  { lleva: "mantos", colors: { robe: "#d8b45f", accent: "#2f7667", head: "#e2d3ae", skin: "#c98c5f", hair: "#2b1d14" } },
  { lleva: "cofre", colors: { robe: "#e2d3ae", accent: "#6b4384", head: "#3a5796", skin: "#b97a4f", hair: "#1d1712" } },
];
/** Los vecinos que miran la señal junto al reloj de Acaz, sin tapar las gradas ni la calle. */
const TESTIGOS: [number, number][] = [[31.2, 21.7], [34.3, 21.6], [36.8, 26.3], [35.6, 27.8]];

/** La sombra del reloj (0 arriba, 1 abajo): baja despacio las diez gradas, Isaías clama y vuelve atrás, una por una. */
const BAJA = 34, CLAMA = 7, VUELVE = 11, DESCANSA = 10;
function sombraDeAcaz(t: number): { p: number; va: "baja" | "clama" | "vuelve" | "descansa" } {
  const s = t % (BAJA + CLAMA + VUELVE + DESCANSA);
  if (s < BAJA) return { p: s / BAJA, va: "baja" };
  if (s < BAJA + CLAMA) return { p: 1, va: "clama" };
  if (s < BAJA + CLAMA + VUELVE) {
    const x = ((s - BAJA - CLAMA) / VUELVE) * 10, k = Math.floor(x);
    return { p: 1 - (k + THREE.MathUtils.smoothstep(x - k, 0, 0.7)) / 10, va: "vuelve" };
  }
  return { p: 0, va: "descansa" };
}

const M = new THREE.Matrix4(), GIRO = new THREE.Quaternion(), LUGAR = new THREE.Vector3(), TALLA = new THREE.Vector3(), ARRIBA = new THREE.Vector3(0, 1, 0);

export class EscenaQuince implements EscenaDeHistoria {
  group = new THREE.Group();
  fuegos: Luz[] = [];
  /** Los montones: la gente y quien juega los rodean (mundo.ts). */
  bultos: Circle[] = [];
  tapaNueva = false;
  private crowd = new Crowd(32);
  private obra: THREE.Group | null = null;
  private claveObra = "";
  private sombraReloj: ReturnType<typeof construirSombra> | null = null;
  private tSombra = 0;
  private figuras = new Map<Quien, { fig: Figure; rig: Rig }>();
  private claveGente = "";
  private gente: Persona[] = [];
  private cargas: THREE.InstancedMesh[] = [];
  private etiquetas: Etiqueta[] = [];
  /** Isaías ya oyó a Jehová y vuelve al palacio. */
  private vuelve = false;
  /** Dónde va el letrero que sigue a alguien (Isaías en el patio, los enviados y, en la fiesta, el jugador): lo pone `animar`. */
  private sigue = new THREE.Vector3();
  private dichos: Dicho[] = [];
  private burbuja: { el: HTMLDivElement | null; p: THREE.Vector3; hasta: number; siguiente: number; i: number } = { el: null, p: new THREE.Vector3(), hasta: 0, siguiente: 0, i: 0 };
  private estado: EstadoQuince = NADA;

  constructor(
    private overlay: Overlay,
    private sombra: (x: number, y: number, z: number, s: number) => void,
    /** Al tocar el letrero de la fiesta (abre la historia para dar gracias). */
    private alTocarFiesta: () => void,
  ) {
    this.group.add(this.crowd.group);
  }

  ponerVista(v: CapitulosVista | null): boolean {
    return this.poner(estadoDeQuince(v));
  }

  /** `lejos`: a cuántos metros se queda la cámara (mundo.ts); de cerca, para que en el teléfono se vean las caras. */
  tomaDeCapitulo(n: number): (TomaDeCine & { lejos?: number }) | null {
    if (!this.estado.activa) return null;
    // pasada su semana, el montón que quedó a la puerta, al pie de la escalinata
    if (n === 1 && this.estado.hoy > 1) return { x: 42, z: -4.4, mx: 37, mz: -2, alto: 0.3, lejos: 7.2 };
    // el rey pregunta y el sacerdote le cuenta, con los montones detrás
    if (n === 1) return { x: 47.1, z: -10.6, mx: 45.7, mz: -14.3, alto: 0.36, lejos: 8.1 };
    if (n === 2) {
      // mientras se enseña, Isaías vuelve: pasa junto a los que oran y entra al palacio
      const isaias = this.figuras.get("profeta");
      if (isaias) isaias.rig.t = OYE;
      return { x: 16.6, z: 16.7, mx: 8.8, mz: 18.2, segundos: 8, alto: 0.4, lejos: 8.2 };
    }
    if (n === 3) {
      // desde el pie de las gradas; mientras se enseña, Isaías clama y la sombra vuelve atrás las diez
      if (this.sombraReloj) this.tSombra = BAJA + CLAMA - 0.8;
      return { x: 32.8, z: 25.2, mx: 30.4, mz: 29.2, segundos: this.sombraReloj ? 12.5 : 7, alto: 0.46, lejos: 11.5 };
    }
    // la fiesta: el pueblo al pie, los levitas en las gradas y, arriba, el rey; algo de lado, para que no los tape una antorcha
    if (esFiesta(this.estado)) return { x: 37.4, z: 0.34, mx: 33.5, mz: 1.14, alto: 0.022, lejos: 19 };
    // los enviados, que pasan con sus cartas y sus cofres junto a las luces del consuelo
    const enviados = this.estado.hoy === 4 ? this.gente.filter((p) => p.camino) : [], falta = JUNTO_A_LAS_LUCES - (enviados[0]?.d ?? 0);
    for (const p of enviados) p.d += falta;
    return { x: 55, z: 13.8, mx: 62.3, mz: 11.5, segundos: 6.4, alto: 0.33, lejos: 8 };
  }

  /** Pone lo que hay que dibujar. Devuelve si cambió algo que da sombra. */
  private poner(e: EstadoQuince): boolean {
    this.estado = e;
    const cuantas = (k: number, total: number) => Math.floor(k * total + 1e-9);
    // pasada su semana, los que oraban se van y sus candiles se quedan encendidos
    const oran = e.hoy >= 2 ? 4 + Math.round(e.suplicas * (ORANTES.length - 4)) : 0;
    const gradas = cuantas(e.lamparas, P.GRADAS_ACAZ.n), luces = esFiesta(e) ? LUCES.length : cuantas(e.consuelo, LUCES.length);
    // la obra se rehace solo si cambió lo que la define
    const obra = e.activa ? [e.hoy, Math.round(e.montones * 20), oran, gradas, luces, esFiesta(e)].join(":") : "", cambia = obra !== this.claveObra;
    if (cambia) {
      this.claveObra = obra;
      this.soltarObra();
      if (obra) {
        const hecha = construirObra(e, { oran, gradas, luces });
        this.group.add((this.obra = hecha.grupo));
        this.fuegos = hecha.luces;
        this.bultos = hecha.bultos;
      }
    }
    this.ponerSombra(e.hoy === 3);
    const sano = e.hoy === 3 && e.lamparas >= 1, clave = `${e.hoy}:${e.fiesta}:${oran}:${sano}`;
    if (clave !== this.claveGente) {
      this.claveGente = clave;
      this.ponerFiguras(e, sano);
      this.ponerGente(e, e.hoy === 2 ? oran : 0);
      this.ponerDichos(e, sano);
    }
    this.ponerEtiquetas(e, gradas, luces, sano);
    return cambia;
  }

  private soltarObra() {
    if (!this.obra) return;
    this.group.remove(this.obra);
    liberar(this.obra);
    this.obra = null;
    this.fuegos = [];
    this.bultos = [];
  }

  private ponerSombra(si: boolean) {
    if (si === !!this.sombraReloj) return;
    if (this.sombraReloj) {
      const { grupo, sombra, sol } = this.sombraReloj;
      this.group.remove(grupo);
      for (const m of [sombra, sol]) m.material.map?.dispose();
      liberar(grupo);
      this.sombraReloj = null;
      return;
    }
    this.sombraReloj = construirSombra();
    this.group.add(this.sombraReloj.grupo);
    this.tSombra = 0;
  }

  /** El rey, el sacerdote y el profeta: cada uno en su lugar de esta semana. */
  private ponerFiguras(e: EstadoQuince, sano: boolean) {
    const van: Partial<Record<Quien, [number, number, number]>> = {};
    if (e.hoy === 1) {
      van.rey = [45.8, -10.0, 1.9];
      van.principal = [48.4, -10.6, -1.7];
    } else if (e.hoy === 2) van.profeta = [...PATIO.puntos[0], Math.PI];
    else if (e.hoy === 3) {
      van.rey = sano ? [...P.REY_ORA, -Math.PI / 2] : [32.7, 22.2, 0.1];
      van.profeta = [34.7, 22.8, -0.45];
    } else if (esFiesta(e)) van.rey = [...P.REY_ORA, Math.PI / 2];
    for (const [q, f] of this.figuras) {
      if (van[q]) continue;
      this.group.remove(f.fig.root);
      f.fig.dispose();
      this.figuras.delete(q);
    }
    for (const [q, [x, z, yaw]] of Object.entries(van) as [Quien, [number, number, number]][]) {
      const f = this.figuras.get(q) ?? { fig: new Figure(q), rig: newRig(x, z, 1) };
      Object.assign(f.rig, { x, z, y: piso(x, z), yaw, moving: 0, pose: "idle", t: 0 });
      f.fig.root.visible = true;
      this.group.add(f.fig.root);
      this.figuras.set(q, f);
    }
  }

  private ponerGente(e: EstadoQuince, oran: number) {
    for (const p of this.gente) this.crowd.remove(p.handle);
    this.gente = [];
    this.soltarCargas();
    const agregar = (x: number, z: number, yaw: number, hace: Persona["hace"], look: { variant: CrowdVariant; colors: CrowdColors; scale: number }) => {
      const handle = this.crowd.add(look.variant, look.colors);
      if (!handle) return null;
      const rig = newRig(x, z, look.scale);
      rig.y = piso(x, z);
      rig.yaw = yaw;
      const p: Persona = { handle, rig, hace, d: 0 };
      this.gente.push(p);
      return p;
    };
    const levita = () => ({ variant: "levita" as const, colors: leviteColors("#1e4d8c"), scale: 1 });
    /** Los que caminan con algo en los brazos: `cada` metros entre uno y otro. */
    const enFila = (camino: Camino, hasta: number, cada: number, van: { lleva: Carga3D; look: Parameters<typeof agregar>[4] }[]) => {
      const mallas = new Map<Carga3D, THREE.InstancedMesh[]>(), puestas = new Map<Carga3D, number>();
      van.forEach(({ lleva, look }, i) => {
        const p = agregar(...camino.puntos[0], 0, "camina", look);
        if (!p) return;
        let suyas = mallas.get(lleva);
        if (!suyas) {
          suyas = construirCarga(lleva, van.filter((x) => x.lleva === lleva).length);
          mallas.set(lleva, suyas);
          this.cargas.push(...suyas);
          this.group.add(...suyas);
        }
        const k = puestas.get(lleva) ?? 0;
        puestas.set(lleva, k + 1);
        p.camino = camino;
        p.d = camino.total - i * cada;
        p.carga = { mallas: suyas, i: k, hasta };
      });
    };
    if (e.hoy === 1) enFila(OFRENDAS, LARGO_TRAER, OFRENDAS.total / TRAEN.length, TRAEN.map((lleva) => ({ lleva, look: lleva === "gavilla" ? levita() : randomVisitor(false) })));
    for (const [x, z] of ORANTES.slice(0, oran)) agregar(x, z, 0, "ora", randomVisitor(false));
    if (e.hoy === 3) for (const [x, z] of TESTIGOS) agregar(x, z, Math.atan2(32.2 - x, 26.4 - z), "mira", randomVisitor(false));
    if (e.hoy === 4) {
      agregar(...ANUNCIADORA, Math.PI / 2, "anuncia", { variant: "mujer", colors: { robe: "#efe7d6", accent: "#2f6a9a", head: "#cfe0ea", skin: "#c98c5f", hair: "#2b1d14" }, scale: 1 });
      if (esFiesta(e)) {
        // la rueda del pueblo se abre hacia la escalinata; los de ese lado están al pie, de cara al rey
        for (const g of genteDeFiesta()) if (g.hace === "canta" || g.x > 53) agregar(g.x, g.z, g.yaw, g.hace, g.hace === "canta" ? levita() : randomVisitor());
        for (const [x, z] of AL_PIE) agregar(x, z, Math.atan2(P.REY_ORA[0] - x, P.REY_ORA[1] - z), "alaba", randomVisitor());
      } else enFila(EMBAJADA, LARGO_LLEGAN, 1.7, BABILONIOS.map(({ lleva, colors }) => ({ lleva, look: { variant: "noble" as const, colors, scale: 1.04 } })));
    }
    // sin nadie a quien dibujar, `animar` ya no la refresca
    this.crowd.flush();
  }

  private soltarCargas() {
    for (const m of this.cargas) {
      this.group.remove(m);
      m.geometry.dispose();
      m.dispose();
    }
    this.cargas = [];
  }

  /** Lo que se oye esta semana: el rey que canta su gratitud y la anunciadora de Sion (en la fiesta, los dos por turno). */
  private ponerDichos(e: EstadoQuince, sano: boolean) {
    const rey = GRATITUD.map((v) => ({ ...v, quien: "El rey Ezequías canta", p: new THREE.Vector3(P.REY_ORA[0], 1.7, P.REY_ORA[1]) }));
    const ella = CONSUELO.map((v) => ({ ...v, quien: "La anunciadora de Sion", p: new THREE.Vector3(ANUNCIADORA[0], piso(...ANUNCIADORA) + 1.7, ANUNCIADORA[1]) }));
    this.dichos = sano ? rey : e.hoy !== 4 ? [] : esFiesta(e) ? ella.flatMap((v, i) => [v, rey[i % rey.length]]) : ella;
    this.overlay.remove(this.burbuja.el);
    Object.assign(this.burbuja, { el: null, siguiente: 0, i: 0 });
  }

  private ponerEtiquetas(e: EstadoQuince, gradas: number, luces: number, sano: boolean) {
    for (const t of this.etiquetas) this.overlay.remove(t.el);
    this.etiquetas = [];
    if (!e.activa) return;
    const pon = (texto: string, p: THREE.Vector3, r: number, ver?: () => boolean) => {
      const el = this.overlay.make("tpl-tag");
      rotular(el, texto);
      // los largos, en dos renglones: entre los botones del teléfono no cabe más
      el.style.cssText = "display:none;white-space:normal;max-width:180px;text-align:center;text-wrap:balance";
      this.etiquetas.push({ el, p, r, ver });
      return el;
    };
    const [mx, mz, cerca] = e.hoy === 1 ? [47.2, -11.9, 20] : [41.4, -4, 5];
    pon(e.montones >= 1 ? "¡Las cámaras están llenas! (2 Crónicas 31:12)" : `Los montones de las primicias (${Math.floor(e.montones * 100)} %) (2 Crónicas 31:6)`, new THREE.Vector3(mx, Y + 1.8, mz), cerca);
    if (e.hoy === 2) {
      pon("La ciudad ora por el rey (2 Reyes 20:2)", new THREE.Vector3(13.6, Y + 2.1, 17.2), 20);
      // al asomar en la toma y al salir por la puerta se vería partido en el teléfono
      pon("El profeta Isaías vuelve al palacio (2 Reyes 20:4)", this.sigue, 22, () => this.vuelve && this.sigue.x < 22.3 && this.sigue.z < 17.8);
    }
    pon(e.hoy === 3 ? `El reloj de Acaz: ${gradas} de 10 gradas encendidas` : "El reloj de Acaz (2 Reyes 20:11)", new THREE.Vector3(31.9, Y + 2.9, 26.9), e.hoy === 3 ? 20 : 9);
    if (sano || esFiesta(e)) pon("El rey da gracias (Isaías 38:20)", new THREE.Vector3(P.REY_ORA[0], 1.7, P.REY_ORA[1]), 22, () => !this.burbuja.el);
    if (e.hoy !== 4) return;
    if (!esFiesta(e)) {
      pon("Los enviados de Babilonia (2 Reyes 20:12)", this.sigue, 22);
      for (const s of [-1, 1]) pon(`Las luces del consuelo: ${luces} de ${LUCES.length}`, new THREE.Vector3(56, Y + 3.1, 13.2 * s), 11);
      return;
    }
    if (e.gracias) return;
    const el = pon(e.fiesta === "vivo" ? "🕊 ¡La gran alabanza! Toca para dar gracias" : "🕊 La fiesta del consuelo: toca para dar gracias", this.sigue, 28);
    // del tamaño del dedo y, en el teléfono, sin meterse debajo de los botones
    el.style.cssText += "pointer-events:auto;cursor:pointer;background:rgba(200,90,20,.94);white-space:normal;max-width:190px;padding:7px 14px;border-radius:16px;font-size:13px;font-weight:700;line-height:1.25;text-align:center";
    el.addEventListener("click", () => this.alTocarFiesta());
  }

  ocluyentes(): THREE.Object3D[] {
    return [];
  }

  /** Una burbuja que aparece cada tanto si el jugador está cerca de quien habla. */
  private hablar(now: number, jx: number, jz: number) {
    const b = this.burbuja, d = this.dichos[b.i % Math.max(1, this.dichos.length)];
    const cerca = !!d && Math.hypot(jx - d.p.x, jz - d.p.z) < 24;
    if (b.el && (now > b.hasta || !cerca)) {
      this.overlay.remove(b.el);
      b.el = null;
    }
    if (cerca && !b.el && now > b.siguiente) {
      const el = this.overlay.make("tpl-frase npc"), span = document.createElement("span");
      span.className = "tpl-habla";
      span.textContent = `${d.quien}: «${d.text}» (${d.ref})`;
      el.appendChild(span);
      Object.assign(b, { el, hasta: now + 6500, siguiente: now + 12000, i: b.i + 1 });
      b.p.copy(d.p);
    }
    if (b.el && !this.overlay.place(b.el, b.p)) b.el.style.display = "none";
  }

  /** Isaías sale del palacio, llega a la mitad del patio, oye a Jehová y vuelve de prisa (2 Reyes 20:4-5). */
  private enElPatio(r: Rig): boolean {
    const L = PATIO.total, t = r.t % (ENTRA + 6);
    this.vuelve = t > OYE && t < ENTRA;
    const d = t < SALE ? t * 1.15 : t < OYE ? L : Math.max(0, L - (t - OYE) * 1.9);
    const q = enCamino(PATIO, Math.min(d, L - 1e-3)), anda = t < SALE || this.vuelve;
    r.phase += (Math.hypot(q.x - r.x, q.z - r.z) * 7.2) / r.scale;
    Object.assign(r, { x: q.x, z: q.z, y: piso(q.x, q.z), yaw: t > OYE ? q.yaw + Math.PI : q.yaw, moving: anda ? 1 : 0, pose: anda ? "walk" : t < SALE + 1.4 ? "gasp" : "think" });
    this.sigue.set(r.x, r.y + 1.75, r.z);
    // la palabra de Jehová se la da al rey adentro
    return t < ENTRA;
  }

  /** Cada cuadro: caminan los que llevan algo, oran los vecinos, la sombra baja y vuelve, y de noche alumbran las luces. */
  animar(dt: number, now: number, jx: number, jz: number, noche: boolean) {
    const e = this.estado, vivo = e.fiesta === "vivo";
    this.fuegos.forEach((f, i) => (f.fuerza = noche ? f.base * titila(now / 1000, i) : 0));
    let va: ReturnType<typeof sombraDeAcaz>["va"] = "baja";
    if (this.sombraReloj) {
      const s = sombraDeAcaz((this.tSombra += dt));
      va = s.va;
      const { sombra, sol, bajar } = this.sombraReloj;
      bajar(s.p);
      sombra.material.opacity = noche ? 0.45 : 0.74;
      // el sol se enciende cuando la sombra vuelve, y se va apagando mientras descansa
      const brilla = va !== "vuelve" ? 0 : noche ? 0.3 : 0.65;
      sol.material.opacity += (brilla - sol.material.opacity) * Math.min(1, dt * (brilla ? 2.5 : 0.6));
      sol.visible = sol.material.opacity > 0.01;
    }
    for (const p of this.gente) {
      const r = p.rig;
      r.t += dt;
      if (p.camino) {
        // caminar por su camino (1,25 m por segundo); a la ida, con los brazos llenos
        p.d += dt * 1.25;
        const q = enCamino(p.camino, p.d);
        r.phase += (Math.hypot(q.x - r.x, q.z - r.z) * 7.2) / r.scale;
        Object.assign(r, { x: q.x, z: q.z, y: piso(q.x, q.z), yaw: q.yaw, moving: 1, pose: "walk", carrying: !!p.carga && p.d % p.camino.total < p.carga.hasta });
        if (p.carga) {
          LUGAR.set(r.x + Math.sin(r.yaw) * 0.34 * r.scale, r.y + 0.86 * r.scale, r.z + Math.cos(r.yaw) * 0.34 * r.scale);
          M.compose(LUGAR, GIRO.setFromAxisAngle(ARRIBA, r.yaw), TALLA.setScalar(r.carrying ? r.scale : 0));
          for (const m of p.carga.mallas) m.setMatrixAt(p.carga.i, M);
        }
      } else if (p.hace === "ora") r.pose = "kneel";
      else if (p.hace === "mira") r.pose = va === "vuelve" ? "gasp" : va === "descansa" ? "cheer" : Math.sin(r.t * 0.5 + r.x * 3) > 0.4 ? "point" : "think";
      else if (p.hace === "anuncia") r.pose = Math.sin(r.t * 0.8) > 0.1 ? "cheer" : "talk";
      else if (p.hace === "canta") r.pose = vivo ? (Math.sin(r.t * 3) > 0 ? "cheer" : "clap") : "talk";
      else if (p.hace === "alaba") r.pose = vivo || Math.sin(r.t * 0.9 + r.z) > 0.2 ? "cheer" : "clap";
      this.crowd.update(p.handle, r);
      this.sombra(r.x, r.y, r.z, r.scale);
    }
    if (this.gente.length) this.crowd.flush();
    for (const m of this.cargas) {
      m.instanceMatrix.needsUpdate = true;
      // van de un lado a otro: se mide dónde están para dibujarlas solo si se ven
      m.computeBoundingSphere();
    }
    if (esFiesta(e)) {
      // de lejos, la invitación está sobre el púlpito; en la plaza va con el jugador (en el teléfono, el púlpito no se alcanza a ver)
      const { x, z, r } = QUINCE_ANIOS.fiesta.lugar;
      if (Math.hypot(jx - x, jz - z) < r) this.sigue.set(jx, piso(jx, jz) + 1.55, jz);
      else this.sigue.set(P.PULPITO[0], Y + 4.2, P.PULPITO[1]);
    } else if (e.hoy === 4) {
      // sobre el segundo: el letrero queda en medio de los cuatro
      const r = this.gente.filter((p) => p.camino)[1]?.rig;
      if (r) this.sigue.set(r.x, r.y + 1.9, r.z);
    }
    for (const [q, { fig, rig }] of this.figuras) {
      rig.t += dt;
      if (e.hoy === 1) {
        // el rey pregunta por los montones y el sacerdote le cuenta (2 Crónicas 31:9-10)
        const pregunta = Math.sin(now / 2600) > 0;
        rig.pose = q === "rey" ? (pregunta ? "talk" : "think") : pregunta ? "idle" : "point";
      } else if (e.hoy === 2) fig.root.visible = this.enElPatio(rig);
      else if (q === "profeta") rig.pose = va === "clama" ? "offer" : va === "vuelve" ? "point" : "idle";
      else if (e.hoy === 3 && e.lamparas < 1) rig.pose = va === "vuelve" ? "gasp" : va === "descansa" ? "offer" : "think";
      else rig.pose = "offer";
      fig.update(rig);
      if (fig.root.visible) this.sombra(rig.x, rig.y, rig.z, 1);
    }
    this.hablar(now, jx, jz);
    for (const t of this.etiquetas) {
      if (Math.hypot(jx - t.p.x, jz - t.p.z) < t.r && (!t.ver || t.ver())) this.overlay.place(t.el, t.p);
      else t.el.style.display = "none";
    }
  }

  destroy() {
    for (const t of this.etiquetas) this.overlay.remove(t.el);
    this.overlay.remove(this.burbuja.el);
    for (const f of this.figuras.values()) f.fig.dispose();
    this.soltarObra();
    this.ponerSombra(false);
    this.soltarCargas();
    this.crowd.dispose();
  }
}
