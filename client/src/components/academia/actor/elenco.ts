// El elenco ilustrado de la academia (docs/academia-personajes-ilustrados.md, sección 3): quién es cada uno, qué
// papel tiene y cómo se convierten los 24 estados del motor en sus poses dibujadas y su movimiento.
import type { Estado } from "@/components/academia/personaje2d/estados";
import { DATOS } from "./datos";
import type { DatosActor, DatosPose, Pose } from "./tipos";

export const IDS_ANIMALES = ["leon", "paloma", "cordero", "aguila", "ciervo", "hormiga", "abeja", "pez", "camello", "buey"] as const;
export const IDS_MAESTROS = ["pablo", "salomon", "debora", "timoteo", "lucas", "priscila"] as const;
export type IdAnimal = (typeof IDS_ANIMALES)[number];
export type IdMaestro = (typeof IDS_MAESTROS)[number];
export type IdActor = "llama" | IdAnimal | IdMaestro | "bernabe";

export type Papel = "anfitriona" | "companero" | "maestro" | "tutor";

export type FichaActor = {
  id: IdActor;
  nombre: string;
  papel: Papel;
  /** Una línea sobre su carácter (se muestra al elegirlo). */
  lema: string;
  /** Cómo está dibujado: de cuerpo entero o de la cintura para arriba. */
  corte: "cuerpo" | "medio";
  /** El color de su fondo en las fotos redondas. */
  tono: string;
  /**
   * (18-dic) Dónde está la cara en la foto redonda, por pose, cuando no basta el encuadre de siempre (la mitad de arriba
   * centrada en los pies): astas, antenas o la cabeza a un lado. x: del centro de los pies al centro de la cara; y: de
   * arriba al centro de la cara; z: cuánto del alto cabe en el círculo. Todo en fracciones del alto.
   */
  foto?: Partial<Record<Pose, { x: number; y: number; z: number }>>;
};

export const ELENCO: Record<IdActor, FichaActor> = {
  llama: { id: "llama", nombre: "La llama", papel: "anfitriona", lema: "La llama de la academia: te recibe, te explica y celebra contigo.", corte: "cuerpo", tono: "#FFB547" },
  leon: { id: "leon", nombre: "León", papel: "companero", lema: "Valiente y noble: no se rinde ante una pregunta difícil.", corte: "cuerpo", tono: "#F2B24C" },
  paloma: { id: "paloma", nombre: "Paloma", papel: "companero", lema: "Mansa y paciente: te acompaña con calma.", corte: "cuerpo", tono: "#A9C7F2" },
  cordero: { id: "cordero", nombre: "Cordero", papel: "companero", lema: "Tierno y fiel: sigue cada lección contigo.", corte: "cuerpo", tono: "#C9E3A6" },
  aguila: { id: "aguila", nombre: "Águila", papel: "companero", lema: "Mira lejos: te ayuda a ver la idea completa.", corte: "cuerpo", tono: "#9CC3E8" },
  ciervo: { id: "ciervo", nombre: "Ciervo", papel: "companero", lema: "Busca el agua viva: le encanta aprender.", corte: "cuerpo", tono: "#E3C29B", foto: { atento: { x: 0.21, y: 0.35, z: 0.4 } } },
  hormiga: { id: "hormiga", nombre: "Hormiga", papel: "companero", lema: "Constante y trabajadora: un poco cada día.", corte: "cuerpo", tono: "#E8A08F", foto: { atento: { x: 0.17, y: 0.39, z: 0.46 } } },
  abeja: { id: "abeja", nombre: "Abeja", papel: "companero", lema: "Dulce y diligente: junta lo mejor de cada lección.", corte: "cuerpo", tono: "#FFD66B", foto: { atento: { x: 0.26, y: 0.4, z: 0.56 } } },
  pez: { id: "pez", nombre: "Pez", papel: "companero", lema: "Alegre y sencillo: nada contigo hasta el final.", corte: "cuerpo", tono: "#8FD3E8", foto: { atento: { x: 0.2, y: 0.23, z: 0.46 } } },
  camello: { id: "camello", nombre: "Camello", papel: "companero", lema: "Resistente: te acompaña en los caminos largos.", corte: "cuerpo", tono: "#E6C48F", foto: { atento: { x: 0.28, y: 0.19, z: 0.44 } } },
  buey: { id: "buey", nombre: "Buey", papel: "companero", lema: "Fuerte y servicial: carga contigo lo difícil.", corte: "cuerpo", tono: "#C7A98C" },
  pablo: { id: "pablo", nombre: "Pablo", papel: "maestro", lema: "El maestro de la doctrina y de las misiones.", corte: "medio", tono: "#C9A7F5" },
  salomon: { id: "salomon", nombre: "Salomón", papel: "maestro", lema: "El maestro de la sabiduría y del liderazgo.", corte: "medio", tono: "#F5D27A" },
  debora: { id: "debora", nombre: "Débora", papel: "maestro", lema: "La maestra de la alabanza y de la oración.", corte: "medio", tono: "#F2A8C4" },
  timoteo: { id: "timoteo", nombre: "Timoteo", papel: "maestro", lema: "El maestro de la vida pastoral y de los jóvenes.", corte: "medio", tono: "#9ED8C8" },
  lucas: { id: "lucas", nombre: "Lucas", papel: "maestro", lema: "El maestro de la historia y del cuidado de las personas.", corte: "medio", tono: "#A7CDF2" },
  priscila: { id: "priscila", nombre: "Priscila", papel: "maestro", lema: "La maestra de la familia y de los niños.", corte: "medio", tono: "#F5B98F" },
  bernabe: { id: "bernabe", nombre: "Bernabé", papel: "tutor", lema: "El tutor que repasa contigo lo que fallaste, con ánimo.", corte: "medio", tono: "#B9D89A" },
};

export const IDS_ACTORES = Object.keys(ELENCO) as IdActor[];
export const esActor = (s: unknown): s is IdActor => typeof s === "string" && s in ELENCO;

/** Los datos dibujados de un personaje (null mientras no esté en datos.ts). */
export function datosDe(id: IdActor): DatosActor | null {
  return (DATOS as Record<string, DatosActor>)[id] ?? null;
}

/** Si ya tiene su dibujo (los que faltan se ven con la llama mientras tanto). */
export const tieneDibujo = (id: IdActor) => !!datosDe(id)?.poses && Object.keys(datosDe(id)!.poses).length > 0;
/**
 * (18-dic) Si ya puede enseñar una lección: tiene su hoja de reposo y explicación (con ojos y boca que se mueven). Con solo
 * los gestos, su «reposo» sería otro gesto (la mano en la oreja, por ejemplo) y se vería raro durante toda la lección.
 */
export const puedeEnsenar = (id: IdActor) => !!datosDe(id)?.poses?.reposo && !!datosDe(id)?.poses?.explica;

// ---------------------------------------------------------------- de los estados a las poses

/** El movimiento que acompaña a cada estado (motor.ts lo hace). */
export type Movimiento =
  | "respira"
  | "habla"
  | "explica"
  | "lee"
  | "atento"
  | "piensa"
  | "saluda"
  | "sorpresa"
  | "rebota"
  | "salta"
  | "anima"
  | "suave"
  | "ora"
  | "aplaude"
  | "pulgar"
  | "firme"
  | "salto"
  | "reverencia"
  | "alaba"
  | "asiente"
  | "baila"
  | "asoma";

export type Signo = "exclama" | "piensa" | "chispas" | "notas" | "idea" | "confeti";

export type Guion = {
  /** La pose dibujada y, si no la tiene todavía, las que la reemplazan en orden. */
  poses: Pose[];
  mov: Movimiento;
  /** Segundos que dura (los estados de fondo no tienen). */
  dura?: number;
  /** Mueve la boca mientras está en este estado. */
  habla?: boolean;
  signo?: Signo;
};

export const GUION: Record<Estado, Guion> = {
  reposo: { poses: ["reposo", "atento", "feliz"], mov: "respira" },
  conversa: { poses: ["reposo", "atento", "feliz"], mov: "habla", habla: true },
  explica: { poses: ["explica", "saluda", "reposo", "atento"], mov: "explica", habla: true },
  lee: { poses: ["lee", "reposo", "atento"], mov: "lee" },
  concentrado: { poses: ["atento", "reflexiona", "reposo"], mov: "atento" },
  atento: { poses: ["atento", "reposo", "feliz"], mov: "atento" },
  reflexiona: { poses: ["reflexiona", "atento", "reposo"], mov: "piensa", signo: "piensa" },
  saluda: { poses: ["saluda", "feliz", "reposo"], mov: "saluda", dura: 1.9 },
  despide: { poses: ["saluda", "feliz", "reposo"], mov: "saluda", dura: 1.9 },
  sorpresa: { poses: ["sorpresa", "feliz", "reposo"], mov: "sorpresa", dura: 1.5, signo: "exclama" },
  feliz: { poses: ["feliz", "celebra", "reposo"], mov: "rebota", dura: 1.7 },
  celebra: { poses: ["celebra", "feliz", "reposo"], mov: "salta", dura: 2.1, signo: "confeti" },
  anima: { poses: ["anima", "pulgar", "feliz", "reposo"], mov: "anima", dura: 1.9, signo: "idea" },
  corrige: { poses: ["corrige", "atento", "reposo"], mov: "suave", dura: 2.3 },
  ora: { poses: ["ora", "reposo"], mov: "ora", dura: 3.6 },
  aplaude: { poses: ["feliz", "celebra", "reposo"], mov: "aplaude", dura: 1.7 },
  pulgar: { poses: ["pulgar", "anima", "feliz", "reposo"], mov: "pulgar", dura: 1.7, signo: "chispas" },
  brazos: { poses: ["brazos", "atento", "reposo"], mov: "firme", dura: 3 },
  salto: { poses: ["celebra", "feliz", "reposo"], mov: "salto", dura: 1.3, signo: "chispas" },
  reverencia: { poses: ["corrige", "ora", "reposo"], mov: "reverencia", dura: 1.9 },
  alaba: { poses: ["celebra", "feliz", "reposo"], mov: "alaba", dura: 3.2, signo: "notas" },
  asiente: { poses: ["atento", "feliz", "reposo"], mov: "asiente", dura: 1.3 },
  baila: { poses: ["feliz", "celebra", "reposo"], mov: "baila", dura: 2.8, signo: "notas" },
  asoma: { poses: ["atento", "reposo", "feliz"], mov: "asoma", dura: 1.1 },
};

/** La primera pose del guion que este personaje tiene dibujada. */
export function poseDe(d: DatosActor, estado: Estado): Pose {
  const g = GUION[estado] ?? GUION.reposo;
  for (const p of g.poses) if (d.poses[p]) return p;
  return (Object.keys(d.poses)[0] as Pose) ?? "reposo";
}

export const URL_BASE = "/personajes/v1";
export function urlPose(id: IdActor, pose: Pose, dp: DatosPose): string {
  return `${URL_BASE}/${id}/${pose}.webp?v=${dp.v}`;
}
export function urlParche(id: IdActor, pose: Pose, que: "ojos" | "boca", v: string): string {
  return `${URL_BASE}/${id}/${pose}-${que}.webp?v=${v}`;
}

// ---------------------------------------------------------------- qué maestro presenta cada materia

const MAESTRO_ESPECIALIDAD: Record<string, IdMaestro> = {
  "evangelismo-misiones": "pablo",
  "biblicos-avanzados": "pablo",
  pastoral: "timoteo",
  juventud: "timoteo",
  alabanza: "debora",
  intercesion: "debora",
  ninez: "priscila",
  "familia-consejeria": "priscila",
  comunicaciones: "lucas",
  capellania: "lucas",
  "liderazgo-administracion": "salomon",
  "obra-social": "salomon",
};

/** Palabras del título que dicen de qué trata una materia de los niveles (la primera que aparece manda). */
const MAESTRO_TEMA: [RegExp, IdMaestro][] = [
  [/doctrin|teolog|ep[ií]stola|romanos|gracia|salvaci|evangeli[sz]|misi[oó]n|predic|homil|apolog/i, "pablo"],
  [/sabidur|proverb|salmo|po[eé]tic|liderazg|administr|[eé]tica|mayordom|reyes/i, "salomon"],
  [/alaban|adoraci|oraci|interces|ayuno|esp[ií]ritu santo|avivamiento|profet/i, "debora"],
  [/pastor|discipul|juvent|j[oó]ven|car[aá]cter|vida cristiana|disciplina|servicio|ministerio/i, "timoteo"],
  [/historia|hechos|lucas|evangelios|nuevo testamento|iglesia primitiva|investig|estudio b[ií]blico|herramientas|hermen[eé]utica|ex[eé]gesis/i, "lucas"],
  [/familia|matrimonio|niñ|hogar|consejer|mujer|hospital|comunidad|ense[nñ]anza/i, "priscila"],
];

/** El maestro que presenta una materia: por su especialidad, por su tema o, si no, uno fijo según su nombre. */
export function maestroDe(m: { id: string; titulo: string; especialidad?: string | null }): IdMaestro {
  if (m.especialidad && MAESTRO_ESPECIALIDAD[m.especialidad]) return MAESTRO_ESPECIALIDAD[m.especialidad];
  for (const [re, quien] of MAESTRO_TEMA) if (re.test(m.titulo)) return quien;
  let h = 0;
  for (let i = 0; i < m.id.length; i++) h = (h * 31 + m.id.charCodeAt(i)) >>> 0;
  return IDS_MAESTROS[h % IDS_MAESTROS.length];
}

// ---------------------------------------------------------------- el compañero que elige el alumno (en este aparato)

const CLAVE_COMPANERO = "academia:companero";
export function companeroGuardado(): IdAnimal {
  try {
    const v = localStorage.getItem(CLAVE_COMPANERO);
    if (v && (IDS_ANIMALES as readonly string[]).includes(v)) return v as IdAnimal;
  } catch {
    /* sin almacenamiento: el de siempre */
  }
  return "leon";
}
export function guardarCompanero(id: IdAnimal) {
  try {
    localStorage.setItem(CLAVE_COMPANERO, id);
    window.dispatchEvent(new CustomEvent("academia:companero", { detail: id }));
  } catch {
    /* sin almacenamiento: dura lo que dure la página */
  }
}
