/**
 * El escenario de la ciudad: el monte del templo con su escalinata, las murallas y la puerta, la
 * plaza con el púlpito de Esdras, el palacio del rey, la escuela de los profetas y los barrios.
 * Todo se dibuja con figuras simples pintadas por vértice y unidas en pocas mallas, como el templo.
 *
 * Cada casa tiene cuatro formas según su nivel: tienda, casa de adobe, casa de piedra con patio y
 * casa con aposento alto. El barrio propio (y el que se visita) va completo; los demás, de lejos,
 * como siluetas.
 */
import { MURO_DESDE_Z, MURO_TRAMOS, MURO_TRAMO_LARGO } from "@shared/muro";
import { CALLE_SIERVOS, PERSONAJES_CIUDAD } from "@shared/personajes";
import * as THREE from "three";
import { C, GeoBuilder, matteMat, shinyMat } from "../three/builder";
import { sombraDeContacto, sombrasDeContacto } from "../three/luces";
import { Telas } from "../three/telas";
import type { Follaje } from "../three/follaje";
import { MATERIALES, numeroDeCapa, suerteDe } from "../three/pinturas";
import { blockWall, buildCielo, buildTemploParaCiudad, jar, oliveTree, palmTree, pisoConTono, tiles, type Course } from "../three/structures";
import type { SkyUniforms } from "../three/structures";
import {
  AREA_RECT, ARBOLES, CALLES_DE_AREA, CAMARA, CASA_MEDIDA, ESCALINATA, ESCUELA, LIMITES, MONTE_ORACION, MURO_ORIENTE, ORACION_PUNTO, PALACIO,
  PALACIO_PORTICO, PARCELAS, PLAZA, POZO, PUERTA, PUESTOS, PULPITO, SABIDURIA, SABIDURIA_COLUMNAS, SUELO, rellenoDeCasas, type Parcela,
} from "./plano";
import { Lienzo, azarDe, carasDeCaja, enCara, manchasDeMuro, ruido2, sillares, suave, type Azar, type Cara, type Hueco } from "./muros-casa";
import { adornosDeBarrio, losasDeLaCalle, obrasDelBarrio3D, parcelaLibre, suelosDeArea } from "./barrio3d";
import { casaDeLejos } from "./casa-lejos";
import { armarCasa, huertitoDeCasa, ovejasDeCasa, terradoDeCasa, ventanaMat } from "./casas3d";
import { buildPlaza } from "./plaza3d";

export { construirAdornoSuelto } from "./casas3d";

// ---------------------------------------------------------------- utilidades
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rnd = mulberry32(2026);
const rr = (a: number, b: number) => a + (b - a) * rnd();
function pick<X>(arr: readonly X[]): X {
  return arr[Math.floor(rnd() * arr.length)];
}
function vary(hex: string, amt = 0.06): THREE.Color {
  const c = new THREE.Color(hex);
  const k = 1 + (rnd() - 0.5) * 2 * amt;
  c.r = Math.min(1, c.r * k);
  c.g = Math.min(1, c.g * k);
  c.b = Math.min(1, c.b * k);
  return c;
}

/**
 * Pone en `parent` las mallas de lo armado: lo mate, lo que brilla y las hojas. Con `zona` (metros), lo que está repartido por la
 * ciudad va en varias mallas: la cámara dibuja solo las que tiene delante.
 */
export function meshes(parent: THREE.Object3D, m: GeoBuilder | null, s?: GeoBuilder | null, cast = true, receive = true, zona = 0): THREE.Mesh[] {
  if (zona) return [...(m?.zonas(zona) ?? []).flatMap((q) => meshes(parent, q, null, cast, receive)), ...(s?.zonas(zona) ?? []).flatMap((q) => meshes(parent, null, q, cast, receive))];
  const out: THREE.Mesh[] = [];
  if (m && !m.empty) {
    const mesh = new THREE.Mesh(m.build(), matteMat());
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    out.push(mesh);
  }
  if (s && !s.empty) {
    const mesh = new THREE.Mesh(s.build(), shinyMat());
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    out.push(mesh);
  }
  if (m && !m.follaje.vacio) parent.add(m.follaje.malla(cast));
  return out;
}

const Y = SUELO;
/**
 * La piedra dorada de los muros, de la puerta, del palacio y del monte, y la madera curada al sol. La casa de Jehová sigue
 * con la suya, más clara (three/builder.ts): es la que resplandece.
 */
const K = { piedra: "#cdb897", piedraOsc: "#b7a180", piedraClara: "#d6c4a3", cedro: "#99704a", cedroOsc: "#7d583b" } as const;

// ---------------------------------------------------------------- tipos públicos
/** `pueblo`: la casa es de una familia del pueblo (shared/pueblo.ts), no de un vecino. */
export type CasaDibujo = {
  parcela: number;
  nivel: number;
  personajeId: number;
  adornos?: string[];
  letrero?: boolean;
  pueblo?: boolean;
  /** las obras de la casa (shared/obras.ts) */
  obras?: string[];
  /** las ovejas de su redil (shared/taller.ts) */
  ovejas?: number;
  /** su huertito (shared/huerto.ts): lo sembrado en cada surco y su etapa (-1 arado, -2 sin arar) */
  huerto?: { s: "trigo" | "cebada" | "olivo" | null; e: number }[];
};

export type CiudadVisual = {
  root: THREE.Group;
  sky: THREE.Mesh;
  skyUniforms: SkyUniforms;
  stars: THREE.Points;
  clouds: THREE.Group;
  /** Las casas de cada área (se cambian cuando llega el resumen del barrio). */
  areas: THREE.Group[];
  /** Las ventanas encendidas de las casas (se ven de noche). */
  ventanas: THREE.Group;
  /** Las ventanas y lamparitas de la calle de los siervos (se ven de noche). */
  ventanasSiervos: THREE.Mesh | null;
  /** Enramadas de la fiesta de los tabernáculos (Nehemías 8:16). */
  enramadas: THREE.Group;
  /** Fuegos de los braseros y de la puerta (de noche). */
  fuegos: THREE.Vector3[];
  /** Lo grande que se vuelve transparente si tapa al jugador (el palacio, la escuela y su monte, la cámara, la puerta). */
  ocluyentes: THREE.Group[];
  /** Donde sube el humo del altar, sobre el monte. */
  humo: THREE.Vector3;
  /** Lugares para poner letreros. */
  letreros: { templo: THREE.Vector3; palacio: THREE.Vector3; escuela: THREE.Vector3; camara: THREE.Vector3; sabiduria: THREE.Vector3; puerta: THREE.Vector3; plaza: THREE.Vector3 };
};

// ---------------------------------------------------------------- terreno
/** La altura del terreno de afuera de la ciudad (el valle del Cedrón y el monte de los Olivos). */
export function alturaTerreno(x: number, z: number): number {
  const dx = Math.max(0, LIMITES.minX - 16 - x, x - (MURO_ORIENTE + 3));
  const dz = Math.max(0, Math.abs(z) - (LIMITES.maxZ + 3));
  const d = Math.hypot(dx, dz);
  let h = Y - 0.04;
  if (d > 0) {
    const k = Math.min(1, d / 12);
    h = Y - 0.04 - d * 0.05 + Math.sin(x * 0.11) * Math.cos(z * 0.13) * 0.7 * k;
    // el valle del Cedrón al oriente y, detrás, el monte de los Olivos
    h -= 8 * Math.exp(-((x - 96) ** 2) / 110) * Math.min(1, dx / 8);
    h += 20 * THREE.MathUtils.smoothstep(x, 108, 175);
  }
  return h;
}

/** La malla del terreno (buildTerreno): 520 × 480 m en 110 × 100 cuadros, corrida 40 m al oriente. */
const TERRENO = { x0: -220, z0: -240, dx: 520 / 110, dz: 480 / 100, nx: 110, nz: 100 };

/**
 * La altura del suelo de afuera tal como se dibuja: los dos triángulos de cada cuadro de la malla del terreno. En el
 * valle del Cedrón, que es hondo y angosto, los triángulos quedan más altos que alturaTerreno: lo que se pone ahí con
 * esta altura no queda enterrado.
 */
export function alturaSuelo(x: number, z: number): number {
  const fx = (x - TERRENO.x0) / TERRENO.dx, fz = (z - TERRENO.z0) / TERRENO.dz;
  const ix = Math.max(0, Math.min(TERRENO.nx - 1, Math.floor(fx))), iz = Math.max(0, Math.min(TERRENO.nz - 1, Math.floor(fz)));
  const u = fx - ix, v = fz - iz;
  const X = (i: number) => TERRENO.x0 + i * TERRENO.dx, Z = (j: number) => TERRENO.z0 + j * TERRENO.dz;
  const ha = alturaTerreno(X(ix), Z(iz)), hb = alturaTerreno(X(ix), Z(iz + 1)), hc = alturaTerreno(X(ix + 1), Z(iz + 1)), hd = alturaTerreno(X(ix + 1), Z(iz));
  return u + v <= 1 ? ha + u * (hd - ha) + v * (hb - ha) : hc + (1 - u) * (hb - hc) + (1 - v) * (hd - hc);
}

function buildTerreno(root: THREE.Group) {
  const geo = new THREE.PlaneGeometry(520, 480, TERRENO.nx, TERRENO.nz);
  geo.rotateX(-Math.PI / 2);
  geo.translate(40, 0, 0);
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  const tierra = new THREE.Color("#b4987a"), seca = new THREE.Color("#c4aa88"), pasto = new THREE.Color("#7f8f4a"), olivo = new THREE.Color("#6b7d45");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    const h = alturaTerreno(x, z);
    p.setY(i, h);
    const n = Math.sin(x * 0.37 + z * 0.21) * 0.5 + Math.cos(x * 0.13 - z * 0.29) * 0.5;
    const enCiudad = x > LIMITES.minX - 16 && x < MURO_ORIENTE + 2 && Math.abs(z) < LIMITES.maxZ + 2;
    if (enCiudad) c.copy(tierra).lerp(seca, THREE.MathUtils.clamp(0.5 + n * 0.55, 0, 1)).multiplyScalar(0.92 + ruido2(x * 0.09 + 5, z * 0.09) * 0.16);
    else {
      c.copy(seca).lerp(pasto, THREE.MathUtils.clamp(0.35 + n * 0.35, 0, 1));
      if (x > 105) c.lerp(olivo, 0.6);
    }
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  geo.deleteAttribute("uv");
  // la pintura, triángulo por triángulo: tierra pisada dentro de los muros y pasto seco en el campo
  const suelo = geo.toNonIndexed(), q = suelo.attributes.position, mat = new Float32Array(q.count * 3);
  geo.dispose();
  for (let i = 0; i < q.count; i += 3) {
    const x = (q.getX(i) + q.getX(i + 1) + q.getX(i + 2)) / 3, z = (q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2)) / 3;
    const capa = x > LIMITES.minX - 16 && x < MURO_ORIENTE + 1 && Math.abs(z) < LIMITES.maxZ + 1 ? "tierra" : "pasto", [mu, mv] = MATERIALES[capa].m;
    for (let k = i; k < i + 3; k++) mat.set([q.getX(k) / mu, q.getZ(k) / mv, numeroDeCapa(capa)], k * 3);
  }
  suelo.setAttribute("aMat", new THREE.BufferAttribute(mat, 3));
  const campo = new GeoBuilder();
  campo.raw(suelo);
  for (const q of campo.zonas(80)) {
    const mesh = new THREE.Mesh(q.build(false), matteMat());
    mesh.receiveShadow = true;
    root.add(mesh);
  }

  // olivos en el monte de los Olivos y colinas lejanas
  const t = new GeoBuilder();
  for (let i = 0; i < 160; i++) {
    const x = rr(104, 180), z = rr(-120, 120);
    oliveTree(t, x, alturaTerreno(x, z), z, rr(0.9, 1.5));
  }
  for (let i = 0; i < 60; i++) {
    const a = rr(0, Math.PI * 2), r = rr(95, 150);
    const x = 35 + Math.cos(a) * r, z = Math.sin(a) * r * 1.1;
    if (x > 80 && x < 104) continue;
    if (Math.abs(z) < LIMITES.maxZ + 6 && x > LIMITES.minX - 18 && x < MURO_ORIENTE + 4) continue;
    oliveTree(t, x, alturaTerreno(x, z), z, rr(0.8, 1.3));
  }
  meshes(root, t, null, false, true, 60);
  const hills = new GeoBuilder();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rr(-0.1, 0.1);
    const r = rr(200, 240);
    hills.add(new THREE.IcosahedronGeometry(1, 1), vary("#8f9467", 0.1), { x: Math.cos(a) * r + 40, y: -14, z: Math.sin(a) * r, sx: rr(30, 55), sy: rr(14, 30), sz: rr(25, 45) });
  }
  meshes(root, hills, null, false, false);
}

// ---------------------------------------------------------------- el monte del templo
function buildMonte(root: THREE.Group) {
  const b = new GeoBuilder();
  const minX = -17.3, maxX = 34.3, maxZ = 14.3;
  const alto = -Y;
  const hileras = (n: number): Course[] => Array.from({ length: n }, (_, i) => ({ h: alto / n, color: i % 2 ? K.piedraOsc : K.piedra, len: 2.2 }));
  // los bloques de antes se arman aparte, sin usarlos, solo para gastar el azar del templo igual que antes
  const nada = new GeoBuilder();
  blockWall(nada, "x", minX, maxX, -maxZ, 0.8, hileras(4), Y);
  blockWall(nada, "x", minX, maxX, maxZ, 0.8, hileras(4), Y);
  blockWall(nada, "z", -maxZ, maxZ, minX, 0.8, hileras(4), Y);
  blockWall(nada, "z", -maxZ, -ESCALINATA.half, maxX, 0.8, hileras(4), Y);
  blockWall(nada, "z", ESCALINATA.half, maxZ, maxX, 0.8, hileras(4), Y);
  // los muros de contención (1 Reyes 7:12): piedras grandes almohadilladas, como los muros del monte en Jerusalén, con
  // el zócalo más oscuro, las manchas de la lluvia y su cornisa arriba (con su propio azar)
  const l = new Lienzo(), az = azarDe(1712), hondo = 0.035;
  const fx0 = minX - 0.4, fx1 = maxX + 0.4, fz = maxZ + 0.4;
  const tono = new THREE.Color(K.piedra);
  const hil: [number, number][] = [0, 1, 2, 3].map((k): [number, number] => [(alto * k) / 4, (alto * (k + 1)) / 4]);
  // el núcleo (lo que se ve en las juntas) y el relleno de la explanada
  b.box(fx1 - fx0 - 2 * hondo, alto - 0.12, 2 * fz - 2 * hondo, C.junta, { x: (fx0 + fx1) / 2, y: Y + (alto - 0.12) / 2, z: 0 });
  const caras: Cara[] = [
    { o: [fx0, Y, fz], u: [1, 0], largo: fx1 - fx0 },
    { o: [fx1, Y, -fz], u: [-1, 0], largo: fx1 - fx0 },
    { o: [fx0, Y, -fz], u: [0, 1], largo: 2 * fz },
    // el lado de la plaza, cortado por la escalinata
    { o: [fx1, Y, fz], u: [0, -1], largo: fz - ESCALINATA.half },
    { o: [fx1, Y, -ESCALINATA.half], u: [0, -1], largo: fz - ESCALINATA.half },
  ];
  caras.forEach((c, i) => {
    const manchas = manchasDeMuro({ largo: c.largo, v0: 0, v1: alto, azar: az, fuerza: 0.7 });
    const comun = { azar: az, hondo, bisel: 0.035, junta: 0.026, tonoPunto: manchas, almohadilla: { alto: 0.05, margen: 0.13 }, esquinas: i < 3 ? { cara: i, largo: 2.6, corto: 1.4 } : undefined };
    sillares(l, c, { ...comun, hiladas: hil.slice(0, 1), color: tono.clone().multiplyScalar(0.86), largos: [2.2, 3.4] });
    sillares(l, c, { ...comun, hiladas: hil.slice(1), color: tono, largos: [1.8, 3.2] });
  });
  // la cornisa de piedra clara sobre los muros, que también es el borde de la explanada
  b.box(fx1 - fx0 + 0.24, 0.2, 2 * fz + 0.24, K.piedraClara, { x: (fx0 + fx1) / 2, y: -0.12, z: 0 });
  // la escalinata que sube del pueblo al gran atrio: cada escalón con su canto un poco salido, y sus barandas con
  // albardilla (el azar de la ciudad, como antes)
  for (let i = 0; i < 10; i++) {
    const top = -i * 0.36;
    const h = top - Y;
    const x = maxX + 0.5 + i * 0.95;
    b.box(1.0, h, 5.4 - i * 0.05, vary(K.piedra, 0.05), { x, y: Y + h / 2, z: 0 });
    b.box(0.22, 0.07, 5.4 - i * 0.05, K.piedraClara, { x: x - 0.45, y: Y + h - 0.02, z: 0 });
    for (const sg of [-1, 1]) {
      b.box(1.0, h + 0.62, 0.32, vary(K.piedraClara, 0.04), { x, y: Y + (h + 0.62) / 2, z: sg * (ESCALINATA.half + 0.16) });
      b.box(1.02, 0.08, 0.4, K.piedra, { x, y: Y + h + 0.66, z: sg * (ESCALINATA.half + 0.16) });
    }
  }
  b.raw(l.geometria());
  meshes(root, b, null, true);
  // el templo restaurado, con sus atrios y sus lugares de servicio
  root.add(buildTemploParaCiudad());
}

// ---------------------------------------------------------------- murallas y la puerta
/** Las hiladas de la muralla, iguales en todos los tramos (así se siguen de uno a otro): el zócalo y siete más. */
const HILADAS_MURALLA: [number, number][] = [
  [0, 0.9],
  ...Array.from({ length: 7 }, (_, k): [number, number] => [0.9 + (4.1 * k) / 7, 0.9 + (4.1 * (k + 1)) / 7]),
];
/** Las mismas hiladas y, más arriba, otras del mismo alto (las torres). */
function hiladasHasta(alto: number): [number, number][] {
  const out = [...HILADAS_MURALLA];
  const h = 4.1 / 7;
  for (let y = 5.0; y + h <= alto + 1e-6; y += h) out.push([y, y + h]);
  return out;
}

/** El fondo de las juntas de una cara: un plano del color del mortero, apenas delante del núcleo del muro. */
function morteroDeCara(l: Lienzo, c: Cara, v0: number, v1: number, hondo: number) {
  const P = (u: number, v: number) => enCara(c, u, v, -hondo + 0.006);
  l.pintar("revoque", c);
  l.quad(P(0, v0), P(c.largo, v0), P(c.largo, v1), P(0, v1), new THREE.Color(C.junta));
}

/**
 * Una cara de piedra de la muralla (ciudad/muros-casa.ts): sillares grandes, el zócalo almohadillado y más oscuro, y las
 * manchas de la lluvia (la piedra nueva, casi sin manchas). Con `mortero`, el fondo de las juntas.
 */
function caraDeMuralla(l: Lienzo, az: Azar, c: Cara, tono: THREE.Color, hiladas: [number, number][], o: { nueva?: boolean; huecos?: Hueco[]; esquinas?: number; mortero?: boolean } = {}) {
  const arriba = hiladas[hiladas.length - 1][1];
  const manchas = manchasDeMuro({ largo: c.largo, v0: 0, v1: arriba, azar: az, fuerza: o.nueva ? 0.3 : 0.8 });
  const comun = {
    azar: az, huecos: o.huecos ?? [], hondo: 0.03, bisel: 0.03, junta: 0.022, tonoPunto: manchas,
    esquinas: o.esquinas === undefined ? undefined : { cara: o.esquinas, largo: 1.3, corto: 0.75 },
  };
  const zocalo = hiladas.filter(([a]) => a < 0.9 - 1e-6), resto = hiladas.filter(([a]) => a >= 0.9 - 1e-6);
  if (zocalo.length) sillares(l, c, { ...comun, hiladas: zocalo, color: tono.clone().multiplyScalar(0.86), largos: [1.5, 2.4], almohadilla: { alto: 0.05, margen: 0.12 } });
  if (resto.length) sillares(l, c, { ...comun, hiladas: resto, color: tono, largos: [1.0, 1.7] });
  if (o.mortero !== false) morteroDeCara(l, c, 0, arriba, 0.03);
}

/** Una torre de sillares por los cuatro lados (el núcleo, del color del mortero); `huecos` por cara (0 a 3). */
function torreDeSillares(b: GeoBuilder, l: Lienzo, az: Azar, cx: number, cz: number, w: number, d: number, alto: number, tono: THREE.Color, huecos: Hueco[][] = []) {
  const hondo = 0.03;
  b.box(w - 2 * hondo, alto, d - 2 * hondo, C.junta, { x: cx, y: Y + alto / 2, z: cz });
  const hil = hiladasHasta(alto - 0.22);
  carasDeCaja(cx, Y, cz, w, d).forEach((c, i) => caraDeMuralla(l, az, c, tono, hil, { huecos: huecos[i], esquinas: i, mortero: false }));
}

/**
 * Un tramo de muralla: por fuera, de piedra lisa como siempre; por dentro (lo que mira a la ciudad, `adentro` es hacia
 * dónde queda), de sillares. La hilera oscura de abajo, por fuera; arriba la cornisa y las almenas.
 */
function muro(b: GeoBuilder, l: Lienzo, az: Azar, axis: "x" | "z", from: number, to: number, at: number, adentro: 1 | -1, alto = 5.2, grueso = 1.2) {
  const len = to - from;
  const mid = (from + to) / 2;
  const tono = vary(K.piedra, 0.03);
  const hondo = 0.03;
  // el muro, un poco más delgado del lado de adentro (ahí van las piedras labradas)
  const g = grueso - hondo, c = at - (adentro * hondo) / 2;
  if (axis === "x") b.box(len, alto, g, tono, { x: mid, y: Y + alto / 2, z: c });
  else b.box(g, alto, len, tono, { x: c, y: Y + alto / 2, z: mid });
  const cara: Cara =
    axis === "x"
      ? adentro > 0 ? { o: [from, Y, at + grueso / 2], u: [1, 0], largo: len } : { o: [to, Y, at - grueso / 2], u: [-1, 0], largo: len }
      : adentro > 0 ? { o: [at + grueso / 2, Y, to], u: [0, -1], largo: len } : { o: [at - grueso / 2, Y, from], u: [0, 1], largo: len };
  caraDeMuralla(l, az, cara, tono, HILADAS_MURALLA);
  // la hilera de piedra más oscura abajo, por fuera
  const gz = grueso / 2 + 0.03, cz = at - adentro * (grueso / 4 + 0.015);
  if (axis === "x") b.box(len + 0.04, 0.9, gz, K.piedraOsc, { x: mid, y: Y + 0.45, z: cz });
  else b.box(gz, 0.9, len + 0.04, K.piedraOsc, { x: cz, y: Y + 0.45, z: mid });
  for (let p = from + 0.7; p < to - 0.4; p += 2.2) {
    if (axis === "x") b.box(1.0, 0.7, grueso, vary(K.piedraClara, 0.04), { x: p, y: Y + alto + 0.35, z: at });
    else b.box(grueso, 0.7, 1.0, vary(K.piedraClara, 0.04), { x: at, y: Y + alto + 0.35, z: p });
    // el remate de cada almena, un poco más ancho
    if (axis === "x") b.box(1.12, 0.09, grueso + 0.1, K.piedraOsc, { x: p, y: Y + alto + 0.745, z: at });
    else b.box(grueso + 0.1, 0.09, 1.12, K.piedraOsc, { x: at, y: Y + alto + 0.745, z: p });
  }
  // la cornisa: una hilera que sobresale bajo las almenas (la silueta del muro de cerca)
  if (axis === "x") b.box(len + 0.1, 0.2, grueso + 0.2, K.piedraClara, { x: mid, y: Y + alto - 0.1, z: at });
  else b.box(grueso + 0.2, 0.2, len + 0.1, K.piedraClara, { x: at, y: Y + alto - 0.1, z: mid });
}

function buildMurallas(root: THREE.Group, puerta: THREE.Group, fuegos: THREE.Vector3[]) {
  const b = new GeoBuilder(), s = new GeoBuilder();
  // la puerta va en su grupo: si tapa al jugador (al pasar bajo el arco), se aclara como los edificios
  const pb = new GeoBuilder(), ps = new GeoBuilder();
  // las piedras labradas, con su propio azar (el de la ciudad se gasta como antes)
  const lb = new Lienzo(), lp = new Lienzo(), az = azarDe(7201);
  const N = -72, S = 72, O = -21, E = MURO_ORIENTE;
  muro(b, lb, az, "z", N, -PUERTA.half - 4, E, -1);
  // al norte de la puerta, el tramo caído se dibuja aparte (construirMuroCaido) y crece con el servicio de todos
  muro(b, lb, az, "z", MURO_DESDE_Z + MURO_TRAMOS * MURO_TRAMO_LARGO, S, E, -1);
  muro(b, lb, az, "x", O, E + 0.6, N, 1);
  muro(b, lb, az, "x", O, E + 0.6, S, -1);
  muro(b, lb, az, "z", N, S, O, 1);
  // torres de las esquinas: de sillares por los cuatro lados, con su cornisa y sus almenas
  for (const [x, z] of [[E, N], [E, S], [O, N], [O, S]] as [number, number][]) {
    torreDeSillares(b, lb, az, x, z, 4, 4, 7, vary(K.piedra, 0.03));
    b.box(4.2, 0.22, 4.2, K.piedraClara, { x, y: Y + 6.9, z });
    for (const dx of [-1.4, 0, 1.4]) for (const dz of [-1.4, 1.4]) b.box(0.8, 0.7, 0.8, K.piedraClara, { x: x + dx, y: Y + 7.35, z: z + dz });
  }
  // la puerta oriental: dos torres de sillares (con la tronera en la cara de adentro), el arco y las hojas de cedro abiertas
  for (const sg of [-1, 1]) {
    const zc = sg * (PUERTA.half + 2);
    torreDeSillares(pb, lp, az, E + 0.6, zc, 3.6, 4, 7.6, vary(K.piedra, 0.03), [[], [], [], [{ u0: 1.68, u1: 2.32, v0: 4.68, v1: 5.72 }]]);
    for (const dz of [-1.4, 0, 1.4]) pb.box(0.8, 0.7, 0.8, K.piedraClara, { x: E - 0.9, y: Y + 7.95, z: zc + dz });
    // la cornisa de la torre, bajo sus almenas
    pb.box(3.8, 0.22, 4.2, K.piedraClara, { x: E + 0.6, y: Y + 7.5, z: zc });
    pb.raw(pisoConTono(E - 1.1, zc - 1.9, E + 2.3, zc + 1.9, "#bfa786", Y + 7.62, 0.9), "losas");
    pb.box(0.08, 0.9, 0.5, "#2e2418", { x: E - 1.14, y: Y + 5.2, z: zc }); // tronera
    // hoja de la puerta, abierta hacia adentro
    pb.box(0.16, 4.2, PUERTA.half - 0.1, K.cedro, { x: E - 1.0 - (PUERTA.half - 0.1) / 2, y: Y + 2.1, z: sg * (PUERTA.half - 0.1), ry: Math.PI / 2 });
    for (let k = 0; k < 4; k++) ps.sphere(0.05, C.bronce, { x: E - 1.0 - 0.4 - k * 0.6, y: Y + 1.3 + (k % 2) * 1.4, z: sg * (PUERTA.half - 0.2) }, 5, 4);
    fuegos.push(new THREE.Vector3(E - 1.6, Y + 3.4, sg * (PUERTA.half + 0.3)));
  }
  // el arco sobre el paso: de piedra (lo de abajo se ve al pasar) y de sillares por las dos caras
  const tonoArco = vary(K.piedra, 0.03);
  pb.box(3.6 - 0.06, 1.6, 2 * PUERTA.half + 0.2, tonoArco, { x: E + 0.6, y: Y + 5.4, z: 0 });
  pb.raw(pisoConTono(E - 1.17, -PUERTA.half - 0.1, E + 2.37, PUERTA.half + 0.1, "#bfa786", Y + 6.215, 0.9), "losas");
  const hilArco: [number, number][] = [[4.6, 5.1], [5.1, 5.65], [5.65, 6.2]];
  for (const c of [{ o: [E - 1.2, Y, -PUERTA.half - 0.1], u: [0, 1], largo: 2 * PUERTA.half + 0.2 }, { o: [E + 2.4, Y, PUERTA.half + 0.1], u: [0, -1], largo: 2 * PUERTA.half + 0.2 }] as Cara[]) {
    sillares(lp, c, { hiladas: hilArco, color: tonoArco, azar: az, largos: [1.0, 1.6], hondo: 0.03, bisel: 0.03, junta: 0.022 });
    morteroDeCara(lp, c, 4.6, 6.2, 0.03);
  }
  ps.box(0.06, 0.18, 2 * PUERTA.half, C.oroOsc, { x: E - 1.22, y: Y + 4.7, z: 0 });
  // el dintel de la puerta: una piedra que sobresale sobre el paso
  pb.box(0.5, 0.3, 2 * PUERTA.half + 0.6, K.piedraOsc, { x: E - 1.3, y: Y + 4.45, z: 0 });
  // antorcheros a los lados de la puerta
  for (const sg of [-1, 1]) {
    ps.cyl(0.04, 0.05, 0.9, C.bronceOsc, { x: E - 1.6, y: Y + 2.9, z: sg * (PUERTA.half + 0.3) }, 6);
    ps.lathe([[0, 0], [0.07, 0], [0.16, 0.1], [0.18, 0.16], [0.15, 0.16], [0, 0.08]], C.bronce, { x: E - 1.6, y: Y + 3.33, z: sg * (PUERTA.half + 0.3) }, 10);
  }
  b.raw(lb.geometria());
  pb.raw(lp.geometria());
  meshes(root, b, s, true, true, 40);
  meshes(puerta, pb, ps, true);
}

/**
 * El muro caído al norte de la puerta (shared/muro.ts): los tramos levantados, el que se está
 * levantando (con su andamio, más alto según las piedras) y los caídos (escombros).
 */
export function construirMuroCaido(construidos: number, progreso: number): THREE.Group {
  const grupo = new THREE.Group();
  const b = new GeoBuilder();
  // la cara de adentro de cada tramo levantado, de sillares (con su propio azar)
  const l = new Lienzo(), az = azarDe(3206);
  const E = MURO_ORIENTE, alto = 5.2, grueso = 1.2, hondo = 0.03;
  rnd = mulberry32(3205);
  for (let i = 0; i < MURO_TRAMOS; i++) {
    const z0 = MURO_DESDE_Z + i * MURO_TRAMO_LARGO, zc = z0 + MURO_TRAMO_LARGO / 2;
    // la cara que mira a la ciudad (al poniente); cada tramo con sus piedras, como lo levantó cada familia (Nehemías 3)
    const cara: Cara = { o: [E - grueso / 2, Y, z0], u: [0, 1], largo: MURO_TRAMO_LARGO };
    if (i < construidos) {
      // levantado: piedra nueva, un poco más clara, con su almena
      const tono = vary("#d6c4a3", 0.03);
      b.box(grueso - hondo, alto, MURO_TRAMO_LARGO + 0.02, tono, { x: E + hondo / 2, y: Y + alto / 2, z: zc });
      caraDeMuralla(l, az, cara, tono, HILADAS_MURALLA, { nueva: true });
      b.box(grueso / 2 + 0.03, 0.9, MURO_TRAMO_LARGO + 0.04, K.piedraOsc, { x: E + grueso / 4 + 0.015, y: Y + 0.45, z: zc });
      b.box(grueso, 0.7, 1.0, vary(K.piedraClara, 0.04), { x: E, y: Y + alto + 0.35, z: zc });
      b.box(grueso + 0.1, 0.09, 1.12, K.piedraOsc, { x: E, y: Y + alto + 0.745, z: zc });
      b.box(grueso + 0.2, 0.2, MURO_TRAMO_LARGO + 0.02, K.piedraClara, { x: E, y: Y + alto - 0.1, z: zc });
    } else if (i === construidos) {
      // en obra: tan alto como las piedras juntadas, con andamio de cedro y piedras listas al pie
      const h = 1.0 + (alto - 1.0) * Math.max(0, Math.min(1, progreso));
      const tono = vary(K.piedra, 0.03);
      b.box(grueso - hondo, h, MURO_TRAMO_LARGO, tono, { x: E + hondo / 2, y: Y + h / 2, z: zc });
      const hil = HILADAS_MURALLA.filter(([a]) => a < h - 0.05).map(([a, c]): [number, number] => [a, Math.min(c, h)]);
      if (hil.length) caraDeMuralla(l, az, cara, tono, hil, { nueva: true });
      for (const dz of [-0.9, 0.9]) for (const dx of [-1.0, -2.2]) b.cyl(0.06, 0.07, alto + 0.6, K.cedroOsc, { x: E + dx, y: Y + (alto + 0.6) / 2, z: zc + dz }, 5);
      for (let k = 1; k <= 3; k++) b.box(1.5, 0.08, MURO_TRAMO_LARGO + 0.4, K.cedro, { x: E - 1.6, y: Y + k * 1.7, z: zc });
      for (let k = 0; k < 6; k++) b.box(0.5, 0.35, 0.35, vary(K.piedra, 0.06), { x: E - 2.6 - rr(0, 1.2), y: Y + 0.18, z: zc + rr(-1, 1), ry: rr(0, 1) });
      b.cyl(0.25, 0.3, 0.4, "#8a6a42", { x: E - 3.2, y: Y + 0.2, z: zc + 0.6 }, 8); // el cesto de la mezcla
    } else {
      // caído: lo que queda del muro y las piedras rodadas
      b.box(grueso, 1.0, MURO_TRAMO_LARGO, vary(K.piedraOsc, 0.05), { x: E, y: Y + 0.5, z: zc });
      for (let k = 0; k < 5; k++) b.box(rr(0.4, 0.8), rr(0.3, 0.6), rr(0.4, 0.8), vary(K.piedra, 0.07), { x: E - rr(0.8, 2.2), y: Y + 0.2, z: zc + rr(-0.9, 0.9), rx: rr(0, 0.6), ry: rr(0, 1.5) });
    }
  }
  if (!l.vacio) b.raw(l.geometria());
  meshes(grupo, b, null, true);
  return grupo;
}

// ---------------------------------------------------------------- el palacio del rey (1 Reyes 7:1-12)
function buildPalacio(root: THREE.Group, fuegos: THREE.Vector3[]) {
  const m = new GeoBuilder(), s = new GeoBuilder();
  const [x0, z0, x1, z1] = PALACIO;
  const W = x1 - x0, D = z1 - z0, H = 6.4;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  // tres hileras de piedras labradas y una de vigas de cedro (1 Reyes 7:12). Los bloques de antes se arman aparte, sin
  // usarlos, solo para gastar el azar del templo igual que antes (así lo que se arma después queda igual)
  const hileras: Course[] = [
    { h: 1.6, color: K.piedraOsc, len: 2.4 },
    { h: 1.6, color: K.piedraClara, len: 2.4 },
    { h: 1.6, color: K.piedra, len: 2.4 },
    { h: 0.4, color: K.cedro, len: 3.4, inset: 0.08 },
    { h: 1.2, color: K.piedraClara, len: 2.4 },
  ];
  const nada = new GeoBuilder();
  blockWall(nada, "x", x0, x1, z0 + 0.4, 0.8, hileras, Y);
  blockWall(nada, "x", x0, x1, z1 - 0.4, 0.8, hileras, Y);
  blockWall(nada, "z", z0 + 0.8, z1 - 0.8, x0 + 0.4, 0.8, hileras, Y);
  blockWall(nada, "z", z0 + 0.8, z1 - 0.8, x1 - 0.4, 0.8, hileras, Y);
  // los muros, de piedras grandes y costosas (1 Reyes 7:9-10): almohadilladas, de hasta tres metros, con su propio azar
  const az = azarDe(4711), l = new Lienzo(), hondo = 0.04, g = 0.8;
  m.box(W - 2 * hondo, H, g - hondo, C.junta, { x: cx, y: Y + H / 2, z: z0 + hondo + (g - hondo) / 2 });
  m.box(W - 2 * hondo, H, g - hondo, C.junta, { x: cx, y: Y + H / 2, z: z1 - hondo - (g - hondo) / 2 });
  m.box(g - hondo, H, D - 2 * g, C.junta, { x: x0 + hondo + (g - hondo) / 2, y: Y + H / 2, z: cz });
  m.box(g - hondo, H, D - 2 * g, C.junta, { x: x1 - hondo - (g - hondo) / 2, y: Y + H / 2, z: cz });
  const caras = carasDeCaja(cx, Y, cz, W, D);
  // en el frente (la cara 2, que mira a -z: u desde x1) la puerta grande y las ventanas en tres hileras, frente a frente
  // (1 Reyes 7:4), con su marco de piedra
  const uDe = (x: number) => x1 - x;
  const ventanas: { x: number; y: number }[] = [];
  for (const yv of [1.4, 2.9, 4.3]) for (let x = x0 + 2.0; x < x1 - 1.5; x += 2.6) if (Math.abs(x - 17) >= 2.2) ventanas.push({ x, y: yv });
  const huecosFrente: Hueco[] = [
    { u0: uDe(17) - 1.7, u1: uDe(17) + 1.7, v0: 0, v1: 3.8 },
    { u0: uDe(17) - 2.0, u1: uDe(17) + 2.0, v0: 3.8, v1: 4.3 },
    ...ventanas.map((w) => ({ u0: uDe(w.x) - 0.37, u1: uDe(w.x) + 0.37, v0: w.y - 0.56, v1: w.y + 0.57 })),
  ];
  const grupos: [[number, number][], string][] = [[[[0, 1.6]], K.piedraOsc], [[[1.6, 3.2]], K.piedraClara], [[[3.2, 4.8]], K.piedra], [[[5.2, 6.4]], K.piedraClara]];
  caras.forEach((c, i) => {
    const manchas = manchasDeMuro({ largo: c.largo, v0: 0, v1: H, azar: az, fuerza: 0.6 });
    for (const [hil, col] of grupos)
      sillares(l, c, { hiladas: hil, color: new THREE.Color(col), azar: az, huecos: i === 2 ? huecosFrente : [], esquinas: { cara: i, largo: 2.4, corto: 1.3 }, largos: [2.0, 3.2], hondo, bisel: 0.035, junta: 0.026, tonoPunto: manchas, almohadilla: { alto: 0.035, margen: 0.12 } });
  });
  // la hilera de vigas de cedro, un poco adentro, y en el frente las puntas de las vigas
  m.box(W - 2 * hondo, 0.4, g - 0.06, K.cedro, { x: cx, y: Y + 5.0, z: z0 + 0.4 });
  m.box(W - 2 * hondo, 0.4, g - 0.06, K.cedro, { x: cx, y: Y + 5.0, z: z1 - 0.4 });
  m.box(g - 0.06, 0.4, D - 2 * hondo, K.cedro, { x: x0 + 0.4, y: Y + 5.0, z: cz });
  m.box(g - 0.06, 0.4, D - 2 * hondo, K.cedro, { x: x1 - 0.4, y: Y + 5.0, z: cz });
  for (let x = x0 + 0.65; x < x1 - 0.4; x += 1.3) m.cyl(0.13, 0.13, 0.08, K.cedroOsc, { x, y: Y + 5.0, z: z0, rx: Math.PI / 2 }, 8);
  // la albardilla sobre los muros y las almenas encima
  for (const zz of [z0 + 0.4, z1 - 0.4]) m.box(W + 0.08, 0.12, g + 0.08, K.piedraClara, { x: cx, y: Y + H + 0.06, z: zz });
  for (const xx of [x0 + 0.4, x1 - 0.4]) m.box(g + 0.08, 0.12, D - 2 * g, K.piedraClara, { x: xx, y: Y + H + 0.06, z: cz });
  m.box(W - 1.4, 0.3, D - 1.4, K.cedroOsc, { x: cx, y: Y + H - 0.2, z: cz });
  m.raw(pisoConTono(x0 + 0.7, z0 + 0.7, x1 - 0.7, z1 - 0.7, "#c2a17a", Y + H - 0.045, 1.4, (x, z) => 0.8 + 0.2 * suave(0, 1.4, Math.min(x - x0 - 0.7, x1 - 0.7 - x, z - z0 - 0.7, z1 - 0.7 - z))), "terrado");
  for (let x = x0 + 0.6; x < x1 - 0.2; x += 1.6) m.box(1.0, 0.7, 0.9, K.piedraClara, { x, y: Y + H + 0.47, z: z0 + 0.4 });
  for (let x = x0 + 0.6; x < x1 - 0.2; x += 1.6) m.box(1.0, 0.7, 0.9, K.piedraClara, { x, y: Y + H + 0.47, z: z1 - 0.4 });
  // el pórtico del trono, más alto, en el centro (1 Reyes 7:7), también de piedras almohadilladas
  const tonoT = vary(K.piedraClara, 0.03);
  m.box(9 - 2 * hondo, 2.4, 7 - 2 * hondo, C.junta, { x: cx, y: Y + H + 1.2, z: cz });
  carasDeCaja(cx, Y + H, cz, 9, 7).forEach((c, i) =>
    sillares(l, c, { hiladas: [[0, 0.8], [0.8, 1.6], [1.6, 2.4]], color: tonoT, azar: az, esquinas: { cara: i, largo: 1.6, corto: 0.9 }, largos: [1.3, 2.1], hondo, bisel: 0.03, junta: 0.022, almohadilla: { alto: 0.03, margen: 0.08 } }),
  );
  m.box(9.4, 0.3, 7.4, K.cedro, { x: cx, y: Y + H + 2.5, z: cz });
  s.box(9.5, 0.12, 0.12, C.oro, { x: cx, y: Y + H + 2.3, z: cz - 3.6 });
  // las ventanas: el hueco oscuro, adentro, con su alféizar, su dintel y sus jambas
  for (const w of ventanas) {
    m.box(0.55, 0.9, 0.05, "#2e2418", { x: w.x, y: Y + w.y, z: z0 + 0.055 });
    m.box(0.79, 0.1, 0.12, K.piedraClara, { x: w.x, y: Y + w.y - 0.5, z: z0 - 0.02 });
    m.box(0.73, 0.12, 0.1, K.piedraClara, { x: w.x, y: Y + w.y + 0.51, z: z0 - 0.01 });
    for (const sg of [-1, 1]) m.box(0.08, 0.9, 0.09, K.piedraClara, { x: w.x + sg * 0.315, y: Y + w.y, z: z0 - 0.005 });
  }
  // el pórtico de columnas de cedro (1 Reyes 7:6) y la gran puerta
  const [px0, pz0, px1, pz1] = PALACIO_PORTICO;
  m.box(px1 - px0, 0.25, pz1 - pz0, vary(K.piedraClara, 0.03), { x: (px0 + px1) / 2, y: Y + 0.12, z: (pz0 + pz1) / 2 });
  for (const x of [7, 10, 13, 21, 24, 27]) {
    m.cyl(0.3, 0.34, 4.2, K.cedro, { x, y: Y + 2.35, z: 20.6 }, 12);
    m.box(0.8, 0.2, 0.8, K.piedraClara, { x, y: Y + 0.35, z: 20.6 });
    s.box(0.74, 0.16, 0.74, C.oroOsc, { x, y: Y + 4.5, z: 20.6 });
  }
  m.box(px1 - px0 + 0.4, 0.35, pz1 - pz0 + 0.6, K.cedroOsc, { x: (px0 + px1) / 2, y: Y + 4.75, z: (pz0 + pz1) / 2 });
  // las tablas de cedro del techo del pórtico, una junto a otra
  const tablas = Math.round((px1 - px0 + 0.4) / 0.46), anchoT = (px1 - px0 + 0.4) / tablas, azT = azarDe(1707);
  for (let k = 0; k < tablas; k++) m.con("cedro").box(anchoT - 0.02, 0.06, pz1 - pz0 + 0.66, new THREE.Color(K.cedro).multiplyScalar(0.88 + azT() * 0.24), { x: px0 - 0.2 + anchoT * (k + 0.5), y: Y + 4.95, z: (pz0 + pz1) / 2 });
  m.con(null);
  m.box(px1 - px0 + 0.5, 0.18, 0.2, K.piedraClara, { x: (px0 + px1) / 2, y: Y + 5.0, z: pz0 - 0.2 });
  // la puerta de cedro con clavos de bronce, entre jambas de piedra clara y bajo su dintel, con la franja de oro
  m.box(2.8, 3.8, 0.16, K.cedro, { x: 17, y: Y + 1.9, z: z0 + 0.08 });
  for (const sg of [-1, 1]) m.box(0.3, 3.8, 0.12, K.piedraClara, { x: 17 + sg * 1.55, y: Y + 1.9, z: z0 });
  m.box(4.0, 0.5, 0.13, K.piedraClara, { x: 17, y: Y + 4.05, z: z0 - 0.005 });
  for (let r = 0; r < 5; r++) for (let q = 0; q < 4; q++) s.sphere(0.05, C.bronce, { x: 16 + q * 0.66, y: Y + 0.5 + r * 0.72, z: z0 - 0.01 }, 5, 4);
  s.box(3.2, 0.2, 0.2, C.oro, { x: 17, y: Y + 3.95, z: z0 - 0.09 });
  // estandartes del rey: de tela púrpura con su filo de oro, atados al asta, que se mecen con el viento (three/telas.ts)
  const telasPalacio = new Telas();
  for (const x of [x0 + 0.6, x1 - 0.6]) {
    m.cyl(0.05, 0.06, 3.4, K.cedroOsc, { x, y: Y + H + 1.7, z: z0 + 0.4 }, 6);
    telasPalacio.pano([x, Y + H + 3.25, z0 + 0.36], [0, -1], 0.9, 1.35, C.purpura, "asta", { orla: C.oro });
    s.sphere(0.09, C.oro, { x, y: Y + H + 3.45, z: z0 + 0.4 }, 6, 5);
  }
  root.add(telasPalacio.malla());
  m.raw(l.geometria());
  // palmeras en maceteros a los lados de la puerta
  const t = new GeoBuilder();
  for (const x of [14.2, 19.8]) {
    m.cyl(0.42, 0.5, 0.5, K.piedraClara, { x, y: Y + 0.25, z: 19.2 }, 10);
    palmTree(t, x, Y + 0.45, 19.2, 0.75);
  }
  meshes(root, m, s, true);
  meshes(root, t, null, true);
  for (const x of [15.4, 18.6]) fuegos.push(new THREE.Vector3(x, Y + 3.0, 19.9));
}

// ---------------------------------------------------------------- la escuela de los profetas (2 Reyes 6:1-2)
function buildEscuela(root: THREE.Group) {
  const m = new GeoBuilder();
  const [x0, z0, x1, z1] = ESCUELA;
  const W = x1 - x0, D = z1 - z0;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  // zócalo de piedras labradas con sus esquinas trabadas (cortado en la puerta) y paredes de vigas: cada uno trajo una
  // viga (2 Reyes 6:2)
  const azE = azarDe(2601), lE = new Lienzo();
  m.box(W - 0.05, 0.8, D - 0.05, C.junta, { x: cx, y: Y + 0.4, z: cz });
  carasDeCaja(cx, Y, cz, W, D).forEach((c, i) =>
    sillares(lE, c, { hiladas: [[0, 0.4], [0.4, 0.8]], color: new THREE.Color(K.piedraOsc), azar: azE, huecos: i === 0 ? [{ u0: 17 - x0 - 0.85, u1: 17 - x0 + 0.85, v0: 0.4, v1: 0.8 }] : [], esquinas: { cara: i, largo: 0.8, corto: 0.45 }, largos: [0.55, 1.0], junta: 0.016 }),
  );
  m.raw(lE.geometria());
  for (let k = 0; k < 9; k++) {
    const y = Y + 1.0 + k * 0.3;
    m.cyl(0.16, 0.16, W, vary(K.cedro, 0.1), { x: cx, y, z: z0 + 0.2, rz: Math.PI / 2 }, 7);
    m.cyl(0.16, 0.16, W, vary(K.cedro, 0.1), { x: cx, y, z: z1 - 0.2, rz: Math.PI / 2 }, 7);
    m.cyl(0.16, 0.16, D, vary(K.cedro, 0.1), { x: x0 + 0.2, y, z: cz, rx: Math.PI / 2 }, 7);
    m.cyl(0.16, 0.16, D, vary(K.cedro, 0.1), { x: x1 - 0.2, y, z: cz, rx: Math.PI / 2 }, 7);
  }
  m.box(W - 0.4, 2.7, D - 0.4, "#5e4a35", { x: cx, y: Y + 2.15, z: cz });
  // techo de vigas con un alero corto (que no tape la calle ni el lugar de oración)
  m.box(W + 0.6, 0.25, D + 0.7, K.cedroOsc, { x: cx, y: Y + 3.75, z: cz + 0.1 });
  for (let x = x0 - 0.2; x < x1 + 0.3; x += 0.9) m.cyl(0.09, 0.09, D + 0.8, vary(K.cedro, 0.1), { x, y: Y + 3.95, z: cz + 0.1, rx: Math.PI / 2 }, 6);
  // ventanas en el frente (la luz de la lámpara se ve de noche por ellas)
  for (const x of [10.2, 12.8, 21.2, 23.8]) {
    m.box(0.9, 0.7, 0.06, "#2a1d12", { x, y: Y + 2.15, z: z1 + 0.03 });
    m.box(1.05, 0.08, 0.1, K.cedro, { x, y: Y + 1.78, z: z1 + 0.05 });
  }
  // un portal sobre la puerta: dos postes y su techito
  for (const x of [15.7, 18.3]) m.cyl(0.08, 0.09, 2.6, K.cedroOsc, { x, y: Y + 1.3, z: z1 + 1.15 }, 7);
  m.box(3.2, 0.14, 1.5, K.cedro, { x: 17, y: Y + 2.65, z: z1 + 0.62, rx: -0.12 });
  // la puerta, los bancos del frente y el estante de los rollos
  m.box(1.6, 2.4, 0.14, "#3b2a1c", { x: 17, y: Y + 1.6, z: z1 + 0.02 });
  for (const x of [11, 23]) m.box(3.2, 0.28, 0.5, K.cedro, { x, y: Y + 0.14, z: z1 + 0.9 });
  m.box(2.2, 1.6, 0.5, K.cedroOsc, { x: 20.6, y: Y + 1.6, z: z1 + 0.32 });
  for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) m.cyl(0.07, 0.07, 0.42, "#efe4c9", { x: 19.8 + q * 0.32, y: Y + 1.05 + r * 0.45, z: z1 + 0.5, rx: Math.PI / 2 }, 8);
  jar(m, 13.6, Y, z1 + 0.6, 1.3, "#a85f35");
  meshes(root, m, null, true);

  // el monte para orar, con olivos y una roca
  const h = new GeoBuilder();
  const [hx0, hz0, hx1, hz1] = MONTE_ORACION;
  const hx = (hx0 + hx1) / 2, hz = (hz0 + hz1) / 2;
  h.add(new THREE.IcosahedronGeometry(1, 2), vary("#9c9064", 0.05), { x: hx, y: Y - 0.4, z: hz, sx: (hx1 - hx0) / 2 + 1, sy: 3.2, sz: (hz1 - hz0) / 2 + 1 });
  h.add(new THREE.IcosahedronGeometry(0.9, 0), "#a89678", { x: hx + 0.6, y: Y + 2.6, z: hz + 0.5, sx: 1.3, sy: 0.7 });
  for (const [dx, dz] of [[-2.2, -4], [2.6, -3], [-2.6, 3.6], [2.2, 4.6]] as [number, number][]) oliveTree(h, hx + dx, Y + 1.4, hz + dz, 1.05);
  // el lugar de oración al pie del monte: una piedra plana y una estera para arrodillarse
  const [ox, oz] = ORACION_PUNTO;
  h.add(new THREE.IcosahedronGeometry(0.55, 1), "#b3a587", { x: ox - 0.95, y: Y + 0.12, z: oz, sx: 1.2, sy: 0.35, sz: 0.9 });
  h.box(0.9, 0.03, 0.55, "#a8874c", { x: ox - 0.1, y: Y + 0.02, z: oz });
  meshes(root, h, null, true);
}

// ---------------------------------------------------------------- la cámara de los sacerdotes (2 Crónicas 31:11)
function buildCamara(root: THREE.Group, fuegos: THREE.Vector3[]) {
  const m = new GeoBuilder();
  const [x0, z0, x1, z1] = CAMARA;
  const W = x1 - x0, D = z1 - z0;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const H = 3.1;
  // muros de piedra labrada contra el muro del monte: sillares como los de las casas de piedra (el azar de la ciudad,
  // como antes: el tono y las cinco juntas de antes; las piedras, con su propio azar)
  const tono = vary(C.piedraClara, 0.02);
  const juntas = [vary(C.junta, 0.04), vary(C.junta, 0.04), vary(C.junta, 0.04), vary(C.junta, 0.04), vary(C.junta, 0.04)];
  const az = azarDe(3511), l = new Lienzo(), hondo = 0.025;
  const claro = tono.clone().lerp(new THREE.Color(C.piedraClara), 0.5).multiplyScalar(1.04);
  m.box(W - 2 * hondo, H, D - 2 * hondo, juntas[0], { x: cx, y: Y + H / 2, z: cz });
  // el frente mira a la plaza (+x, la cara 1: u desde z1): la puerta y dos ventanas altas
  const uc = D / 2;
  const huecosF: Hueco[] = [{ u0: uc - 0.84, u1: uc + 0.84, v0: 0, v1: 2.52 }, ...[-2.4, 2.4].map((dz) => ({ u0: uc - dz - 0.5, u1: uc - dz + 0.5, v0: 1.62, v1: 2.47 }))];
  const hiladas = hiladasDe(0, H, 0.42, 0.44, az);
  carasDeCaja(cx, Y, cz, W, D).forEach((c, i) =>
    sillares(l, c, { hiladas, color: tono, azar: az, huecos: i === 1 ? huecosF : [], esquinas: { cara: i, largo: 0.7, corto: 0.4 }, largos: [0.7, 1.15], junta: 0.018, tonoHilada: (k) => (k === 0 ? 0.88 : 1), tonoPunto: manchasDeMuro({ largo: c.largo, v0: 0, v1: H + 0.46, azar: az, fuerza: 0.6 }) }),
  );
  // la cornisa, el pretil (Deuteronomio 22:8) con su albardilla y el terrado
  remateDeSillares(m, l, az, cx, Y + H, cz, W, D, tono, claro, hondo);
  m.raw(l.geometria());
  // la puerta entre jambas de piedra, con su dintel de cedro; las ventanas, adentro, con alféizar de cedro y dintel
  m.box(1.4, 2.3, 0.1, "#3b2a1c", { x: x1 - 0.06, y: Y + 1.15, z: cz, ry: Math.PI / 2 });
  for (const dz of [-0.77, 0.77]) m.box(0.1, 2.3, 0.12, claro, { x: x1 - 0.02, y: Y + 1.15, z: cz + dz });
  m.box(1.7, 0.18, 0.16, C.cedro, { x: x1 + 0.03, y: Y + 2.4, z: cz, ry: Math.PI / 2 });
  for (const dz of [-2.4, 2.4]) {
    m.box(0.8, 0.6, 0.06, "#2a1d12", { x: x1 - 0.035, y: Y + 2.05, z: cz + dz, ry: Math.PI / 2 });
    m.box(0.95, 0.08, 0.1, C.cedro, { x: x1 + 0.05, y: Y + 1.72, z: cz + dz, ry: Math.PI / 2 });
    m.box(0.12, 0.1, 1.0, claro, { x: x1 - 0.01, y: Y + 2.4, z: cz + dz });
  }
  // el pórtico de dos pilares
  for (const dz of [-1.3, 1.3]) {
    m.cyl(0.16, 0.19, 2.75, C.piedra, { x: x1 + 1.0, y: Y + 1.375, z: cz + dz }, 10);
    m.box(0.42, 0.14, 0.42, C.piedraOsc, { x: x1 + 1.0, y: Y + 2.8, z: cz + dz });
  }
  m.box(1.25, 0.18, 3.2, C.cedroOsc, { x: x1 + 0.55, y: Y + 2.95, z: cz });
  m.box(1.05, 0.05, 2.9, "#d7c7a2", { x: x1 + 0.52, y: Y + 0.03, z: cz });
  // las tinajas del aceite y del agua para lavarse, a los lados del pórtico
  jar(m, x1 + 0.45, Y, z0 + 0.55, 1.25, "#a85f35");
  jar(m, x1 + 0.4, Y, z1 - 0.55, 1.15);
  jar(m, x1 + 0.85, Y, z1 - 0.95, 0.9, "#b8673a");
  // dos lamparillas de aceite junto a la puerta: de noche se ven encendidas
  for (const dz of [-0.95, 0.95]) {
    m.box(0.3, 0.05, 0.2, C.cedro, { x: x1 + 0.12, y: Y + 1.95, z: cz + dz });
    m.lathe([[0, 0], [0.07, 0.005], [0.09, 0.04], [0.06, 0.06], [0, 0.055]], "#b0643a", { x: x1 + 0.14, y: Y + 1.98, z: cz + dz, sx: 1.4 }, 10);
    fuegos.push(new THREE.Vector3(x1 + 0.16, Y + 2.1, cz + dz));
  }
  meshes(root, m, null, true);
}

// ---------------------------------------------------------------- la casa de la sabiduría (Proverbios 9:1)
function buildSabiduria(root: THREE.Group, fuegos: THREE.Vector3[]) {
  const m = new GeoBuilder();
  const [x0, z0, x1, z1] = SABIDURIA;
  const W = x1 - x0, D = z1 - z0;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const H = 3.9;
  const ORO = "#d9a72b", MARMOL = "#efe7d6", PURPURA = "#4b2a7a";
  // la sala, de sillares de piedra clara (el azar de la ciudad como antes: el tono y las seis juntas), con su franja de
  // oro arriba
  const tono = vary(C.piedraClara, 0.02);
  const juntas = [vary(C.junta, 0.04), vary(C.junta, 0.04), vary(C.junta, 0.04), vary(C.junta, 0.04), vary(C.junta, 0.04), vary(C.junta, 0.04)];
  const az = azarDe(9101), l = new Lienzo(), hondo = 0.025;
  const claro = tono.clone().lerp(new THREE.Color(MARMOL), 0.5).multiplyScalar(1.02);
  m.box(W - 2 * hondo, H, D - 2 * hondo, juntas[0], { x: cx, y: Y + H / 2, z: cz });
  // el frente mira a la plaza (+x, la cara 1: u desde z1): la puerta grande, arriba de la grada
  const uc = D / 2;
  const hiladas = hiladasDe(0, H, 0.45, 0.46, az);
  carasDeCaja(cx, Y, cz, W, D).forEach((c, i) =>
    sillares(l, c, { hiladas, color: tono, azar: az, huecos: i === 1 ? [{ u0: uc - 1.0, u1: uc + 1.0, v0: 0.45, v1: 3.36 }] : [], esquinas: { cara: i, largo: 0.7, corto: 0.4 }, largos: [0.7, 1.15], junta: 0.018, tonoHilada: (k) => (k === 0 ? 0.9 : 1), tonoPunto: manchasDeMuro({ largo: c.largo, v0: 0, v1: H + 0.46, azar: az, fuerza: 0.5 }) }),
  );
  m.box(W + 0.06, 0.22, D + 0.06, ORO, { x: cx, y: Y + H - 0.45, z: cz });
  // la cornisa, el pretil (Deuteronomio 22:8) con su albardilla y el terrado
  remateDeSillares(m, l, az, cx, Y + H, cz, W, D, tono, claro, hondo);
  m.raw(l.geometria());
  // la grada con tres escalones que suben desde la plaza
  for (let s = 0; s < 3; s++) {
    const w = 1.7 - s * 0.42;
    m.box(w, 0.15, D + 0.8 - s * 0.2, vary(C.piedra, 0.02), { x: x1 + w / 2, y: Y + 0.075 + s * 0.15, z: cz });
  }
  const top = Y + 0.45;
  // las siete columnas de mármol, con basa y capitel de oro
  for (const [xc, zc] of SABIDURIA_COLUMNAS) {
    m.box(0.42, 0.12, 0.42, ORO, { x: xc, y: top + 0.06, z: zc });
    m.cyl(0.15, 0.18, 3.1, MARMOL, { x: xc, y: top + 0.12 + 1.55, z: zc }, 12);
    m.box(0.46, 0.16, 0.46, ORO, { x: xc, y: top + 3.3, z: zc });
  }
  // el arquitrabe y el remate escalonado sobre las columnas
  m.box(1.5, 0.3, D + 0.3, MARMOL, { x: x1 + 0.75, y: top + 3.53, z: cz });
  m.box(1.52, 0.1, D + 0.32, ORO, { x: x1 + 0.75, y: top + 3.72, z: cz });
  m.box(1.2, 0.35, D - 0.8, MARMOL, { x: x1 + 0.6, y: top + 3.95, z: cz });
  m.box(0.8, 0.3, D - 2.4, MARMOL, { x: x1 + 0.4, y: top + 4.27, z: cz });
  // la puerta grande, de cedro con chapas de oro, entre jambas de mármol
  m.box(1.7, 2.7, 0.1, "#3b2a1c", { x: x1 - 0.06, y: top + 1.35, z: cz, ry: Math.PI / 2 });
  for (const dz of [-0.42, 0.42]) m.box(0.62, 2.4, 0.04, "#5a3d22", { x: x1 - 0.005, y: top + 1.3, z: cz + dz, ry: Math.PI / 2 });
  for (const dz of [-0.92, 0.92]) m.box(0.1, 2.7, 0.14, claro, { x: x1 - 0.015, y: top + 1.35, z: cz + dz });
  m.box(1.9, 0.18, 0.16, ORO, { x: x1 + 0.06, y: top + 2.8, z: cz, ry: Math.PI / 2 });
  // dos estandartes de púrpura con su orla de oro, a los extremos del pórtico
  const telasPortico = new Telas();
  for (const zz of [z0 + 0.75, z1 - 0.75]) telasPortico.pano([x1 + 0.12, top + 2.85, zz - 0.31], [0, 1], 0.62, 1.74, PURPURA, "arriba", { orla: ORO, viento: 0.45 });
  root.add(telasPortico.malla());
  // dos candeleros altos junto a la puerta: de noche se ven encendidos
  for (const dz of [-1.3, 1.3]) {
    m.cyl(0.04, 0.07, 1.5, ORO, { x: x1 + 0.42, y: top + 0.75, z: cz + dz }, 8);
    m.lathe([[0, 0], [0.1, 0.01], [0.14, 0.06], [0.1, 0.09], [0, 0.08]], ORO, { x: x1 + 0.42, y: top + 1.5, z: cz + dz }, 10);
    fuegos.push(new THREE.Vector3(x1 + 0.42, top + 1.66, cz + dz));
  }
  meshes(root, m, null, true);
}

/**
 * El remate de un edificio de sillares (como el de las casas de piedra), con `y` en lo alto del muro: la cornisa que
 * sale, el pretil de una hilada con su albardilla y, adentro, el terrado de barro apisonado.
 */
function remateDeSillares(m: GeoBuilder, l: Lienzo, az: Azar, cx: number, y: number, cz: number, w: number, d: number, tono: THREE.Color, claro: THREE.Color, hondo: number) {
  m.box(w + 0.14, 0.13, d + 0.14, claro, { x: cx, y: y + 0.065, z: cz });
  carasDeCaja(cx, y, cz, w, d).forEach((c, i) => sillares(l, c, { hiladas: [[0.14, 0.46]], color: tono, azar: az, esquinas: { cara: i + 1, largo: 0.7, corto: 0.4 }, largos: [0.7, 1.15], junta: 0.018 }));
  const pz = d / 2 - hondo - 0.06, px = w / 2 - hondo - 0.06;
  for (const sg of [-1, 1]) {
    m.box(w - 2 * hondo, 0.32, 0.12, tono, { x: cx, y: y + 0.3, z: cz + sg * pz });
    m.box(0.12, 0.32, d - 2 * hondo, tono, { x: cx + sg * px, y: y + 0.3, z: cz });
    m.box(w + 0.08, 0.06, 0.2, claro, { x: cx, y: y + 0.49, z: cz + sg * (d / 2 - 0.06) });
    m.box(0.2, 0.06, d - 0.32, claro, { x: cx + sg * (w / 2 - 0.06), y: y + 0.49, z: cz });
  }
  terradoDeCasa(m, w, d, y + 0.14, hondo + 0.12, az, cx, cz);
}

/** Las hiladas de un muro de piedra: el zócalo (si lo hay) y las demás de alto parecido, no igual. */
function hiladasDe(desde: number, hasta: number, zocalo: number, alto: number, az: Azar): [number, number][] {
  const out: [number, number][] = zocalo > 0 ? [[desde, desde + zocalo]] : [];
  const y0 = desde + zocalo;
  const n = Math.max(1, Math.round((hasta - y0) / alto));
  const altos = Array.from({ length: n }, () => 0.9 + az() * 0.2);
  const suma = altos.reduce((a, b) => a + b, 0);
  let y = y0;
  for (const a of altos) {
    const y1 = y + ((hasta - y0) * a) / suma;
    out.push([y, y1]);
    y = y1;
  }
  out[out.length - 1][1] = hasta;
  return out;
}

// ---------------------------------------------------------------- los barrios
let frutosVisibles = true;
/** Si se ven los frutos de las parras y de las higueras (los barrios que se armen después salen así). */
export function verFrutos(si: boolean) {
  frutosVisibles = si;
}

/** Una casa ya armada: su malla en su lugar y lo suyo que va en las mallas del barrio (luces, frutos, telas y hojas). */
type CasaArmada = { firma: string; malla: THREE.Mesh; luz: THREE.BufferGeometry | null; frutos: THREE.BufferGeometry | null; telas: Telas; hojas: Follaje };
const armadas = new Map<string, CasaArmada>();

/**
 * La casa de una parcela. Si no cambió desde la última vez, es la misma malla: sembrar un surco o comprar un tapete no vuelve a
 * armar las cuarenta casas del barrio.
 */
function casaArmada(clave: string, c: CasaDibujo, nivel: number, lado: 1 | -1, mat: THREE.Matrix4): CasaArmada {
  const semilla = c.personajeId * 7919 + c.nivel;
  const firma = JSON.stringify([nivel, semilla, lado, c.obras ?? [], c.adornos ?? null, !!c.pueblo, !!c.letrero]);
  const ya = armadas.get(clave);
  if (ya?.firma === firma) return ya;
  ya?.malla.geometry.dispose();
  const m = new GeoBuilder(), v = new GeoBuilder(), telas = new Telas(), f = new GeoBuilder();
  // la casa con lo que compró en el mercado y lo que edificó con su gozo (los ven los vecinos)
  armarCasa({ nivel, semilla, lado, obras: new Set(c.obras ?? []), adornos: c.adornos, pueblo: c.pueblo, letrero: c.letrero }, { m, v, telas, frutos: f });
  const enSuLugar = (b: GeoBuilder) => (b.empty ? null : b.build().applyMatrix4(mat));
  // cada casa en su malla: si tapa al jugador, se aclara solo esa (mundo.ts)
  const malla = new THREE.Mesh(enSuLugar(m)!, matteMat());
  malla.castShadow = malla.receiveShadow = true;
  malla.userData.ocluye = malla.userData.guardada = true;
  const hecha: CasaArmada = { firma, malla, luz: enSuLugar(v), frutos: enSuLugar(f), telas, hojas: m.follaje };
  armadas.set(clave, hecha);
  return hecha;
}

/** Suelta las casas guardadas de un área que ya no están (sin `quedan`, todas; sin área, las de toda la ciudad). */
export function soltarCasas(area?: number, quedan?: ReadonlyMap<number, unknown>) {
  for (const [clave, c] of armadas) {
    const [a, n] = clave.split(":").map(Number);
    if ((area !== undefined && a !== area) || quedan?.has(n)) continue;
    c.malla.geometry.dispose();
    armadas.delete(clave);
  }
}

/**
 * Las casas de un área, completas: cada parcela con su casa (o libre), las ventanas de noche y los adornos del barrio. Las uvas y
 * los higos van en su malla «frutos», que solo se ve en el verano y en la cosecha (mundo.ts, con la estación; Números 13:20).
 */
export function construirAreaDetalle(area: number, casas: CasaDibujo[], nivelBarrio = 0, obrasBarrio: readonly string[] = []): { grupo: THREE.Group; ventanas: THREE.Mesh | null } {
  const grupo = new THREE.Group();
  const m = new GeoBuilder();
  const v = new GeoBuilder();
  const frutos = new GeoBuilder();
  // las telas con viento del área (three/telas.ts): las tiendas, los toldos de las casas y los estandartes del barrio
  const telas = new Telas();
  // la sombra de contacto de cada casa en el suelo, todas en una malla
  const sombras: { x: number; z: number; w: number; d: number; giro: number; y: number }[] = [];
  suelosDeArea(m, area);
  const porParcela = new Map(casas.map((c) => [c.parcela, c]));
  for (const p of PARCELAS[area - 1]) {
    const c = porParcela.get(p.n);
    if (!c) {
      parcelaLibre(m, p);
      continue;
    }
    const nivel = Math.max(0, Math.min(3, c.nivel));
    const [cw, cd] = CASA_MEDIDA[nivel];
    sombras.push({ x: p.x, z: p.z, w: cw, d: cd, giro: p.dir === 1 ? 0 : Math.PI, y: Y + 0.035 });
    const mat = new THREE.Matrix4().makeRotationY(p.dir === 1 ? 0 : Math.PI).setPosition(p.x, Y, p.z);
    const casa = casaArmada(`${area}:${p.n}`, c, nivel, p.dir === 1 ? 1 : -1, mat);
    grupo.add(casa.malla);
    if (casa.frutos) frutos.raw(casa.frutos);
    if (casa.luz) v.raw(casa.luz);
    if (!casa.telas.vacia) telas.juntar(casa.telas, mat);
    m.follaje.juntar(casa.hojas, mat);
    // las ovejas de su redil (shared/taller.ts) pastan en la calle: van con el suelo del barrio, no con la casa
    // (la casa se aclara cuando tapa al jugador; las ovejas no)
    if (c.ovejas) {
      const lo = new GeoBuilder();
      ovejasDeCasa(lo, c.ovejas);
      m.raw(lo.build(), undefined, mat);
    }
    // su huertito (shared/huerto.ts), también con el suelo del barrio: así no se aclara con la casa
    if (c.huerto?.length) {
      const lh = new GeoBuilder();
      huertitoDeCasa(lh, c.huerto);
      m.follaje.juntar(lh.follaje, mat);
      m.raw(lh.build(), undefined, mat);
    }
  }
  soltarCasas(area, porParcela);
  // los estandartes de los barrios, de tela con viento
  adornosDeBarrio(m, v, area, nivelBarrio, telas);
  obrasDelBarrio3D(m, v, area, new Set(obrasBarrio));
  meshes(grupo, m, null, true);
  if (!telas.vacia) grupo.add(telas.malla());
  const sc = sombrasDeContacto(sombras, 0.6);
  if (sc) grupo.add(sc);
  for (const q of frutos.zonas(18)) {
    const mf = new THREE.Mesh(q.build(), matteMat());
    mf.name = "frutos";
    mf.visible = frutosVisibles;
    mf.receiveShadow = true;
    grupo.add(mf);
  }
  let ventanas: THREE.Mesh | null = null;
  if (!v.empty) {
    ventanas = new THREE.Mesh(v.build(), ventanaMat());
    ventanas.visible = false;
  }
  return { grupo, ventanas };
}

/** Las casas de un área de lejos: solo bultos del tamaño de cada casa. */
export function construirAreaSilueta(area: number, casas: { parcela: number; nivel: number }[]): THREE.Group {
  const grupo = new THREE.Group();
  const m = new GeoBuilder();
  suelosDeArea(m, area);
  rnd = mulberry32(area * 31);
  const porParcela = new Map(casas.map((c) => [c.parcela, c.nivel]));
  for (const p of PARCELAS[area - 1]) {
    const nivel = porParcela.get(p.n);
    if (nivel === undefined) continue;
    const [w, d, h] = CASA_MEDIDA[Math.max(0, Math.min(3, nivel))];
    if (nivel === 0) {
      m.con("cabra").cyl(1.25, 1.25, w, vary("#5a4a3c", 0.08), { x: p.x, y: Y + 0.62, z: p.z, rx: -Math.PI / 2, rz: Math.PI / 2 }, 3).con(null);
      continue;
    }
    casaDeLejos(m, { x: p.x, y: Y, z: p.z }, w, d, h, { piedra: nivel >= 2, semilla: area * 311 + p.n, frente: p.dir === 1 ? 1 : -1, alta: nivel >= 3 });
  }
  meshes(grupo, m, null, false);
  return grupo;
}

/** Las casas de afuera de los muros, en las laderas (las arma buildRelleno): los campos no caen encima (campos.ts). */
export const CASAS_DE_AFUERA: { x: number; z: number; w: number; d: number }[] = [];

/** Casas sin dueño del resto de la ciudad (siluetas sencillas). */
function buildRelleno(root: THREE.Group) {
  const m = new GeoBuilder();
  rnd = mulberry32(77);
  let k = 0;
  const casa = (x: number, y: number, z: number, w: number, d: number, h: number) => casaDeLejos(m, { x, y, z }, w, d, h, { piedra: suerteDe(x, w, z) < 0.45, semilla: 7100 + k++ * 37, frente: suerteDe(z, d, x) < 0.5 ? 1 : -1 });
  for (const o of rellenoDeCasas()) casa(o.x, Y, o.z, o.w, o.d, o.h);
  // casas detrás del templo, al poniente, y fuera de los muros en las laderas
  for (let i = 0; i < 90; i++) {
    const x = rr(-20, -8), z = rr(-70, 70);
    if (Math.abs(z) < 16) continue;
    casa(x, Y, z, rr(2.4, 4), rr(2.4, 4), rr(2.2, 3.6));
  }
  CASAS_DE_AFUERA.length = 0;
  for (let i = 0; i < 70; i++) {
    const a = rr(0, Math.PI * 2), r = rr(80, 110);
    const x = 30 + Math.cos(a) * r, z = Math.sin(a) * r;
    if (x > 78 && x < 110) continue;
    if (Math.abs(z) < 75 && x > -24 && x < 80) continue;
    const w = rr(2.4, 4.2), d = rr(2.4, 4), h = rr(2.2, 3.8);
    casa(x, alturaTerreno(x, z) - 0.3, z, w, d, h);
    CASAS_DE_AFUERA.push({ x, z, w, d });
  }
  meshes(root, m, null, false, true, 60);
}

/**
 * La calle de los siervos de Dios (shared/personajes.ts): el empedrado con sus bordillos, las siete casas de piedra
 * con su patio (las de Azarías y Eliaquim con aposento alto), bancos de piedra y olivos. Devuelve las ventanas y las
 * lamparitas, que se encienden de noche.
 */
function buildCalleSiervos(root: THREE.Group): THREE.Mesh | null {
  const m = new GeoBuilder();
  const luz = new GeoBuilder();
  rnd = mulberry32(4071);
  const { x0, x1, z, ancho } = CALLE_SIERVOS;
  m.raw(pisoConTono(x0, z - ancho / 2, x1, z + ancho / 2, losasDeLaCalle(11), Y + 0.02, 0.8, (_x, q) => 0.88 + 0.13 * suave(0, 1, ancho / 2 - Math.abs(q - z))), "losas");
  for (const sg of [-1, 1]) m.box(x1 - x0, 0.1, 0.18, C.piedraOsc, { x: (x0 + x1) / 2, y: Y + 0.05, z: z + sg * (ancho / 2) });
  const telas = new Telas();
  const sombras: { x: number; z: number; w: number; d: number; giro: number; y: number }[] = [];
  for (const p of PERSONAJES_CIUDAD) {
    const lm = new GeoBuilder(), lv = new GeoBuilder(), lt = new Telas();
    armarCasa({ nivel: p.casa.nivel, semilla: 9100 + Math.round(p.casa.x * 13), lado: p.casa.dir === 1 ? 1 : -1 }, { m: lm, v: lv, telas: lt, frutos: lm });
    const mat = new THREE.Matrix4().makeRotationY(p.casa.dir === 1 ? 0 : Math.PI).setPosition(p.casa.x, Y, p.casa.z);
    if (!lt.vacia) telas.juntar(lt, mat);
    const [cw, cd] = CASA_MEDIDA[p.casa.nivel];
    sombras.push({ x: p.casa.x, z: p.casa.z, w: cw, d: cd, giro: p.casa.dir === 1 ? 0 : Math.PI, y: Y + 0.05 });
    m.follaje.juntar(lm.follaje, mat);
    const g = lm.build();
    g.applyMatrix4(mat);
    m.raw(g);
    if (!lv.empty) {
      const gv = lv.build();
      gv.applyMatrix4(mat);
      luz.raw(gv);
    }
  }
  rnd = mulberry32(4072);
  // bancos de piedra en los huecos del lado sur, mirando a la calle
  for (const bx of [51, 59]) {
    m.box(1.6, 0.12, 0.42, C.piedraClara, { x: bx, y: Y + 0.44, z: z + ancho / 2 + 0.35 });
    for (const dx of [-0.6, 0.6]) m.box(0.22, 0.4, 0.36, C.piedraOsc, { x: bx + dx, y: Y + 0.2, z: z + ancho / 2 + 0.35 });
  }
  // olivos en los huecos del lado norte
  for (const ox of [47, 63]) oliveTree(m, ox, Y, z - ancho / 2 - 2.2, 0.9);
  meshes(root, m, null, true, true, 14);
  if (!telas.vacia) root.add(telas.malla());
  const sc = sombrasDeContacto(sombras, 0.6);
  if (sc) root.add(sc);
  return luz.empty ? null : new THREE.Mesh(luz.build(), ventanaMat());
}

/** Enramadas sobre los terrados y en la plaza (Nehemías 8:16); solo se ven en la fiesta. */
export function construirEnramadas(area: number, casas: CasaDibujo[]): THREE.Group {
  const g = new THREE.Group();
  const m = new GeoBuilder();
  rnd = mulberry32(415 + area);
  const enramada = (x: number, y: number, z: number, s = 1) => {
    for (const dx of [-0.65, 0.65]) for (const dz of [-0.5, 0.5]) m.cyl(0.035, 0.045, 1.6 * s, C.cedroOsc, { x: x + dx * s, y: y + 0.8 * s, z: z + dz * s }, 5);
    for (let k = 0; k < 5; k++) m.cyl(0.02, 0.024, 1.35 * s, C.cedro, { x: x - 0.6 * s + k * 0.3 * s, y: y + 1.6 * s, z, rx: Math.PI / 2 }, 5);
    m.follaje.manta(suerteDe(x, y, z) < 0.5 ? "olivo" : "arbusto", x - 0.76 * s, z - 0.6 * s, x + 0.76 * s, z + 0.6 * s, y + 1.64 * s, 0.6 * s);
  };
  const porParcela = new Map(casas.map((c) => [c.parcela, c]));
  for (const p of PARCELAS[area - 1]) {
    const c = porParcela.get(p.n);
    if (!c) continue;
    const [, , h] = CASA_MEDIDA[Math.max(0, Math.min(3, c.nivel))];
    if (c.nivel === 0) enramada(p.x + 0.9, Y, p.z + p.dir * 2.0, 0.8);
    else enramada(p.x + (c.nivel >= 3 ? 0.55 : 0), Y + h + 0.14, p.z + p.dir * 0.35, 0.78);
  }
  meshes(g, m, null, true);
  return g;
}

function enramadasDePlaza(): THREE.Group {
  const g = new THREE.Group();
  const m = new GeoBuilder();
  for (const [x, z] of [[46, -4], [46, 4], [52, -10.4], [64, -10.4], [68, 4], [68, -4]] as [number, number][]) {
    for (const dx of [-0.75, 0.75]) for (const dz of [-0.55, 0.55]) m.cyl(0.04, 0.05, 1.9, C.cedroOsc, { x: x + dx, y: Y + 0.95, z: z + dz }, 5);
    for (let k = 0; k < 5; k++) m.cyl(0.022, 0.026, 1.5, C.cedro, { x: x - 0.7 + k * 0.35, y: Y + 1.9, z, rx: Math.PI / 2 }, 5);
    m.follaje.manta(z > 0 ? "olivo" : "arbusto", x - 0.9, z - 0.7, x + 0.9, z + 0.7, Y + 1.96, 0.62);
  }
  meshes(g, m, null, true);
  return g;
}

// ---------------------------------------------------------------- todo junto
export function buildCiudad(): CiudadVisual {
  rnd = mulberry32(2026);
  const root = new THREE.Group();
  const fuegos: THREE.Vector3[] = [];
  buildTerreno(root);
  buildMonte(root);
  const puerta = new THREE.Group();
  puerta.name = "puerta";
  root.add(puerta);
  buildMurallas(root, puerta, fuegos);
  buildPlaza(root, fuegos);
  // cada edificio grande en su grupo: si tapa al jugador, se vuelve transparente (mundo.ts)
  const palacio = new THREE.Group();
  palacio.name = "palacio";
  const escuela = new THREE.Group();
  escuela.name = "escuela";
  const camara = new THREE.Group();
  camara.name = "camara";
  const sabiduria = new THREE.Group();
  sabiduria.name = "sabiduria";
  root.add(palacio, escuela, camara, sabiduria);
  buildPalacio(palacio, fuegos);
  buildEscuela(escuela);
  buildCamara(camara, fuegos);
  buildSabiduria(sabiduria, fuegos);
  buildRelleno(root);
  const ventanasSiervos = buildCalleSiervos(root);
  if (ventanasSiervos) {
    ventanasSiervos.visible = false;
    root.add(ventanasSiervos);
  }
  const cielo = buildCielo();
  root.add(cielo.sky, cielo.stars, cielo.clouds);
  const areas = AREA_RECT.map(() => {
    const g = new THREE.Group();
    root.add(g);
    return g;
  });
  const ventanas = new THREE.Group();
  root.add(ventanas);
  const enramadas = new THREE.Group();
  enramadas.add(enramadasDePlaza());
  enramadas.visible = false;
  root.add(enramadas);
  return {
    root,
    ...cielo,
    areas,
    ventanas,
    ventanasSiervos,
    enramadas,
    fuegos,
    ocluyentes: [palacio, escuela, camara, sabiduria, puerta],
    humo: new THREE.Vector3(3.0, 1.8, 0),
    letreros: {
      templo: new THREE.Vector3(ESCALINATA.x0 + 0.6, 1.6, 0),
      palacio: new THREE.Vector3(17, Y + 9.6, 28),
      escuela: new THREE.Vector3(17, Y + 5.2, -28),
      camara: new THREE.Vector3((CAMARA[0] + CAMARA[2]) / 2 + 1, Y + 4.6, (CAMARA[1] + CAMARA[3]) / 2),
      sabiduria: new THREE.Vector3(SABIDURIA[2] + 0.8, Y + 5.9, (SABIDURIA[1] + SABIDURIA[3]) / 2),
      puerta: new THREE.Vector3(MURO_ORIENTE, Y + 9.0, 0),
      plaza: new THREE.Vector3(PULPITO[0], Y + 3.2, PULPITO[1]),
    },
  };
}

/** Libera las mallas de un grupo (al cambiar las casas de un área o al salir). */
export function liberar(obj: THREE.Object3D) {
  obj.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry && !mesh.userData.guardada) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | undefined;
    if (mat && !Array.isArray(mat) && mat !== matteMat() && mat !== shinyMat() && mat !== ventanaMat()) mat.dispose();
  });
}
