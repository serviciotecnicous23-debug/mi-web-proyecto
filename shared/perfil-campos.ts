// (27-dic-2026) Los datos que cada persona cambia de su propia cuenta desde «Mi perfil» y hasta cuántas letras lleva cada
// uno. Una sola lista para los dos lados: el servidor solo toma estos campos a quien no es la Administración
// (server/cuenta-datos.ts) y la ventana «Mis datos» manda solo estos, cortando donde corta el servidor
// (client/src/lib/perfil.ts). Si se suma un campo aquí, lo toman los dos. No importa nada: sirve en los dos lados.

export const CAMPOS_DEL_PERFIL = [
  "displayName", "username", "bio", "country", "phone", "email",
  "facebook", "instagram", "youtube", "tiktok", "twitter", "website",
] as const;
export type CampoDelPerfil = (typeof CAMPOS_DEL_PERFIL)[number];

/** Hasta cuántas letras lleva cada dato. */
export const TOPES: Record<CampoDelPerfil, number> = {
  displayName: 80, username: 40, bio: 1000, country: 60, phone: 30, email: 254,
  facebook: 200, instagram: 200, youtube: 200, tiktok: 200, twitter: 200, website: 200,
};

/**
 * (27-dic) El nombre no se deja vacío: es lo que ven los demás (sin él, la web mostraría el usuario, que puede ser el
 * correo). Lo dicen igual la ventana «Mis datos», debajo del campo, y el servidor, si igual llega vacío.
 */
export const FALTA_EL_NOMBRE = "Escribe tu nombre: es lo que ven los demás.";
