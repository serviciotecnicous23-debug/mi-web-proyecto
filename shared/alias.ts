// El alias que la web muestra en lugar de un nombre de usuario que es un correo (hay cuentas viejas así). Lo usan el
// filtro de datos privados del servidor (server/private-fields.ts), que se lo pone a cada persona que no es quien mira,
// y la vista previa de «Mi perfil», que enseña cómo te ven los demás. No importa nada: sirve en los dos lados.
// (27-dic-2026) Y `nombrePublico`: el nombre de una persona que el servidor escribe él mismo en un aviso, un correo, una
// vista previa o una lista, donde ese filtro no llega.

/** Un nombre de usuario con forma de correo. */
export const PARECE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const pareceCorreo = (usuario: unknown): boolean => typeof usuario === "string" && PARECE_CORREO.test(usuario);

/** Alias para mostrar en lugar de un nombre de usuario que es un correo: sale del nombre visible, o del número de la cuenta. */
export function aliasPublico(displayName: unknown, id: unknown): string {
  const base =
    typeof displayName === "string"
      ? displayName
          .normalize("NFD")
          .replace(/[̀-ͯ]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 30)
          .replace(/-+$/g, "")
      : "";
  if (base) return base;
  const numero = numeroDeCuenta(id);
  return numero ? `miembro-${numero}` : "miembro";
}

/** El número de una cuenta, si es uno de verdad (una fila de la base puede traerlo como texto; sin él, nada de «miembro-NaN»). */
function numeroDeCuenta(id: unknown): number | null {
  const n = typeof id === "string" && /^\d{1,15}$/.test(id) ? Number(id) : id;
  return typeof n === "number" && Number.isSafeInteger(n) && n > 0 ? n : null;
}

/**
 * El nombre de una persona tal como lo ven los demás: su nombre visible si tiene algo; si no, el alias cuando su usuario
 * es un correo; si no, su usuario. Para lo que el servidor arma con el nombre dentro (el aviso y el correo de un mensaje,
 * la vista previa de un enlace, una lista con «nombre»): el filtro de server/private-fields.ts solo cambia el campo
 * `username` de lo que se responde, así que un nombre ya armado con el usuario saldría con el correo.
 */
export function nombrePublico(persona: { id?: unknown; displayName?: unknown; username?: unknown }, siNoHay = "Miembro"): string {
  const nombre = typeof persona.displayName === "string" ? persona.displayName.trim() : "";
  if (nombre) return nombre;
  const usuario = typeof persona.username === "string" ? persona.username.trim() : "";
  if (pareceCorreo(usuario)) return aliasPublico(null, persona.id);
  return usuario || siNoHay;
}
