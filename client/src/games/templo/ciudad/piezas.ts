/**
 * Las piezas con que se arman las casas y sus utensilios (docs/guia-visual.md, sección 7): el cántaro torneado con sus asas, la
 * cesta con su carga, el saco atado, la leña con su corteza, la puerta de tablas con herrajes, el horno de barro, el brocal de
 * piedras, la oveja con su vellón… Cada pieza se arma en sus propias medidas (de pie en el 0, mirando a +z) y `poner` la lleva
 * a su lugar. Aquí no se gasta el azar de la ciudad: lo que cambia de una pieza a otra depende de su `suerte` (0 a 1).
 *
 * En la ciudad hay cientos: lo que se repite se arma una vez y se copia (`clave`), con pocos triángulos. `fina` es para lo que se
 * mira de cerca (la foto del mercado, los muebles de adentro).
 */
import * as THREE from "three";
import { C, GeoBuilder, detalleModesto, matrixOf, type Tf } from "../three/builder";
import type { Follaje } from "../three/follaje";
import { MEDIO, suerteDe, type Capa } from "../three/pinturas";

export type Color = THREE.ColorRepresentation;
type Punto = [number, number];

const guardadas = new Map<string, { g: THREE.BufferGeometry | null; hojas: Follaje | null }>();

/**
 * Arma una pieza en sus medidas y la pone en su lugar (con su giro y su tamaño). `cantos`: cuánto se matan los filos. Con
 * `clave`, se arma una sola vez y se copia; `tinte` aclara u oscurece la copia (así dos cántaros no son iguales).
 */
export function poner(m: GeoBuilder, t: Tf | THREE.Matrix4, armar: (b: GeoBuilder) => void, o: { cantos?: number; clave?: string; tinte?: number } = {}) {
  let hecha = o.clave ? guardadas.get(o.clave) : undefined;
  if (!hecha) {
    const b = new GeoBuilder({ cantos: o.cantos ?? 0.012 });
    armar(b);
    hecha = { g: b.empty ? null : b.build(false), hojas: b.follaje.vacio ? null : b.follaje };
    if (o.clave) guardadas.set(o.clave, hecha);
  }
  const mat = t instanceof THREE.Matrix4 ? t : matrixOf(t);
  if (hecha.hojas) m.follaje.juntar(hecha.hojas, mat);
  if (!hecha.g) return;
  m.raw(hecha.g, undefined, mat, o.tinte);
}

/** Un azar chico y propio, a partir de la suerte de la pieza. */
function azarChico(suerte: number) {
  let k = 0;
  return () => suerteDe(suerte * 91.7, ++k * 1.31, 3.7);
}
const tono = (color: Color, k: number) => new THREE.Color(color).multiplyScalar(k);
const nombre = (color: Color) => new THREE.Color(color).getHexString();
/** Cuántos lados lleva lo redondo (en equipos modestos, menos). */
const lados = (n: number) => (detalleModesto() ? Math.max(6, Math.round(n * 0.75)) : n);
const suerteEn = (t: Tf) => suerteDe(t.x ?? 0, t.y ?? 0, t.z ?? 0);

/** Un perfil torneado suave que pasa por esos puntos ([radio, alto]). */
function perfil(puntos: readonly (readonly [number, number])[], filas: number): Punto[] {
  const curva = new THREE.SplineCurve(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
  return curva.getPoints(filas).map((p) => [Math.max(0, p.x), p.y]);
}

let bola: THREE.BufferGeometry | null = null;
/** Una bolita de pocos triángulos que se ve redonda (la luz la toma como una esfera): un higo, un clavo, un ojo. */
function bolita(): THREE.BufferGeometry {
  if (!bola) {
    bola = new THREE.IcosahedronGeometry(1, 0);
    bola.setAttribute("normal", bola.attributes.position.clone());
  }
  return bola.clone();
}

let chica: THREE.BufferGeometry | null = null;
/** Bolitas sueltas (higos en la rama, aceitunas, el grano): de ocho caras, con la luz de una esfera. */
export function bolitas(m: GeoBuilder, en: readonly (readonly [number, number, number])[], r: number, color: Color, aplasta = 1) {
  if (!chica) {
    chica = new THREE.OctahedronGeometry(1, 0);
    chica.setAttribute("normal", chica.attributes.position.clone());
  }
  for (const [x, y, z] of en) m.con("liso").add(chica.clone(), color, { x, y, z, ry: x * 9 + z * 5, sx: r, sy: r * aplasta, sz: r });
  m.con(null);
}

/** Un racimo de uvas que cuelga de `p` (el cabo, arriba). */
export function racimoDeUvas(m: GeoBuilder, p: readonly [number, number, number], s = 1) {
  poner(m, { x: p[0], y: p[1], z: p[2], ry: p[0] * 7, sx: s, sy: s, sz: s }, (b) => {
    [[0, 3], [0.044, 2], [0.086, 1]].forEach(([y, n], f) => {
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + f * 0.9, d = n > 1 ? 0.034 - f * 0.012 : 0;
        bolitas(b, [[Math.cos(a) * d, -0.02 - y, Math.sin(a) * d]], 0.034, tono("#5b2a5e", 0.85 + ((k + f) % 3) * 0.2));
      }
    });
  }, { clave: "racimo" });
}

// ---------------------------------------------------------------- el barro
type Vasija = { panza: readonly (readonly [number, number])[]; boca: number; alto: number; asas: 0 | 1 | 2; asa?: { y: number; r: number; x: number } };
const VASIJAS = {
  /** El cántaro de la puerta: panza alta, cuello angosto y dos asas. */
  cantaro: { panza: [[0.075, 0], [0.105, 0.012], [0.165, 0.12], [0.182, 0.22], [0.155, 0.315], [0.095, 0.385], [0.066, 0.43], [0.068, 0.47], [0.09, 0.505]], boca: 0.09, alto: 0.505, asas: 2, asa: { y: 0.4, r: 0.058, x: 0.092 } },
  /** La tinaja del grano o del agua: ancha y sin cuello. */
  tinaja: { panza: [[0.11, 0], [0.15, 0.015], [0.23, 0.17], [0.245, 0.33], [0.205, 0.48], [0.14, 0.565], [0.13, 0.595], [0.155, 0.625]], boca: 0.155, alto: 0.625, asas: 0 },
  /** El ánfora: larga, de pie angosto. */
  anfora: { panza: [[0.05, 0], [0.065, 0.012], [0.1, 0.13], [0.145, 0.34], [0.135, 0.46], [0.075, 0.555], [0.05, 0.61], [0.05, 0.68], [0.072, 0.715]], boca: 0.072, alto: 0.715, asas: 2, asa: { y: 0.6, r: 0.07, x: 0.062 } },
  /** La olla de la cocina: baja y de boca ancha. */
  olla: { panza: [[0.08, 0], [0.115, 0.01], [0.165, 0.075], [0.17, 0.13], [0.135, 0.19], [0.118, 0.205], [0.138, 0.232]], boca: 0.138, alto: 0.232, asas: 2, asa: { y: 0.165, r: 0.036, x: 0.155 } },
  /** La jarra de servir: un asa. */
  jarra: { panza: [[0.055, 0], [0.075, 0.01], [0.102, 0.08], [0.1, 0.15], [0.062, 0.215], [0.05, 0.25], [0.066, 0.29]], boca: 0.066, alto: 0.29, asas: 1, asa: { y: 0.2, r: 0.062, x: 0.072 } },
} as const satisfies Record<string, Vasija>;
export type NombreVasija = keyof typeof VASIJAS;

/** Una vasija de barro torneada, con su boca oscura, sus asas y, a veces, unas franjas pintadas en la panza. */
export function vasija(m: GeoBuilder, cual: NombreVasija, t: Tf, o: { color?: Color; suerte?: number; franja?: Color | null; fina?: boolean } = {}) {
  const suerte = o.suerte ?? suerteEn(t);
  const v: Vasija = VASIJAS[cual], n = lados(o.fina ? 18 : 10), color = o.color ?? "#b27350";
  // con franja clara, con franja oscura o sin ella
  const franja = o.franja === undefined ? [null, "#e9d2a4", null, "#7d3f26"][Math.floor(suerte * 3.999)] : o.franja;
  poner(m, { ry: suerte * 6.28, ...t }, (b) => {
    // la panza, y en el mismo torno el labio y lo hondo de la boca (de lejos, sin lo de abajo, que no se ve)
    const pared = perfil(v.panza, o.fina ? 14 : 7), labio: Punto[] = [[v.boca + 0.012, v.alto + 0.004], [v.boca - 0.012, v.alto + 0.008]];
    b.con("barro").lathe(o.fina ? [[0, 0], ...pared] : [...pared.slice(0, -1), ...labio, [v.boca - 0.016, v.alto - 0.016]], color, {}, n);
    if (o.fina) b.torus(v.boca, 0.012, tono(color, 1.06), { y: v.alto, rx: Math.PI / 2 }, 6, n);
    b.con("liso").add(new THREE.CircleGeometry(v.boca, n), "#2b1a10", { y: v.alto - 0.014, rx: -Math.PI / 2 });
    b.con("barro");
    if (v.asa) for (let k = 0; k < v.asas; k++) b.add(new THREE.TorusGeometry(v.asa.r, 0.0155, o.fina ? 6 : 3, o.fina ? 10 : 5, Math.PI * 1.06), tono(color, 0.97), { x: (k ? -1 : 1) * v.asa.x, y: v.asa.y, rz: k ? Math.PI / 2 : -Math.PI / 2 });
    if (franja === null) return;
    // las franjas del alfarero: siguen la panza, apenas por fuera
    const curva = perfil(v.panza, 60);
    for (const [a, z] of (o.fina ? [[0.6, 0.63], [0.655, 0.67]] : [[0.6, 0.66]]) as Punto[]) {
      const tramo = curva.filter(([, y]) => y >= a * v.alto && y <= z * v.alto + 0.004).map(([x, y]) => [x + 0.003, y] as Punto);
      if (tramo.length > 1) b.lathe([tramo[0], tramo[tramo.length - 1]], franja, {}, n);
    }
  }, { clave: `vasija:${cual}:${nombre(color)}:${franja ?? ""}:${o.fina ? 1 : 0}`, tinte: 0.9 + suerteDe(suerte, 2.1, 0.3) * 0.2 });
}

/** Una maceta de barro con su tierra y lo sembrado (flores, hierbas o una mata verde). */
export function maceta(m: GeoBuilder, t: Tf, o: { planta?: "flores" | "lirios" | "hierbas" | "arbusto" | null; color?: Color; alto?: number; fina?: boolean } = {}) {
  const suerte = suerteEn(t), color = o.color ?? "#b27552", planta = o.planta === undefined ? (suerte < 0.6 ? "flores" : "lirios") : o.planta, alto = o.alto ?? 0.44, n = lados(o.fina ? 18 : 10);
  poner(m, { ry: suerte * 6.28, ...t }, (b) => {
    const p: Punto[] = o.fina
      ? [[0, 0], [0.105, 0], [0.118, 0.012], [0.155, 0.2], [0.158, 0.206], [0.178, 0.212], [0.184, 0.228], [0.182, 0.262], [0.172, 0.27], [0.156, 0.262], [0.15, 0.236]]
      : [[0.11, 0], [0.156, 0.203], [0.182, 0.214], [0.182, 0.262], [0.15, 0.262]];
    b.con("barro").lathe(p, color, {}, n);
    b.con("surco").add(new THREE.CircleGeometry(0.155, n), "#5a3d26", { y: 0.246, rx: -Math.PI / 2 });
    if (planta) b.follaje.mata(planta, [0, 0.225, 0], 0.5, alto, { n: 3 });
  }, { clave: `maceta:${planta}:${nombre(color)}:${alto}:${o.fina ? 1 : 0}`, tinte: 0.92 + suerte * 0.16 });
}

/** El candil: la lamparita de aceite de barro, con su pico hacia +x. La llama va en `v` (se ve de noche). */
export function candil(m: GeoBuilder, v: GeoBuilder | null, t: Tf, color: Color = "#b86a42") {
  poner(m, t, (b) => {
    b.con("barro").lathe([[0.042, 0], [0.078, 0.022], [0.07, 0.044], [0, 0.046]], color, { sx: 1.18 }, lados(8));
    b.cone(0.03, 0.075, color, { x: 0.094, y: 0.036, rz: -Math.PI / 2 + 0.35, sz: 0.8 }, 5);
    b.add(new THREE.TorusGeometry(0.024, 0.008, 3, 4, Math.PI), color, { x: -0.084, y: 0.03, rz: Math.PI / 2 });
  }, { clave: `candil:${nombre(color)}` });
  if (v) llama(v, new THREE.Vector3(0.125, 0.085, 0).applyMatrix4(matrixOf(t)), t.sx ?? 1);
}

/** La llama de una lamparita, con su medio en `p` (three/llamas.ts). */
function llama(v: GeoBuilder, p: THREE.Vector3, s = 1) {
  v.lumbre(p.x, p.y - 0.045 * s, p.z, 0.155 * s);
}

/** Una fogata: el ruedo de piedras, la ceniza y los leños recostados unos en otros. La lumbre va en `v` (se ve de noche). */
export function fogata(m: GeoBuilder, v: GeoBuilder, t: Tf, r = 0.42) {
  brocal(m, t, r, 0.13, 9, 1, "#a2978a", { grueso: 0.17, capa: "campo", desparejo: 0.6 });
  poner(m, t, (b) => {
    b.con("tierra").add(new THREE.CircleGeometry(r * 0.96, 12), "#4a423a", { y: 0.025, rx: -Math.PI / 2 });
    for (let k = 0; k < 5; k++) {
      const a = k * 1.2566 + 0.35;
      // la punta de arriba, hacia el medio
      const leno = new THREE.Matrix4().makeRotationY(-a).setPosition(Math.cos(a) * r * 0.44, 0.13, Math.sin(a) * r * 0.44).multiply(new THREE.Matrix4().makeRotationZ(0.95 + (k % 2) * 0.14));
      b.con("corteza").add(new THREE.CylinderGeometry(0.04, 0.052, r * 1.25, 6), k % 2 ? "#3c2e24" : "#5f4733", leno);
    }
  }, { clave: `fogata:${r}` });
  const p = new THREE.Vector3(0, 0.07, 0).applyMatrix4(matrixOf(t));
  v.lumbre(p.x, p.y, p.z, r * 2.1, 1);
}

/** La lámpara de la pared: un brazo de bronce que sale hacia +z, sus tres cadenas y el plato con la llama. En el 0, donde se clava. */
export function lamparaDePared(m: GeoBuilder, v: GeoBuilder | null, t: Tf) {
  poner(m, t, (b) => {
    b.con("metal").box(0.055, 0.17, 0.02, "#6d4a2a", { z: 0.01 });
    // el brazo: sube desde el muro, da la vuelta y baja hasta la cadena
    const brazo = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -0.02, 0.01), new THREE.Vector3(0, 0.17, 0.03), new THREE.Vector3(0, 0.085, 0.13));
    b.add(new THREE.TubeGeometry(brazo, 5, 0.014, 3), "#7d5530");
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5;
      b.box(0.007, 0.175, 0.007, "#6d4a2a", { x: Math.cos(a) * 0.036, y: 0, z: 0.13 + Math.sin(a) * 0.036, rx: -Math.sin(a) * 0.42, rz: Math.cos(a) * 0.42 });
    }
    b.con("barro").lathe([[0.03, -0.028], [0.082, 0.014], [0.086, 0.03], [0, 0.012]], "#b86a42", { y: -0.1, z: 0.13 }, lados(8));
  }, { cantos: 0, clave: "lampara-de-pared" });
  if (v) llama(v, new THREE.Vector3(0, -0.022, 0.13).applyMatrix4(matrixOf(t)), 1.25 * (t.sx ?? 1));
}

// ---------------------------------------------------------------- lo tejido, lo atado y lo partido
export type Carga = "higos" | "granadas" | "aceitunas" | "panes" | "grano" | "uvas" | "nada";
const FRUTOS: Record<Exclude<Carga, "panes" | "grano" | "nada">, { color: string[]; r: number; n: number }> = {
  higos: { color: ["#6b3a5a", "#58304e", "#7a4a5e"], r: 0.038, n: 12 },
  granadas: { color: ["#b3322f", "#c1483a", "#9e2a2c"], r: 0.052, n: 8 },
  aceitunas: { color: ["#5f6f2c", "#46502a", "#6f7d38"], r: 0.027, n: 18 },
  uvas: { color: ["#5b2a5e", "#6d3570", "#4a2350"], r: 0.027, n: 20 },
};

/** Una cesta de mimbre con su borde trenzado y lo que lleva adentro. */
export function cesta(m: GeoBuilder, t: Tf, carga: Carga = "nada", o: { alto?: number; asa?: boolean; fina?: boolean } = {}) {
  const suerte = suerteEn(t), h = o.alto ?? 0.17, n = lados(o.fina ? 18 : 10);
  poner(m, { ry: suerte * 6.28, ...t }, (b) => {
    const color = "#c9a263", az = azarChico(0.37);
    b.con("cesta").lathe([[0.128, 0], [0.168, h * 0.55], [0.186, h]], color, {}, n);
    b.con("cesta").lathe([[0.18, h - 0.004], [0, h * 0.5]], tono(color, 0.6), {}, n);
    b.con("paja").torus(0.184, 0.015, tono(color, 1.08), { y: h, rx: Math.PI / 2 }, o.fina ? 5 : 3, n);
    if (o.asa) b.con("paja").add(new THREE.TorusGeometry(0.182, 0.013, 3, o.fina ? 9 : 6, Math.PI), color, { y: h });
    cargar(b, carga, h - 0.028, 0.15, az, o.fina);
  }, { clave: `cesta:${carga}:${h}:${o.asa ? 1 : 0}:${o.fina ? 1 : 0}`, tinte: 0.93 + suerte * 0.14 });
}

/** Lo que se amontona en una cesta, en un cuenco o en un puesto: a la altura `y` y dentro del radio `r`. */
export function cargar(b: GeoBuilder, carga: Carga, y: number, r: number, az: () => number, fina = false) {
  if (carga === "nada") return;
  if (carga === "grano") {
    b.con("tierra").lathe([[r * 1.04, -0.02], [r * 0.8, 0.02], [r * 0.4, 0.055], [0, 0.066]], "#dcb868", { y }, lados(11));
    return;
  }
  if (carga === "panes") {
    for (let k = 0; k < 5; k++) {
      const a = (k / 4) * Math.PI * 2 + az() * 0.5, d = k < 4 ? r * 0.5 : 0;
      b.con("revoque").sphere(0.074, tono("#cf9551", 0.92 + az() * 0.18), { x: Math.cos(a) * d, y: y + (k < 4 ? 0.02 : 0.062), z: Math.sin(a) * d, sy: 0.42, rx: (az() - 0.5) * 0.5, rz: (az() - 0.5) * 0.5 }, 7, 4);
    }
    return;
  }
  const f = FRUTOS[carga];
  for (let k = 0; k < f.n; k++) {
    // un montón: abajo una capa, y encima cada vez menos
    const q = Math.sqrt((k + 0.5) / f.n), a = k * 2.39996, d = r * 0.92 * q, s = f.r * (0.9 + az() * 0.2);
    const [x, alto, z] = [Math.cos(a) * d, y + (1 - q * q) * 0.055 + 0.008, Math.sin(a) * d], color = tono(f.color[k % f.color.length], 0.9 + az() * 0.2);
    if (!fina) {
      bolitas(b, [[x, alto, z]], s * 1.1, color);
      continue;
    }
    // de cerca: redonda y, la granada, con su coronita
    b.con("liso").sphere(s, color, { x, y: alto, z, sy: carga === "aceitunas" ? 0.85 : 0.96 }, s > 0.04 ? 12 : 8, s > 0.04 ? 9 : 6);
    if (carga === "granadas") b.cone(s * 0.3, s * 0.42, tono("#8a3a24", 1), { x: x + az() * 0.012, y: alto + s * 1.05, z, rx: Math.PI + (az() - 0.5) * 0.6 }, 6);
  }
}

/** Un saco de grano atado con su cuerda (o abierto, con el grano a la vista). */
export function saco(m: GeoBuilder, t: Tf, o: { color?: Color; abierto?: boolean } = {}) {
  const suerte = suerteEn(t), color = o.color ?? "#d3ba8c", n = lados(9);
  poner(m, { ry: suerte * 6.28, rz: (suerte - 0.5) * 0.12, ...t }, (b) => {
    b.con("lana");
    if (o.abierto) {
      b.lathe(perfil([[0.12, 0], [0.175, 0.02], [0.195, 0.13], [0.18, 0.24], [0.17, 0.285], [0.19, 0.3], [0.182, 0.262]], 6), color, { sz: 0.9 }, n);
      b.con("tierra").lathe([[0.172, 0], [0.1, 0.03], [0, 0.045]], "#dcb868", { y: 0.262, sz: 0.9 }, n);
      return;
    }
    b.lathe([[0.13, 0], [0.19, 0.05], [0.198, 0.15], [0.168, 0.265], [0.042, 0.345], [0.085, 0.415], [0, 0.4]], color, { sz: 0.86 }, n);
    b.con("paja").torus(0.046, 0.013, "#8a6a3f", { y: 0.345, rx: Math.PI / 2 }, 3, 6);
  }, { clave: `saco:${nombre(color)}:${o.abierto ? 1 : 0}`, tinte: 0.92 + suerteDe(suerte, 1.7, 0.9) * 0.16 });
}

/** Un montón de leña: troncos con su corteza y el corte claro en las puntas. Corre a lo largo de x. */
export function lena(m: GeoBuilder, t: Tf, o: { filas?: number[]; largo?: number; r?: number } = {}) {
  const L = o.largo ?? 0.6, r = o.r ?? 0.055, filas = o.filas ?? [4, 3, 2], variante = Math.floor(suerteEn(t) * 3);
  poner(m, t, (b) => {
    const az = azarChico(0.21 + variante * 0.17);
    filas.forEach((n, fila) => {
      for (let k = 0; k < n; k++) {
        const q = r * (0.84 + az() * 0.3), z = (k - (n - 1) / 2) * r * 2.08 + (az() - 0.5) * 0.01, y = r + fila * r * 1.76, x = (az() - 0.5) * 0.07;
        b.con("corteza").cyl(q, q * 0.95, L, tono("#80603f", 0.85 + az() * 0.35), { x, y, z, rz: Math.PI / 2 }, 6, true);
        for (const s of [-1, 1]) b.con("cedro").add(new THREE.CircleGeometry(q, 6), tono("#d8b07c", 0.9 + az() * 0.2), { x: x + (s * L) / 2, y, z, ry: (s * Math.PI) / 2 });
      }
    });
  }, { clave: `lena:${filas.join()}:${L}:${r}:${variante}` });
}

/** Una escalera de mano, de palos redondos: apoyada en +z hacia lo alto (`alto`), abierta `abre` en el pie. */
export function escaleraDeMano(m: GeoBuilder, t: Tf, alto: number, abre = 0.42, ancho = 0.42) {
  const L = Math.hypot(alto, abre), inc = Math.atan2(abre, alto);
  poner(m, t, (b) => {
    // el pie queda afuera (en +z) y la punta, sobre el muro
    const en = (h: number) => ({ y: h * Math.cos(inc), z: abre - h * Math.sin(inc) });
    for (const s of [-1, 1]) b.con("viga").cyl(0.027, 0.034, L, "#8a6640", { x: (s * ancho) / 2, ...en(L / 2), rx: -inc }, 6);
    const n = Math.floor((L - 0.3) / 0.29);
    for (let k = 0; k < n; k++) b.con("viga").cyl(0.021, 0.021, ancho + 0.07, k % 2 ? "#9a7449" : "#8d683f", { ...en(0.26 + k * 0.29), rz: Math.PI / 2 }, 5, true);
  }, { clave: `escalera:${alto.toFixed(2)}:${abre}:${ancho}` });
}

/**
 * Un tapete puesto sobre el pretil: tapa el remate y cuelga por afuera, con sus flecos. Se pone en el borde de afuera del remate
 * (z = 0), a la altura de su lomo (y = 0); el remate queda hacia -z y mide `lomo`.
 */
export function tapeteEnPretil(m: GeoBuilder, t: Tf, o: { ancho: number; cae: number; lomo: number; capa: "alfombraA" | "alfombraB" | "cobertor" | "tapiz" }) {
  poner(m, t, (b) => {
    // el camino de la tela, de adentro hacia afuera: [z, y]
    const camino: Punto[] = [[-o.lomo - 0.022, -0.17], [-o.lomo - 0.012, 0.004], [-o.lomo + 0.06, 0.017], [-0.06, 0.017], [0.008, 0.004], [0.026, -0.07], [0.03, -o.cae * 0.55], [0.04, -o.cae]];
    const largo = [0];
    for (let k = 1; k < camino.length; k++) largo.push(largo[k - 1] + Math.hypot(camino[k][0] - camino[k - 1][0], camino[k][1] - camino[k - 1][1]));
    const nx = 4, g = new THREE.PlaneGeometry(1, 1, nx, camino.length - 1), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const fila = Math.floor(i / (nx + 1)), u = (i % (nx + 1)) / nx, q = camino[fila], s = largo[fila] / largo[largo.length - 1];
      // la parte que cuelga hace unas ondas
      const cuelga = fila >= 5 ? Math.sin(u * 7.9 + 0.6) * 0.012 * (fila - 4) : 0;
      p.setXYZ(i, (u - 0.5) * o.ancho, q[1], q[0] + cuelga);
      uv.setXY(i, u, 1 - s);
    }
    g.computeVertexNormals();
    b.con(o.capa).add(g, MEDIO[o.capa]!);
    for (let k = 0; k < 9; k++) b.con("lana").add(new THREE.PlaneGeometry(0.02, 0.055), "#e9d9b4", { x: -o.ancho / 2 + ((k + 0.5) * o.ancho) / 9, y: -o.cae - 0.024, z: 0.041 });
  }, { clave: `pretil:${o.ancho}:${o.cae}:${o.lomo}:${o.capa}` });
}

/** Un tapete en el piso, con sus flecos en las dos puntas (corre a lo largo de x). */
export function tapete(m: GeoBuilder, t: Tf, ancho: number, hondo: number, capa: "alfombraA" | "alfombraB" | "cobertor") {
  poner(m, t, (b) => {
    b.con(capa).box(ancho, 0.018, hondo, MEDIO[capa]!, { y: 0.009 });
    for (const s of [-1, 1]) b.con("lana").box(0.05, 0.008, hondo * 0.96, "#e3d2ab", { x: s * (ancho / 2 + 0.02), y: 0.004 });
  }, { clave: `tapete:${ancho}:${hondo}:${capa}` });
}

/** Un almohadón bordado, acostado. */
export function almohadon(m: GeoBuilder, t: Tf, lado = 0.34, tinte = 1) {
  poner(m, t, (b) => {
    const n = 4, g = new THREE.PlaneGeometry(1, 1, n, n), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2, v = p.getY(i) * 2;
      p.setXYZ(i, (u / 2) * lado, (v / 2) * lado, 0.028 + Math.sqrt(Math.max(0, (1 - u * u) * (1 - v * v))) * lado * 0.24);
    }
    g.computeVertexNormals();
    b.con("cojin").add(g, MEDIO.cojin!, { rx: -Math.PI / 2 });
    b.con("lana").box(lado * 0.93, 0.05, lado * 0.93, "#7f2f33", { y: 0.026 });
  }, { cantos: 0, clave: `almohadon:${lado}`, tinte });
}

// ---------------------------------------------------------------- las aberturas de la casa
/**
 * La puerta de tablas (`ancho` × `alto`, de pie en el 0 y mirando a +z): cada tabla con su tono, dos fajas de hierro con sus
 * clavos (o dos travesaños) y la aldaba de anillo. Con `abierta`, gira ese ángulo hacia adentro sobre su bisagra (la izquierda).
 */
export function puertaDeCedro(m: GeoBuilder, t: Tf, ancho: number, alto: number, o: { color?: Color; tablas?: number; herrajes?: boolean; abierta?: number; fina?: boolean } = {}) {
  const n = o.tablas ?? 4, color = o.color ?? "#a06d42", a = o.abierta ?? 0;
  // abierta: la bisagra se queda en su sitio y la hoja gira hacia adentro
  const gira = new THREE.Matrix4().makeTranslation(-ancho / 2, 0, 0).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeTranslation(ancho / 2, 0, 0));
  poner(m, matrixOf(t).multiply(gira), (b) => {
    const az = azarChico(0.43);
    for (let k = 0; k < n; k++) b.con("cedro").box(ancho / n - 0.008, alto, 0.045, tono(color, 0.86 + az() * 0.26), { x: -ancho / 2 + (k + 0.5) * (ancho / n), y: alto / 2 });
    b.con("viga").box(ancho - 0.02, alto - 0.02, 0.02, tono(color, 0.42), { y: alto / 2 });
    if (o.herrajes === false) for (const y of [0.2, 0.78]) b.box(ancho * 0.94, 0.095, 0.03, tono(color, 0.72), { y: alto * y, z: 0.033 });
    else
      for (const y of [0.17, 0.8]) {
        b.con("metal").box(ancho * 0.92, 0.055, 0.014, "#4b423a", { x: -ancho * 0.02, y: alto * y, z: 0.028 });
        if (o.fina) for (let k = 0; k < 4; k++) b.add(bolita(), "#6f6254", { x: -ancho * 0.38 + k * ancho * 0.235, y: alto * y, z: 0.036, sx: 0.015, sy: 0.015, sz: 0.012 });
      }
    b.con("metal").torus(0.046, 0.011, "#8a6433", { x: ancho * 0.34, y: alto * 0.5 - 0.03, z: 0.036 }, o.fina ? 5 : 3, o.fina ? 14 : 7);
  }, { cantos: o.fina ? 0.009 : 0, clave: `puerta:${ancho}:${alto.toFixed(2)}:${nombre(color)}:${n}:${o.herrajes === false ? 0 : 1}:${o.fina ? 1 : 0}` });
}

/**
 * Lo que va en el hueco de una ventana (`w` × `h`, con el centro en el 0): el fondo oscuro, el marco, las varas derechas de la
 * celosía, media cortina de lino y, si se pide, su contraventana abierta. La luz de adentro va en `v` (de noche).
 */
export function ventanaDeCasa(m: GeoBuilder, v: GeoBuilder | null, t: Tf, w: number, h: number, o: { cortina?: Color | null; postigo?: boolean; celosia?: boolean; chica?: boolean } = {}) {
  const cortina = o.cortina === undefined ? "#efe3ca" : o.cortina;
  poner(m, t, (b) => {
    b.con("liso").add(new THREE.PlaneGeometry(w, h), "#2f2318", { z: -0.09 });
    b.con("cedro");
    if (!o.chica) for (const s of [-1, 1]) {
      b.box(0.036, h, 0.06, "#855c38", { x: s * (w / 2 - 0.018), z: -0.03 });
      b.box(w, 0.036, 0.06, "#855c38", { y: s * (h / 2 - 0.018), z: -0.03 });
    }
    // las varas derechas de la celosía (en las chicas, dos)
    const varas = o.celosia === false ? 0 : o.chica ? 2 : 3;
    for (let k = 1; k <= varas; k++) b.box(0.02, h, 0.02, "#94693f", { x: -w / 2 + (k * w) / (varas + 1), z: -0.03 });
    // la cortina, recogida a un lado, con sus pliegues
    if (cortina !== null) for (let k = 0; k < 3; k++) b.con("lana").cyl(0.022, 0.03 + k * 0.004, h - 0.06, tono(cortina, k % 2 ? 0.86 : 1), { x: -w / 2 + 0.05 + k * 0.038, z: -0.06, sz: 0.5 }, 5, true);
    if (o.postigo) for (let k = 0; k < 2; k++) b.con("cedro").box(w * 0.44, h * 1.02, 0.028, k ? "#966840" : "#a37248", { x: w / 2 + 0.03 + (k + 0.5) * w * 0.4, z: 0.03 + (k + 0.5) * 0.08, ry: -0.42 });
  }, { cantos: 0, clave: `ventana:${w}:${h}:${cortina === null ? "" : nombre(cortina)}:${o.postigo ? 1 : 0}:${o.celosia === false ? 0 : 1}:${o.chica ? 1 : 0}` });
  if (!v) return;
  const p = new THREE.Vector3(0, 0, -0.075).applyMatrix4(matrixOf(t));
  v.add(new THREE.PlaneGeometry(w - 0.07, h - 0.07), "#ffcf7a", { x: p.x, y: p.y, z: p.z, ry: t.ry ?? 0 });
}

/**
 * Una columna de `alto` (con su basa y su capitel), de pie en el 0: la basa torneada, el fuste de radio `r` que se adelgaza hacia
 * arriba y el capitel abierto como un lirio (1 Reyes 7:19), con sus hojas y su tablero.
 */
export function columna(m: GeoBuilder, t: Tf, r: number, alto: number, color: Color, adorno: Color, o: { capa?: Capa; delAdorno?: Capa } = {}) {
  const capa = o.capa ?? "sillar", otra = o.delAdorno ?? "metal";
  poner(m, t, (b) => {
    const n = lados(14), y1 = alto - r * 2.15;
    b.con(otra).box(r * 2.9, r * 0.42, r * 2.9, adorno, { y: r * 0.21 });
    b.lathe([[r * 1.34, r * 0.42], [r * 1.46, r * 0.62], [r * 1.34, r * 0.82], [r * 1.1, r * 0.9], [r * 1.18, r * 1.04], [r, r * 1.2]], adorno, {}, n);
    b.con(capa).lathe([[r, r * 1.16], [r * 0.985, alto * 0.42], [r * 0.93, alto * 0.72], [r * 0.85, y1]], color, {}, n);
    b.con(otra).lathe([[r * 0.85, y1 - r * 0.1], [r * 1.0, y1], [r * 0.86, y1 + r * 0.12], [r * 0.92, y1 + r * 0.55], [r * 1.12, y1 + r], [r * 1.5, y1 + r * 1.42], [r * 1.6, y1 + r * 1.56], [r * 1.42, y1 + r * 1.66]], adorno, {}, n);
    // las hojas del lirio, pegadas a la copa
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      b.sphere(1, tono(adorno, 1.14), { x: Math.cos(a) * r * 1.13, y: y1 + r * 0.78, z: Math.sin(a) * r * 1.13, ry: -a, rz: -0.42, sx: r * 0.1, sy: r * 0.66, sz: r * 0.3 }, 5, 4);
    }
    b.box(r * 3, r * 0.5, r * 3, adorno, { y: alto - r * 0.25 });
  }, { cantos: 0.014, clave: `columna:${r}:${alto}:${nombre(color)}:${nombre(adorno)}:${capa}:${otra}` });
}

/**
 * Un portón cerrado de dos hojas (`ancho` × `alto`, de pie en el 0 y mirando a +z): los tableros de cedro labrados con palmeras y
 * flores, como los del templo (1 Reyes 6:32), las fajas de bronce con sus clavos y un anillo en cada hoja.
 */
export function porton(m: GeoBuilder, t: Tf, ancho: number, alto: number, o: { color?: Color; herraje?: Color; filas?: number } = {}) {
  const color = o.color ?? "#94603a", herraje = o.herraje ?? "#a5763c", filas = o.filas ?? 2;
  poner(m, t, (b) => {
    const w = ancho / 2 - 0.012, tramo = alto / filas;
    b.con("liso").box(ancho, alto, 0.02, "#2b1d13", { y: alto / 2, z: -0.04 });
    for (const s of [-1, 1]) {
      const x = (s * ancho) / 4;
      b.con("cedro").box(w, alto - 0.02, 0.07, color, { x, y: alto / 2 });
      for (const q of [-1, 1]) b.box(0.1, alto - 0.02, 0.03, tono(color, 1.1), { x: x + q * (w / 2 - 0.05), y: alto / 2, z: 0.046 });
      for (let f = 0; f < filas; f++) b.con("friso").box(w - 0.24, tramo - 0.34, 0.03, tono(color, 1.2), { x, y: tramo * (f + 0.5), z: 0.042 });
      b.con("metal");
      for (let f = 0; f <= filas; f++) {
        const y = f === 0 ? 0.1 : f === filas ? alto - 0.1 : tramo * f;
        b.box(w - 0.02, 0.1, 0.024, herraje, { x, y, z: 0.068 });
        for (let k = 0; k < 4; k++) b.add(bolita(), tono(herraje, 1.25), { x: x - w / 2 + (k + 0.5) * (w / 4), y, z: 0.08, sx: 0.026, sy: 0.026, sz: 0.018 });
      }
      b.torus(0.075, 0.015, herraje, { x: s * 0.17, y: tramo * 0.86, z: 0.085 }, 5, 12);
    }
  }, { cantos: 0.012, clave: `porton:${ancho}:${alto}:${nombre(color)}:${nombre(herraje)}:${filas}` });
}

/** Una piedra labrada de filos redondos (un banco, un escalón, una jamba, un dintel). */
export function bloque(m: GeoBuilder, w: number, h: number, d: number, color: Color, t: Tf, redondo = 0.03, capa: Capa = "sillar") {
  poner(m, t, (b) => void b.con(capa).box(w, h, d, color), { cantos: redondo });
}

/** Hacia dónde tira cada piedra de la cantera: la dorada, la rosada y la gris. */
const VETAS = [new THREE.Color("#cda468"), new THREE.Color("#c99c80"), new THREE.Color("#aba290")];
/** El color de una piedra entre sus vecinas: más clara o más oscura y tirando a su veta (`a` y `b`, dos números al azar de 0 a 1). */
export function piedraSuelta(color: Color, a: number, b: number, cuanto = 1): THREE.Color {
  const c = tono(color, 1 + (a - 0.5) * 0.24 * cuanto);
  return c.lerp(VETAS[Math.floor(b * 2.999) % VETAS.length], ((b * 7.31) % 1) * 0.3 * cuanto);
}

const guijarros = new Map<string, THREE.BufferGeometry>();
/** Una piedra de campo gastada (de radio 1): ni una bola ni un dado. `suerte`, de 0 a 1, le da su forma. */
export function guijarro(suerte: number, detalle = 1): THREE.BufferGeometry {
  const f = Math.floor(suerte * 5.999), clave = `${f}:${detalle}`, ya = guijarros.get(clave);
  if (ya) return ya.clone();
  const g = new THREE.IcosahedronGeometry(1, detalle), p = g.attributes.position, v = new THREE.Vector3(), cara = new THREE.Vector3();
  // unos lados planos, como de piedra que se partió y después se gastó
  const planos = [0, 1, 2, 3].map((k) => new THREE.Vector3(Math.cos(k * 1.9 + f), 0.5 - k * 0.3, Math.sin(k * 1.9 + f * 1.4)).normalize());
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let k = 1 + 0.1 * Math.sin(v.x * 3.1 + f * 1.7) * Math.sin(v.y * 2.7 - v.z * 3.3 + f) + 0.05 * Math.sin(v.z * 5.3 + v.x * 4.1 + f * 2.3);
    for (const q of planos) k = Math.min(k, 0.8 / Math.max(0.001, v.dot(q)));
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  g.computeVertexNormals();
  // la luz, entre la de la cara y la de una bola: se ve redondeada
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) {
    v.fromBufferAttribute(p, i).normalize().lerp(cara.fromBufferAttribute(n, i), 0.42).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  }
  guijarros.set(clave, g);
  return g.clone();
}

/**
 * El remate de un muro (la albardilla): lajas de largo distinto, una junto a otra, con los filos redondos. Va de (x0, z0) a
 * (x1, z1), derecho, a la altura `y`; `ancho` al través.
 */
export function albardilla(
  m: GeoBuilder, x0: number, z0: number, x1: number, z1: number, y: number, ancho: number, alto: number, color: Color,
  o: { largo?: number; redondo?: number; capa?: Capa; desparejo?: number } = {},
) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / (o.largo ?? 0.7))), az = azarChico(suerteDe(x0, y, z0 + x1));
  const pesos = Array.from({ length: n }, () => 0.78 + az() * 0.44), suma = pesos.reduce((a, b) => a + b, 0);
  const ry = Math.atan2(-(z1 - z0), x1 - x0), q = o.desparejo ?? 1;
  let s = 0;
  for (const p of pesos) {
    const l = (p / suma) * L, k = (s + l / 2) / L;
    s += l;
    const sube = (az() - 0.5) * 0.016 * q, w = ancho * (1 + (az() - 0.5) * 0.06 * q);
    bloque(m, l - 0.007, alto, w, piedraSuelta(color, az(), suerteDe(s, x0, z1)), { x: x0 + (x1 - x0) * k, y: y + alto / 2 + sube, z: z0 + (z1 - z0) * k, ry }, o.redondo ?? Math.min(0.035, alto * 0.28), o.capa ?? "sillar");
  }
}

/**
 * Las hojas angostas del cereal que nace y las del monte: cada una en dos tramos, ancha abajo y doblada en la punta.
 * Se ven por los dos lados y la luz las toma como al suelo donde crecen.
 */
export function briznas(b: GeoBuilder, x: number, y: number, z: number, o: { n: number; alto: number; ancho: number; abre: number; abajo: string; arriba: string }, rnd: () => number) {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], a0 = rnd() * 6.28;
  const abajo = new THREE.Color(o.abajo), arriba = new THREE.Color(o.arriba), medio = abajo.clone().lerp(arriba, 0.55);
  for (let i = 0; i < o.n; i++) {
    const a = a0 + (i / o.n) * Math.PI * 2 + rnd() * 0.7, dx = Math.cos(a), dz = Math.sin(a), alto = o.alto * (0.75 + rnd() * 0.4), inc = o.abre * (0.5 + rnd() * 0.8);
    const en = (t: number, inclina: number, de: [number, number, number]): [number, number, number] => [de[0] + dx * Math.sin(inclina) * alto * t, de[1] + Math.cos(inclina) * alto * t, de[2] + dz * Math.sin(inclina) * alto * t];
    const p0: [number, number, number] = [x + dx * o.ancho * 0.4, y, z + dz * o.ancho * 0.4], p1 = en(0.55, inc, p0), p2 = en(0.5, inc + 0.55, p1);
    const lado = (q: [number, number, number], s: number): [number, number, number] => [q[0] - dz * o.ancho * s, q[1], q[2] + dx * o.ancho * s];
    const v = [lado(p0, 0.5), lado(p0, -0.5), lado(p1, -0.36), lado(p1, 0.36), p2], c = [abajo, abajo, medio, medio, arriba];
    for (const [q, w, r] of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) for (const k of [q, w, r, q, r, w]) {
      pos.push(...v[k]);
      nor.push(dx * 0.25, 0.95, dz * 0.25);
      col.push(c[k].r, c[k].g, c[k].b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  b.raw(g, "liso");
}

/** Un anillo de piedras (el brocal de un pozo, el borde de una fuente, un fogón): `n` piedras por hilada, trabadas. */
export function brocal(m: GeoBuilder, t: Tf, r: number, alto: number, n: number, hiladas: number, color: Color, o: { grueso?: number; capa?: Capa; desparejo?: number } = {}) {
  const grueso = o.grueso ?? 0.1;
  poner(m, t, (b) => {
    const h = alto / hiladas, largo = ((2 * Math.PI * (r + grueso / 2)) / n) * 0.985, az = azarChico(0.61);
    for (let q = 0; q < hiladas; q++)
      for (let k = 0; k < n; k++) {
        const a = ((k + (q % 2) * 0.5) / n) * Math.PI * 2, s = (o.desparejo ?? 0) * (az() - 0.5);
        b.con(o.capa ?? "sillar").cuna(largo * (1 + s * 0.3), (h - 0.006) * (1 + s), grueso * (1 + s * 0.6), r, piedraSuelta(tono(color, 0.97), az(), suerteDe(k, q, 0.7)), { x: Math.sin(a) * r, y: h * (q + 0.5), z: Math.cos(a) * r, ry: a, rz: s * 0.25 });
      }
  }, { cantos: Math.min(0.035, (alto / hiladas) * 0.24), clave: `brocal:${r}:${alto}:${n}:${hiladas}:${nombre(color)}:${grueso}:${o.capa ?? ""}:${o.desparejo ?? 0}` });
}

/**
 * Un lomo de tierra removida a lo largo de x: sube y baja, con sus terrones, y la orilla no va derecha (un lomo parejo parece una
 * tabla). `alto` y `ancho` son los del medio.
 */
export function lomoDeTierra(m: GeoBuilder, x0: number, x1: number, y: number, z: number, ancho: number, alto: number, color: Color, suerte = 0) {
  const n = Math.max(4, Math.round((x1 - x0) * 9)), base = new THREE.Color(color), corte = [[-1, 0, 0.74], [-0.52, 0.8, 0.95], [0, 1, 1.1], [0.52, 0.8, 0.95], [1, 0, 0.74]] as const;
  const pos: number[] = [], col: number[] = [], idx: number[] = [], f = suerte * 9.7;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, punta = Math.min(1, 0.35 + Math.min(i, n - i) * 0.5);
    const sube = (0.86 + suerteDe(i, 3.1, f) * 0.34) * punta, corre = (suerteDe(i, 7.7, f) - 0.5) * 0.22, abre = 0.9 + suerteDe(i, 5.3, f) * 0.24;
    for (const [q, h, k] of corte) {
      pos.push(x, y + alto * h * sube, z + (ancho / 2) * (q * abre + corre * (1 - Math.abs(q))));
      const t = k * (0.93 + suerteDe(i, q, f) * 0.14);
      col.push(base.r * t, base.g * t, base.b * t);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const a = i * 5 + j;
      idx.push(a, a + 1, a + 6, a, a + 6, a + 5);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  m.raw(g, "surco");
}

// ---------------------------------------------------------------- lo del patio y la calle
/** El horno de barro (el tabún): la cúpula sobre su base de piedras, la boca en arco y sus brasas (de noche, en `v`). */
export function horno(m: GeoBuilder, v: GeoBuilder, t: Tf, r: number) {
  poner(m, t, (b) => {
    const barro = "#c58c60", n = lados(12);
    b.con("campo").cyl(r + 0.05, r + 0.08, 0.1, "#c2b08e", { y: 0.05 }, n);
    b.con("revoque").lathe(perfil([[r, 0.09], [r * 1.02, r * 0.4], [r * 0.9, r * 0.8], [r * 0.6, r * 1.15], [r * 0.26, r * 1.34], [r * 0.22, r * 1.5]], 6), barro, {}, n);
    b.torus(r * 0.22, r * 0.08, tono(barro, 1.06), { y: r * 1.5, rx: Math.PI / 2 }, 3, 8);
    b.con("liso").add(new THREE.CircleGeometry(r * 0.21, 9), "#241710", { y: r * 1.5, rx: -Math.PI / 2 });
    // la boca: el arco de barro y lo negro de adentro
    b.con("revoque").add(new THREE.TorusGeometry(r * 0.42, r * 0.13, 4, 7, Math.PI), tono(barro, 0.93), { y: 0.11, z: r * 0.94, rx: -0.2 });
    b.con("liso").add(new THREE.CircleGeometry(r * 0.4, 9, 0, Math.PI), "#1d120c", { y: 0.11, z: r * 1.015, rx: -0.2 });
    b.con("campo").box(r * 1.25, 0.04, r * 0.5, "#b3a07a", { y: 0.1, z: r * 1.08 });
  }, { clave: `horno:${r}` });
  // la boca encendida: lo rojo de adentro, el corazón más claro y la lumbre que asoma
  const lugar = matrixOf(t), enBoca = (y: number, z: number) => lugar.clone().multiply(matrixOf({ y, z, rx: -0.2 }));
  v.add(new THREE.CircleGeometry(r * 0.37, 9, 0, Math.PI), "#7d2710", enBoca(0.11, r * 1.022));
  v.add(new THREE.CircleGeometry(r * 0.24, 9, 0, Math.PI), "#e8701f", enBoca(0.112, r * 1.03));
  const p = new THREE.Vector3(0, 0.125, r * 1.06).applyMatrix4(lugar);
  v.lumbre(p.x, p.y, p.z, r * 0.72, 1);
}

/** La fuente del patio: el pilón de piedras, la columnita con su taza y el agua que cae en hilos. */
export function fuente(m: GeoBuilder, t: Tf, r: number, o: { color?: Color; alto?: number; n?: number } = {}) {
  const color = o.color ?? C.piedraClara, alto = o.alto ?? 0.3, k = r / 0.26;
  brocal(m, t, r, alto, o.n ?? 9, 1, tono(color, 0.93), { grueso: 0.1 * Math.min(1.8, k), capa: "campo" });
  poner(m, t, (b) => {
    const n = lados(k > 1.4 ? 20 : 13), g = 0.1 * Math.min(1.8, k);
    // el borde redondo, el agua y el pie
    b.con("sillar").lathe([[r + g * 0.74, alto - 0.02], [r + g * 0.78, alto + 0.03], [r + g * 0.45, alto + 0.06], [r - g * 0.5, alto + 0.06], [r - g * 0.75, alto - 0.03]], color, {}, n);
    b.con("liso").add(new THREE.CircleGeometry(r - g * 0.6, n), C.agua, { y: alto - 0.015, rx: -Math.PI / 2 });
    const c = perfil([[0.075, 0.2], [0.06, 0.27], [0.042, 0.36], [0.05, 0.5], [0.062, 0.56]], 4).map(([x, y]) => [x * k, y * (0.55 + 0.45 * k)] as Punto);
    b.con("sillar").lathe(c, tono(color, 0.98), {}, lados(8));
    const y = 0.56 * (0.55 + 0.45 * k);
    b.lathe([[0.03 * k, y], [0.16 * k, y + 0.085 * k], [0.168 * k, y + 0.11 * k], [0.14 * k, y + 0.09 * k]], color, {}, lados(11));
    b.con("liso").add(new THREE.CircleGeometry(0.152 * k, lados(11)), C.agua, { y: y + 0.098 * k, rx: -Math.PI / 2 });
    // el agua que rebosa: hilos que caen en curva
    for (let q = 0; q < 4; q++) {
      const a = (q / 4) * Math.PI * 2 + 0.3, x = Math.cos(a) * k, z = Math.sin(a) * k;
      const hilo = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x * 0.16, y + 0.1 * k, z * 0.16), new THREE.Vector3(x * 0.2, y, z * 0.2), new THREE.Vector3(x * 0.205, alto - 0.02, z * 0.205));
      b.add(new THREE.TubeGeometry(hilo, 3, 0.008 * k, 3), "#b5e2f2");
    }
  }, { clave: `fuente:${r}:${alto}:${nombre(color)}` });
}

/** Un banco de piedra: la losa de filos redondos sobre dos apoyos. */
export function bancoDePiedra(m: GeoBuilder, t: Tf, largo = 0.95, color: Color = C.piedraClara) {
  poner(m, t, (b) => {
    b.con("sillar").box(largo, 0.12, 0.38, color, { y: 0.42 });
    for (const s of [-1, 1]) b.box(0.2, 0.37, 0.3, tono(color, 0.88), { x: s * (largo / 2 - 0.17), y: 0.185 });
  }, { cantos: 0.032, clave: `banco:${largo}:${nombre(color)}` });
}

const lanas = new Map<number, THREE.BufferGeometry>();
/** El vellón: una bola con mechones redondos. */
function vellon(detalle: number): THREE.BufferGeometry {
  const ya = lanas.get(detalle);
  if (ya) return ya.clone();
  const g = new THREE.IcosahedronGeometry(1, detalle), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    // la luz como en una bola: se ve blanda
    n.setXYZ(i, v.x, v.y, v.z);
    const k = 1 + 0.055 * Math.sin(v.x * 9 + v.y * 4) * Math.sin(v.y * 8 - v.z * 5) + 0.05 * Math.sin(v.z * 11 + v.x * 6 + 1.3);
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  lanas.set(detalle, g);
  return g.clone();
}

/** Una oveja (de pie en el 0, la cabeza hacia +x): el vellón rizado, la cara tostada con sus orejas y las patas. Con `pasta`, come. */
export function oveja(m: GeoBuilder, t: Tf, o: { color?: Color; pasta?: boolean } = {}) {
  const lana = o.color ?? "#f1e8d6";
  poner(m, t, (b) => {
    const cara = "#a87a56", pata = "#8a6547", baja = o.pasta ? 0.13 : 0;
    b.con("vellon").add(vellon(2), lana, { y: 0.262, sx: 0.225, sy: 0.162, sz: 0.158 });
    b.add(vellon(1), lana, { x: 0.19, y: 0.33 - baja * 0.5, sx: 0.08, sy: 0.082, sz: 0.078 });
    b.add(bolita(), lana, { x: -0.225, y: 0.262, sx: 0.036, sy: 0.055, sz: 0.036 });
    b.con("liso").sphere(0.055, cara, { x: 0.252, y: 0.3 - baja, sx: 1.25, sy: 0.92, sz: 0.84, rz: -0.45 }, 7, 5);
    for (const s of [-1, 1]) {
      b.add(bolita(), cara, { x: 0.205, y: 0.335 - baja * 0.8, z: s * 0.078, sx: 0.02, sy: 0.011, sz: 0.04, rx: s * 0.4 });
      b.add(bolita(), "#1c130d", { x: 0.285, y: 0.318 - baja, z: s * 0.036, sx: 0.0085, sy: 0.0095, sz: 0.0085 });
      for (const x of [-0.115, 0.105]) b.cyl(0.021, 0.017, 0.15, pata, { x, y: 0.075, z: s * 0.07 }, 5);
    }
  }, { clave: `oveja:${nombre(lana)}:${o.pasta ? 1 : 0}`, tinte: 0.95 + suerteEn(t) * 0.09 });
}

/** Un tapete tejido colgado de una vara a airear, con sus flecos: `ancho` × `alto`, colgado de su borde de arriba (z = 0). */
export function tapeteColgado(m: GeoBuilder, t: Tf, ancho: number, alto: number, capa: "alfombraA" | "alfombraB" | "cobertor" | "tapiz") {
  poner(m, t, (b) => {
    const g = new THREE.PlaneGeometry(ancho, alto, 6, 4), p = g.attributes.position;
    // cae con unas ondas suaves
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.012 + Math.sin((p.getX(i) / ancho) * 11) * 0.012 * (0.5 - p.getY(i) / alto));
    g.computeVertexNormals();
    b.con(capa).add(g, MEDIO[capa]!, { y: -alto / 2 });
    for (let k = 0; k < 9; k++) b.con("lana").add(new THREE.PlaneGeometry(0.02, 0.055), "#e9d9b4", { x: -ancho / 2 + ((k + 0.5) * ancho) / 9, y: -alto - 0.024, z: 0.012 });
  }, { clave: `colgado:${ancho}:${alto}:${capa}` });
}

/** Un árbol de patio o de calle: el tronco que se abre en ramas y su copa de hojas pintadas. */
export function arbol(m: GeoBuilder, t: Tf, o: { hojas: "higuera" | "olivo" | "arbusto"; alto?: number; copa?: number; tinte?: Color }) {
  const alto = o.alto ?? 1.1, r = o.copa ?? 0.6, variante = Math.floor(suerteEn(t) * 3);
  poner(m, { ry: suerteEn(t) * 6.28, ...t }, (b) => {
    const az = azarChico(0.13 + variante * 0.29), madera = "#7f6a52", grueso = 0.045 + r * 0.075;
    // de un punto a otro, un tramo de tronco
    const tramo = (a: THREE.Vector3, c: THREE.Vector3, r0: number, r1: number, n: number) => {
      const eje = c.clone().sub(a), L = eje.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), eje.normalize());
      b.con("corteza").add(new THREE.CylinderGeometry(r1, r0, L, n, 1, true), madera, new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
    };
    const pie = new THREE.Vector3(0, 0, 0), medio = new THREE.Vector3(0.05, alto * 0.42, -0.03), horca = new THREE.Vector3(0.01, alto * 0.72, 0.02);
    tramo(pie, medio, grueso * 1.45, grueso, 7);
    tramo(medio, horca, grueso, grueso * 0.82, 7);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + az() * 0.8;
      tramo(horca, new THREE.Vector3(Math.cos(a) * r * 0.55, alto + r * (0.2 + az() * 0.3), Math.sin(a) * r * 0.55), grueso * 0.6, grueso * 0.26, 5);
    }
    // cuatro nubes de hojas: una grande arriba y las otras alrededor
    const cimas: [number, number, number, number][] = [[0, alto + r * 0.62, 0, 0.78]];
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.5 + az() * 0.6;
      cimas.push([Math.cos(a) * r * 0.5, alto + r * (0.22 + az() * 0.16), Math.sin(a) * r * 0.5, 0.56]);
    }
    for (const [x, y, z, k] of cimas) b.hojas(o.hojas, r * k, o.tinte ?? "#5f7f3a", { x, y, z, sy: 0.8 }, k > 0.7 ? 9 : 6);
  }, { clave: `arbol:${o.hojas}:${alto}:${r}:${o.tinte ? nombre(o.tinte) : ""}:${variante}` });
}
