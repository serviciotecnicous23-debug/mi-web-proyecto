/**
 * Un usuario a partir del nombre, para no tener que inventarlo: «María José Pérez Soto» → «mariaperez» (el primer nombre
 * y el primer apellido, sin tildes). Se puede cambiar; si está ocupado, el servidor propone uno libre (/api/register) y la
 * página pregunta antes si esa cuenta ya era de la persona.
 */
const PARTICULAS = new Set(["de", "del", "la", "las", "los", "y", "da", "das", "do", "dos"]);

export function usuarioDesde(nombre: string): string {
  const ps = nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .split(/[\s-]+/)
    .filter((p) => p && !PARTICULAS.has(p));
  if (!ps.length) return "";
  const apellido = ps.length >= 4 ? ps[2] : ps[1] ?? "";
  const u = (ps[0] + apellido).slice(0, 20);
  return u.length >= 3 ? u : "";
}

/** El usuario (o el correo) que ya se sabe al pasar de una página a otra: va en el historial, no en la dirección. */
export function usuarioQueTrae(): string {
  const u: unknown = typeof window === "undefined" ? null : window.history.state?.usuario;
  return typeof u === "string" ? u.trim() : "";
}
