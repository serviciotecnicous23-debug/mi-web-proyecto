/**
 * El tutor virtual de la academia (16-dic-2026, pedido de Luis «para luego»; docs/academia-tutor.md). Al estilo de
 * Duolingo, pero el tutor es un personaje: Bernabé, el tutor de la academia, o el personaje 3D del alumno.
 *
 * - Ayuda con lo que se falló en las prácticas: lo muestra (qué fue, de qué lección, qué se eligió), lo repasa con el
 *   alumno (la misma actividad, en su forma de siempre) y lo explica (la corrección, la frase de la lección y, si hace
 *   falta, la parte de la lección para releer).
 * - No es obligatorio. Repasar los errores da pocos puntos, con tope diario, que suman al nivel de fuego y a la pestaña
 *   «Prácticas» del cuadro de honor; y sube un poco la nota de prácticas de la materia (tope pequeño, por materia).
 * - Sin IA: se arma con reglas y con lo que trae cada actividad (la respuesta correcta y la frase de la lección).
 *
 * Todo lo que da o quita lo decide el servidor (server/academia-tutor.ts); aquí están las reglas, las cuentas y los
 * textos, que comparten el servidor y las pantallas. Liviano: solo importa tipos y el aspecto inicial del personaje.
 */
import { aspectoInicial, type Aspecto } from "./academia-personaje";
import type { Pieza } from "./practicas";

export const TUTOR = {
  /** Los puntos de un error corregido con el tutor (80 o más en esa actividad). */
  bien: 5,
  /** Los puntos de un error que quedó a medias (de 50 a 79), o corregido después de pedir la ayuda. */
  medio: 2,
  /** Lo más que se gana con el tutor en un día (de Texas, la sede). */
  topeDia: 30,
  /** Cuántos errores trae cada repaso con el tutor. */
  porSesion: 6,
  /** Cuánto sube la nota de prácticas de una materia por cada lección con un error corregido con el tutor. */
  bonoPorLeccion: 1,
  /** Lo más que sube la nota de prácticas de una materia con el tutor. */
  bonoMax: 3,
  /** Cuántos días espera un error sin corregir (después ya no se muestra; la práctica del día lo sigue trayendo). */
  dias: 60,
  /** Cuántos errores se listan en la página del tutor. */
  lista: 30,
  /** Hasta cuántos días atrás se buscaron los errores de antes del tutor (una sola vez, al ponerlo). */
  diasAtras: 30,
} as const;

/** Una actividad queda corregida con el 80 % (como en las modalidades y el dominio). */
export const CORREGIDA = 0.8;
export const corregida = (puntaje: number | null | undefined) => (puntaje ?? 0) >= CORREGIDA - 1e-9;

/**
 * Los puntos que vale una actividad del repaso según cómo salió: corregida, a medias o todavía mal. Con la ayuda del
 * tutor (la frase de la lección antes de responder) vale como mucho lo de a medias.
 */
export function puntosDeRepaso(puntaje: number, conAyuda = false): number {
  const p = corregida(puntaje) ? TUTOR.bien : puntaje >= 0.5 - 1e-9 ? TUTOR.medio : 0;
  return conAyuda ? Math.min(p, TUTOR.medio) : p;
}

/**
 * Lo que se da ahora por un error: lo que vale esta vez menos lo que ya se le dio a ese mismo error (así un error da
 * como mucho sus 5 puntos, aunque se repase varias veces a medias).
 */
export const puntosNuevos = (vale: number, yaDados: number) => Math.max(0, vale - Math.max(0, yaDados));

/** Reparte lo que queda del tope del día: los puntos de cada actividad, en su orden, hasta llenarlo. */
export function conTopeDelDia(puntos: number[], yaHoy: number, tope: number = TUTOR.topeDia): number[] {
  let queda = Math.max(0, tope - Math.max(0, yaHoy));
  return puntos.map((p) => {
    const dado = Math.min(Math.max(0, p), queda);
    queda -= dado;
    return dado;
  });
}

/** Cuánto sube la nota de prácticas de una materia: 1 por cada lección corregida con el tutor, hasta 3. */
export const bonoTutor = (lecciones: number) => Math.min(TUTOR.bonoMax, Math.max(0, Math.floor(lecciones)) * TUTOR.bonoPorLeccion);

/** La nota de prácticas con lo del tutor, sin pasar de 100. */
export const conBonoTutor = (componente: number, bono: number) => Math.min(100, Math.round(componente) + Math.max(0, bono));

// ---------------------------------------------------------------- quién es el tutor

/** El tutor que eligió el alumno (se recuerda en el teléfono): el de la academia o su propio personaje. */
export type QuienTutor = "bernabe" | "propio";

/**
 * Bernabé, el tutor de la academia: un maestro mayor, de barba canosa, con el uniforme del ministerio, la estola de
 * servicio y su libro de estudio. Se llama como el que animaba a los discípulos nuevos (Hechos 4:36 y 9:27).
 */
export const ASPECTO_BERNABE: Aspecto = {
  ...aspectoInicial("h"),
  piel: 5,
  pelo: "raya",
  colorPelo: 8,
  ojos: 2,
  barba: true,
  gesto: "conversa",
  torso: "torso:uniforme",
  piernas: "piernas:estudio-oscuro",
  pies: "pies:botas-oscuras",
  hombros: "hombros:estola",
  mano: "mano:libro",
};

/** Por qué se llama Bernabé (la cita, al pie de la letra en la RV1960, comprobada con la Biblia del sitio). */
export const BERNABE = {
  nombre: "Bernabé",
  cita: "que traducido es, Hijo de consolación",
  ref: "Hechos 4:36",
  porque: "Así le pusieron los apóstoles a Bernabé. Animaba a los discípulos nuevos, acompañó a Saulo cuando los demás le tenían miedo y le dio otra oportunidad a Juan Marcos. Por eso se llama así el tutor de la academia: acompaña a quien se equivoca hasta que lo aprende.",
} as const;

// ---------------------------------------------------------------- lo que dice el tutor

/**
 * Un consejo para cada pieza, antes de intentarla otra vez: cómo mirarla, sin decir la respuesta. Frases enteras (así
 * se traducen), sin adjetivos con género y sin burlas.
 */
export const CONSEJO_PIEZA: Record<Pieza, string> = {
  tarjetas: "Lee la pregunta y di la respuesta en voz baja antes de voltear la tarjeta.",
  completa: "Lee la frase entera antes de elegir: cada palabra tiene que decir lo mismo que la lección.",
  relaciona: "Empieza por la pareja que tengas más segura: las que quedan se ven más claras.",
  clasifica: "Pregúntate primero qué tiene en común cada grupo y después acomoda cada frase.",
  ordena: "Busca primero el comienzo y el final: lo demás se acomoda entre los dos.",
  verdad: "Fíjate en las palabras pequeñas, como siempre, nunca o solo: a veces una sola cambia la verdad.",
  error: "Lee cada frase despacio y compárala con lo que dice la lección: el error suele estar en un detalle.",
  situacion: "Piensa qué haría alguien que vive lo que enseña la lección, no solo lo que suena bien.",
  explica: "Escríbelo con tus palabras y nombra la idea principal de la lección: no hace falta que sea largo.",
  linea: "Ubica primero los hechos que conoces mejor y acomoda los demás alrededor de ellos.",
  "mapa-ideas": "Lee cada flecha como una frase: la primera idea, la relación y la otra idea.",
  mapa: "Ubica primero un lugar que conozcas bien y guíate desde ahí.",
  pasaje: "Lee el pasaje completo una vez antes de tocar las palabras.",
  escenario: "En cada escena, elige lo que enseña la lección, aunque no sea lo más fácil.",
  caso: "Lee el caso completo y busca qué parte de la lección le responde.",
};

/** Lo que dice al mostrar cada error, según cuántas veces se falló. */
export const INTRO_FICHA = {
  una: [
    "Esta se te pasó la vez pasada. Inténtala otra vez conmigo.",
    "Vamos con otra que se te pasó. Lee con calma y adelante.",
    "Esta también la vemos juntos. Fíjate en el consejo.",
  ],
  dos: ["Esta se te pasó dos veces. Mírala conmigo con calma.", "Otra vez esta, y está bien: a la tercera va la vencida."],
  varias: ["Esta ya se te pasó varias veces. Vamos despacio, que hoy sale.", "Esta cuesta, y por eso la repasamos juntos. Paso a paso."],
} as const satisfies Record<string, readonly string[]>;

/** Lo que dice el tutor al mostrar cada error: según cuántas veces se falló, y distinto de una ficha a la otra (`k`). */
export function introDeFicha(veces: number, k = 0): string {
  const lista = veces >= 3 ? INTRO_FICHA.varias : veces === 2 ? INTRO_FICHA.dos : INTRO_FICHA.una;
  return lista[((k % lista.length) + lista.length) % lista.length];
}

/**
 * Las frases del tutor durante el repaso (las mismas claves que el compañero de práctica, que es quien las dice).
 * Frases enteras, sin adjetivos con género y sin burlas: el error es parte de aprender.
 */
export const DICHOS_TUTOR = {
  inicio: ["Repasemos juntos lo que se te pasó.", "Lo que se falla se aprende mejor. ¡Vamos!", "Con calma: hoy lo dejamos claro."],
  recupera: ["¡Eso es! Ahora sí lo tienes.", "¡Así se aprende! Bien corregido."],
  racha3: ["¡Vas corrigiendo todo!", "¡Muy bien! Sigue así."],
  racha5: ["¡Cuánto has aprendido hoy!", "¡Nada se te escapa!"],
  racha10: ["¡Qué repaso! Sigue con todo.", "¡Increíble! No te detengas."],
  medio: ["¡Casi! Mira lo que faltó y lo vemos otra vez.", "Vas cerca: lee la explicación con calma."],
  mal: ["No pasa nada: lee por qué y vuelve a la lección.", "Mira la explicación: la próxima vez sale.", "Equivocarse también enseña. Lo repasamos otro día."],
  mal2: ["Respira. Relee esa parte de la lección y sigue.", "Paso a paso: esta vuelve en tu próximo repaso."],
  ultima: ["¡La última! Ya casi terminamos.", "¡Cierra con todo!"],
  pista: ["Aquí tienes lo que dice la lección. Léelo con calma.", "Buena idea: la lección te guía."],
  espera: ["Tómate tu tiempo.", "Sin prisa: lee otra vez la pregunta."],
  esperaPista: ["Si te atoras, te puedo dar una ayuda.", "Sin prisa. Si hace falta, pídeme una ayuda."],
} as const satisfies Record<string, readonly string[]>;

// ---------------------------------------------------------------- lo que viaja entre el servidor y las pantallas

/** Lo que guarda el intento del tutor de cada actividad (en su estado, junto a la actividad). */
export type DatoTutor = {
  /** Cuántas veces se falló esa actividad. */
  veces: number;
  /** Cuándo se falló por última vez (ISO). */
  fallado: string | null;
  /** Lo que eligió la vez que la falló (en las piezas de una sola opción), o null. */
  antes: string | null;
  /** El intento donde se falló. */
  origen: number | null;
};

/** La ficha que muestra el tutor antes de cada actividad del repaso. */
export type FichaTutor = {
  materia: string;
  leccion: { titulo: string; n: number };
  objetivo: string;
  veces: number;
  fallado: string | null;
  antes: string | null;
  intro: string;
  consejo: string;
};

/** Un error que espera su repaso, en la página del tutor. */
export type ErrorPendiente = {
  clave: string;
  materia: { id: string; titulo: string };
  leccion: { id: string; titulo: string; n: number };
  objetivo: string;
  pieza: Pieza;
  veces: number;
  fallado: string;
};

/** La página del tutor (GET /api/academia/tutor). */
export type TutorVista = {
  /** Cuántos errores esperan su repaso (de los últimos `TUTOR.dias` días). */
  pendientes: number;
  porMateria: { id: string; titulo: string; pendientes: number; bono: number }[];
  /** Los más recientes (hasta `TUTOR.lista`). */
  lista: ErrorPendiente[];
  hoy: { puntos: number; tope: number };
  /** Todos los puntos ganados con el tutor y los errores corregidos con él. */
  total: number;
  corregidos: number;
  reglas: { bien: number; medio: number; topeDia: number; porSesion: number; bonoPorLeccion: number; bonoMax: number; dias: number };
};

/** Lo que pasó en un repaso con el tutor (va en el resultado de la práctica). */
export type ResultadoTutor = {
  total: number;
  corregidas: number;
  medias: number;
  /** Los puntos que se dieron (ya con el tope del día) y los que habría dado sin el tope. */
  puntos: number;
  sinTope: number;
  hoy: number;
  tope: number;
  /** Las materias donde subió la nota de prácticas con este repaso. */
  bonos: { materia: string; titulo: string; antes: number; ahora: number }[];
  /** Las notas de materia que se movieron (solo donde las prácticas entran en la nota). */
  notas: { materia: string; titulo: string; antes: number | null; ahora: number | null }[];
  /** Los errores que todavía esperan (de todos) y si alguno de este repaso quedó sin corregir. */
  quedan: number;
  faltaron: number;
};

/** El aviso del tutor al terminar una práctica con errores (va en el resultado de esa práctica). */
export type AvisoTutor = { pendientes: number; hoy: number; tope: number };

