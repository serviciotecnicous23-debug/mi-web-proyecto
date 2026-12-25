/** Cuántos dijeron que van a cada evento, para el panel (server/eventos-panel.ts). */
export type Asistencia = { van: number; talVez: number; no: number };
export type AsistenciaEventos = Record<number, Asistencia>;
