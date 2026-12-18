// Los datos de cada personaje ilustrado (los escribe taller.py en datos.ts) y las poses que puede tener.

/** Las 14 poses dibujadas de cada personaje (hojas A, B y C de docs/academia-personajes-ilustrados.md). */
export type Pose =
  | "reposo"
  | "explica"
  | "saluda"
  | "atento"
  | "reflexiona"
  | "feliz"
  | "celebra"
  | "lee"
  | "sorpresa"
  | "anima"
  | "corrige"
  | "ora"
  | "pulgar"
  | "brazos";

/** Un parche de la cara (ojos cerrados o boca abierta), en píxeles de su pose. */
export type Parche = { x: number; y: number; w: number; h: number; v: string };

export type DatosPose = {
  w: number;
  h: number;
  /** Dónde pisa: el centro de los pies, en píxeles de la imagen. */
  px: number;
  py: number;
  /** Huella del archivo (para que el navegador no muestre uno viejo). */
  v: string;
  ojos?: Parche;
  boca?: Parche;
};

export type DatosActor = {
  /** El alto de referencia (la pose de reposo, de los pies a la cabeza). */
  alto: number;
  /** Dónde está el cuello, en fracción del alto desde arriba (el giro de la cabeza nace ahí). */
  cuello: number;
  poses: Partial<Record<Pose, DatosPose>>;
};
