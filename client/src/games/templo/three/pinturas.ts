/**
 * Las pinturas de los materiales (docs/guia-visual.md, sección 3; docs/arte-de-los-juegos.md): la piedra labrada, el adobe con
 * paja, el cedro, el barro del torno, la lana, la estera… Cada material es una imagen pintada que se repite sin costura. Todas
 * van en UNA sola textura por capas: una casa con piedra, madera y barro se sigue dibujando de una vez, cada cara con su capa.
 *
 * - La imagen no trae el color, sino cómo cambia alrededor de su medio (gris medio = igual). El color lo pone cada cara, como
 *   siempre: la misma piedra sirve para el muro dorado y para el palacio claro.
 * - Cada pieza se envuelve en sus propias medidas (en metros): la veta de la madera sigue el largo de la tabla, las rayas del
 *   torno dan la vuelta al cántaro y dos piedras vecinas nunca muestran el mismo pedazo.
 * - Mientras bajan (o si no hay conexión) la capa es gris medio: todo se ve liso, como antes.
 */
import * as THREE from "three";
import { compartido } from "./dibujantes";

/** Nunca se pisa un archivo publicado: si cambia una pintura, va en una carpeta nueva (docs/arte-de-los-juegos.md). */
const ARCHIVO = "/arte-juegos/v1/jerusalen/materiales-2.webp";
const ARCHIVO_CHICO = "/arte-juegos/v1/jerusalen/materiales-2-256.webp";

type Material = {
  /** Cuántos metros cubre la imagen (a lo ancho y a lo alto). */
  m: [number, number];
  /** Cuánto sale el relieve, en metros, de lo más oscuro a lo más claro. */
  relieve: number;
  /** Cuánto se nota la pintura sobre el color de la pieza (0 a 1; por defecto 0,6). */
  fuerza?: number;
  /** El brillo del sol sobre el material (0 mate) y qué tan cerrado es. */
  brillo?: number;
  cerrado?: number;
  /** La veta corre a lo ancho de la imagen: en cada pieza va por su lado más largo. */
  veta?: boolean;
  /** Se usa entera, una sola vez (un tapete), no repetida. */
  entera?: boolean;
};

/** Las capas, en el orden de la textura. La 0 es lisa. */
export const MATERIALES = {
  liso: { m: [1, 1], relieve: 0 },
  sillar: { m: [0.9, 0.9], relieve: 0.011, fuerza: 0.85, brillo: 0.03, cerrado: 12 },
  campo: { m: [1.7, 1.7], relieve: 0.05, fuerza: 0.6, brillo: 0.03, cerrado: 12 },
  revoque: { m: [2.4, 2.4], relieve: 0.014, fuerza: 0.55 },
  terrado: { m: [2.1, 2.1], relieve: 0.012, fuerza: 0.5 },
  tierra: { m: [2.3, 2.3], relieve: 0.02, fuerza: 0.5 },
  losas: { m: [2.9, 2.9], relieve: 0.032, fuerza: 0.75, brillo: 0.07, cerrado: 22 },
  surco: { m: [1.2, 1.2], relieve: 0.03, fuerza: 0.42 },
  pasto: { m: [2.6, 2.6], relieve: 0.03, fuerza: 0.7 },
  cedro: { m: [0.95, 0.62], relieve: 0.007, fuerza: 0.55, brillo: 0.1, cerrado: 18, veta: true },
  viga: { m: [0.9, 0.5], relieve: 0.012, fuerza: 0.6, brillo: 0.04, cerrado: 12, veta: true },
  corteza: { m: [0.6, 0.8], relieve: 0.03, fuerza: 0.8 },
  barro: { m: [0.55, 0.42], relieve: 0.006, fuerza: 0.55, brillo: 0.1, cerrado: 16 },
  lana: { m: [0.36, 0.36], relieve: 0.006, fuerza: 0.7 },
  paja: { m: [0.5, 0.5], relieve: 0.008, fuerza: 0.8, brillo: 0.05, cerrado: 14 },
  cesta: { m: [0.32, 0.26], relieve: 0.012, fuerza: 0.9, brillo: 0.05, cerrado: 14 },
  metal: { m: [0.24, 0.24], relieve: 0.0016, fuerza: 0.26, brillo: 0.42, cerrado: 26 },
  cabra: { m: [0.6, 0.6], relieve: 0.008, fuerza: 0.8 },
  vellon: { m: [0.24, 0.24], relieve: 0.012, fuerza: 0.6 },
  alfombraA: { m: [1, 1], relieve: 0.005, entera: true },
  alfombraB: { m: [1, 1], relieve: 0.005, entera: true },
  cobertor: { m: [1, 1], relieve: 0.006, entera: true },
  tapiz: { m: [1, 1], relieve: 0.005, entera: true },
  cojin: { m: [1, 1], relieve: 0.006, entera: true },
  // un muro entero de piedras a mano (el de las casas) y la franja labrada de palmeras y flores (1 Reyes 6:29)
  muro: { m: [1.9, 1.9], relieve: 0.028, fuerza: 0.8, brillo: 0.03, cerrado: 12 },
  friso: { m: [1.7, 0.8], relieve: 0.03, fuerza: 0.9, brillo: 0.04, cerrado: 14 },
} as const satisfies Record<string, Material>;
export type Capa = keyof typeof MATERIALES;
export const CAPAS = Object.keys(MATERIALES) as Capa[];
const NUMERO = Object.fromEntries(CAPAS.map((c, i) => [c, i])) as Record<Capa, number>;
export const numeroDeCapa = (c: Capa) => NUMERO[c];
const material = (c: Capa): Material => MATERIALES[c];

/** El color medio de los tejidos con dibujo (se ponen con este color para que salgan como en su pintura). */
export const MEDIO: Partial<Record<Capa, string>> = {
  alfombraA: "#7b4b3c", alfombraB: "#726261", cobertor: "#b8a49b", tapiz: "#ad998b", cojin: "#824335",
};

// ---------------------------------------------------------------- la textura
const LADO_LISO = 1;
const lisa = () => {
  const t = compartido(new THREE.DataArrayTexture(new Uint8Array(LADO_LISO * LADO_LISO * 4 * CAPAS.length).fill(128), LADO_LISO, LADO_LISO, CAPAS.length));
  t.needsUpdate = true;
  return t;
};
/** La textura de todos los materiales: empieza lisa y se cambia cuando bajan las pinturas. */
export const pinturasMateriales = {
  uPinturas: { value: lisa() as THREE.DataArrayTexture },
  /** Por capa: el relieve (m), el brillo, qué tan cerrado es y cuánto se nota la pintura (negativo: con todo su color). */
  uCapas: {
    value: CAPAS.map((c) => {
      const q = material(c);
      return new THREE.Vector4(q.relieve, q.brillo ?? 0, q.cerrado ?? 10, q.entera ? -1 : (q.fuerza ?? 0.6));
    }),
  },
  uPunto: { value: 1 / 512 },
};

let pedido: Promise<boolean> | null = null;
/**
 * Baja las pinturas una sola vez. Falso si no se pudo: se prueba la próxima vez. `lado` es lo que mide cada una: 512 en la
 * computadora, 384 en un teléfono (en esa pantalla se ve igual y ocupa casi la mitad de la memoria) y 256 en uno modesto.
 */
export function pedirPinturas(lado: 256 | 384 | 512): Promise<boolean> {
  if (pedido) return pedido;
  if (typeof document === "undefined") return Promise.resolve(false);
  pedido = (async () => {
    const chicas = lado === 256, origen = chicas ? 256 : 512;
    const lienzo = document.createElement("canvas");
    lienzo.width = lienzo.height = lado;
    const pincel = lienzo.getContext("2d", { willReadFrequently: true });
    if (!pincel) return false;
    // todas las pinturas vienen en una sola tira, una debajo de la otra, en el orden de MATERIALES
    const tira = new Image();
    tira.src = chicas ? ARCHIVO_CHICO : ARCHIVO;
    await tira.decode();
    const datos = new Uint8Array(lado * lado * 4 * CAPAS.length).fill(128);
    for (let i = 1; i < CAPAS.length && (i + 1) * origen <= tira.naturalHeight; i++) {
      pincel.drawImage(tira, 0, i * origen, origen, origen, 0, 0, lado, lado);
      datos.set(pincel.getImageData(0, 0, lado, lado).data, i * lado * lado * 4);
    }
    const t = compartido(new THREE.DataArrayTexture(datos, lado, lado, CAPAS.length));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = chicas ? 2 : lado === 384 ? 4 : 6;
    t.needsUpdate = true;
    pinturasMateriales.uPinturas.value.dispose();
    pinturasMateriales.uPinturas.value = t;
    pinturasMateriales.uPunto.value = 1 / lado;
    return true;
  })().catch(() => {
    pedido = null; // sin conexión: se prueba la próxima vez
    return false;
  });
  return pedido;
}

// ---------------------------------------------------------------- qué material es cada color
/** Los colores del juego y su material: lo que no lo dice a mano toma el del color más parecido. */
const COLORES: Partial<Record<Capa, string[]>> = {
  sillar: ["#e3d5b6", "#efe4c9", "#cdbb95", "#cdbf9f", "#8f8a82", "#b3a487", "#a89a80"],
  revoque: ["#b9a37a", "#d9c49a", "#c9a877"],
  tierra: ["#b79a6a", "#a98f62", "#9a8258"],
  surco: ["#6b5033", "#4e3a22", "#6e5638"],
  cedro: ["#8a5a32", "#7a4a26", "#8f5a30", "#a06a3c", "#9c7244"],
  viga: ["#5e3a1f", "#6b4a2c", "#5e4026", "#6e5236", "#5a3d26", "#6a4a2c", "#4a2f1a"],
  corteza: ["#6e5a43", "#5d4532"],
  barro: ["#b8673a", "#b0643a", "#a85a32", "#c98a5a", "#a86a42", "#c4764a"],
  lana: ["#f5f1e6", "#ddd6c4", "#27468f", "#5b2a6e", "#b3242f", "#ece3cf", "#f0e2c0", "#d8c27a", "#3d6b8f", "#7a2f3a"],
  cesta: ["#c9a96a", "#bfa060"],
  metal: ["#e2b33c", "#b88a1e", "#b8763b", "#7d4a22"],
  cabra: ["#2f2723", "#3a2e25"],
  liso: ["#4f7a37", "#6f9a48", "#5f6f2c", "#5aa7c8", "#4a4440", "#ff7a1a", "#1d1a17", "#2e2418", "#ffffff", "#241c14", "#5b2a5e", "#d95b3a", "#e86fa8"],
};
type Ancla = { capa: Capa; r: number; g: number; b: number; m: number };
const tmp = new THREE.Color();
/** El matiz (sin su fuerza) y la fuerza de un color, como se ven. */
function matiz(c: THREE.Color): Omit<Ancla, "capa"> {
  const r = Math.sqrt(Math.max(0, c.r)), g = Math.sqrt(Math.max(0, c.g)), b = Math.sqrt(Math.max(0, c.b));
  const m = Math.max(r, g, b, 1e-3);
  return { r: r / m, g: g / m, b: b / m, m };
}
let anclas: Ancla[] | null = null;
const yaVistos = new Map<string, Capa>();
/** Dice de qué material es un color exacto (el bronce se parece tanto al cedro que adivinando sale con vetas de madera). */
export function materialDe(color: string, capa: Capa) {
  yaVistos.set(color, capa);
}
const salioDe = new WeakMap<THREE.Color, string>();
/**
 * Un color que salió de otro (la misma piedra, un poco más clara o más oscura) sigue siendo de su material. Sin esto, una de
 * cada veinte piedras claras caía más cerca del lino que del sillar y salía pintada con trama de tela.
 */
export function tonoDe(base: string, color: THREE.Color): THREE.Color {
  salioDe.set(color, base);
  return color;
}
/** El material de un color: el más parecido de la lista (el matiz pesa más que la claridad: una piedra en sombra es piedra). */
export function capaDeColor(color: THREE.ColorRepresentation): Capa {
  const base = typeof color === "object" ? salioDe.get(color as THREE.Color) : undefined;
  if (base) return capaDeColor(base);
  const clave = typeof color === "string" ? color : null;
  if (clave) {
    const ya = yaVistos.get(clave);
    if (ya) return ya;
  }
  anclas ??= (Object.entries(COLORES) as [Capa, string[]][]).flatMap(([capa, l]) => l.map((h) => ({ capa, ...matiz(new THREE.Color(h)) })));
  const q = matiz(tmp.set(color));
  let mejor: Capa = "liso", menos = Infinity;
  for (const a of anclas) {
    const d = (a.r - q.r) ** 2 + (a.g - q.g) ** 2 + (a.b - q.b) ** 2 + 0.3 * (a.m - q.m) ** 2;
    if (d < menos) {
      menos = d;
      mejor = a.capa;
    }
  }
  if (clave) yaVistos.set(clave, mejor);
  return mejor;
}

// ---------------------------------------------------------------- cómo se envuelve cada pieza
/** Un número entre 0 y 1 que depende solo del lugar: cada pieza muestra otro pedazo de su pintura. */
export function suerteDe(x: number, y: number, z: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

type Medidas = { width?: number; height?: number; depth?: number; radius?: number; radiusTop?: number; radiusBottom?: number; tube?: number; points?: THREE.Vector2[]; segments?: number };

/**
 * Las coordenadas de la pintura de una pieza (u, v, capa) en cada una de las `n` esquinas de sus triángulos; `de` dice de qué
 * punto de la figura es cada esquina. `forma` es la figura de three antes de girarla y moverla; `esc`, su escala. Lo torneado
 * (cilindros, cántaros, aros) se envuelve dando la vuelta; lo demás, cara por cara.
 */
export function envolver(forma: THREE.BufferGeometry, n: number, de: (i: number) => number, esc: [number, number, number], capa: Capa, suerte: number): Float32Array {
  const pos = forma.attributes.position, uv = forma.attributes.uv;
  const out = new Float32Array(n * 3);
  const mat = material(capa), num = NUMERO[capa];
  const [mu, mv] = mat.m;
  const p = (forma as unknown as { parameters?: Medidas }).parameters ?? {};
  const du = suerte * 7.13, dv = suerte * 3.77 + 0.31;
  const poner = (i: number, u: number, v: number) => {
    out[i * 3] = u;
    out[i * 3 + 1] = v;
    out[i * 3 + 2] = num;
  };
  const tipo = forma.type;
  const sxz = (esc[0] + esc[2]) / 2;
  // la pintura entera de un tapete: solo en su cara grande; el canto toma el borde
  if (mat.entera && uv) {
    for (let i = 0; i < n; i++) poner(i, uv.getX(de(i)), uv.getY(de(i)));
    return out;
  }
  if (uv && (tipo === "CylinderGeometry" || tipo === "ConeGeometry" || tipo === "LatheGeometry" || tipo === "TorusGeometry" || tipo === "SphereGeometry" || tipo === "CapsuleGeometry")) {
    let vuelta: number, alto: number;
    let largo: number[] | null = null;
    if (tipo === "LatheGeometry" && p.points) {
      largo = [0];
      let rm = 0;
      p.points.forEach((q, k) => {
        rm = Math.max(rm, q.x);
        if (k) largo!.push(largo![k - 1] + Math.hypot((q.x - p.points![k - 1].x) * sxz, (q.y - p.points![k - 1].y) * esc[1]));
      });
      vuelta = 2 * Math.PI * rm * sxz;
      alto = 1;
    } else if (tipo === "TorusGeometry") {
      vuelta = 2 * Math.PI * (p.radius ?? 1) * esc[0];
      alto = 2 * Math.PI * (p.tube ?? 0.1) * esc[1];
    } else if (tipo === "SphereGeometry" || tipo === "CapsuleGeometry") {
      vuelta = 2 * Math.PI * (p.radius ?? 1) * sxz;
      alto = Math.PI * (p.radius ?? 1) * esc[1];
    } else {
      const r = tipo === "ConeGeometry" ? (p.radius ?? 1) * 0.6 : ((p.radiusTop ?? 1) + (p.radiusBottom ?? 1)) / 2;
      vuelta = 2 * Math.PI * r * sxz;
      alto = (p.height ?? 1) * esc[1];
    }
    // la vuelta entera es un número justo de pinturas: así no se nota dónde se junta
    const veces = Math.max(1, Math.round(vuelta / (mat.veta ? mv : mu)));
    for (let t = 0; t < n; t += 3) {
      // las tapas (y lo de arriba de una esfera), de plano
      const tapa = caraAcostada(pos, de(t), de(t + 1), de(t + 2), tipo);
      for (let i = t; i < t + 3; i++) {
        if (tapa) {
          poner(i, (pos.getX(de(i)) * esc[0]) / mu + du, (pos.getZ(de(i)) * esc[2]) / mv + dv);
          continue;
        }
        const a = uv.getX(de(i)) * veces + du;
        const y = uv.getY(de(i));
        const h = largo ? interpolar(largo, y) : y * alto;
        if (mat.veta) poner(i, h / mu + du, a);
        else poner(i, a, h / mv + dv);
      }
    }
    return out;
  }
  // cara por cara: se mira hacia dónde da cada triángulo y se usan las otras dos medidas
  const caja: [number, number, number] | null = tipo === "BoxGeometry" ? [(p.width ?? 1) * esc[0], (p.height ?? 1) * esc[1], (p.depth ?? 1) * esc[2]] : null;
  if (mat.entera && caja) {
    porCaras(pos, n, de, esc, (t, eje) => {
      const a = eje === 0 ? 2 : 0, b = eje === 1 ? 2 : 1;
      for (let i = t; i < t + 3; i++) poner(i, (pos.getComponent(de(i), a) * esc[a]) / caja[a] + 0.5, ((eje === 1 ? -1 : 1) * pos.getComponent(de(i), b) * esc[b]) / caja[b] + 0.5);
    });
    return out;
  }
  porCaras(pos, n, de, esc, (t, eje) => {
    let a: 0 | 1 | 2 = eje === 0 ? 2 : 0, b: 0 | 1 | 2 = eje === 1 ? 2 : 1;
    if (mat.veta && caja && caja[b] > caja[a]) [a, b] = [b, a];
    for (let i = t; i < t + 3; i++) poner(i, (pos.getComponent(de(i), a) * esc[a]) / mu + du + eje * 0.37, (pos.getComponent(de(i), b) * esc[b]) / mv + dv + eje * 0.19);
  });
  return out;
}

/** Cuánto va del perfil torneado en `y` (de 0 a 1, punto por punto). */
function interpolar(largo: number[], y: number) {
  const k = y * (largo.length - 1), i = Math.min(largo.length - 2, Math.floor(k));
  return largo[Math.max(0, i)] + (largo[Math.max(0, i) + 1] - largo[Math.max(0, i)]) * (k - i);
}

type Puntos = THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
function caraAcostada(pos: Puntos, p: number, q: number, r: number, tipo: string) {
  if (tipo === "TorusGeometry" || tipo === "LatheGeometry") return false;
  const e1x = pos.getX(q) - pos.getX(p), e1y = pos.getY(q) - pos.getY(p), e1z = pos.getZ(q) - pos.getZ(p);
  const e2x = pos.getX(r) - pos.getX(p), e2y = pos.getY(r) - pos.getY(p), e2z = pos.getZ(r) - pos.getZ(p);
  const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
  return Math.abs(ny) > (tipo === "SphereGeometry" ? 0.86 : 0.98) * Math.hypot(nx, ny, nz);
}

/** Recorre los triángulos (`n` esquinas; `de` dice qué punto es cada una) y dice el eje (0 x, 1 y, 2 z) hacia donde da cada uno. */
function porCaras(pos: Puntos, n: number, de: (i: number) => number, esc: [number, number, number], ver: (t: number, eje: 0 | 1 | 2) => void) {
  for (let t = 0; t < n; t += 3) {
    const p = de(t), q = de(t + 1), r = de(t + 2);
    const e1x = (pos.getX(q) - pos.getX(p)) * esc[0], e1y = (pos.getY(q) - pos.getY(p)) * esc[1], e1z = (pos.getZ(q) - pos.getZ(p)) * esc[2];
    const e2x = (pos.getX(r) - pos.getX(p)) * esc[0], e2y = (pos.getY(r) - pos.getY(p)) * esc[1], e2z = (pos.getZ(r) - pos.getZ(p)) * esc[2];
    const nx = Math.abs(e1y * e2z - e1z * e2y), ny = Math.abs(e1z * e2x - e1x * e2z), nz = Math.abs(e1x * e2y - e1y * e2x);
    ver(t, ny >= nx * 0.98 && ny >= nz * 0.98 ? 1 : nx > nz ? 0 : 2);
  }
}

/**
 * La pintura de una superficie ya armada (un piso, un muro hecho a mano): por sus medidas, así sigue de una cara a la otra. El
 * material es el que se diga, o el del color de cada triángulo.
 */
export function envolverSuperficie(g: THREE.BufferGeometry, capa?: Capa): Float32Array {
  const pos = g.attributes.position, col = g.attributes.color, n = pos.count;
  const out = new Float32Array(n * 3);
  let cr = -1, cg = -1, cb = -1, deColor: Capa = "liso";
  porCaras(pos, n, (i) => i, [1, 1, 1], (t, eje) => {
    let q = capa;
    if (!q && col) {
      const r = col.getX(t), gg = col.getY(t), b = col.getZ(t);
      if (Math.abs(r - cr) + Math.abs(gg - cg) + Math.abs(b - cb) > 0.004) {
        deColor = capaDeColor(tmp2.setRGB(r, gg, b, THREE.LinearSRGBColorSpace));
        [cr, cg, cb] = [r, gg, b];
      }
      q = deColor;
    }
    const mat = material(q ?? "liso"), num = NUMERO[q ?? "liso"];
    const a = eje === 0 ? 2 : 0, b = eje === 1 ? 2 : 1;
    for (let i = t; i < t + 3; i++) {
      out[i * 3] = pos.getComponent(i, a) / mat.m[0];
      out[i * 3 + 1] = pos.getComponent(i, b) / mat.m[1];
      out[i * 3 + 2] = num;
    }
  });
  return out;
}
const tmp2 = new THREE.Color();
