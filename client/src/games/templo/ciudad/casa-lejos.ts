/**
 * Las casas de lejos: las de los barrios donde no estás, las del resto de la ciudad y las que se ven desde el templo. Con los
 * mismos muros y colores que las de cerca (casas3d.ts), pero con muy pocos triángulos.
 */
import * as THREE from "three";
import { GeoBuilder } from "../three/builder";
import { dadoDe } from "./muros-casa";

const tono = (color: THREE.ColorRepresentation, k: number) => new THREE.Color(color).multiplyScalar(k);

/** Los colores del adobe y de la piedra de las casas. */
export const ADOBES = ["#d2ab78", "#cba173", "#d9b789", "#cea87c", "#dcc09a"];
export const PIEDRAS = ["#cbb28e", "#c3a885", "#d0ba98", "#c6aa88"];
/** El barro apisonado de los terrados. */
export const TERRADOS = ["#c9a878", "#c4a272", "#cfb084", "#bf9c6e"];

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
