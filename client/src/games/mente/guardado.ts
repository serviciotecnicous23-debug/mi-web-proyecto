/** Lo que estos juegos recuerdan en el teléfono: la partida a medias, el nivel y lo elegido, los temas terminados y el del día. */
import type { InicioMente } from "@shared/mente/base";
import type { NivelBot } from "@shared/mesa";

/** `h`: la huella del tablero, por si cambiaran las palabras (ya no sería el mismo). */
export type Guardada = { inicio: InicioMente; capitulo?: number; reto?: Reto; jugadas: [unknown, number][]; t: number; extra?: unknown; h: number; at: number };
const lee = <T,>(clave: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(clave) || "null") as T | null;
  } catch {
    return null;
  }
};
const pon = (clave: string, x: unknown) => {
  try {
    if (x === null) localStorage.removeItem(clave);
    else localStorage.setItem(clave, JSON.stringify(x));
  } catch {
    /* sin espacio: dura lo que dure la página */
  }
};
/** De cada juego caben tres a medias, para que abrir una no borre otra: la suelta, la del día y la de la historia. */
export const LUGARES = ["", ":hoy", ":historia"];
type Cual = Pick<Guardada, "inicio" | "capitulo">;
const lugar = (id: string, x: Cual) => `mente-partida-v1:${id}${LUGARES[x.inicio.opciones.dia ? 1 : x.capitulo !== undefined ? 2 : 0]}`;
/** Las que hay, de la más reciente a la más vieja. */
export const partidasGuardadas = (id: string): Guardada[] =>
  LUGARES.map((l) => lee<Guardada>(`mente-partida-v1:${id}${l}`)).filter((g): g is Guardada => !!g?.inicio && Array.isArray(g.jugadas) && (g.jugadas.length > 0 || !!g.extra)).sort((a, b) => b.at - a.at);
export const guardaPartida = (id: string, g: Guardada) => pon(lugar(id, g), g);
/** Olvida la guardada si es esta misma: dejar un tablero que nadie tocó no borra la que esperaba en su lugar. */
export const olvidaPartida = (id: string, x: Cual) => {
  const g = lee<Guardada>(lugar(id, x));
  if (g && JSON.stringify(g.inicio) === JSON.stringify(x.inicio)) pon(lugar(id, x), null);
};
export function huellaDe(x: unknown): number {
  let h = 2166136261;
  for (const c of JSON.stringify(x)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

type Elegido = { nivel: NivelBot; opciones: Record<string, string> };
export function elegido(id: string, x?: Elegido): Elegido {
  if (x) pon(`mente-elegido:${id}`, x);
  const v = x ?? lee<Elegido>(`mente-elegido:${id}`);
  return { nivel: v?.nivel === "facil" || v?.nivel === "dificil" || v?.nivel === "normal" ? v.nivel : "facil", opciones: v?.opciones ?? {} };
}
/** Los temas que ya terminó en cada juego. */
export function temasHechos(id: string, nuevo?: string): string[] {
  const v = lee<string[]>(`mente-temas:${id}`) ?? [];
  if (nuevo && !v.includes(nuevo)) pon(`mente-temas:${id}`, [...v, nuevo]);
  return nuevo && !v.includes(nuevo) ? [...v, nuevo] : v;
}
/** `visto`: pidió la solución, y ya no vale resolverlo. */
export type HechoHoy = { dia: string; puntos: number; t: number; visto?: true };
export function elDiaHecho(id: string, dia: string, x?: HechoHoy): HechoHoy | null {
  if (x) pon(`mente-hoy:${id}`, x);
  const v = x ?? lee<HechoHoy>(`mente-hoy:${id}`);
  return v?.dia === dia ? v : null;
}

/** Un tablero para mandárselo a alguien: el mismo inicio y lo que uno hizo con él. */
export type Reto = { inicio: InicioMente; puntos: number; t: number };
const NIVELES: NivelBot[] = ["facil", "normal", "dificil"];
export const enlaceDeReto = (id: string, r: Reto, carpeta = "mente") => {
  const { dia: _, ...o } = r.inicio.opciones;
  return `${location.origin}/juegos/${carpeta}/${id}?reto=${btoa(JSON.stringify([NIVELES.indexOf(r.inicio.nivel), r.inicio.semilla, o, r.puntos, Math.round(r.t / 1000)])).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
};
export function leeReto(x: string | null): Reto | null {
  try {
    const [n, semilla, o, puntos, s] = JSON.parse(atob((x ?? "").replace(/-/g, "+").replace(/_/g, "/")));
    if (!NIVELES[n] || !Number.isInteger(semilla) || typeof o !== "object" || !Number.isFinite(puntos) || !Number.isFinite(s)) return null;
    const opciones = Object.fromEntries(Object.entries(o as object).filter(([, v]) => typeof v === "string" && /^[a-z0-9-]{1,20}$/.test(v)).slice(0, 6)) as Record<string, string>;
    return { inicio: { semilla: semilla >>> 0, nivel: NIVELES[n], opciones }, puntos, t: s * 1000 };
  } catch {
    return null;
  }
}
