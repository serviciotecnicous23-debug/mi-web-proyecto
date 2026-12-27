/**
 * La plaza de Jerusalén (docs/guia-visual.md, sección 7): el empedrado con su camino a la casa de Jehová, el pozo, el púlpito de
 * Esdras (Nehemías 8:4), los cuatro puestos del mercado, los bancos de los ancianos (Rut 4:1-2) y los árboles con su alcorque.
 * Las medidas de lo que estorba el paso están en ciudad/plano.ts.
 */
import * as THREE from "three";
import { C, GeoBuilder, matteMat } from "../three/builder";
import type { Lumbre } from "../three/llamas";
import { sombraDeContacto } from "../three/luces";
import { oliveTree, palmTree, pisoConTono, tiles } from "../three/structures";
import { Telas } from "../three/telas";
import { losasDeLaCalle, pozoDePiedra, tornoDePozo } from "./barrio3d";
import { dadoDe, suave } from "./muros-casa";
import { albardilla, almohadon, bloque, brocal, candil, cesta, maceta, poner, saco, tapeteColgado, vasija } from "./piezas";
import { ARBOLES, PLAZA, POZO, PUESTOS, PULPITO, SUELO } from "./plano";

const Y = SUELO, LABRADA = "#ccb491", CAMPO = "#b9a180", VIGA = "#8a6640", CEDRO = "#a06d42";
/** Las telas de los puestos: granza, índigo, ocre y oliva sobre lino crudo. */
const CRUDO = "#dccdae";
const TOLDOS: string[][] = [["#a8705c", CRUDO], ["#74849c", CRUDO], ["#bf9c62", CRUDO, "#a8705c", CRUDO], ["#8c9270", CRUDO]];
const PANOS = ["#9c5a49", "#5e7090", "#b48a52", "#767d58"];
const tono = (color: THREE.ColorRepresentation, k: number) => new THREE.Color(color).multiplyScalar(k);

export function buildPlaza(root: THREE.Group, fuegos: Lumbre[]) {
  const m = new GeoBuilder({ cantos: 0.014 }), telas = new Telas(), az = dadoDe(4411);
  empedrado(m);
  const [px, pz] = POZO;
  // el pozo: sus piedras, el agua y el torno con la soga y el cubo, y los cántaros de quien vino a sacar agua (Génesis 24:11)
  pozoDePiedra(m, { x: px, y: Y, z: pz }, 1.0, 0.84);
  tornoDePozo(m, { x: px, y: Y, z: pz }, 1.0, { techo: false, alto: 1.95 });
  vasija(m, "cantaro", { x: px + 1.42, y: Y, z: pz + 0.5, sx: 1.3, sy: 1.3, sz: 1.3 }, { suerte: 0.3 });
  vasija(m, "cantaro", { x: px + 1.62, y: Y, z: pz - 0.1, sx: 1.12, sy: 1.12, sz: 1.12 }, { suerte: 0.05, color: "#a9603c" });
  vasija(m, "jarra", { x: px + 1.36, y: Y, z: pz - 0.42, sx: 1.2, sy: 1.2, sz: 1.2 }, { suerte: 0.7 });
  pulpito(m);
  PUESTOS.forEach(([x, z], i) => {
    puesto(m, telas, x, z, i);
    // la sombra de contacto del mostrador en el piso
    const sc = sombraDeContacto(2.7, 0.85, Y + 0.045);
    sc.position.x = x;
    sc.position.z = z - 0.5;
    root.add(sc);
  });
  // los braseros de las esquinas (de noche se encienden)
  for (const [x, z] of [[40.6, -10.4], [40.6, 10.4], [71.4, -10.4], [71.4, 10.4]] as [number, number][]) {
    bloque(m, 0.52, 0.16, 0.52, LABRADA, { x, y: Y + 0.08, z }, 0.03);
    poner(m, { x, y: Y + 0.16, z }, (b) => {
      // tres patas que se abren y el tazón de bronce
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        b.con("metal").cyl(0.022, 0.026, 1.52, "#7d5530", { x: Math.cos(a) * 0.1, y: 0.75, z: Math.sin(a) * 0.1, rx: -Math.sin(a) * 0.1, rz: Math.cos(a) * 0.1 }, 5);
      }
      b.con("metal").lathe([[0, 1.44], [0.12, 1.45], [0.27, 1.6], [0.31, 1.7], [0.27, 1.7], [0.1, 1.6]], "#a8743f", {}, 14);
      b.con("liso").add(new THREE.CircleGeometry(0.25, 12), "#2a1a10", { y: 1.66, rx: -Math.PI / 2 });
      for (let k = 0; k < 5; k++) b.con("corteza").cyl(0.03, 0.035, 0.32, k % 2 ? "#4a372a" : "#6b4f38", { x: Math.cos(k * 1.3) * 0.08, y: 1.7, z: Math.sin(k * 1.3) * 0.08, rx: Math.PI / 2 - 0.3, ry: k * 1.25 }, 5);
    }, { cantos: 0, clave: "brasero-de-la-plaza" });
    fuegos.push({ x, y: Y + 1.83, z, tam: 1.9 });
  }
  // los bancos de piedra de los ancianos, junto a la puerta (Rut 4:1-2): el asiento de losas y el respaldo contra el muro
  for (const sg of [-1, 1]) {
    bloque(m, 0.4, 0.8, 6.2, "#cdb992", { x: 74.55, y: Y + 0.4, z: sg * 7.35 }, 0.03, "muro");
    albardilla(m, 74.55, sg * 7.35 - 3.1, 74.55, sg * 7.35 + 3.1, Y + 0.8, 0.5, 0.1, LABRADA, { largo: 0.95, redondo: 0.028 });
    bloque(m, 0.8, 0.24, 6.2, "#cdb992", { x: 73.98, y: Y + 0.12, z: sg * 7.35 }, 0.02, "muro");
    albardilla(m, 73.92, sg * 7.35 - 3.12, 73.92, sg * 7.35 + 3.12, Y + 0.24, 0.92, 0.1, LABRADA, { largo: 1.1, redondo: 0.03 });
    for (const dz of [-1.7, 0.4, 1.9]) almohadon(m, { x: 73.95, y: Y + 0.34, z: sg * 7.35 + dz, ry: az.entre(-0.4, 0.4) }, 0.42, [1, 1.45, 0.8][Math.abs(Math.round(dz)) % 3]);
  }
  // los árboles de las calles y de la plaza, con su alcorque de piedra y flores al pie
  const t = new GeoBuilder();
  ARBOLES.forEach(([x, z], i) => {
    brocal(t, { x, y: Y, z }, 0.52, 0.3, 10, 1, CAMPO, { grueso: 0.2, capa: "campo", desparejo: 0.3 });
    t.con("surco").add(new THREE.CircleGeometry(0.46, 12), "#6a4c30", { x, y: Y + 0.24, z, rx: -Math.PI / 2 }).con(null);
    for (let k = 0; k < 5; k++) {
      const a = k * 1.26 + i;
      t.follaje.mata(k % 2 ? "hierbas" : "flores", [x + Math.cos(a) * 0.33, Y + 0.22, z + Math.sin(a) * 0.33], 0.34, 0.3, { n: 2 });
    }
    if (i % 2) palmTree(t, x, Y + 0.2, z, 0.95);
    else oliveTree(t, x, Y + 0.2, z, 1.2);
  });
  for (const b of [m, ...t.zonas(40)]) {
    const malla = new THREE.Mesh(b.build(), matteMat());
    malla.castShadow = malla.receiveShadow = true;
    root.add(malla);
    if (!b.follaje.vacio) root.add(b.follaje.malla(true));
  }
  root.add(telas.malla());
}

/** El piso: las losas de siempre, el camino de losas labradas de la puerta a la escalinata y el ruedo del pozo. */
function empedrado(m: GeoBuilder) {
  const [x0, z0, x1, z1] = PLAZA, [px, pz] = POZO;
  const tonoPlaza = (x: number, z: number) => {
    // mojada junto al pozo, gastada delante de los puestos y con tierra en las orillas
    let k = 1 - 0.16 * (1 - suave(1.2, 3.0, Math.hypot(x - px, z - pz)));
    for (const [sx, sz] of PUESTOS) k *= 1 - 0.08 * (1 - suave(0, 1.1, Math.hypot(Math.max(0, Math.abs(x - sx) - 1.0), Math.max(0, Math.abs(z - (sz - 1.6)) - 0.7))));
    k *= 0.9 + 0.1 * suave(0, 1.6, Math.min(x - x0, x1 - x, z - z0, z1 - z));
    return k;
  };
  m.raw(pisoConTono(x0, z0, x1, z1, losasDeLaCalle(3), Y + 0.012, 0.9, tonoPlaza), "losas");
  // el camino a la casa de Jehová, de losas labradas más grandes
  m.raw(tiles(x0, -1.75, x1, 1.75, 1.25, ["#c7ae89", "#bfa47f", "#ccb592", "#c3a784", "#bba78c"], Y + 0.02, 0.02, 0.05, tonoPlaza, "sillar"));
  brocal(m, { x: px, y: Y, z: pz }, 1.72, 0.055, 15, 1, LABRADA, { grueso: 0.72, desparejo: 0.25 });
}

/** El púlpito de madera (Nehemías 8:4), con sus gradas al sur, la baranda y el atril con el rollo de la ley. */
function pulpito(m: GeoBuilder) {
  const [ux, uz] = PULPITO;
  poner(m, { x: ux, y: Y, z: uz }, (b) => {
    const az = dadoDe(844);
    // la tarima: los costados de tablas paradas entre sus postes y el piso de tablas largas
    b.con("viga").box(3.1, 1.1, 2.1, "#5a3c26", { y: 0.55 });
    for (let k = 0; k < 13; k++) for (const s of [-1, 1]) b.con("cedro").box(0.235, 1.1, 0.05, az.tono(CEDRO, 0.12), { x: -1.48 + k * 0.2467, y: 0.56, z: s * 1.075 });
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) b.con("cedro").box(0.05, 1.1, 0.225, az.tono(CEDRO, 0.12), { x: s * 1.575, y: 0.56, z: -0.94 + k * 0.235 });
    for (let k = 0; k < 6; k++) b.con("cedro").box(3.34, 0.07, 0.36, az.tono("#b07d50", 0.1), { y: 1.165, z: -0.93 + k * 0.372 });
    for (const s of [-1, 1]) for (const z of [-1.07, 1.07]) b.con("viga").box(0.14, 1.2, 0.14, "#7d5a3b", { x: s * 1.55, y: 0.6, z });
    // las gradas
    for (let k = 0; k < 3; k++) {
      b.con("viga").box(0.98, 0.3 * (k + 1) - 0.05, 0.36, "#6b4a30", { x: 1.0, y: 0.15 * (k + 1) - 0.03, z: 1.9 - k * 0.4 });
      b.con("cedro").box(1.08, 0.06, 0.43, az.tono("#b07d50", 0.08), { x: 1.0, y: 0.3 * (k + 1) - 0.03, z: 1.9 - k * 0.4 });
    }
    // la baranda (no en las gradas: el rincón del sur y del oriente queda abierto)
    const yb = 1.2, alto = 0.62;
    for (const [dx, dz] of [[-1.52, -1.02], [-0.5, -1.02], [0.5, -1.02], [1.52, -1.02], [-1.52, 0], [1.52, 0], [-1.52, 1.02], [0.4, 1.02]])
      b.con("cedro").lathe([[0.045, 0], [0.052, 0.05], [0.03, 0.12], [0.044, 0.3], [0.03, 0.5], [0.048, 0.56], [0.04, alto]], CEDRO, { x: dx, y: yb, z: dz }, 7);
    b.con("cedro");
    b.box(3.16, 0.07, 0.1, "#b07d50", { y: yb + alto, z: -1.02 });
    b.box(0.1, 0.07, 2.12, "#b07d50", { x: -1.52, y: yb + alto });
    b.box(0.1, 0.07, 1.14, "#b07d50", { x: 1.52, y: yb + alto, z: -0.5 });
    b.box(1.98, 0.07, 0.1, "#b07d50", { x: -0.56, y: yb + alto, z: 1.02 });
    // el atril con el rollo abierto de la ley (Nehemías 8:5)
    b.con("cedro").box(0.42, 0.9, 0.32, "#8a5a36", { y: 1.65, z: -0.3 });
    b.con("friso").box(0.36, 0.5, 0.02, "#a8683c", { y: 1.65, z: -0.13 });
    b.con("cedro").box(0.74, 0.05, 0.5, "#b07d50", { y: 2.18, z: -0.28, rx: 0.3 });
    b.con("revoque").box(0.5, 0.012, 0.34, "#f0e4c6", { y: 2.222, z: -0.27, rx: 0.3 });
    for (const s of [-1, 1]) {
      b.con("revoque").cyl(0.045, 0.045, 0.36, "#ecdcb8", { x: s * 0.27, y: 2.24, z: -0.27, rx: Math.PI / 2 + 0.3 }, 8);
      b.con("cedro").cyl(0.016, 0.016, 0.52, "#7a4a2c", { x: s * 0.27, y: 2.24, z: -0.27, rx: Math.PI / 2 + 0.3 }, 6);
    }
  }, { cantos: 0.012, clave: "pulpito" });
}

/**
 * Un puesto del mercado, abierto: 0 el sembrador, 1 el alfarero, 2 el tejedor y 3 el mercader. Su toldo de franjas, alto atrás y
 * más bajo hacia la plaza (-z), se mece con el viento y da sombra (three/telas.ts).
 */
function puesto(m: GeoBuilder, telas: Telas, x: number, z: number, i: number) {
  const ALTO = 2.3, CAIDA = 0.36, az = dadoDe(520 + i * 31);
  telas.toldo([x, Y + ALTO, z], [1, 0], 2.7, 1.9, TOLDOS[i], 0.6, { caida: CAIDA, bajo: [0, -1], faldon: 0.26 });
  // los cuatro palos hasta la tela, con su basa, y las varas donde va atada
  for (const dx of [-1.25, 1.25])
    for (const dz of [-0.8, 0.8]) {
      const h = ALTO + (CAIDA / 2) * (dz / 0.95);
      m.con("viga").cyl(0.045, 0.058, h, VIGA, { x: x + dx, y: Y + h / 2, z: z + dz }, 7).con(null);
      bloque(m, 0.2, 0.1, 0.2, LABRADA, { x: x + dx, y: Y + 0.05, z: z + dz }, 0.02);
    }
  for (const dz of [-0.8, 0.8]) m.con("viga").cyl(0.03, 0.03, 2.66, "#9a7449", { x, y: Y + ALTO + (CAIDA / 2) * (dz / 0.95) - 0.05, z: z + dz, rz: Math.PI / 2 }, 6).con(null);
  // el mostrador: las tablas sobre dos caballetes, un estante abajo y al frente un paño con su orla
  const cy = Y + 0.85, cz = z - 0.5, ye = Y + 0.24;
  poner(m, { x, y: Y, z: cz }, (b) => {
    for (let k = 0; k < 3; k++) b.con("cedro").box(2.62, 0.055, 0.225, tono("#b07d50", 0.92 + k * 0.08), { y: 0.823, z: -0.232 + k * 0.232 });
    for (const dx of [-1.1, 1.1]) {
      for (const dz of [-0.25, 0.25]) b.con("viga").box(0.075, 0.79, 0.075, "#7d5a3b", { x: dx, y: 0.395, z: dz });
      b.box(0.06, 0.06, 0.56, "#7d5a3b", { x: dx, y: 0.2 });
    }
    b.con("cedro").box(2.3, 0.04, 0.56, "#94663f", { y: 0.22 });
  }, { cantos: 0.012, clave: "mostrador" });
  telas.pano([x - 1.27, cy - 0.01, cz - 0.355], [1, 0], 2.54, 0.42, PANOS[i], "arriba", { orla: CRUDO, viento: 0.18 });
  if (i === 0) {
    // las canastas de grano, olivas y granadas; los sacos de semilla y los brotes de olivo en sus macetas
    (["grano", "aceitunas", "grano", "granadas"] as const).forEach((q, k) => cesta(m, { x: x - 0.93 + k * 0.62, y: cy, z: cz + 0.02, sx: 1.35, sy: 1.25, sz: 1.35 }, q));
    for (const dx of [-0.7, 0, 0.7]) saco(m, { x: x + dx, y: ye, z: cz, sx: 0.78, sy: 0.78, sz: 0.78 }, { abierto: dx === 0 });
    for (const [dx, dz] of [[-1.0, 0.45], [-0.55, 0.62]]) maceta(m, { x: x + dx, y: Y, z: z + dz, sx: 1.15, sy: 1.15, sz: 1.15 }, { planta: "arbusto", alto: 0.56 });
    saco(m, { x: x + 0.95, y: Y, z: z + 0.5, sx: 1.15, sy: 1.15, sz: 1.15 }, { abierto: true });
    saco(m, { x: x + 0.55, y: Y, z: z + 0.66, sx: 1.1, sy: 1.1, sz: 1.1 });
    // la gavilla de trigo colgada del palo
    m.follaje.mata("trigo", [x + 1.12, Y + 1.2, z - 0.72], 0.42, 0.55, { n: 3 });
  } else if (i === 1) {
    // las vasijas del alfarero (Jeremías 18:4): en el mostrador, en el estante y en el piso
    (["cantaro", "jarra", "anfora", "olla", "jarra", "cantaro"] as const).forEach((q, k) => vasija(m, q, { x: x - 1.05 + k * 0.42, y: cy, z: cz + (k % 2 ? 0.08 : -0.02), sx: 0.92, sy: 0.92, sz: 0.92 }, { suerte: (k * 0.37 + 0.1) % 1, color: ["#bd6d41", "#c98055", "#a9603c"][k % 3] }));
    for (let k = 0; k < 3; k++) candil(m, null, { x: x - 0.8 + k * 0.62, y: cy, z: cz - 0.24, ry: 0.6 + k }, "#c27a4f");
    for (const dx of [-0.75, 0, 0.75]) for (let k = 0; k < 3; k++) cuenco(m, x + dx, ye + k * 0.05, cz, k % 2 ? "#b8673a" : "#c98055");
    vasija(m, "tinaja", { x: x + 0.98, y: Y, z: z + 0.45, sx: 1.12, sy: 1.12, sz: 1.12 }, { suerte: 0.35 });
    vasija(m, "tinaja", { x: x - 0.98, y: Y, z: z + 0.52 }, { suerte: 0.8 });
    vasija(m, "anfora", { x: x - 0.52, y: Y, z: z + 0.66 }, { suerte: 0.12 });
  } else if (i === 2) {
    // las telas dobladas, los rollos en el estante y, colgados, los mantos que se mecen y los tapetes
    const col = ["#7f9bb8", "#94453d", "#7f8a55", "#e0d0ac", "#c98f3f"];
    for (let k = 0; k < 5; k++) {
      m.con("lana").box(0.36, 0.075, 0.32, col[k], { x: x - 0.98 + k * 0.49, y: cy + 0.04, z: cz });
      m.box(0.34, 0.07, 0.3, tono(col[(k + 2) % 5], 0.95), { x: x - 0.98 + k * 0.49, y: cy + 0.113, z: cz, ry: 0.06 });
      if (k % 2 === 0) m.box(0.33, 0.065, 0.29, col[(k + 3) % 5], { x: x - 0.98 + k * 0.49, y: cy + 0.18, z: cz, ry: -0.05 });
    }
    m.con(null);
    for (const [dx, capa, q] of [[-0.72, "alfombraA", "#754744"], [0.02, "alfombraB", "#726261"], [0.74, "tapiz", "#ad998b"]] as const) m.con(capa).cyl(0.095, 0.095, 0.64, q, { x: x + dx, y: ye + 0.095, z: cz, rz: Math.PI / 2 }, 10).con(null);
    m.con("viga").cyl(0.022, 0.022, 2.5, "#7d5a3b", { x, y: Y + 2.05, z: z + 0.76, rz: Math.PI / 2 }, 6).con(null);
    telas.pano([x - 1.12, Y + 2.03, z + 0.74], [1, 0], 0.62, 1.0, "#7f9bb8", "arriba", { orla: "#d0a24f", viento: 0.3 });
    telas.pano([x - 0.35, Y + 2.03, z + 0.74], [1, 0], 0.7, 1.15, "#94453d", "arriba", { orla: CRUDO, viento: 0.3 });
    telas.pano([x + 0.5, Y + 2.03, z + 0.74], [1, 0], 0.6, 0.9, "#7f8a55", "arriba", { orla: "#d0a24f", viento: 0.3 });
    // de los palos de los costados, dos tapetes a la vista
    for (const s of [-1, 1]) {
      m.con("viga").cyl(0.02, 0.02, 1.62, "#9a7449", { x: x + s * 1.27, y: Y + 1.86, z, rx: Math.PI / 2 }, 5).con(null);
      tapeteColgado(m, { x: x + s * 1.29, y: Y + 1.86, z: z + 0.05, ry: (s * Math.PI) / 2 }, 0.78, 1.05, s > 0 ? "alfombraA" : "alfombraB");
    }
  } else {
    // la balanza de pesa cabal (Proverbios 11:1), los sacos del mercader, las especias en sus cuencos y las pesas
    poner(m, { x, y: cy, z: cz }, (b) => {
      b.con("metal").lathe([[0.09, 0], [0.085, 0.02], [0.028, 0.05], [0.022, 0.5], [0.035, 0.53], [0, 0.55]], "#8a5c34", {}, 9);
      b.box(0.62, 0.026, 0.026, C.bronce, { y: 0.48 });
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) b.box(0.005, 0.21, 0.005, "#8a5c34", { x: s * 0.29 + Math.cos(k * 2.09) * 0.045, y: 0.375, z: Math.sin(k * 2.09) * 0.045, rz: Math.cos(k * 2.09) * 0.42, rx: -Math.sin(k * 2.09) * 0.42 });
        b.lathe([[0, 0], [0.07, 0.008], [0.115, 0.035], [0.105, 0.035], [0, 0.012]], C.bronce, { x: s * 0.29, y: 0.255 }, 11);
      }
    }, { cantos: 0, clave: "balanza" });
    for (const [dx, q] of [[-0.98, "#7f9440"], [-0.62, "#c9973a"], [0.62, "#a8532f"], [0.98, "#d8b45a"]] as [number, string][]) {
      cuenco(m, x + dx, cy, cz, "#b8673a");
      m.con("tierra").cone(0.125, 0.12, q, { x: x + dx, y: cy + 0.115, z: cz }, 10).con(null);
    }
    for (let k = 0; k < 3; k++) m.con("metal").cyl(0.05 - k * 0.011, 0.055 - k * 0.011, 0.06 - k * 0.012, "#8a5c34", { x: x - 0.12 + k * 0.12, y: cy + 0.028, z: cz - 0.24 }, 9);
    m.con(null);
    for (const [dx, dz, s, ab] of [[-0.95, 0.48, 1.2, 0], [-0.52, 0.66, 1.05, 1], [0.72, 0.62, 1.15, 0], [1.05, 0.2, 1.05, 1]]) saco(m, { x: x + dx, y: Y, z: z + dz, sx: s, sy: s, sz: s }, { abierto: !!ab, color: az.de(["#c9b184", "#bfa678", "#d3ba8c"]) });
    for (const dx of [-0.6, 0.55]) cesta(m, { x: x + dx, y: ye, z: cz }, dx < 0 ? "higos" : "granadas");
  }
}

/** Un cuenco de barro. */
function cuenco(m: GeoBuilder, x: number, y: number, z: number, color: string) {
  poner(m, { x, y, z }, (b) => void b.con("barro").lathe([[0.075, 0], [0.15, 0.06], [0.162, 0.076], [0.145, 0.074], [0.05, 0.02], [0, 0.018]], color, {}, 11), { clave: `cuenco:${color}` });
}
