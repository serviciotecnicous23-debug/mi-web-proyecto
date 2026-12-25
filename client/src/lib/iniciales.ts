/** Las dos letras de un nombre para su foto: la del primer nombre y la del primer apellido. */
export function iniciales(nombre: string): string {
  const p = nombre.trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 2 ? p[p.length - 2][0] : p[1]?.[0] ?? "")).toLocaleUpperCase("es") || "·";
}
