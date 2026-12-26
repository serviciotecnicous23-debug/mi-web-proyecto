/** Los cursos en el panel (Cursos → Cursos): cuántos alumnos hay en cada estado, lo que falta y los lugares que quedan. */
export type CuentasCurso = {
  esperan: number;
  estudian: number;
  terminaron: number;
  rechazadas: number;
  /** Terminaron y todavía no tienen su certificado. */
  sinCertificado: number;
  /** La próxima clase programada. */
  proxima: string | null;
};
export type PanoramaCursos = Record<number, CuentasCurso>;
export const SIN_NADIE: CuentasCurso = { esperan: 0, estudian: 0, terminaron: 0, rechazadas: 0, sinCertificado: 0, proxima: null };

/** Lo que contesta «Aprobar a todos»: a cuántos les tocó y cuántos se quedaron esperando porque no caben. */
export type AprobadosDeUnaVez = { aprobados: number; sinLugar: number };

/** Los lugares que quedan: los ocupa quien está estudiando (quien ya terminó deja el suyo). null: el curso no tiene tope. */
export const lugaresLibres = (tope: number | null | undefined, estudian: number): number | null => (tope ? Math.max(0, tope - estudian) : null);
