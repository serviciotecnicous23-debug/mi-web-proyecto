// Los estados del personaje vivo (docs/academia-personajes-vivos.md, sección 3). Cada estado dice cómo queda la cara,
// a dónde van las manos y qué se mueve con el tiempo; el motor (./rig) llega a eso con resortes, así que todo pasa de
// un estado a otro sin saltos. El parpadeo y la respiración van siempre, encima de cualquier estado.
// Solo se ve: ningún estado da ni quita nada.

export type Estado =
  | "reposo"
  | "saluda"
  | "conversa"
  | "explica"
  | "lee"
  | "concentrado"
  | "atento"
  | "reflexiona"
  | "sorpresa"
  | "feliz"
  | "celebra"
  | "anima"
  | "corrige"
  | "despide"
  // los gestos que ya se ganaban con el personaje 3D (GESTOS_3D) y las reacciones del compañero (#322)
  | "ora"
  | "aplaude"
  | "pulgar"
  | "brazos"
  | "salto"
  | "reverencia"
  | "alaba"
  | "asiente"
  | "baila"
  // (31-dic) al tocar una ficha, una letra o una palabra
  | "asoma";

export type Mano = "suelta" | "abierta" | "saluda" | "puno" | "indice" | "pulgar" | "junta";
export const MANOS: readonly Mano[] = ["suelta", "abierta", "saluda", "puno", "indice", "pulgar", "junta"];
/** Los puntos del cuerpo a donde puede ir una mano (cada figura dice dónde quedan los suyos). */
export type Ancla = "lado" | "cadera" | "cintura" | "frente" | "pecho" | "corazon" | "cruzado" | "menton" | "cara" | "alto" | "arriba";
export type Signo = "exclama" | "piensa" | "chispas" | "notas" | "idea";
export const SIGNOS: readonly Signo[] = ["exclama", "piensa", "chispas", "notas", "idea"];

/** Una mano: a qué punto va (dx hacia afuera del cuerpo, dy hacia abajo) y con qué forma. */
export type Brazo = { en: Ancla; dx?: number; dy?: number; mano: Mano };

export type CanalesCara = {
  /** Los ojos: 1 abiertos, 0 cerrados (más de 1: muy abiertos). */
  abre: number;
  /** Ojos cerrados de risa (^ ^). */
  feliz: number;
  /** Cierra un ojo. */
  guino: number;
  mirX: number;
  mirY: number;
  /** El tamaño de las pupilas (chicas con la sorpresa). */
  pupila: number;
  cejaY: number;
  /** Positivo: las puntas de adentro suben (comprensión); negativo: bajan (decisión). */
  cejaAng: number;
  /** Sube una ceja más que la otra (duda). */
  cejaDif: number;
  /** Lo ancho de la boca (0 a 1). */
  boca: number;
  abreBoca: number;
  /** De -1 (triste) a 1 (sonrisa grande). */
  sonrisa: number;
  /** La boca en «o». */
  redonda: number;
  dientes: number;
  rubor: number;
};

export type CanalesCuerpo = {
  x: number;
  y: number;
  rot: number;
  /** Estirar y aplastar (1 es normal). */
  ancho: number;
  alto: number;
  inclina: number;
  cab: number;
  cabX: number;
  cabY: number;
  /** La cabeza que gira un poco (la cara se corre, como en 2.5D). */
  giro: number;
};

/** Lo que un estado mueve con el tiempo (se suma a lo de siempre). */
export type Mov = Partial<
  CanalesCara &
    CanalesCuerpo & {
      ax: number;
      ay: number;
      bx: number;
      by: number;
      arot: number;
      brot: number;
    }
>;

export type DefEstado = {
  cara: Partial<CanalesCara>;
  a: Brazo;
  b: Brazo;
  cuerpo?: Partial<CanalesCuerpo>;
  /** Lo que se mueve: t son los segundos desde que empezó el estado. */
  ciclo?: (t: number) => Mov;
  /** Mueve la boca como si hablara. */
  habla?: boolean;
  signo?: Signo;
  /** Sostiene un libro abierto con las dos manos. */
  libro?: boolean;
  /** Suelta lo que lleva en la mano (no cabe con lo que hace). */
  sinObjeto?: boolean;
  /** Mira a los lados de vez en cuando. */
  mira?: boolean;
  confeti?: boolean;
  /** Un gesto que termina solo, en segundos (sin esto, sigue hasta que le cambien el estado). */
  dura?: number;
};

// ---------------------------------------------------------------- ayudas para el movimiento

const PI2 = Math.PI * 2;
export const onda = (t: number, hz: number, fase = 0) => Math.sin(t * PI2 * hz + fase);
const suave = (x: number) => x * x * (3 - 2 * x);

/** Pasa por los puntos [tiempo, valor] con curvas suaves; antes del primero y después del último se queda quieto. */
export function kf(t: number, puntos: readonly (readonly [number, number])[]): number {
  if (t <= puntos[0][0]) return puntos[0][1];
  for (let i = 1; i < puntos.length; i++) {
    const [t1, v1] = puntos[i];
    if (t <= t1) {
      const [t0, v0] = puntos[i - 1];
      return v0 + (v1 - v0) * suave((t - t0) / (t1 - t0 || 1));
    }
  }
  return puntos[puntos.length - 1][1];
}

/** Un salto con anticipación y caída (y hacia arriba es negativo); se repite cada `cada` segundos. */
function salto(t: number, alto: number, cada = 0) {
  const u = cada ? t % cada : t;
  return {
    y: kf(u, [
      [0, 0],
      [0.12, 5],
      [0.32, -alto],
      [0.52, 0],
      [0.6, 3],
      [0.72, 0],
    ]),
    alto: kf(u, [
      [0, 1],
      [0.12, 0.9],
      [0.3, 1.1],
      [0.5, 1],
      [0.58, 0.92],
      [0.72, 1],
    ]),
    ancho: kf(u, [
      [0, 1],
      [0.12, 1.08],
      [0.3, 0.93],
      [0.5, 1],
      [0.58, 1.07],
      [0.72, 1],
    ]),
  };
}

const CARA_RISA: Partial<CanalesCara> = {
  feliz: 1,
  abre: 0.3,
  abreBoca: 0.7,
  sonrisa: 1,
  dientes: 1,
  boca: 0.9,
  cejaY: -4,
  rubor: 1,
};

// ---------------------------------------------------------------- los estados

export const DEF: Record<Estado, DefEstado> = {
  reposo: {
    cara: { sonrisa: 0.72, boca: 0.6, rubor: 0.35 },
    a: { en: "lado", dx: 2, mano: "suelta" },
    b: { en: "cadera", dx: 5, dy: 3, mano: "suelta" },
    cuerpo: { cab: 2.5, inclina: -0.8 },
    mira: true,
  },
  saluda: {
    cara: {
      sonrisa: 0.95,
      abreBoca: 0.42,
      dientes: 1,
      boca: 0.8,
      cejaY: -2.6,
      rubor: 0.6,
    },
    a: { en: "lado", mano: "suelta" },
    b: { en: "alto", dx: 2, dy: -8, mano: "saluda" },
    cuerpo: { cab: -5, giro: 0.15 },
    ciclo: (t) => ({
      bx: 7 * onda(t, 2.1),
      brot: 16 * onda(t, 2.1),
      y: kf(t, [
        [0, 0],
        [0.12, -7],
        [0.32, 0],
      ]),
    }),
    dura: 2.3,
  },
  conversa: {
    cara: { sonrisa: 0.55, boca: 0.66, cejaY: -1 },
    a: { en: "cintura", dx: 8, mano: "abierta" },
    b: { en: "cintura", dx: 12, dy: -4, mano: "abierta" },
    habla: true,
    mira: true,
    ciclo: (t) => ({
      ay: 4 * onda(t, 0.5),
      by: 4 * onda(t, 0.42, 1),
      cab: 3 * onda(t, 0.27),
      cabY: 0.8 * onda(t, 0.8),
    }),
  },
  explica: {
    cara: { sonrisa: 0.72, boca: 0.72, cejaY: -3, cejaAng: 4 },
    a: { en: "cadera", mano: "puno" },
    b: { en: "lado", dx: 22, dy: -20, mano: "abierta" },
    cuerpo: { giro: 0.3, cab: -3 },
    habla: true,
    ciclo: (t) => ({
      by: 3 * onda(t, 0.55),
      brot: 7 * onda(t, 0.55),
      cab: -3 + 2 * onda(t, 0.2),
    }),
  },
  lee: {
    cara: { abre: 0.8, mirY: 0.85, sonrisa: 0.35, boca: 0.45, cejaY: 0.6 },
    a: { en: "frente", dx: 3, dy: -12, mano: "puno" },
    b: { en: "frente", dx: 3, dy: -12, mano: "puno" },
    cuerpo: { cabY: 2.5 },
    libro: true,
    sinObjeto: true,
    ciclo: (t) => ({ mirX: 0.55 * onda(t, 0.18), cab: 1.4 * onda(t, 0.14) }),
  },
  concentrado: {
    cara: {
      abre: 0.74,
      cejaY: 1.6,
      cejaAng: -7,
      sonrisa: 0.15,
      boca: 0.4,
      mirX: -0.45,
      mirY: -0.3,
    },
    a: { en: "frente", dx: 4, dy: 2, mano: "puno" },
    b: { en: "frente", dx: 4, dy: 2, mano: "puno" },
    cuerpo: { cabY: 1.5, cab: -4, giro: -0.2 },
    ciclo: (t) => ({ cab: -4 + 1.5 * onda(t, 0.13) }),
  },
  atento: {
    cara: {
      abre: 1.06,
      cejaY: -2.2,
      sonrisa: 0.62,
      boca: 0.5,
      rubor: 0.35,
      mirX: -0.55,
      mirY: -0.45,
    },
    a: { en: "frente", dx: 6, mano: "puno" },
    b: { en: "frente", dx: 6, mano: "puno" },
    cuerpo: { cab: -5, giro: -0.25 },
    ciclo: (t) => ({ cab: -5 + 2 * onda(t, 0.19) }),
  },
  reflexiona: {
    cara: {
      abre: 0.88,
      mirX: 0.6,
      mirY: -0.75,
      cejaDif: 3.5,
      cejaAng: 2,
      sonrisa: 0.2,
      boca: 0.38,
    },
    a: { en: "menton", mano: "puno" },
    b: { en: "cruzado", dy: 14, mano: "suelta" },
    cuerpo: { cab: 4, giro: 0.15 },
    signo: "piensa",
    sinObjeto: true,
    ciclo: (t) => ({ cab: 4 + 1.5 * onda(t, 0.15) }),
  },
  sorpresa: {
    cara: {
      abre: 1.22,
      pupila: 0.78,
      cejaY: -5,
      cejaAng: 3,
      abreBoca: 0.62,
      redonda: 1,
      boca: 0.45,
      sonrisa: 0.1,
      rubor: 0.5,
    },
    a: { en: "alto", dx: -8, dy: 24, mano: "abierta" },
    b: { en: "alto", dx: -8, dy: 24, mano: "abierta" },
    signo: "exclama",
    sinObjeto: true,
    ciclo: (t) => ({
      y: kf(t, [
        [0, 0],
        [0.1, -10],
        [0.35, 0],
      ]),
      alto: kf(t, [
        [0, 1],
        [0.1, 1.07],
        [0.3, 0.97],
        [0.45, 1],
      ]),
    }),
    dura: 1.5,
  },
  feliz: {
    cara: { ...CARA_RISA, abreBoca: 0.6 },
    a: { en: "lado", dx: 20, dy: -22, mano: "abierta" },
    b: { en: "lado", dx: 20, dy: -22, mano: "abierta" },
    sinObjeto: true,
    ciclo: (t) => ({
      y: -5 * Math.abs(onda(t, 0.9)),
      alto: 1 + 0.03 * onda(t, 1.8),
      ay: -4 * Math.abs(onda(t, 0.9)),
      by: -4 * Math.abs(onda(t, 0.9)),
      cab: 4 * onda(t, 0.45),
    }),
    dura: 1.7,
  },
  celebra: {
    cara: { ...CARA_RISA, abreBoca: 0.85, cejaY: -4.6 },
    a: { en: "arriba", dx: 12, mano: "puno" },
    b: { en: "arriba", dx: 12, mano: "puno" },
    signo: "chispas",
    confeti: true,
    sinObjeto: true,
    ciclo: (t) => ({
      ...salto(t, 24, 1.05),
      ay: 3 * onda(t, 2.4),
      by: 3 * onda(t, 2.4, 1),
    }),
    dura: 2.4,
  },
  anima: {
    cara: {
      sonrisa: 0.92,
      abreBoca: 0.32,
      dientes: 1,
      boca: 0.76,
      cejaAng: -6,
      abre: 1,
      rubor: 0.6,
    },
    a: { en: "cadera", mano: "puno" },
    b: { en: "alto", dx: -6, dy: -4, mano: "puno" },
    cuerpo: { cab: -3 },
    habla: true,
    ciclo: (t) => ({
      by: -9 * Math.max(0, onda(t, 1.4)),
      y: -2 * Math.max(0, onda(t, 1.4)),
    }),
    dura: 2.1,
  },
  corrige: {
    cara: {
      abre: 0.86,
      feliz: 0.28,
      sonrisa: 0.55,
      boca: 0.55,
      cejaAng: 9,
      cejaY: -1,
      rubor: 0.4,
      mirX: -0.15,
    },
    a: { en: "corazon", mano: "suelta" },
    b: { en: "lado", dx: 14, dy: -10, mano: "abierta" },
    cuerpo: { cab: -6 },
    habla: true,
    sinObjeto: true,
    ciclo: (t) => ({ cabY: 1.6 * onda(t, 0.9), cab: -6 + 1.2 * onda(t, 0.45) }),
    dura: 2.6,
  },
  despide: {
    cara: {
      feliz: 1,
      abre: 0.3,
      sonrisa: 0.95,
      abreBoca: 0.3,
      dientes: 1,
      boca: 0.76,
      cejaY: -2,
      rubor: 0.6,
    },
    a: { en: "lado", mano: "suelta" },
    b: { en: "alto", dx: 0, dy: -10, mano: "saluda" },
    cuerpo: { cab: -4 },
    ciclo: (t) => ({ bx: 6 * onda(t, 1.6), brot: 12 * onda(t, 1.6) }),
    dura: 2.4,
  },
  ora: {
    cara: { abre: 0, sonrisa: 0.35, boca: 0.45, cejaAng: 3, cejaY: 0.5 },
    a: { en: "pecho", dy: -4, mano: "junta" },
    b: { en: "pecho", dy: -4, mano: "junta" },
    cuerpo: { cabY: 2 },
    sinObjeto: true,
    ciclo: (t) => ({ cabY: 2 + 0.6 * onda(t, 0.2) }),
    dura: 4.2,
  },
  aplaude: {
    cara: {
      feliz: 1,
      abre: 0.45,
      sonrisa: 1,
      abreBoca: 0.5,
      dientes: 1,
      boca: 0.82,
      cejaY: -3,
      rubor: 0.8,
    },
    a: { en: "pecho", dy: -2, mano: "abierta" },
    b: { en: "pecho", dy: -2, mano: "abierta" },
    signo: "chispas",
    sinObjeto: true,
    ciclo: (t) => ({
      ax: 7 * (0.5 + 0.5 * onda(t, 3)),
      bx: 7 * (0.5 + 0.5 * onda(t, 3)),
      arot: 50,
      brot: 50,
    }),
    dura: 2.8,
  },
  pulgar: {
    cara: {
      guino: 1,
      sonrisa: 0.96,
      abreBoca: 0.14,
      boca: 0.72,
      cejaY: -1.6,
      rubor: 0.5,
    },
    a: { en: "cadera", mano: "puno" },
    b: { en: "pecho", dx: 26, dy: -8, mano: "pulgar" },
    ciclo: (t) => ({
      by: kf(t, [
        [0, 6],
        [0.22, -3],
        [0.4, 0],
      ]),
    }),
    dura: 1.9,
  },
  brazos: {
    cara: { sonrisa: 0.72, boca: 0.6, cejaAng: -3, abre: 0.95 },
    a: { en: "cruzado", mano: "suelta" },
    b: { en: "cruzado", dy: 7, mano: "suelta" },
    sinObjeto: true,
    mira: true,
    dura: 5,
  },
  salto: {
    cara: { ...CARA_RISA },
    a: { en: "arriba", dx: 16, mano: "abierta" },
    b: { en: "arriba", dx: 16, mano: "abierta" },
    sinObjeto: true,
    ciclo: (t) => salto(t, 22),
    dura: 1.2,
  },
  reverencia: {
    cara: { abre: 0, sonrisa: 0.45 },
    a: { en: "corazon", mano: "suelta" },
    b: { en: "lado", mano: "suelta" },
    sinObjeto: true,
    ciclo: (t) => ({
      cabY: kf(t, [
        [0, 0],
        [0.4, 7],
        [1.4, 7],
        [1.8, 0],
      ]),
      alto: kf(t, [
        [0, 1],
        [0.4, 0.95],
        [1.4, 0.95],
        [1.8, 1],
      ]),
    }),
    dura: 2.1,
  },
  alaba: {
    cara: {
      abre: 0,
      feliz: 0.4,
      sonrisa: 0.85,
      abreBoca: 0.25,
      boca: 0.7,
      cejaAng: 4,
      rubor: 0.6,
    },
    a: { en: "arriba", dx: 20, mano: "abierta" },
    b: { en: "arriba", dx: 20, mano: "abierta" },
    signo: "notas",
    sinObjeto: true,
    ciclo: (t) => ({
      rot: 2 * onda(t, 0.22),
      ax: 3 * onda(t, 0.22),
      bx: -3 * onda(t, 0.22),
    }),
    dura: 4.4,
  },
  asiente: {
    cara: {
      feliz: 1,
      abre: 0.4,
      sonrisa: 0.9,
      boca: 0.66,
      abreBoca: 0.1,
      cejaY: -1.6,
      rubor: 0.5,
    },
    a: { en: "lado", mano: "suelta" },
    b: { en: "pecho", dx: 26, dy: -4, mano: "pulgar" },
    ciclo: (t) => ({ cabY: 2.6 * onda(t, 2.2) * Math.max(0, 1 - t / 1.2) }),
    dura: 1.3,
  },
  baila: {
    cara: { ...CARA_RISA, abreBoca: 0.55 },
    a: { en: "alto", dx: 10, mano: "puno" },
    b: { en: "cadera", mano: "puno" },
    signo: "notas",
    sinObjeto: true,
    ciclo: (t) => ({
      rot: 6 * onda(t, 1.1),
      x: 5 * onda(t, 1.1),
      y: -5 * Math.abs(onda(t, 1.1)),
      ay: 12 * onda(t, 1.1),
      by: -12 * onda(t, 1.1),
      cab: -6 * onda(t, 1.1),
    }),
    dura: 2.8,
  },
  // (se inclina a mirar lo que se tocó y vuelve: ni asiente ni niega ni se alegra, para no dar pistas)
  asoma: {
    cara: { abre: 1.1, cejaY: -2.6, sonrisa: 0.62, boca: 0.5, rubor: 0.35, mirY: 0.8 },
    a: { en: "frente", dx: 6, mano: "puno" },
    b: { en: "frente", dx: 6, mano: "puno" },
    cuerpo: { cab: -5, giro: -0.25 },
    ciclo: (t) => ({
      cabY: kf(t, [
        [0, 0],
        [0.25, 3],
        [0.75, 3],
        [1.1, 0],
      ]),
      inclina: kf(t, [
        [0, 0],
        [0.25, -4],
        [0.75, -4],
        [1.1, 0],
      ]),
    }),
    dura: 1.1,
  },
};

export const ESTADOS: readonly Estado[] = Object.keys(DEF) as Estado[];

/** El nombre de cada estado, para la galería del panel. */
export const NOMBRE_ESTADO: Record<Estado, string> = {
  reposo: "Reposo",
  saluda: "Saluda",
  conversa: "Conversa",
  explica: "Explica",
  lee: "Lee",
  concentrado: "Concentrado",
  atento: "Atento",
  reflexiona: "Reflexiona",
  sorpresa: "Sorpresa",
  feliz: "Feliz",
  celebra: "Celebra",
  anima: "Anima",
  corrige: "Corrige con cariño",
  despide: "Se despide",
  ora: "Ora",
  aplaude: "Aplaude",
  pulgar: "Pulgar arriba",
  brazos: "Brazos cruzados",
  salto: "Salta",
  reverencia: "Reverencia",
  alaba: "Alaba",
  asiente: "Asiente",
  baila: "Baila",
  asoma: "Se asoma",
};

/** Los 15 estados que piden las instrucciones (sección 6); el parpadeo y la respiración van siempre. */
export const ESTADOS_PEDIDOS = [
  "reposo",
  "saluda",
  "conversa",
  "explica",
  "lee",
  "concentrado",
  "reflexiona",
  "sorpresa",
  "feliz",
  "celebra",
  "anima",
  "corrige",
  "despide",
] as const satisfies readonly Estado[];

/**
 * El estado de cada gesto del personaje 3D (los que se ganan, GESTOS_3D, y las reacciones del compañero): lo que cada
 * alumno ya eligió sigue igual.
 */
export const DE_GESTO: Record<string, Estado> = {
  tranquilo: "reposo",
  conversa: "conversa",
  brazos: "brazos",
  pulgar: "pulgar",
  salto: "salto",
  estudia: "lee",
  saluda: "saluda",
  ora: "ora",
  aplaude: "aplaude",
  reverencia: "reverencia",
  alaba: "alaba",
  celebrar: "celebra",
  asiente: "asiente",
  explica: "explica",
  baila: "baila",
};
export const estadoDeGesto = (id: string | null | undefined): Estado => (id && DE_GESTO[id]) || "reposo";
