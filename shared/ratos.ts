/**
 * Cuánto tiempo está cada persona en la web (27-dic-2026, para saber quién entra, a qué hora y quién participa más).
 *
 * Una visita empieza al abrir una página con la cuenta y termina cuando pasa media hora sin usarla. El navegador lleva el
 * cronómetro (client/src/lib/cronometro.ts) y cada minuto avisa cuántos segundos fueron en cada parte; aquí está cómo se
 * suman a la visita, sin base de datos (los guarda server/visitas.ts y los muestra Personas → Actividad).
 *
 * - Solo cuenta el tiempo con la página a la vista y en uso: ni la pantalla apagada, ni otra aplicación encima, ni una
 *   página abierta que nadie toca.
 * - Dos pestañas o dos aparatos a la vez cuentan una sola vez: lo que se suma empieza donde terminó lo último contado
 *   (`contado`).
 * - Cada aviso lleva su número (`n`) y de qué página abierta es: si llegó pero se perdió la respuesta, el navegador lo
 *   manda otra vez y aquí no suma de nuevo. Pasa mucho en el teléfono, al cambiar de aplicación.
 * - Un día es un día de la sede (Texas): si la visita pasa de la medianoche, sigue como otra visita del día nuevo.
 */
import { EN_UN_PANEL, PARTES_WEB, diaDeLaSede, esParteWeb, type ParteWeb } from "./visitas";

/** Una parte de la web o un panel de trabajo (el de maestro, el de la iglesia, el de Finanzas…). */
export type ParteRato = ParteWeb | typeof EN_UN_PANEL;
export const esParteRato = (v: unknown): v is ParteRato => v === EN_UN_PANEL || esParteWeb(v);
export const nombreDeParte = (p: string): string => (p === EN_UN_PANEL ? "Su panel" : esParteWeb(p) ? PARTES_WEB[p] : "Otra parte");

/** Los segundos de cada parte. */
export type Partes = Partial<Record<ParteRato, number>>;
export const sumaDe = (p: Partes): number => Object.values(p).reduce((a, b) => a + (b ?? 0), 0);
export function juntarPartes(...varias: Partes[]): Partes {
  const r: Partes = {};
  for (const p of varias) for (const [parte, s] of Object.entries(p) as [ParteRato, number][]) if (s > 0) r[parte] = (r[parte] ?? 0) + s;
  return r;
}

export const APARATOS = { app: "Aplicación", telefono: "Teléfono", tableta: "Tableta", computadora: "Computadora" } as const;
export type AparatoRato = keyof typeof APARATOS;
export const esAparato = (v: unknown): v is AparatoRato => typeof v === "string" && Object.prototype.hasOwnProperty.call(APARATOS, v);

/** Una visita. Los momentos van en milisegundos. */
export type Rato = {
  id: number | null;
  dia: string;
  empezo: number;
  /** Lo último que se supo de ella. */
  ultima: number;
  /** Hasta qué momento ya se contó el tiempo. */
  contado: number;
  segundos: number;
  paginas: number;
  partes: Partes;
  /** Dónde estaba la última vez. */
  parte: ParteRato;
  aparatos: AparatoRato[];
  /** El último aviso que se contó de cada página abierta; la de más tarde, al final. */
  avisos: [pagina: string, n: number][];
};

/** El tiempo que juntó una página abierta entre un aviso y otro. */
export type Lote = {
  n: number;
  partes: Partes;
  /** Dónde estaba al terminar. */
  parte: ParteRato;
  /** Hace cuántos segundos terminó: sin señal, el aviso llega después. */
  hace: number;
};

/** Después de media hora sin nada, lo que sigue es otra visita. */
export const OTRA_VISITA_MS = 30 * 60_000;
/** Cada cuánto avisa el navegador. */
export const CADA_CUANTO_MS = 60_000;
/** Está en la página ahora si se supo de ella hace menos de esto: dos avisos y un poco más. */
export const AHORA_MS = 150_000;
/** Los avisos sin confirmar que guarda el navegador: una hora sin señal. */
export const LOTES_QUE_GUARDA = 60;
/** Lo más que puede traer uno: avisa cada minuto. */
const TOPE_LOTE_S = 300;
/** Lo que se quedó sin mandar hace más de un día ya no se cuenta. */
const TOPE_HACE_S = 86_400;
/** Pasar por la página un segundo no es una visita. */
const MINIMO_S = 2;
/** De cuántas páginas abiertas se recuerda el último aviso. */
const PAGINAS_QUE_RECUERDA = 8;

/** Reparte `caben` segundos entre las partes, según lo que pidió cada una. La suma da justo `caben`. */
export function repartir(partes: Partes, caben: number): Partes {
  const pedidos = sumaDe(partes);
  if (caben >= pedidos) return { ...partes };
  const filas = (Object.entries(partes) as [ParteRato, number][]).map(([p, s]) => ({ p, justo: (s * caben) / pedidos }));
  const falta = caben - filas.reduce((a, f) => a + Math.floor(f.justo), 0);
  const deMas = new Set([...filas].sort((a, b) => (b.justo % 1) - (a.justo % 1)).slice(0, falta).map((f) => f.p));
  const r: Partes = {};
  for (const { p, justo } of filas) {
    const n = Math.floor(justo) + (deMas.has(p) ? 1 : 0);
    if (n > 0) r[p] = n;
  }
  return r;
}

const siguenSiendo = (antes: Rato, dia: string, desde: number) => antes.dia === dia && desde - antes.ultima <= OTRA_VISITA_MS;
const con = (aparatos: AparatoRato[], a: AparatoRato) => (aparatos.includes(a) ? aparatos : [...aparatos, a]);

/** Abrió una página: sigue la visita o empieza otra (con `id: null`). El tiempo viene después, en los avisos. */
export function abrirPagina(antes: Rato | null, ahora: number, parte: ParteRato, aparato: AparatoRato): Rato {
  const dia = diaDeLaSede(new Date(ahora));
  if (antes && siguenSiendo(antes, dia, ahora)) {
    return { ...antes, ultima: Math.max(antes.ultima, ahora), paginas: antes.paginas + 1, parte, aparatos: con(antes.aparatos, aparato) };
  }
  return { id: null, dia, empezo: ahora, ultima: ahora, contado: ahora, segundos: 0, paginas: 1, partes: {}, parte, aparatos: [aparato], avisos: antes?.avisos ?? [] };
}

/** Suma un aviso a la última visita de la persona. Devuelve cómo queda (con `id: null` si es otra visita), o `null` si no cambia nada. */
export function sumarLote(antes: Rato | null, ahora: number, pagina: string, l: Lote, aparato: AparatoRato): Rato | null {
  const vistos = antes?.avisos ?? [];
  if (l.n <= (vistos.find(([p]) => p === pagina)?.[1] ?? 0)) return null;
  const fin = ahora - l.hace * 1000;
  // desde cuándo cuenta: lo que pide, sin volver a contar lo ya contado
  const inicio = Math.max(fin - sumaDe(l.partes) * 1000, Math.min(antes?.contado ?? 0, fin));
  const caben = Math.round((fin - inicio) / 1000);
  const dia = diaDeLaSede(new Date(inicio));
  const sigue = !!antes && siguenSiendo(antes, dia, inicio);
  if (!sigue && caben < MINIMO_S) return null;
  const partes = repartir(l.partes, caben);
  const contado = inicio + caben * 1000;
  const avisos = [...vistos.filter(([p]) => p !== pagina), [pagina, l.n] as [string, number]].slice(-PAGINAS_QUE_RECUERDA);
  if (!antes || !sigue) return { id: null, dia, empezo: inicio, ultima: fin, contado, segundos: caben, paginas: 1, partes, parte: l.parte, aparatos: [aparato], avisos };
  return {
    ...antes,
    ultima: Math.max(antes.ultima, fin),
    contado: Math.max(antes.contado, contado),
    segundos: antes.segundos + caben,
    partes: juntarPartes(antes.partes, partes),
    parte: caben ? l.parte : antes.parte,
    aparatos: con(antes.aparatos, aparato),
    avisos,
  };
}

const entero = (v: unknown, tope: number): number | null => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= tope ? v : null);

/** Lo que mandó el navegador, revisado y en orden. `null` si no se entiende o no trae nada que contar. */
export function leerLotes(cuerpo: unknown): { pagina: string; lotes: Lote[] } | null {
  const c = cuerpo as { pagina?: unknown; lotes?: unknown } | null;
  if (!c || typeof c !== "object" || typeof c.pagina !== "string" || !/^[a-z0-9]{4,20}$/.test(c.pagina) || !Array.isArray(c.lotes)) return null;
  const lotes: Lote[] = [];
  for (const l of c.lotes.slice(-LOTES_QUE_GUARDA)) {
    const n = entero(l?.n, 1e7);
    const hace = entero(l?.hace, TOPE_HACE_S);
    if (!n || hace == null || !esParteRato(l.parte) || !l.partes || typeof l.partes !== "object") continue;
    const partes: Partes = {};
    for (const [p, s] of Object.entries(l.partes)) if (esParteRato(p) && entero(s, TOPE_LOTE_S)) partes[p] = s as number;
    if (sumaDe(partes)) lotes.push({ n, partes: repartir(partes, TOPE_LOTE_S), parte: l.parte, hace });
  }
  return lotes.length ? { pagina: c.pagina, lotes: lotes.sort((a, b) => a.n - b.n) } : null;
}

/**
 * Desde qué aparato, por la firma del navegador (la de la aplicación la reconoce shared/app-movil.ts). La del iPad es la misma
 * que la de una Mac: ahí se le cree a la página, que dice si es una `tableta`.
 */
export function aparatoDe(agente: string | undefined, esLaApp: boolean, tableta = false): AparatoRato {
  if (esLaApp) return "app";
  const a = agente ?? "";
  if (tableta && /Macintosh/.test(a)) return "tableta";
  if (/iPad|Tablet|PlayBook|Silk/i.test(a) || (/Android/i.test(a) && !/Mobile/i.test(a))) return "tableta";
  return /Mobi|iPhone|iPod|Android/i.test(a) ? "telefono" : "computadora";
}

/** Un tiempo, escrito: «menos de 1 min», «8 min», «1 h 12 min»; desde diez horas, sin los minutos: «26 h». */
export function tiempoDe(segundos: number): string {
  if (segundos <= 0) return "0 min";
  const min = Math.round(segundos / 60);
  if (min < 1) return "menos de 1 min";
  if (min < 60) return `${min} min`;
  if (min >= 600) return `${Math.round(min / 60).toLocaleString("es")} h`;
  const h = Math.floor(min / 60);
  return min % 60 ? `${h} h ${min % 60} min` : `${h} h`;
}
