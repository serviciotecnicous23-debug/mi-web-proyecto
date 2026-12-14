// El perfil completo de un alumno para la Dirección académica (server/academia-perfil.ts, docs/academia-panel.md, parte 2):
// por dónde va y cuál es su próximo paso, sus notas por materia y cada intento de examen, su tiempo de estudio semana a
// semana, sus fortalezas y lo que le cuesta (por lección y por tipo de pregunta), el repaso, los versículos, las
// actividades de su nivel, las alertas y la bitácora de seguimiento. Aquí van los tipos y las reglas (sin base de datos).
import type { Bloom } from "./academia-base";
import type { EstadoObjetivo } from "./practicas";

export const NOMBRE_BLOOM: Record<Bloom, string> = {
  recordar: "Recordar (memoria)",
  comprender: "Comprender",
  aplicar: "Aplicar",
  analizar: "Analizar",
  evaluar: "Evaluar",
  crear: "Crear",
};

/** Las alertas: alta (actuar pronto), media (mirar) e info (para saber). Solo las ve el panel, nunca el alumno. */
export type GravedadAlerta = "alta" | "media" | "info";
export type AlertaPerfil = { clave: string; gravedad: GravedadAlerta; titulo: string; detalle: string };

export type SemanaEstudio = { inicio: string; minutos: number; lecciones: number };
/** Un mensaje de la academia a un alumno, en su perfil del panel: `cuando` es la hora de envío (o la programada). */
export type MensajeAlumno = { id: number; tipo: string; titulo: string; de: string; cuando: string; programado: boolean; leido: string | null };
export type DiaEstudio = { dia: string; minutos: number };
/** Cuánto acierta en algo (una lección o un tipo de pregunta): sus respuestas bien de todas las que dio. */
export type Acierto = { clave: string; nombre: string; detalle?: string; bien: number; total: number; pct: number };
export type PreguntaDificil = { id: string; texto: string; donde: string; fallos: number; aciertos: number };
export type TipoIntento = "final" | "mini" | "breve" | "suficiencia" | "integral" | "trabajo" | "otro";
export type IntentoExamen = { clave: string; titulo: string; tipo: TipoIntento; intento: number; nota: number; aciertos: number; de: number; fecha: string; aprobado: boolean };
export type ReflexionAlumno = { leccion: string; materia: string; texto: string; fecha: string };

export type TipoSeguimiento = "nota" | "llamada" | "mensaje" | "visita" | "reunion" | "oracion";
export const TIPOS_SEGUIMIENTO: { id: TipoSeguimiento; texto: string }[] = [
  { id: "nota", texto: "Nota" },
  { id: "llamada", texto: "Llamada" },
  { id: "mensaje", texto: "Mensaje" },
  { id: "visita", texto: "Visita" },
  { id: "reunion", texto: "Reunión" },
  { id: "oracion", texto: "Oración" },
];
export const LIMITES_SEGUIMIENTO = { min: 5, max: 1500 };
export type NotaSeguimiento = { id: number; tipo: TipoSeguimiento; texto: string; autor: string; fecha: string };

/** El mejor intento de un examen de cierre: el integral de un nivel (se aprueba con 75) o el trabajo final de una especialidad (70). */
export type CierreAvance = { mejor: number; intentos: number; aprobado: boolean };
export type NivelAvance = {
  n: number; nombre: string; aprobadas: number; enCurso: number; de: number; completado: string | null; promedio: number | null; actual: boolean;
  integral?: CierreAvance | null;
};
export type EspecialidadAvance = { id: string; nombre: string; aprobadas: number; enCurso: number; de: number; completada: string | null; trabajo?: CierreAvance | null };
export type ComponenteNota = { id: string; texto: string; peso: number; valor: number | null };
export type MateriaNotas = {
  id: string;
  titulo: string;
  grupo: string;
  estado: "aprobada" | "en-curso";
  nota: number | null;
  componentes: ComponenteNota[];
  lecciones: number;
  de: number;
  /** La siguiente lección por hacer (en orden), si le falta alguna. */
  siguiente: string | null;
  intentosFinal: number;
  mejorFinal: number | null;
};
export type RequisitoNivel = { texto: string; detalle: string; hecho: boolean };

export type PerfilAlumno = {
  generado: string;
  resumen: {
    nivelActual: { n: number; nombre: string } | null;
    /** Las materias de los cinco niveles: aprobadas de todas (el programa de formación). */
    programa: { aprobadas: number; de: number; pct: number };
    promedio: number | null;
    aprobadas: number;
    enCurso: number;
    lecciones: number;
    diasInscrito: number;
    diasSinEstudiar: number;
    racha: number;
  };
  estudio: {
    minutosTotal: number;
    minutos30: number;
    sesiones30: number;
    diasActivos30: number;
    metaSemanal: number;
    /** Las últimas 12 semanas (de lunes a domingo), de la más antigua a la actual. */
    semanas: SemanaEstudio[];
    /** Los últimos 84 días, del más antiguo a hoy (hora de Texas). */
    dias: DiaEstudio[];
    videoMinutos: number;
  };
  niveles: NivelAvance[];
  especialidades: EspecialidadAvance[];
  materias: MateriaNotas[];
  examenes: IntentoExamen[];
  aprendizaje: { respuestas: number; porBloom: Acierto[]; porLeccion: Acierto[]; dificiles: PreguntaDificil[] | null };
  repaso: { total: number; dominadas: number; vencidas: number; fallos: number };
  versiculos: { aprendidos: number; dominados: number; de: number };
  cuaderno: { notas: number; resaltados: number };
  actividades: { nivel: number; nombre: string; requisitos: RequisitoNivel[] }[];
  alertas: AlertaPerfil[];
  /** (14-dic) Los últimos mensajes que le escribió la academia, con quién y si los leyó (null: sin permiso de mensajes). */
  mensajes?: MensajeAlumno[] | null;
  logros: string[];
  proximo: string | null;
  reflexiones: ReflexionAlumno[] | null;
  seguimiento: NotaSeguimiento[] | null;
  puede: { seguimiento: boolean; preguntas: boolean; reflexiones: boolean };
};

// ---------------------------------------------------------------- las fechas (días de Texas en texto AAAA-MM-DD)

const DIA_MS = 86_400_000;
const aFecha = (dia: string) => new Date(`${dia}T12:00:00Z`);
const aDia = (d: Date) => d.toISOString().slice(0, 10);
export const sumarDias = (dia: string, n: number) => aDia(new Date(aFecha(dia).getTime() + n * DIA_MS));
export const diasEntre = (desde: string, hasta: string) => Math.round((aFecha(hasta).getTime() - aFecha(desde).getTime()) / DIA_MS);
/** El lunes de la semana de ese día. */
export function lunesDe(dia: string): string {
  const d = aFecha(dia).getUTCDay(); // 0 domingo
  return sumarDias(dia, d === 0 ? -6 : 1 - d);
}

/** Los últimos `n` días hasta `hoy`, con los minutos de cada uno (0 si no estudió). */
export function diasRecientes(estudio: DiaEstudio[], hoy: string, n = 84): DiaEstudio[] {
  const por = new Map(estudio.map((e) => [e.dia, e.minutos]));
  return Array.from({ length: n }, (_, i) => {
    const dia = sumarDias(hoy, i - n + 1);
    return { dia, minutos: por.get(dia) ?? 0 };
  });
}

/** Las últimas `n` semanas (de lunes a domingo) hasta la de `hoy`: los minutos de estudio y las lecciones completadas. */
export function semanasDe(estudio: DiaEstudio[], leccionesCompletadas: string[], hoy: string, n = 12): SemanaEstudio[] {
  const ultima = lunesDe(hoy);
  const semanas = Array.from({ length: n }, (_, i) => ({ inicio: sumarDias(ultima, (i - n + 1) * 7), minutos: 0, lecciones: 0 }));
  const idx = (dia: string) => {
    const k = Math.floor(diasEntre(semanas[0].inicio, dia) / 7);
    return k >= 0 && k < n ? k : -1;
  };
  for (const e of estudio) {
    const k = idx(e.dia);
    if (k >= 0) semanas[k].minutos += e.minutos;
  }
  for (const dia of leccionesCompletadas) {
    const k = idx(dia);
    if (k >= 0) semanas[k].lecciones++;
  }
  return semanas;
}

// ---------------------------------------------------------------- la racha, con un día de gracia por semana

/**
 * La racha perdona un día sin estudiar por semana, para no desanimar: si el alumno falta un día, al día siguiente
 * todavía la salva estudiando, siempre que no haya usado otro día de gracia en los 7 días de antes. El día perdonado no
 * suma: la racha cuenta los días que estudió.
 */
export const RACHA_GRACIA_DIAS = 7;

/** Si se puede perdonar el día `perdonado`: el último día de gracia (`gracia`) fue hace 7 días o más, o nunca. */
export const graciaLibre = (gracia: string | null, perdonado: string) => !gracia || diasEntre(gracia, perdonado) >= RACHA_GRACIA_DIAS;

/** La racha guardada: los días, el último día que estudió y el último día que se le perdonó. */
export type EstadoRacha = { racha: number; fecha: string | null; gracia: string | null };

/** Cómo queda la racha al estudiar `hoy`: sigue si estudió ayer, o anteayer con su día de gracia libre; si no, vuelve a 1. */
export function siguienteRacha(r: EstadoRacha, hoy: string): EstadoRacha {
  if (r.fecha === hoy) return r;
  const d = r.fecha ? diasEntre(r.fecha, hoy) : -1;
  if (d === 1) return { racha: r.racha + 1, fecha: hoy, gracia: r.gracia };
  const ayer = sumarDias(hoy, -1);
  if (d === 2 && r.racha > 0 && graciaLibre(r.gracia, ayer)) return { racha: r.racha + 1, fecha: hoy, gracia: ayer };
  return { racha: 1, fecha: hoy, gracia: r.gracia };
}

/**
 * La racha que vale hoy: si su último día es hoy o ayer, o anteayer si todavía tiene libre su día de gracia (entonces la
 * salva estudiando hoy). Si no, ya se cortó.
 */
export function rachaVigente(racha: number, fecha: string | null, hoy: string, gracia: string | null = null): number {
  if (!fecha || racha <= 0) return 0;
  const d = diasEntre(fecha, hoy);
  if (d === 0 || d === 1) return racha;
  return d === 2 && graciaLibre(gracia, sumarDias(hoy, -1)) ? racha : 0;
}

/** Si la racha sigue solo por el día de gracia (ayer no estudió): para avisarle que hoy la salva estudiando. */
export function rachaEnGracia(racha: number, fecha: string | null, hoy: string, gracia: string | null = null): boolean {
  return !!fecha && diasEntre(fecha, hoy) === 2 && rachaVigente(racha, fecha, hoy, gracia) > 0;
}

/** La racha de los días con estudio (en cualquier orden), contada día por día como `siguienteRacha`. */
export function rachaDeDias(dias: Iterable<string>, hoy: string): number {
  let r: EstadoRacha = { racha: 0, fecha: null, gracia: null };
  for (const dia of [...new Set(dias)].filter((x) => x <= hoy).sort()) r = siguienteRacha(r, dia);
  return rachaVigente(r.racha, r.fecha, hoy, r.gracia);
}

/** El porcentaje redondeado (0 si no hay total). */
export const porciento = (bien: number, total: number) => (total > 0 ? Math.round((100 * bien) / total) : 0);

// ---------------------------------------------------------------- las alertas

export const UMBRALES = {
  /** Días sin estudiar con materias en curso: media desde 7 y alta desde 14 (como «Se detuvieron» del panel). */
  inactivoMedia: 7,
  inactivoAlta: 14,
  /** Veces que reprobó el final de una materia que todavía no aprobó. */
  reprobados: 2,
  /** El promedio de sus últimos exámenes por debajo de esto. */
  promedioBajo: 70,
  examenesParaPromedio: 5,
  /** Días con una lección abierta sin completarla. */
  atorado: 14,
  /** Semanas seguidas (completas) sin cumplir su meta de minutos. */
  semanasSinMeta: 3,
  /** Preguntas del repaso del día vencidas. */
  repasoVencido: 20,
  /** Días desde que se inscribió sin empezar ninguna lección. */
  sinEmpezar: 7,
  /** Días de racha que se celebran. */
  racha: 7,
} as const;

export type DatosAlertas = {
  diasSinEstudiar: number;
  enCurso: string[];
  lecciones: number;
  diasInscrito: number;
  /** Las materias en curso con sus finales reprobados. */
  reprobadas: { titulo: string; veces: number }[];
  /** Las notas de sus últimos exámenes, del más reciente al más antiguo. */
  notasRecientes: number[];
  /** Las lecciones abiertas sin completar en materias en curso, con los días desde que las abrió. */
  abiertas: { titulo: string; materia: string; dias: number }[];
  /** Las semanas completas más recientes desde que se inscribió, de la más reciente a la más antigua (sin la actual). */
  minutosSemanas: number[];
  metaSemanal: number;
  repasoVencido: number;
  sinMentorEnNivel1: boolean;
  porRevisar: { escritas: number; actividades: number };
};

/** Las alertas del alumno, de la más grave a la de solo saber. */
export function alertasDe(d: DatosAlertas): AlertaPerfil[] {
  const out: AlertaPerfil[] = [];
  const u = UMBRALES;
  // quien todavía no completó ninguna lección tiene su propia alerta («no empezó»)
  if (d.enCurso.length && d.lecciones > 0 && d.diasSinEstudiar >= u.inactivoMedia) {
    out.push({
      clave: "inactivo",
      gravedad: d.diasSinEstudiar >= u.inactivoAlta ? "alta" : "media",
      titulo: `Lleva ${d.diasSinEstudiar} días sin estudiar`,
      detalle: `Tiene en curso: ${d.enCurso.join(", ")}. Un mensaje o una llamada a tiempo ayuda a no abandonar.`,
    });
  }
  for (const r of d.reprobadas.filter((x) => x.veces >= u.reprobados)) {
    out.push({
      clave: `reprobado-${r.titulo}`,
      gravedad: "alta",
      titulo: `Reprobó ${r.veces} veces el examen final de ${r.titulo}`,
      detalle: "Antes del próximo intento conviene repasar con él las lecciones que más le cuestan (en «Aprendizaje»).",
    });
  }
  const recientes = d.notasRecientes.slice(0, u.examenesParaPromedio);
  if (recientes.length >= 3) {
    const prom = Math.round(recientes.reduce((s, x) => s + x, 0) / recientes.length);
    if (prom < u.promedioBajo) {
      out.push({ clave: "promedio", gravedad: "media", titulo: `Promedio de ${prom} en sus últimos ${recientes.length} exámenes`, detalle: `Por debajo de ${u.promedioBajo}: mira en «Aprendizaje» qué lecciones y qué tipo de preguntas le cuestan.` });
    }
  }
  const atoradas = d.abiertas.filter((a) => a.dias >= u.atorado).sort((a, b) => b.dias - a.dias);
  if (atoradas.length) {
    const a = atoradas[0];
    out.push({
      clave: "atorado",
      gravedad: "media",
      titulo: `Se detuvo en la lección «${a.titulo}»`,
      detalle: `La abrió hace ${a.dias} días y no la terminó (${a.materia})${atoradas.length > 1 ? `; y ${atoradas.length - 1} ${atoradas.length === 2 ? "lección más" : "lecciones más"} así` : ""}.`,
    });
  }
  if (d.enCurso.length && d.metaSemanal > 0 && d.minutosSemanas.length >= u.semanasSinMeta && d.minutosSemanas.slice(0, u.semanasSinMeta).every((m) => m < d.metaSemanal)) {
    out.push({
      clave: "meta",
      gravedad: "media",
      titulo: `${u.semanasSinMeta} semanas sin cumplir su meta de estudio`,
      detalle: `Su meta es de ${d.metaSemanal} minutos por semana; las últimas: ${d.minutosSemanas.slice(0, u.semanasSinMeta).map((m) => `${m} min`).join(", ")}.`,
    });
  }
  if (d.lecciones === 0 && d.diasInscrito >= u.sinEmpezar) {
    out.push({ clave: "sin-empezar", gravedad: "media", titulo: `Se inscribió hace ${d.diasInscrito} días y no empezó`, detalle: "Todavía no completó ninguna lección. Puede necesitar ayuda para empezar." });
  }
  if (d.repasoVencido >= u.repasoVencido) {
    out.push({ clave: "repaso", gravedad: "info", titulo: `${d.repasoVencido} preguntas del repaso del día vencidas`, detalle: "Las preguntas vuelven para afirmar lo aprendido; conviene animarlo a ponerse al día." });
  }
  if (d.sinMentorEnNivel1) {
    out.push({ clave: "mentor", gravedad: "info", titulo: "Todavía no tiene mentor", detalle: "En el Nivel 1 cada alumno puede tener un mentor que lo acompañe." });
  }
  const { escritas, actividades } = d.porRevisar;
  if (escritas + actividades > 0) {
    const partes = [escritas ? `${escritas} ${escritas === 1 ? "respuesta escrita" : "respuestas escritas"}` : "", actividades ? `${actividades} ${actividades === 1 ? "actividad" : "actividades"}` : ""].filter(Boolean);
    out.push({ clave: "revision", gravedad: "info", titulo: `Espera tu revisión: ${partes.join(" y ")}`, detalle: "Están en «Pendientes» del panel." });
  }
  const orden: Record<GravedadAlerta, number> = { alta: 0, media: 1, info: 2 };
  return out.sort((a, b) => orden[a.gravedad] - orden[b.gravedad]);
}

/** Las preguntas del examen o del repaso que respondió: cuántas bien y de cuántas, agrupadas por `clave`. */
export function agruparAciertos(respuestas: { clave: string; bien: boolean }[]): Map<string, { bien: number; total: number }> {
  const m = new Map<string, { bien: number; total: number }>();
  for (const r of respuestas) {
    const x = m.get(r.clave) ?? { bien: 0, total: 0 };
    x.total++;
    if (r.bien) x.bien++;
    m.set(r.clave, x);
  }
  return m;
}

/** Qué tipo de examen es por su clave (academia_intentos). */
export function tipoDeClave(clave: string): TipoIntento {
  if (clave.endsWith(":final")) return "final";
  if (/:mini-\d+$/.test(clave)) return "mini";
  if (clave.endsWith(":breve")) return "breve";
  if (clave.endsWith(":suficiencia")) return "suficiencia";
  if (clave.endsWith(":integral")) return "integral";
  if (clave.endsWith(":trabajo")) return "trabajo";
  return "otro";
}

// ---------------------------------------------------------------- el informe de una materia: lo que hizo en cada lección y examen

/** Una duración en palabras cortas: «45 s», «18 min», «1 h 05 min». */
export function duracion(segundos: number | null | undefined): string {
  if (segundos == null || segundos < 0) return "—";
  if (segundos < 60) return `${Math.round(segundos)} s`;
  const min = Math.round(segundos / 60);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, "0")} min`;
}

export type PreguntaRepasoInforme = { id: string; texto: string | null; bien: boolean };
export type LeccionInforme = {
  n: number;
  id: string;
  titulo: string;
  /** La primera vez que la abrió y cuándo la terminó. */
  abierta: string | null;
  completada: string | null;
  /** Segundos de lectura medidos (se miden desde el 21-nov-2026; antes, 0). */
  segundos: number;
  videoSeg: number;
  /** Las preguntas de repaso de la lección: si la acertó la primera vez. */
  repaso: { bien: number; total: number; preguntas: PreguntaRepasoInforme[] };
  /** Lo que escribió al terminarla (solo la Administración). */
  reflexion: string | null;
  /** (14-dic) Su práctica de la lección: si hizo la guiada, su mejor nota, sus estrellas y cómo va en cada objetivo. */
  practica: PracticaInforme | null;
};
/** La práctica de una lección en el informe de la materia (las prácticas valen una parte de la nota). */
export type PracticaInforme = { hecha: boolean; mejor: number | null; estrellas: number; objetivos: { texto: string; estado: EstadoObjetivo }[] };
/** Cada pregunta de un intento: si la acertó, cuánto tardó y (solo la Administración) qué decía y qué respondió. */
export type PreguntaExamenInforme = {
  id: string;
  leccion: number | null;
  bien: boolean;
  tarde: boolean;
  seg: number | null;
  texto: string | null;
  elegida: string | null;
  correcta: string | null;
  explica: string | null;
};
export type IntentoInforme = {
  clave: string;
  titulo: string;
  tipo: TipoIntento;
  intento: number;
  nota: number;
  aciertos: number;
  de: number;
  fecha: string;
  /** Cuánto tardó en todo el intento (los intentos de antes del 21-nov-2026 no lo tienen). */
  segundos: number | null;
  aprobado: boolean;
  preguntas: PreguntaExamenInforme[];
};
export type EscritaInforme = { id: number; examen: string; pregunta: string; respuesta: string; notaAuto: number; notaFinal: number | null; motivo: string | null; marcada: boolean; revisada: string | null; fecha: string };
export type InformeMateria = {
  materia: { id: string; titulo: string; grupo: string; lecciones: number };
  estado: "aprobada" | "en-curso" | "sin-inscribir";
  nota: number | null;
  inicio: string | null;
  aprobada: string | null;
  componentes: ComponenteNota[];
  lecciones: LeccionInforme[];
  intentos: IntentoInforme[];
  /** Sus respuestas escritas (solo la Administración). */
  escritas: EscritaInforme[] | null;
  versiculo: { ref: string; intentos: number; fallos: number; puntaje: number | null; aprendido: string | null; dominado: string | null } | null;
  repasoDia: { total: number; dominadas: number; aciertos: number; fallos: number };
  /** La suma del tiempo de lectura de sus lecciones y del tiempo en sus exámenes (segundos). */
  tiempo: { lectura: number; examenes: number };
  /** (14-dic) Las prácticas de la materia: si cuentan para su nota y su mejor nota en la misión (null: sin datos). */
  practicas: { cuentan: boolean; mision: number | null } | null;
  /** Si se ven los textos de las preguntas, sus respuestas y sus reflexiones (la Administración). */
  completo: boolean;
};

