/**
 * El motor de prácticas de la academia (docs/academia-practicas.md). Cada lección tiene su práctica, hecha con lo que
 * esa lección enseña: actividades de 15 piezas (tarjetas, completar, relacionar, clasificar…), cada una ligada a un
 * objetivo de la lección y con dos versiones o más. Aquí está lo que comparten el servidor y las pantallas:
 * - las piezas y sus nombres;
 * - lo que ve el alumno de cada actividad (sin las respuestas) y lo que se le devuelve al contestar;
 * - el calendario de los repasos (1, 3, 7, 15, 30 y 60 días), las estrellas y el estado de cada objetivo;
 * - los pesos de la nota cuando las prácticas cuentan.
 * Las respuestas viven solo en el servidor (server/academia/practicas/) y se devuelven después de contestar; las
 * califica server/academia-practicas-calificar.ts.
 */
import type { LogroNuevo, Personaje } from "./academia-logros";
import type { Aspecto } from "./academia-personaje";
import type { NivelN, Pesos } from "./academia-base";
import type { MapaVista } from "./academia-atlas";
import type { AvisoTutor, FichaTutor, ResultadoTutor } from "./academia-tutor";

// ---------------------------------------------------------------- las piezas

export const PIEZAS = [
  "tarjetas", "completa", "relaciona", "clasifica", "ordena", "verdad", "error", "situacion", "explica",
  "linea", "mapa-ideas", "mapa", "pasaje", "escenario", "caso",
] as const;
export type Pieza = (typeof PIEZAS)[number];

export const NOMBRE_PIEZA: Record<Pieza, string> = {
  tarjetas: "Tarjetas de ideas",
  completa: "Completa la idea",
  relaciona: "Relaciona",
  clasifica: "Clasifica",
  ordena: "Ordena",
  verdad: "¿Verdad o error?",
  error: "Encuentra el error",
  situacion: "Situación",
  explica: "Explícalo con tus palabras",
  linea: "Línea del tiempo",
  "mapa-ideas": "Mapa de ideas",
  mapa: "En el mapa",
  pasaje: "Marca en el pasaje",
  escenario: "Escenario ministerial",
  caso: "Caso de estudio",
};

/** La consigna de cada pieza cuando la actividad no trae una propia. */
export const CONSIGNA_PIEZA: Record<Pieza, string> = {
  tarjetas: "Lee la pregunta y toca la respuesta correcta.",
  completa: "Toca una palabra y luego el espacio donde va.",
  relaciona: "Une cada idea de la izquierda con la que le corresponde.",
  clasifica: "Lleva cada frase a su grupo.",
  ordena: "Pon los pasos en su orden.",
  verdad: "¿Es verdad o es un error?",
  error: "Una de estas frases tiene un error. Tócala.",
  situacion: "¿Qué harías o qué dirías?",
  explica: "Escribe tu respuesta con tus palabras.",
  linea: "Ordena los hechos en el tiempo, del primero al último.",
  "mapa-ideas": "Elige cómo se une cada idea con la otra.",
  mapa: "Lee la pregunta y toca el lugar en el mapa.",
  pasaje: "Toca las palabras del texto que responden.",
  escenario: "Decide qué hacer en cada momento.",
  caso: "Lee el caso y responde paso a paso.",
};

/**
 * Las piezas que no se califican. Desde el 26-nov ninguna: las tarjetas se juegan como Relámpago (tres respuestas, sin
 * trampa) dentro de la práctica que cuenta.
 */
export const PIEZAS_FORMATIVAS: readonly Pieza[] = [];
export const esCalificable = (p: Pieza) => !PIEZAS_FORMATIVAS.includes(p);

/**
 * Las formas de jugar cada pieza (23-nov, pedido de Luis: «que cada avance sea una actividad diferente»). El mismo
 * contenido de la lección se juega de varias formas, elegidas al azar en cada intento, así que nadie sabe con qué se va
 * a encontrar. Todas se califican de 0 a 1 y cuentan igual para el dominio y la nota.
 */
export const FORMATOS = {
  tarjetas: ["relampago"],
  completa: ["banco", "elige", "escribe", "anagrama", "sopa", "crucigrama", "arma", "adivina"],
  relaciona: ["parejas", "elige-pareja", "memoria", "carrera"],
  clasifica: ["recuadros", "desliza", "intruso", "atrapa"],
  ordena: ["lista", "escalones", "donde-va"],
  verdad: ["verdad-o-error", "cual-falsa", "globos", "laberinto"],
  error: ["frases", "detective"],
  situacion: ["opciones", "chat"],
  explica: ["texto"],
  linea: ["lista", "escalones", "donde-va"],
  "mapa-ideas": ["normal"],
  mapa: ["lugar"],
  pasaje: ["normal"],
  escenario: ["normal"],
  caso: ["normal"],
} as const satisfies Record<Pieza, readonly string[]>;
export type Formato = (typeof FORMATOS)[Pieza][number];

/** Las formas que no van en la práctica que cuenta (escribir la palabra exacta es más difícil: es para aprender). */
export const FORMATOS_SOLO_PARA_APRENDER: readonly Formato[] = ["escribe"];

/**
 * Formas retiradas: los globos (12-dic-2026), que enseñaban poco y no daban tiempo de leer las frases, y la memoria
 * (26-dic-2026), que confundía: contaba más acordarse de dónde estaba cada carta que saber la lección. No salen en ningún
 * intento nuevo, y una práctica a medias que las traía las arma en otra forma al seguir (`rearmada`). Se quedan en el
 * catálogo solo para calificar a quien tenga la página abierta desde antes.
 */
export const FORMATOS_RETIRADOS: readonly Formato[] = ["globos", "memoria"];

/** El nombre de cada forma de jugar (la etiqueta de arriba de la actividad). */
export const NOMBRE_FORMATO: Record<Formato, string> = {
  relampago: "Relámpago",
  banco: "Completa la idea",
  elige: "Elige la palabra",
  escribe: "Escríbela",
  anagrama: "Anagrama",
  sopa: "Sopa de letras",
  crucigrama: "Crucigrama",
  arma: "Arma la frase",
  adivina: "Adivina la palabra",
  parejas: "Relaciona",
  "elige-pareja": "Elige la pareja",
  memoria: "Memoria",
  carrera: "Carrera de asociaciones",
  recuadros: "Clasifica",
  desliza: "Desliza",
  intruso: "¿Cuál no va?",
  atrapa: "¡Atrápalas!",
  lista: "Ordena",
  escalones: "Escalones",
  "donde-va": "¿Dónde va?",
  "verdad-o-error": "¿Verdad o error?",
  "cual-falsa": "¿Cuál es falsa?",
  globos: "Globos",
  laberinto: "Laberinto",
  frases: "Encuentra el error",
  detective: "Detective",
  opciones: "Situación",
  chat: "Conversación",
  texto: "Explícalo con tus palabras",
  lugar: "En el mapa",
  normal: "Práctica",
};

/** Cómo se juega cada forma, en una frase (se ve arriba de la actividad y en la primera vez, más grande). */
export const COMO_SE_JUEGA: Record<Formato, string> = {
  relampago: "Lee la pregunta y toca la respuesta correcta.",
  banco: "Toca una palabra de abajo y después el espacio donde va.",
  elige: "En cada espacio, toca la palabra que va.",
  escribe: "Escribe en cada espacio la palabra que falta.",
  anagrama: "Las letras de la palabra que falta están revueltas: tócalas en orden.",
  sopa: "Busca en la sopa las palabras de la lista y completa la frase con las que van.",
  crucigrama: "Escribe cada palabra del crucigrama con su pista.",
  arma: "Toca los trozos en orden para armar la idea.",
  adivina: "Adivina la palabra que falta letra por letra: cada letra que no está gasta una gota de aceite de la lámpara.",
  parejas: "Toca una idea de la izquierda y después su pareja de la derecha.",
  "elige-pareja": "Toca lo que corresponde a la idea de arriba.",
  memoria: "Destapa dos cartas: si van juntas, quedan a la vista.",
  carrera: "Las ideas salen de a una en la pista: toca abajo la que va con cada una.",
  recuadros: "Toca una frase y después el recuadro del grupo donde va.",
  desliza: "Lleva cada frase a su lado: deslízala o toca el grupo.",
  intruso: "Tres frases van juntas y una no. Toca la que no va.",
  atrapa: "Toca las frases que van en la cesta y deja fuera las demás.",
  lista: "Pon los pasos en orden: arrástralos o usa las flechas.",
  escalones: "Arma la escalera: toca lo que va en cada escalón, del primero al último.",
  "donde-va": "Un paso se salió de la lista. Toca el lugar donde va.",
  "verdad-o-error": "¿Es verdad o es un error? Desliza o toca.",
  "cual-falsa": "Toca la frase que se pide.",
  globos: "Los globos suben con frases: revienta solo las que son verdad.",
  laberinto: "En cada cruce del laberinto, entra por la puerta que dice la verdad.",
  frases: "Una de estas frases tiene un error. Tócala.",
  detective: "Lee el texto como un detective y toca la frase que tiene un error.",
  opciones: "Elige qué harías o qué dirías.",
  chat: "Te escribieron: elige tu respuesta.",
  texto: "Escribe tu respuesta con tus palabras.",
  lugar: "Lee la pregunta y toca el lugar en el mapa.",
  normal: "",
};

/** Las piezas que se responden en varios pasos (cada paso con su devolución). */
export const PIEZAS_POR_PASOS: readonly Pieza[] = ["verdad", "mapa", "escenario", "caso"];

/**
 * La modalidad de cada intento (se elige al azar): cambia cómo se ven el avance y los puntos, nunca la nota, y ninguna
 * hace más fácil ni más difícil una actividad (nada de comodines).
 * - camino: la llama que avanza;
 * - escalera: cada acierto sube un escalón y cada error baja uno; arriba hay un premio de puntos;
 * - racha: los aciertos seguidos multiplican los puntos (×2 desde 3, ×3 desde 6);
 * - reloj: responder en menos de 20 segundos da puntos de más (nunca en la que cuenta: ahí no hay reloj);
 * - concurso: una escalera de premios con dos seguros; cada actividad bien hecha sube un escalón (4-dic);
 * - ruleta: antes de cada actividad, la ruleta cae en un desafío de puntos para esa actividad;
 * - cajas: las actividades son cajas cerradas; el alumno elige cuál abrir y cada una guarda un premio;
 * - escape: una sala cerrada; cada actividad bien hecha enciende una casilla del candado.
 * Las cuatro últimas cuentan por actividad (no por paso): una actividad sale bien con el 80 % (`ACIERTO_MODALIDAD`).
 */
export const MODALIDADES = ["camino", "escalera", "racha", "reloj", "concurso", "ruleta", "cajas", "escape"] as const;
export type Modalidad = (typeof MODALIDADES)[number];
export const NOMBRE_MODALIDAD: Record<Modalidad, { nombre: string; regla: string }> = {
  camino: { nombre: "El camino de la llama", regla: "Cada actividad enciende un poco más la llama." },
  escalera: { nombre: "Escalera de fuego", regla: "Cada acierto sube un escalón y cada error baja uno. Llega arriba para el premio." },
  racha: { nombre: "Racha encendida", regla: "Los aciertos seguidos multiplican tus puntos: ×2 desde 3 y ×3 desde 6." },
  reloj: { nombre: "Contra el reloj", regla: "Si respondes bien en menos de 20 segundos, ganas puntos de más." },
  concurso: { nombre: "Concurso de conocimientos", regla: "Cada actividad bien hecha sube un escalón de premios; si fallas, bajas al último seguro." },
  ruleta: { nombre: "Ruleta de desafíos", regla: "Antes de cada actividad gira la ruleta: te toca un desafío de puntos para esa actividad." },
  cajas: { nombre: "Abre las cajas", regla: "Cada caja guarda una actividad y un premio: tú eliges cuál abrir. Algunas esconden ×2." },
  escape: { nombre: "Sala de escape", regla: "Estás en una sala cerrada: cada acierto enciende un número del candado. Con el 70 % abres la puerta." },
};

/**
 * La versión del reproductor de las prácticas. Un teléfono con la página abierta desde antes de una publicación tiene el
 * reproductor de antes, que no sabe jugar las formas ni las modalidades nuevas: el servidor se las da solo al reproductor
 * que dice conocerlas (manda `reproductor` al empezar; el que no manda nada es el de antes, la versión 1).
 * - 2 (4-dic): el laberinto, la carrera de asociaciones, el concurso, la ruleta, las cajas y la sala de escape.
 * - 3 (8-dic): la sopa de letras con la lista a la vista (y la frase que se completa con lo que se encuentra).
 * - 4 (26-dic): «En el mapa», con los mapas del atlas.
 */
export const REPRODUCTOR = 4;
const DESDE_REPRODUCTOR: Partial<Record<Formato | Modalidad, number>> = { laberinto: 2, carrera: 2, concurso: 2, ruleta: 2, cajas: 2, escape: 2, sopa: 3, lugar: 4 };
/** Si un reproductor sabe jugar una forma o una modalidad (las de siempre, todos). */
export const conoce = (reproductor: number, x: Formato | Modalidad) => (DESDE_REPRODUCTOR[x] ?? 1) <= reproductor;
/** La versión del reproductor que mandó el teléfono (sin nada, la de antes). */
export const reproductorDe = (x: unknown) => {
  const n = Number(x);
  return Number.isInteger(n) && n >= 1 ? n : 1;
};

/** Las modalidades que pueden tocar en un modo (el reto de dominio va sin adornos; en la que cuenta no hay reloj). */
export function modalidadesPara(modo: ModoPractica, reproductor: number = REPRODUCTOR): Modalidad[] {
  // (el repaso con el tutor tampoco: va con calma, una actividad a la vez)
  if (modo === "reto" || modo === "tutor") return ["camino"];
  return MODALIDADES.filter((x) => (modo !== "cuenta" || x !== "reloj") && conoce(reproductor, x));
}

/** Una actividad sale bien para el concurso, la ruleta, las cajas y la sala de escape: con el 80 % (como el dominio). */
export const ACIERTO_MODALIDAD = 0.8;
export const salioBien = (puntaje: number | null | undefined) => (puntaje ?? 0) >= ACIERTO_MODALIDAD - 1e-9;

/** Un número fijo de 0 a k-1 para una semilla (la ruleta, las cajas y el candado salen igual al volver a la práctica). */
export function sorteo(semilla: number, k: number): number {
  let t = (Math.imul((semilla | 0) ^ 0x2545f491, 0x9e3779b1) + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) % Math.max(1, Math.floor(k));
}

/** Los números de 0 a n-1 mezclados, siempre igual para la misma semilla. */
function barajar(n: number, semilla: number): number[] {
  const out = Array.from({ length: Math.max(0, n) }, (_, i) => i);
  for (let i = out.length - 1; i > 0; i--) {
    const j = sorteo(semilla + i * 7919, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** «Concurso»: los premios de la escalera, uno por actividad (10, 20, 30, 50, 75, 100, 150…). */
const PREMIOS = [10, 20, 30, 50, 75, 100, 150, 200, 250, 300, 400, 500];
export function premiosConcurso(total: number): number[] {
  return Array.from({ length: Math.max(1, Math.floor(total)) }, (_, k) => PREMIOS[k] ?? PREMIOS[PREMIOS.length - 1] + (k - PREMIOS.length + 1) * 100);
}
/** Los escalones seguros (al tercio y a los dos tercios): un error no baja de ahí. */
export function segurosConcurso(total: number): number[] {
  return [...new Set([Math.round(total / 3), Math.round((2 * total) / 3)])].filter((s) => s >= 1 && s < total);
}
/**
 * El escalón del concurso después de una actividad: con el 80 % sube uno; a medias (50 a 79 %) se queda, como en la
 * escalera de fuego; con un error baja al último seguro que ya pasó (o al comienzo).
 */
export function escalonConcurso(escalon: number, puntaje: number, total: number): number {
  if (salioBien(puntaje)) return Math.min(total, escalon + 1);
  if (puntaje >= 0.5) return escalon;
  return Math.max(0, ...segurosConcurso(total).filter((s) => s <= escalon));
}
/** El escalón al que se llega con los puntajes de las actividades, en el orden en que se hicieron. */
export const escalonDe = (puntajes: number[], total: number) => puntajes.reduce((e, p) => escalonConcurso(e, p, total), 0);
/** El premio de un escalón (0 antes del primero). */
export const premioDe = (escalon: number, total: number) => (escalon >= 1 ? premiosConcurso(total)[Math.min(escalon, total) - 1] : 0);

/** «Ruleta de desafíos»: los desafíos (solo puntos, y solo si la actividad sale bien) y los gajos de la rueda. */
export type ClaveDesafio = "doble" | "mas5" | "mas10" | "oro";
export const DESAFIOS: Record<ClaveDesafio, { corto: string; nombre: string; detalle: string; breve: string; valor: number }> = {
  doble: { corto: "×2", nombre: "Puntos dobles", detalle: "Si la haces bien, sus puntos valen el doble.", breve: "Puntos dobles si la haces bien", valor: 2 },
  mas5: { corto: "+5", nombre: "Más 5", detalle: "Si la haces bien, ganas 5 puntos de más.", breve: "+5 puntos si la haces bien", valor: 5 },
  mas10: { corto: "+10", nombre: "Más 10", detalle: "Si la haces bien, ganas 10 puntos de más.", breve: "+10 puntos si la haces bien", valor: 10 },
  oro: { corto: "Oro", nombre: "Pregunta de oro", detalle: "Si la haces bien, ganas 15 puntos de más.", breve: "Pregunta de oro: +15 si la haces bien", valor: 15 },
};
/** Los ocho gajos de la ruleta, en orden alrededor de la rueda (el de oro es uno solo). */
export const GAJOS_RULETA: readonly ClaveDesafio[] = ["mas5", "doble", "mas10", "mas5", "oro", "mas10", "doble", "mas5"];
/** El gajo en que cae la ruleta antes de una actividad (siempre el mismo para el mismo intento y actividad). */
export function gajoRuleta(intento: number, n: number): number {
  return sorteo(intento * 104729 + n * 7919 + 31, GAJOS_RULETA.length);
}
/** Los puntos que da un desafío al terminar la actividad (`base`: los puntos que ganó en ella). */
export function puntosDesafio(clave: ClaveDesafio, puntaje: number, base: number): number {
  if (!salioBien(puntaje)) return 0;
  return clave === "doble" ? Math.max(0, base) : DESAFIOS[clave].valor;
}

/** «Abre las cajas»: el premio que guarda cada caja (una de cada cuatro, al menos una, esconde ×2; las otras, 5 a 20). */
export function premioCaja(intento: number, n: number, total: number): { doble: boolean; valor: number } {
  const dobles = new Set(barajar(total, intento * 31 + 7).slice(0, Math.max(1, Math.round(total / 4))));
  if (dobles.has(n)) return { doble: true, valor: 2 };
  return { doble: false, valor: [5, 10, 15, 20][sorteo(intento * 131 + n * 17 + 3, 4)] };
}
/** Los puntos de una caja al terminar su actividad (solo si sale bien; ×2 dobla los puntos que ganó en ella). */
export function puntosCaja(caja: { doble: boolean; valor: number }, puntaje: number, base: number): number {
  if (!salioBien(puntaje)) return 0;
  return caja.doble ? Math.max(0, base) : caja.valor;
}

/** «Sala de escape»: con el 70 % de las casillas del candado encendidas se abre la puerta y se ganan 50 puntos. */
export const ESCAPE = { porcentaje: 70, premio: 50 } as const;
export const escapa = (encendidas: number, total: number) => total > 0 && encendidas * 100 >= total * ESCAPE.porcentaje;
/** Los números del código del candado (uno por casilla; siempre los mismos para el mismo intento). */
export const codigoCandado = (intento: number, total: number) => Array.from({ length: Math.max(0, total) }, (_, k) => sorteo(intento * 613 + k * 97 + 5, 10));

// ---------------------------------------------------------------- las reglas

export const PRACTICAS = {
  /** Desde este porcentaje, un objetivo queda dominado (y la lección gana su segunda estrella). */
  domina: 80,
  /** Desde este porcentaje, el reto de dominio de una lección queda dominado (y da su parte de los puntos extra). */
  retoDomina: 90,
  /** Fallos del mismo objetivo que ponen al alumno en «Necesitan ayuda». */
  fallosAyuda: 3,
  /**
   * (31-dic) La segunda oportunidad: al terminar la práctica de una lección, lo que se falló vuelve hasta que salga, y como
   * mucho estas vueltas. Con la nota ya guardada: ahí nada cuenta.
   */
  vueltasSegunda: 2,
} as const;

/**
 * (17-dic) «tutor»: el repaso de los errores con el tutor (shared/academia-tutor.ts): no entra en la nota de la lección.
 * (24-dic) «dia»: la práctica del día, retirada (no daba nota y confundía). Quedan las que ya se hicieron, con sus puntos.
 */
export type ModoPractica = "guiada" | "cuenta" | "dia" | "mision" | "reto" | "tutor";
export const NOMBRE_MODO: Record<ModoPractica, string> = {
  guiada: "Práctica guiada",
  cuenta: "Práctica de la lección",
  dia: "Práctica del día",
  mision: "Misión de la materia",
  reto: "Reto de dominio",
  tutor: "Repaso con tu tutor",
};

/**
 * Los puntos extra de una materia aprobada (el reto de dominio, 26-nov): lo que le falta para 100, en la parte de las
 * lecciones con el reto dominado. Con todos dominados, la nota llega a 100.
 */
export function extraDeLecciones(base: number, dominadas: number, lecciones: number): number {
  if (!lecciones || base >= 100) return 0;
  return Math.round(((100 - Math.max(0, base)) * Math.max(0, Math.min(dominadas, lecciones))) / lecciones);
}

// ---------------------------------------------------------------- lo que ve el alumno

export type EscenaVista = { id: string; narra: string; pregunta: string; opciones: string[] };
export type PasoCasoVista =
  | { tipo: "situacion"; pregunta: string; opciones: string[] }
  | { tipo: "explica"; pregunta: string; min: number; max: number };

/** Una actividad como la ve el alumno: sin las respuestas (las piezas por pasos muestran un paso a la vez). */
export type ItemVista = { consigna: string } & (
  | { pieza: "tarjetas"; formato: "relampago"; pregunta: string; opciones: string[]; paso: number; pasos: number }
  | { pieza: "completa"; formato: "banco"; partes: (string | { hueco: number })[]; banco: string[] }
  | { pieza: "completa"; formato: "elige"; partes: (string | { hueco: number })[]; opciones: string[][] }
  | { pieza: "completa"; formato: "escribe"; partes: (string | { hueco: number })[]; letras: number[]; iniciales: string[] }
  | { pieza: "completa"; formato: "anagrama"; partes: (string | { hueco: number })[]; hueco: number; hechas: string[]; letras: string[]; paso: number; pasos: number }
  | { pieza: "completa"; formato: "sopa"; partes: (string | { hueco: number })[]; filas: string[]; buscar: number; palabras?: { texto: string; grupo: "frase" | "leccion" }[] }
  | { pieza: "completa"; formato: "crucigrama"; partes: (string | { hueco: number })[]; filas: number; columnas: number; palabras: { n: number; hueco: number; fila: number; col: number; dir: "h" | "v"; largo: number }[] }
  | { pieza: "completa"; formato: "arma"; trozos: string[] }
  | { pieza: "completa"; formato: "adivina"; partes: (string | { hueco: number })[]; hueco: number; patron: (string | null)[]; dichas: string[]; fallos: number; gotas: number }
  | { pieza: "relaciona"; formato: "parejas"; izquierda: string[]; derecha: string[] }
  | { pieza: "relaciona"; formato: "elige-pareja"; idea: string; opciones: string[]; paso: number; pasos: number }
  | { pieza: "relaciona"; formato: "memoria"; cartas: string[]; descubiertas: number[]; fallos: number; paso: number; pasos: number }
  /** (la carrera) `idea`: la que corre en la pista; `opciones`: las de la derecha que quedan; `hechas`: las parejas ya resueltas */
  | { pieza: "relaciona"; formato: "carrera"; idea: string; opciones: string[]; hechas: { idea: string; pareja: string; acierto: boolean }[]; paso: number; pasos: number }
  | { pieza: "clasifica"; formato: "recuadros"; grupos: string[]; frases: string[] }
  | { pieza: "clasifica"; formato: "desliza"; grupos: string[]; frase: string; paso: number; pasos: number }
  | { pieza: "clasifica"; formato: "intruso"; frases: string[]; paso: number; pasos: number }
  | { pieza: "clasifica"; formato: "atrapa"; pregunta: string | null; grupo: string; frases: string[] }
  | { pieza: "ordena"; formato: "lista"; pasos: string[] }
  | { pieza: "ordena" | "linea"; formato: "escalones"; colocados: string[]; opciones: string[]; paso: number; pasos: number }
  | { pieza: "ordena" | "linea"; formato: "donde-va"; suelto: string; lista: string[]; paso: number; pasos: number }
  | { pieza: "verdad"; formato: "verdad-o-error"; afirmacion: string; paso: number; pasos: number }
  | { pieza: "verdad"; formato: "cual-falsa"; busca: "falsa" | "verdad"; afirmaciones: string[]; paso: number; pasos: number }
  | { pieza: "verdad"; formato: "globos"; frases: string[] }
  /** (el laberinto) las dos puertas del cruce en que va y cómo le fue en los cruces de antes (pasado al primer intento) */
  | { pieza: "verdad"; formato: "laberinto"; puertas: string[]; pasados: boolean[]; paso: number; pasos: number }
  | { pieza: "error"; formato: "frases" | "detective"; frases: string[] }
  | { pieza: "situacion"; formato: "opciones" | "chat"; caso: string; pregunta: string; opciones: string[] }
  | { pieza: "explica"; formato: "texto"; pregunta: string; min: number; max: number }
  | { pieza: "linea"; formato: "lista"; eventos: string[] }
  | { pieza: "mapa-ideas"; formato: "normal"; nodos: { id: string; texto: string; x: number; y: number }[]; enlaces: { de: string; a: string }[]; relaciones: string[] }
  /** (el mapa) sus lugares, con su nombre, y los que ya se preguntaron; con `ruta`, el camino los va uniendo */
  | { pieza: "mapa"; formato: "lugar"; pregunta: string; mapa: MapaVista; hechos: string[]; ruta: boolean; paso: number; pasos: number }
  | { pieza: "pasaje"; formato: "normal"; ref: string; palabras: string[]; cuantas: number }
  | { pieza: "escenario"; formato: "normal"; situacion: string; escena: EscenaVista; paso: number }
  | { pieza: "caso"; formato: "normal"; titulo: string; relato: string[]; actual: PasoCasoVista; paso: number; pasos: number }
);

/**
 * Lo que manda el alumno al contestar (los índices son los del orden en que se le mostró). Según la forma de jugar:
 * `opcion` (relámpago, elige la pareja, escalones, la carrera; en ¿dónde va?, el lugar), `grupo` (desliza), `frase`
 * (¿cuál no va?, ¿cuál es falsa?), `puerta` (el laberinto), o el campo de siempre de la pieza.
 */
export type RespuestaPractica =
  | { pieza: "tarjetas"; opcion: number }
  | { pieza: "completa"; huecos?: string[]; trazos?: number[][]; orden?: number[]; letra?: string; ayudas?: number[] }
  | { pieza: "relaciona"; pares?: number[]; opcion?: number; cartas?: number[] }
  | { pieza: "clasifica"; grupos?: number[]; grupo?: number; frase?: number; atrapadas?: number[] }
  | { pieza: "ordena"; orden?: number[]; opcion?: number }
  | { pieza: "verdad"; verdad?: boolean; frase?: number; reventadas?: number[]; puerta?: number }
  | { pieza: "error"; frase: number }
  | { pieza: "situacion"; opcion: number }
  | { pieza: "explica"; texto: string }
  | { pieza: "linea"; orden?: number[]; opcion?: number }
  | { pieza: "mapa-ideas"; relaciones: number[] }
  | { pieza: "mapa"; lugar: string }
  | { pieza: "pasaje"; palabras: number[] }
  | { pieza: "escenario"; opcion: number }
  | { pieza: "caso"; opcion?: number; texto?: string };

/** La corrección de cada pieza (lo que se marca en pantalla después de contestar). */
export type Correccion =
  | { pieza: "tarjetas"; correcta: number }
  | { pieza: "completa"; formato?: undefined; correctas: string[]; marcas: boolean[]; error: string | null }
  | { pieza: "completa"; formato: "anagrama"; correcta: string; bien: boolean }
  | { pieza: "completa"; formato: "sopa"; elegidas: { texto: string; trazo: number[]; bien: boolean }[]; faltan: { texto: string; trazo: number[] }[]; palabras: string[]; marcas?: boolean[]; dadas?: string[]; error?: string | null; ayudas?: number[] }
  | { pieza: "completa"; formato: "arma"; correcto: number[]; texto: string }
  | { pieza: "completa"; formato: "adivina"; letra: string; acierto: boolean; palabra: string | null; resuelta: boolean | null }
  | { pieza: "relaciona"; formato?: undefined; correctas: number[]; marcas: boolean[] }
  | { pieza: "relaciona"; formato: "elige-pareja"; correcta: number }
  | { pieza: "relaciona"; formato: "memoria"; cartas: number[]; par: boolean }
  | { pieza: "relaciona"; formato: "carrera"; correcta: number }
  | { pieza: "clasifica"; formato?: undefined; correctas: number[]; marcas: boolean[]; explicas: (string | null)[] }
  | { pieza: "clasifica"; formato: "desliza"; grupo: number; explica: string | null }
  | { pieza: "clasifica"; formato: "intruso"; intruso: number; grupoDe: string; grupoDeLasOtras: string }
  | { pieza: "clasifica"; formato: "atrapa"; deGrupo: boolean[]; atrapadas: number[] }
  | { pieza: "ordena"; formato?: undefined; correcto: number[] }
  | { pieza: "ordena" | "linea"; formato: "escalones" | "donde-va"; correcta: number }
  | { pieza: "verdad"; formato?: undefined; verdad: boolean }
  | { pieza: "verdad"; formato: "cual-falsa"; correcta: number }
  | { pieza: "verdad"; formato: "globos"; verdaderas: boolean[]; reventadas: number[]; explicas: string[] }
  /** (el laberinto) la puerta buena del cruce y, al salir, el recorrido entero con la explicación de cada error */
  | { pieza: "verdad"; formato: "laberinto"; correcta: number; recorrido: { verdadera: string; falsa: string; acierto: boolean; explica: string }[] | null }
  | { pieza: "error"; malo: number; correccion: string }
  | { pieza: "situacion"; correcta: number; explicas: string[] }
  | { pieza: "explica"; nota: number; ideas: { texto: string; ok: boolean; medio?: boolean }[]; avisos: string[]; modelo: string }
  | { pieza: "linea"; formato?: undefined; correcto: number[]; fechas: string[] }
  | { pieza: "mapa-ideas"; correctas: number[]; marcas: boolean[] }
  | { pieza: "mapa"; lugar: string; bien: boolean }
  | { pieza: "pasaje"; correctas: number[] }
  | { pieza: "escenario"; valor: 0 | 1 | 2; mejor: number; explicas: string[] }
  | { pieza: "caso"; correcta?: number; explicas?: string[]; nota?: number; ideas?: { texto: string; ok: boolean; medio?: boolean }[]; modelo?: string };

/** Lo que vuelve al contestar un paso: la nota del paso, por qué, la frase de la lección y el paso siguiente. */
export type Devolucion = {
  /** De 0 a 1. */
  puntaje: number;
  bien: boolean;
  explica: string;
  /** La frase de la lección que sostiene la respuesta. */
  apoyo: string;
  ref: string | null;
  correccion: Correccion;
  /** En las piezas por pasos: el paso que sigue (null cuando la actividad terminó). */
  siguiente: ItemVista | null;
  /** La actividad terminó (con su puntaje final, de 0 a 1). */
  terminada: boolean;
  puntajeActividad: number | null;
  /** Falló otra vez el mismo objetivo: la parte de la lección que tiene la frase de apoyo, para releerla. */
  releer?: ParteLeccion | null;
};

/** Una parte de la lección para releer: el subtítulo de su sección, sus textos y su bloque (-1 «Para empezar», -2 la idea clave). */
export type ParteLeccion = { titulo: string | null; textos: string[]; bloque: number };

/** Un intento abierto, como lo recibe el reproductor. */
export type IntentoVista = {
  id: number;
  modo: ModoPractica;
  /** La Administración probando: nada cuenta. */
  prueba: boolean;
  titulo: string;
  subtitulo: string;
  leccion: { id: string; titulo: string; n: number } | null;
  materia: { id: string; titulo: string };
  items: {
    n: number;
    pieza: Pieza;
    formato: Formato;
    objetivo: string;
    /** De qué lección es (en la práctica final se mezclan). */
    leccion: string | null;
    vista: ItemVista;
    /** Ya contestada (al volver a un intento a medias). */
    hecha: boolean;
    /** Cómo le fue (0 a 1) si ya la terminó: las modalidades lo usan al retomar (el concurso, las cajas, el candado). */
    puntaje?: number | null;
    /** (17-dic) En el repaso con el tutor: lo que muestra antes de la actividad (qué se falló, cuándo y su consejo). */
    tutor?: FichaTutor | null;
  }[];
  /** En la guiada se puede pedir una pista (la frase de la lección). */
  pistas: boolean;
  /** La misión: el texto con que termina cuando se cumple. */
  cierre: string | null;
  /** La modalidad de este intento (cómo se ven el avance y los puntos). */
  modalidad: Modalidad;
  /** Los puntos que ya lleva (al retomar un intento a medias). */
  puntos: number;
};

export type ObjetivoResultado = { n: number; texto: string; pct: number; estado: EstadoObjetivo };

/** (31-dic) Una actividad que vuelve en la segunda oportunidad: su lugar en la práctica y cómo se ve en cada vuelta. */
export type ParaSegunda = { n: number; vueltas: ItemVista[] };

/** El final de un intento. */
export type ResultadoPractica = {
  modo: ModoPractica;
  puntaje: number;
  estrellas: number;
  /** Las estrellas de la lección antes de este intento (para animar las nuevas). */
  antes: number;
  objetivos: ObjetivoResultado[];
  medallas: { clave: string; nombre: string }[];
  /** (8-dic) Los logros nuevos (rangos y especiales) con las piezas del personaje que abren. */
  logros?: LogroNuevo[];
  /** (8-dic) Cómo se ve su personaje después de esta práctica (vestido solo con lo nuevo, si así lo tiene). */
  personaje?: Personaje | null;
  /** (9-dic) Su personaje 3D después de esta práctica (null si todavía no lo creó). */
  aspecto?: Aspecto | null;
  mejor: number | null;
  /** El reto de dominio: los puntos extra de la materia antes y después, y su nota nueva. */
  extra?: { antes: number; ahora: number; nota: number } | null;
  /** (16-dic) Lo que toca después: la lección que sigue, la práctica que quedó, la práctica final, la materia o «Practicar». */
  siguiente: { tipo: "leccion" | "practica" | "mision" | "materia" | "practicar" | "tutor"; href: string; texto: string } | null;
  prueba: boolean;
  /** (6-dic) Los puntos de todas sus prácticas antes y después de esta: la barra de su nivel de fuego. */
  academia?: { antes: number; ahora: number } | null;
  /**
   * (8-dic) Lo que cambió con esta práctica: la mejor de la lección (o de la final), la nota de prácticas de la materia
   * (si entra en su nota) y la nota de la materia aprobada (con sus puntos extra).
   */
  cambios?: {
    leccion: { antes: number | null; ahora: number | null };
    practicas: { antes: number; ahora: number } | null;
    materia: { titulo: string; antes: number | null; ahora: number | null; extraAntes: number; extraAhora: number } | null;
    /** Si sus prácticas entran en la nota de la materia (si no, la mueve solo el reto de dominio) y si ya la aprobó. */
    cuenta?: boolean;
    aprobada?: boolean;
  } | null;
  /** (17-dic) Los errores de esta práctica que esperan su repaso con el tutor (null si no quedó ninguno). */
  avisoTutor?: AvisoTutor | null;
  /** (31-dic) Lo que se falló, para la segunda oportunidad (solo en la práctica de la lección). */
  segunda?: ParaSegunda[];
  /** (17-dic) En el repaso con el tutor: lo que se corrigió, los puntos que dio y lo que subió en la nota. */
  tutor?: ResultadoTutor | null;
};

// ---------------------------------------------------------------- la práctica de una lección y el camino

export type EstadoObjetivo = "nuevo" | "aprendiendo" | "dominado";
export const NOMBRE_ESTADO: Record<EstadoObjetivo, string> = {
  nuevo: "Nuevo",
  aprendiendo: "Aprendiendo",
  dominado: "Dominado",
};

/** (25-dic) Una práctica que quedó a medias: cuántas actividades lleva respondidas. Se retoma durante un día. */
export type AMedias = { hechas: number; de: number };

/** (25-dic) Por qué todavía no se puede practicar, para que la página ponga el botón que lo resuelve. */
export type PorqueNoPractica = "cuenta" | "sin-practica" | "academia" | "materia" | "leccion";

export type PracticaLeccionVista = {
  /** `de`: cuántas lecciones tiene la materia. */
  leccion: { id: string; titulo: string; n: number; de: number; completada: boolean };
  materia: { id: string; titulo: string; nivel: NivelN | null };
  existe: boolean;
  actividades: number;
  minutos: number;
  piezas: Pieza[];
  /** Ya hizo la práctica al menos una vez (o la guiada de antes del 26-nov). */
  guiada: boolean;
  mejor: number | null;
  estrellas: number;
  intentos: number;
  objetivos: ObjetivoResultado[];
  /** Lo que falta para empezar, o null si se puede. */
  falta: string | null;
  porque: PorqueNoPractica | null;
  aMedias: AMedias | null;
  /** (25-dic) Sus últimos intentos que cuentan, del más viejo al más nuevo (hasta 8). */
  historial: { nota: number; reto: boolean; fecha: string }[];
  /** (25-dic) Los errores de esta lección que esperan su repaso con el tutor. */
  errores: number;
  /** Si la práctica de esta materia entra en la nota del alumno. */
  cuentaEnNota: boolean;
  /**
   * El reto de dominio (los puntos extra): abierto al aprobar la materia por el curso. `puntos`: lo que da esta lección
   * al dominarlo; `falta`: por qué todavía no se puede.
   */
  reto: { abierto: boolean; mejor: number | null; dominado: boolean; puntos: number; falta: string | null } | null;
  /** La práctica que cuenta es obligatoria: el examen final la pide (entra en su nota y todavía no aprobó la materia). */
  obligatoria: boolean;
  /** Ya aprobó la materia: practica cuando quiera, su nota no baja y el reto de dominio la puede subir. */
  aprobada: boolean;
  /** Las formas de jugar que le pueden tocar en esta lección (sus nombres). */
  formas: string[];
  prueba: boolean;
  conSesion: boolean;
  /** (6-dic) Los puntos de todas sus prácticas terminadas: su nivel de fuego (`nivelDe`). Null sin cuenta o en la prueba. */
  puntosAcademia?: number | null;
};

export type ParadaCamino = {
  leccion: { id: string; titulo: string; n: number; completada: boolean };
  existe: boolean;
  guiada: boolean;
  estrellas: number;
  mejor: number | null;
  abierta: boolean;
  /** (8-dic) Su mejor reto de dominio (con 90 o más, la lección lleva corona). */
  reto: number | null;
  aMedias: AMedias | null;
};

export type CaminoMateria = {
  /** (24-dic) Con su lugar en el plan: su número en el nivel o el nombre de su especialidad. */
  materia: { id: string; titulo: string; nivel: NivelN | null; orden: number; especialidad: string | null; especialidadNombre: string | null };
  /** (24-dic) Está inscrito en la materia: sus lecciones se le abren. */
  inscrito: boolean;
  paradas: ParadaCamino[];
  completa: boolean;
  estrellas: number;
  posibles: number;
  /**
   * La práctica final de la materia (la misión): mezcla todas las lecciones y empieza por lo que más le cuesta. (7-dic)
   * Es obligatoria para el examen final y entra en la nota de prácticas como una más (si las prácticas cuentan).
   */
  mision: { abierta: boolean; mejor: number | null; falta: string | null; titulo: string; estrellas: number; obligatoria: boolean; cuenta: boolean; aMedias: AMedias | null };
  cuentaEnNota: boolean;
  /** (7-dic) El nivel de fuego del alumno: los puntos de los aciertos de todas sus prácticas. */
  puntosAcademia: number | null;
  /** (7-dic) Cuánto pesan las prácticas en la nota de la materia (%), si cuentan. */
  pesoPracticas: number | null;
  /** (8-dic) La clasificación de la materia: todos los que la cursan, por la suma de sus mejores notas. */
  clasificacion: {
    puesto: number | null;
    total: number;
    filas: {
      puesto: number;
      nombre: string;
      puntos: number;
      estrellas: number;
      yo: boolean;
      oculto: boolean;
      personaje?: Personaje | null;
      /** (9-dic) Su personaje 3D, su foto en la lista (null si no lo creó o se oculta). */
      aspecto?: Aspecto | null;
      /** (9-dic) Cuántos logros tiene y los que eligió mostrar (para verlo al tocar su foto). */
      logros?: number;
      vitrina?: { id: string; rango: number }[];
    }[];
  } | null;
  /** Los puntos extra de la materia (con la materia aprobada por el curso): los que tiene y los que puede ganar. */
  reto: { abierto: boolean; extra: number; posible: number; dominadas: number; lecciones: number; base: number; nota: number } | null;
  /** Las prácticas que cuentan son obligatorias para el examen final (todavía no aprobó la materia). */
  obligatoria: boolean;
  /** Ya aprobó la materia: practica libre. */
  aprobada: boolean;
  /** El componente de la nota (0–100) si cuenta. */
  componente: number | null;
};

/**
 * (24-dic) Lo que muestra «Practicar» de cada materia en que está inscrito: solo lo que cuenta en la nota (la práctica
 * de cada lección, la práctica final y, ya aprobada, los puntos extra del reto de dominio).
 */
export type PracticasDeMateria = {
  materia: CaminoMateria["materia"];
  estado: "en-curso" | "aprobada";
  /** Entran en la nota de la materia. */
  cuenta: boolean;
  /** Las lecciones con práctica, cuántas hizo y cuántas domina (80 o más). */
  lecciones: number;
  hechas: number;
  dominadas: number;
  /** (24-dic) Sus estrellas en la materia y las que hay (tres por práctica, también la final). */
  estrellas: number;
  posibles: number;
  /** La nota de prácticas (0–100); null si no hizo ninguna o no cuentan. */
  nota: number | null;
  /** Las lecciones que ya terminó y a las que les falta su práctica, en orden. */
  pendientes: { id: string; n: number; titulo: string; aMedias?: AMedias | null }[];
  /** La práctica final (null si la materia no tiene): cerrada mientras falten lecciones, abierta o hecha. */
  final: { estado: "cerrada" | "abierta" | "hecha"; mejor: number | null; aMedias?: AMedias | null } | null;
  /** La lección que le toca leer (null si ya las leyó todas o aprobó la materia). */
  siguiente: { id: string; n: number; titulo: string } | null;
  /** Con la materia aprobada cursándola: los puntos extra que tiene y los que todavía puede sumar con el reto de dominio. */
  extra: { tiene: number; puede: number } | null;
};
export type MisPracticas = {
  materias: PracticasDeMateria[];
  /** Las prácticas que puede hacer ahora en las materias que cursa (las de lección y la final). */
  pendientes: number;
};

/**
 * Las prácticas que cuentan en la nota y se pueden hacer ya en una materia en curso: las de lección que faltan y la
 * final, si está abierta. (Si la Administración sacó las prácticas de la nota de una materia, ahí no hay nada pendiente.)
 */
export const practicasPorHacer = (m: Pick<PracticasDeMateria, "estado" | "cuenta" | "pendientes" | "final">): number =>
  m.estado === "aprobada" || !m.cuenta ? 0 : m.pendientes.length + (m.final?.estado === "abierta" ? 1 : 0);

/** Lo que toca practicar ahora: una práctica, la final, leer la lección que abre la próxima o, hecho todo, la materia. */
export type TocaPracticar = {
  tipo: "practica" | "final" | "leer" | "materia";
  materia: PracticasDeMateria["materia"];
  leccion: { id: string; n: number; titulo: string; aMedias?: AMedias | null } | null;
  /** (25-dic) Si es la final y quedó a medias. */
  aMedias?: AMedias | null;
};
/**
 * Primero en la materia en que va el alumno (`actual`) y después en las demás que cursa; null si no cursa ninguna. (25-dic)
 * De una materia, antes la que quedó a medias.
 */
export function queToca(materias: PracticasDeMateria[], actual?: string | null): TocaPracticar | null {
  const cursa = materias.filter((m) => m.estado === "en-curso");
  const orden = [...cursa.filter((m) => m.materia.id === actual), ...cursa.filter((m) => m.materia.id !== actual)];
  const con = orden.find((m) => practicasPorHacer(m) > 0);
  if (con) {
    return con.pendientes.length
      ? { tipo: "practica", materia: con.materia, leccion: con.pendientes.find((p) => p.aMedias) ?? con.pendientes[0] }
      : { tipo: "final", materia: con.materia, leccion: null, aMedias: con.final?.aMedias };
  }
  const sigue = orden.find((m) => m.siguiente);
  if (sigue) return { tipo: "leer", materia: sigue.materia, leccion: sigue.siguiente };
  return orden.length ? { tipo: "materia", materia: orden[0].materia, leccion: null } : null;
}

/** (24-dic) La nota con la que una práctica ya hecha gana su próxima estrella (null si ya tiene las tres). */
export const notaParaOtraEstrella = (mejor: number): number | null => (mejor >= 100 ? null : mejor >= PRACTICAS.domina ? 100 : PRACTICAS.domina);

/**
 * (24-dic) Dónde puede ganar puntos en una materia, para el camino de estrellas: lo que puede hacer ya (las prácticas y la
 * final), los puntos extra que le quedan si la aprobó o las estrellas que le faltan.
 */
export type PorGanar = { tipo: "practicas" | "final" | "extra" | "estrellas" | "leer" | "nada"; n: number };
export function porGanar(m: Pick<PracticasDeMateria, "estado" | "pendientes" | "final" | "siguiente" | "extra" | "estrellas" | "posibles">): PorGanar {
  if (m.estado === "en-curso" && m.pendientes.length) return { tipo: "practicas", n: m.pendientes.length };
  if (m.estado === "en-curso" && m.final?.estado === "abierta") return { tipo: "final", n: 1 };
  if (m.extra && m.extra.puede > 0) return { tipo: "extra", n: m.extra.puede };
  if (m.estado === "en-curso" && m.siguiente) return { tipo: "leer", n: m.siguiente.n };
  const faltan = m.posibles - m.estrellas;
  return faltan > 0 ? { tipo: "estrellas", n: faltan } : { tipo: "nada", n: 0 };
}

// ---------------------------------------------------------------- cuánto sabe de cada actividad

/** El escalón más alto de una actividad (la recuerda cada vez que le toca en la práctica final). */
export const ESCALON_MAX = 6;

/**
 * El escalón de una actividad después de responderla en la práctica final: bien (80 % o más) sube uno; a medias (50 a
 * 79 %) se queda; mal baja dos. Con él, la práctica final empieza por lo que más le cuesta al alumno.
 */
export function siguienteEscalon(escalon: number, puntaje: number): number {
  const k = Math.max(0, Math.min(ESCALON_MAX, Math.floor(escalon)));
  if (puntaje >= 0.8) return Math.min(ESCALON_MAX, k + 1);
  return puntaje >= 0.5 ? k : Math.max(0, k - 2);
}

/**
 * Lo que más le cuesta, primero: lo que falló la última vez que lo hizo, después lo de escalón más bajo y, a igual
 * escalón, lo que más veces falló. (`azar` desempata, para que la práctica final no sea siempre igual.)
 */
export function porLoQueCuesta<T extends { fallosSeguidos: number; escalon: number; fallos: number; azar: number }>(lista: T[]): T[] {
  return [...lista].sort(
    (a, b) => Number(b.fallosSeguidos > 0) - Number(a.fallosSeguidos > 0) || a.escalon - b.escalon || b.fallos - a.fallos || a.azar - b.azar,
  );
}

// ---------------------------------------------------------------- el nivel de fuego (6-dic)

/**
 * Los niveles de fuego del alumno: los puntos de los aciertos de todas sus prácticas (10 por cada paso bien, como se
 * ven en el reproductor; los de más de la modalidad no) lo llevan de chispa a fuego avivado. Una práctica de una
 * lección da unos 100 a 150: la Brasa llega con la primera o la segunda y el Fuego avivado, con unas cien.
 */
export const NIVELES_FUEGO: readonly { desde: number; nombre: string }[] = [
  { desde: 0, nombre: "Chispa" },
  { desde: 150, nombre: "Brasa" },
  { desde: 450, nombre: "Llama" },
  { desde: 900, nombre: "Fogata" },
  { desde: 1600, nombre: "Antorcha" },
  { desde: 2600, nombre: "Lámpara" },
  { desde: 4000, nombre: "Hoguera" },
  { desde: 6000, nombre: "Fuego del altar" },
  { desde: 9000, nombre: "Fuego que no se apaga" },
  { desde: 13000, nombre: "Fuego avivado" },
];

export type NivelFuego = {
  /** De 1 a 10. */
  n: number;
  nombre: string;
  desde: number;
  /** Los puntos del nivel siguiente (null en el último). */
  hasta: number | null;
  /** Lo que lleva del nivel (0 a 1; 1 en el último). */
  pct: number;
};

export function nivelDe(puntos: number): NivelFuego {
  const p = Math.max(0, Math.floor(Number.isFinite(puntos) ? puntos : 0));
  let k = 0;
  while (k + 1 < NIVELES_FUEGO.length && p >= NIVELES_FUEGO[k + 1].desde) k++;
  const desde = NIVELES_FUEGO[k].desde;
  const hasta = k + 1 < NIVELES_FUEGO.length ? NIVELES_FUEGO[k + 1].desde : null;
  return { n: k + 1, nombre: NIVELES_FUEGO[k].nombre, desde, hasta, pct: hasta == null ? 1 : (p - desde) / (hasta - desde) };
}

/** Los puntos de un intento (como en el reproductor: 10 por cada paso bien; el servidor suma con esto mismo). */
export const puntosDeIntento = (items: { puntajes?: number[] | null }[]): number =>
  items.reduce((s, e) => s + (e.puntajes ?? []).reduce((x, p) => x + Math.round(p * 10), 0), 0);

// ---------------------------------------------------------------- estrellas, estados y nota de la práctica

/** Las estrellas de una lección: 1 al hacer la práctica, 2 con 80 % y 3 con todo bien (vale la mejor). */
export function estrellasDe(guiada: boolean, mejor: number | null): number {
  if (!guiada) return 0;
  if (mejor != null && mejor >= 100) return 3;
  if (mejor != null && mejor >= PRACTICAS.domina) return 2;
  return 1;
}

/** Un paso sale bien si se acierta entero; «Explícalo» también con 80 o más (su nota es de 0 a 100). */
export const pasoBien = (puntaje: number, pieza: string) => puntaje >= 0.999 || (pieza === "explica" && puntaje >= 0.8);

/** El estado de un objetivo: lo que sacó en su mejor práctica de la lección. */
export function estadoObjetivo(hecha: boolean, pctMejor: number | null): EstadoObjetivo {
  if (!hecha) return "nuevo";
  return pctMejor == null || pctMejor < PRACTICAS.domina ? "aprendiendo" : "dominado";
}

/** La nota de un intento (0–100): el promedio de sus actividades calificables. */
export function notaIntento(puntajes: number[]): number {
  if (!puntajes.length) return 0;
  return Math.round((100 * puntajes.reduce((a, b) => a + Math.max(0, Math.min(1, b)), 0)) / puntajes.length);
}

/** El componente «Prácticas» de la nota de una materia: el promedio de la mejor de cada lección (la que falta cuenta 0). */
export function componentePracticas(mejores: (number | null)[]): number {
  if (!mejores.length) return 0;
  return Math.round(mejores.reduce<number>((a, b) => a + (b ?? 0), 0) / mejores.length);
}

/**
 * (7-dic) La nota de prácticas de una materia: el promedio de la mejor de cada lección y de la práctica final, que
 * cuenta como una más. `final` undefined: la materia no tiene práctica final; null: la tiene y todavía no la hizo.
 */
export function componenteMateria(lecciones: (number | null)[], final?: number | null): number {
  return componentePracticas(final === undefined ? lecciones : [...lecciones, final]);
}

/** Minutos aproximados de una práctica según sus piezas. */
export function minutosDe(piezas: Pieza[]): number {
  const seg: Record<Pieza, number> = {
    tarjetas: 60, completa: 50, relaciona: 50, clasifica: 60, ordena: 45, verdad: 50, error: 40, situacion: 45, explica: 120,
    linea: 60, "mapa-ideas": 70, mapa: 50, pasaje: 60, escenario: 150, caso: 150,
  };
  return Math.max(3, Math.round(piezas.reduce((a, p) => a + seg[p], 0) / 60));
}

// ---------------------------------------------------------------- los pesos de la nota

/**
 * Los pesos de la nota cuando las prácticas cuentan (el panel los puede cambiar por nivel; suman 100). Equilibrados
 * (23-nov, pedido de Luis): las prácticas pesan casi como el examen final, porque son completas y se pueden repetir
 * (vale la mejor), así que ayudan a subir la nota a quien va abajo, según su porcentaje.
 */
export const PESOS_CON_PRACTICAS: Record<NivelN, Pesos> = {
  1: { final: 40, practicas: 30, repasos: 15, versiculo: 15, mini: 0, escritos: 0 },
  2: { final: 35, practicas: 25, repasos: 0, versiculo: 10, mini: 15, escritos: 15 },
  3: { final: 30, practicas: 25, repasos: 0, versiculo: 10, mini: 15, escritos: 20 },
  4: { final: 30, practicas: 25, repasos: 0, versiculo: 10, mini: 15, escritos: 20 },
  5: { final: 30, practicas: 25, repasos: 0, versiculo: 10, mini: 15, escritos: 20 },
};

/** Por qué unos pesos no sirven (o null si sirven): enteros de 0 a 100 que suman 100, con examen final y prácticas. */
export function problemaDePesos(p: Partial<Pesos>, base: Pesos): string | null {
  const claves = Object.keys(base) as (keyof Pesos)[];
  for (const k of claves) {
    const v = p[k];
    if (typeof v !== "number" || !Number.isInteger(v) || v < 0 || v > 100) return "Cada peso debe ser un número entero de 0 a 100.";
    // lo que el nivel no tiene (por ejemplo, las mini pruebas del Nivel 1) no se puede pedir
    if (base[k] === 0 && v > 0 && k !== "practicas") return "Ese nivel no tiene ese componente.";
  }
  const suma = claves.reduce((a, k) => a + (p[k] as number), 0);
  if (suma !== 100) return `Los pesos deben sumar 100 (ahora suman ${suma}).`;
  if (!((p.final as number) >= 20)) return "El examen final debe pesar al menos 20.";
  if (!((p.practicas as number) > 0)) return "Las prácticas deben pesar algo; para sacarlas de la nota, apágalas por materia.";
  return null;
}

// ---------------------------------------------------------------- medallas

export const MEDALLAS_PRACTICA: Record<string, { nombre: string; detalle: string }> = {
  "racha-7": { nombre: "Siete días seguidos", detalle: "Practicaste siete días seguidos." },
  "racha-30": { nombre: "Un mes con fuego", detalle: "Practicaste treinta días seguidos." },
  "explica-50": { nombre: "Lo sabe explicar", detalle: "Cincuenta respuestas con tus palabras con 80 o más." },
  "perfectas-10": { nombre: "Diez lecciones perfectas", detalle: "Diez lecciones con las tres estrellas." },
  dominada: { nombre: "Materia dominada", detalle: "Todas las lecciones de una materia con dos estrellas o más." },
  mision: { nombre: "Misión cumplida", detalle: "La práctica final de una materia con 80 o más." },
};

/** El nombre de una medalla por su clave («dominada:n1-salvacion» → «Materia dominada»). */
export function medallaPractica(clave: string): { nombre: string; detalle: string } | null {
  return MEDALLAS_PRACTICA[clave] ?? MEDALLAS_PRACTICA[clave.split(":")[0]] ?? null;
}
