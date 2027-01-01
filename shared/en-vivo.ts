/**
 * La transmisión en vivo: de qué plataforma es un enlace, lo que se guarda (site_content, `live_stream_config`) y el horario
 * de la semana que enseña la página «En vivo». Lo usan el servidor, la página y el panel (Radio → En vivo).
 */
export type Fuente = "radio" | "youtube" | "facebook" | "tiktok" | "restream" | "hls" | "custom";
export type Funcion = { dia: string; /** «19:30», de 24 horas. */ hora: string; nombre: string; /** Qué es: «Culto en vivo». */ que: string };
export type EnVivo = {
  sourceType: Fuente;
  sourceUrl: string;
  radioUrl: string;
  title: string;
  isLive: boolean;
  /** Desde cuándo está encendida (null si está apagada o no se sabe). */
  desde: string | null;
  funciones: Funcion[];
};

export const DIAS_FUNCION = ["Todos los días", "Lunes a viernes", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo", "Sábado y domingo"];
/** El horario de siempre, mientras la Administración no ponga otro. */
export const FUNCIONES: Funcion[] = [
  { dia: "Lunes a viernes", hora: "12:00", nombre: "Fuego al Mediodía", que: "Enseñanza bíblica" },
  { dia: "Sábado", hora: "19:00", nombre: "Noche de Avivamiento", que: "Culto en vivo" },
  { dia: "Domingo", hora: "10:00", nombre: "Culto Dominical", que: "Servicio principal" },
  { dia: "Miércoles", hora: "20:00", nombre: "Estudio Bíblico", que: "Enseñanza" },
];
export const MAX_FUNCIONES = 10;
/** Por día y por hora. */
export const enOrden = (f: readonly Funcion[]): Funcion[] => [...f].sort((a, b) => DIAS_FUNCION.indexOf(a.dia) - DIAS_FUNCION.indexOf(b.dia) || a.hora.localeCompare(b.hora));

/** «19:30» → «7:30 PM». */
export function horaFuncion(hora: string): string {
  const [h, m] = hora.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** Un enlace escrito a mano: con https:// delante si falta; si vino con un mensaje («Mira esto https://…»), solo el enlace; null si no hay. */
export function enlaceLimpio(url: string): string | null {
  const texto = url.trim();
  const t = /\s/.test(texto) ? /https?:\/\/[^\s<>]+/i.exec(texto)?.[0].replace(/[.,;:!?)\]»"']+$/, "") ?? "" : texto;
  if (!t) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(t) ? t : `https://${t}`);
    return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".") ? u.href : null;
  } catch {
    return null;
  }
}

/** De qué plataforma es un enlace, por su dirección. */
export function fuenteDe(url: string): Fuente {
  const limpio = enlaceLimpio(url);
  if (!limpio) return "custom";
  const { hostname, pathname } = new URL(limpio);
  const es = (...sitios: string[]) => sitios.some((s) => hostname === s || hostname.endsWith(`.${s}`));
  if (es("youtube.com", "youtu.be", "youtube-nocookie.com")) return "youtube";
  if (es("facebook.com", "fb.watch", "fb.com")) return "facebook";
  if (es("tiktok.com")) return "tiktok";
  if (es("restream.io")) return "restream";
  return /\.m3u8$/i.test(pathname) ? "hls" : "custom";
}
/** El video de un enlace de YouTube (en vivo, corto, compartido o el de siempre). */
export const videoDeYoutube = (url: string): string | null => /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|live\/|shorts\/)|youtu\.be\/)([\w-]{11})/.exec(url)?.[1] ?? null;

/** El horario que llega del panel: limpio, o lo que tiene mal. */
export function leerFunciones(x: unknown): Funcion[] | string {
  if (!Array.isArray(x)) return "El horario no se entiende.";
  if (x.length > MAX_FUNCIONES) return `Caben ${MAX_FUNCIONES} programas en el horario.`;
  const lista: Funcion[] = [];
  for (const f of x) {
    const nombre = String(f?.nombre ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
    const que = String(f?.que ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
    if (nombre.length < 3) return "A un programa le falta el nombre.";
    if (!DIAS_FUNCION.includes(f?.dia)) return `Di qué día es «${nombre}».`;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(f?.hora ?? ""))) return `Di a qué hora es «${nombre}».`;
    lista.push({ dia: f.dia, hora: f.hora, nombre, que });
  }
  return lista;
}

/**
 * Lo que queda guardado al cambiar la transmisión, y si acaba de empezar (es cuando se les avisa a los miembros: guardar otra
 * vez lo mismo, o corregir el título, no vuelve a avisar). Solo cambia lo que llega.
 */
export function cambiarEnVivo(antes: EnVivo, x: any, ahora: Date): { config: EnVivo; empieza: boolean } | string {
  const config: EnVivo = { ...antes };
  if (x?.funciones !== undefined) {
    const f = leerFunciones(x.funciones);
    if (typeof f === "string") return f;
    config.funciones = f;
  }
  if (x?.title !== undefined) config.title = String(x.title ?? "").replace(/\s+/g, " ").trim().slice(0, 200);
  if (x?.radioUrl !== undefined) config.radioUrl = enlaceLimpio(String(x.radioUrl ?? "")) ?? "";
  if (x?.sourceUrl !== undefined) {
    config.sourceUrl = enlaceLimpio(String(x.sourceUrl ?? "")) ?? "";
    config.sourceType = config.sourceUrl ? fuenteDe(config.sourceUrl) : "radio";
  }
  if (x?.isLive !== undefined) config.isLive = !!x.isLive;
  if (config.isLive && !config.sourceUrl) return "Pega el enlace de la transmisión.";
  const empieza = config.isLive && (!antes.isLive || antes.sourceUrl !== config.sourceUrl);
  config.desde = config.isLive ? (empieza ? ahora.toISOString() : antes.desde ?? null) : null;
  return { config, empieza };
}
