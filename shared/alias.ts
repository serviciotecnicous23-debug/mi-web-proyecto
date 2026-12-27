// El alias que la web muestra en lugar de un nombre de usuario que es un correo (hay cuentas viejas así). Lo usan el
// filtro de datos privados del servidor (server/private-fields.ts), que se lo pone a cada persona que no es quien mira,
// y la vista previa de «Mi perfil», que enseña cómo te ven los demás. No importa nada: sirve en los dos lados.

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
  return typeof id === "number" ? `miembro-${id}` : "miembro";
}
