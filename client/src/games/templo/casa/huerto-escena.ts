/**
 * Lo que está quieto en el huerto de la casa (casa/huerto3d.ts): la casa vista desde su huerto, las tapias, el cerco de piedras,
 * el pozo o la cisterna, el granero, los olivos, el piso y los vecinos de más allá. Con las mismas piezas, colores y pinturas de
 * la ciudad (ciudad/casas3d.ts, ciudad/piezas.ts; docs/guia-visual.md, sección 7).
 *
 * La cámara del huerto mira siempre desde el sur y de arriba: lo de atrás de la casa no se arma. Cada cosa tiene su propio azar.
 */
import * as THREE from "three";
import { C, GeoBuilder, type Tf } from "../three/builder";
import { Follaje } from "../three/follaje";
import { pisoConTono, tronco } from "../three/structures";
import { Telas } from "../three/telas";
import type { Circle, Rect, V2 } from "../layout";
import { pozoDePiedra, tornoDePozo } from "../ciudad/barrio3d";
import { ADOBES, PIEDRAS, casaDeLejos } from "../ciudad/casa-lejos";
import { marco, pretilPorDentro, puertaAbierta, remate, terradoDeCasa, vidaDeTerrado, type Ocupa } from "../ciudad/casas3d";
import { Lienzo, carasDeCaja, dadoDe, manchasDeCaja, revoque, ruido2, sillares, suave, type Hueco } from "../ciudad/muros-casa";
import {
  albardilla, almohadon, arbol, bancoDePiedra, bloque, bolitas, brocal, cesta, escaleraDeMano, lamparaDePared, lena, maceta, oveja, poner, puertaDeCedro,
  racimoDeUvas, saco, tapete, vasija, ventanaDeCasa,
} from "../ciudad/piezas";

export type PlanoHuerto = {
  largo: number;
  /** El primer surco, el muro de la casa, el cerco de abajo y dónde termina lo labrado. */
  z0: number;
  zCasa: number;
  zSur: number;
  finCampo: number;
  pozo: V2;
  granero: V2;
};
export type VistaHuerto = {
  /** El nivel de la casa: la tienda (0), la de adobe (1), la de piedra (2) y la del aposento alto (3). */
  nivel: number;
  cisterna: boolean;
  /** Con el granero de las obras, más grande. */
  granero: boolean;
  ovejas: number;
  /** Cuánto verdea el campo en esta estación (0 en el verano, 1 en las lluvias). */
  verde: number;
};
export type EscenaHuerto = {
  /** Lo de siempre y lo que alumbra de noche. */
  m: GeoBuilder;
  v: GeoBuilder;
  telas: Telas;
  /** Las matas de hierba con viento (ciudad/suelo-vivo.ts). */
  matas: { x: number; y: number; z: number; s: number }[];
  /** Por donde no se pasa. */
  rects: Rect[];
  circles: Circle[];
};

/** La piedra suelta del campo, la misma de los pozos y las tapias del barrio. */
const CAMPO = "#b9a180";
/** La tierra labrada entre los surcos. */
export const LABRADO = "#8d6b47";
/** El cerco va a esta distancia del medio. */
const LADO = 6.4;

export function escenaDelHuerto(p: PlanoHuerto, o: VistaHuerto): EscenaHuerto {
  const e: EscenaHuerto = { m: new GeoBuilder(), v: new GeoBuilder(), telas: new Telas(), matas: [], rects: [], circles: [] };
  piso(e, p, o);
  if (o.nivel === 0) tienda(e, p);
  else casa(e, p, o.nivel);
  tapias(e, p, o.nivel);
  cerco(e, p);
  pozo(e, p, o.cisterna);
  granero(e, p, o.granero);
  arboles(e, p, o);
  rincones(e, p, o);
  masAlla(e, p, o);
  return e;
}

// ---------------------------------------------------------------- el piso
/** La tierra, los caminos, lo labrado y el pasto, que pasan suave de uno a otro, con la sombra junto a los muros. */
function piso(e: EscenaHuerto, p: PlanoHuerto, o: VistaHuerto) {
  const { m, matas } = e, L = p.largo / 2, [px, pz] = p.pozo, [gx, gz] = p.granero, g = o.granero ? 1.1 : 0.9;
  const seco = new THREE.Color("#ab9872"), verde = new THREE.Color("#808a5c"), pasto = seco.clone().lerp(verde, o.verde), camino = new THREE.Color("#bd9f78"), labrado = new THREE.Color(LABRADO);
  const lejosDe = (x: number, z: number, x0: number, z0: number, x1: number, z1: number) => Math.hypot(Math.max(x0 - x, x - x1, 0), Math.max(z0 - z, z - z1, 0));
  // las orillas no van derechas: el pie y la azada no usan regla
  const mueve = (x: number, z: number) => (ruido2(x * 1.7 + 9, z * 1.7 + 4) - 0.5) * 0.34;
  const enCamino = (x: number, z: number) => {
    const q = mueve(x, z);
    return Math.max(
      1 - suave(0, 0.34, lejosDe(x + q, z, -(L + 1.75), p.zCasa, -(L + 0.75), p.zSur)),
      1 - suave(0, 0.34, lejosDe(x + q, z, L + 0.75, p.zCasa, L + 1.75, p.zSur)),
      1 - suave(0, 0.34, lejosDe(x, z + q, -(L + 1.8), p.zCasa, L + 1.8, p.zCasa + 1.45)),
      1 - suave(0, 0.5, Math.hypot(x - px, z - pz) - 1.05),
      1 - suave(0, 0.4, lejosDe(x + q, z, gx - g - 0.8, gz - g, gx + g, gz + g)),
    );
  };
  const enLabor = (x: number, z: number) => 1 - suave(0, 0.32, lejosDe(x, z + mueve(x, z) * 0.6, -(L + 0.6), p.z0 - 0.68, L + 0.6, p.finCampo - 0.05));
  const color = (x: number, z: number) => pasto.clone().lerp(camino, enCamino(x, z)).lerp(labrado, enLabor(x, z));
  const cerca = (d: number, alcance: number, fuerza: number) => 1 - fuerza * (1 - suave(0, alcance, d));
  const tono = (x: number, z: number) =>
    (0.92 + ruido2(x * 0.8 + 3, z * 0.8) * 0.16)
    * cerca(Math.min(LADO - Math.abs(x), p.zSur + 0.6 - z, z - p.zCasa), 0.7, 0.3)
    * cerca(Math.hypot(x - px, z - pz) - 0.65, 0.45, 0.28)
    * cerca(lejosDe(x, z, gx - g, gz - g, gx + g, gz + g), 0.45, 0.28);
  const cual = (x: number, z: number) => (enLabor(x, z) > 0.5 ? 2 : enCamino(x, z) > 0.45 ? 1 : 0);
  (["pasto", "tierra", "surco"] as const).forEach((capa, k) => m.raw(pisoConTono(-LADO, p.zCasa, LADO, p.zSur + 0.6, color, 0.012, 0.2, tono, (x, z) => cual(x, z) === k), capa));
  // el pasto de verdad: tupido donde no se pisa y ralo en las orillas de los caminos
  const az = dadoDe(97);
  for (let x = -LADO + 0.25; x < LADO - 0.2; x += 0.27)
    for (let z = p.zCasa + 0.2; z < p.zSur + 0.42; z += 0.27) {
      const a = x + (az() - 0.5) * 0.26, b = z + (az() - 0.5) * 0.26, dado = az(), alto = az();
      const pisado = Math.max(enCamino(a, b), enLabor(a, b));
      if (Math.hypot(a - px, b - pz) < 0.75 || lejosDe(a, b, gx - g, gz - g, gx + g, gz + g) < 0.12) continue;
      if (dado > (1 - pisado) * 0.8 + (pisado > 0.02 && pisado < 0.9 ? 0.12 : 0)) continue;
      matas.push({ x: a, y: 0.012, z: b, s: 0.14 + alto * 0.17 });
    }
  // al pie de la casa y del cerco, más altas
  for (let x = -6.1; x < 6.1; x += 0.3) if (Math.abs(x) > 1.2 && az.si(0.6)) matas.push({ x: x + az() * 0.1, y: 0.012, z: p.zCasa + 0.12, s: 0.22 + az() * 0.12 });
  for (let z = p.zCasa + 0.5; z < p.zSur + 0.3; z += 0.26) for (const s of [-1, 1]) matas.push({ x: s * (LADO - 0.34 - az() * 0.12), y: 0.012, z, s: 0.24 + az() * 0.14 });
  // unas piedras que nadie quitó
  for (let k = 0; k < 26; k++) {
    const x = az.entre(-6, 6), z = az.entre(p.zCasa + 0.3, p.zSur + 0.3);
    if (enLabor(x, z) > 0.2 || Math.abs(x) < 0.9) continue;
    m.con("campo").sphere(az.entre(0.035, 0.085), az.tono("#b7a68a", 0.1), { x, y: 0.02, z, sy: 0.62, ry: az() * 6 }, 7, 5).con(null);
  }
}

// ---------------------------------------------------------------- la casa
/** La vid que trepa junto a la puerta y corre por encima de ella, con sus racimos (Salmos 128:3). */
function vid(e: EscenaHuerto, z: number, alto: number, hasta: number) {
  const { m } = e, az = dadoDe(53), x0 = 0.98;
  poner(m, {}, (b) => {
    tronco(b, x0, 0, z + 0.1, alto * 0.62, 0.05);
    b.con("corteza").cyl(0.022, 0.034, alto * 0.42, "#6e5a43", { x: x0 - 0.03, y: alto * 0.8, z: z + 0.1, rz: 0.12 }, 6);
    b.cyl(0.02, 0.026, 2.3, "#6e5a43", { x: x0 - 1.1, y: alto + 0.03, z: z + 0.09, rz: Math.PI / 2 + 0.03 }, 6);
    b.cyl(0.018, 0.024, hasta - x0, "#6e5a43", { x: (x0 + hasta) / 2, y: alto + 0.05, z: z + 0.09, rz: Math.PI / 2 - 0.05 }, 6);
  });
  const hoja = (x: number, y: number, r: number) => m.hojas("parra", r, az.de(["#5f7f3a", "#6f9a48", "#688a40"]), { x, y, z: z + 0.13, sz: 0.5 }, 6);
  for (let x = x0 - 2.2; x < hasta; x += 0.3) hoja(x, alto + az.entre(-0.02, 0.12), az.entre(0.2, 0.3));
  for (const y of [0.9, 1.25, 1.6]) if (y < alto) hoja(x0 + az.entre(-0.08, 0.1), y, 0.2);
  for (let k = 0; k < 8; k++) racimoDeUvas(m, [x0 - 2.0 + k * ((hasta - x0 + 2) / 8) + az.entre(-0.08, 0.08), alto - 0.08, z + 0.26], az.entre(0.95, 1.25));
  e.circles.push([x0, z + 0.1, 0.1]);
}

function casa(e: EscenaHuerto, p: PlanoHuerto, nivel: number) {
  const { m, v, telas } = e, az = dadoDe(31 + nivel), piedra = nivel >= 2;
  const w = 6.2, d = 3, h = piedra ? 2.72 : 2.42, z = p.zCasa, zc = z - d / 2, techo = h + 0.14, ancho = 0.96, alto = 1.62;
  const muro = az.tono(piedra ? PIEDRAS[0] : ADOBES[1], 0.02), claro = piedra ? muro.clone().lerp(new THREE.Color("#d9c4a2"), 0.45) : muro.clone().multiplyScalar(1.05);
  const l = new Lienzo(), caras = carasDeCaja(0, 0, zc, w, d, piedra ? 0.09 : 0.15), U = (x: number) => x + w / 2;
  const xV = 2.12, vV = 1.5, mV = 0.27, nV = 0.27;
  const puerta: Hueco = { u0: U(-ancho / 2), u1: U(ancho / 2), v0: 0, v1: alto }, ventana = (x: number): Hueco => ({ u0: U(x) - mV, u1: U(x) + mV, v0: vV - nV, v1: vV + nV });
  const manchas = manchasDeCaja(caras, { v0: 0, v1: h + 0.3, azar: az, fuerza: piedra ? 1 : 1.5 }), vuelta = 2 * (w + d), pinta = az();
  let desde = 0;
  caras.forEach((cara, i) => {
    const huecos = i === 0 ? [puerta, ventana(-xV), ventana(xV)] : [];
    // (la de atrás no se ve: solo tapa el sol)
    const paso = i === 2 ? 3 : 0.62;
    if (piedra) {
      revoque(l, cara, { v0: 0.3, v1: h + 0.32, color: muro, azar: az, huecos, grueso: 0.2, paso, tonoPunto: manchas[i], capa: "muro", sigue: { desde, vuelta, suerte: pinta } });
      if (i !== 2) sillares(l, cara, {
        hiladas: [[0, 0.33]], color: claro.clone().multiplyScalar(0.94), azar: az, huecos: i === 0 ? [{ ...puerta, u0: puerta.u0 - 0.17, u1: puerta.u1 + 0.17 }] : [], esquinas: { cara: i, largo: 0.78, corto: 0.46 },
        largos: [0.6, 1.05], sale: 0.045, hondo: 0.05, bisel: 0.035, junta: 0.014, bulto: 0.17, tonoPunto: manchas[i],
      });
    } else {
      const parches: Hueco[] = i === 0 ? [{ u0: U(-2.95), u1: U(-2.45), v0: 0.42, v1: 0.78 }] : [];
      revoque(l, cara, { v0: 0.22, v1: h + 0.32, color: muro, azar: az, huecos, parches, grueso: 0.2, caida: 0.022, paso: i === 2 ? 3 : 0.52, ondula: 0.034, tonoPunto: manchas[i] });
      if (i !== 2) revoque(l, cara, { v0: 0, v1: 0.22, color: new THREE.Color("#c3b190"), azar: az, huecos: i === 0 ? [{ ...puerta, u0: puerta.u0 - 0.1, u1: puerta.u1 + 0.1 }] : [], capa: "campo", sale: 0.035, grueso: 0, paso: 0.6, tonoPunto: manchas[i] });
    }
    desde += cara.largo;
  });
  pretilPorDentro(l, w, d, techo, h + 0.33, 0.24, muro, piedra ? "muro" : "revoque", 0, zc);
  m.raw(l.geometria());
  remate(m, 0, zc, w, d, h + 0.3, claro, piedra ? { capa: "sillar", largo: 1.0, vuelo: 0.1, ancho: 0.38 } : { capa: "revoque", largo: 1.15 });
  terradoDeCasa(m, w, d, techo, 0.24, az, 0, zc);
  // la puerta entreabierta, con la luz de adentro, y las dos ventanas
  puertaAbierta(m, v, 0, 0, z, ancho, alto, piedra ? "#a06d42" : "#8f5e3a");
  if (piedra) {
    marco(m, { x: 0, y: 0, z }, ancho, 0, alto, claro, { jamba: 0.16, dintel: 0.26, vuelo: 0.07, sale: 0.06 });
    bloque(m, 1.4, 0.09, 0.42, claro.clone().multiplyScalar(0.96), { y: 0.045, z: z + 0.2 }, 0.025);
  } else {
    marco(m, { x: 0, y: 0, z }, ancho, 0, alto, "#8d6844", { jamba: 0.09, dintel: 0.18, vuelo: 0.14, capa: "viga" });
    bloque(m, 1.2, 0.08, 0.38, "#d4c4a2", { y: 0.04, z: z + 0.18 }, 0.022);
    // las puntas de las vigas del techo
    for (let k = 0; k < 10; k++) m.con("viga").cyl(0.052, 0.056, 0.22, k % 2 ? "#8b6a48" : "#7c5c3d", { x: -w / 2 + 0.36 + ((w - 0.72) * k) / 9, y: h + 0.1, z: z + 0.05, rx: Math.PI / 2 }, 7).con(null);
  }
  for (const s of [-1, 1]) {
    ventanaDeCasa(m, v, { x: s * xV, y: vV, z: z - 0.1 }, 2 * mV, 2 * nV, { postigo: false, celosia: s > 0 && piedra, cortina: s > 0 && piedra ? null : az.de(["#f0e5cf", "#e3c79a", "#cfa79a"]) });
    marco(m, { x: s * xV, y: 0, z }, 2 * mV, vV - nV, vV + nV, piedra ? claro : "#8d6844", piedra ? { jamba: 0.1, dintel: 0.14, alfeizar: 0.09, vuelo: 0.05, sale: 0.05 } : { jamba: 0, dintel: 0.1, alfeizar: 0.06, capa: "viga", vuelo: 0.1 });
    maceta(m, { x: s * xV, y: vV - nV + 0.005, z: z + 0.12, sx: 0.5, sy: 0.5, sz: 0.5 }, { planta: "flores" });
  }
  lamparaDePared(m, v, { x: -0.86, y: 1.4, z: z + 0.004 });
  // la vida del terrado y, en la casa grande, el aposento alto
  const ocupa: Ocupa = [];
  if (nivel >= 3) {
    casaDeLejos(m, { x: -1.55, y: techo, z: zc - 0.32 }, 2.3, 1.7, 1.55, { piedra: true, semilla: 9, frente: 1, puertaX: 0.45 });
    ocupa.push([-2.9, zc - 1.3, -0.3, zc + 0.75]);
  }
  vidaDeTerrado({ m, v, telas, frutos: m }, dadoDe(77), [-w / 2 + 0.4, zc - d / 2 + 0.4, w / 2 - 0.4, zc + d / 2 - 0.42], techo, ocupa);
  vid(e, z, 2.02, 2.7);
  // el banco bajo la ventana y las vasijas, pegados al muro
  bancoDePiedra(m, { x: -1.72, z: z + 0.26 }, 0.92, claro);
  almohadon(m, { x: -1.92, y: 0.49, z: z + 0.25, ry: 0.25 }, 0.32);
  e.rects.push([-2.18, z, -1.26, z + 0.46]);
  vasija(m, "tinaja", { x: 1.36, z: z + 0.26, sx: 0.95, sy: 0.95, sz: 0.95 }, { suerte: 0.31 });
  maceta(m, { x: -0.98, z: z + 0.2 }, { planta: "hierbas" });
  e.circles.push([1.36, z + 0.26, 0.22], [-0.98, z + 0.2, 0.16]);
}

/** La tienda, con su entrada alzada hacia el huerto (Cantares 1:5). */
function tienda(e: EscenaHuerto, p: PlanoHuerto) {
  const { m, v, telas } = e, z = p.zCasa, w = 5.8, zc = z - 1.35, alto = 2.3, franjas = ["#4a3b30", "#857059"], adelante = 1.72;
  telas.toldo([0, (alto + 0.45) / 2, zc - 0.7], [1, 0], w, 1.4, franjas, 0.3, { caida: alto - 0.45, bajo: [0, -1], cuelga: 0.1, franja: 0.72, capa: "cabra" });
  telas.toldo([0, (alto + adelante) / 2, (zc + z + 0.25) / 2], [1, 0], w, z + 0.25 - zc, franjas, 0.45, { caida: alto - adelante, bajo: [0, 1], cuelga: 0.1, franja: 0.72, faldon: 0.14, capa: "cabra" });
  m.con("viga").cyl(0.045, 0.045, w + 0.36, "#6f5238", { y: alto + 0.015, z: zc, rz: Math.PI / 2 }, 6);
  for (const s of [-1, 1]) {
    telas.pano([s > 0 ? 0.6 : -w / 2, adelante - 0.03, z + 0.02], [1, 0], w / 2 - 0.6, adelante - 0.08, "#51402f", "arriba", { viento: 0.12, capa: "cabra" });
    for (const x of [0.58, w / 2 - 0.06]) m.con("viga").cyl(0.035, 0.045, adelante + 0.04, "#8a6640", { x: s * x, y: adelante / 2, z: z + 0.06 }, 7);
    m.con("viga").cyl(0.045, 0.05, alto, "#7d5c3b", { x: s * 1.6, y: alto / 2, z: zc }, 7);
  }
  // adentro, en la sombra: la estera, el tapete, los almohadones y la lámpara
  m.con("cabra").box(w - 0.4, 1.3, 0.04, "#3b2f26", { y: 0.65, z: zc - 0.6 });
  m.con("paja").box(w - 0.3, 0.03, 2.1, "#a98b5c", { y: 0.02, z: zc + 0.2 }).con(null);
  tapete(m, { x: 0, y: 0.04, z: zc + 0.5 }, 1.7, 1.0, "alfombraB");
  for (let k = 0; k < 3; k++) almohadon(m, { x: -0.5 + k * 0.5, y: 0.06, z: zc - 0.1, ry: (k - 1) * 0.25 }, 0.4, [1.1, 0.85, 1.35][k]);
  lamparaDePared(m, v, { x: -0.58, y: 1.35, z: z + 0.1 });
  tapete(m, { y: 0.014, z: z + 0.42 }, 1.15, 0.66, "alfombraA");
  vasija(m, "cantaro", { x: 0.98, z: z + 0.3, sx: 1.1, sy: 1.1, sz: 1.1 }, { suerte: 0.4 });
  cesta(m, { x: -1.0, z: z + 0.28 }, "higos");
  e.circles.push([0.98, z + 0.3, 0.2], [-1.0, z + 0.28, 0.18]);
}

// ---------------------------------------------------------------- las tapias y el cerco
/** A los dos lados de la casa, las tapias que cierran el huerto. */
function tapias(e: EscenaHuerto, p: PlanoHuerto, nivel: number) {
  const { m } = e, z = p.zCasa - 0.15, alto = nivel === 0 ? 0.72 : 1.22, x0 = nivel === 0 ? 2.9 : 3.1, x1 = 6.62, g = nivel === 0 ? 0.36 : 0.28;
  const color = nivel >= 2 ? PIEDRAS[0] : nivel === 1 ? ADOBES[1] : CAMPO, capa = nivel >= 2 ? "muro" : nivel === 1 ? "revoque" : "campo";
  for (const s of [-1, 1]) {
    bloque(m, x1 - x0, alto, g, color, { x: (s * (x0 + x1)) / 2, y: alto / 2, z }, 0.04, capa);
    albardilla(m, s * x0, z, s * x1, z, alto - 0.01, g + 0.14, nivel === 0 ? 0.16 : 0.12, nivel === 1 ? ADOBES[2] : nivel === 0 ? CAMPO : "#ccb491", { largo: nivel === 0 ? 0.36 : 0.7, redondo: nivel === 0 ? 0.05 : 0.03, capa: nivel === 1 ? "revoque" : nivel === 0 ? "campo" : "sillar", desparejo: nivel === 0 ? 2 : 1.1 });
    e.rects.push([Math.min(s * 0.62, s * 6.6), p.zCasa - 0.3, Math.max(s * 0.62, s * 6.6), p.zCasa]);
  }
  if (nivel === 0) return;
  // unas macetas encima
  for (const [x, planta] of [[-5.2, "flores"], [-3.7, "hierbas"], [3.8, "flores"], [5.9, "arbusto"]] as const) maceta(m, { x, y: alto + 0.1, z, sx: 0.8, sy: 0.8, sz: 0.8 }, { planta });
}

/** El cerco: piedras del campo sin mezcla, unas sobre otras (Isaías 5:2), y su portillo de tablas. */
function cerco(e: EscenaHuerto, p: PlanoHuerto) {
  const { m } = e, zs = p.zSur + 0.6, op = { largo: 0.37, redondo: 0.055, capa: "campo" as const, desparejo: 2.3 };
  const tramo = (x0: number, z0: number, x1: number, z1: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0);
    bloque(m, L, 0.34, 0.36, CAMPO, { x: (x0 + x1) / 2, y: 0.17, z: (z0 + z1) / 2, ry }, 0.05, "campo");
    albardilla(m, x0, z0, x1, z1, 0.31, 0.4, 0.16, "#bca685", op);
  };
  const xp = 3.65; // el portillo, al final del camino del oriente
  tramo(-LADO - 0.18, zs, xp - 0.5, zs);
  tramo(xp + 0.5, zs, LADO + 0.18, zs);
  for (const s of [-1, 1]) tramo(s * LADO, p.zCasa + 0.02, s * LADO, zs - 0.18);
  e.rects.push([-LADO - 0.22, zs - 0.22, LADO + 0.22, zs + 0.22], [-LADO - 0.22, p.zCasa - 0.22, -LADO + 0.22, zs + 0.22], [LADO - 0.22, p.zCasa - 0.22, LADO + 0.22, zs + 0.22]);
  for (const s of [-1, 1]) bloque(m, 0.26, 0.78, 0.36, "#c9b28d", { x: xp + s * 0.52, y: 0.39, z: zs }, 0.05);
  puertaDeCedro(m, { x: xp, y: 0.05, z: zs }, 0.78, 0.6, { color: "#8f6a44", tablas: 5, abierta: 0 });
}

// ---------------------------------------------------------------- el agua
/** El pozo (o la cisterna de la casa) con su torno, el pilón y los cántaros. El cubo que baja y sube va aparte. */
function pozo(e: EscenaHuerto, p: PlanoHuerto, cisterna: boolean) {
  const { m } = e, [x, z] = p.pozo, r = radioDelPozo(cisterna);
  // el ruedo de losas gastadas, hundidas en la tierra: ninguna igual a la otra
  for (let k = 0; k < 11; k++) {
    const a = ((k + 0.1) / 11) * Math.PI * 2, az = dadoDe(400 + k), lejos = r + az.entre(0.38, 0.5), w = az.entre(0.44, 0.6), d = az.entre(0.36, 0.5);
    bloque(m, w, 0.05, d, az.tono("#b09c7c", 0.1), { x: x + Math.sin(a) * lejos, y: 0.012 + az() * 0.012, z: z + Math.cos(a) * lejos, ry: a + az.entre(-0.16, 0.16) }, 0.02);
  }
  pozoDePiedra(m, { x, y: 0, z }, r, 0.6);
  tornoDePozo(m, { x, y: 0, z }, r + 0.12, { techo: false, alto: TORNO_ALTO, cubo: false });
  if (cisterna)
    // las tablas de la tapa, corridas hacia atrás
    for (let k = 0; k < 3; k++) m.con("cedro").box(1.3, 0.045, 0.17, ["#a06d42", "#926038", "#ab784b"][k], { x, y: 0.63 + k * 0.004, z: z - 0.24 - k * 0.18, ry: (k - 1) * 0.03 }).con(null);
  // el pilón, con agua, y lo de sacarla
  const zp = z + r + 0.52;
  bloque(m, 0.98, 0.34, 0.46, "#c3ab86", { x: x + 0.15, y: 0.17, z: zp }, 0.05);
  m.con("liso").box(0.8, 0.02, 0.28, C.agua, { x: x + 0.15, y: 0.342, z: zp }).con(null);
  for (const s of [-1, 1]) {
    bloque(m, 0.98, 0.05, 0.1, "#ccb491", { x: x + 0.15, y: 0.355, z: zp + s * 0.18 }, 0.02);
    bloque(m, 0.1, 0.05, 0.28, "#ccb491", { x: x + 0.15 + s * 0.44, y: 0.355, z: zp }, 0.02);
  }
  vasija(m, "cantaro", { x: x - 0.62, z: zp + 0.02 }, { suerte: 0.55 });
  vasija(m, "anfora", { x: x - 0.86, z: zp - 0.34 }, { suerte: 0.2 });
  e.circles.push([x, z, r + 0.14], [x - 0.68, zp - 0.14, 0.26]);
  e.rects.push([x - 0.36, zp - 0.24, x + 0.66, zp + 0.24]);
}
export const radioDelPozo = (cisterna: boolean) => (cisterna ? 0.62 : 0.5);
/** A qué altura queda el eje del torno (de ahí cuelga la soga). */
export const TORNO_ALTO = 1.5;

// ---------------------------------------------------------------- el granero
function granero(e: EscenaHuerto, p: PlanoHuerto, grande: boolean) {
  const { m } = e, [x, z] = p.granero, w = grande ? 2.2 : 1.8, d = w, h = grande ? 2.0 : 1.72, az = dadoDe(61);
  const muro = az.tono(PIEDRAS[1], 0.02), claro = muro.clone().lerp(new THREE.Color("#d9c4a2"), 0.45), ancho = 0.84, alto = 1.36, zP = z + 0.1;
  const l = new Lienzo(), caras = carasDeCaja(x, 0, z, w, d, 0.09), manchas = manchasDeCaja(caras, { v0: 0, v1: h + 0.2, azar: az }), pinta = az();
  // (la cara del poniente, donde va la puerta, corre hacia +z)
  const uP = zP - (z - d / 2), puerta: Hueco = { u0: uP - ancho / 2, u1: uP + ancho / 2, v0: 0, v1: alto };
  let desde = 0;
  caras.forEach((cara, i) => {
    if (i !== 2) {
      revoque(l, cara, { v0: 0.28, v1: h + 0.12, color: muro, azar: az, huecos: i === 3 ? [puerta] : [], grueso: 0.18, paso: 0.62, tonoPunto: manchas[i], capa: "muro", sigue: { desde, vuelta: 2 * (w + d), suerte: pinta } });
      sillares(l, cara, { hiladas: [[0, 0.3]], color: claro.clone().multiplyScalar(0.94), azar: az, huecos: i === 3 ? [{ ...puerta, u0: puerta.u0 - 0.14, u1: puerta.u1 + 0.14 }] : [], esquinas: { cara: i, largo: 0.7, corto: 0.42 }, largos: [0.5, 0.9], sale: 0.04, hondo: 0.05, bisel: 0.035, junta: 0.014, bulto: 0.17, tonoPunto: manchas[i] });
    }
    desde += cara.largo;
  });
  m.raw(l.geometria());
  remate(m, x, z, w, d, h + 0.1, claro, { capa: "sillar", largo: 0.8, vuelo: 0.1, ancho: 0.36, alto: 0.2 });
  terradoDeCasa(m, w, d, h + 0.12, 0.24, az, x, z);
  // la puerta mira al campo: la hoja entreabierta y adentro la penumbra
  poner(m, { x: x - w / 2, z: zP, ry: -Math.PI / 2 }, (b) => {
    puertaAbierta(b, null, 0, 0, 0, ancho, alto, "#8f5e3a", { tapete: false, hondo: 0.8, abierta: 0.8 });
    marco(b, { x: 0, y: 0, z: 0 }, ancho, 0, alto, claro, { jamba: 0.13, dintel: 0.2, vuelo: 0.06, sale: 0.05 });
    bloque(b, 1.15, 0.07, 0.34, claro, { y: 0.035, z: 0.16 }, 0.022);
  });
  // en el techo, la mies que se termina de secar; y la escalera para subirla
  const yT = h + 0.12;
  gavilla(m, { x: x - 0.4, y: yT + 0.09, z: z - 0.3, rx: Math.PI / 2, ry: 0.3 });
  gavilla(m, { x: x - 0.1, y: yT + 0.09, z: z - 0.32, rx: Math.PI / 2, ry: -0.15 });
  gavilla(m, { x: x - 0.24, y: yT + 0.22, z: z - 0.3, rx: Math.PI / 2, ry: 0.1 });
  m.con("paja").box(0.8, 0.016, 0.62, "#cdb078", { x: x + 0.3, y: yT + 0.012, z: z + 0.25, ry: 0.12 }).con(null);
  for (let k = 0; k < 16; k++) bolitas(m, [[x + 0.02 + (k % 4) * 0.18, yT + 0.045, z + 0.08 + Math.floor(k / 4) * 0.12]], 0.036, "#7a4058", 0.7);
  escaleraDeMano(m, { x: x + w * 0.22, z: z + d / 2 + 0.02 }, h + 0.62, 0.42, 0.4);
  // los sacos junto a la puerta y las tinajas del grano, atrás
  const xP = x - w / 2;
  saco(m, { x: xP - 0.2, z: z - 0.68, ry: 0.5, sx: 0.92, sy: 0.92, sz: 0.92 }, { abierto: true });
  saco(m, { x: xP - 0.2, z: z + 0.8, ry: -0.4, sx: 0.92, sy: 0.92, sz: 0.92 }, {});
  saco(m, { x: xP + 0.06, z: z + d / 2 + 0.26, ry: 0.9, sx: 0.9, sy: 0.9, sz: 0.9 }, { color: "#cdb98e" });
  const tinajas = grande ? 3 : 1;
  for (let k = 0; k < tinajas; k++) vasija(m, "tinaja", { x: x + w / 2 + 0.24, z: z - 0.6 + k * 0.58, sx: 0.95, sy: 0.95, sz: 0.95 }, { suerte: 0.2 + k * 0.3 });
  e.rects.push([x - w / 2 - 0.05, z - d / 2 - 0.05, x + w / 2 + 0.5, z + d / 2 + 0.12]);
  e.circles.push([xP - 0.18, z - 0.68, 0.17], [xP - 0.18, z + 0.8, 0.17], [xP + 0.06, z + d / 2 + 0.26, 0.2]);
}

/** Una gavilla parada: la paja atada con su soga y las espigas arriba. */
export function gavilla(m: GeoBuilder, t: Tf) {
  poner(m, t, (b) => {
    b.con("paja").lathe([[0.02, 0], [0.085, 0.01], [0.058, 0.17], [0.05, 0.22], [0.068, 0.34], [0.03, 0.4]], "#d6b45c", {}, 10);
    b.con("paja").torus(0.054, 0.013, "#94713f", { y: 0.215, rx: Math.PI / 2 }, 4, 10);
    b.follaje.mata("trigo", [0, 0.2, 0], 0.34, 0.42, { n: 3 });
  }, { clave: "gavilla" });
}

// ---------------------------------------------------------------- los árboles y los rincones
function arboles(e: EscenaHuerto, p: PlanoHuerto, o: VistaHuerto) {
  const { m } = e, zc = p.zCasa;
  // los olivos de las esquinas (Salmos 52:8), con sus aceitunas
  const olivos: V2[] = [[-5.4, zc + 0.95], [5.5, zc + 0.95], [-5.5, p.zSur - 0.2], [5.45, p.zSur - 0.1]];
  olivos.forEach(([x, z], k) => {
    const az = dadoDe(210 + k);
    arbol(m, { x, z }, { hojas: "olivo", alto: 1.0 + (k % 2) * 0.12, copa: 0.82, tinte: ["#7b8a5c", "#86946a", "#74845a", "#7f8d60"][k] });
    brocal(m, { x, z }, 0.36, 0.13, 9, 1, CAMPO, { grueso: 0.13, capa: "campo", desparejo: 0.6 });
    for (let q = 0; q < 12; q++) {
      const a = az() * Math.PI * 2, r = az.entre(0.45, 0.72);
      bolitas(m, [[x + Math.cos(a) * r, 1.05 + az() * 0.55, z + Math.sin(a) * r]], 0.03, az.si(0.6) ? "#3b2a3f" : "#5f6f35", 1.3);
    }
    e.circles.push([x, z, 0.36]);
  });
  // la higuera junto a la puerta (Miqueas 4:4), en su alcorque
  const [x, z] = [-2.68, zc + 0.92], az = dadoDe(231);
  arbol(m, { x, z }, { hojas: "higuera", alto: 1.42, copa: 0.74, tinte: o.verde > 0.3 ? "#5f7f3a" : "#77823f" });
  brocal(m, { x, z }, 0.27, 0.1, 8, 1, "#ccb491", { grueso: 0.1, desparejo: 0.3 });
  m.con("surco").add(new THREE.CircleGeometry(0.25, 10), "#6a4c30", { x, y: 0.05, z, rx: -Math.PI / 2 }).con(null);
  for (let k = 0; k < 9; k++) bolitas(m, [[x + az.entre(-0.55, 0.55), 1.5 + az() * 0.5, z + az.entre(0, 0.6)]], 0.045, k % 3 ? "#6b3a5a" : "#7d8a45");
  e.circles.push([x, z, 0.3]);
}

/** Las herramientas de la vida: las de mano junto a la puerta, el arado con su yugo, el estiércol, la leña, las flores y las ovejas. */
function rincones(e: EscenaHuerto, p: PlanoHuerto, o: VistaHuerto) {
  const { m } = e, zc = p.zCasa, L = p.largo / 2;
  // la azada, el bieldo y el rastrillo, apoyados en el muro
  const mango = (x: number, largo: number, rz: number, cabeza: (b: GeoBuilder) => void) =>
    poner(m, { x, z: zc + 0.24, rx: -0.13, rz }, (b) => {
      b.con("viga").cyl(0.016, 0.02, largo, "#96704a", { y: largo / 2 }, 7);
      cabeza(b);
    }, { cantos: 0.006 });
  mango(1.72, 1.24, 0.06, (b) => void b.con("metal").box(0.17, 0.2, 0.018, "#6f737a", { y: 1.18, z: 0.05, rx: 1.15 }));
  mango(1.92, 1.34, -0.03, (b) => {
    b.con("viga").cyl(0.013, 0.013, 0.26, "#8a6640", { y: 1.34, rz: Math.PI / 2 }, 6);
    for (let k = 0; k < 4; k++) b.cyl(0.006, 0.011, 0.26, "#9a7449", { x: -0.105 + k * 0.07, y: 1.46, z: 0.02, rx: 0.15 }, 5);
  });
  mango(2.1, 1.2, -0.1, (b) => {
    // apoyado con los dientes en el suelo
    b.con("viga").box(0.36, 0.035, 0.035, "#8a6640", { y: 0.07 });
    for (let k = 0; k < 6; k++) b.cyl(0.009, 0.006, 0.09, "#7a5a3a", { x: -0.15 + k * 0.06, y: 0.04, z: 0.02, rx: -0.3 }, 4);
  });
  // (con pocos surcos el huerto es corto: cada cosa va si hay lugar)
  const mediano = p.zSur > 2.6, grande = p.zSur > 3.9;
  // el arado de madera con su reja de hierro y el yugo, contra el cerco del oriente (Lucas 9:62)
  const [ax, az0] = [5.42, 1.72];
  if (mediano) poner(m, { x: ax, z: az0, ry: 0.5 }, (b) => {
    b.con("viga").cyl(0.035, 0.045, 1.35, "#8a6640", { x: -0.28, y: 0.32, rz: Math.PI / 2 - 0.22 }, 7);
    b.cyl(0.032, 0.05, 0.78, "#7d5a3b", { x: 0.36, y: 0.36, rz: -0.42 }, 7);
    b.cyl(0.02, 0.022, 0.26, "#9a7449", { x: 0.52, y: 0.7, rx: Math.PI / 2 }, 6);
    b.cyl(0.05, 0.035, 0.56, "#7d5a3b", { x: 0.02, y: 0.06, rz: Math.PI / 2 - 0.08 }, 7);
    b.con("metal").cone(0.055, 0.24, "#5f646b", { x: -0.34, y: 0.045, rz: Math.PI / 2 }, 6);
  }, { clave: "arado" });
  if (grande) poner(m, { x: ax + 0.15, y: 0.05, z: az0 + 0.62, ry: -0.2 }, (b) => {
    b.con("viga").box(1.1, 0.09, 0.09, "#96704a");
    for (const s of [-1, 1]) for (const q of [-0.13, 0.13]) b.cyl(0.014, 0.014, 0.34, "#7a5a3a", { x: s * 0.36 + q, y: 0.02, z: 0.2, rx: Math.PI / 2 }, 5);
  }, { cantos: 0.02, clave: "yugo" });
  if (mediano) e.circles.push([ax, az0, 0.5]);
  // la mies del año pasado, en haces parados unos contra otros
  const zG = 3.2;
  if (grande) {
    e.circles.push([ax + 0.1, az0 + 0.62, 0.45]);
    for (let k = 0; k < 7; k++) {
      const a = (k / 6) * Math.PI * 2, c = k === 6 ? 0 : 0.17;
      gavilla(m, { x: 5.55 + Math.cos(a) * c, z: zG + Math.sin(a) * c, rx: -Math.sin(a) * (k === 6 ? 0 : 0.16), rz: Math.cos(a) * (k === 6 ? 0 : 0.16), ry: a, sx: 1.15, sy: 1.25, sz: 1.15 });
    }
    e.circles.push([5.55, zG, 0.38]);
  }
  // el abono del redil, amontonado con su bieldo, y las ovejas que lo dan
  const zA = 1.35;
  if (mediano) for (const [x, z, r, h] of [[-5.55, zA, 0.46, 0.34], [-5.28, zA + 0.26, 0.32, 0.22], [-5.8, zA + 0.3, 0.3, 0.2]] as const) m.con("surco").sphere(r, "#5b432c", { x, y: -0.02, z, sy: h / r }, 12, 7, Math.PI * 2, Math.PI / 2).con(null);
  if (mediano) for (let k = 0; k < 9; k++) m.follaje.mata("trigo", [-5.55 + Math.cos(k * 2.4) * 0.3, 0.12, zA + 0.1 + Math.sin(k * 2.4) * 0.26], 0.16, 0.12, { n: 1, tinte: "#b89a62" });
  if (mediano) e.circles.push([-5.52, zA + 0.1, 0.52]);
  const lugares: [number, number, number][] = [[-5.15, 2.6, 0.5], [-5.75, 2.95, 2.3]];
  if (grande) lugares.slice(0, Math.min(2, o.ovejas)).forEach(([x, z, ry], k) => {
    oveja(m, { x, z, ry, sx: 1.25, sy: 1.25, sz: 1.25 }, { pasta: k === 0, color: k ? "#e2d5bd" : "#f3ebdb" });
    e.circles.push([x, z, 0.34]);
  });
  // la leña bajo la tapia del oriente y una cesta para la cosecha
  lena(m, { x: 4.3, z: zc + 0.24 }, { filas: [5, 4, 3], largo: 0.6, r: 0.055 });
  e.rects.push([3.95, zc, 4.66, zc + 0.5]);
  cesta(m, { x: -L - 0.42, z: p.finCampo + 0.2, ry: 0.4, sx: 1.1, sy: 1.1, sz: 1.1 }, "nada");
  e.circles.push([-L - 0.42, p.finCampo + 0.2, 0.18]);
  // las flores del campo al pie del cerco y de las tapias (Mateo 6:28)
  const az = dadoDe(303), flor = (x: number, z: number) => m.follaje.mata("flores", [x, 0, z], az.entre(0.3, 0.46), az.entre(0.2, 0.32), { n: 3, tinte: Follaje.tinte("flores", az.de(["#4f7a37", "#5d8a40"])) });
  if (o.verde > 0.12) {
    for (let x = -5.9; x < 6; x += 0.85) if (Math.abs(x - 3.65) > 0.9 && az.si(0.35 + o.verde * 0.55)) flor(x + az.entre(-0.2, 0.2), p.zSur + 0.24);
    for (const s of [-1, 1]) for (let z = 0.6; z < p.zSur - 0.6; z += 0.8) if (az.si(0.25 + o.verde * 0.5)) flor(s * (LADO - 0.42), z + az.entre(-0.2, 0.2));
    for (const x of [-4.6, -3.5, 3.5, 5.0]) flor(x, zc + 0.2);
  }
}

// ---------------------------------------------------------------- más allá del cerco
/** Una palmera, con su tronco de anillos (sin gastar el azar de la ciudad). */
function palmera(m: GeoBuilder, x: number, z: number, alto: number, semilla: number) {
  const az = dadoDe(semilla), cae = az.entre(-0.12, 0.12), n = 7;
  for (let k = 0; k < n; k++) m.con("corteza").cyl(0.095, 0.125, alto / n + 0.03, k % 2 ? "#8a6d4a" : "#7a5f3f", { x: x + cae * k * 0.34, y: (k + 0.5) * (alto / n), z, rz: -cae * 0.6 }, 8);
  m.con(null).follaje.corona([x + cae * n * 0.34, alto, z], 1.5, 13);
}

/** Los vecinos, el campo y los árboles que se ven por encima del cerco. */
function masAlla(e: EscenaHuerto, p: PlanoHuerto, o: VistaHuerto) {
  const { m, matas } = e, zs = p.zSur + 0.6;
  const seco = new THREE.Color("#b39e7a"), verde = new THREE.Color("#848c60"), afuera = (x: number, z: number) => seco.clone().lerp(verde, Math.min(1, Math.max(0, (ruido2(x * 0.16 + 5, z * 0.16) - 0.35) * 1.8 * (0.35 + o.verde * 0.75))));
  const tono = (x: number, z: number) => (0.9 + ruido2(x * 0.5, z * 0.5 + 7) * 0.2) * (1 - 0.24 * (1 - suave(0, 0.9, Math.hypot(Math.max(Math.abs(x) - LADO - 0.2, 0), Math.max(p.zCasa - 0.3 - z, z - zs - 0.2, 0)))));
  const dentro = (x: number, z: number) => Math.abs(x) < LADO - 0.3 && z > p.zCasa + 0.1 && z < zs - 0.3;
  const conPasto = (x: number, z: number) => ruido2(x * 0.16 + 5, z * 0.16) > 0.52;
  m.raw(pisoConTono(-34, -30, 34, 30, afuera, -0.012, 1, tono, (x, z) => !dentro(x, z) && conPasto(x, z)), "pasto");
  m.raw(pisoConTono(-34, -30, 34, 30, afuera, -0.012, 1, tono, (x, z) => !dentro(x, z) && !conPasto(x, z)), "tierra");
  const az = dadoDe(505);
  // las casas de los vecinos, detrás de las tapias y a los lados
  const vecinos: [number, number, number, number, 1 | -1][] = [
    [-8.6, -7.8, 3.6, 2.7, 1], [-4.9, -9.4, 3.2, 2.5, 1], [-0.6, -10.4, 3.6, 2.9, 1], [4.3, -9.2, 3.4, 2.6, 1], [8.4, -7.6, 3.8, 2.8, 1],
    [-12.6, -3.2, 3.2, 2.5, 1], [12.8, -2.6, 3.4, 2.6, 1], [-12.2, 4.4, 3.4, 2.6, -1], [12.4, 5.0, 3.2, 2.5, -1], [-3.4, zs + 7.2, 3.4, 2.6, -1], [5.2, zs + 6.8, 3.4, 2.5, -1], [-9.2, zs + 5.0, 3.2, 2.5, -1], [10.4, zs + 4.6, 3.4, 2.6, -1],
    [-13.5, -13, 3.6, 2.8, 1], [-7.2, -14.6, 3.4, 2.6, 1], [0.8, -15.6, 3.6, 2.7, 1], [7.6, -14, 3.6, 2.8, 1], [14, -12.4, 3.4, 2.6, 1],
  ];
  vecinos.forEach(([x, z, w, h, frente], k) => casaDeLejos(m, { x, y: -0.02, z }, w, w * 0.92, h, { piedra: k % 3 !== 1, semilla: 700 + k * 7, frente, alta: k % 4 === 0 }));
  for (const [x, z, a, k] of [[-10.2, 0.6, 3.6, 1], [10.4, 1.2, 3.9, 2], [-6.6, -6.4, 3.4, 3], [6.5, -5.9, 3.7, 4], [-9.9, zs + 2.4, 3.5, 5]] as const) palmera(m, x, z, a, 800 + k);
  const olivos: V2[] = [[-8.6, -1.4], [-9.4, 3.4], [8.7, 3.0], [9.2, -1.6], [-6.0, zs + 2.6], [0.2, zs + 2.4], [7.4, zs + 2.2], [2.4, -7.4], [-2.6, -7.2]];
  olivos.forEach(([x, z], k) => arbol(m, { x, z }, { hojas: k % 3 === 2 ? "higuera" : "olivo", alto: 1.05, copa: 0.88, tinte: k % 3 === 2 ? "#5f7f3a" : "#7b8a5c" }));
  // la hierba de afuera, al pie del cerco
  for (let k = 0; k < 190; k++) {
    const lado = az(), s = az.entre(0.2, 0.42);
    if (lado < 0.5) matas.push({ x: az.entre(-LADO - 0.6, LADO + 0.6), y: -0.01, z: zs + 0.32 + az() * az() * 2.4, s });
    else matas.push({ x: (lado < 0.75 ? -1 : 1) * (LADO + 0.32 + az() * az() * 2.4), y: -0.01, z: az.entre(p.zCasa, zs + 0.4), s });
  }
}

