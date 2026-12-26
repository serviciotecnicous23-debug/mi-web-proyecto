/** «Mi iglesia» (/mi-iglesia): los datos de una iglesia aliada, su gente y quién pide unirse. */
export const REDES = ["web", "facebook", "instagram", "youtube", "tiktok", "twitter"] as const;
export type Red = (typeof REDES)[number];

export type DatosIglesia = {
  id: number; nombre: string; pastor: string | null; ciudad: string | null; pais: string | null;
  direccion: string | null; telefono: string | null; correo: string | null; descripcion: string | null; foto: string | null; logo: string | null;
} & Record<Red, string | null>;
export type PersonaIglesia = { id: number; username: string; displayName: string | null; avatarUrl: string | null; role: string; country: string | null };
/** `ultima`: la última vez que se supo de esa persona en la web. */
export type MiembroIglesia = PersonaIglesia & { ultima: string | null; estudia: boolean };
export type PideUnirse = { id: number; fecha: string; nota: string | null; persona: PersonaIglesia };

export type MiIglesia = {
  iglesia: DatosIglesia | null;
  /** Ve a su gente, contesta las solicitudes y cambia los datos: la Administración y quien administra la iglesia. */
  administra: boolean;
  /** Puede abrir el seguimiento de la academia de su iglesia. */
  veAcademia: boolean;
  /** Solo para la Administración, que puede escoger cuál mirar. */
  iglesias: { id: number; nombre: string; piden: number }[];
  encargados: PersonaIglesia[];
  miembros: MiembroIglesia[];
  piden: PideUnirse[];
  /** Quien todavía no tiene iglesia y ya pidió una. */
  pendiente: { iglesia: string; fecha: string } | null;
};

/** Después de tantos días sin entrar conviene escribirle. */
export const DIAS_SIN_ENTRAR = 30;
export const haceTiempoQueNoEntra = (m: Pick<MiembroIglesia, "ultima">, ahora: number): boolean => !m.ultima || ahora - Date.parse(m.ultima) > DIAS_SIN_ENTRAR * 86_400_000;

/** Cuál iglesia mirar: la que se pidió; si no, la suya; si no, la primera donde alguien espera, y si no, la primera. */
export const cualIglesia = (iglesias: MiIglesia["iglesias"], pedida: number | null, suya: number | null | undefined): number | null =>
  [pedida, suya].find((id) => id != null && iglesias.some((i) => i.id === id)) ?? (iglesias.find((i) => i.piden > 0) ?? iglesias[0])?.id ?? null;
