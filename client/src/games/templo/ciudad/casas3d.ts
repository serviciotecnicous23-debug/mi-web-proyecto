/**
 * Las casas de Jerusalén (docs/guia-visual.md, sección 7): las de los barrios y las de la calle de los siervos. Cada una se arma
 * en sus propias medidas (la puerta mira a +z, el centro en 0) y quien la pide la lleva a su lugar.
 *
 * - La tienda (nivel 0): de pelo de cabra a franjas, de tela con viento, con su fogón y sus tapetes.
 * - La de adobe (1): barro revocado a mano, esquinas gastadas, el remate grueso y redondo, vigas y escalera de mano.
 * - La de piedra (2): un muro de piedras pintado que da la vuelta a la casa, marcos labrados y un patio con su higuera.
 * - Con aposento alto (3): además, una sala abierta sobre el terrado con su cama, su mesa y su candelero (2 Reyes 4:10).
 *
 * La puerta está entreabierta y se ve lo de adentro, con la luz de una lámpara. En el terrado hay vida (la alfombra, los
 * almohadones, la ropa tendida, los higos al sol), acomodada donde dejan lugar los adornos y las obras de cada uno. La cámara de
 * la ciudad mira siempre desde el oriente y de arriba: `lado` dice qué costado de la casa es el que más se ve.
 *
 * Cada casa tiene su propio azar (su semilla): no gasta el de la ciudad.
 */
import * as THREE from "three";
import { C, GeoBuilder, matrixOf, matteMat, type Tf } from "../three/builder";
import { Follaje } from "../three/follaje";
import { palmTree, pisoConTono } from "../three/structures";
import { Telas } from "../three/telas";
import { CASA_MEDIDA } from "./plano";
import { Lienzo, azarDe, carasDeCaja, enCara, manchasDeCaja, normalEn, revoque, ruido2, sillares, suave, type Azar, type Cara, type Hueco } from "./muros-casa";
import {
  albardilla, almohadon, arbol, bancoDePiedra, bloque, bolitas, brocal, candil, cargar, cesta, escaleraDeMano, fuente, horno, lamparaDePared, lena, llama, maceta, oveja,
  poner, puertaDeCedro, racimoDeUvas, saco, tapete, tapeteEnPretil, vasija, ventanaDeCasa, type Color,
} from "./piezas";

/** Material de lo que tiene luz propia (las ventanas encendidas y las llamas): se ve de noche. */
let glowMat: THREE.MeshBasicMaterial | null = null;
export function ventanaMat() {
  if (!glowMat) glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  return glowMat;
}

/** Una casa para armar. `obras` y `adornos` son los de shared/obras.ts y shared/mercado.ts. */
export type Casa = {
  nivel: number;
  semilla: number;
  /** El costado que mira a la cámara: 1 el de +x, -1 el de -x. */
  lado: 1 | -1;
  obras?: ReadonlySet<string>;
  adornos?: readonly string[];
  /** De una familia del pueblo (shared/pueblo.ts): tiene su cántaro junto a la puerta. */
  pueblo?: boolean;
  letrero?: boolean;
};
/**
 * Donde se arma: `m` lo de siempre, `v` lo que alumbra de noche, `telas` lo que mueve el viento y `frutos` las uvas y los higos
 * (en los barrios van en su propia malla, que solo se ve en el verano y en la cosecha: Números 13:20).
 */
export type Partes = { m: GeoBuilder; v: GeoBuilder; telas: Telas; frutos: GeoBuilder };

type Rect4 = [number, number, number, number];
type V3 = [number, number, number];

/** Un azar con sus atajos. */
export function dadoDe(semilla: number) {
  const az = azarDe(semilla);
  return Object.assign(() => az(), {
    entre: (a: number, b: number) => a + (b - a) * az(),
    de: <X>(l: readonly X[]): X => l[Math.floor(az() * l.length)],
    si: (p: number) => az() < p,
    tono: (color: Color, q = 0.05) => new THREE.Color(color).multiplyScalar(1 + (az() - 0.5) * 2 * q),
  });
}
type Dado = ReturnType<typeof dadoDe>;

const tono = (color: Color, k: number) => new THREE.Color(color).multiplyScalar(k);

// ---------------------------------------------------------------- los colores
const ADOBES = ["#d2ab78", "#cba173", "#d9b789", "#cea87c", "#dcc09a"];
const PIEDRAS = ["#cbb28e", "#c3a885", "#d0ba98", "#c6aa88"];
const MADERAS = ["#a06d42", "#8f5e3a", "#ad7b4e", "#86603f"];
const TELAS_TIENDA = ["#43362e", "#51402f", "#4a3b30", "#382e29"];
/** El barro apisonado de los terrados. */
const TERRADOS = ["#c9a878", "#c4a272", "#cfb084", "#bf9c6e"];
/** La lana teñida de cada día: granza, ocre, índigo apagado, lino. */
const LANAS = ["#9c5a49", "#b48a52", "#66788e", "#ddd0b4", "#87606a", "#7b8160"];

// ---------------------------------------------------------------- las medidas que comparten las casas y sus obras
/** Lo grueso del muro (se ve en las puertas y las ventanas). */
const GRUESO = 0.2;
/** El remate de los muros: desde qué altura sobre el techo, su alto, su ancho y cuánto vuela hacia afuera. */
const REMATE = { desde: 0.3, alto: 0.23, ancho: 0.36, vuelo: 0.09 };
/** El alto del muro del patio (con su laja encima). */
export const MURO_PATIO = 0.52;
/** Lo alto de la torre del terrado (shared/obras.ts), sobre el terrado. */
const TORRE_ALTO = 2.2;
/** El aposento alto: su ancho, su fondo, su alto y su centro (la casa mide 3,2 × 3,5). */
const APOSENTO = { w: 1.8, d: 1.9, h: 1.55, x: -0.6, z: -0.7 };
const PUERTA_ALTO = 1.55;

/** El terrado de barro apisonado, con sus manchas y más oscuro junto al pretil. `adentro`: lo grueso del pretil. */
export function terradoDeCasa(m: GeoBuilder, w: number, d: number, y: number, adentro: number, az: Azar, cx = 0, cz = 0) {
  const base = new THREE.Color(TERRADOS[Math.floor(az() * TERRADOS.length)]);
  const ox = az() * 40, oz = az() * 40;
  const x0 = cx - w / 2 + adentro, x1 = cx + w / 2 - adentro, z0 = cz - d / 2 + adentro, z1 = cz + d / 2 - adentro;
  const color = (x: number, z: number) => base.clone().multiplyScalar(0.93 + ruido2(x * 1.6 + ox, z * 1.6 + oz) * 0.14);
  const junto = (x: number, z: number) => 1 - 0.18 * (1 - suave(0, 0.35, Math.min(x - x0, x1 - x, z - z0, z1 - z)));
  m.raw(pisoConTono(x0, z0, x1, z1, color, y, 0.5, junto), "terrado");
  return base;
}

/** El remate de un muro cerrado: lajas gruesas de filos redondos que vuelan un poco. Con `hueco`, un claro para la escalera. */
function remate(m: GeoBuilder, cx: number, cz: number, w: number, d: number, y: number, color: Color, o: { capa: "revoque" | "sillar"; largo: number; alto?: number; ancho?: number; vuelo?: number; hueco?: { lado: 1 | -1; z: number; ancho: number } }) {
  const alto = o.alto ?? REMATE.alto, ancho = o.ancho ?? REMATE.ancho, vuelo = o.vuelo ?? REMATE.vuelo, q = ancho / 2 - vuelo;
  const x = w / 2 - q, z = d / 2 - q, op = { largo: o.largo, capa: o.capa, redondo: Math.min(0.07, alto * 0.28), desparejo: o.capa === "revoque" ? 1.7 : 1.1 };
  // el frente y el fondo van de punta a punta; los costados, entre ellos
  for (const s of [1, -1]) albardilla(m, cx - w / 2 - vuelo, cz + s * z, cx + w / 2 + vuelo, cz + s * z, y, ancho, alto, color, op);
  const zi = z - ancho / 2;
  for (const s of [1, -1] as const) {
    const h = o.hueco?.lado === s ? o.hueco : null;
    if (!h) albardilla(m, cx + s * x, cz - zi, cx + s * x, cz + zi, y, ancho, alto, color, op);
    else {
      albardilla(m, cx + s * x, cz - zi, cx + s * x, cz + h.z - h.ancho / 2, y, ancho, alto, color, op);
      albardilla(m, cx + s * x, cz + h.z + h.ancho / 2, cx + s * x, cz + zi, y, ancho, alto, color, op);
    }
  }
}

/** La cara de adentro del pretil (del terrado al remate). */
function pretilPorDentro(l: Lienzo, w: number, d: number, y0: number, y1: number, adentro: number, color: THREE.Color, capa: "revoque" | "muro", cx = 0, cz = 0) {
  const x = w / 2 - adentro, z = d / 2 - adentro, c = color.clone().multiplyScalar(0.9), b = color.clone().multiplyScalar(0.74);
  const caras: Cara[] = [
    { o: [cx - x, y0, cz - z], u: [1, 0], largo: 2 * x }, { o: [cx - x, y0, cz + z], u: [0, -1], largo: 2 * z },
    { o: [cx + x, y0, cz + z], u: [-1, 0], largo: 2 * x }, { o: [cx + x, y0, cz - z], u: [0, 1], largo: 2 * z },
  ];
  for (const k of caras) {
    l.pintar(capa, k, 0.3);
    l.quad(enCara(k, 0, 0, 0), enCara(k, k.largo, 0, 0), enCara(k, k.largo, y1 - y0, 0), enCara(k, 0, y1 - y0, 0), b, b, c, c, normalEn(k, 0));
  }
}

/**
 * Lo que se ve adentro de una puerta o de una ventana abierta: el fondo, los costados, el techo y el piso, claros junto a la
 * lámpara (`foco`) y en sombra en los rincones. De noche la misma luz va en `luz`, encendida.
 */
function porDentro(m: GeoBuilder, v: GeoBuilder | null, r: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }, pared: Color, piso: Color, foco: V3, fuerza = 1) {
  const l = new Lienzo(), luz = new Lienzo();
  const caras: Cara[] = [
    { o: [r.x0, r.y0, r.z0], u: [1, 0], largo: r.x1 - r.x0 },
    { o: [r.x0, r.y0, r.z1], u: [0, -1], largo: r.z1 - r.z0 },
    { o: [r.x1, r.y0, r.z0], u: [0, 1], largo: r.z1 - r.z0 },
  ];
  const brillo = (p: V3) => Math.exp(-((p[0] - foco[0]) ** 2 + (p[1] - foco[1]) ** 2 * 0.7 + (p[2] - foco[2]) ** 2) / 0.6);
  const cP = new THREE.Color(pared), cQ = new THREE.Color(piso), calida = new THREE.Color("#ffc777"), noche = new THREE.Color("#ff9d3f");
  const deDia = (c: THREE.Color, p: V3) => { const b = brillo(p) * fuerza; return c.clone().lerp(calida, Math.min(0.75, b * 0.8)).multiplyScalar(0.62 + b * 1.5); };
  const deNoche = (c: THREE.Color, p: V3) => { const b = brillo(p); return c.clone().multiply(noche).multiplyScalar(0.12 + b * 1.05); };
  const pon = (a: V3, b: V3, c: V3, d: V3, color: THREE.Color, n: V3) => {
    l.quad(a, b, c, d, deDia(color, a), deDia(color, b), deDia(color, c), deDia(color, d), n);
    if (!v) return;
    const [a2, b2, c2, d2] = [a, b, c, d].map((q): V3 => [q[0] + n[0] * 0.006, q[1] + n[1] * 0.006, q[2] + n[2] * 0.006]);
    luz.quad(a2, b2, c2, d2, deNoche(color, a), deNoche(color, b), deNoche(color, c), deNoche(color, d), n);
  };
  const alto = r.y1 - r.y0;
  for (const k of caras) {
    l.pintar("revoque", k, 0.7);
    const nu = Math.max(1, Math.round(k.largo / 0.42)), nv = Math.max(2, Math.round(alto / 0.5));
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const u0 = (k.largo * i) / nu, u1 = (k.largo * (i + 1)) / nu, v0 = (alto * j) / nv, v1 = (alto * (j + 1)) / nv;
        pon(enCara(k, u0, v0, 0), enCara(k, u1, v0, 0), enCara(k, u1, v1, 0), enCara(k, u0, v1, 0), cP, normalEn(k, 0));
      }
  }
  const xm = (r.x0 + r.x1) / 2, suelo: Cara = { o: [r.x0, r.y0, r.z1], u: [1, 0], largo: r.x1 - r.x0 };
  l.pintar("tierra", suelo, 0.4);
  for (const [a, b] of [[r.x0, xm], [xm, r.x1]]) pon([a, r.y0, r.z1], [b, r.y0, r.z1], [b, r.y0, r.z0], [a, r.y0, r.z0], cQ, [0, 1, 0]);
  l.quad([r.x0, r.y1, r.z0], [r.x1, r.y1, r.z0], [r.x1, r.y1, r.z1], [r.x0, r.y1, r.z1], tono(pared, 0.5));
  m.raw(l.geometria());
  if (v && !luz.vacio) v.raw(luz.geometria());
}

/** La puerta de la casa: la hoja entreabierta y adentro el cuarto con su tapete y su luz. En `x`, con la cara del muro en `z`. */
function puertaAbierta(m: GeoBuilder, v: GeoBuilder, x: number, y: number, z: number, ancho: number, alto: number, madera: Color, o: { hondo?: number; labrada?: boolean; tapete?: boolean; abierta?: number } = {}) {
  const hondo = o.hondo ?? 1.0, za = z - GRUESO;
  porDentro(m, v, { x0: x - ancho / 2 - 0.16, x1: x + ancho / 2 + 0.16, y0: y + 0.02, y1: y + alto + 0.1, z0: za - hondo, z1: za }, "#e6c79a", "#c19a68", [x + ancho * 0.32, y + alto * 0.62, za - hondo * 0.72]);
  if (o.tapete !== false) tapete(m, { x: x + 0.06, y: y + 0.022, z: za - hondo * 0.5, ry: 0.12 }, 0.72, 0.5, "alfombraA");
  if (o.labrada) {
    // la de cedro labrada (shared/obras.ts): dos hojas con sus palmeras y flores (1 Reyes 6:32), abiertas a los dos lados
    for (const s of [-1, 1]) {
      const a = 1.12, mitad = ancho / 2, eje = matrixOf({ x: x + s * mitad, y, z: za - 0.02, ry: s < 0 ? a : -a });
      poner(m, eje, (b) => {
        b.con("cedro").box(mitad - 0.012, alto - 0.03, 0.05, "#8a4f2c", { x: (-s * mitad) / 2, y: alto / 2 });
        for (const yy of [0.27, 0.72]) b.con("friso").box(mitad * 0.72, alto * 0.34, 0.03, "#a8683c", { x: (-s * mitad) / 2, y: alto * yy, z: 0.03 });
        b.con("metal").box(mitad - 0.03, 0.045, 0.02, C.bronce, { x: (-s * mitad) / 2, y: alto * 0.5, z: 0.034 });
        b.torus(0.045, 0.01, C.bronce, { x: -s * mitad * 0.8, y: alto * 0.5 - 0.04, z: 0.055 }, 4, 9);
      }, { cantos: 0.01 });
    }
  } else puertaDeCedro(m, { x, y, z: za - 0.02 }, ancho, alto - 0.03, { color: madera, abierta: o.abierta ?? 1.12 });
}

/** El marco de una abertura (puerta o ventana): jambas, dintel y, si es ventana, su alféizar. `v0` y `v1` de abajo arriba. */
function marco(m: GeoBuilder, t: { x: number; y: number; z: number; ry?: number }, w: number, v0: number, v1: number, color: Color, o: { jamba: number; dintel: number; sale?: number; capa?: "sillar" | "viga" | "cedro"; alfeizar?: number; vuelo?: number; chico?: boolean }) {
  const sale = o.sale ?? 0.05, capa = o.capa ?? "sillar", c = new THREE.Color(color), hondo = 0.15, r = capa === "sillar" ? 0.028 : 0.018;
  const alto = v1 - v0, vuelo = o.vuelo ?? 0.07;
  poner(m, t, (b) => {
    b.con(capa);
    if (o.jamba) for (const s of [-1, 1]) b.box(o.jamba, alto, hondo, c.clone().multiplyScalar(0.97), { x: s * (w / 2 + o.jamba / 2), y: v0 + alto / 2, z: sale - hondo / 2 });
    b.box(w + 2 * o.jamba + 2 * vuelo, o.dintel, hondo + 0.02, c, { y: v1 + o.dintel / 2, z: sale + 0.012 - hondo / 2 });
    if (o.alfeizar) b.box(w + 2 * o.jamba + 2 * vuelo, o.alfeizar, hondo + 0.09, c, { y: v0 - o.alfeizar / 2, z: sale + 0.045 - hondo / 2 });
  }, { cantos: o.chico ? 0 : r });
}

// ---------------------------------------------------------------- lo que hay en el terrado y en la puerta
/** Lo que ya ocupa un lugar en el terrado o en el piso (los adornos, las obras): ahí no va nada más. */
type Ocupa = Rect4[];
const choca = (r: Rect4, o: Ocupa) => o.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]);
const alrededor = (x: number, z: number, r: number): Rect4 => [x - r, z - r, x + r, z + r];

/** Un lugar libre de `fw` × `fd` dentro de `en` (prueba varios al azar); queda ocupado. */
function lugarPara(az: Dado, en: Rect4, fw: number, fd: number, o: Ocupa): [number, number] | null {
  const lx = en[2] - en[0] - fw, lz = en[3] - en[1] - fd;
  if (lx < 0 || lz < 0) return null;
  for (let k = 0; k < 26; k++) {
    const x = en[0] + fw / 2 + az() * lx, z = en[1] + fd / 2 + az() * lz, r: Rect4 = [x - fw / 2, z - fd / 2, x + fw / 2, z + fd / 2];
    if (choca(r, o)) continue;
    o.push(r);
    return [x, z];
  }
  return null;
}

/**
 * La vida del terrado (Josué 2:6; 1 Samuel 9:25; Hechos 10:9): el tapete con sus almohadones y la mesita, la ropa tendida, los
 * higos y el lino al sol, las macetas, la tinaja del agua y el rodillo de piedra con que se apisona el techo.
 */
function vidaDeTerrado(p: Partes, az: Dado, en: Rect4, y: number, o: Ocupa) {
  const { m, telas } = p;
  const ancho = en[2] - en[0];
  if (az.si(0.7)) {
    const l = lugarPara(az, en, 1.3, 0.95, o);
    if (l) {
      const [x, z] = l, capa = az.de(["alfombraA", "alfombraB"] as const);
      tapete(m, { x, y: y + 0.004, z }, 1.24, 0.86, capa);
      for (let k = 0; k < 3; k++) almohadon(m, { x: x - 0.4 + k * 0.4, y: y + 0.02, z: z - 0.31, ry: az.entre(-0.3, 0.3), rx: 0 }, 0.33, [1, 1.5, 0.8][k]);
      // la mesita con la jarra y el pan
      poner(m, { x: x + 0.05, y: y + 0.02, z: z + 0.14 }, (b) => {
        b.con("cedro").cyl(0.21, 0.21, 0.035, "#a9754a", { y: 0.175 }, 12);
        for (let k = 0; k < 3; k++) b.con("viga").cyl(0.016, 0.022, 0.17, "#7d5736", { x: Math.cos(k * 2.09) * 0.14, y: 0.085, z: Math.sin(k * 2.09) * 0.14 }, 5);
        b.con("barro").lathe([[0, 0], [0.05, 0], [0.085, 0.03], [0.092, 0.045], [0.08, 0.036], [0, 0.02]], "#c17a4c", { x: 0.07, y: 0.192, z: 0.05 }, 9);
        cargar(b, "higos", 0.21, 0.05, azarDe(3));
      }, { clave: "mesita" });
      vasija(m, "jarra", { x: x - 0.04, y: y + 0.212, z: z + 0.1 }, { suerte: 0.3 });
    }
  }
  if (az.si(0.55)) {
    const largo = Math.min(1.9, ancho - 0.1), l = lugarPara(az, en, largo, 0.34, o);
    if (l) {
      // la ropa tendida, que mueve el viento
      const [x, z] = l, x0 = x - largo / 2 + 0.05, x1 = x + largo / 2 - 0.05;
      for (const q of [x0, x1]) m.con("viga").cyl(0.02, 0.028, 1.12, "#8a6640", { x: q, y: y + 0.56, z }, 5).con(null);
      m.con("paja").box(x1 - x0, 0.014, 0.014, "#d8c8a4", { x: (x0 + x1) / 2, y: y + 1.06, z }).con(null);
      const n = Math.max(2, Math.round((x1 - x0) / 0.55)), paso = (x1 - x0 - 0.12) / n;
      for (let k = 0; k < n; k++) telas.pano([x0 + 0.06 + k * paso + 0.03, y + 1.055, z], [1, 0], paso - 0.06, az.entre(0.5, 0.78), az.tono(az.de(LANAS), 0.06), "arriba", { viento: 0.55, ...(az.si(0.5) ? { orla: "#efe4cb" } : {}) });
    }
  }
  if (az.si(0.5)) {
    const l = lugarPara(az, en, 0.86, 0.56, o);
    if (l) {
      // los higos en su estera, o el lino en manojos
      const [x, z] = l, lino = az.si(0.45);
      poner(m, { x, y: y + 0.004, z, ry: az.entre(-0.25, 0.25) }, (b) => {
        b.con("paja").box(0.8, 0.014, 0.5, "#cdb078", { y: 0.007 });
        const q = azarDe(lino ? 11 : 12);
        if (lino) for (let k = 0; k < 4; k++) {
          b.con("paja").cyl(0.052, 0.07, 0.42, tono("#dcc680", 0.92 + q() * 0.16), { x: -0.27 + k * 0.18, y: 0.07, z: (q() - 0.5) * 0.06, rx: Math.PI / 2, rz: (q() - 0.5) * 0.3 }, 6);
          b.con("paja").torus(0.06, 0.01, "#9b7a48", { x: -0.27 + k * 0.18, y: 0.07, z: 0.02 }, 3, 6);
        }
        else for (let k = 0; k < 15; k++) bolitas(b, [[-0.3 + (k % 5) * 0.15 + (q() - 0.5) * 0.04, 0.03, -0.15 + Math.floor(k / 5) * 0.15 + (q() - 0.5) * 0.04]], 0.034, tono("#6b3a5a", 0.85 + q() * 0.4), 0.7);
      }, { clave: `secadero:${lino ? 1 : 0}` });
    }
  }
  // la tinaja del agua y las macetas, junto al pretil
  if (az.si(0.5)) {
    const l = lugarPara(az, en, 0.48, 0.48, o);
    if (l) vasija(m, az.de(["tinaja", "cantaro"] as const), { x: l[0], y, z: l[1], sx: 0.92, sy: 0.92, sz: 0.92 }, { suerte: az() });
  }
  for (let k = az.de([1, 2, 2, 3]); k > 0; k--) {
    const l = lugarPara(az, en, 0.4, 0.4, o);
    if (l) maceta(m, { x: l[0], y, z: l[1], sx: 0.95, sy: 0.95, sz: 0.95 }, { planta: az.de(["flores", "hierbas", "flores", "arbusto"] as const) });
  }
  if (az.si(0.35)) {
    const l = lugarPara(az, en, 0.62, 0.26, o);
    if (l) poner(m, { x: l[0], y, z: l[1], ry: az.entre(-0.3, 0.3) }, (b) => {
      b.con("sillar").cyl(0.105, 0.105, 0.46, C.piedra, { y: 0.105, rz: Math.PI / 2 }, 10);
      b.con("viga").cyl(0.018, 0.018, 0.6, "#7a5a3a", { y: 0.105, rz: Math.PI / 2 }, 5);
    }, { clave: "rodillo" });
  }
}

/**
 * Dónde van los adornos de cada casa (en sus coordenadas: la puerta mira a +z). Primero el suelo
 * (junto a la puerta y en el patio) y luego el terrado (Josué 2:6: el lino de Rahab en su terrado).
 */
type LugarAdorno = { x: number; z: number; ry: number; alto: 0 | 1 | 2 | 3 };
const LUGARES_ADORNO: LugarAdorno[][] = [
  // la tienda: a los dos lados
  [{ x: -1.6, z: -0.6, ry: -Math.PI / 2, alto: 0 }, { x: 1.6, z: -0.6, ry: Math.PI / 2, alto: 0 }],
  // la casa de adobe: junto a la puerta, bajo la ventana y en el terrado
  [{ x: -1.3, z: 1.95, ry: 0, alto: 0 }, { x: 0.6, z: 1.95, ry: 0, alto: 0 }, { x: -0.75, z: -0.6, ry: 0, alto: 1 }, { x: 0.75, z: -0.6, ry: 0, alto: 1 }],
  // la casa de piedra: en el patio y en el terrado
  [
    { x: -1.12, z: 2.2, ry: 0, alto: 0 }, { x: 0.62, z: 2.0, ry: 0, alto: 0 },
    { x: -0.85, z: -0.8, ry: 0, alto: 1 }, { x: 0.85, z: -0.8, ry: 0, alto: 1 }, { x: -0.85, z: 0.85, ry: 0, alto: 1 }, { x: 0.85, z: 0.85, ry: 0, alto: 1 },
  ],
  // con aposento alto (en la esquina de atrás del terrado) y uno más sobre su techo
  [
    { x: -1.12, z: 2.2, ry: 0, alto: 0 }, { x: 0.62, z: 2.0, ry: 0, alto: 0 },
    { x: 1.0, z: -1.05, ry: 0, alto: 1 }, { x: 1.0, z: 0.4, ry: 0, alto: 1 }, { x: -1.05, z: 1.05, ry: 0, alto: 1 }, { x: 0.12, z: 1.12, ry: 0, alto: 1 },
    { x: 1.05, z: 1.3, ry: 0, alto: 1 }, { x: -0.6, z: -0.7, ry: 0, alto: 2 },
  ],
];
/** Los árboles y lo grande van al suelo si hay lugar; lo demás, donde toque. */
const GRANDES = new Set(["higuera", "palmera", "parra", "telar", "toldo"]);

/** Reparte los adornos en los lugares de la casa: primero lo grande en el suelo, después lo demás donde quede. */
function repartirAdornos(nivel: number, ids: readonly string[], obras: ReadonlySet<string>): { id: string; l: LugarAdorno }[] {
  // con la torre (casa con aposento alto), el lugar de la esquina de atrás pasa a lo alto de la torre
  const lugares = LUGARES_ADORNO[nivel].map((l) => (nivel >= 3 && obras.has("torre") && l.alto === 1 && l.x === 1.0 && l.z === -1.05 ? { ...l, alto: 3 as const } : l));
  const suelo = lugares.filter((l) => l.alto === 0), arriba = lugares.filter((l) => l.alto > 0);
  const orden = [...ids.filter((id) => GRANDES.has(id)), ...ids.filter((id) => !GRANDES.has(id))], out: { id: string; l: LugarAdorno }[] = [];
  for (const id of orden.slice(0, lugares.length)) {
    const l = (GRANDES.has(id) ? suelo.shift() : arriba.shift()) ?? suelo.shift() ?? arriba.shift();
    if (l) out.push({ id, l });
  }
  return out;
}

/** El granero del terrado: dónde caben las tinajas y los sacos en cada casa (sin tocar los adornos, el aposento ni la torre). */
const GRANERO: Record<number, { tinajas: [number, number, number][]; sacos: [number, number, number][] }> = {
  1: { tinajas: [[0.58, 0.73, 1], [0.98, 0.75, 0.95], [0.78, 1.05, 1.05]], sacos: [[0.46, 1.15, 0.4], [1.1, 1.13, -0.3]] },
  2: { tinajas: [[-0.2, -0.02, 1], [0.2, 0, 0.95], [0, 0.3, 1.05]], sacos: [[-0.3, 0.4, 0.4], [0.32, 0.38, -0.3]] },
  3: { tinajas: [[1.3, -0.35, 1], [1.3, 0.02, 0.95], [0.95, -0.3, 1.05]], sacos: [[0.88, 0.04, 0.4]] },
};

/** Lo que ya tiene su lugar en el terrado. */
function ocupadoEnTerrado(nivel: number, obras: ReadonlySet<string>, adornos: { id: string; l: LugarAdorno }[]): Ocupa {
  const o: Ocupa = adornos.filter((a) => a.l.alto === 1).map((a) => alrededor(a.l.x, a.l.z, GRANDES.has(a.id) ? 0.62 : 0.42));
  if (obras.has("granero")) for (const [x, z] of [...GRANERO[nivel].tinajas, ...GRANERO[nivel].sacos]) o.push(alrededor(x, z, 0.24));
  if (nivel >= 3) {
    o.push([APOSENTO.x - APOSENTO.w / 2 - 0.1, APOSENTO.z - APOSENTO.d / 2 - 0.1, APOSENTO.x + APOSENTO.w / 2 + 0.12, APOSENTO.z + APOSENTO.d / 2 + 0.16]);
    if (obras.has("torre")) o.push([0.5, -1.6, 1.5, -0.55]);
  }
  return o;
}

// ---------------------------------------------------------------- la tienda
function tienda(p: Partes, c: Casa, az: Dado, obras: ReadonlySet<string>) {
  const { m, v, telas } = p;
  const [w, d, h] = CASA_MEDIDA[0];
  // de pelo de cabra (Cantares 1:5), a franjas, de tela con viento: la falda de atrás baja casi hasta el suelo y el frente queda
  // alzado como alero sobre dos varas; entre las varas la tela cuelga un poco
  const franjas = [az.de(TELAS_TIENDA), az.de(["#857059", "#927c61", "#7a6550"])];
  const alto = h + 0.1, alero = 0.45, fr = d / 2, frente = alto - 0.55;
  telas.toldo([0, (alto + alero) / 2, -fr / 2], [1, 0], w + 0.06, fr, franjas, 0.3, { caida: alto - alero, bajo: [0, -1], cuelga: 0.12, franja: (w + 0.06) / 5, capa: "cabra" });
  telas.toldo([0, (alto + frente) / 2, (fr + 0.45) / 2], [1, 0], w + 0.06, fr + 0.45, franjas, 0.5, { caida: alto - frente, bajo: [0, 1], cuelga: 0.1, franja: (w + 0.06) / 5, faldon: 0.12, capa: "cabra" });
  m.con("viga").cyl(0.04, 0.04, w + 0.34, "#6f5238", { y: alto + 0.015, rz: Math.PI / 2 }, 6); // la cumbrera
  for (const sg of [-1, 1]) {
    // los costados de atrás (tela que cuelga), las varas del frente y sus cuerdas con su estaca
    telas.pano([sg * (w / 2 + 0.01), 0.55, sg > 0 ? -fr : 0], [0, sg], fr, 0.55, franjas[0], "arriba", { viento: 0.15, capa: "cabra" });
    m.con("viga").cyl(0.032, 0.042, alto - 0.42, "#8a6640", { x: sg * (w / 2 - 0.08), y: (alto - 0.42) / 2, z: fr + 0.32 }, 6);
    m.con("paja").box(0.016, 0.016, 1.02, "#d3c19a", { x: sg * (w / 2 + 0.16), y: 0.62, z: fr + 0.62, rx: 0.86, ry: sg * 0.16 });
    m.con("viga").cyl(0.018, 0.03, 0.2, "#7a5a3a", { x: sg * (w / 2 + 0.24), y: 0.07, z: fr + 0.96, rx: -0.4 }, 5);
  }
  m.con("viga").cyl(0.04, 0.045, alto, "#7d5c3b", { y: alto / 2, z: 0 }, 6).con(null);
  // adentro, en la sombra: esteras, la cortina del fondo, los almohadones y la lámpara colgada
  m.con("paja").box(w - 0.2, 0.03, d - 0.3, "#a98b5c", { y: 0.02, z: -0.05 });
  m.con("cabra").box(w - 0.4, 0.75, 0.04, "#4a3b30", { y: 0.38, z: -d / 2 + 0.2 }).con(null);
  tapete(m, { x: 0.1, y: 0.034, z: -0.2 }, 1.7, 0.9, "alfombraB");
  for (let k = 0; k < 3; k++) almohadon(m, { x: -0.55 + k * 0.52, y: 0.05, z: -0.62, ry: az.entre(-0.3, 0.3) }, 0.38, [1.1, 0.85, 1.4][k]);
  m.con("metal").box(0.01, 0.5, 0.01, "#6d4a2a", { x: 0, y: alto - 0.3, z: 0.32 }).con(null);
  candil(m, v, { x: 0, y: alto - 0.58, z: 0.32, sx: 1.25, sy: 1.25, sz: 1.25 });
  // delante: el tapete de la entrada, el fogón con su olla y el cántaro
  tapete(m, { x: -0.05, y: 0.012, z: fr + 0.52 }, 1.25, 0.72, "alfombraA");
  fogon(m, v, { x: 0.98, z: fr + 1.02 });
  if (!obras.has("cisterna")) vasija(m, "cantaro", { x: -1.0, z: fr + 0.75, sx: 1.05, sy: 1.05, sz: 1.05 }, { suerte: az() });
  if (az.si(0.6)) poner(m, { x: -(w / 2 - 0.08), y: alto - 0.92, z: fr + 0.36 }, (b) => {
    // el odre colgado de la vara
    b.con("revoque").sphere(0.13, "#8a5f3d", { sy: 1.45, sz: 0.78 }, 8, 6);
    b.cone(0.045, 0.12, "#7c5436", { y: 0.2 }, 6);
    b.con("paja").torus(0.05, 0.01, "#d3c19a", { y: 0.17, rx: Math.PI / 2 }, 3, 7);
  }, { clave: "odre" });
  if (az.si(0.7)) cesta(m, { x: az.entre(-0.45, -0.2), z: fr + 1.06 }, az.de(["higos", "panes", "granadas"] as const));
  if (az.si(0.6)) lena(m, { x: w / 2 + 0.3, z: fr - 0.2, ry: Math.PI / 2 }, { filas: [3, 2, 1], largo: 0.52, r: 0.048 });
  if (az.si(0.45)) saco(m, { x: -w / 2 + 0.42, y: 0.03, z: -0.1 }, { abierto: az.si(0.4) });
}

/** El fogón: el anillo de piedras, los leños, las brasas y la olla sobre ellas (de noche, encendido). */
function fogon(m: GeoBuilder, v: GeoBuilder, t: { x: number; y?: number; z: number }) {
  brocal(m, { y: 0, ...t }, 0.25, 0.13, 8, 1, "#b7a88c", { grueso: 0.13, capa: "campo", desparejo: 0.5 });
  poner(m, t, (b) => {
    b.con("liso").add(new THREE.CircleGeometry(0.22, 9), "#33291f", { y: 0.02, rx: -Math.PI / 2 });
    for (let k = 0; k < 4; k++) b.con("corteza").cyl(0.026, 0.03, 0.34, k % 2 ? "#5b4632" : "#77593b", { y: 0.055, x: Math.cos(k * 1.6) * 0.06, z: Math.sin(k * 1.6) * 0.06, rx: Math.PI / 2 - 0.12, ry: k * 0.82 }, 5);
  }, { clave: "fogon" });
  vasija(m, "olla", { x: t.x, y: (t.y ?? 0) + 0.1, z: t.z, sx: 0.9, sy: 0.9, sz: 0.9 }, { color: "#8c5236", suerte: 0.1, franja: null });
  for (let k = 0; k < 5; k++) llama(v, new THREE.Vector3(t.x + Math.cos(k * 1.26) * 0.15, (t.y ?? 0) + 0.1, t.z + Math.sin(k * 1.26) * 0.15), 1.3 - (k % 2) * 0.4);
}

// ---------------------------------------------------------------- la de adobe
function casaDeAdobe(p: Partes, c: Casa, az: Dado, obras: ReadonlySet<string>, ocupaPiso: Ocupa) {
  const { m, v } = p, { lado } = c;
  const [w, d, h] = CASA_MEDIDA[1], techo = h + 0.14, fr = d / 2;
  const muro = az.tono(az.de(ADOBES), 0.03), madera = az.de(MADERAS), barro = muro.clone().multiplyScalar(1.05);
  const l = new Lienzo(), caras = carasDeCaja(0, 0, 0, w, d, 0.15);
  const du = w * 0.32, xF = (u: number) => -w / 2 + u, xP = xF(du), xV = xF(w * 0.76), vV = h * 0.62;
  const puerta: Hueco = { u0: du - 0.375, u1: du + 0.375, v0: 0, v1: PUERTA_ALTO };
  // las ventanas: la del frente, una chica en cada costado y, a veces, otra atrás
  const zL = 0.5, vL = h * 0.66, chica = 0.17, atras = az.si(0.5);
  const lateral = (u: number): Hueco => ({ u0: u - chica, u1: u + chica, v0: vL - chica, v1: vL + chica });
  const huecos: Hueco[][] = [
    [puerta, { u0: w * 0.76 - 0.225, u1: w * 0.76 + 0.225, v0: vV - 0.21, v1: vV + 0.21 }],
    [lateral(fr - zL)], atras ? [lateral(w * 0.36)] : [], [lateral(fr + zL)],
  ];
  const manchas = manchasDeCaja(caras, { v0: 0, v1: h + 0.3, azar: az, fuerza: 1.5 });
  // en un costado o atrás, a veces, un pedazo de revoque caído
  const parches: Hueco[][] = [[], [], [], []];
  if (az.si(0.65)) {
    const i = az.de([1, 2, 3]), L = caras[i].largo, pw = az.entre(0.4, 0.7), ph = az.entre(0.24, 0.46), pu = 0.35 + az() * (L - 0.7 - pw), pv = az.entre(0.42, 0.7);
    parches[i].push({ u0: pu, u1: pu + pw, v0: pv, v1: pv + ph });
  }
  const zocalo = new THREE.Color("#c3b190");
  caras.forEach((cara, i) => {
    revoque(l, cara, { v0: 0.22, v1: h + REMATE.desde + 0.02, color: muro, azar: az, huecos: huecos[i], parches: parches[i], grueso: GRUESO, caida: 0.022, paso: 0.52, ondula: 0.034, tonoPunto: manchas[i] });
    // el zócalo de piedras de campo, que sale un poco
    revoque(l, cara, { v0: 0, v1: 0.22, color: zocalo, azar: az, huecos: i === 0 ? [{ ...puerta, u0: puerta.u0 - 0.1, u1: puerta.u1 + 0.1 }] : [], capa: "campo", sale: 0.035, grueso: 0, paso: 0.6, tonoPunto: manchas[i] });
  });
  pretilPorDentro(l, w, d, techo, h + REMATE.desde + 0.03, 0.24, muro, "revoque");
  m.raw(l.geometria());
  // la escalera de mano sube por el costado que se ve, y ahí el remate deja un claro
  const zE = -0.72;
  remate(m, 0, 0, w, d, h + REMATE.desde, barro, { capa: "revoque", largo: 1.15, hueco: { lado, z: zE, ancho: 0.56 } });
  escaleraDeMano(m, { x: lado * (w / 2 - 0.02), z: zE, ry: (lado * Math.PI) / 2 }, h + 0.72, 0.46, 0.4);
  terradoDeCasa(m, w, d, techo, 0.24, az);
  // la puerta entreabierta bajo su dintel, con el umbral de losa y unas piedras hasta la calle
  puertaAbierta(m, v, xP, 0, fr, 0.75, PUERTA_ALTO, madera, { labrada: obras.has("puerta") });
  const labrado = obras.has("puerta");
  marco(m, { x: xP, y: 0, z: fr }, 0.75, 0, PUERTA_ALTO, labrado ? "#8a4f2c" : az.si(0.5) ? "#d9c39c" : "#8d6844", { jamba: labrado ? 0.11 : 0.085, dintel: labrado ? 0.2 : 0.17, vuelo: 0.14, capa: labrado ? "cedro" : az.si(0.5) ? "sillar" : "viga" });
  bloque(m, 0.98, 0.08, 0.36, "#d4c4a2", { x: xP, y: 0.04, z: fr + 0.17 }, 0.022, "sillar");
  if (!obras.has("cerco")) for (let k = 0; k < 3; k++) piedraDePaso(m, xP + (k % 2 ? 0.12 : -0.1), fr + 0.58 + k * 0.38, 0.19 + az() * 0.05, az);
  // las ventanas: dintel y alféizar de madera; la del frente, a veces con su contraventana abierta
  ventanaDeCasa(m, v, { x: xV, y: vV, z: fr - 0.1 }, 0.45, 0.42, { postigo: false, cortina: az.de(["#efe3ca", "#d9b98a", "#c7a59a"]) });
  marco(m, { x: xV, y: 0, z: fr }, 0.45, vV - 0.21, vV + 0.21, "#8d6844", { jamba: 0, dintel: 0.09, alfeizar: 0.06, capa: "viga", vuelo: 0.1 });
  if (az.si(0.5)) for (let k = 0; k < 2; k++) m.con("cedro").box(0.115, 0.42, 0.026, k ? "#966840" : "#a37248", { x: xV + 0.29 + k * 0.105, y: vV, z: fr + 0.045 + k * 0.03, ry: -0.3 }).con(null);
  const deLado = (s: 1 | -1, z: number) => {
    ventanaDeCasa(m, v, { x: s * (w / 2 - 0.1), y: vL, z, ry: (s * Math.PI) / 2 }, 2 * chica, 2 * chica, { cortina: null, chica: true });
    marco(m, { x: s * (w / 2), y: 0, z, ry: (s * Math.PI) / 2 }, 2 * chica, vL - chica, vL + chica, "#8d6844", { jamba: 0, dintel: 0.08, alfeizar: 0.05, capa: "viga", vuelo: 0.08, chico: true });
  };
  deLado(1, zL);
  deLado(-1, zL);
  if (atras) {
    ventanaDeCasa(m, v, { x: w / 2 - w * 0.36, y: vL, z: -fr + 0.1, ry: Math.PI }, 2 * chica, 2 * chica, { cortina: null, chica: true });
    marco(m, { x: w / 2 - w * 0.36, y: 0, z: -fr, ry: Math.PI }, 2 * chica, vL - chica, vL + chica, "#8d6844", { jamba: 0, dintel: 0.08, alfeizar: 0.05, capa: "viga", vuelo: 0.08, chico: true });
  }
  // las puntas de las vigas del techo, adelante y atrás, y el desagüe de barro
  const nV = 6;
  for (const s of [1, -1])
    for (let k = 0; k < nV; k++) m.con("viga").cyl(0.05, 0.054, 0.2, k % 2 ? "#8b6a48" : "#7c5c3d", { x: -w / 2 + 0.34 + ((w - 0.68) * k) / (nV - 1), y: h + 0.1, z: s * (fr + 0.05), rx: Math.PI / 2 }, 6).con(null);
  m.con("barro").cyl(0.05, 0.05, 0.36, "#b86f47", { x: -lado * (w / 2 + 0.12), y: h + 0.12, z: -0.5, rz: Math.PI / 2 - lado * 0.12 }, 7, true).con(null);
  // un tapete a airear sobre el pretil: en el costado que se ve o en el frente
  if (az.si(0.75)) {
    const capa = az.de(["alfombraA", "alfombraB", "cobertor"] as const), y = h + REMATE.desde + REMATE.alto + 0.006;
    if (az.si(0.6)) tapeteEnPretil(m, { x: lado * (w / 2 + REMATE.vuelo), y, z: zL + 0.28, ry: (lado * Math.PI) / 2 }, { ancho: 0.8, cae: 0.6, lomo: REMATE.ancho, capa });
    else tapeteEnPretil(m, { x: az.entre(-0.1, 0.5), y, z: fr + REMATE.vuelo }, { ancho: 0.8, cae: 0.6, lomo: REMATE.ancho, capa });
  }
  // junto a la puerta: la lámpara, las tinajas en la esquina, una maceta y lo de cada día
  if (!obras.has("lamparas")) lamparaDePared(m, v, { x: xP + 0.62, y: 1.36, z: fr + 0.004 });
  if (!obras.has("cisterna")) {
    vasija(m, "cantaro", { x: 1.3, z: fr + 0.27, sx: 1.12, sy: 1.12, sz: 1.12 }, { suerte: az() });
    if (az.si(0.6)) vasija(m, "olla", { x: 1.02, z: fr + 0.34, sx: 1.1, sy: 1.1, sz: 1.1 }, { suerte: az() });
  }
  const cabe = (x: number, z: number, r: number) => {
    const q = alrededor(x, z, r);
    if (choca(q, ocupaPiso)) return false;
    ocupaPiso.push(q);
    return true;
  };
  if (cabe(-1.2, fr + 0.27, 0.2)) maceta(m, { x: -1.2, z: fr + 0.27, sx: 1.05, sy: 1.05, sz: 1.05 }, { planta: az.de(["flores", "flores", "hierbas"] as const) });
  if (az.si(0.6) && cabe(0.42, fr + 0.26, 0.2)) cesta(m, { x: 0.42, z: fr + 0.26 }, az.de(["higos", "aceitunas", "granadas", "panes"] as const));
  if (az.si(0.55)) lena(m, { x: lado * (w / 2 + 0.17), z: zL + 0.1, ry: Math.PI / 2 }, { filas: [3, 2, 1], largo: 0.62, r: 0.052 });
  else if (az.si(0.6)) for (let k = 0; k < 2; k++) vasija(m, k ? "cantaro" : "anfora", { x: lado * (w / 2 + 0.2), z: 0.3 + k * 0.42 }, { suerte: az() });
}

/** Una losa suelta en la tierra, para pisar. */
function piedraDePaso(m: GeoBuilder, x: number, z: number, r: number, az: Dado) {
  m.con("sillar").cyl(r * 0.92, r, 0.05, az.tono("#cdbd9c", 0.06), { x, y: 0.02, z, ry: az() * 3, sz: 0.8 }, 7).con(null);
}

// ---------------------------------------------------------------- la de piedra
function casaDePiedra(p: Partes, c: Casa, az: Dado, obras: ReadonlySet<string>, ocupaPiso: Ocupa) {
  const { m, v } = p, { lado, nivel } = c;
  const [w, d, h] = CASA_MEDIDA[nivel], techo = h + 0.14, fr = d / 2;
  const muro = az.tono(az.de(PIEDRAS), 0.025), madera = az.de(MADERAS);
  // lo labrado (los marcos, el remate, los bancos): más claro que el muro
  const claro = muro.clone().lerp(new THREE.Color("#d9c4a2"), 0.45);
  const l = new Lienzo(), caras = carasDeCaja(0, 0, 0, w, d, 0.09);
  const du = w * 0.32, xF = (u: number) => -w / 2 + u, xP = xF(du), xV = xF(w * 0.76), vV = h * 0.6;
  const puerta: Hueco = { u0: du - 0.375, u1: du + 0.375, v0: 0, v1: PUERTA_ALTO };
  const zL = 0.55, vL = h * 0.68, chica = 0.18;
  const lateral = (u: number): Hueco => ({ u0: u - chica, u1: u + chica, v0: vL - chica, v1: vL + chica });
  const huecos: Hueco[][] = [
    [puerta, { u0: w * 0.76 - 0.25, u1: w * 0.76 + 0.25, v0: vV - 0.26, v1: vV + 0.26 }],
    [lateral(fr - zL), lateral(fr + 0.75)], [lateral(w * 0.5)], [lateral(fr + zL), lateral(fr - 0.75)],
  ];
  const manchas = manchasDeCaja(caras, { v0: 0, v1: h + 0.3, azar: az, fuerza: 1.0 });
  // el muro pintado da la vuelta a la casa sin cortarse en las esquinas; abajo, una hilada de piedras grandes que sale
  const vuelta = 2 * (w + d), pinta = az();
  let desde = 0;
  caras.forEach((cara, i) => {
    revoque(l, cara, { v0: 0.3, v1: h + REMATE.desde + 0.02, color: muro, azar: az, huecos: huecos[i], grueso: GRUESO, paso: 0.62, tonoPunto: manchas[i], capa: "muro", sigue: { desde, vuelta, suerte: pinta } });
    desde += cara.largo;
    sillares(l, cara, {
      hiladas: [[0, 0.33]], color: claro.clone().multiplyScalar(0.94), azar: az, huecos: i === 0 ? [{ ...puerta, u0: puerta.u0 - 0.17, u1: puerta.u1 + 0.17 }] : [], esquinas: { cara: i, largo: 0.78, corto: 0.46 },
      largos: [0.6, 1.05], sale: 0.045, hondo: 0.05, bisel: 0.035, junta: 0.014, bulto: 0.17, tonoPunto: manchas[i],
    });
  });
  pretilPorDentro(l, w, d, techo, h + REMATE.desde + 0.03, 0.24, muro, "muro");
  m.raw(l.geometria());
  remate(m, 0, 0, w, d, h + REMATE.desde, claro, { capa: "sillar", largo: 1.0, vuelo: 0.1, ancho: 0.38 });
  terradoDeCasa(m, w, d, techo, 0.24, az);
  // la puerta y la ventana grande, con sus marcos de piedra
  puertaAbierta(m, v, xP, 0, fr, 0.75, PUERTA_ALTO, madera, { labrada: obras.has("puerta") });
  marco(m, { x: xP, y: 0, z: fr }, 0.75, 0, PUERTA_ALTO, claro, { jamba: 0.16, dintel: 0.24, vuelo: 0.07, sale: 0.06 });
  if (obras.has("puerta")) m.con("friso").box(1.02, 0.17, 0.02, claro, { x: xP, y: PUERTA_ALTO + 0.12, z: fr + 0.078 }).con(null);
  bloque(m, 1.16, 0.09, 0.4, claro.clone().multiplyScalar(0.96), { x: xP, y: 0.045, z: fr + 0.2 }, 0.025);
  ventanaDeCasa(m, v, { x: xV, y: vV, z: fr - 0.1 }, 0.5, 0.52, { celosia: false, cortina: az.de(["#f0e5cf", "#e3c79a", "#cfa79a"]) });
  cortinaDerecha(m, xV, vV, fr - 0.1, az);
  marco(m, { x: xV, y: 0, z: fr }, 0.5, vV - 0.26, vV + 0.26, claro, { jamba: 0.1, dintel: 0.13, alfeizar: 0.09, vuelo: 0.05, sale: 0.05 });
  const deLado = (s: 1 | -1, z: number) => {
    ventanaDeCasa(m, v, { x: s * (w / 2 - 0.1), y: vL, z, ry: (s * Math.PI) / 2 }, 2 * chica, 2 * chica, { cortina: null, chica: true });
    marco(m, { x: s * (w / 2), y: 0, z, ry: (s * Math.PI) / 2 }, 2 * chica, vL - chica, vL + chica, claro, { jamba: 0.06, dintel: 0.1, alfeizar: 0.07, vuelo: 0.04, sale: 0.035, chico: true });
  };
  for (const s of [1, -1] as const) for (const z of [zL, -0.75]) deLado(s, z);
  ventanaDeCasa(m, v, { x: 0, y: vL, z: -fr + 0.1, ry: Math.PI }, 2 * chica, 2 * chica, { cortina: null, chica: true });
  marco(m, { x: 0, y: 0, z: -fr, ry: Math.PI }, 2 * chica, vL - chica, vL + chica, claro, { jamba: 0.06, dintel: 0.1, alfeizar: 0.07, vuelo: 0.04, sale: 0.035, chico: true });
  // los desagües de piedra, atrás
  for (const x of [-0.95, 0.95]) bloque(m, 0.13, 0.1, 0.3, claro, { x, y: h + 0.16, z: -fr - 0.1 }, 0.02);
  if (az.si(0.7)) {
    const capa = az.de(["alfombraA", "alfombraB", "cobertor", "tapiz"] as const), y = h + REMATE.desde + REMATE.alto + 0.006;
    if (nivel < 3 && az.si(0.6)) tapeteEnPretil(m, { x: lado * (w / 2 + 0.1), y, z: 0.55, ry: (lado * Math.PI) / 2 }, { ancho: 0.86, cae: 0.62, lomo: 0.38, capa });
    else tapeteEnPretil(m, { x: az.entre(-0.2, 0.7), y, z: fr + 0.1 }, { ancho: 0.86, cae: 0.62, lomo: 0.38, capa });
  }
  patio(p, c, az, obras, ocupaPiso, claro, muro);
  if (!obras.has("lamparas")) for (const s of obras.has("portico") ? [1] : [-1, 1]) lamparaDePared(m, v, { x: xP + s * 0.7, y: 1.42, z: fr + 0.004 });
  if (nivel === 2 && !choca([-0.2, 0, 0.5, 0.6], ocupadoEnTerrado(2, obras, []))) trampilla(m, 0.15, techo, 0.3);
  if (nivel >= 3) aposentoAlto(p, c, az, muro, claro);
}

/** La otra mitad de la cortina de la ventana grande, recogida a la derecha. */
function cortinaDerecha(m: GeoBuilder, x: number, y: number, z: number, az: Dado) {
  const color = az.de(["#f0e5cf", "#e8d3ae"]);
  for (let k = 0; k < 3; k++) m.con("lana").cyl(0.022, 0.032 + k * 0.004, 0.46, tono(color, k % 2 ? 0.86 : 1), { x: x + 0.2 - k * 0.038, y, z: z - 0.06, sz: 0.5 }, 5, true).con(null);
}

/** La trampilla para bajar del terrado: el hueco con su marco y la tapa abierta. */
function trampilla(m: GeoBuilder, x: number, y: number, z: number) {
  poner(m, { x, y, z }, (b) => {
    b.con("liso").box(0.5, 0.012, 0.44, "#2a2018", { y: 0.004 });
    for (const s of [-1, 1]) {
      b.con("viga").box(0.62, 0.06, 0.06, "#8a6640", { y: 0.03, z: s * 0.245 });
      b.box(0.06, 0.06, 0.44, "#8a6640", { x: s * 0.28, y: 0.03 });
    }
    for (let k = 0; k < 3; k++) b.con("cedro").box(0.145, 0.44, 0.03, tono("#a06d42", 0.9 + k * 0.08), { x: -0.16 + k * 0.16, y: 0.23, z: -0.33, rx: -0.38 });
  }, { cantos: 0, clave: "trampilla" });
}

/** El patio de la casa de piedra: el muro bajo con sus lajas, el piso de losas, la higuera y la vid (Miqueas 4:4). */
function patio(p: Partes, c: Casa, az: Dado, obras: ReadonlySet<string>, ocupa: Ocupa, claro: THREE.Color, muro: THREE.Color) {
  const { m, frutos } = p;
  const [w, d] = CASA_MEDIDA[c.nivel], fr = d / 2, z1 = fr + 1.15, xM = w / 2 - 0.05, ab = xM + 0.05 - w * 0.34 + 0.05;
  const alto = MURO_PATIO - 0.08, tM = muro.clone().multiplyScalar(0.98);
  // el piso de losas, del muro de la casa a la calle
  const losa = az.tono(az.de(["#c4a882", "#bd9d80", "#b3a48c"]), 0.04);
  const orilla = (x: number, z: number) => 1 - 0.2 * (1 - suave(0, 0.3, Math.min(x + xM, xM - x, z - fr)));
  m.raw(pisoConTono(-xM, fr, xM, z1, () => losa, 0.045, 0.6, orilla), "losas");
  m.raw(pisoConTono(-ab + 0.04, z1, ab - 0.04, z1 + 0.28, () => losa, 0.045, 0.6), "losas");
  for (const s of [-1, 1]) {
    bloque(m, 0.2, alto, z1 - fr + 0.08, tM, { x: s * xM, y: alto / 2, z: (fr + z1) / 2 }, 0.03, "muro");
    bloque(m, xM + 0.1 - ab, alto, 0.2, tM, { x: (s * (ab + xM + 0.1)) / 2, y: alto / 2, z: z1 }, 0.03, "muro");
    albardilla(m, s * xM, fr + 0.02, s * xM, z1 - 0.14, alto, 0.29, 0.085, claro, { largo: 0.72, redondo: 0.026 });
    // (con el huerto ensanchado o el portón, el frente lleva sus surcos o sus piedras encima)
    albardilla(m, s * (ab - 0.03), z1, s * (xM + 0.15), z1, alto, 0.3, 0.085, claro, { largo: 0.7, redondo: 0.026 });
  }
  // la higuera en su alcorque de piedras, del lado contrario a la puerta, con sus higos
  const xA = w / 2 - 0.52, zA = fr + 0.66;
  arbol(m, { x: xA, z: zA, y: 0.03 }, { hojas: "higuera", alto: 1.18, copa: 0.62, tinte: az.de(["#5f7f3a", "#688544", "#577636"]) });
  for (let k = 0; k < 6; k++) bolitas(frutos, [[xA + az.entre(-0.42, 0.42), 1.3 + az() * 0.4, zA + az.entre(-0.42, 0.42)]], 0.042, "#6b3a5a");
  if (!obras.has("cisterna") && !obras.has("fuente")) brocal(m, { x: xA, y: 0.03, z: zA }, 0.24, 0.1, 8, 1, claro, { grueso: 0.1, desparejo: 0.3 });
  m.con("surco").add(new THREE.CircleGeometry(0.22, 9), "#6a4c30", { x: xA, y: 0.07, z: zA, rx: -Math.PI / 2 }).con(null);
  // la vid que sube por el muro y por la esquina de la casa, con sus racimos
  const xV = -xM;
  for (let k = 0; k < 5; k++) m.hojas("parra", 0.2, az.de(["#5f7f3a", "#6f9a48", "#5f7f3a"]), { x: xV + 0.02, y: MURO_PATIO + 0.04 + (k < 2 ? (2 - k) * 0.28 : 0), z: fr + 0.12 + k * 0.21 }, 5);
  for (let k = 0; k < 3; k++) racimoDeUvas(frutos, [xV + 0.17, MURO_PATIO - 0.04, fr + 0.4 + k * 0.24], 0.8);
  const cabe = (x: number, z: number, r: number) => {
    const q = alrededor(x, z, r);
    if (choca(q, ocupa)) return false;
    ocupa.push(q);
    return true;
  };
  // lo de cada día: el banco bajo la ventana, las tinajas junto al muro y las macetas
  if (cabe(0.42, fr + 0.26, 0.3)) {
    bancoDePiedra(m, { x: 0.42, y: 0.03, z: fr + 0.3 }, 0.86, claro);
    if (az.si(0.6)) almohadon(m, { x: 0.3 + az() * 0.2, y: 0.5, z: fr + 0.29, ry: 0.2 }, 0.3);
  }
  if (!obras.has("cisterna")) {
    vasija(m, "cantaro", { x: 1.33, y: 0.03, z: fr + 0.24 }, { suerte: az() });
    if (az.si(0.65)) vasija(m, "olla", { x: 1.06, y: 0.03, z: fr + 0.2 }, { suerte: az() });
  }
  if (cabe(-1.3, fr + 0.28, 0.18)) maceta(m, { x: -1.28, y: 0.03, z: fr + 0.27 }, { planta: az.de(["flores", "flores", "arbusto"] as const) });
  if (!obras.has("ensanchar")) for (const s of [-1, 1]) if (az.si(0.75)) maceta(m, { x: s * (ab + 0.22), y: MURO_PATIO + 0.01, z: z1, sx: 0.72, sy: 0.72, sz: 0.72 }, { planta: az.de(["flores", "hierbas"] as const) });
  if (az.si(0.5) && cabe(-0.05, fr + 0.92, 0.2)) cesta(m, { x: 0.78, y: 0.03, z: z1 - 0.28 }, az.de(["higos", "granadas", "aceitunas"] as const));
}

/**
 * El aposento alto sobre el terrado (2 Reyes 4:10: «pongamos allí cama, mesa, silla y candelero»): dos muros enteros y dos lados
 * abiertos, el del frente y el que mira a la cámara, con sus pilares; adentro, la cama, la mesita y la lámpara.
 */
function aposentoAlto(p: Partes, c: Casa, az: Dado, muro: THREE.Color, claro: THREE.Color) {
  const { m, v } = p, [, , h] = CASA_MEDIDA[c.nivel], s = c.lado;
  const { w: aw, d: ad, h: ah, x: ax, z: az0 } = APOSENTO, y = h + 0.14, g = 0.17, pilar = 0.27;
  const xl = ax + s * (aw / 2 - g / 2), xc = ax - s * (aw / 2 - g / 2), zf = az0 + ad / 2 - g / 2, zt = az0 - ad / 2 + g / 2;
  const t = muro.clone().multiplyScalar(1.01), baja = 0.46, viga = 0.24;
  // los dos muros enteros
  bloque(m, aw, ah, g, t, { x: ax, y: y + ah / 2, z: zt }, 0.035, "muro");
  bloque(m, g, ah, ad - g, t, { x: xc, y: y + ah / 2, z: az0 + g / 2 }, 0.035, "muro");
  // los pilares, los antepechos con su laja y el dintel que los une
  const pil: [number, number][] = [[xl - (s * (pilar - g)) / 2, zf - (pilar - g) / 2], [xl - (s * (pilar - g)) / 2, zt + 0.02], [xc + (s * (pilar - g)) / 2, zf - (pilar - g) / 2]];
  for (const [x, z] of pil) bloque(m, pilar, ah, pilar, claro, { x, y: y + ah / 2, z }, 0.03, "sillar");
  const largoF = aw - 0.62 - pilar; // en el frente queda el paso para entrar
  bloque(m, largoF, baja, g, t, { x: xl - s * (largoF / 2 + 0.02), y: y + baja / 2, z: zf }, 0.03, "muro");
  bloque(m, largoF + 0.06, 0.07, g + 0.1, claro, { x: xl - s * (largoF / 2 + 0.02), y: y + baja + 0.03, z: zf }, 0.022);
  bloque(m, g, baja, ad - pilar, t, { x: xl, y: y + baja / 2, z: az0 }, 0.03, "muro");
  bloque(m, g + 0.1, 0.07, ad - pilar - 0.05, claro, { x: xl, y: y + baja + 0.03, z: az0 }, 0.022);
  bloque(m, aw - 0.02, viga, g + 0.03, claro, { x: ax, y: y + ah - viga / 2, z: zf }, 0.03);
  bloque(m, g + 0.03, viga, ad - 0.06, claro, { x: xl, y: y + ah - viga / 2, z: az0 }, 0.03);
  // el techo: las lajas gruesas y encima el barro apisonado (ahí va un adorno)
  remate(m, ax, az0, aw, ad, y + ah - 0.02, claro, { capa: "sillar", largo: 0.8, alto: 0.16, ancho: 0.34, vuelo: 0.1 });
  terradoDeCasa(m, aw, ad, y + ah + 0.1, 0.2, az, ax, az0);
  // adentro: las paredes revocadas y claras, con la luz de la lámpara
  const l = new Lienzo(), luz = new Lienzo(), foco: V3 = [ax - s * 0.42, y + 0.86, zt + 0.35];
  const xi = xc + (s * g) / 2 + s * 0.004, zi = zt + g / 2 + 0.004, x0 = Math.min(xi, xl), x1 = Math.max(xi, xl);
  const fondo: Cara = { o: [x0, y, zi], u: [1, 0], largo: x1 - x0 }, costado: Cara = s > 0 ? { o: [xi, y, zf], u: [0, -1], largo: zf - zi } : { o: [xi, y, zi], u: [0, 1], largo: zf - zi };
  const pared = new THREE.Color("#ecd6b0"), calida = new THREE.Color("#ffcb80");
  for (const k of [fondo, costado]) {
    l.pintar("revoque", k, 0.4);
    const nu = 4, nv = 3, A = ah - 0.04;
    for (let i = 0; i < nu; i++)
      for (let j = 0; j < nv; j++) {
        const e = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => enCara(k, (k.largo * a) / nu, (A * b) / nv, 0));
        const br = e.map((q) => Math.exp(-((q[0] - foco[0]) ** 2 + (q[1] - foco[1]) ** 2 + (q[2] - foco[2]) ** 2) / 0.55));
        const col = br.map((b) => pared.clone().lerp(calida, b * 0.6).multiplyScalar(0.92 + b * 0.65)), noc = br.map((b) => new THREE.Color("#ffab52").multiplyScalar(0.07 + b * 0.75));
        l.quad(e[0], e[1], e[2], e[3], col[0], col[1], col[2], col[3], normalEn(k, 0));
        const n = normalEn(k, 0), f = e.map((q): V3 => [q[0] + n[0] * 0.006, q[1], q[2] + n[2] * 0.006]);
        luz.quad(f[0], f[1], f[2], f[3], noc[0], noc[1], noc[2], noc[3], n);
      }
  }
  m.raw(l.geometria());
  v.raw(luz.geometria());
  // la cama con su cobertor, la mesa con la jarra y el candelero, y el tapete
  tapete(m, { x: ax + s * 0.25, y: y + 0.01, z: az0 + 0.32 }, 0.95, 0.62, "alfombraB");
  poner(m, { x: ax - s * 0.12, y, z: zt + 0.42 }, (b) => {
    b.con("cedro").box(1.15, 0.1, 0.5, "#8f5e3a", { y: 0.2 });
    for (const a of [-1, 1]) for (const q of [-1, 1]) b.con("viga").cyl(0.026, 0.03, 0.2, "#7a5434", { x: a * 0.52, y: 0.1, z: q * 0.2 }, 5);
    b.con("lana").box(1.12, 0.1, 0.47, "#efe5d0", { y: 0.29 });
    b.con("cobertor").box(0.78, 0.06, 0.52, "#b8a49b", { x: 0.15, y: 0.335 });
  }, { cantos: 0.028, clave: "cama-del-aposento" });
  almohadon(m, { x: ax - s * 0.12 - 0.42, y: y + 0.33, z: zt + 0.42 }, 0.3);
  poner(m, { x: xc + s * 0.38, y, z: zf - 0.42 }, (b) => {
    b.con("cedro").box(0.4, 0.045, 0.36, "#a9754a", { y: 0.36 });
    for (const a of [-1, 1]) for (const q of [-1, 1]) b.con("viga").box(0.035, 0.34, 0.035, "#7d5736", { x: a * 0.16, y: 0.17, z: q * 0.14 });
  }, { cantos: 0.012, clave: "mesa-del-aposento" });
  candil(m, v, { x: xc + s * 0.3, y: y + 0.385, z: zf - 0.44 });
  vasija(m, "jarra", { x: xc + s * 0.45, y: y + 0.385, z: zf - 0.38, sx: 0.85, sy: 0.85, sz: 0.85 }, { suerte: 0.8 });
  // la lámpara colgada del dintel
  m.con("metal").box(0.01, 0.34, 0.01, "#6d4a2a", { x: ax + s * 0.2, y: y + ah - viga - 0.1, z: zf - 0.02 }).con(null);
  candil(m, v, { x: ax + s * 0.2, y: y + ah - viga - 0.31, z: zf - 0.02, sx: 1.15, sy: 1.15, sz: 1.15 });
}

// ---------------------------------------------------------------- las obras de la casa
/**
 * Las obras de la casa (shared/obras.ts), en sus coordenadas (la puerta mira a +z). Cada una tiene su lugar según la
 * casa (tienda, adobe, piedra con patio o aposento alto), medido para no chocar con lo que ya tiene: la cisterna toma
 * el lugar de la tinaja, el horno y el huerto nuevo van al frente del patio, el granero y la torre al terrado.
 */
function obrasDeCasa(p: Partes, c: Casa, az: Dado, obras: ReadonlySet<string>) {
  const { m, v, telas, frutos } = p, { nivel } = c;
  const [w, d, h] = CASA_MEDIDA[nivel], fr = d / 2, techo = h + 0.14, esTienda = nivel === 0, conPatio = nivel >= 2;
  const puertaX = esTienda ? 0 : -w * 0.18, pz1 = fr + 1.15, claro = new THREE.Color("#cdb693");
  /** Una hoja de portón con su bisagra en (hx, hz), abierta hacia la calle `a` radianes; `s` dice de qué lado está. */
  const hoja = (hx: number, hz: number, s: number, largo: number, alto: number, a: number) => {
    const dx = -s * Math.cos(a), dz = Math.sin(a), n = 3;
    poner(m, { x: hx + (dx * largo) / 2, y: 0.05, z: hz + (dz * largo) / 2, ry: Math.atan2(-dz, dx) }, (b) => {
      for (let k = 0; k < n; k++) b.con("cedro").box(largo / n - 0.012, alto, 0.04, tono("#a06d42", 0.9 + k * 0.07), { x: -largo / 2 + ((k + 0.5) * largo) / n, y: alto / 2 });
      for (const q of [0.24, 0.76]) b.con("viga").box(largo * 0.96, 0.07, 0.035, "#7d5736", { y: alto * q, z: 0.034 });
    }, { cantos: 0, clave: `porton:${largo}:${alto}` });
  };

  // ------------------------------------------------ el cerco de piedra con su portón
  if (obras.has("cerco")) {
    if (!conPatio) {
      const z = 2.96, x0 = 1.7, hueco = 0.46, alto = 0.36;
      for (const s of [-1, 1]) {
        bloque(m, x0 - hueco + 0.09, alto, 0.19, "#d3c4a2", { x: s * (hueco + (x0 - hueco) / 2 + 0.045), y: alto / 2, z }, 0.03, "muro");
        bloque(m, 0.19, alto, z - fr - 0.05, "#d3c4a2", { x: s * x0, y: alto / 2, z: (z + fr + 0.05) / 2 }, 0.03, "muro");
        albardilla(m, s * hueco, z, s * (x0 + 0.14), z, alto, 0.27, 0.075, claro, { largo: 0.45, redondo: 0.022 });
        albardilla(m, s * x0, fr + 0.08, s * x0, z - 0.14, alto, 0.27, 0.075, claro, { largo: 0.5, redondo: 0.022 });
        m.con("viga").cyl(0.055, 0.062, alto + 0.38, "#7d5a3b", { x: s * hueco, y: (alto + 0.38) / 2, z }, 7).con(null);
        hoja(s * hueco, z + 0.06, s, hueco - 0.05, 0.6, 1.05);
      }
    } else {
      // la casa con patio ya tiene su muro: los dos pilares de la entrada y el portón de madera
      for (const s of [-1, 1]) {
        bloque(m, 0.22, 1.0, 0.24, claro, { x: s * 0.62, y: 0.5, z: pz1 }, 0.03);
        bloque(m, 0.29, 0.09, 0.31, claro, { x: s * 0.62, y: 1.04, z: pz1 }, 0.025);
        hoja(s * 0.54, pz1 + 0.09, s, 0.5, 0.8, 1.15);
      }
    }
  }

  // ------------------------------------------------ ensanchar el huerto: surcos con estacas y cuerdas (Isaías 54:2)
  if (obras.has("ensanchar")) {
    const surcos = (x0: number, x1: number, z0: number, z1: number, y = 0) => {
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dos = z1 - z0 > 0.3;
      if (y) {
        // sobre el muro del patio, una jardinera de tablas
        for (const s of [-1, 1]) bloque(m, x1 - x0 + 0.04, 0.15, 0.03, "#a8774c", { x: cx, y: y + 0.075, z: cz + s * (z1 - z0) * 0.55 }, 0.008, "cedro");
      } else for (const s of [-1, 1]) albardilla(m, x0 - 0.05, cz + s * ((z1 - z0) / 2 + 0.03), x1 + 0.05, cz + s * ((z1 - z0) / 2 + 0.03), 0, 0.09, 0.13, "#cbb994", { largo: 0.24, redondo: 0.025, capa: "campo", desparejo: 2 });
      m.con("surco").box(x1 - x0, 0.1, z1 - z0, "#7a593a", { x: cx, y: y + 0.06, z: cz }).con(null);
      const n = Math.max(2, Math.round((x1 - x0) / 0.2));
      for (let k = 0; k < n; k++)
        for (const zz of dos ? [z0 + (z1 - z0) * 0.3, z0 + (z1 - z0) * 0.72] : [cz]) m.follaje.mata(az.de(["hierbas", "arbusto", "hierbas", "flores"] as const), [x0 + (k + 0.5) * ((x1 - x0) / n), y + 0.1, zz], 0.27, 0.29, { n: 2 });
      if (y) return;
      for (const x of [x0 + 0.03, x1 - 0.03]) m.con("viga").cyl(0.014, 0.02, 0.42, "#8a6640", { x, y: y + 0.21, z: z0 + 0.03 }, 5);
      m.con("paja").box(x1 - x0, 0.01, 0.01, "#d8c8a4", { x: cx, y: y + 0.38, z: z0 + 0.03 }).con(null);
    };
    if (esTienda) surcos(-1.6, -1.05, 2.35, 2.86);
    else if (!conPatio) surcos(-1.62, -0.78, 2.42, 2.84);
    else for (const s of [-1, 1]) surcos(s > 0 ? 0.66 : -1.6, s > 0 ? 1.6 : -0.66, pz1 - 0.1, pz1 + 0.1, MURO_PATIO);
  }

  // ------------------------------------------------ la cisterna (en el lugar de la tinaja de la puerta)
  if (obras.has("cisterna")) {
    const [x, z] = esTienda ? [-1.0, 2.05] : conPatio ? [1.2, 2.02] : [1.22, 1.97];
    pozoChico(m, { x, z }, 0.24);
  }

  // ------------------------------------------------ el horno de barro (con sus brasas de noche)
  if (obras.has("horno")) {
    const [x, z] = esTienda ? [-0.36, 2.66] : conPatio ? [-1.05, 2.6] : [1.2, 2.6];
    horno(m, v, { x, z }, 0.25);
    lena(m, { x: x + (esTienda || conPatio ? 0.4 : -0.42), z: z - 0.06, ry: Math.PI / 2 }, { filas: [2, 1], largo: 0.36, r: 0.036 });
  }

  // ------------------------------------------------ el emparrado del patio: una vid sobre varas (Salmos 128:3)
  if (obras.has("emparrado") && !esTienda) {
    const xs = conPatio ? 1.55 : 1.62, z0 = conPatio ? 1.9 : fr + 0.12, z1 = conPatio ? 2.85 : 2.86, y0 = conPatio ? MURO_PATIO : 0, top = conPatio ? 2.45 : 2.25;
    for (const s of [-1, 1]) for (const zz of [z0, z1]) m.con("viga").cyl(0.042, 0.055, top - y0, "#8a6640", { x: s * xs, y: (y0 + top) / 2, z: zz }, 7);
    for (const s of [-1, 1]) m.box(0.08, 0.08, z1 - z0 + 0.24, "#7d5a3b", { x: s * xs, y: top, z: (z0 + z1) / 2 });
    for (let k = 0; k <= 5; k++) m.cyl(0.026, 0.026, 2 * xs + 0.26, k % 2 ? "#9a7449" : "#8d683f", { y: top + 0.055, z: z0 + (k * (z1 - z0)) / 5, rz: Math.PI / 2 }, 5);
    m.con(null);
    m.follaje.manta("parra", -xs, z0, xs, z1, top + 0.1, 0.52);
    for (let k = 0; k < 6; k++) m.hojas("parra", 0.27, az.de(["#5f7f3a", "#6f9a48", "#557634"]), { x: az.entre(-xs + 0.12, xs - 0.12), y: top + 0.16, z: az.entre(z0, z1), sy: 0.5 }, 5);
    for (let k = 0; k < 7; k++) racimoDeUvas(frutos, [az.entre(-xs + 0.2, xs - 0.2), top - 0.08, az.entre(z0 + 0.1, z1 + 0.05)], 1.1);
    troncoDeParra(m, -xs + 0.1, y0, z1 - 0.08, top);
  }

  // ------------------------------------------------ el pórtico con columnas (casa de piedra; 1 Reyes 7:6)
  const portico = obras.has("portico") && conPatio;
  if (portico) {
    const z = fr + 0.2;
    for (const s of [-1, 1]) {
      const x = puertaX + s * 0.56;
      bloque(m, 0.34, 0.1, 0.34, claro, { x, y: 0.08, z }, 0.025);
      columna(m, x, 0.12, z, 1.8, 0.115, claro);
      bloque(m, 0.32, 0.1, 0.32, claro, { x, y: 1.97, z }, 0.025);
    }
    bloque(m, 1.5, 0.24, 0.42, claro, { x: puertaX, y: 2.14, z: fr + 0.17 }, 0.03);
    m.con("friso").box(1.42, 0.19, 0.02, claro, { x: puertaX, y: 2.14, z: fr + 0.386 }).con(null);
    bloque(m, 1.64, 0.1, 0.54, claro.clone().multiplyScalar(0.97), { x: puertaX, y: 2.31, z: fr + 0.19 }, 0.03);
  }

  // ------------------------------------------------ las lámparas en la puerta (de noche se encienden)
  if (obras.has("lamparas")) {
    if (esTienda)
      for (const s of [-1, 1]) {
        const x = s * (w / 2 - 0.08), z = fr + 0.38, alto = h + 0.1;
        m.con("metal").box(0.01, 0.32, 0.01, "#6d4a2a", { x, y: alto - 0.62, z }).con(null);
        candil(m, v, { x, y: alto - 0.82, z, sx: 1.3, sy: 1.3, sz: 1.3 });
      }
    else for (const s of [-1, 1]) lamparaDePared(m, v, { x: puertaX + s * (portico ? 0.86 : conPatio ? 0.7 : 0.62), y: 1.45, z: fr + 0.004, sx: 1.25, sy: 1.25, sz: 1.25 });
  }

  // ------------------------------------------------ las palabras en los postes de la puerta (Deuteronomio 6:9)
  if (obras.has("palabras") && !esTienda) {
    const x = puertaX + (conPatio ? 0.455 : 0.42), z = fr + (conPatio ? 0.066 : 0.056);
    poner(m, { x, y: 1.22, z }, (b) => {
      b.con("metal").box(0.06, 0.27, 0.035, C.oro);
      b.con("lana").cyl(0.013, 0.013, 0.2, C.lino, { z: 0.024 }, 6);
    }, { cantos: 0.01 });
  }

  // ------------------------------------------------ el granero en el terrado: tinajas grandes y sacos de grano
  if (obras.has("granero") && !esTienda) {
    const l = GRANERO[Math.min(3, nivel)];
    l.tinajas.forEach(([x, z, k], i) => {
      vasija(m, "tinaja", { x, y: techo, z, sx: 0.86 * k, sy: k, sz: 0.86 * k }, { suerte: suertes[i] });
      // su tapa de madera
      m.con("cedro").cyl(0.135 * k, 0.135 * k, 0.03, "#a9754a", { x, y: techo + 0.64 * k, z }, 9).con(null);
    });
    l.sacos.forEach(([x, z, ry], i) => saco(m, { x, y: techo, z, ry, sx: 0.85, sy: 0.85, sz: 0.85 }, { abierto: i === 0 }));
  }

  // ------------------------------------------------ la fuente del patio (Cantares 4:15)
  if (obras.has("fuente") && conPatio) fuente(m, { x: 0.6, y: 0.03, z: 2.6 }, 0.26, { color: claro });

  // ------------------------------------------------ la torre del terrado (casa con aposento alto; Lucas 14:28)
  if (obras.has("torre") && nivel >= 3) {
    const x = 1.0, z = -1.05, lado = 0.9, alto = TORRE_ALTO, piedra = "#d6c19b";
    bloque(m, lado, alto, lado, piedra, { x, y: techo + alto / 2, z }, 0.05, "muro");
    bloque(m, lado + 0.1, 0.12, lado + 0.1, claro, { x, y: techo + alto * 0.52, z }, 0.03);
    bloque(m, lado + 0.2, 0.13, lado + 0.2, claro, { x, y: techo + alto + 0.03, z }, 0.035);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) bloque(m, 0.3, 0.27, 0.3, claro, { x: x + dx * (lado / 2 - 0.05), y: techo + alto + 0.23, z: z + dz * (lado / 2 - 0.05) }, 0.035);
    for (const [dx, dz, ry] of [[0, 1, 0], [c.lado, 0, (c.lado * Math.PI) / 2]] as V3[]) {
      const t = { x: x + dx * (lado / 2 + 0.012), y: techo + alto * 0.76, z: z + dz * (lado / 2 + 0.012), ry };
      m.con("liso").add(new THREE.PlaneGeometry(0.2, 0.46), "#2c2119", t);
      v.add(new THREE.PlaneGeometry(0.16, 0.42), "#ffcf7a", { ...t, x: t.x + dx * 0.006, z: t.z + dz * 0.006 });
      marco(m, { x: x + dx * (lado / 2), y: 0, z: z + dz * (lado / 2), ry }, 0.2, techo + alto * 0.76 - 0.23, techo + alto * 0.76 + 0.23, claro, { jamba: 0.06, dintel: 0.08, alfeizar: 0.06, vuelo: 0.03, sale: 0.03, chico: true });
    }
    // su bandera, que mueve el viento
    const px = x - lado / 2 + 0.1, pz = z - lado / 2 + 0.1;
    m.con("viga").cyl(0.016, 0.02, 0.95, "#7d5a3b", { x: px, y: techo + alto + 0.55, z: pz }, 6).con(null);
    telas.pano([px, techo + alto + 1.0, pz], [1, 0], 0.5, 0.3, "#a83a35", "asta", { orla: C.oro });
  }
}
const suertes = [0.12, 0.42, 0.86];

/** El pozo chico (la cisterna de una casa): el brocal de piedras, su techo de varas con la polea, la cuerda, el cubo y la tapa. */
function pozoChico(m: GeoBuilder, t: { x: number; y?: number; z: number }, r: number) {
  brocal(m, { ...t, y: (t.y ?? 0) + 0.17 }, r, 0.22, 8, 1, "#d6c6a2", { grueso: 0.11, desparejo: 0.3 });
  poner(m, { y: 0, ...t }, (b) => {
    b.con("campo").cyl(r + 0.055, r + 0.075, 0.18, "#c9b794", { y: 0.09 }, 11, true);
    b.con("sillar").lathe([[r + 0.075, 0.385], [r + 0.075, 0.43], [r + 0.045, 0.45], [r - 0.05, 0.45], [r - 0.07, 0.36]], "#e2d3b0", {}, 12);
    b.con("liso").add(new THREE.CircleGeometry(r - 0.06, 12), C.agua, { y: 0.34, rx: -Math.PI / 2 });
    for (const s of [-1, 1]) b.con("viga").cyl(0.026, 0.032, 0.92, "#8a6640", { x: s * (r + 0.05), y: 0.5, z: 0 }, 6);
    b.con("viga").cyl(0.03, 0.03, 2 * r + 0.26, "#7d5a3b", { y: 0.93, rz: Math.PI / 2 }, 6);
    b.con("paja").cyl(0.045, 0.045, 0.12, "#d3c19a", { y: 0.93, rz: Math.PI / 2 }, 7);
    b.box(0.011, 0.34, 0.011, "#d3c19a", { y: 0.75, z: 0.04 });
    b.con("cedro").lathe([[0, 0], [0.058, 0], [0.075, 0.12], [0.068, 0.12], [0, 0.09]], "#a06d42", { y: 0.49, z: 0.04 }, 9);
    b.con("metal").torus(0.07, 0.008, "#6d4a2a", { y: 0.585, z: 0.04, rx: Math.PI / 2 }, 3, 9);
    // la tapa, apoyada en el brocal
    b.con("cedro").cyl(r * 0.86, r * 0.86, 0.03, "#94663f", { x: -r - 0.13, y: 0.21, rz: 1.3 }, 11);
  }, { cantos: 0.01, clave: `pozo-chico:${r}` });
}

/** Una columna de piedra torneada, con su basa y su capitel de hojas. */
export function columna(m: GeoBuilder, x: number, y: number, z: number, alto: number, r: number, color: Color) {
  poner(m, { x, y, z }, (b) => {
    b.con("sillar").lathe([[r * 1.45, 0], [r * 1.5, 0.04], [r * 1.12, 0.12], [r * 0.92, alto - 0.18], [r * 1.05, alto - 0.15], [r * 1.38, alto - 0.03], [r * 1.42, alto]], color, {}, 11);
  }, { clave: `columna:${alto}:${r}:${new THREE.Color(color).getHexString()}` });
}

/** El tronco de la vid: dos guías que suben enroscadas hasta el emparrado. */
function troncoDeParra(m: GeoBuilder, x: number, y0: number, z: number, top: number) {
  for (let k = 0; k < 2; k++) {
    const puntos = Array.from({ length: 5 }, (_, i) => {
      const s = i / 4, a = s * 5 + k * Math.PI;
      return new THREE.Vector3(x + Math.cos(a) * 0.045, y0 + (top - y0) * s, z + Math.sin(a) * 0.045);
    });
    m.con("corteza").add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos), 7, 0.031 - k * 0.006, 4), "#7a6350").con(null);
  }
}

// ---------------------------------------------------------------- los adornos del mercado
/** Un adorno suelto, en el origen y mirando a +z (para la foto del mercado): lo de barro y madera, su luz y su tela. */
export function construirAdornoSuelto(id: string): THREE.Group {
  const m = new GeoBuilder(), v = new GeoBuilder(), telas = new Telas();
  adorno({ m, v, telas, frutos: m }, id, 0, 0, 0, 0, 1, true);
  const g = new THREE.Group();
  if (!m.empty) g.add(new THREE.Mesh(m.build(), matteMat()));
  if (!v.empty) g.add(new THREE.Mesh(v.build(), ventanaMat()));
  if (!telas.vacia) g.add(telas.malla());
  if (!m.follaje.vacio) g.add(m.follaje.malla());
  return g;
}

/** Un adorno en su lugar. Lo que es de tela (el toldo) va con viento (three/telas.ts). `fina`: para mirarlo de cerca. */
export function adorno(p: Partes, id: string, x: number, y: number, z: number, ry: number, s: number, fina = false) {
  const { m, v, telas, frutos } = p;
  const t: Tf = { x, y, z, ry, sx: s, sy: s, sz: s }, mat = matrixOf(t);
  const en = (dx: number, dy: number, dz: number): Tf => {
    const q = new THREE.Vector3(dx, dy, dz).applyMatrix4(mat);
    return { x: q.x, y: q.y, z: q.z, ry, sx: s, sy: s, sz: s };
  };
  const grande = (k: number) => maceta(m, { ...en(0, 0, 0), sx: s * k, sy: s * k, sz: s * k }, { planta: null, fina });
  switch (id) {
    case "maceta":
      maceta(m, { ...t, sx: s * 1.1, sy: s * 1.1, sz: s * 1.1 }, { planta: "flores", alto: 0.5, fina });
      break;
    case "cantaro":
      vasija(m, "cantaro", { ...t, sx: s * 1.15, sy: s * 1.15, sz: s * 1.15 }, { suerte: 0.3, color: "#b9643a", fina });
      vasija(m, "jarra", en(0.3, 0, 0.1), { suerte: 0.6, color: "#c5794b", fina });
      break;
    case "banco":
      bancoDePiedra(m, t, 0.95);
      // la manta doblada en una punta
      poner(m, en(0.26, 0.48, 0), (b) => void b.con("cobertor").box(0.3, 0.055, 0.34, "#b8a49b", { y: 0.03 }).con("lana").box(0.29, 0.04, 0.33, "#a8503f", { y: 0.075 }), { cantos: 0.02 });
      break;
    case "lampara": {
      // una columnita torneada con su lámpara de barro (de noche se enciende)
      columna(m, x, y, z, 0.95 * s, 0.055 * s, C.piedraClara);
      bloque(m, 0.21 * s, 0.055 * s, 0.21 * s, C.piedraClara, en(0, 0.97, 0), 0.014);
      const c = en(0, 0.997, 0);
      candil(m, v, { ...c, sx: s * 1.35, sy: s * 1.35, sz: s * 1.35 });
      break;
    }
    case "toldo": {
      // cuatro varas y una tela a franjas atada encima, que se mece con el viento; abajo, el tapete y los almohadones
      poner(m, t, (b) => {
        for (const dx of [-0.55, 0.55]) for (const dz of [-0.4, 0.4]) b.con("viga").cyl(0.025, 0.034, 1.52, "#8a6640", { x: dx, y: 0.76, z: dz }, 6);
        for (const dz of [-0.4, 0.4]) b.con("viga").cyl(0.02, 0.02, 1.2, "#9a7449", { y: 1.5, z: dz, rz: Math.PI / 2 }, 5);
      }, { clave: "varas-del-toldo" });
      const c = en(0, 1.53, 0);
      telas.toldo([c.x!, c.y!, c.z!], [Math.sin(ry), Math.cos(ry)], 1.0 * s, 1.3 * s, ["#a8705c", "#dccdae", "#a8705c", "#dccdae", "#a8705c"], 0.55);
      tapete(m, en(0, 0.005, 0), 0.95, 0.62, "alfombraA");
      almohadon(m, { ...en(-0.2, 0.024, -0.1), ry: ry + 0.3 }, 0.32);
      almohadon(m, { ...en(0.2, 0.024, -0.12), ry: ry - 0.2 }, 0.32, 1.4);
      break;
    }
    case "telar":
      // el telar de dos varas con el tapiz a medio tejer y la cesta de los ovillos
      poner(m, t, (b) => {
        for (const dx of [-0.44, 0.44]) {
          b.con("cedro").box(0.065, 1.3, 0.065, "#8f5e3a", { x: dx, y: 0.65 });
          b.box(0.075, 0.06, 0.42, "#8f5e3a", { x: dx, y: 0.03 });
        }
        for (const yy of [1.24, 0.2]) b.con("cedro").cyl(0.036, 0.036, 1.02, "#a9754a", { y: yy, rz: Math.PI / 2 }, 8);
        for (let k = 0; k < 13; k++) b.con("lana").box(0.007, 1.02, 0.007, "#efe6d2", { x: -0.36 + k * 0.06, y: 0.72, z: 0.036 });
        b.con("alfombraB").add(new THREE.PlaneGeometry(0.78, 0.5), "#726261", { y: 0.47, z: 0.046 });
        b.con("cedro").box(0.88, 0.05, 0.025, "#7a5134", { y: 0.755, z: 0.05 });
      }, { cantos: 0.012, clave: "telar" });
      cesta(m, en(0.02, 0, 0.32), "nada", { fina });
      poner(m, en(0.02, 0.09, 0.32), (b) => {
        for (const [k, q] of ["#a8503f", "#5f7391", "#efe3ca", "#c08a45"].entries()) b.con("lana").sphere(0.062, q, { x: Math.cos(k * 1.57) * 0.065, y: 0.05, z: Math.sin(k * 1.57) * 0.065 }, 8, 6);
      }, { clave: "ovillos" });
      break;
    case "parra": {
      // la vid sobre su emparrado (Miqueas 4:4)
      poner(m, t, (b) => {
        for (const dx of [-0.52, 0.52]) for (const dz of [-0.3, 0.3]) b.con("viga").cyl(0.03, 0.04, 1.78, "#8a6640", { x: dx, y: 0.89, z: dz }, 6);
        for (const dz of [-0.3, 0.3]) b.box(1.22, 0.055, 0.055, "#7d5a3b", { y: 1.78, z: dz });
        for (let k = 0; k < 5; k++) b.cyl(0.018, 0.018, 0.86, k % 2 ? "#9a7449" : "#8d683f", { x: -0.46 + k * 0.23, y: 1.82, rx: Math.PI / 2 }, 5);
        b.con(null);
        troncoDeParra(b, -0.43, 0, 0.2, 1.8);
        b.follaje.manta("parra", -0.55, -0.36, 0.55, 0.36, 1.86, 0.42);
      });
      for (let k = 0; k < 5; k++) {
        const q = en(-0.4 + k * 0.2, 1.72, 0.3 - (k % 2) * 0.42);
        racimoDeUvas(frutos, [q.x!, q.y!, q.z!], s);
      }
      break;
    }
    case "higuera": {
      const chico = s < 1;
      if (chico) grande(2);
      else brocal(m, t, 0.3, 0.12, 9, 1, C.piedraClara, { grueso: 0.12, desparejo: 0.3 });
      arbol(m, chico ? { ...en(0, 0.42, 0) } : t, { hojas: "higuera", alto: 1.1, copa: 0.58 });
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4, q = en(Math.cos(a) * 0.4, (chico ? 0.42 : 0) + 1.22 + (k % 3) * 0.16, Math.sin(a) * 0.4);
        bolitas(frutos, [[q.x!, q.y!, q.z!]], 0.045 * s, "#6b3a5a");
      }
      break;
    }
    case "palmera":
      if (s < 1) grande(2);
      else brocal(m, t, 0.28, 0.12, 9, 1, C.piedraClara, { grueso: 0.12, desparejo: 0.3 });
      palmTree(m, x, y + (s < 1 ? 0.2 : 0), z, 0.5 * s);
      break;
  }
}

/** El letrero con el nombre de la casa: una tabla de cedro junto a la puerta (el nombre lo dice la etiqueta). */
function letreroDeCasa(m: GeoBuilder, nivel: number) {
  const [w, d] = CASA_MEDIDA[nivel];
  poner(m, { x: nivel === 0 ? 0.95 : w * 0.05, z: d / 2 + (nivel === 0 ? 1.55 : 0.6) }, (b) => {
    for (const dx of [-0.34, 0.34]) b.con("viga").cyl(0.032, 0.04, 1.32, "#7d5a3b", { x: dx, y: 0.66 }, 6);
    b.con("cedro").box(0.86, 0.38, 0.05, "#94613a", { y: 1.14 });
    b.con("revoque").box(0.74, 0.27, 0.02, "#ecdcb6", { y: 1.14, z: 0.028 });
    for (let k = 0; k < 3; k++) b.con("liso").box(0.5 - k * 0.1, 0.024, 0.008, "#5a3d26", { y: 1.21 - k * 0.07, z: 0.041 });
    b.con("cedro").box(0.98, 0.05, 0.13, "#7d5135", { y: 1.36 });
  }, { cantos: 0.012, clave: "letrero" });
}

// ---------------------------------------------------------------- la casa entera
/** Arma una casa completa: la casa, su vida, los adornos, el letrero y las obras. */
export function armarCasa(c: Casa, p: Partes) {
  const nivel = Math.max(0, Math.min(3, c.nivel)), obras = c.obras ?? new Set<string>(), casa = { ...c, nivel };
  const az = dadoDe(c.semilla * 7 + 13), adornos = repartirAdornos(nivel, c.adornos ?? [], obras);
  const [w, d, h] = CASA_MEDIDA[nivel];
  // el cántaro de las familias del pueblo va en el primer lugar de adorno del suelo
  const suyo = c.pueblo ? LUGARES_ADORNO[nivel].find((l) => l.alto === 0) : undefined;
  if (suyo) adornos.push({ id: "cantaro", l: suyo });
  // lo que ya tiene lugar en el piso, delante de la casa
  const piso: Ocupa = adornos.filter((a) => a.l.alto === 0).map((a) => alrededor(a.l.x, a.l.z, GRANDES.has(a.id) ? 0.5 : 0.3));
  if (c.letrero) piso.push([w * 0.05 - 0.5, d / 2 + 0.45, w * 0.05 + 0.5, d / 2 + 0.75]);
  if (obras.has("horno") && nivel >= 2) piso.push(alrededor(-1.05, 2.6, 0.42));
  if (obras.has("fuente") && nivel >= 2) piso.push(alrededor(0.6, 2.6, 0.4));
  if (nivel === 0) tienda(p, casa, az, obras);
  else if (nivel === 1) casaDeAdobe(p, casa, az, obras, piso);
  else casaDePiedra(p, casa, az, obras, piso);
  if (nivel > 0) {
    const q = 0.27, ocupa = ocupadoEnTerrado(nivel, obras, adornos);
    if (nivel === 2) ocupa.push([-0.22, -0.1, 0.52, 0.62]); // la trampilla
    if (nivel === 1) ocupa.push(c.lado > 0 ? [0.8, -1.1, 1.5, -0.35] : [-1.5, -1.1, -0.8, -0.35]); // donde llega la escalera
    vidaDeTerrado(p, az, [-w / 2 + q, -d / 2 + q, w / 2 - q, d / 2 - q], h + 0.14, ocupa);
  }
  for (const { id, l } of adornos) {
    const y = l.alto === 0 ? 0 : l.alto === 1 ? h + 0.14 : l.alto === 2 ? h + 0.14 + APOSENTO.h + 0.1 : h + 0.14 + TORRE_ALTO + 0.1;
    // un árbol que no cupo en el suelo va en una maceta grande en el terrado
    adorno(p, id, l.x, y, l.z, l.ry, l.alto > 0 && (id === "higuera" || id === "palmera" || id === "parra") ? 0.55 : 1);
  }
  if (c.letrero) letreroDeCasa(p.m, nivel);
  if (obras.size) obrasDeCasa(p, casa, az, obras);
}

// ---------------------------------------------------------------- lo que va en la calle, delante de la casa
/**
 * Las ovejas del redil de la casa (shared/taller.ts), en sus coordenadas (la puerta mira a +z): pastan a la orilla de la
 * calle, del lado contrario a la puerta, para no tapar las obras del patio. Se ven hasta 3.
 */
const LUGARES_OVEJA: [number, number, number][] = [
  [1.22, 3.28, 0.35],
  [0.72, 3.46, -0.5],
  [1.58, 3.56, 2.7],
];
export function ovejasDeCasa(m: GeoBuilder, n: number) {
  LUGARES_OVEJA.slice(0, Math.max(0, Math.min(3, n))).forEach(([x, z, ry], k) => oveja(m, { x, z, ry }, { pasta: k !== 1, color: k === 2 ? "#e2d5bd" : "#f3ebdb" }));
}

/**
 * El huertito de la casa (shared/huerto.ts), en sus coordenadas (la puerta mira a +z): un cantero con borde de piedras a
 * la orilla de la calle, del lado contrario a las ovejas, con un surco por cada surco del huerto (hasta 4) y lo sembrado
 * en su etapa, para que los vecinos vean cómo va.
 */
export function huertitoDeCasa(m: GeoBuilder, surcos: { s: "trigo" | "cebada" | "olivo" | null; e: number }[]) {
  const x0 = -1.76, x1 = -0.88, z0 = 3.1, z1 = 3.72, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, piedra = "#cfc0a0";
  // el borde de piedras y la tierra
  const o = { largo: 0.21, redondo: 0.025, capa: "campo" as const, desparejo: 2.2 };
  for (const s of [-1, 1]) {
    albardilla(m, x0 - 0.04, cz + s * ((z1 - z0) / 2 + 0.02), x1 + 0.04, cz + s * ((z1 - z0) / 2 + 0.02), 0, 0.1, 0.11, piedra, o);
    albardilla(m, cx + s * ((x1 - x0) / 2 + 0.01), z0 + 0.05, cx + s * ((x1 - x0) / 2 + 0.01), z1 - 0.05, 0, 0.1, 0.11, piedra, o);
  }
  m.con("surco").box(x1 - x0 - 0.04, 0.07, z1 - z0 - 0.04, "#6f5035", { x: cx, y: 0.04, z: cz }).con(null);
  const n = Math.max(1, Math.min(4, surcos.length)), paso = (z1 - z0 - 0.08) / n;
  surcos.slice(0, 4).forEach((q, i) => {
    const z = z0 + 0.04 + paso * (i + 0.5), arado = q.s !== null || q.e === -1;
    // el lomo de tierra: alto y oscuro si se aró; bajo y seco, con sus yerbas, si todavía no
    m.con("surco").add(new THREE.CylinderGeometry(1, 1, x1 - x0 - 0.1, 6, 1, true, 0, Math.PI), arado ? "#5e432b" : "#8f7350", { x: cx, y: 0.07, z, rz: Math.PI / 2, sx: arado ? 0.055 : 0.03, sz: paso * 0.38 }).con(null);
    if (!arado) for (const k of [0.2, 0.7]) m.follaje.mata("hierbas", [x0 + (x1 - x0) * ((k + i * 0.17) % 0.9), 0.085, z], 0.13, 0.1, { n: 2, tinte: Follaje.tinte("hierbas", "#9aa05c") });
    if (!q.s) return;
    const e = Math.max(0, Math.min(4, q.e));
    if (q.s === "olivo") {
      // un olivito por surco
      const alto = [0.08, 0.16, 0.26, 0.34, 0.36][e];
      m.con("corteza").cyl(0.012, 0.018, alto, "#7f6a52", { x: cx, y: 0.1 + alto / 2, z }, 5).con(null);
      if (e > 0) m.hojas("olivo", 0.075 + e * 0.022, "#7b8a5c", { x: cx, y: 0.12 + alto, z, sy: 0.85 }, 6);
      if (e === 4) bolitas(m, [[cx - 0.06, 0.09 + alto, z + 0.07], [cx + 0.05, 0.1 + alto, z + 0.08], [cx, 0.06 + alto, z + 0.09]], 0.018, "#3b2a3f");
      return;
    }
    // las matas de trigo o de cebada: verdes al brotar, doradas al madurar
    const alto = [0.02, 0.1, 0.18, 0.27, 0.31][e];
    for (let k = 0; k < 5; k++) {
      const x = x0 + 0.1 + k * ((x1 - x0 - 0.2) / 4);
      if (e === 0) bolitas(m, [[x, 0.11, z]], 0.014, "#d9c27a");
      else if (e < 3) m.follaje.mata("hierbas", [x, 0.095, z], 0.16, alto, { n: 2, tinte: Follaje.tinte("hierbas", "#79a84c") });
      else m.follaje.mata("trigo", [x, 0.095, z], 0.2, alto, { n: 2, tinte: e === 4 ? (q.s === "cebada" ? "#fff0cf" : "#ffffff") : "#b9d28a" });
    }
  });
}

// ---------------------------------------------------------------- las casas de lejos
/**
 * Una casa de lejos (los barrios donde no estás y las del resto de la ciudad): el mismo muro pintado, el mismo remate y sus
 * puertas y ventanas oscuras, con muy pocos triángulos. `frente`: hacia dónde da la puerta (1 a +z, -1 a -z).
 */
export function casaDeLejos(m: GeoBuilder, t: { x: number; y: number; z: number }, w: number, d: number, h: number, o: { piedra: boolean; semilla: number; frente?: 1 | -1; alta?: boolean; puertaX?: number }) {
  const az = dadoDe(o.semilla), color = az.tono(az.de(o.piedra ? PIEDRAS : ADOBES), 0.04), capa = o.piedra ? "muro" : "revoque", f = o.frente ?? 1;
  const cuerpo = (x: number, y: number, z: number, a: number, b: number, c: number, q: number) => {
    m.con(capa).box(a, c, b, color, { x, y: y + c / 2, z });
    const r = tono(color, 1.06), rc = o.piedra ? "sillar" : "revoque";
    for (const s of [-1, 1]) {
      m.con(rc).box(a + 0.18, q, 0.34, r, { x, y: y + c + q / 2 - 0.02, z: z + s * (b / 2 - 0.08) });
      m.box(0.34, q, b - 0.5, r, { x: x + s * (a / 2 - 0.08), y: y + c + q / 2 - 0.02, z });
    }
  };
  cuerpo(t.x, t.y, t.z, w, d, h, 0.28);
  m.con("terrado").box(w - 0.3, 0.02, d - 0.3, az.de(TERRADOS), { x: t.x, y: t.y + h + 0.03, z: t.z });
  if (o.alta) cuerpo(t.x - 0.6 * f, t.y + h, t.z - 0.7 * f, 1.8, 1.9, 1.62, 0.18);
  // las aberturas: la puerta y la ventana del frente, y una en cada costado
  const px = t.x + (o.puertaX ?? -w * 0.18) * f;
  m.con("cedro").box(0.72, 1.5, 0.05, "#5b402a", { x: px, y: t.y + 0.75, z: t.z + f * (d / 2 + 0.01) });
  m.con("liso");
  m.box(0.45, 0.42, 0.05, "#33271c", { x: t.x + w * 0.26 * f, y: t.y + h * 0.62, z: t.z + f * (d / 2 + 0.01) });
  for (const s of [-1, 1]) m.box(0.05, 0.36, 0.34, "#33271c", { x: t.x + s * (w / 2 + 0.01), y: t.y + h * 0.66, z: t.z + 0.4 });
  m.con(null);
  // y algo de vida arriba: un tapete en el remate o una mata
  if (az.si(0.35)) m.con("lana").box(0.05, 0.62, 0.8, az.de(["#a8503f", "#c08a45", "#5f7391"]), { x: t.x + w / 2 + 0.11, y: t.y + h, z: t.z + az.entre(-0.4, 0.4) }).con(null);
}
