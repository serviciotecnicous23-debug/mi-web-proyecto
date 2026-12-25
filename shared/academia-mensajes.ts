// La cartelera del salón y los mensajes a cada alumno (13-dic-2026, pedido de Luis; docs/academia-mensajes.md).
// Liviano: lo usan el servidor y las páginas.

/** Lo más largo de un mensaje o un anuncio, y a cuántos alumnos se le escribe de una vez. */
export const LIMITES_MENSAJE = { titulo: 120, texto: 2000, destinatarios: 1000, enlace: 300, diasProgramar: 60 } as const;

/** «animo»: la palabra de ánimo que manda su mentor desde «Mis acompañados» (25-dic-2026). */
export type TipoMensaje = "mensaje" | "recordatorio" | "animo";
export type TipoAnuncio = "anuncio" | "aviso" | "celebracion";

export const TIPOS_MENSAJE: readonly { id: TipoMensaje; nombre: string }[] = [
  { id: "mensaje", nombre: "Mensaje" },
  { id: "recordatorio", nombre: "Recordatorio" },
];

export const TIPOS_ANUNCIO: readonly { id: TipoAnuncio; nombre: string }[] = [
  { id: "anuncio", nombre: "Anuncio" },
  { id: "aviso", nombre: "Aviso importante" },
  { id: "celebracion", nombre: "Celebración" },
];

/** A quién se le escribe de una vez (además de elegir alumnos uno por uno). «Sin estudiar» cuenta desde su última actividad. */
export type GrupoMensaje = "todos" | "sin7" | "sin14" | "sin30";
export const GRUPOS: readonly { id: GrupoMensaje; nombre: string; dias: number | null }[] = [
  { id: "todos", nombre: "Todos mis alumnos", dias: null },
  { id: "sin7", nombre: "Sin estudiar hace 7 días o más", dias: 7 },
  { id: "sin14", nombre: "Sin estudiar hace 14 días o más", dias: 14 },
  { id: "sin30", nombre: "Sin estudiar hace 30 días o más", dias: 30 },
];

/** ¿El alumno entra en el grupo? `dias`: los días desde su última actividad (null si nunca estudió). */
export function entraEnGrupo(grupo: GrupoMensaje, dias: number | null): boolean {
  const g = GRUPOS.find((x) => x.id === grupo);
  if (!g) return false;
  return g.dias == null || dias == null || dias >= g.dias;
}

/**
 * Mensajes típicos, listos para mandar. El texto se completa con los datos de cada alumno al enviarlo:
 * {nombre} (su primer nombre), {materia} (la que está cursando) y {dias} (desde su última actividad).
 */
export const PLANTILLAS: readonly { id: string; nombre: string; tipo: TipoMensaje; titulo: string; texto: string }[] = [
  {
    id: "extranamos",
    nombre: "Te extrañamos",
    tipo: "recordatorio",
    titulo: "Te extrañamos en la academia",
    texto: "Hola, {nombre}: hace {dias} que no te vemos por la academia. Tu lugar sigue guardado. Entra hoy aunque sea unos minutos y sigue con {materia}. ¡Te esperamos!",
  },
  {
    id: "no-abandones",
    nombre: "No abandones",
    tipo: "recordatorio",
    titulo: "No te rindas",
    texto: "Hola, {nombre}: sabemos que a veces el tiempo no alcanza. No abandones: retoma {materia} con una lección corta y vuelve a tomar el ritmo. Estamos contigo.",
  },
  {
    id: "animo",
    nombre: "Ánimo para seguir",
    tipo: "recordatorio",
    titulo: "¡Sigue adelante!",
    texto: "Hola, {nombre}: vas muy bien. Unos minutos cada día hacen la diferencia. Hoy te toca seguir con {materia}.",
  },
  {
    id: "examen",
    nombre: "Prepárate para el examen",
    tipo: "recordatorio",
    titulo: "Tu examen te espera",
    texto: "Hola, {nombre}: ya avanzaste mucho en {materia}. Repasa lo que te falta y prepárate para el examen final. ¡Tú puedes!",
  },
  {
    id: "felicitaciones",
    nombre: "Felicitaciones",
    tipo: "mensaje",
    titulo: "¡Felicitaciones!",
    texto: "Hola, {nombre}: queremos felicitarte por tu esfuerzo en la academia. ¡Sigue así!",
  },
  {
    id: "bienvenida",
    nombre: "Bienvenida",
    tipo: "mensaje",
    titulo: "Bienvenido a la academia",
    texto: "Hola, {nombre}: te damos la bienvenida a la Academia Avivando el Fuego. Empieza por tu primera lección y, si tienes una duda, escríbenos.",
  },
];

/**
 * Las palabras de ánimo que un mentor manda con un toque a quien acompaña (25-dic-2026): solo estas, ya escritas, con el
 * nombre, la materia y los días de cada uno. Una al día por persona (HORAS_ENTRE_ANIMOS).
 */
export const PALABRAS_DE_ANIMO: readonly { id: string; titulo: string; texto: string }[] = [
  { id: "te-espero", titulo: "Te espero de vuelta", texto: "Hola, {nombre}: hace {dias} que no te veo por la academia. Retoma {materia} con una lección corta. ¡Tú puedes!" },
  { id: "vas-bien", titulo: "¡Vas muy bien!", texto: "Hola, {nombre}: veo cómo avanzas en {materia}. ¡Sigue así, una lección a la vez!" },
  { id: "oro-por-ti", titulo: "Estoy orando por ti", texto: "Hola, {nombre}: estoy orando por ti y por tus estudios. Cuenta conmigo." },
  { id: "te-felicito", titulo: "¡Te felicito!", texto: "Hola, {nombre}: te felicito por tu esfuerzo. ¡Qué alegría acompañarte!" },
];
/** Lo que espera un mentor para volver a escribirle a la misma persona: así no se vuelve una molestia. */
export const HORAS_ENTRE_ANIMOS = 20;
/** La que conviene proponer primero: a quien se detuvo, que vuelva; a quien estudia, que siga. */
export const animoPara = (detenido: boolean): string => (detenido ? "te-espero" : "vas-bien");

export type DatosParaRellenar = { nombre: string; materia: string | null; dias: number | null };

/** Completa {nombre}, {materia} y {dias} con los datos de un alumno (lo demás queda tal cual). */
/**
 * (13-dic) El mensaje típico que va con las alertas de un alumno en «Necesitan ayuda»: si dejó de estudiar, «Te
 * extrañamos»; si se atoró o le cuesta, ánimo; si no cumple su meta o su repaso, que no abandone.
 */
export const PLANTILLA_DE_ALERTA: readonly [clave: string, plantilla: string][] = [
  ["inactivo", "extranamos"],
  ["sin-empezar", "extranamos"],
  ["atorado", "animo"],
  ["promedio", "animo"],
  ["meta", "no-abandones"],
  ["repaso", "no-abandones"],
];
export function plantillaParaAlertas(claves: string[]): string {
  for (const [clave, plantilla] of PLANTILLA_DE_ALERTA) if (claves.includes(clave)) return plantilla;
  return "animo";
}

export function rellenar(texto: string, d: DatosParaRellenar): string {
  const nombre = (d.nombre || "").trim().split(/\s+/)[0] || "estudiante";
  const dias = d.dias == null || d.dias < 1 ? "unos días" : d.dias === 1 ? "1 día" : `${d.dias} días`;
  return texto.split("{nombre}").join(nombre).split("{materia}").join(d.materia?.trim() || "tu materia").split("{dias}").join(dias);
}

/** Cómo firma quien escribe, según su rol en la web (lo ve el alumno debajo del mensaje). */
const CARGOS: Record<string, string> = {
  admin: "Administración de la academia",
  director: "Dirección del ministerio",
  staff_global: "Equipo del ministerio",
  maestro_ministerio: "Maestro del ministerio",
  obrero: "Obrero del ministerio",
  admin_iglesia: "Tu iglesia",
  maestro_iglesia: "Maestro de tu iglesia",
};
export const cargoDe = (role: string | null | undefined): string => CARGOS[role ?? ""] ?? "Academia Avivando el Fuego";

/** Cómo firma el mentor en la palabra de ánimo que manda. */
export const CARGO_MENTOR = "Tu mentor";

/** Un mensaje en la bandeja del alumno. */
export type MensajeVista = { id: number; tipo: TipoMensaje; titulo: string; texto: string; de: string; cargo: string; fecha: string; leido: boolean };

/** Un anuncio de la cartelera. `hasta`: deja de verse ese día (null: hasta que se quite). */
export type AnuncioVista = {
  id: number;
  tipo: TipoAnuncio;
  titulo: string;
  texto: string;
  enlace: string | null;
  fijado: boolean;
  de: string;
  cargo: string;
  desde: string;
  hasta: string | null;
  /** Solo en el panel: si ya se ve (o todavía no, o ya venció). */
  estado?: "programado" | "visible" | "vencido";
};

/** Lo que el salón pide: los anuncios que se ven hoy y cuántos mensajes tiene sin leer. */
export type CarteleraVista = { anuncios: AnuncioVista[]; sinLeer: number };

/** Un mensaje enviado o programado, en el panel. */
export type MensajeEnviado = {
  id: number;
  /** Los que salieron juntos (de la misma persona y a la misma hora) comparten el lote: el panel los muestra en uno. */
  lote: string;
  alumnoId: number;
  alumno: string;
  tipo: TipoMensaje;
  titulo: string;
  texto: string;
  de: string;
  enviarAt: string;
  enviado: boolean;
  leidoAt: string | null;
};

/** Un alumno para elegir a quién escribirle (los que el permiso deja ver). */
export type DestinatarioVista = { userId: number; nombre: string; matricula: string; materia: string | null; dias: number | null };

export type MensajesPanelVista = {
  enviados: MensajeEnviado[];
  anuncios: AnuncioVista[];
  alumnos: DestinatarioVista[];
  puede: { cartelera: boolean };
};

/** Los días desde una fecha (null si no hay fecha). */
export function diasDesde(fecha: string | null | undefined, ahora = Date.now()): number | null {
  const t = fecha ? Date.parse(fecha) : NaN;
  return Number.isFinite(t) ? Math.max(0, Math.floor((ahora - t) / 86_400_000)) : null;
}
