/**
 * Las casas de las familias que viven junto a los muros y al camino del patio de los juegos: no se entra en ellas, pero se pasa a
 * su lado. Tienen su puerta con marco, sus ventanas, el remate de lajas, las vigas que asoman y algo de la vida de cada día, con
 * pocos triángulos (para lo que solo se ve de lejos está casa-lejos.ts).
 */
import * as THREE from "three";
import type { GeoBuilder } from "../three/builder";
import { ADOBES, PIEDRAS, TERRADOS } from "./casa-lejos";
import { marco, remate } from "./casas3d";
import { dadoDe } from "./muros-casa";
import { bloque, cesta, escaleraDeMano, lena, maceta, poner, puertaDeCedro, tapete, tapeteEnPretil, vasija, ventanaDeCasa } from "./piezas";

const tono = (color: THREE.ColorRepresentation, k: number) => new THREE.Color(color).multiplyScalar(k);
const PUERTAS = ["#a06d42", "#8f6340", "#a87a4c", "#7f5a3c"], TOLDOS = ["#b98a62", "#a9614f", "#8c8f7a", "#c2a071"];

/** Una casa de `w` × `d` × `h` con el suelo en `t`; `frente`: hacia dónde da la puerta (1 a +z, -1 a -z). */
export function casaVecina(m: GeoBuilder, t: { x: number; y: number; z: number }, w: number, d: number, h: number, semilla: number, frente: 1 | -1) {
  const az = dadoDe(semilla), piedra = az.si(0.45), color = az.tono(az.de(piedra ? PIEDRAS : ADOBES), 0.05), claro = tono(color, 1.08);
  poner(m, { ...t, ry: frente === 1 ? 0 : Math.PI }, (b) => {
    // el cuerpo, el pie de piedras del campo (en las de adobe) y el terrado con su remate
    b.con(piedra ? "muro" : "revoque").box(w, h, d, color, { y: h / 2 });
    if (!piedra) {
      b.con("campo");
      for (const s of [-1, 1]) {
        b.box(w + 0.1, 0.34, 0.07, "#bda685", { y: 0.17, z: s * (d / 2 + 0.015) });
        b.box(0.07, 0.34, d, "#bda685", { x: s * (w / 2 + 0.015), y: 0.17 });
      }
    }
    b.con("terrado").box(w - 0.3, 0.03, d - 0.3, az.de(TERRADOS), { y: h + 0.02 });
    remate(b, 0, 0, w, d, h - 0.02, claro, { capa: piedra ? "sillar" : "revoque", largo: piedra ? 0.85 : 1.4, alto: 0.3, ancho: 0.27, vuelo: 0.07 });
    const zf = d / 2;
    if (!piedra || az.si(0.3)) for (let x = -w / 2 + 0.3; x < w / 2 - 0.2; x += 0.56) b.con("viga").cyl(0.052, 0.055, 0.3, "#8a6640", { x, y: h - 0.17, z: zf + 0.1, rx: Math.PI / 2 }, 6);
    // la puerta con su marco y su umbral
    const lado = az.si(0.5) ? 1 : -1, px = -lado * w * 0.2, capa = piedra ? "sillar" : "viga", cm = piedra ? claro : "#8f6a45";
    marco(b, { x: px, y: 0, z: zf }, 0.76, 0, 1.5, cm, { jamba: 0.12, dintel: 0.16, capa });
    puertaDeCedro(b, { x: px, y: 0.02, z: zf + 0.012 }, 0.74, 1.47, { color: az.de(PUERTAS), herrajes: false });
    bloque(b, 1.12, 0.1, 0.34, "#c3ad8a", { x: px, y: 0.05, z: zf + 0.18 }, 0.02);
    // las ventanas: la del frente, y una chica en las otras caras
    const alta = Math.min(h - 0.62, 1.62), ventana = (x: number, z: number, ry: number, v: number, chica: boolean) => {
      const lw = chica ? 0.34 : 0.46, lh = chica ? 0.36 : 0.5;
      marco(b, { x, y: 0, z, ry }, lw, v - lh / 2, v + lh / 2, cm, { jamba: 0.07, dintel: 0.09, alfeizar: 0.06, capa, vuelo: 0.04, chico: true });
      const s = Math.sin(ry), c = Math.cos(ry);
      ventanaDeCasa(b, null, { x: x + s * 0.1, y: v, z: z + c * 0.1, ry }, lw, lh, { chica: true, cortina: az.si(0.5) ? az.de(["#efe3ca", "#d9b48a", "#b7c0b0"]) : null, postigo: !chica && az.si(0.4) });
    };
    ventana(lado * w * 0.22, zf, 0, alta, false);
    ventana(w / 2, az.entre(-0.2, 0.2) * d, Math.PI / 2, alta, true);
    ventana(-w / 2, az.entre(-0.2, 0.2) * d, -Math.PI / 2, alta, true);
    ventana(az.entre(-0.2, 0.2) * w, -zf, Math.PI, alta, true);
    // la sombra sobre la puerta
    if (az.si(0.4)) {
      const tela = az.de(TOLDOS);
      b.con("lana").box(1.3, 0.025, 0.78, tela, { x: px, y: 1.92, z: zf + 0.42, rx: 0.26 });
      for (const s of [-1, 1]) b.con("viga").cyl(0.022, 0.026, 1.82, "#8a6640", { x: px + s * 0.6, y: 0.91, z: zf + 0.78 }, 5);
    }
    // lo que hay junto a la puerta
    const bx = lado * w * 0.2;
    az.de([
      () => vasija(b, "tinaja", { x: bx, z: zf + 0.27, sx: 0.8, sy: 0.8, sz: 0.8 }, { suerte: az() }),
      () => { vasija(b, "cantaro", { x: bx - 0.18, z: zf + 0.22 }, { suerte: az() }); vasija(b, "anfora", { x: bx + 0.2, z: zf + 0.2, sx: 0.85, sy: 0.85, sz: 0.85 }, { suerte: az() }); },
      () => lena(b, { x: bx, z: zf + 0.24 }, { filas: [4, 3, 2], largo: 0.6, r: 0.055 }),
      () => maceta(b, { x: bx, z: zf + 0.24 }),
      () => cesta(b, { x: bx, z: zf + 0.26 }, az.de(["higos", "granadas", "nada"] as const)),
    ])();
    // y arriba, en el terrado
    const y = h + 0.035;
    if (az.si(0.5)) tapeteEnPretil(b, { x: w / 2 + 0.07, y: h + 0.28, z: az.entre(-0.18, 0.18) * d, ry: Math.PI / 2 }, { ancho: 0.8, cae: 0.62, lomo: 0.27, capa: az.de(["tapiz", "cobertor", "alfombraB"] as const) });
    az.de([
      () => { tapete(b, { x: -w * 0.14, y, z: 0, ry: az() }, 1.1, 0.7, az.de(["cobertor", "alfombraB"] as const)); vasija(b, "jarra", { x: w * 0.22, y, z: d * 0.18 }, { suerte: az() }); },
      () => { vasija(b, "tinaja", { x: -w * 0.24, y, z: -d * 0.2, sx: 0.8, sy: 0.8, sz: 0.8 }, { suerte: az() }); cesta(b, { x: w * 0.14, y, z: d * 0.12 }, "higos"); },
      () => { b.con("paja").box(1.05, 0.02, 0.72, "#c9ab6c", { x: 0, y: y + 0.01, z: -d * 0.08, ry: az.entre(-0.2, 0.2) }).con(null); maceta(b, { x: w * 0.27, y, z: d * 0.24 }); },
      () => maceta(b, { x: -w * 0.26, y, z: d * 0.24 }),
    ])();
    if (az.si(0.3)) escaleraDeMano(b, { x: -w / 2 + 0.02, z: -d * 0.24, ry: -Math.PI / 2 }, h + 0.6);
    b.con(null);
  });
}
