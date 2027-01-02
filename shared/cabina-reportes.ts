/**
 * Los reportes de la radio (pedido de Luis del 1-ene-2027: «un reporte detallado de todo»). La Cabina lleva el diario de cada
 * programa (en vivo o grabado) y lo manda al empezar, cada minuto y al terminar; aquí se limpia lo que llega, se hacen las
 * cuentas y se dicen en frases. Lo guarda server/cabina-reportes.ts y se ve en /cabina/reportes.
 *
 * Los momentos de un programa van en milisegundos desde que empezó; los demás, en milisegundos de época. Las horas y los
 * días se dicen en la hora de la sede (Texas), como en el resto del panel.
 */
import type { DefMedida } from "./informe";
import { diaDeLaSede } from "./visitas";

// ---------------------------------------------------------------- lo que manda la Cabina

export const CLAVE_PROGRAMA = /^[a-z0-9]{16}$/;
export const TOPES = { hechos: 4000, oyentes: 2000, minutos: 720, texto: 160, cuerpo: 600_000 } as const;

export type Datos = Record<string, string | number | boolean>;
/** `[ms desde que empezó, qué, datos]`. Lo que no se conoce se guarda y no se pinta. */
export type Hecho = [number, string, Datos?];
export type Grabacion = { id: number; s: number | null };
export type Programa = {
  clave: string;
  tipo: "vivo" | "grabado";
  titulo: string;
  habla: string;
  empezo: number;
  termino: number | null;
  hechos: Hecho[];
  /** [ms desde que empezó, cuántos oían a la vez]. */
  oyentes: [number, number][];
  /** Por cada minuto, los segundos en que se oyó [la voz, la música, los invitados]. */
  minutos: [number, number, number][];
  aparato: "telefono" | "computadora" | null;
  grabacion: Grabacion | null;
};

const HORA = 3_600_000;
const LARGO_MAXIMO = 24 * HORA;

// eslint-disable-next-line no-control-regex
export const unRenglon = (x: unknown, max: number = TOPES.texto): string => (typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069\ufeff]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "");
const numero = (x: unknown, min: number, max: number): number | null => (typeof x === "number" && Number.isFinite(x) ? Math.min(max, Math.max(min, Math.round(x))) : null);

/** Unos pocos datos sueltos: textos, números y sí o no. */
export function datosLimpios(x: unknown): Datos | undefined {
  if (!x || typeof x !== "object" || Array.isArray(x)) return undefined;
  const d: Datos = {};
  for (const [k, v] of Object.entries(x).slice(0, 12)) {
    if (!/^[a-zA-Z_]{1,16}$/.test(k)) continue;
    if (typeof v === "string") d[k] = unRenglon(v);
    else if (typeof v === "boolean") d[k] = v;
    else if (typeof v === "number" && Number.isFinite(v)) d[k] = v;
  }
  return Object.keys(d).length ? d : undefined;
}

/** El programa que se puede guardar, o por qué no. */
export function programaRecibido(cuerpo: unknown, clave: string, ahora = Date.now()): Programa | string {
  const c = (cuerpo ?? {}) as Record<string, unknown>;
  if (!CLAVE_PROGRAMA.test(clave) || (c.clave !== undefined && c.clave !== clave)) return "Ese programa no tiene una clave que sirva.";
  if (c.tipo !== "vivo" && c.tipo !== "grabado") return "No se sabe si fue en vivo o grabado.";
  if (typeof c.empezo !== "number" || !Number.isFinite(c.empezo) || c.empezo < Date.UTC(2026, 0, 1) || c.empezo > ahora + 24 * HORA) return "No se sabe cuándo empezó.";
  const empezo = Math.round(c.empezo);
  const termino = typeof c.termino === "number" && Number.isFinite(c.termino) ? Math.round(Math.min(empezo + LARGO_MAXIMO, Math.max(empezo, c.termino))) : null;
  const lista = (x: unknown, tope: number): unknown[] => (Array.isArray(x) ? x.slice(0, tope) : []);
  const hechos: Hecho[] = [];
  for (const h of lista(c.hechos, TOPES.hechos)) {
    if (!Array.isArray(h)) continue;
    const ms = numero(h[0], 0, LARGO_MAXIMO);
    if (ms === null || typeof h[1] !== "string" || !/^[a-z-]{1,24}$/.test(h[1])) continue;
    const d = datosLimpios(h[2]);
    hechos.push(d ? [ms, h[1], d] : [ms, h[1]]);
  }
  const oyentes: [number, number][] = [];
  for (const m of lista(c.oyentes, TOPES.oyentes)) {
    if (!Array.isArray(m)) continue;
    const ms = numero(m[0], 0, LARGO_MAXIMO), n = numero(m[1], 0, 100_000);
    if (ms !== null && n !== null) oyentes.push([ms, n]);
  }
  const minutos = lista(c.minutos, TOPES.minutos).map((m) => [0, 1, 2].map((i) => (Array.isArray(m) ? numero(m[i], 0, 60) ?? 0 : 0)) as [number, number, number]);
  const g = (c.grabacion ?? null) as Record<string, unknown> | null;
  const id = g ? numero(g.id, 0, 2_000_000_000) : null;
  return {
    clave,
    tipo: c.tipo,
    titulo: unRenglon(c.titulo),
    habla: unRenglon(c.habla),
    empezo,
    termino,
    hechos: hechos.sort((a, b) => a[0] - b[0]),
    oyentes: oyentes.sort((a, b) => a[0] - b[0]),
    minutos,
    aparato: c.aparato === "telefono" || c.aparato === "computadora" ? c.aparato : null,
    grabacion: id ? { id, s: numero(g!.s, 0, 24 * 3600) } : null,
  };
}

/** Hasta dónde llega lo que se sabe de un programa, en ms desde que empezó. */
export function ultimoDato(p: Pick<Programa, "hechos" | "oyentes" | "minutos">): number {
  const ultimoMinuto = p.minutos.length ? (p.minutos.length - 1) * 60_000 + Math.max(...p.minutos[p.minutos.length - 1]) * 1000 : 0;
  return Math.max(0, p.hechos.at(-1)?.[0] ?? 0, p.oyentes.at(-1)?.[0] ?? 0, ultimoMinuto);
}
/** Cuándo acabó (ms de época): lo dice `termino`; si no, su último dato. */
export const finDe = (p: Pick<Programa, "empezo" | "termino" | "hechos" | "oyentes" | "minutos">) => p.termino ?? p.empezo + ultimoDato(p);

/** Sin noticias hace más de esto, un programa sin terminar se da por acabado. */
export const SIN_NOTICIAS = 10 * 60_000;

// ---------------------------------------------------------------- los tramos

/** Un pedazo del programa, en ms desde que empezó. */
export type Trecho = { de: number; a: number };

/** De cada `abre` a su `cierra` (sin cierre, hasta el final). */
export function trechosDe(hechos: readonly Hecho[], abre: (h: Hecho) => boolean, cierra: (h: Hecho) => boolean, fin: number): (Trecho & { d?: Datos; cierre?: Datos })[] {
  const lista: (Trecho & { d?: Datos; cierre?: Datos })[] = [];
  let abierto: Hecho | null = null;
  for (const h of hechos) {
    if (abierto && cierra(h)) {
      lista.push({ de: abierto[0], a: Math.max(abierto[0], h[0]), d: abierto[2], cierre: h[2] });
      abierto = null;
    } else if (!abierto && abre(h)) abierto = h;
  }
  if (abierto) lista.push({ de: abierto[0], a: Math.max(abierto[0], fin), d: abierto[2] });
  return lista;
}
const es = (que: string) => (h: Hecho) => h[1] === que;
const enElAire = (h: Hecho, si: boolean) => h[2]?.si === si;

/** Lo que de [de, a] queda fuera de esos pedazos. */
const sinLos = ({ de, a }: Trecho, fuera: readonly Trecho[]): number => fuera.reduce((ms, f) => ms - Math.max(0, Math.min(a, f.a) - Math.max(de, f.de)), a - de);
/** Los pedazos juntos, sin contar dos veces donde se pisan. */
export function unir(trechos: readonly Trecho[]): Trecho[] {
  const lista: Trecho[] = [];
  for (const t of [...trechos].sort((x, y) => x.de - y.de)) {
    const u = lista.at(-1);
    if (u && t.de <= u.a) u.a = Math.max(u.a, t.a);
    else lista.push({ de: t.de, a: t.a });
  }
  return lista;
}

export type Sonada = Trecho & { t: string; a_: string; id: string; s: number };
/** Cada vez que sonó una canción (o un fondo), de cuándo a cuándo. */
function sonadas(hechos: readonly Hecho[], abre: string, cierra: string, fin: number): Sonada[] {
  const lista: Sonada[] = [];
  let va: Sonada | null = null;
  const cerrar = (ms: number) => {
    if (va) lista.push({ ...va, a: Math.max(va.de, va.s > 0 ? Math.min(ms, va.de + va.s * 1000) : ms) });
    va = null;
  };
  for (const h of hechos) {
    if (h[1] === abre) {
      cerrar(h[0]);
      const d = h[2] ?? {};
      va = { de: h[0], a: h[0], t: String(d.t ?? "") || "Sin título", a_: String(d.a ?? ""), id: String(d.id ?? ""), s: Number(d.s) > 0 ? Number(d.s) : 0 };
    } else if (h[1] === cierra || h[1] === "termina") cerrar(h[0]);
  }
  cerrar(fin);
  return lista;
}

// ---------------------------------------------------------------- las cuentas

export type Veces = { t: string; veces: number };
export type Musica = { t: string; a: string; veces: number; s: number };
export type InvitadoDeReporte = { id: string; n: string; /** Segundos que habló (o que tuvo el micrófono abierto, si no se midió). */ hablo: number; estuvo: number; de: number };
export type Resumen = {
  /** Segundos que duró (sin las pausas, al grabar). */
  dura: number;
  voz: number;
  musica: number;
  invitadosHablan: number;
  canciones: Musica[];
  fondos: Musica[];
  separadores: Veces[];
  sonidos: Veces[];
  cortes: { de: number; s: number }[];
  salidas: { de: number; s: number; sono: string[]; siguioLaRadio: boolean }[];
  oyentes: { /** 0 si nadie (o si no se contó). */ max: number; promedio: number | null; /** El momento del máximo, ms de época. */ cuando: number | null; con: string | null };
  invitados: InvitadoDeReporte[];
};

const contar = (nombres: string[]): Veces[] => {
  const m = new Map<string, number>();
  for (const t of nombres) m.set(t, (m.get(t) ?? 0) + 1);
  return [...m].map(([t, veces]) => ({ t, veces })).sort((a, b) => b.veces - a.veces);
};
function juntarMusica(lista: Sonada[], fuera: readonly Trecho[]): Musica[] {
  const m = new Map<string, Musica>();
  for (const x of lista) {
    const clave = x.id || `${x.t}|${x.a_}`;
    const y = m.get(clave) ?? m.set(clave, { t: x.t, a: x.a_, veces: 0, s: 0 }).get(clave)!;
    y.veces++;
    y.s += Math.max(0, sinLos(x, fuera)) / 1000;
  }
  return [...m.values()].map((x) => ({ ...x, s: Math.round(x.s) })).sort((a, b) => b.s - a.s);
}

/** Lo que se corta: la conexión perdida, las pausas y el rato en que la radio siguió sola. */
function fueraDelAire(p: Pick<Programa, "hechos">, fin: number) {
  const cortes = trechosDe(p.hechos, es("corte"), es("vuelve"), fin);
  const pausas = trechosDe(p.hechos, es("pausa"), es("sigue"), fin);
  const cedidos = trechosDe(p.hechos, es("cede"), es("retoma"), fin);
  return { cortes, pausas, cedidos, todo: unir([...cortes, ...pausas, ...cedidos]) };
}

/** Cada invitado: de cuándo a cuándo estuvo, cuándo tuvo el micrófono abierto y cuánto habló. */
export function invitadosDe(p: Pick<Programa, "hechos">, fin: number) {
  const de = new Map<string, { id: string; n: string; ratos: Trecho[]; mic: Trecho[]; hablo: number | null }>();
  const suyo = (h: Hecho) => String(h[2]?.id ?? h[2]?.n ?? "");
  for (const h of p.hechos) {
    if (!h[1].startsWith("invitado") || !suyo(h)) continue;
    const id = suyo(h);
    const x = de.get(id) ?? de.set(id, { id, n: "Invitado", ratos: [], mic: [], hablo: null }).get(id)!;
    if (h[2]?.n) x.n = String(h[2].n);
    if (h[1] === "invitado-habla") x.hablo = (x.hablo ?? 0) + Math.max(0, Number(h[2]?.s) || 0);
  }
  for (const x of de.values()) {
    const suyos = p.hechos.filter((h) => suyo(h) === x.id);
    x.ratos = trechosDe(suyos, (h) => h[1] === "invitado" && enElAire(h, true), (h) => h[1] === "invitado" && enElAire(h, false), fin);
    x.mic = trechosDe(suyos, (h) => h[1] === "invitado-mic" && enElAire(h, true), (h) => (h[1] === "invitado-mic" || h[1] === "invitado") && enElAire(h, false), fin);
    if (!x.ratos.length) x.ratos = x.mic;
  }
  return [...de.values()];
}

const largo = (l: readonly Trecho[]) => l.reduce((ms, t) => ms + t.a - t.de, 0);

/** Cuántos había de media: cada cuenta vale hasta la siguiente (no se apuntan a un ritmo fijo). */
function mediaDeOyentes(l: Programa["oyentes"], fin: number): number | null {
  if (!l.length) return null;
  let suma = 0, ms = 0;
  l.forEach(([de, n], i) => {
    const dura = Math.max(0, (l[i + 1]?.[0] ?? Math.max(fin, de)) - de);
    suma += n * dura;
    ms += dura;
  });
  return Math.round(10 * (ms ? suma / ms : l[l.length - 1][1])) / 10;
}

export function resumenDe(p: Programa): Resumen {
  const fin = finDe(p) - p.empezo;
  const { cortes, pausas, todo } = fueraDelAire(p, fin);
  const canciones = sonadas(p.hechos, "cancion", "cancion-fin", fin);
  const suma = (i: 0 | 1 | 2) => p.minutos.reduce((n, m) => n + m[i], 0);
  const max = p.oyentes.reduce((n, [, x]) => Math.max(n, x), 0);
  const msMax = max > 0 ? p.oyentes.find(([, x]) => x === max)![0] : null;
  const deTipo = (que: string) => p.hechos.filter((h) => h[1] === que && h[2]?.t).map((h) => String(h[2]!.t));
  const cedidos = p.hechos.filter(es("cede")).map((h) => h[0]);
  return {
    dura: Math.max(0, Math.round((fin - largo(pausas)) / 1000)),
    voz: suma(0),
    musica: suma(1),
    invitadosHablan: suma(2),
    canciones: juntarMusica(canciones, todo),
    fondos: juntarMusica(sonadas(p.hechos, "fondo", "fondo-fin", fin), todo),
    separadores: contar(deTipo("separador")),
    sonidos: contar(deTipo("sonido")),
    cortes: cortes.map((c) => ({ de: c.de, s: Math.round(Number(c.cierre?.s) > 0 ? Number(c.cierre!.s) : (c.a - c.de) / 1000) })),
    salidas: trechosDe(p.hechos, es("fuera"), es("dentro"), fin).map((f) => {
      const s = Math.round(Number(f.cierre?.s) > 0 ? Number(f.cierre!.s) : (f.a - f.de) / 1000);
      return {
        de: f.de,
        s,
        sono: [...new Set(canciones.filter((c) => c.de < Math.max(f.a, f.de + 1) && c.a > f.de).map((c) => c.t))],
        siguioLaRadio: cedidos.some((ms) => ms >= f.de - 5000 && ms <= f.a),
      };
    }),
    oyentes: {
      max,
      promedio: mediaDeOyentes(p.oyentes, fin),
      cuando: msMax === null ? null : p.empezo + msMax,
      con: msMax === null ? null : canciones.find((c) => c.de <= msMax && c.a > msMax)?.t ?? null,
    },
    invitados: invitadosDe(p, fin).map((x) => ({
      id: x.id,
      n: x.n,
      hablo: Math.round(x.hablo ?? largo(x.mic) / 1000),
      estuvo: Math.round(largo(x.ratos) / 1000),
      de: x.ratos[0]?.de ?? 0,
    })),
  };
}

// ---------------------------------------------------------------- la línea del programa (el dibujo)

export type Marca = { ms: number; t: string };
export type Linea = {
  /** Lo que ocupa el dibujo entero, en ms. */
  dura: number;
  oyentes: [number, number][];
  /** De cada minuto en que se oyó algo: `f` de 0 a 1. */
  voz: (Trecho & { f: number })[];
  musica: (Trecho & { f: number })[];
  hablanInvitados: (Trecho & { f: number })[];
  canciones: (Trecho & { t: string; autor: string })[];
  separadores: Marca[];
  sonidos: Marca[];
  invitados: (Trecho & { n: string })[];
  cortes: (Trecho & { tipo: "corte" | "fuera" | "pausa" })[];
};

export function lineaDe(p: Programa): Linea {
  const fin = finDe(p) - p.empezo;
  const dura = Math.max(60_000, fin);
  // (el último minuto casi nunca está completo: se dibuja hasta donde llegó)
  const deMinutos = (i: 0 | 1 | 2) => p.minutos.flatMap((m, k) => {
    const de = k * 60_000, a = Math.min(Math.max(fin, 1), de + 60_000);
    return m[i] > 0 && a > de ? [{ de, a, f: Math.min(1, m[i] / Math.max(1, (a - de) / 1000)) }] : [];
  });
  const marcas = (que: string[]) => p.hechos.filter((h) => que.includes(h[1]) && h[2]?.t).map((h) => ({ ms: h[0], t: String(h[2]!.t) }));
  const { cortes, pausas } = fueraDelAire(p, fin);
  const solo = (l: Trecho[], tipo: "corte" | "fuera" | "pausa") => l.map(({ de, a }) => ({ de, a, tipo }));
  return {
    dura,
    oyentes: p.oyentes,
    voz: deMinutos(0),
    musica: deMinutos(1),
    hablanInvitados: deMinutos(2),
    canciones: sonadas(p.hechos, "cancion", "cancion-fin", fin).map((c) => ({ de: c.de, a: c.a, t: c.t, autor: c.a_ })),
    separadores: marcas(["separador"]),
    sonidos: marcas(["sonido"]),
    invitados: invitadosDe(p, fin).flatMap((x) => x.ratos.map(({ de, a }) => ({ de, a, n: x.n }))),
    cortes: [...solo(cortes, "corte"), ...solo(trechosDe(p.hechos, es("fuera"), es("dentro"), fin), "fuera"), ...solo(pausas, "pausa")],
  };
}

export type EseMomento = {
  oyentes: number | null;
  voz: boolean;
  musica: boolean;
  cancion: string | null;
  invitados: string[];
  sonidos: string[];
  corte: "corte" | "fuera" | "pausa" | null;
};
/** Qué pasaba en ese momento del dibujo. `cerca`: cuánto alrededor cuenta un sonido suelto. */
export function quePasaba(l: Linea, ms: number, cerca = 15_000): EseMomento {
  const dentro = (t: Trecho) => ms >= t.de && ms < t.a;
  const muestra = [...l.oyentes].reverse().find(([x]) => x <= ms + 15_000) ?? null;
  return {
    oyentes: muestra ? muestra[1] : null,
    voz: l.voz.some(dentro),
    musica: l.musica.some(dentro),
    cancion: l.canciones.find(dentro)?.t ?? null,
    invitados: [...new Set(l.invitados.filter(dentro).map((i) => i.n))],
    sonidos: [...l.separadores, ...l.sonidos].filter((m) => Math.abs(m.ms - ms) <= cerca).map((m) => m.t),
    corte: l.cortes.find(dentro)?.tipo ?? null,
  };
}

// ---------------------------------------------------------------- dicho en palabras

const ZONA = "America/Chicago";
/** «4:41 p. m.», en la hora de la sede. */
export const horaDe = (ms: number) => new Date(ms).toLocaleTimeString("es-US", { timeZone: ZONA, hour: "numeric", minute: "2-digit" });
export const aLas = (ms: number) => `${/^1:/.test(horaDe(ms)) ? "a la" : "a las"} ${horaDe(ms)}`;
export const diaEnPalabras = (ms: number, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) =>
  new Date(ms).toLocaleDateString("es-US", { timeZone: ZONA, ...o }).replace(/^./, (x) => x.toUpperCase());

const plural = (n: number, uno: string, varios: string) => `${n.toLocaleString("es-US")} ${n === 1 ? uno : varios}`;
/** «40 segundos», «14 minutos», «1 hora y 5 minutos». */
export function duracionLarga(s: number): string {
  if (s < 60) return plural(Math.max(0, Math.round(s)), "segundo", "segundos");
  const min = Math.round(s / 60);
  if (min < 60) return plural(min, "minuto", "minutos");
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${plural(h, "hora", "horas")} y ${plural(m, "minuto", "minutos")}` : plural(h, "hora", "horas");
}
/** «40 s», «3 min 12 s», «26 min», «1 h 5 min». */
export function duracionCorta(s: number): string {
  const t = Math.max(0, Math.round(s));
  if (t < 60) return `${t} s`;
  if (t < 600) return t % 60 ? `${Math.floor(t / 60)} min ${t % 60} s` : `${t / 60} min`;
  const min = Math.round(t / 60);
  if (min < 60) return `${min} min`;
  return min % 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min / 60} h`;
}

export type CifrasDeMensajes = { total: number; personas: number; contestados: number };
export type ParaContar = Resumen & { mensajes?: CifrasDeMensajes | null };

/** El programa contado en frases cortas. `quien`: el nombre de quien habló, si el que lee es otra persona. */
export function enFrases(r: ParaContar, anterior: ParaContar | null = null, opciones: { tipo?: "vivo" | "grabado"; quien?: string | null } = {}): string[] {
  const { tipo = "vivo", quien = null } = opciones;
  const f: string[] = [];
  const tu = (segunda: string, tercera: string) => (quien ? `${quien} ${tercera}` : segunda);
  if (r.dura > 0) f.push(tipo === "vivo" ? `${tu("Estuviste", "estuvo")} al aire ${duracionLarga(r.dura)}.` : `${tu("Grabaste", "grabó")} ${duracionLarga(r.dura)}.`);
  const musica = (antes: string) => {
    const larga = duracionLarga(r.musica);
    // «Hablaste 14 minutos y sonó música 12»: sin repetir «minutos»
    return antes.endsWith("minutos") && larga.endsWith("minutos") && !larga.includes("hora") ? larga.replace(" minutos", "") : larga;
  };
  if (r.voz >= 10 && r.musica >= 10) f.push(`${tu("Hablaste", "habló")} ${duracionLarga(r.voz)} y sonó música ${musica(duracionLarga(r.voz))}.`);
  else if (r.voz >= 10) f.push(`${tu("Hablaste", "habló")} ${duracionLarga(r.voz)}.`);
  else if (r.musica >= 10) f.push(`Sonó música ${duracionLarga(r.musica)}.`);
  const hablaron = r.invitados.filter((i) => i.hablo >= 10);
  if (hablaron.length > 3) f.push(`${hablaron.length} invitados hablaron ${duracionLarga(hablaron.reduce((n, i) => n + i.hablo, 0))} entre todos.`);
  else for (const i of hablaron) f.push(`${i.n} habló ${duracionLarga(i.hablo)}.`);
  const distintas = r.canciones.length;
  if (distintas) f.push(`${tu("Pusiste", "puso")} ${plural(distintas, "canción", "canciones")}.`);
  const o = r.oyentes;
  if (tipo === "vivo") {
    if (o.max > 1) f.push(`${quien ? "Lo" : "Te"} oyeron hasta ${o.max} a la vez${o.cuando ? `; lo mejor fue ${aLas(o.cuando)}${o.con ? `, con «${o.con}»` : ""}` : ""}.`);
    else if (o.max === 1) f.push(`${quien ? "Lo" : "Te"} oyó una persona a la vez como mucho.`);
    else if (o.promedio !== null) f.push("Esta vez la emisora no contó a nadie oyendo.");
  }
  const m = r.mensajes;
  if (m?.total) f.push(m.total === 1 ? "Llegó 1 mensaje." : `Llegaron ${m.total} mensajes de ${plural(m.personas, "persona", "personas")}.`);
  if (r.cortes.length) f.push(`La conexión se fue ${r.cortes.length === 1 ? "1 vez" : `${r.cortes.length} veces`} (${duracionCorta(r.cortes.reduce((n, c) => n + c.s, 0))} en total).`);
  if (anterior && anterior.dura > 0 && r.dura > 0) {
    const cosas: string[] = [];
    const dura = r.dura - anterior.dura;
    if (Math.abs(dura) >= 60) cosas.push(`duró ${duracionLarga(Math.abs(dura))} ${dura > 0 ? "más" : "menos"}`);
    const oy = o.max - anterior.oyentes.max;
    if (tipo === "vivo" && oy && (o.max || anterior.oyentes.max)) cosas.push(`hubo ${plural(Math.abs(oy), "oyente", "oyentes")} ${oy > 0 ? "más" : "menos"} a la vez`);
    const ms = (m?.total ?? 0) - (anterior.mensajes?.total ?? 0);
    if (ms) cosas.push(`${Math.abs(ms) === 1 ? "llegó" : "llegaron"} ${plural(Math.abs(ms), "mensaje", "mensajes")} ${ms > 0 ? "más" : "menos"}`);
    const junto = cosas.length > 1 ? `${cosas.slice(0, -1).join(", ")} y ${cosas.at(-1)}` : cosas[0];
    f.push(junto ? `Comparado con el anterior, ${junto}.` : "Fue muy parecido al anterior.");
  }
  // («a las 4:41 p.m.» ya trae su punto)
  return f.map((x) => x.replace(/\.\.$/, "."));
}

export type DibujoDeHecho = "aire" | "fin" | "micro" | "musica" | "separador" | "sonido" | "fondo" | "efecto" | "titulo" | "corte" | "pagina" | "radio" | "invitado" | "privado" | "pausa" | "mensaje";
/** Una cosa del diario dicha en palabras; `null` si no se conoce (se guarda, pero no se pinta). */
export function fraseDeHecho([, que, d = {}]: Hecho, tipo: "vivo" | "grabado" = "vivo"): { texto: string; dibujo: DibujoDeHecho } | null {
  const t = d.t ? `«${d.t}»` : "", n = String(d.n ?? "") || "El invitado";
  const x = (texto: string, dibujo: DibujoDeHecho) => ({ texto, dibujo });
  switch (que) {
    case "sale": return x(tipo === "vivo" ? "Salió al aire" : "Empezó la grabación", "aire");
    case "termina": return x(tipo === "vivo" ? "Terminó el programa" : "Terminó la grabación", "fin");
    case "mic": return x(d.si ? "Abrió su micrófono" : "Cerró su micrófono", "micro");
    case "cancion": return x(`Empezó ${t || "una canción"}${d.a ? ` de ${d.a}` : ""}`, "musica");
    case "cancion-fin": return x("Terminó la canción", "musica");
    case "separador": return x(`Puso el separador ${t}`.trim(), "separador");
    case "sonido": return x(`Sonido ${t}`.trim(), "sonido");
    case "fondo": return x(`Puso de fondo ${t || "una música"}`, "fondo");
    case "fondo-fin": return x("Quitó la música de fondo", "fondo");
    case "otra": return x("Puso el sonido de otra página", "musica");
    case "otra-fin": return x("Quitó el sonido de otra página", "musica");
    case "voz": return x(t ? `Puso el efecto de voz ${t}` : "Quitó el efecto de voz", "efecto");
    case "titulo": return x(`Cambió lo que ven los oyentes: ${[t, d.h].filter(Boolean).join(" · ")}`, "titulo");
    case "corte": return x("Se fue la conexión", "corte");
    case "vuelve": return x(`Volvió la conexión${Number(d.s) > 0 ? ` después de ${duracionCorta(Number(d.s))}` : ""}`, "corte");
    case "fuera": return x("Salió de la página", "pagina");
    case "dentro": return x(`Volvió a la página${Number(d.s) > 0 ? ` después de ${duracionCorta(Number(d.s))}` : ""}`, "pagina");
    case "cede": return x("La radio siguió con su programación", "radio");
    case "retoma": return x("Volvió a tomar el aire", "radio");
    case "invitado": return x(d.si ? `Entró ${n}` : `Salió ${n}`, "invitado");
    case "invitado-mic": return x(d.si ? `Al aire el micrófono de ${n}` : `Cerrado el micrófono de ${n}`, "invitado");
    case "invitado-habla": return x(`${n} habló ${duracionLarga(Number(d.s) || 0)}`, "invitado");
    case "privado": return x(d.si ? "Hablaron entre ustedes, sin salir al aire" : "Dejaron de hablar en privado", "privado");
    case "pausa": return x("Puso la grabación en pausa", "pausa");
    case "sigue": return x("Siguió grabando", "pausa");
    default: return null;
  }
}

// ---------------------------------------------------------------- los mensajes de cada programa

/** Cuentan los mensajes desde un poco antes de empezar hasta un poco después de acabar. */
export const ANTES_DE_EMPEZAR = 5 * 60_000, DESPUES_DE_ACABAR = 15 * 60_000;
/** Lo que se guarda para siempre de cada mensaje: nunca su texto. `id` y `c` (su conversación) sirven para no repetirlo. */
export type MensajeGuardado = { id: number; c: number; nombre: string; lugar: string; tipo: string; ms: number; contestado: boolean };
export type MensajeVivo = Omit<MensajeGuardado, "ms"> & { cuando: number; texto: string; lectura: string };

/**
 * Junta lo guardado con lo que todavía hay en la bandeja. Un mensaje que ya no está: si es viejo, la radio lo borró sola a los
 * 30 días y queda como estaba; si es reciente, alguien lo borró a propósito y se queda la cuenta, sin nombre.
 */
export function congelarMensajes(guardados: readonly MensajeGuardado[], vivos: readonly MensajeVivo[], empezo: number, fin: number, ahora = Date.now()): MensajeGuardado[] {
  const dentro = vivos.filter((m) => m.cuando >= empezo - ANTES_DE_EMPEZAR && m.cuando <= fin + DESPUES_DE_ACABAR);
  const hay = new Set(dentro.map((m) => m.id));
  const idos = guardados.filter((g) => !hay.has(g.id)).map((g) => (ahora - (empezo + g.ms) < 29 * 24 * HORA ? { ...g, nombre: "", lugar: "" } : g));
  return [...idos, ...dentro.map((m) => ({ id: m.id, c: m.c, nombre: m.nombre, lugar: m.lugar, tipo: m.tipo, ms: m.cuando - empezo, contestado: m.contestado }))].sort((a, b) => a.ms - b.ms || a.id - b.id);
}
export const cifrasDeMensajes = (l: readonly MensajeGuardado[]): CifrasDeMensajes => ({ total: l.length, personas: new Set(l.map((m) => m.c)).size, contestados: l.filter((m) => m.contestado).length });

// ---------------------------------------------------------------- lo que ve la página

export type ProgramaDeLista = {
  clave: string;
  tipo: "vivo" | "grabado";
  titulo: string;
  habla: string;
  /** Quien lo guardó (su cuenta). */
  quien: string;
  mio: boolean;
  empezo: number;
  fin: number;
  /** Sigue en marcha (hubo noticias hace poco). */
  ahora: boolean;
  /** Nunca dijo que terminó: se da por acabado en su último dato. */
  quedoSinCerrar: boolean;
  grabacion: Grabacion | null;
  resumen: ParaContar;
  /** Personas distintas que se sabe que lo oyeron. */
  oyeron: number;
};
export type Totales = { programas: number; tiempo: number; oyentes: number; mensajes: number; invitados: number };
export type ListaDeProgramas = {
  desde: string;
  hasta: string;
  hoy: string;
  programas: ProgramaDeLista[];
  /** Lo mismo de las fechas de antes; `null` si no se compara. */
  antes: Totales | null;
  /** El día del primer reporte que hay. */
  primero: string | null;
};
export type Oyente = {
  clave: string;
  quien: string;
  /** Se sabe quién es por su cuenta o por el nombre que dejó al escribir. */
  conocido: "cuenta" | "nombre" | null;
  lugar: string;
  pais: string;
  tipo: "telefono" | "tableta" | "computadora";
  sistema: string;
  /** Segundos que oyó en esas fechas. */
  s: number;
  de: number;
  hasta: number;
  veces: number;
  dias: number;
  ahora: boolean;
};
export type MensajeDeReporte = Omit<MensajeGuardado, "id" | "c"> & { texto: string | null; lectura: string | null };
export type ReporteDePrograma = {
  programa: Programa;
  quien: string;
  mio: boolean;
  ahora: boolean;
  quedoSinCerrar: boolean;
  fin: number;
  resumen: ParaContar;
  mensajes: MensajeDeReporte[];
  oyentes: Oyente[];
  /** Lo que quedó de quién oyó cuando ya se borró el detalle. */
  oyeron: { personas: number; paises: { nombre: string; n: number }[] };
  anterior: { clave: string; titulo: string; empezo: number; resumen: ParaContar } | null;
};
export type ResumenDeOyentes = {
  desde: string;
  hasta: string;
  personas: Oyente[];
  paises: { nombre: string; n: number }[];
  aparatos: { nombre: string; n: number }[];
  /** Segundos oídos en cada hora del día (24). */
  horas: number[];
  segundos: number;
  ahora: Oyente[];
  /** El primer día en que se anotó algo. */
  primero: string | null;
};

// ---------------------------------------------------------------- las cosas que se hacen fuera de un programa

export const QUE_SE_HACE = ["salto", "puso", "cola", "lista", "horario", "programo", "quito", "subio", "borro", "grabo", "reinicio", "invito"] as const;
export type Hecha = { clave: string; cuando: number; que: string; texto: string; datos?: Datos };
export type HechaGuardada = Hecha & { quien: string };
export function hechasRecibidas(cuerpo: unknown, ahora = Date.now()): Hecha[] {
  const l = Array.isArray(cuerpo) ? cuerpo : (cuerpo as { hechos?: unknown })?.hechos;
  return (Array.isArray(l) ? l.slice(0, 200) : []).flatMap((h: any) => {
    const texto = unRenglon(h?.texto), cuando = h?.cuando;
    if (!texto || typeof h.clave !== "string" || !CLAVE_PROGRAMA.test(h.clave) || typeof h.que !== "string" || !/^[a-z-]{1,24}$/.test(h.que)) return [];
    if (typeof cuando !== "number" || !Number.isFinite(cuando) || cuando < Date.UTC(2026, 0, 1) || cuando > ahora + 24 * HORA) return [];
    const datos = datosLimpios(h.datos);
    return [{ clave: h.clave, cuando: Math.round(cuando), que: h.que, texto, ...(datos ? { datos } : {}) }];
  });
}

// ---------------------------------------------------------------- las cifras de un período

export type MedidaRadio = "programas" | "tiempo" | "oyentes" | "mensajes" | "invitados";
export const MEDIDAS_RADIO: readonly (DefMedida & { id: MedidaRadio })[] = [
  { id: "programas", texto: "Programas", uno: "programa", varios: "programas", que: "En vivo y grabados." },
  { id: "tiempo", texto: "Al aire", uno: "", varios: "", que: "El tiempo que duraron los programas en vivo.", tiempo: true },
  { id: "oyentes", texto: "Oyentes a la vez", uno: "oyente a la vez", varios: "oyentes a la vez", que: "El momento en que más gente oía." },
  { id: "mensajes", texto: "Mensajes", uno: "mensaje", varios: "mensajes", que: "Lo que escribieron los oyentes durante los programas." },
  { id: "invitados", texto: "Invitados", uno: "invitado", varios: "invitados", que: "Cuántas personas distintas entraron a un programa." },
];

export function totalesDe(l: readonly Pick<ProgramaDeLista, "tipo" | "resumen">[]): Totales {
  return {
    programas: l.length,
    tiempo: l.reduce((n, p) => n + (p.tipo === "vivo" ? p.resumen.dura : 0), 0),
    oyentes: l.reduce((n, p) => Math.max(n, p.tipo === "vivo" ? p.resumen.oyentes.max : 0), 0),
    mensajes: l.reduce((n, p) => n + (p.resumen.mensajes?.total ?? 0), 0),
    invitados: new Set(l.flatMap((p) => p.resumen.invitados.map((i) => i.n.toLowerCase()))).size,
  };
}
/** «Teléfono Android», «iPhone», «Computadora Windows». */
export function nombreDeAparato(tipo: "telefono" | "tableta" | "computadora", sistema: string): string {
  if (sistema === "iPhone" || sistema === "iPad") return sistema;
  return [tipo === "telefono" ? "Teléfono" : tipo === "tableta" ? "Tableta" : "Computadora", sistema].filter(Boolean).join(" ");
}

export const programasDelDia = <T extends { empezo: number }>(l: readonly T[], desde: string, hasta: string) =>
  l.filter((p) => {
    const d = diaDeLaSede(new Date(p.empezo));
    return d >= desde && d <= hasta;
  });
