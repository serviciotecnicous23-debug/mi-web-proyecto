/**
 * La escuela de los profetas, el palacio del rey y la cámara de los sacerdotes por dentro (Jerusalén en
 * línea): se entra por su puerta en la ciudad y se camina por sus salas con el mismo motor de la casa
 * por dentro (casa/mundo-casa.ts). Cada edificio tiene su maestro que recibe (Isaías, Eliaquim y
 * Eleazar), sus personas trabajando y sus estaciones: círculos donde se hace cada servicio, con su
 * nombre a la vista.
 *
 * «Los hijos de los profetas dijeron a Eliseo: He aquí, el lugar en que moramos contigo nos es
 * estrecho.» (2 Reyes 6:1) · «…salió a ellos Eliaquim hijo de Hilcías, mayordomo, y Sebna escriba…»
 * (2 Reyes 18:18)
 */
import type { Camino } from "@shared/caminos";
import type { CatedraArea } from "@shared/catedras";
import type { Abertura, Colocado, Plano } from "@shared/casa-interior";
import type { NombreGente, Pose } from "../three/characters";
import type { Line } from "../data";

export type EdificioId = "escuela" | "palacio" | "camara";

export type EstacionDef = {
  id: string;
  nombre: string;
  icono: string;
  /** Celda (puede tener decimales) donde va el círculo. */
  x: number;
  z: number;
  color: string;
  /** «camino»: solo para quien sirve en el camino del edificio; «otros»: solo para los demás. */
  para?: "camino" | "otros";
  /** Lo que se dice al acercarse. */
  ayuda: string;
};

export type PersonaDef = {
  nombre?: string;
  x: number;
  z: number;
  /** Hacia dónde mira: 0 = sur (hacia la puerta), Math.PI = norte. */
  yaw: number;
  pose: Pose;
  variante: "hombre" | "mujer" | "anciano" | "nino" | "noble";
  manto: string;
  cabeza?: string;
  /** Se inclina y vuelve (trabaja). */
  trabaja?: boolean;
  /** Quien tiene su propia pintura sale tal cual (three/gente.ts). */
  modelo?: NombreGente;
  /** Lo alto de donde pone los pies (el rey, en la grada de su trono). */
  alto?: number;
};

export type EdificioDef = {
  id: EdificioId;
  nombre: string;
  icono: string;
  /** El camino que sirve en este edificio. */
  camino: Camino;
  estilo: "adobe" | "piedra";
  maestro: string;
  plano: Plano;
  piezas: Colocado[];
  personas: PersonaDef[];
  estaciones: EstacionDef[];
  /** La cátedra del maestro del edificio (la estación «catedra»). */
  catedra?: CatedraArea;
  saludo: (nombre: string, camino: Camino) => string;
};

const puertaS = (x: number, z: number): Abertura[] => [
  { x, z, lado: "S", piso: 0 },
  { x: x + 1, z, lado: "S", piso: 0 },
];
const paso = (x: number, z: number, lado: Abertura["lado"], n = 2): Abertura[] =>
  Array.from({ length: n }, (_, i) => (lado === "N" || lado === "S" ? { x: x + i, z, lado, piso: 0 as const } : { x, z: z + i, lado, piso: 0 as const }));
const p = (m: string, x: number, z: number, r: 0 | 1 | 2 | 3 = 0): Colocado => ({ m, x, z, r, p: 0 });

// ---------------------------------------------------------------- la escuela de los profetas
const ESCUELA_BASE: EdificioDef = {
  id: "escuela",
  nombre: "La escuela de los profetas",
  icono: "📜",
  camino: "profecia",
  estilo: "adobe",
  maestro: "Isaías",
  plano: {
    W: 20,
    D: 14,
    cuartos: [
      { id: "aula", nombre: "El aula de Isaías", x: 0, z: 0, w: 12, d: 8, piso: 0 },
      { id: "rollos", nombre: "La sala de los rollos", x: 12, z: 0, w: 8, d: 8, piso: 0 },
      { id: "entrada", nombre: "La entrada", x: 4, z: 8, w: 8, d: 6, piso: 0 },
      { id: "patio", nombre: "El patio de la olla", x: 12, z: 8, w: 8, d: 6, piso: 0, cielo: true },
    ],
    aberturas: [...paso(7, 7, "S"), ...paso(11, 3, "E"), ...paso(11, 10, "E"), ...paso(15, 7, "S"), ...puertaS(7, 13)],
    puerta: [7, 13],
    horno: [19, 8],
    arbol: [13, 12],
    maxMuebles: 80,
  },
  piezas: [
    // el aula: el atril de Isaías, la alfombra y los bancos de los alumnos
    p("atril", 6, 1),
    p("alfombra", 6, 2),
    p("banco-cedro", 1, 4),
    p("banco-cedro", 3, 4),
    p("banco-cedro", 1, 6),
    p("banco-cedro", 3, 6),
    p("banco-cedro", 9, 5),
    p("candelero", 0, 0),
    p("candelero", 11, 0),
    p("brasero", 0, 7),
    p("estera", 9, 1),
    // la sala de los rollos (el medio del muro del norte queda libre: ahí se pasa al aposento de oración)
    p("estante", 12, 0),
    p("estante", 18, 0),
    p("estante", 19, 1, 1),
    p("mesa", 13, 4),
    p("cojines", 13, 5),
    p("mesa", 17, 4),
    p("cojines", 18, 5),
    p("lampara-casa", 19, 3),
    // la entrada: la tinaja para lavarse los pies y la mesa de los mensajes
    p("tinaja", 4, 8),
    p("mesa", 9, 9),
    p("cesta", 11, 9),
    p("planta", 11, 13),
    p("banco-cedro", 4, 11, 1),
    // el patio: la olla grande (2 Reyes 4:38)
    p("olla", 16, 11),
    p("vasijas", 18, 8),
    p("cesta", 19, 12),
    p("banco-cedro", 17, 13),
  ],
  personas: [
    { nombre: "Isaías", x: 6.5, z: 0.55, yaw: 0, pose: "idle", variante: "anciano", manto: "#4a3b6a", cabeza: "#e8dcc0", modelo: "profeta" },
    { x: 1.5, z: 4.5, yaw: Math.PI, pose: "sit", variante: "hombre", manto: "#8a7a5a" },
    { x: 3.6, z: 4.5, yaw: Math.PI, pose: "sit", variante: "hombre", manto: "#7a6a4a" },
    { x: 2.4, z: 6.5, yaw: Math.PI, pose: "sit", variante: "nino", manto: "#9a8a6a" },
    { x: 4.2, z: 6.5, yaw: Math.PI, pose: "sit", variante: "hombre", manto: "#6a5a3a" },
    { x: 10.2, z: 5.5, yaw: Math.PI, pose: "sit", variante: "hombre", manto: "#8a6a4a" },
    { x: 13.5, z: 5.5, yaw: Math.PI, pose: "sit", variante: "hombre", manto: "#7a6a4a" },
    { nombre: "Miqueas de Moreset", x: 13.0, z: 1.15, yaw: 0, pose: "idle", variante: "anciano", manto: "#6b4a2e", cabeza: "#d9d4cc" },
    { nombre: "Un hijo de los profetas", x: 10.0, z: 8.45, yaw: 0, pose: "idle", variante: "hombre", manto: "#8a7a5a" },
    { x: 16.5, z: 12.3, yaw: Math.PI, pose: "bow", variante: "mujer", manto: "#9a6a3a", trabaja: true },
  ],
  estaciones: [
    { id: "memoria", nombre: "Memorizar con Isaías", icono: "📖", x: 6.5, z: 2.9, color: "#8fe08a", para: "camino", ayuda: "Isaías te enseña a guardar la Palabra: párate en el círculo frente a su atril." },
    { id: "maestro", nombre: "Hablar con Isaías", icono: "💬", x: 6.5, z: 2.9, color: "#8fe08a", para: "otros", ayuda: "Isaías recibe a quien viene a aprender." },
    { id: "rollos", nombre: "Estudios y exámenes", icono: "🎓", x: 15.0, z: 2.2, color: "#ffd166", ayuda: "El aula de Isaías: la clase de cada sección, su práctica y el examen final." },
    { id: "discernir", nombre: "Discernir con las Escrituras", icono: "🔎", x: 18.0, z: 6.6, color: "#9ad0ff", para: "camino", ayuda: "Escucha lo que dicen y examínalo con las Escrituras (1 Juan 4:1)." },
    { id: "mensaje", nombre: "Tomar un mensaje", icono: "✉️", x: 10.0, z: 10.7, color: "#ffb36b", para: "camino", ayuda: "Toma un mensaje de ánimo y llévalo a la casa marcada: la flecha te guía." },
    { id: "catedra", nombre: "Los oficios del profeta", icono: "📯", x: 13.0, z: 2.6, color: "#c9a8f0", para: "camino", ayuda: "Miqueas de Moreset te enseña qué hace un profeta y la historia de los profetas, empezando por lo que serviste hoy." },
  ],
  catedra: "oficios",
  saludo: (nombre, camino) =>
    camino === "profecia"
      ? `Isaías: «Bienvenido, ${nombre}. Aquí aprendemos a escuchar a Dios. En mi atril memorizamos la Palabra; en la sala de los rollos están los estudios, el discernimiento y Miqueas de Moreset, que enseña los oficios del profeta; en la entrada se toman los mensajes para el pueblo.»`
      : `Isaías: «Bienvenido, ${nombre}. Aquí estudian los hijos de los profetas. Los rollos de los estudios están en la sala del este: puedes estudiar y dar los exámenes.»`,
};

// ---------------------------------------------------------------- el palacio del rey (1 Reyes 7:1-12)
const PALACIO_BASE: EdificioDef = {
  id: "palacio",
  nombre: "El palacio del rey",
  icono: "👑",
  camino: "realeza",
  estilo: "piedra",
  maestro: "Eliaquim",
  plano: {
    W: 22,
    D: 16,
    cuartos: [
      { id: "escribas", nombre: "La sala de los escribas", x: 0, z: 0, w: 4, d: 8, piso: 0 },
      { id: "juicio", nombre: "El pórtico del juicio", x: 4, z: 0, w: 14, d: 11, piso: 0 },
      { id: "despensa", nombre: "La despensa del pan", x: 18, z: 0, w: 4, d: 8, piso: 0 },
      { id: "portico", nombre: "El pórtico de columnas", x: 6, z: 11, w: 10, d: 5, piso: 0 },
    ],
    aberturas: [...paso(10, 10, "S"), ...paso(4, 3, "O"), ...paso(17, 3, "E"), ...puertaS(10, 15)],
    puerta: [10, 15],
    horno: [21, 7],
    maxMuebles: 80,
  },
  piezas: [
    // el pórtico del juicio: el trono, la alfombra hasta la puerta y las columnas de cedro (1 Reyes 7:7)
    p("trono", 10, 0),
    p("alfombra", 10, 2),
    p("alfombra", 10, 4),
    p("alfombra", 10, 6),
    p("alfombra", 10, 8),
    p("columna", 6, 2),
    p("columna", 6, 5),
    p("columna", 6, 8),
    p("columna", 15, 2),
    p("columna", 15, 5),
    p("columna", 15, 8),
    p("candelero", 4, 0),
    p("candelero", 17, 0),
    p("brasero", 4, 10),
    p("brasero", 17, 10),
    p("banco-cedro", 7, 9),
    // el pórtico de columnas, a la entrada (1 Reyes 7:6)
    p("columna", 7, 12),
    p("columna", 14, 12),
    p("planta", 6, 15),
    p("planta", 15, 15),
    // la despensa del pan (la mesa deja libre el paso a los depósitos, al norte)
    p("mesa-pan", 19, 2),
    p("cesta", 21, 1),
    p("vasijas", 18, 0),
    p("tinaja", 21, 4),
    p("cesta", 18, 6),
    // la sala de los escribas (los estantes contra el muro del oeste: el del norte es el paso al archivo del reino)
    p("pupitre", 1, 3),
    p("estante", 0, 0, 3),
    p("estante", 0, 4, 3),
    p("lampara-casa", 3, 7),
    p("arcon", 0, 7),
  ],
  personas: [
    { nombre: "El rey Ezequías", x: 11, z: 0.95, yaw: 0, pose: "sit", variante: "noble", manto: "#5b2a6e", cabeza: "#e2b33c", modelo: "rey", alto: 0.36 },
    { nombre: "Eliaquim, mayordomo", x: 12.9, z: 2.6, yaw: -0.5, pose: "idle", variante: "noble", manto: "#27468f", cabeza: "#e8dcc0", modelo: "oficial" },
    { x: 9.2, z: 14.3, yaw: 0, pose: "idle", variante: "hombre", manto: "#7a2f2f", cabeza: "#5b3a2a" },
    { x: 12.8, z: 14.3, yaw: 0, pose: "idle", variante: "hombre", manto: "#7a2f2f", cabeza: "#5b3a2a" },
    // el pueblo que espera ser oído
    { x: 8.4, z: 5.6, yaw: Math.PI / 2, pose: "idle", variante: "mujer", manto: "#8a4a5a" },
    { x: 8.4, z: 6.6, yaw: Math.PI / 2, pose: "idle", variante: "anciano", manto: "#6a7a4a" },
    { x: 8.4, z: 7.6, yaw: Math.PI / 2, pose: "idle", variante: "hombre", manto: "#9a6a3a" },
    { x: 7.6, z: 9.5, yaw: Math.PI, pose: "sit", variante: "nino", manto: "#5a6a8a" },
    // el panadero y el escriba
    { x: 19.9, z: 3.4, yaw: Math.PI, pose: "bow", variante: "hombre", manto: "#9a8a6a", trabaja: true },
    { nombre: "Sebna, el escriba", x: 2.0, z: 4.45, yaw: Math.PI, pose: "sit", variante: "anciano", manto: "#5a5a6a" },
  ],
  estaciones: [
    { id: "audiencia", nombre: "Atender una audiencia", icono: "⚖️", x: 11, z: 4.0, color: "#c9a8f0", para: "camino", ayuda: "El rey oye al pueblo: atiende cada caso con verdad y misericordia." },
    { id: "maestro", nombre: "Hablar con Eliaquim", icono: "💬", x: 12.9, z: 4.2, color: "#c9a8f0", para: "otros", ayuda: "Eliaquim, el mayordomo, recibe a quien entra al palacio." },
    { id: "pan", nombre: "Tomar pan para los pobres", icono: "🍞", x: 20.0, z: 4.5, color: "#ffd166", para: "camino", ayuda: "Toma pan y repártelo a los pobres de la ciudad (hasta 3 a la vez)." },
    { id: "ley", nombre: "Copiar la ley", icono: "📜", x: 2.0, z: 5.7, color: "#9ad0ff", para: "camino", ayuda: "Junto a Sebna, el escriba, se copia la ley con cuidado (Deuteronomio 17:18)." },
    { id: "rollos", nombre: "Estudios y exámenes", icono: "🎓", x: 2.0, z: 1.7, color: "#ffd166", ayuda: "En la sala de los escribas, Eliaquim da la clase de los estudios y toma los exámenes." },
    { id: "catedra", nombre: "La cátedra de los reyes", icono: "👑", x: 12.9, z: 4.2, color: "#e2b33c", para: "camino", ayuda: "Eliaquim te enseña cómo debe gobernar un rey y la historia de los reyes, empezando por lo que serviste hoy." },
  ],
  catedra: "reyes",
  saludo: (nombre, camino) =>
    camino === "realeza"
      ? `Eliaquim: «Bienvenido al palacio, ${nombre}. Junto al trono se atienden las audiencias y, a mi lado, te enseño en la cátedra de los reyes; en la despensa del este se toma el pan para los pobres; en la sala de los escribas, al oeste, se copia la ley.»`
      : `Eliaquim: «Bienvenido al palacio del rey Ezequías, ${nombre}. Aquí sirven los siervos del rey. Si quieres servir al rey, crea un siervo del rey en la sala de Jerusalén.»`,
};

// ---------------------------------------------------------------- la cámara de los sacerdotes (2 Crónicas 31:11-12)
const CAMARA_BASE: EdificioDef = {
  id: "camara",
  nombre: "La cámara de los sacerdotes",
  icono: "🕯️",
  camino: "sacerdocio",
  estilo: "piedra",
  maestro: "Eleazar",
  plano: {
    W: 16,
    D: 12,
    cuartos: [
      { id: "aula", nombre: "La cátedra de Eleazar", x: 0, z: 0, w: 10, d: 7, piso: 0 },
      { id: "diezmos", nombre: "La cámara de los diezmos", x: 10, z: 0, w: 6, d: 7, piso: 0 },
      { id: "entrada", nombre: "La entrada", x: 4, z: 7, w: 7, d: 5, piso: 0 },
      { id: "panes", nombre: "El horno de los panes", x: 11, z: 7, w: 5, d: 5, piso: 0 },
    ],
    aberturas: [...paso(6, 6, "S"), ...paso(9, 2, "E"), ...paso(10, 9, "E"), ...paso(12, 6, "S"), ...puertaS(7, 11)],
    puerta: [7, 11],
    horno: [15, 11],
    maxMuebles: 80,
  },
  piezas: [
    // el aula: el atril de Eleazar, la alfombra, los bancos de los aprendices y los rollos de la ley
    p("atril", 4, 1),
    p("alfombra", 4, 2),
    p("banco-cedro", 1, 3),
    p("banco-cedro", 1, 5),
    p("banco-cedro", 6, 4),
    p("estante", 7, 0),
    p("candelero", 0, 0),
    p("candelero", 9, 6),
    p("brasero", 0, 6),
    // la cámara de los diezmos: el grano, el vino, el aceite y las cosas consagradas (2 Crónicas 31:5-12)
    p("vasijas", 10, 0),
    p("vasijas", 12, 0),
    p("cesta", 14, 0),
    p("cesta", 15, 1),
    p("tinaja", 15, 3),
    p("tinaja", 15, 4),
    p("arcon", 10, 6),
    p("lampara-casa", 14, 6),
    // la entrada: el agua para lavarse antes de servir (Éxodo 30:19) y el banco de los que esperan
    p("tinaja", 4, 7),
    p("banco-cedro", 4, 9, 1),
    p("planta", 10, 11),
    // el horno de los panes de la proposición (1 Crónicas 9:32)
    p("mesa-pan", 12, 8),
    p("cesta", 11, 11),
    p("vasijas", 15, 7),
  ],
  personas: [
    { nombre: "Eleazar", x: 4.5, z: 0.55, yaw: 0, pose: "idle", variante: "anciano", manto: "#efe6d2", cabeza: "#f7f2e6" },
    { x: 1.5, z: 3.5, yaw: Math.PI, pose: "sit", variante: "hombre", manto: "#efe6d2", cabeza: "#f7f2e6" },
    { x: 2.5, z: 5.5, yaw: Math.PI, pose: "sit", variante: "nino", manto: "#e8e0cc" },
    { x: 6.6, z: 4.5, yaw: Math.PI, pose: "sit", variante: "hombre", manto: "#efe6d2", cabeza: "#f7f2e6" },
    { nombre: "Conanías, el levita", x: 12.6, z: 3.3, yaw: Math.PI / 2, pose: "bow", variante: "hombre", manto: "#efe6d2", cabeza: "#1e4d8c", trabaja: true },
    { x: 13.9, z: 9.6, yaw: 0, pose: "bow", variante: "hombre", manto: "#e8e0cc", trabaja: true },
    { nombre: "Un levita portero", x: 9.4, z: 10.6, yaw: 0, pose: "idle", variante: "hombre", manto: "#efe6d2", cabeza: "#1e4d8c" },
  ],
  estaciones: [
    { id: "catedra", nombre: "La cátedra de Eleazar", icono: "📜", x: 4.5, z: 2.9, color: "#ffd25a", para: "camino", ayuda: "Eleazar te enseña el porqué de cada servicio del templo, empezando por lo que serviste hoy." },
    { id: "maestro", nombre: "Hablar con Eleazar", icono: "💬", x: 4.5, z: 2.9, color: "#ffd25a", para: "otros", ayuda: "Eleazar, anciano de los sacerdotes, recibe a quien entra a la cámara." },
    { id: "rollos", nombre: "Estudios y exámenes", icono: "🎓", x: 8.0, z: 1.7, color: "#ffd166", ayuda: "El aula de Eleazar: la clase de cada sección, su práctica y el examen final." },
    { id: "diezmos", nombre: "La cámara de los diezmos", icono: "🧺", x: 12.5, z: 5.0, color: "#f0b45a", ayuda: "Conanías guarda aquí los diezmos y las ofrendas, fielmente (2 Crónicas 31:12): es el tesoro del templo." },
    { id: "turnos", nombre: "Los turnos del sacerdocio", icono: "🎲", x: 6.0, z: 9.0, color: "#9ad0ff", para: "camino", ayuda: "Los cargos de la temporada y quién sirve más: los turnos se repartían por suertes (1 Crónicas 24:5)." },
  ],
  catedra: "sacerdotal",
  saludo: (nombre, camino) =>
    camino === "sacerdocio"
      ? `Eleazar: «Bienvenido a la cámara de los sacerdotes, ${nombre}. Frente a mi atril te enseño el porqué de lo que sirves en el templo; en la cámara del este, Conanías guarda los diezmos; en la entrada están los turnos del sacerdocio.»`
      : `Eleazar: «Bienvenido, ${nombre}. En esta cámara se preparan los sacerdotes para servir en la casa de Jehová. Los rollos de los estudios son para todos: puedes estudiar y dar los exámenes.»`,
};

// ---------------------------------------------------------------- los edificios crecieron (la gran restauración)
/**
 * Los tres edificios crecieron (pedido de Luis: se veían chicos comparados con el templo). Lo de antes se corre para
 * dejar lugar a tres salas nuevas en cada uno, que están en ruinas para cada persona y se restauran con trabajos
 * (shared/restauracion.ts): la escuela pasa de 20 × 14 a 28 × 22 celdas, el palacio de 22 × 16 a 30 × 24 y la cámara
 * de 16 × 12 a 22 × 19.
 */
function correr<T extends { x: number; z: number }>(l: T[], dx: number, dz: number): T[] {
  return l.map((o) => ({ ...o, x: o.x + dx, z: o.z + dz }));
}
const par = (v: [number, number], dx: number, dz: number): [number, number] => [v[0] + dx, v[1] + dz];

function ampliar(base: EdificioDef, dx: number, dz: number, mas: { W: number; D: number; cuartos: Plano["cuartos"]; aberturas: Abertura[] }): EdificioDef {
  const pl = base.plano;
  return {
    ...base,
    plano: {
      ...pl,
      W: mas.W,
      D: mas.D,
      cuartos: [...correr(pl.cuartos, dx, dz), ...mas.cuartos],
      aberturas: [...correr(pl.aberturas, dx, dz), ...mas.aberturas],
      puerta: par(pl.puerta, dx, dz),
      horno: par(pl.horno, dx, dz),
      arbol: pl.arbol ? par(pl.arbol, dx, dz) : undefined,
      maxMuebles: 160,
    },
    piezas: correr(base.piezas, dx, dz),
    personas: correr(base.personas, dx, dz),
    estaciones: correr(base.estaciones, dx, dz),
  };
}

/** La escuela: la biblioteca y el aposento de oración al norte, el patio del pozo al poniente. */
export const ESCUELA: EdificioDef = ampliar(ESCUELA_BASE, 8, 8, {
  W: 28,
  D: 22,
  cuartos: [
    { id: "biblioteca", nombre: "La biblioteca de los profetas", x: 8, z: 0, w: 12, d: 8, piso: 0 },
    { id: "aposento", nombre: "El aposento de oración", x: 20, z: 0, w: 8, d: 8, piso: 0 },
    { id: "pozo", nombre: "El patio del pozo", x: 0, z: 8, w: 8, d: 8, piso: 0, cielo: true },
  ],
  aberturas: [...paso(13, 8, "N"), ...paso(23, 8, "N"), ...paso(8, 11, "O")],
});

/** El palacio: el archivo del reino y los depósitos al norte, el huerto del rey al oriente. */
export const PALACIO: EdificioDef = ampliar(PALACIO_BASE, 0, 8, {
  W: 30,
  D: 24,
  cuartos: [
    { id: "archivo", nombre: "El archivo del reino", x: 0, z: 0, w: 11, d: 8, piso: 0 },
    { id: "depositos", nombre: "Los depósitos del rey", x: 11, z: 0, w: 11, d: 8, piso: 0 },
    { id: "huerto", nombre: "El huerto del rey", x: 22, z: 8, w: 8, d: 11, piso: 0, cielo: true },
  ],
  aberturas: [...paso(1, 8, "N"), ...paso(19, 8, "N"), ...paso(21, 12, "E")],
});

/** La cámara: la de los utensilios y la de los cantores al norte, el patio de la fuente al poniente. */
export const CAMARA: EdificioDef = ampliar(CAMARA_BASE, 6, 7, {
  W: 22,
  D: 19,
  cuartos: [
    { id: "utensilios", nombre: "La cámara de los utensilios", x: 6, z: 0, w: 8, d: 7, piso: 0 },
    { id: "cantores", nombre: "La cámara de los cantores", x: 14, z: 0, w: 8, d: 7, piso: 0 },
    { id: "lavatorio", nombre: "El patio de la fuente", x: 0, z: 7, w: 6, d: 7, piso: 0, cielo: true },
  ],
  aberturas: [...paso(9, 7, "N"), ...paso(18, 7, "N"), ...paso(6, 10, "O")],
});

export const EDIFICIOS: Record<EdificioId, EdificioDef> = { escuela: ESCUELA, palacio: PALACIO, camara: CAMARA };

/** Lo que dice el maestro a quien visita sin ser de su camino (lo orienta y lo invita). */
export function dialogoVisita(e: EdificioDef, nombre: string): Line[] {
  if (e.id === "camara")
    return [
      { quien: "eleazar", texto: `Bienvenido, ${nombre}. Soy Eleazar, anciano de los sacerdotes. Llevo el nombre de Eleazar hijo de Aarón, que tenía a su cargo el aceite del alumbrado, el incienso aromático y la ofrenda continua.`, ref: "Números 4:16" },
      { quien: "eleazar", texto: "En esta cámara los sacerdotes aprenden el porqué de cada servicio del templo. Los rollos de los estudios son para todos: puedes estudiar y dar los exámenes aquí." },
      { quien: "eleazar", texto: "Y si Dios te llama a servir en su casa, crea un sacerdote en la sala de Jerusalén. «Porque los labios del sacerdote han de guardar la sabiduría, y de su boca el pueblo buscará la ley».", ref: "Malaquías 2:7" },
    ];
  if (e.id === "escuela")
    return [
      { quien: "isaias", texto: `Bienvenido, ${nombre}. En esta escuela los hijos de los profetas aprenden a escuchar a Dios, a guardar su Palabra y a llevarla al pueblo con amor.` },
      { quien: "isaias", texto: "Los rollos de los estudios son para todos: entra a la sala del este, lee cada sección, practica y da el examen. Lo que apruebes vale para todos tus personajes." },
      { quien: "isaias", texto: "Y si Dios te llama a servir como profeta, crea un hijo de los profetas en la sala de Jerusalén. «Heme aquí, envíame a mí.»", ref: "Isaías 6:8" },
    ];
  return [
    { quien: "eliaquim", texto: `Bienvenido al palacio del rey Ezequías, ${nombre}. Junto al trono se atienden las audiencias del pueblo; en la despensa se prepara el pan para los pobres; en la sala de los escribas se copia la ley.` },
    { quien: "eliaquim", texto: "Esos servicios son de los siervos del rey. Si quieres servir aquí, crea un siervo del rey en la sala de Jerusalén." },
    { quien: "eliaquim", texto: "Recuerda lo que guarda al rey: «Misericordia y verdad guardan al rey, Y con clemencia se sustenta su trono.»", ref: "Proverbios 20:28" },
  ];
}

/** Las estaciones que ve cada uno según su camino. */
export function estacionesPara(e: EdificioDef, camino: Camino): EstacionDef[] {
  return e.estaciones.filter((s) => !s.para || (s.para === "camino") === (camino === e.camino));
}

/**
 * La estación que toca ahora en los primeros pasos del camino (para resaltarla), o «salir» si lo que
 * sigue es afuera (orar en el monte, entregar el mensaje o repartir el pan). null si no hay guía.
 */
export function siguienteEstacion(e: EdificioDef, camino: Camino, o: { pasos: number; llevaMensaje: boolean; panes: number }): string | null {
  if (camino !== e.camino) return null;
  // en la cámara, lo que toca es la cátedra de Eleazar
  if (e.id === "camara") return "catedra";
  if (o.llevaMensaje || o.panes > 0) return "salir";
  // terminados los primeros pasos, lo que sigue es la cátedra del maestro (si el edificio tiene)
  if (o.pasos >= 3) return e.catedra ? "catedra" : null;
  if (camino === "profecia") return o.pasos === 0 ? "memoria" : o.pasos === 1 ? "salir" : "mensaje";
  return o.pasos === 0 ? "audiencia" : o.pasos === 1 ? "pan" : "ley";
}
