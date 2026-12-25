/**
 * Las fechas de los formularios (`<input type="datetime-local">`): el campo habla en la hora de este equipo y el servidor guarda
 * el instante exacto. Mandar lo escrito tal cual lo guardaba como hora universal: las 7 de la noche salían a la 1 de la tarde.
 */
export function paraCampo(v: string | number | Date | null | undefined): string {
  if (!v) return "";
  const f = new Date(v);
  return Number.isNaN(f.getTime()) ? "" : new Date(f.getTime() - f.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
/** Lo escrito en el campo, como instante; vacío, `null`. */
export const aIso = (v: string | null | undefined): string | null => (v ? new Date(v).toISOString() : null);
