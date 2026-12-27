/**
 * El atlas bíblico de la academia (26-dic-2026): lo que viaja del servidor a la página para dibujar un mapa dentro de una
 * lección. El contenido (los lugares, los recorridos y lo que se dice en cada parada) vive en server/academia/atlas/;
 * aquí están los tipos y las cuentas que comparten la página, el motor de prácticas y las pruebas.
 * Las costas, los ríos y los montes están en client/src/components/academia/atlas/tierra.ts.
 */

/** Longitud y latitud, en grados. */
export type Coordenada = readonly [lon: number, lat: number];
/** Lo que se ve: oeste, sur, este y norte, en grados. */
export type Encuadre = readonly [oeste: number, sur: number, este: number, norte: number];

/** «mueble»: una pieza de un plano que ya tiene su dibujo (no lleva punto encima). */
export type ClaseLugar = "ciudad" | "monte" | "sitio" | "isla" | "mueble";

export type LugarVista = {
  id: string;
  nombre: string;
  en: Coordenada;
  clase: ClaseLugar;
  /** De una pieza de un plano, lo que mide a cada lado de su punto. */
  medio?: Coordenada;
  /** Lugar aproximado o discutido: se dibuja con el borde cortado y se dice. */
  dudoso?: boolean;
  /** Se nombra siempre, aunque no sea una parada (Jerusalén en casi todos los mapas). */
  ancla?: boolean;
};

/** El nombre de una región, de un pueblo o de un mar, escrito sobre el mapa. */
export type RotuloVista = { texto: string; en: Coordenada; clase: "region" | "mar" | "pueblo"; /** Desde qué tan cerca se ve (pixeles por grado). */ desde?: number; /** La capa donde se ve (si no dice, en todas). */ capa?: string };

/** Un territorio (un reino, una tribu, un imperio) o el trazo de una ciudad. */
export type ZonaVista = { nombre: string; tono: number; anillo: Coordenada[]; /** Dónde va escrito su nombre, y cómo (si va en dos renglones). */ en?: Coordenada; rotulo?: string; /** La capa donde se ve (si no dice, en todas). */ capa?: string };

/** Un trazo suelto: un camino, un muro, la frontera. */
export type TrazoVista = { nombre?: string; clase: "camino" | "muro" | "valle"; linea: Coordenada[]; capa?: string };

/**
 * El plano de una ciudad o de un edificio (Jerusalén, el tabernáculo): sin costas ni montes, con sus propias piezas. Las de
 * línea son «valle», «arroyo», «camino», «muro», «lino» y «cortina»; las demás se cierran y se rellenan.
 */
export type ClasePieza = "loma" | "valle" | "arroyo" | "camino" | "huerto" | "ciudad" | "muro" | "explanada" | "edificio" | "agua" | "suelo" | "sala" | "santisimo" | "lino" | "cortina" | "bronce" | "oro";
export type PiezaVista = { clase: ClasePieza; linea: Coordenada[] };
export type PlanoVista = { piezas: PiezaVista[]; /** En qué se mide (si no dice, metros y kilómetros). Con codos, un codo es una milésima de grado. */ unidad?: "codos" };

/** Cómo se llega a una parada desde la anterior. */
export type TramoVista = { linea: Coordenada[]; mar?: boolean; /** Camino tradicional o que la Biblia no detalla. */ aprox?: boolean };

export type ParadaVista = {
  titulo: string;
  texto: string;
  /** Dónde lo cuenta la Biblia, con su enlace a la lectura. */
  refs: { ref: string; enlace: string | null }[];
  /** Los lugares que se encienden, y los que se pasan de camino. */
  lugares: string[];
  depaso: string[];
  tramos: TramoVista[];
  vista?: Encuadre;
  /** Los territorios que se encienden (por su nombre); los demás se apagan. */
  zonas?: string[];
};

export type CapaVista = { id: string; nombre: string; resumen: string; /** Lo que conviene saber al leerla: rutas tradicionales, lugares discutidos, límites aproximados. */ aviso?: string; vista: Encuadre; paradas: ParadaVista[]; /** El recorrido se dibuja con flechas; si no, las paradas son lugares sueltos. */ ruta: boolean };

export type MapaVista = {
  id: string;
  titulo: string;
  /** Lo que se ve en el mapa, para quien no puede verlo. */
  alt: string;
  /** Alto entre ancho en el teléfono (0,7 a 1,35). */
  proporcion: number;
  lugares: LugarVista[];
  rotulos: RotuloVista[];
  zonas: ZonaVista[];
  trazos: TrazoVista[];
  plano?: PlanoVista;
  capas: CapaVista[];
};

// ---------------------------------------------------------------- las cuentas

const RAD = Math.PI / 180;
/** Unidades del dibujo por cada grado de longitud. */
export const GRADO = 100;
export const aX = (lon: number): number => lon * GRADO;
/** Proyección de Mercator: conserva la forma de las costas, como en los mapas que todos conocen. */
export const aY = (lat: number): number => (-Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2)) / RAD) * GRADO;
export const aLat = (y: number): number => (2 * Math.atan(Math.exp((-y / GRADO) * RAD)) - Math.PI / 2) / RAD;

/** Dónde está la cámara: en la pantalla, cada punto queda en (x · k + dx, y · k + dy). */
export type Camara = { k: number; dx: number; dy: number };
export type Margen = { arriba: number; derecha: number; abajo: number; izquierda: number };
const SIN_MARGEN: Margen = { arriba: 0, derecha: 0, abajo: 0, izquierda: 0 };

/** La cámara que deja ver todo el encuadre dentro de la pantalla, con su margen. */
export function encuadrar([oeste, sur, este, norte]: Encuadre, ancho: number, alto: number, m: Margen = SIN_MARGEN): Camara {
  const x0 = aX(oeste), x1 = aX(este), y0 = aY(norte), y1 = aY(sur);
  const libreX = Math.max(1, ancho - m.izquierda - m.derecha), libreY = Math.max(1, alto - m.arriba - m.abajo);
  const k = Math.min(libreX / Math.max(1e-6, x1 - x0), libreY / Math.max(1e-6, y1 - y0));
  return { k, dx: m.izquierda + libreX / 2 - ((x0 + x1) / 2) * k, dy: m.arriba + libreY / 2 - ((y0 + y1) / 2) * k };
}

/** Kilómetros entre dos coordenadas, en línea recta. */
export function kilometros(a: Coordenada, b: Coordenada): number {
  const dLat = (b[1] - a[1]) * RAD, dLon = (b[0] - a[0]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Si un punto cae dentro de un territorio. */
export function dentroDe([x, y]: Coordenada, anillo: readonly Coordenada[]): boolean {
  let si = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i], [xj, yj] = anillo[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) si = !si;
  }
  return si;
}

/** El encuadre que abarca unas coordenadas, con aire alrededor (en parte de su tamaño) y un tamaño mínimo en grados. */
export function encuadreDe(cs: readonly Coordenada[], aire = 0.14, minimo = 1): Encuadre {
  const lon = cs.map((c) => c[0]), lat = cs.map((c) => c[1]);
  let o = Math.min(...lon), e = Math.max(...lon), s = Math.min(...lat), n = Math.max(...lat);
  const faltaX = Math.max(0, minimo - (e - o)) / 2, faltaY = Math.max(0, minimo * 0.8 - (n - s)) / 2;
  o -= faltaX; e += faltaX; s -= faltaY; n += faltaY;
  const ax = (e - o) * aire, ay = (n - s) * aire;
  return [o - ax, s - ay, e + ax, n + ay];
}
