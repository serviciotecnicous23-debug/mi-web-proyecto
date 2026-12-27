/**
 * Lo que hay en las calles de un barrio (docs/guia-visual.md, sección 7): el empedrado y la tierra de las parcelas, las parcelas
 * libres con su huerto, lo que el barrio gana con su nivel (shared/barrio-juntos.ts) y las obras que levanta junto
 * (shared/barrio-obras.ts). Las casas están en ciudad/casas3d.ts. Cada cosa tiene su propio azar: no gasta el de la ciudad.
 */
import * as THREE from "three";
import { C, GeoBuilder } from "../three/builder";
import { TINTE_MIES } from "../three/follaje";
import { pisoConTono } from "../three/structures";
import type { Telas } from "../three/telas";
import { adorno } from "./casas3d";
import { dadoDe, ruido2, suave } from "./muros-casa";
import {
  albardilla, almohadon, arbol, bancoDePiedra, bloque, bolitas, brocal, candil, cesta, fuente, horno, lamparaDePared, lena, lomoDeTierra, maceta, poner, puertaDeCedro, saco, vasija,
} from "./piezas";
import { AREA_RECT, CALLES_DE_AREA, PARCELAS, SUELO, type Parcela } from "./plano";

const Y = SUELO;
/** La piedra labrada de lo que es de todos (la fuente, el arco, los bancos) y la del campo. */
const LABRADA = "#ccb491", CAMPO = "#b9a180", VIGA = "#8a6640";
const tono = (color: THREE.ColorRepresentation, k: number) => new THREE.Color(color).multiplyScalar(k);

/** El suelo de las parcelas (de tierra pisada) y el de las calles del barrio (de losas grandes y gastadas). */
const DORADA = new THREE.Color("#c4a882"), ROSADA = new THREE.Color("#bd9a80"), GRIS = new THREE.Color("#a49989"), TIERRA = new THREE.Color("#a3815c");
/**
 * El color de las losas de una calle o de la plaza en cada punto: manchas de piedra dorada, rosada y gris, y la tierra que se
 * junta entre ellas. `corre` mueve las manchas (cada lugar con las suyas).
 */
export function losasDeLaCalle(corre = 0): (x: number, z: number) => THREE.Color {
  const c = new THREE.Color();
  return (x, z) => {
    const a = ruido2(x * 0.42 + corre, z * 0.42 - corre), b = ruido2(x * 0.19 - corre, z * 0.23 + 31), polvo = ruido2(x * 0.9 + 17, z * 0.9 + corre);
    c.copy(DORADA).lerp(ROSADA, suave(0.42, 0.8, a) * 0.7).lerp(GRIS, suave(0.45, 0.85, b) * 0.75);
    return c.lerp(TIERRA, suave(0.62, 0.95, polvo) * 0.45).multiplyScalar(0.9 + a * 0.2);
  };
}

export function suelosDeArea(m: GeoBuilder, area: number) {
  const [x0, z0, x1] = AREA_RECT[area - 1];
  for (const p of PARCELAS[area - 1]) {
    const [a, b, c, d] = p.rect;
    // más oscura en el fondo, donde casi no da el sol, y más clara hacia la calle
    const claro = (_x: number, z: number) => 0.86 + 0.16 * suave(0, d - b, p.dir === 1 ? z - b : d - z);
    m.raw(pisoConTono(a + 0.05, b + 0.05, c - 0.05, d - 0.05, "#c2a27c", Y + 0.015, 1.3, claro), "tierra");
  }
  for (const [a, b] of CALLES_DE_AREA) {
    const za = z0 + a + 0.12, zb = z0 + b - 0.12;
    // por el medio, más gastadas; a las orillas, con tierra
    const gastadas = (x: number, z: number) => 0.82 + 0.18 * suave(0, 1.1, Math.min(z - za, zb - z));
    m.raw(pisoConTono(x0, za, x1, zb, losasDeLaCalle(area * 7), Y + 0.012, 0.72, gastadas), "losas");
  }
}

/** Parcela libre: un huerto con su muro bajo, esperando la tienda de un sacerdote nuevo. */
export function parcelaLibre(m: GeoBuilder, p: Parcela) {
  const az = dadoDe(p.area * 100 + p.n), [x0, z0, x1, z1] = p.rect, cx = (x0 + x1) / 2;
  const atras = p.dir === 1 ? z0 + 0.15 : z1 - 0.15, frente = p.dir === 1 ? z1 - 0.9 : z0 + 0.9, mz = (atras + frente) / 2, largo = Math.abs(frente - atras);
  // el muro bajo de piedras (atrás y a los lados; el frente queda abierto a la calle)
  const muro = az.tono(CAMPO, 0.05), op = { largo: 0.66, redondo: 0.022 };
  bloque(m, x1 - x0 - 0.2, 0.3, 0.2, muro, { x: cx, y: Y + 0.15, z: atras }, 0.02, "muro");
  albardilla(m, x0 + 0.06, atras, x1 - 0.06, atras, Y + 0.3, 0.27, 0.075, LABRADA, op);
  for (const x of [x0 + 0.15, x1 - 0.15]) {
    bloque(m, 0.2, 0.3, largo, muro, { x, y: Y + 0.15, z: mz }, 0.02, "muro");
    albardilla(m, x, Math.min(atras, frente) + (p.dir === 1 ? 0.15 : 0), x, Math.max(atras, frente) - (p.dir === 1 ? 0 : 0.15), Y + 0.3, 0.27, 0.075, LABRADA, op);
  }
  if (az.si(0.35)) {
    // un olivo o una higuera, con su alcorque de piedras, la hierba al pie y donde sentarse a la sombra
    const x = cx + az.entre(-0.4, 0.4), z = mz + az.entre(-0.3, 0.3);
    arbol(m, { x, y: Y + 0.02, z }, { hojas: az.si(0.5) ? "olivo" : "higuera", alto: 1.15, copa: 0.68 });
    brocal(m, { x, y: Y + 0.01, z }, 0.32, 0.12, 8, 1, CAMPO, { grueso: 0.12, capa: "campo", desparejo: 0.5 });
    for (let k = 0; k < 4; k++) m.follaje.mata(az.de(["hierbas", "flores", "hierbas"] as const), [cx + az.entre(-1.3, 1.3), Y + 0.02, atras + p.dir * az.entre(0.35, 0.7)], 0.4, 0.34, { n: 2 });
    if (az.si(0.5)) vasija(m, "cantaro", { x: x + 0.62, y: Y + 0.02, z: z + p.dir * 0.3 }, { suerte: az() });
    return;
  }
  // los surcos: el lomo de tierra removida y, en cada uno, una sola clase de mata
  const filas = 4;
  for (let k = 0; k < filas; k++) {
    const z = atras + p.dir * (0.55 + (k * (largo - 0.8)) / (filas - 1)), clase = az.de(["hierbas", "arbusto", "trigo", "flores", "hierbas"] as const), s = az.entre(0.85, 1.15);
    lomoDeTierra(m, x0 + 0.35, x1 - 0.35, Y, z, 0.42, 0.11, az.tono("#74563a", 0.05), k + p.x);
    for (let q = 0; q < 6; q++) {
      const x = x0 + 0.5 + q * ((x1 - x0 - 1.0) / 5) + az.entre(-0.05, 0.05), zq = z + az.entre(-0.03, 0.03);
      if (clase === "trigo") for (const c of [-0.06, 0.07]) m.follaje.parada("mies", [x, Y + 0.08, zq + c], 0.46, 0.4 * s, { giro: (az() - 0.5) * 0.5, tinte: TINTE_MIES.trigo[2] });
      else m.follaje.mata(clase, [x, Y + 0.1, zq], 0.36 * s, 0.32 * s, { n: 2 });
    }
  }
  if (az.si(0.4)) cesta(m, { x: x1 - 0.55, y: Y + 0.02, z: frente }, az.de(["aceitunas", "granadas", "nada"] as const));
}

/**
 * Lo que el barrio gana con su nivel en la copa de los barrios (shared/barrio-juntos.ts), en sus calles: 1 lámparas encendidas (de
 * noche brillan), 2 olivos en los extremos, 3 una fuente, 4 estandartes y 5 un arco de piedra a la entrada (del lado de la
 * plaza). Solo se ven; no estorban el paso.
 */
export function adornosDeBarrio(m: GeoBuilder, v: GeoBuilder, area: number, nivel: number, telas: Telas) {
  if (nivel <= 0) return;
  const [x0, z0, x1] = AREA_RECT[area - 1], p = { m, v, telas, frutos: m };
  // la entrada desde la plaza: las áreas del oriente (1 y 2) la tienen al poniente; las otras, al oriente
  const entrada = area <= 2 ? x0 : x1, haciaDentro = area <= 2 ? 1 : -1;
  CALLES_DE_AREA.forEach(([a, b], k) => {
    const za = z0 + a, zb = z0 + b, zc = (za + zb) / 2;
    // 1: lámparas a los dos lados de la calle
    for (let x = x0 + 3; x <= x1 - 3; x += 9) {
      adorno(p, "lampara", x, Y, za + 0.35, 0, 1.25);
      adorno(p, "lampara", x + 4.5, Y, zb - 0.35, Math.PI, 1.25);
    }
    // 2: olivos en los extremos de la calle (junto a las orillas: el medio queda libre)
    if (nivel >= 2)
      for (const x of [x0 + 1.2, x1 - 1.2])
        for (const z of [za + 0.6, zb - 0.6]) {
          arbol(m, { x, y: Y, z }, { hojas: "olivo", alto: 1.15, copa: 0.66 });
          brocal(m, { x, y: Y, z }, 0.3, 0.12, 8, 1, CAMPO, { grueso: 0.12, capa: "campo", desparejo: 0.4 });
        }
    // 3: la fuente, en medio de la segunda calle, con sus candiles en el borde
    if (nivel >= 3 && k === 1) {
      const fx = (x0 + x1) / 2;
      fuente(m, { x: fx, y: Y, z: zc }, 0.84, { alto: 0.42, n: 12, color: LABRADA });
      for (let q = 0; q < 4; q++) {
        const g = (q / 4) * Math.PI * 2 + 0.78;
        candil(m, v, { x: fx + Math.cos(g) * 0.86, y: Y + 0.48, z: zc + Math.sin(g) * 0.86, ry: -g, sx: 1.3, sy: 1.3, sz: 1.3 });
      }
    }
    // 4: estandartes cerca de las dos puntas de la calle (más adentro que el arco y los olivos), colgados de un brazo
    if (nivel >= 4) for (const x of [x0 + 2.6, x1 - 2.6]) for (const z of [za + 0.25, zb - 0.25]) estandarte(m, telas, x, z, k === 0 ? "#6b4169" : "#4d6591");
    // 5: el arco de piedra sobre la primera calle, a la entrada del barrio
    if (nivel >= 5 && k === 0) arcoDeEntrada(m, v, entrada + haciaDentro * 0.45, za, zb);
  });
}

/** Un estandarte: la vara con su basa y un brazo a un lado, del que cuelga la tela. */
function estandarte(m: GeoBuilder, telas: Telas, x: number, z: number, color: string) {
  poner(m, { x, y: Y, z }, (b) => {
    b.con("sillar").cyl(0.15, 0.2, 0.18, LABRADA, { y: 0.09 }, 8);
    b.con("viga").cyl(0.038, 0.052, 2.7, VIGA, { y: 1.45 }, 7);
    b.con("viga").cyl(0.022, 0.026, 0.78, "#7d5a3b", { x: 0.35, y: 2.62, rz: Math.PI / 2 }, 6);
    b.con("metal").sphere(0.055, C.oro, { y: 2.83 }, 7, 5);
    b.sphere(0.032, C.oro, { x: 0.75, y: 2.62 }, 6, 4);
  }, { clave: "estandarte" });
  telas.pano([x + 0.1, Y + 2.6, z], [1, 0], 0.6, 1.2, color, "arriba", { orla: C.oro });
}

/** El arco de la entrada del barrio, que cruza la calle (corre a lo largo de z). */
function arcoDeEntrada(m: GeoBuilder, v: GeoBuilder, x: number, za: number, zb: number) {
  const zc = (za + zb) / 2, L = zb - za;
  for (const [z, s] of [[za + 0.1, 1], [zb - 0.1, -1]]) {
    bloque(m, 0.92, 0.28, 0.92, LABRADA, { x, y: Y + 0.14, z }, 0.04);
    bloque(m, 0.72, 2.75, 0.72, "#d8c4a0", { x, y: Y + 1.6, z }, 0.045, "muro");
    bloque(m, 0.88, 0.18, 0.88, LABRADA, { x, y: Y + 3.05, z }, 0.04);
    for (const cara of [1, -1]) lamparaDePared(m, v, { x: x + cara * 0.362, y: Y + 1.95, z: z + s * 0.02, ry: (cara * Math.PI) / 2, sx: 1.5, sy: 1.5, sz: 1.5 });
  }
  // el dintel de piedras largas, su franja de palmeras y flores (1 Reyes 6:29) y la cornisa
  bloque(m, 0.74, 0.5, L + 0.55, "#d8c4a0", { x, y: Y + 3.38, z: zc }, 0.045, "muro");
  for (const cara of [1, -1]) m.con("friso").box(0.02, 0.36, L + 0.35, "#d6c6a6", { x: x + cara * 0.378, y: Y + 3.38, z: zc }).con(null);
  albardilla(m, x, za - 0.36, x, zb + 0.36, Y + 3.62, 1.0, 0.18, LABRADA, { largo: 0.95, redondo: 0.045 });
}

/** El torno de un pozo, con su soga, su cubo y su techito de tablas. `r`: de un poste al medio. */
export function tornoDePozo(m: GeoBuilder, t: { x: number; y: number; z: number }, r: number, o: { techo?: boolean; alto?: number; cubo?: boolean } = {}) {
  const alto = o.alto ?? 1.62;
  poner(m, t, (b) => {
    for (const s of [-1, 1]) b.con("viga").cyl(0.05, 0.062, alto + 0.35, VIGA, { x: s * r, y: (alto + 0.35) / 2 }, 7);
    b.con("viga").cyl(0.055, 0.055, 2 * r + 0.24, "#7d5a3b", { y: alto, rz: Math.PI / 2 }, 8);
    b.con("paja").cyl(0.088, 0.088, 0.36, "#d3c19a", { y: alto, rz: Math.PI / 2 }, 9);
    // la manivela, la soga y el cubo
    b.con("metal").box(0.03, 0.24, 0.03, "#6d4a2a", { x: r + 0.13, y: alto - 0.1 });
    b.con("viga").cyl(0.02, 0.02, 0.18, "#9a7449", { x: r + 0.21, y: alto - 0.2, rz: Math.PI / 2 }, 5);
    if (o.cubo !== false) {
      b.con("paja").box(0.018, alto - 1.0, 0.018, "#d3c19a", { y: (alto + 1.0) / 2, z: 0.085 });
      cuboDePozo(b, { y: 0.74, z: 0.085 });
    }
    if (o.techo === false) return;
    const n = 4, w = (2 * r + 0.5) / n;
    for (const s of [-1, 1]) for (let k = 0; k < n; k++) b.con("cedro").box(w - 0.012, 0.035, 0.74, tono("#a06d42", 0.86 + ((k * 7 + (s > 0 ? 3 : 0)) % 5) * 0.06), { x: -r - 0.25 + (k + 0.5) * w, y: alto + 0.42, z: s * 0.31, rx: s * 0.5 });
    b.con("viga").cyl(0.036, 0.036, 2 * r + 0.62, "#7d5a3b", { y: alto + 0.61, rz: Math.PI / 2 }, 6);
  }, { cantos: 0, clave: `torno:${r}:${alto}:${o.techo === false ? 0 : 1}:${o.cubo === false ? 0 : 1}` });
}

/** El cubo del pozo: de cedro con su aro (o de bronce, el de la cisterna) y el asa. */
export function cuboDePozo(b: GeoBuilder, t: { x?: number; y?: number; z?: number }, bronce = false) {
  const y = t.y ?? 0, aro = bronce ? C.bronce : "#6d4a2a";
  b.con(bronce ? "metal" : "cedro").lathe([[0.095, 0], [0.14, 0.23], [0.125, 0.23], [0, 0.18]], bronce ? C.bronce : "#a06d42", { ...t, y }, 11);
  b.con("metal").torus(0.128, 0.011, aro, { ...t, y: y + 0.16, rx: Math.PI / 2 }, 3, 11);
  b.con("metal").add(new THREE.TorusGeometry(0.13, 0.009, 3, 8, Math.PI), aro, { ...t, y: y + 0.225 });
}

/** Un pozo de piedra: abajo las piedras del campo, encima el borde de losas labradas, y el agua. */
export function pozoDePiedra(m: GeoBuilder, t: { x: number; y: number; z: number }, r: number, alto: number) {
  const abajo = alto * 0.58;
  m.con("campo").cyl(r - 0.02, r - 0.02, alto * 0.8, "#9c8a68", { x: t.x, y: t.y + alto * 0.4, z: t.z }, 16, true).con(null);
  brocal(m, t, r, abajo, Math.max(10, Math.round(r * 13)), 1, CAMPO, { grueso: 0.2, capa: "campo", desparejo: 0.5 });
  brocal(m, { ...t, y: t.y + abajo - 0.01 }, r + 0.02, alto - abajo, Math.max(9, Math.round(r * 10)), 1, LABRADA, { grueso: 0.28, desparejo: 0.14 });
  m.con("liso").add(new THREE.CircleGeometry(r - 0.05, 18), C.agua, { x: t.x, y: t.y + alto * 0.52, z: t.z, rx: -Math.PI / 2 }).con(null);
}

/**
 * Las obras del barrio (shared/barrio-obras.ts) en sus calles, en lugares que no chocan con los adornos del nivel del barrio
 * (lámparas, olivos, fuente, estandartes y arco): el pozo en medio de la primera calle, los bancos y la placa a la entrada, el
 * horno y el granero al fondo, y los árboles a lo largo de la segunda calle, entre las lámparas.
 */
export function obrasDelBarrio3D(m: GeoBuilder, v: GeoBuilder, area: number, obras: ReadonlySet<string>) {
  if (!obras.size) return;
  const [x0, z0, x1] = AREA_RECT[area - 1];
  const entrada = area <= 2 ? x0 : x1, fondo = area <= 2 ? x1 : x0, dentro = area <= 2 ? 1 : -1;
  const [c1, c2] = CALLES_DE_AREA.map(([a, b]) => ({ za: z0 + a, zb: z0 + b, zc: z0 + (a + b) / 2 }));
  // el pozo del barrio, con su torno y su techito
  if (obras.has("pozo")) {
    const t = { x: (x0 + x1) / 2, y: Y, z: c1.zc };
    pozoDePiedra(m, t, 0.6, 0.6);
    tornoDePozo(m, t, 0.72);
    vasija(m, "cantaro", { x: t.x + 0.98, y: Y, z: t.z + 0.42, sx: 1.1, sy: 1.1, sz: 1.1 }, { suerte: 0.3 });
  }
  // los bancos de los ancianos: a la entrada, a los dos lados de la primera calle (Rut 4:2)
  if (obras.has("bancos"))
    for (const z of [c1.za + 0.55, c1.zb - 0.55]) {
      const x = entrada + dentro * 5.5;
      bancoDePiedra(m, { x, y: Y, z }, 1.5, LABRADA);
      almohadon(m, { x: x - 0.42, y: Y + 0.48, z, ry: 0.2 }, 0.32);
    }
  // el horno del barrio, grande y de barro, al fondo de la segunda calle (de noche se ven sus brasas)
  if (obras.has("horno")) {
    const x = fondo - dentro * 2.2, z = c2.zc;
    horno(m, v, { x, y: Y, z, ry: (-dentro * Math.PI) / 2 }, 0.7);
    lena(m, { x: x + dentro * 1.08, y: Y, z, ry: Math.PI / 2 }, { filas: [4, 3, 2], largo: 0.8, r: 0.065 });
    cesta(m, { x: x - dentro * 0.75, y: Y, z: z + 0.78 }, "panes");
  }
  // los granados de la calle: a lo largo de la segunda calle, entre las lámparas (Salmos 1:3)
  if (obras.has("arboles")) {
    const granado = (x: number, z: number) => {
      const az = dadoDe(Math.round(x * 31 + z * 17));
      arbol(m, { x, y: Y, z }, { hojas: "arbusto", alto: 1.3, copa: 0.74, tinte: "#5f8a40" });
      brocal(m, { x, y: Y, z }, 0.32, 0.12, 8, 1, CAMPO, { grueso: 0.12, capa: "campo", desparejo: 0.4 });
      for (let k = 0; k < 7; k++) {
        const a = k * 2.4;
        bolitas(m, [[x + Math.cos(a) * az.entre(0.36, 0.56), Y + 1.36 + az() * 0.42, z + Math.sin(a) * az.entre(0.36, 0.56)]], 0.062, k % 2 ? "#b3322f" : "#c65a3c");
      }
    };
    for (const dx of [7.5, 16.5, 25.5]) granado(x0 + dx, c2.za + 0.55);
    for (const dx of [12, 21, 30]) granado(x0 + dx, c2.zb - 0.55);
  }
  // el granero del barrio: redondo, de piedra, con techo de paja, al fondo de la primera calle (Hechos 2:44)
  if (obras.has("granero")) {
    const x = fondo - dentro * 2.2, z = c1.zc, ry = (-dentro * Math.PI) / 2;
    poner(m, { x, y: Y, z, ry }, (b) => {
      b.con("muro").cyl(0.86, 0.9, 1.62, "#d8c4a0", { y: 0.81 }, 18, true);
      b.con("sillar").lathe([[0.9, 0], [0.96, 0], [0.96, 0.16], [0.88, 0.2]], LABRADA, {}, 18);
      b.lathe([[0.86, 1.56], [0.97, 1.6], [0.97, 1.7], [0.8, 1.74]], LABRADA, {}, 18);
      b.con("paja").cone(1.1, 0.86, "#cdac6c", { y: 2.12 }, 18);
      b.cyl(1.1, 1.06, 0.07, "#b8975a", { y: 1.68 }, 18, true);
      b.con("sillar").box(0.86, 0.18, 0.2, LABRADA, { y: 1.12, z: 0.86 });
    }, { cantos: 0.03, clave: "granero-del-barrio" });
    puertaDeCedro(m, { x: x - dentro * 0.885, y: Y + 0.02, z, ry }, 0.6, 1.0, { tablas: 3 });
    for (const dz of [-0.62, 0.62]) saco(m, { x: x - dentro * 1.12, y: Y, z: z + dz, sx: 1.15, sy: 1.15, sz: 1.15 }, { abierto: dz > 0 });
    vasija(m, "tinaja", { x: x - dentro * 0.72, y: Y, z: z - 0.98 }, { suerte: 0.4 });
  }
  // la placa de los constructores: una piedra grande a la entrada, con los nombres en oro (Nehemías 3)
  if (obras.has("placa")) {
    const x = entrada + dentro * 4.2, z = c1.zb - 0.45;
    bloque(m, 1.25, 0.22, 0.5, CAMPO, { x, y: Y + 0.11, z }, 0.035);
    bloque(m, 1.02, 1.3, 0.24, LABRADA, { x, y: Y + 0.86, z }, 0.045);
    bloque(m, 1.14, 0.12, 0.34, LABRADA, { x, y: Y + 1.56, z }, 0.035);
    for (let k = 0; k < 5; k++) m.con("metal").box(0.72 - (k % 2) * 0.14, 0.036, 0.012, C.oro, { x, y: Y + 1.3 - k * 0.17, z: z - 0.124 });
    m.con(null);
    for (const s of [-1, 1]) maceta(m, { x: x + s * 0.78, y: Y, z }, { planta: "flores" });
  }
}
