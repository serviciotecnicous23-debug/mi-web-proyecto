/**
 * Quién oye la radio, sin guardar direcciones IP (pedido de Luis del 1-ene-2027). La página de la radio avisa mientras suena
 * (server/radio-escucha.ts): una clave al azar de ese navegador, cuánto lleva sonando y la zona horaria de su aparato, que dice
 * el país. Aquí va qué se acepta; cómo se dice el país y cómo se juntan los ratos de cada persona, que solo lo lee la
 * Administración, está en cabina-escuchas.ts.
 */
export const APARATOS_DE_ESCUCHA = ["telefono", "tableta", "computadora"] as const;
export type AparatoDeEscucha = (typeof APARATOS_DE_ESCUCHA)[number];
export const DONDE_SE_OYE = ["radio", "web", "app"] as const;
export const DIAS_DE_ESCUCHAS = 120;
/** Con noticias de hace menos de esto, sigue oyendo (avisa cada minuto). */
export const SIGUE_OYENDO = 150_000;

export type RatoRecibido = {
  aparato: string;
  rato: string;
  s: number;
  zona: string;
  tipo: AparatoDeEscucha;
  sistema: string;
  en: (typeof DONDE_SE_OYE)[number];
  fin: boolean;
  pase: string | null;
};

export function ratoRecibido(cuerpo: unknown): RatoRecibido | null {
  const c = (cuerpo ?? {}) as Record<string, unknown>;
  const clave = (x: unknown, largo: number) => typeof x === "string" && new RegExp(`^[A-Za-z0-9_-]{${largo}}$`).test(x);
  if (!clave(c.aparato, 32) || !clave(c.rato, 16) || typeof c.s !== "number" || !Number.isFinite(c.s) || c.s < 0) return null;
  const texto = (x: unknown, max: number, forma: RegExp) => (typeof x === "string" && x.length <= max && forma.test(x) ? x : "");
  return {
    aparato: c.aparato as string,
    rato: c.rato as string,
    s: Math.min(24 * 3600, Math.floor(c.s)),
    zona: texto(c.zona, 40, /^[A-Za-z]+(?:\/[A-Za-z0-9_+-]+){0,2}$/),
    tipo: (APARATOS_DE_ESCUCHA as readonly unknown[]).includes(c.tipo) ? (c.tipo as AparatoDeEscucha) : "computadora",
    sistema: texto(c.sistema, 20, /^[A-Za-z][A-Za-z0-9 .]*$/),
    en: (DONDE_SE_OYE as readonly unknown[]).includes(c.en) ? (c.en as RatoRecibido["en"]) : "radio",
    fin: c.fin === true,
    pase: typeof c.pase === "string" && c.pase.length <= 200 ? c.pase : null,
  };
}

/** Lo que se le cree a un aparato al empezar un rato: como mucho un aviso de atraso. */
export const ATRASO_AL_EMPEZAR = 70;
/** Los segundos de un rato solo suben, y nunca más que lo que ha pasado en el reloj del servidor. */
export const segundosQueValen = (pide: number, antes: number, empezo: number, ahora: number) => Math.max(antes, Math.min(pide, Math.max(0, Math.floor((ahora - empezo) / 1000)) + 5));
