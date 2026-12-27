/**
 * Las antorchas de la ciudad (pedido de Luis: que al caer la noche la ciudad esté alumbrada). Cada antorcha es un
 * poste de madera con su tazón de bronce: los postes van en una sola malla; las llamas y su resplandor (three/llamas.ts),
 * en otra, y cada una deja un círculo de luz cálida en el piso.
 * Las más cercanas a la cámara alumbran de verdad lo que tienen alrededor (el pozo, los puestos, los muros, la gente) con la
 * luz de los fuegos (three/luces.ts). De día se apagan y no gastan nada.
 */
import * as THREE from "three";
import { GeoBuilder, meshPair } from "../three/builder";
import { Llamas, antorcha } from "../three/llamas";
import { titila, type Fuego } from "../three/luces";
import { poner } from "./piezas";
import { AREA_RECT, CALLES_DE_AREA, ESCUELA, PALACIO, PLAZA, alturaCiudad, caminable, obstaculosFijos, rectsDeSiervos } from "./plano";
import { CALLE_SIERVOS } from "@shared/personajes";
import type { Rect } from "../layout";

const ALTO = 2.05;
/** Cuántas antorchas se tienen a mano para alumbrar (ponerFuegos elige las que caben, las más cercanas). */
const A_MANO = 20;

/** Dónde van las antorchas: el borde de la plaza, las calles de los barrios y los caminos entre ellos. */
export function lugaresAntorchas(): THREE.Vector3[] {
  const fijos = obstaculosFijos();
  fijos.rects.push(...rectsDeSiervos());
  const lejosDe = (x: number, z: number, r: Rect, pad: number) => x < r[0] - pad || x > r[2] + pad || z < r[1] - pad || z > r[3] + pad;
  const puntos: [number, number][] = [];
  const pon = (x: number, z: number) => {
    if (!caminable(x, z)) return;
    if (!fijos.rects.every((r) => lejosDe(x, z, r, 0.7))) return;
    if (!fijos.circles.every(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) > cr + 0.8)) return;
    if (puntos.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 10)) return;
    puntos.push([x, z]);
  };
  // la plaza: su borde, cada seis metros (dejando libre la puerta y la escalinata)
  const [px0, pz0, px1, pz1] = PLAZA;
  for (let x = px0 + 4; x <= px1 - 2; x += 6) {
    pon(x, pz0 + 0.7);
    pon(x, pz1 - 0.7);
  }
  for (const z of [-9, 9]) pon(px1 - 1.4, z);
  // dentro de la plaza: alrededor del pozo, el camino a la puerta y el púlpito
  for (const [x, z] of [[52.6, 3.2], [59.4, 3.2], [56, -0.4], [48, 0], [64, 0], [69, 2.4], [69, -2.4], [54.6, -8.6], [61.4, -8.6], [46.5, -5.5], [46.5, 5.5]] as [number, number][]) pon(x, z);
  // al pie de la escalinata del templo y a las puertas de los edificios
  for (const [x, z] of [[44.4, 3.5], [44.4, -3.5], [43.0, 5.4], [43.0, 10.6], [41.8, -10.2], [41.8, -5.8], [14.6, -21.0], [19.4, -21.0]] as [number, number][]) pon(x, z);
  // las calles de cada barrio: una de cada lado, cada dos casas, en zigzag
  for (const [x0, z0] of AREA_RECT)
    for (const [a, b] of CALLES_DE_AREA)
      for (let k = 0; k <= 10; k += 2) {
        // en la raya entre dos parcelas: el huertito y las ovejas de cada casa quedan a los lados (casas3d.ts)
        pon(x0 + k * 3.6 - 0.14, z0 + a + 0.3);
        pon(x0 + k * 3.6 + 3.74, z0 + b - 0.3);
      }
  // la calle de los siervos de Dios: a los dos lados, en zigzag
  for (let x = CALLE_SIERVOS.x0 + 1.5; x <= CALLE_SIERVOS.x1 - 1; x += 6) {
    pon(x, CALLE_SIERVOS.z - CALLE_SIERVOS.ancho / 2 + 0.35);
    pon(x + 3, CALLE_SIERVOS.z + CALLE_SIERVOS.ancho / 2 - 0.35);
  }
  // los caminos entre la plaza y los barrios, y el camino del poniente (al pie del monte)
  for (let x = 41; x <= 73; x += 7) {
    pon(x, 15);
    pon(x, -15);
  }
  for (let z = -68; z <= 68; z += 7) pon(35.8, z);
  // alrededor del palacio y de la escuela de los profetas
  for (let x = PALACIO[0]; x <= PALACIO[2]; x += 6.5) {
    pon(x, PALACIO[3] + 2.6);
    pon(x, ESCUELA[1] - 2.6);
  }
  for (let x = 1; x <= 31; x += 7.5) {
    pon(x, 37.2);
    pon(x, -37.2);
    pon(x, 17.6);
    pon(x, -19.4);
  }
  return puntos.map(([x, z]) => new THREE.Vector3(x, alturaCiudad(x, z), z));
}

function texturaPiso(): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,170,90,0.75)");
  gr.addColorStop(0.45, "rgba(255,130,60,0.28)");
  gr.addColorStop(1, "rgba(255,110,40,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export class Antorchas {
  readonly group = new THREE.Group();
  readonly lugares: THREE.Vector3[];
  private llamas: Llamas;
  private piso: THREE.Mesh;
  private pisoMat: THREE.MeshBasicMaterial;
  /** Las antorchas cercanas a la cámara, para `ponerFuegos` (vacío de día). */
  fuegos: Fuego[] = [];
  private todas: Fuego[];
  private t = 0;
  private cada = 0;
  private prendidas = false;
  private recursos: { dispose: () => void }[] = [];

  constructor(lugares: THREE.Vector3[]) {
    this.lugares = lugares;
    this.todas = lugares.map((p) => ({ x: p.x, y: p.y + ALTO + 0.45, z: p.z, fuerza: 0, alcance: 8.5 }));
    // los postes: la basa de piedra, la vara de madera, el aro y el tazón de bronce con sus carbones
    const m = new GeoBuilder();
    for (const p of lugares)
      poner(m, { x: p.x, y: p.y, z: p.z }, (b) => {
        b.con("sillar").lathe([[0.21, 0], [0.2, 0.1], [0.15, 0.2], [0.04, 0.22]], "#cdb992", {}, 7);
        b.con("viga").cyl(0.042, 0.056, ALTO - 0.16, "#8a6640", { y: (ALTO - 0.16) / 2 + 0.16 }, 6, true);
        b.con("metal").lathe([[0.062, -0.07], [0.05, 0.01], [0.15, 0.07], [0.2, 0.18], [0.17, 0.185], [0.15, 0.13]], "#a8743f", { y: ALTO - 0.02 }, 9);
        b.con("liso").add(new THREE.CircleGeometry(0.16, 7), "#2a1a10", { y: ALTO + 0.12, rx: -Math.PI / 2 });
      }, { cantos: 0, clave: "antorcha" });
    for (const q of m.zonas(36)) {
      const postes = meshPair(q, undefined, false);
      this.group.add(postes);
      postes.traverse((o) => this.recursos.push((o as THREE.Mesh).geometry ?? { dispose: () => undefined }));
    }

    this.llamas = new Llamas(lugares.length * 5);
    lugares.forEach((p, i) => antorcha(this.llamas, { x: p.x, y: p.y + ALTO + 0.12, z: p.z }, 0.16, 0.6, (i * 1.37) % 6.28));
    this.llamas.listo();
    this.llamas.nivel(0);
    this.group.add(this.llamas.malla);
    this.recursos.push(this.llamas);

    // el círculo de luz en el piso de cada antorcha (una sola malla)
    const pisoGeo = new THREE.BufferGeometry(), pp: number[] = [], pu: number[] = [], pi: number[] = [];
    lugares.forEach((p, i) => {
      for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
        pp.push(p.x + (u - 0.5) * 5.2, p.y + 0.045, p.z - (v - 0.5) * 5.2);
        pu.push(u, v);
      }
      pi.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    pisoGeo.setAttribute("position", new THREE.Float32BufferAttribute(pp, 3));
    pisoGeo.setAttribute("uv", new THREE.Float32BufferAttribute(pu, 2));
    pisoGeo.setIndex(pi);
    const tex = texturaPiso();
    this.pisoMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -20 });
    this.piso = new THREE.Mesh(pisoGeo, this.pisoMat);
    this.piso.renderOrder = 2;
    this.group.add(this.piso);
    this.recursos.push(pisoGeo, tex, this.pisoMat);

    this.piso.visible = false;
  }

  /** `nivel`: 0 de día, 1 de noche cerrada. */
  update(dt: number, nivel: number, camX: number, camZ: number) {
    this.t += dt;
    this.llamas.nivel(nivel);
    this.pisoMat.opacity = nivel * 0.34;
    const prender = nivel > 0.01;
    if (prender !== this.prendidas) {
      this.prendidas = prender;
      this.piso.visible = prender;
      this.fuegos = [];
      this.cada = 0;
    }
    if (!prender) return;
    // cada tanto se eligen las más cercanas a la cámara (la distancia ya las trae apagadas de a poco: ponerFuegos)
    this.cada -= dt;
    if (this.cada <= 0) {
      this.cada = 0.4;
      const lejos = (f: Fuego) => (f.x - camX) ** 2 + (f.z - camZ) ** 2;
      this.fuegos = this.todas.filter((f) => lejos(f) < 1000).sort((a, b) => lejos(a) - lejos(b)).slice(0, A_MANO);
    }
    for (const f of this.fuegos) f.fuerza = 1.25 * nivel * titila(this.t, f.x + f.z);
  }

  dispose() {
    for (const r of this.recursos) r.dispose();
    this.group.removeFromParent();
  }
}
