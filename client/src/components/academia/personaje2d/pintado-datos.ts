// Generado por recursos-2d/personajes/alumno/alumno.py: no se edita a mano (docs/academia-personajes-ilustrados.md).
// Las piezas pintadas del alumno: su caja en la base de ChatGPT (píxeles, sobre el cuerpo de él, que comparten) y las
// variantes que hay de cada una.

export const BASE_PINTADA = { centroX: 410.5, centroM: 1084.5, piso: 1001.0, escalaWebp: 0.75 } as const;

export type PiezaPintada = { x: number; y: number; w: number; h: number; variantes: readonly string[] };

export const PIEZAS_PINTADAS: Record<string, PiezaPintada> = {
  "cabeza-h": {
    "x": 260,
    "y": 3,
    "w": 297,
    "h": 337,
    "variantes": [
      "piel0",
      "piel1",
      "piel2",
      "piel3",
      "piel4",
      "piel5",
      "piel6",
      "piel7",
      "piel8",
      "piel9"
    ]
  },
  "cabeza-m": {
    "x": 257,
    "y": 4,
    "w": 299,
    "h": 336,
    "variantes": [
      "piel0",
      "piel1",
      "piel2",
      "piel3",
      "piel4",
      "piel5",
      "piel6",
      "piel7",
      "piel8",
      "piel9"
    ]
  },
  "torso-tela": {
    "x": 314,
    "y": 283,
    "w": 193,
    "h": 278,
    "variantes": [
      "estudio",
      "estudio-oliva",
      "estudio-azul"
    ]
  },
  "torso-piel": {
    "x": 314,
    "y": 283,
    "w": 193,
    "h": 278,
    "variantes": [
      "piel0",
      "piel1",
      "piel2",
      "piel3",
      "piel4",
      "piel5",
      "piel6",
      "piel7",
      "piel8",
      "piel9"
    ]
  },
  "brazo-a-arr": {
    "x": 252,
    "y": 360,
    "w": 95,
    "h": 184,
    "variantes": [
      "estudio",
      "estudio-oliva",
      "estudio-azul"
    ]
  },
  "brazo-a-ant": {
    "x": 227,
    "y": 473,
    "w": 96,
    "h": 144,
    "variantes": [
      "estudio",
      "estudio-oliva",
      "estudio-azul"
    ]
  },
  "brazo-b-arr": {
    "x": 475,
    "y": 362,
    "w": 95,
    "h": 182,
    "variantes": [
      "estudio",
      "estudio-oliva",
      "estudio-azul"
    ]
  },
  "brazo-b-ant": {
    "x": 499,
    "y": 474,
    "w": 96,
    "h": 144,
    "variantes": [
      "estudio",
      "estudio-oliva",
      "estudio-azul"
    ]
  },
  "pantalon": {
    "x": 313,
    "y": 533,
    "w": 195,
    "h": 361,
    "variantes": [
      "estudio",
      "estudio-oscuro",
      "camino",
      "camino-arena",
      "camino-jacinto",
      "camino-grana"
    ]
  },
  "botas": {
    "x": 304,
    "y": 883,
    "w": 211,
    "h": 122,
    "variantes": [
      "botas",
      "botas-oscuras"
    ]
  },
  "cabeza-m-recogido": {
    "x": 257,
    "y": 4,
    "w": 299,
    "h": 336,
    "variantes": [
      "piel0",
      "piel1",
      "piel2",
      "piel3",
      "piel4",
      "piel5",
      "piel6",
      "piel7",
      "piel8",
      "piel9"
    ]
  },
  "pelo-raya": {
    "x": 262,
    "y": 2,
    "w": 289,
    "h": 191,
    "variantes": [
      "c0",
      "c1",
      "c2",
      "c3",
      "c4",
      "c5",
      "c6",
      "c7",
      "c8",
      "c9"
    ]
  },
  "pelo-largo-atras": {
    "x": 244,
    "y": 8,
    "w": 329,
    "h": 467,
    "variantes": [
      "c0",
      "c1",
      "c2",
      "c3",
      "c4",
      "c5",
      "c6",
      "c7",
      "c8",
      "c9"
    ]
  },
  "pelo-largo": {
    "x": 258,
    "y": 8,
    "w": 300,
    "h": 311,
    "variantes": [
      "c0",
      "c1",
      "c2",
      "c3",
      "c4",
      "c5",
      "c6",
      "c7",
      "c8",
      "c9"
    ]
  },
  "pelo-rapado": {
    "x": 276,
    "y": 5,
    "w": 258,
    "h": 187,
    "variantes": [
      "c0",
      "c1",
      "c2",
      "c3",
      "c4",
      "c5",
      "c6",
      "c7",
      "c8",
      "c9"
    ]
  },
  "barba": {
    "x": 311,
    "y": 236,
    "w": 197,
    "h": 100,
    "variantes": [
      "c0",
      "c1",
      "c2",
      "c3",
      "c4",
      "c5",
      "c6",
      "c7",
      "c8",
      "c9"
    ]
  },
  "pelo-monos": {
    "x": 278,
    "y": 0,
    "w": 258,
    "h": 346,
    "variantes": [
      "c0",
      "c1",
      "c2",
      "c3",
      "c4",
      "c5",
      "c6",
      "c7",
      "c8",
      "c9"
    ]
  }
};

/** Las manos de cada forma: el tamaño de su imagen y dónde está la muñeca (píxeles de la base); las que siguen al
 *  antebrazo cuelgan de la muñeca y las fijas (saluda, pulgar, junta) van hacia arriba, como las del vector. */
export const MANOS_PINTADAS: Record<string, { w: number; h: number; wx: number; wy: number }> = {"suelta": {"w": 106, "h": 137, "wx": 39.0, "wy": 21.0}, "abierta": {"w": 89, "h": 109, "wx": 38.8, "wy": 1.6}, "saluda": {"w": 88, "h": 104, "wx": 46.0, "wy": 102.6}, "puno": {"w": 70, "h": 78, "wx": 30.1, "wy": 1.2}, "indice": {"w": 59, "h": 107, "wx": 31.3, "wy": 1.6}, "pulgar": {"w": 70, "h": 90, "wx": 1.6, "wy": 64.1}, "junta": {"w": 34, "h": 114, "wx": 14.0, "wy": 112.6}};

/** Las articulaciones de los brazos en la base (píxeles). */
export const ESQUELETO_PINTADO = {"hombroA": [326.3, 413.0], "codoA": [286.6, 508.0], "munecaA": [247.0, 603.0], "hombroB": [494.8, 414.0], "codoB": [534.4, 508.5], "munecaB": [574.1, 603.0]} as const;
