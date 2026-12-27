/**
 * Las piezas del ajedrez en 3D y sus colecciones (shared/mesa/colecciones.ts), como los diseños de Luis: las lisas de siempre, las
 * labradas en ocho caras (en piedra, bronce y vidrio) y las talladas del reino de Israel. Ningún rey lleva cruz: su remate
 * es una llama, un abanico o su corona. Una casilla mide 1.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh, SphereGeometry, type Material } from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ARTE3D, type Materiales } from "./materiales";
import { anillo, bola, fuste, junta, mueve, oscurece, reparte, torno, type Perfil } from "./geometria";

export type Forma = "lisa" | "labrada" | "tallada";
/** `cuerpo` y, si lleva, su `herraje` de otro metal o su `corazon` (dentro del vidrio). */
type Partes = { cuerpo: BufferGeometry; herraje?: BufferGeometry; corazon?: BufferGeometry };
export type Bando = { cuerpo: Material; herraje: Material };
export type Juego = { forma: Forma; claras: Bando; oscuras: Bando; tablero: { clara: Material; oscura: Material; marco: Material; filete: Material }; letras: string };

const [P, N, B, R, Q, K] = [1, 2, 3, 4, 5, 6];

// ---------------------------------------------------------------- las lisas
const PIE: Perfil = [[0, 0], [0.33, 0], [0.348, 0.012], [0.352, 0.045], [0.34, 0.08], [0.3, 0.115]];
const pie = (k: number, ...mas: Perfil): Perfil => [...PIE.map(([r, y]): [number, number] => [r * k, y]), ...mas];
/** El capullo del alfil, abierto por delante en dos hojas. */
function capullo(p: Perfil, lados: number, abre: number): BufferGeometry[] {
  const hoja = (an: number) => anillo([...p, [0, p[p.length - 1][1]], [0, p[0][1]]], lados, an + abre, Math.PI - 2 * abre);
  return [hoja(-Math.PI / 2 + Math.PI / 2), hoja(Math.PI), oscurece(torno(p.map(([r, y]): [number, number] => [r * 0.72, y]), 20), 0.32)];
}
function lisas(): Record<number, Partes> {
  const almenas = Array.from({ length: 6 }, (_, i) => anillo([[0.205, 0.78], [0.305, 0.78], [0.31, 0.93], [0.3, 0.945], [0.215, 0.945], [0.205, 0.93]], 6, (i / 6) * Math.PI * 2 + 0.12, Math.PI / 3 - 0.24));
  const perlas = Array.from({ length: 10 }, (_, i) => mueve(new SphereGeometry(0.043, 12, 9), Math.sin((i / 10) * Math.PI * 2) * 0.218, 1.045, Math.cos((i / 10) * Math.PI * 2) * 0.218));
  return {
    [P]: { cuerpo: junta(torno(pie(0.84, [0.22, 0.2], [0.165, 0.33], [0.128, 0.46], [0.118, 0.52], [0.12, 0.55])), bola(0.168, 0.665, 32)) },
    [R]: { cuerpo: junta(torno(pie(0.98, [0.262, 0.2], [0.236, 0.36], [0.226, 0.54], [0.24, 0.6], [0.295, 0.69], [0.306, 0.72], [0.306, 0.785], [0.2, 0.79], [0, 0.79])), ...almenas) },
    [B]: { cuerpo: junta(torno(pie(0.96, [0.21, 0.19], [0.158, 0.33], [0.128, 0.47], [0.122, 0.55], [0.185, 0.585], [0.19, 0.61], [0.12, 0.64], [0.1, 0.66])), ...capullo([[0.1, 0.655], [0.165, 0.73], [0.197, 0.82], [0.19, 0.9], [0.148, 1.0], [0.085, 1.09], [0.02, 1.15]], 18, 0.2)) },
    [Q]: { cuerpo: junta(torno(pie(1.03, [0.24, 0.2], [0.186, 0.38], [0.156, 0.6], [0.15, 0.76], [0.205, 0.795], [0.21, 0.82], [0.155, 0.85], [0.165, 0.9], [0.235, 1.01], [0.243, 1.035], [0.19, 1.03], [0, 1.0])), ...perlas, bola(0.075, 1.07, 18)) },
    [K]: { cuerpo: junta(torno(pie(1.07, [0.255, 0.21], [0.2, 0.4], [0.17, 0.62], [0.162, 0.8], [0.222, 0.835], [0.228, 0.865], [0.168, 0.895], [0.178, 0.95], [0.252, 1.1], [0.258, 1.125], [0.24, 1.15], [0.05, 1.185])), torno([[0.03, 1.17], [0.055, 1.2], [0.07, 1.245], [0.055, 1.3], [0.022, 1.375], [0, 1.41]], 24)) },
  };
}

// ---------------------------------------------------------------- las labradas en ocho caras
const zocalo = (k: number): Perfil => [[0, 0], [0.345 * k, 0], [0.345 * k, 0.075], [0.325 * k, 0.095], [0.325 * k, 0.125], [0.305 * k, 0.15], [0.29 * k, 0.17]];
const pua = (ancho: number, alto: number, hondo: number, punta: number): BufferGeometry => {
  // un prisma con la punta en cuña (los rayos de la corona)
  const w = ancho / 2, d = hondo / 2, a = alto - punta;
  const v = [[-w * 0.72, 0, -d], [w * 0.72, 0, -d], [w * 0.72, 0, d], [-w * 0.72, 0, d], [-w, a, -d], [w, a, -d], [w, a, d], [-w, a, d], [0, alto, 0]];
  const c = [[0, 5, 1], [0, 4, 5], [1, 6, 2], [1, 5, 6], [2, 7, 3], [2, 6, 7], [3, 4, 0], [3, 7, 4], [4, 8, 5], [5, 8, 6], [6, 8, 7], [7, 8, 4]];
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(c.flat().flatMap((i) => v[i])), 3));
  g.computeVertexNormals();
  return g;
};
function labradas(): Record<number, Partes> {
  const abanico = [-2, -1, 0, 1, 2].map((i) => {
    const g = pua(0.105, 0.33 - Math.abs(i) * 0.045, 0.1, 0.06);
    g.rotateZ(-i * 0.3);
    return mueve(g, i * 0.047, 1.1 - Math.abs(i) * 0.004, 0);
  });
  const petalos = Array.from({ length: 8 }, (_, i) => {
    const g = pua(0.142, 0.235, 0.05, 0.1);
    g.rotateX(0.36);
    g.translate(0, 0.985, 0.135);
    g.rotateY((i / 8) * Math.PI * 2);
    return g;
  });
  const almenas = Array.from({ length: 8 }, (_, i) => anillo([[0.19, 0.83], [0.288, 0.83], [0.288, 0.96], [0.19, 0.96]], 1, (i / 8) * Math.PI * 2 + 0.17, Math.PI / 4 - 0.34));
  return {
    [P]: {
      cuerpo: junta(torno(zocalo(0.86), 8), fuste([[0.245, 0.17], [0.19, 0.28], [0.15, 0.4], [0.132, 0.47]], [0.2, 0.44], { hondo: 0.022 }), torno([[0.13, 0.47], [0.172, 0.49], [0.172, 0.525], [0.11, 0.545]], 8), bola(0.165, 0.675, 32)),
      corazon: junta(torno([[0, 0.1], [0.085, 0.1], [0.06, 0.4], [0.05, 0.62], [0.03, 0.7], [0, 0.72]], 20)),
      herraje: torno([[0.29, 0.006], [0.305, 0.006], [0.305, 0.05], [0.29, 0.05]], 8),
    },
    [R]: {
      cuerpo: junta(torno(zocalo(1), 8), fuste([[0.285, 0.17], [0.258, 0.3], [0.242, 0.5], [0.238, 0.64]], [0.27, 0.6], { ancho: 0.4, hondo: 0.04, cada: 2 }), torno([[0.238, 0.64], [0.288, 0.72], [0.288, 0.835], [0.19, 0.835], [0.19, 0.78], [0, 0.78]], 8), ...almenas),
      corazon: torno([[0, 0.1], [0.13, 0.1], [0.1, 0.4], [0.1, 0.77], [0, 0.775]], 20),
      herraje: torno([[0.33, 0.006], [0.356, 0.006], [0.356, 0.05], [0.33, 0.05]], 8),
    },
    [B]: {
      cuerpo: junta(torno(zocalo(0.95), 8), fuste([[0.265, 0.17], [0.2, 0.3], [0.155, 0.46], [0.14, 0.58]], [0.21, 0.54], { hondo: 0.026 }), torno([[0.14, 0.58], [0.19, 0.6], [0.19, 0.64], [0.11, 0.66]], 8), ...capullo([[0.105, 0.655], [0.17, 0.76], [0.196, 0.85], [0.185, 0.93], [0.12, 1.06], [0.045, 1.17]], 4, 0.16)),
      corazon: torno([[0, 0.1], [0.1, 0.1], [0.07, 0.4], [0.06, 0.7], [0.05, 0.85], [0.015, 1.02], [0, 1.04]], 20),
      herraje: torno([[0.315, 0.006], [0.338, 0.006], [0.338, 0.05], [0.315, 0.05]], 8),
    },
    [Q]: {
      cuerpo: junta(torno(zocalo(1.03), 8), fuste([[0.29, 0.17], [0.222, 0.32], [0.18, 0.54], [0.166, 0.74], [0.172, 0.82]], [0.23, 0.78]), torno([[0.172, 0.82], [0.218, 0.865], [0.218, 0.915], [0.15, 0.94], [0.15, 1.0], [0, 1.0]], 8), ...petalos, mueve(pua(0.1, 0.17, 0.1, 0.09), 0, 1.0, 0)),
      corazon: torno([[0, 0.1], [0.115, 0.1], [0.082, 0.5], [0.082, 0.95], [0, 1.0]], 20),
      herraje: junta(torno([[0.34, 0.006], [0.366, 0.006], [0.366, 0.05], [0.34, 0.05]], 8), torno([[0.2, 0.868], [0.228, 0.868], [0.228, 0.912], [0.2, 0.912]], 8)),
    },
    [K]: {
      cuerpo: junta(torno(zocalo(1.08), 8), fuste([[0.305, 0.17], [0.238, 0.34], [0.196, 0.56], [0.18, 0.78], [0.186, 0.88]], [0.24, 0.84]), torno([[0.186, 0.88], [0.262, 0.99], [0.262, 1.035], [0.2, 1.075], [0.14, 1.085], [0.14, 1.125], [0, 1.125]], 8), ...abanico),
      corazon: torno([[0, 0.1], [0.125, 0.1], [0.09, 0.5], [0.09, 1.0], [0, 1.05]], 20),
      herraje: junta(torno([[0.356, 0.006], [0.384, 0.006], [0.384, 0.05], [0.356, 0.05]], 8), torno([[0.24, 0.992], [0.272, 0.992], [0.272, 1.033], [0.24, 1.033]], 8)),
    },
  };
}

// ---------------------------------------------------------------- las talladas (los dos caballos y el reino de Israel)
type Tallada = { nombre: string; vertices: number; indices: number; escala: [number, number, number, number]; en: number[] };
let bulto: Promise<Map<string, BufferGeometry>> | null = null;
/** Se bajan una sola vez, en un archivo apretado (empaca-ajedrez.py): posiciones, luz y sombra de cada figura. */
function talladas(): Promise<Map<string, BufferGeometry>> {
  bulto ??= (async () => {
    const [lista, datos] = await Promise.all([fetch(`${ARTE3D}ajedrez.json`).then((r) => r.json() as Promise<Tallada[]>), fetch(`${ARTE3D}ajedrez.bin`).then((r) => r.arrayBuffer()), MeshoptDecoder.ready]);
    const m = new Map<string, BufferGeometry>();
    for (const t of lista) {
      const [a, b, c, d] = t.en;
      const v = new Uint8Array(t.vertices * 12), ix = new Uint8Array(t.indices * 4);
      MeshoptDecoder.decodeVertexBuffer(v, t.vertices, 12, new Uint8Array(datos, a, b));
      MeshoptDecoder.decodeIndexBuffer(ix, t.indices, 4, new Uint8Array(datos, c, d));
      const pos = new Float32Array(t.vertices * 3), nor = new Float32Array(t.vertices * 3), col = new Float32Array(t.vertices * 3);
      const q = new Uint16Array(v.buffer), o = new Int8Array(v.buffer);
      for (let i = 0; i < t.vertices; i++)
        for (let k = 0; k < 3; k++) {
          pos[i * 3 + k] = t.escala[k] + (q[i * 6 + k] / 65535) * t.escala[3];
          nor[i * 3 + k] = o[i * 12 + 8 + k] / 127;
          col[i * 3 + k] = v[i * 12 + 6] / 255;
        }
      const g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(pos, 3));
      g.setAttribute("normal", new BufferAttribute(nor, 3));
      g.setAttribute("color", new BufferAttribute(col, 3));
      g.setIndex(new BufferAttribute(new Uint32Array(ix.buffer), 1));
      m.set(t.nombre, g);
    }
    return m;
  })().catch((e) => {
    bulto = null;
    throw e;
  });
  return bulto;
}

/** Las seis formas de una colección, con su foto ya repartida. */
export async function formasDe(forma: Forma): Promise<Record<number, Partes>> {
  const t = await talladas();
  if (forma === "tallada") {
    const de = (n: string) => ({ cuerpo: reparte(t.get(n)!.clone(), 1.3, { veta: "y" }) });
    return { [P]: de("peon"), [N]: de("caballo"), [B]: de("alfil"), [R]: de("torre"), [Q]: de("reina"), [K]: de("rey") };
  }
  const f = forma === "lisa" ? lisas() : labradas();
  f[N] = forma === "lisa" ? { cuerpo: t.get("liso")!.clone() } : { cuerpo: t.get("faceta")!.clone(), corazon: torno([[0, 0.1], [0.12, 0.1], [0.09, 0.3], [0.1, 0.5], [0, 0.62]], 20), herraje: f[R].herraje };
  for (const k of Object.keys(f)) f[Number(k)].cuerpo = reparte(f[Number(k)].cuerpo, forma === "labrada" ? 1.6 : 1.4, { dx: Number(k) * 0.17, dy: Number(k) * 0.31 });
  return f;
}

/** Los materiales de cada colección y su tablero. */
export function juegoDe(id: string, m: Materiales): Juego {
  const s = { sombras: true };
  const metal = m.metal("#b08a5a", { pulido: 0.74 });
  const mesa = (clara: Material, oscura: Material, marco: Material, filete: Material = metal, letras = "#d9b483") => ({ tablero: { clara, oscura, marco, filete }, letras });
  if (id === "piedra")
    return {
      forma: "labrada", claras: { cuerpo: m.de("travertino", { tinte: "#f1e4d0", pulido: 0.42, relieve: 0.7, ...s }), herraje: metal }, oscuras: { cuerpo: m.de("basalto", { tinte: "#b9b3ad", pulido: 0.5, relieve: 0.5, ...s }), herraje: metal },
      ...mesa(m.de("caliza", { tinte: "#ecdcc4", pulido: 0.5, relieve: 0.35 }), m.de("basalto", { tinte: "#d8d2cb", pulido: 0.6, relieve: 0.3 }), m.de("travertino", { tinte: "#cbb596", pulido: 0.35 })),
    };
  if (id === "bronce")
    return {
      forma: "labrada", claras: { cuerpo: m.metal("#c9c1b4", { pulido: 0.7, ...s }), herraje: m.metal("#8d7657", { pulido: 0.72 }) }, oscuras: { cuerpo: m.metal("#4b4642", { pulido: 0.66, ...s }), herraje: m.metal("#8d7657", { pulido: 0.72 }) },
      ...mesa(m.de("nogal", { tinte: "#e7c7a4", pulido: 0.45, relieve: 0.3 }), m.de("basalto", { tinte: "#c9c3bc", pulido: 0.45, relieve: 0.3 }), m.metal("#6a5a4b", { pulido: 0.62 }), m.metal("#a98f6c")),
    };
  if (id === "vidrio")
    return {
      forma: "labrada", claras: { cuerpo: m.vidrio("#f4f7f8", 0.16), herraje: m.metal("#c79f70", { pulido: 0.78 }) }, oscuras: { cuerpo: m.vidrio("#3a4552", 0.5), herraje: m.metal("#7f6a55", { pulido: 0.74 }) },
      ...mesa(m.de("marmol", { tinte: "#e9e6df", pulido: 0.78, relieve: 0.05 }), m.de("pizarra", { tinte: "#b4b8c0", pulido: 0.8, relieve: 0.05 }), m.metal("#9b7f5d", { pulido: 0.7 }), m.metal("#c79f70")),
    };
  if (id === "oro")
    return {
      forma: "lisa", claras: { cuerpo: m.metal("#dfae5a", { pulido: 0.8, ...s }), herraje: metal }, oscuras: { cuerpo: m.liso("#15130f", { pulido: 0.82, barniz: 1, ...s }), herraje: metal },
      ...mesa(m.de("marmol", { tinte: "#fbf4e6", pulido: 0.75, relieve: 0.05 }), m.de("pizarra", { tinte: "#8a8580", pulido: 0.8, relieve: 0.05 }), m.de("cedro", { tinte: "#c99a86", pulido: 0.55, barniz: 0.4 }), m.metal("#dfae5a", { pulido: 0.78 }), "#e8c583"),
    };
  if (id === "reino")
    return {
      forma: "tallada", claras: { cuerpo: m.de("roble", { tinte: "#e0b273", pulido: 0.55, relieve: 0.25, barniz: 0.35, ...s }), herraje: metal }, oscuras: { cuerpo: m.de("nogal", { tinte: "#8d6a58", pulido: 0.55, relieve: 0.25, barniz: 0.35, ...s }), herraje: metal },
      ...mesa(m.de("roble", { tinte: "#e9c48f", pulido: 0.5, relieve: 0.25, barniz: 0.25 }), m.de("nogal", { tinte: "#b98d6c", pulido: 0.5, relieve: 0.25, barniz: 0.25 }), m.de("cedro", { tinte: "#d6a795", pulido: 0.5, barniz: 0.35 })),
    };
  return {
    forma: "lisa", claras: { cuerpo: m.liso("#d8cbb4", { pulido: 0.5, barniz: 0.2, ...s }), herraje: metal }, oscuras: { cuerpo: m.liso("#1d1916", { pulido: 0.66, barniz: 0.5, ...s }), herraje: metal },
    ...mesa(m.de("caliza", { tinte: "#e6ddd0", pulido: 0.45, relieve: 0.35 }), m.de("basalto", { tinte: "#d2ccc6", pulido: 0.55, relieve: 0.3 }), m.de("caliza", { tinte: "#b9ab9a", pulido: 0.38, relieve: 0.4 })),
  };
}

/** Una pieza lista para el tablero: `v` como en el juego (1 a 6; las oscuras en negativo). */
export function armaPieza(v: number, j: Juego, f: Record<number, Partes>): Group {
  const k = Math.abs(v), bando = v > 0 ? j.claras : j.oscuras, p = f[k];
  const g = new Group();
  const pon = (geo: BufferGeometry | undefined, m: Material, sombra = true) => {
    if (!geo) return;
    const x = new Mesh(geo, m);
    x.castShadow = sombra;
    x.receiveShadow = !m.transparent;
    g.add(x);
  };
  const vidrio = bando.cuerpo.transparent;
  if (vidrio) pon(p.corazon, bando.herraje);
  pon(p.cuerpo, bando.cuerpo);
  pon(p.herraje, bando.herraje, false);
  // todas de cara a quien juega (así se distinguen el rey, la dama y el alfil); los caballos, de perfil y un poco vueltos
  if (k === N) g.rotation.y = v > 0 ? 0.42 : Math.PI - 0.42;
  return g;
}
