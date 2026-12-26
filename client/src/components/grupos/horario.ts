// El horario de cada semana de un grupo (26-dic-2026): el día (0, domingo … 6, sábado) y la hora del reloj («19:30») que
// puso quien lo abrió, escritos en la lengua de la página, y la próxima vez que se reúnen.

/** Los días, en español: el traductor los pasa a la lengua elegida (están en el catálogo). */
export const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"] as const;
/** En el orden de la semana de aquí, empezando el lunes (para elegir el día). */
export const DIAS_DESDE_EL_LUNES = [1, 2, 3, 4, 5, 6, 0] as const;
/** El nombre del día («Jueves»), o null si no es un día. */
export const nombreDelDia = (dia: number | null | undefined): string | null => (dia != null && DIAS[dia]) || null;

const partes = (hora: string | null | undefined) => {
  const [h, m] = (hora ?? "").split(":").map((x) => Number.parseInt(x, 10));
  return Number.isFinite(h) && Number.isFinite(m) && h >= 0 && h < 24 && m >= 0 && m < 60 ? { h, m } : null;
};

/** «19:30» con la hora de la lengua de la página («7:30 p. m.»); si no se entiende, tal cual. */
export function horaDelGrupo(hora: string, loc?: string): string {
  const p = partes(hora);
  return p ? new Date(2000, 0, 1, p.h, p.m).toLocaleTimeString(loc, { hour: "numeric", minute: "2-digit" }) : hora;
}

/** La reunión dura unas dos horas: hasta entonces, la de hoy sigue siendo «la próxima». */
const DURA = 2 * 60 * 60 * 1000;

/**
 * La próxima vez que se reúnen, con la hora del reloj de quien mira: la de hoy mientras no hayan pasado dos horas desde que
 * empezó (sin hora, todo el día), o la de la semana que viene.
 */
export function proximaReunion(dia: number, hora: string | null | undefined, desde = new Date()): Date {
  const p = partes(hora);
  const d = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate(), p?.h ?? 0, p?.m ?? 0);
  let dias = (dia - desde.getDay() + 7) % 7;
  if (dias === 0 && p && desde.getTime() > d.getTime() + DURA) dias = 7;
  d.setDate(d.getDate() + dias);
  return d;
}

/** Si se reúnen hoy (y todavía no terminó). */
export const seReunenHoy = (dia: number, hora: string | null | undefined, desde = new Date()) =>
  proximaReunion(dia, hora, desde).toDateString() === desde.toDateString();

/** Si está pasando ahora (empezó y no han pasado dos horas). */
export function estanReunidos(dia: number, hora: string | null | undefined, desde = new Date()): boolean {
  if (!partes(hora)) return false;
  const t = proximaReunion(dia, hora, desde).getTime();
  return desde.getTime() >= t && desde.getTime() <= t + DURA;
}
