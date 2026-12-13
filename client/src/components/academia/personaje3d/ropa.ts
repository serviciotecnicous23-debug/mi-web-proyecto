// Cómo se ve cada prenda del personaje 3D (shared/academia-personaje.ts): qué traje de Quaternius usa, con qué
// textura y con qué tinte. Los dos trajes gratuitos (campesino y explorador) dan muchos colores con el tinte del
// motor: los verdes del explorador pasan a los colores del tabernáculo (azul, púrpura y carmesí) y al oro, y lo
// claro del traje de estudio pasa a azul o a lino blanco.

export type Traje = "campesino" | "explorador";
export type TexturaRopa = "campesino" | "campesino2" | "explorador" | "explorador3";

/**
 * Un tinte que corre en la GPU sobre la textura:
 * - modo 1: cambia solo los colores cerca de un tono (a = [tono, ancho, saturación mínima]);
 * - modo 2: cambia lo claro y poco saturado (a = [valor mínimo, saturación máxima, 0]);
 * - modo 3: todo.
 * b = [tono nuevo (-1 deja el mismo), saturación ×, valor ×, saturación +].
 */
export type Tinte = { modo: 1 | 2 | 3; a: [number, number, number]; b: [number, number, number, number] };

export type Ropa = { traje: Traje; tex: TexturaRopa; tinte?: Tinte; brillo?: number; /** El uniforme del ministerio o de la radio (./uniforme.ts). */ uniforme?: "ministerio" | "radio" };

// los verdes del explorador (los cueros, metales y lo claro quedan como están)
const verdes = (tono: number, sat = 1, val = 1, mas = 0): Tinte => ({ modo: 1, a: [0.3, 0.14, 0.12], b: [tono, sat, val, mas] });
// lo claro del traje de estudio (la camisa crema)
const claros = (tono: number, sat: number, val: number, mas = 0): Tinte => ({ modo: 2, a: [0.48, 0.4, 0], b: [tono, sat, val, mas] });

const JACINTO = verdes(0.6, 1.05, 1.0);
const GRANA = verdes(0.985, 1.2, 0.92, 0.08);
const PURPURA = verdes(0.79, 0.95, 0.95);
const ORO = verdes(0.12, 1.0, 1.45, 0.28);

export const ROPA: Record<string, Ropa> = {
  "torso:estudio": { traje: "campesino", tex: "campesino" },
  "torso:estudio-oliva": { traje: "campesino", tex: "campesino2" },
  "torso:estudio-azul": { traje: "campesino", tex: "campesino", tinte: claros(0.6, 0, 0.86, 0.42) },
  "torso:camino": { traje: "explorador", tex: "explorador" },
  "torso:camino-arena": { traje: "explorador", tex: "explorador3" },
  "torso:camino-jacinto": { traje: "explorador", tex: "explorador", tinte: JACINTO },
  "torso:camino-grana": { traje: "explorador", tex: "explorador", tinte: GRANA },
  "torso:camino-purpura": { traje: "explorador", tex: "explorador", tinte: PURPURA },
  "torso:uniforme": { traje: "campesino", tex: "campesino", uniforme: "ministerio" },
  "torso:uniforme-radio": { traje: "campesino", tex: "campesino", uniforme: "radio" },
  "torso:lino-fino": { traje: "campesino", tex: "campesino", tinte: claros(-1, 0.12, 1.16), brillo: 0.08 },
  "torso:camino-honor": { traje: "explorador", tex: "explorador", tinte: ORO, brillo: 0.05 },

  "piernas:estudio": { traje: "campesino", tex: "campesino" },
  "piernas:estudio-oscuro": { traje: "campesino", tex: "campesino2" },
  "piernas:camino": { traje: "explorador", tex: "explorador" },
  "piernas:camino-arena": { traje: "explorador", tex: "explorador3" },
  "piernas:camino-jacinto": { traje: "explorador", tex: "explorador", tinte: JACINTO },
  "piernas:camino-grana": { traje: "explorador", tex: "explorador", tinte: GRANA },

  "pies:botas": { traje: "campesino", tex: "campesino" },
  "pies:botas-oscuras": { traje: "campesino", tex: "campesino2" },
  "pies:camino": { traje: "explorador", tex: "explorador" },
  "pies:camino-arena": { traje: "explorador", tex: "explorador3" },

  "cabeza:capucha": { traje: "explorador", tex: "explorador" },
  "cabeza:capucha-arena": { traje: "explorador", tex: "explorador3" },
  "hombros:hombrera": { traje: "explorador", tex: "explorador" },
};

export const ropaDe = (id: string, siNo: string): Ropa => ROPA[id] ?? ROPA[siNo];

/** La animación de reposo según lo que lleva en la mano (lo que se sostiene arriba o colgado pide su postura). */
export const POSE_DE_MANO: Record<string, string> = {
  "mano:antorcha": "Idle_Torch_Loop",
  "mano:cayado": "Idle_Torch_Loop",
  "mano:gran-rollo": "Idle_Torch_Loop",
  "mano:lampara": "Idle_Lantern_Loop",
  "mano:cantaro": "Idle_Lantern_Loop",
  "mano:arpa": "Idle_Lantern_Loop",
  "mano:escudo": "Idle_Shield_Loop",
};

/**
 * Lo que hace cada gesto (en orden; los bucles con sus segundos). `manos`: suelta lo que tiene en la mano mientras tanto;
 * `punos`: deja las manos como las trae la animación (sin abrirlas); `sorpresa`: levanta las cejas; `hecho`: hecho a mano
 * encima del reposo (gestos.ts), con el clip «reposo» (la postura de reposo de lo que lleva en la mano).
 */
export const PLAN_GESTO: Record<string, { pasos: { clip: string; seg?: number }[]; manos?: boolean; banco?: boolean; punos?: boolean; sorpresa?: boolean; hecho?: boolean }> = {
  conversa: { pasos: [{ clip: "Idle_Talking_Loop", seg: 4.5 }] },
  brazos: { pasos: [{ clip: "Idle_FoldArms_Loop", seg: 5 }], manos: true },
  pulgar: { pasos: [{ clip: "Yes" }], manos: true },
  salto: { pasos: [{ clip: "Jump_Start" }, { clip: "Jump_Loop", seg: 0.25 }, { clip: "Jump_Land" }], manos: true },
  estudia: { pasos: [{ clip: "Sitting_Enter" }, { clip: "Sitting_Idle_Loop", seg: 5 }, { clip: "Sitting_Exit" }], manos: true, banco: true },
  // (hechos a mano, v3)
  ora: { pasos: [{ clip: "reposo", seg: 4.2 }], manos: true, hecho: true },
  alaba: { pasos: [{ clip: "reposo", seg: 4.6 }], manos: true, hecho: true },
  saluda: { pasos: [{ clip: "reposo", seg: 2.6 }], hecho: true, sorpresa: true },
  aplaude: { pasos: [{ clip: "reposo", seg: 2.8 }], manos: true, hecho: true, sorpresa: true },
  reverencia: { pasos: [{ clip: "reposo", seg: 2.6 }], manos: true, hecho: true },
  // (la fiesta de un logro nuevo)
  celebrar: { pasos: [{ clip: "Jump_Start" }, { clip: "Jump_Loop", seg: 0.2 }, { clip: "Jump_Land" }, { clip: "Yes" }], manos: true },
  // (las reacciones del compañero de práctica, 12-dic: no son gestos que se elijan, solo responden a lo que pasa)
  asiente: { pasos: [{ clip: "Yes" }], manos: true },
  explica: { pasos: [{ clip: "Idle_Talking_Loop", seg: 2.6 }] },
  baila: { pasos: [{ clip: "Dance_Loop", seg: 2.6 }, { clip: "Yes" }], manos: true, sorpresa: true },
};
