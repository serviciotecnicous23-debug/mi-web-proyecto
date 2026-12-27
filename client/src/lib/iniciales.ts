/**
 * El nombre que se muestra: nunca un correo (algunas cuentas viejas tienen el correo como usuario). Vive aquí, en un
 * archivo que no trae nada más, para que lo usen también las páginas que no cargan la comunidad (el club de la
 * Biblioteca); components/comunidad/cita.tsx lo vuelve a ofrecer como siempre.
 */
export const nombreDe = (u: { displayName?: string | null; username?: string | null } | null | undefined) =>
  u?.displayName || (u?.username && !u.username.includes("@") ? u.username : "") || "Miembro";

/** Las dos letras de un nombre para su foto: la del primer nombre y la del primer apellido. */
export function iniciales(nombre: string): string {
  const p = nombre.trim().split(/\s+/).filter(Boolean);
  return ((p[0]?.[0] ?? "") + (p.length > 2 ? p[p.length - 2][0] : p[1]?.[0] ?? "")).toLocaleUpperCase("es") || "·";
}
