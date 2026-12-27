/**
 * El guion del estudio de «¿Quién es sabio?» (pedido de Luis, 26-dic-2026: adentro como en la portada): qué toma pintada se ve
 * en cada momento del programa y cuánto dura. Lo dibuja EstudioPintado.tsx; aquí no hay pantalla, para poder probarlo.
 */
export type Escena =
  | "sala2" | "pregunta" | "escucha" | "duda" | "suspenso" | "bien" | "mal" | "gradas" | "ancianos" | "llamada" | "publico" | "gano" | "podio" | "duelo" | "noche";
export type FaseEstudio =
  | "portada" | "entre" | "pregunta" | "confirmar" | "duda" | "suspenso" | "bien" | "segura" | "mal" | "gano" | "retiro" | "fin" | "mirando" | "podio" | "duelo" | "noche";

/** Quien sube al podio de la noche de los sabios (`cara`: su lugar en la sala, para que conserve su retrato). */
export type EnElPodio = { nombre: string; puesto: number; cara: number };

/** Lo que la pantalla del concurso le pide al estudio. */
export interface Estudio {
  setFase(f: FaseEstudio): void;
  /** Quita el letrero: la pregunta ya se lee en la hoja. */
  sinLetrero(): void;
  mostrarLogo(): void;
  mostrarGrada(n: number): void;
  mostrarMensaje(titulo: string, sub?: string): void;
  mostrarLlamada(nombre: string, restan: number): void;
  mostrarAncianos(pct: number[], quitadas: number[]): void;
  mostrarPodio(lista: EnElPodio[]): void;
  /** Quiénes miran en vivo: sus nombres salen cuando se ve al público. */
  setMirando(nombres: string[]): void;
  /** Alguien del público aplaudió: un momento con la gente. */
  aplauso(): void;
}

/** Una toma y sus segundos. La última de la lista vuelve a empezar desde la primera. */
export type Toma = readonly [Escena, number];
export const GUION: Record<FaseEstudio, readonly Toma[]> = {
  portada: [["sala2", 10], ["publico", 5], ["pregunta", 7], ["gradas", 6]],
  mirando: [["publico", 6], ["escucha", 10]],
  entre: [["gradas", 60]],
  pregunta: [["pregunta", 7], ["escucha", 10], ["publico", 4], ["escucha", 12]],
  confirmar: [["duda", 60]],
  duda: [["duda", 60]],
  suspenso: [["suspenso", 60]],
  bien: [["bien", 5], ["publico", 5]],
  segura: [["bien", 5], ["gradas", 5], ["publico", 5]],
  mal: [["mal", 60]],
  gano: [["gano", 10], ["publico", 5], ["bien", 5]],
  retiro: [["bien", 5], ["sala2", 10], ["publico", 5]],
  fin: [["mal", 10], ["sala2", 10], ["publico", 5]],
  podio: [["podio", 60]],
  duelo: [["duelo", 60]],
  noche: [["noche", 60]],
};

/** La toma que toca: la número `i` del guion de ese momento (da la vuelta al terminar). */
export const tomaDe = (f: FaseEstudio, i: number): Toma => GUION[f][i % GUION[f].length];

/** Lo que conviene tener bajado antes de que haga falta, en orden (lo que viene justo después de cada momento). */
export const LUEGO: Partial<Record<FaseEstudio, readonly Escena[]>> = {
  portada: ["sala2", "gradas", "pregunta", "escucha", "suspenso", "duda", "bien", "mal", "publico"],
  entre: ["pregunta", "escucha", "suspenso", "duda", "bien", "mal", "publico"],
  pregunta: ["escucha", "suspenso", "duda", "bien", "mal", "publico", "gradas"],
  mirando: ["publico", "escucha", "bien", "mal", "gradas"],
  duelo: ["duelo", "bien", "mal"],
  noche: ["noche", "pregunta", "escucha", "bien", "mal", "podio"],
};
