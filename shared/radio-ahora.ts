/** Lo que está pasando en la radio, sacado de la respuesta pública de AzuraCast (`/api/nowplaying`). */
import { AZURACAST_STATION_SHORTCODE } from "./radio";

export type Cancion = { titulo: string; autor: string; foto: string | null; /** La lista de la que salió, si la hay. */ lista: string };
export type Sono = Cancion & { /** Cuándo empezó (o cuándo va a empezar), en ISO. */ cuando: string };
export type RadioAhora = {
  alAire: boolean;
  escuchan: number;
  /** Quién habla en directo, si alguien se conectó desde un micrófono. */
  directo: string | null;
  ahora: (Sono & { /** Segundos que dura; 0 si no se sabe. */ dura: number }) | null;
  sigue: Sono | null;
  sonaron: Sono[];
};

const limpio = (x: unknown) => String(x ?? "").replace(/\s+/g, " ").trim();
/** La cuenta de locutor puede llamarse como un correo: ese no se enseña nunca. */
const sinCorreo = (x: unknown) => (limpio(x).includes("@") ? "" : limpio(x));
/** Los títulos que vienen TODO EN MAYÚSCULAS gritan en una lista: solo la primera letra de cada frase queda grande. */
const sinGritar = (t: string) => (t.length > 4 && t === t.toLocaleUpperCase("es") && /[A-ZÁÉÍÓÚÑ]{4}/.test(t) ? t.charAt(0) + t.slice(1).toLocaleLowerCase("es") : t);

function cancion(x: any): Cancion | null {
  const titulo = sinGritar(limpio(x?.song?.title || x?.song?.text));
  if (!titulo) return null;
  const foto = limpio(x?.song?.art);
  return { titulo, autor: sinGritar(limpio(x?.song?.artist)), foto: /^https:/.test(foto) ? foto : null, lista: limpio(x?.playlist) };
}
const enIso = (segundos: unknown) => (Number(segundos) > 0 ? new Date(Number(segundos) * 1000).toISOString() : null);

export function leerRadio(d: any): RadioAhora {
  const conHora = (x: any): Sono | null => {
    const c = cancion(x);
    const cuando = enIso(x?.played_at);
    return c && cuando ? { ...c, cuando } : null;
  };
  const suena = conHora(d?.now_playing);
  return {
    alAire: d?.is_online !== false && !!suena,
    escuchan: Math.max(0, Number(d?.listeners?.current ?? d?.listeners?.total) || 0),
    directo: d?.live?.is_live ? sinCorreo(d.live.streamer_name) || "Alguien" : null,
    ahora: suena && { ...suena, dura: Math.max(0, Math.round(Number(d.now_playing.duration) || 0)) },
    sigue: conHora(d?.playing_next),
    sonaron: (Array.isArray(d?.song_history) ? d.song_history : []).map(conHora).filter((s: Sono | null): s is Sono => !!s),
  };
}
/** El programa que alguien transmite ahora mismo, para toda la web. Lo que no se sabe va vacío: la web dice «Estamos en vivo». */
export type Directo = { programa: string; con: string; /** Cuándo empezó, en ISO. */ desde: string | null };
/** La Cabina manda el programa y quién habla como si fueran el título y el autor de una canción. */
export function leerDirecto(d: any): Directo | null {
  const e = Array.isArray(d) ? d.find((x) => x?.station?.shortcode === AZURACAST_STATION_SHORTCODE) ?? d[0] : d;
  if (!e?.live?.is_live) return null;
  const casa = limpio(e.station?.name).toLocaleLowerCase("es"), song = e.now_playing?.song;
  // quien no escribe nada sale con el nombre de la radio, y eso ya se sabe
  const propio = (x: unknown) => (sinCorreo(x).toLocaleLowerCase("es") === casa ? "" : sinCorreo(x));
  const programa = propio(song?.title);
  return {
    programa: /^en vivo\b/i.test(programa) ? "" : programa.slice(0, 90),
    con: (propio(song?.artist) || propio(e.live.streamer_name)).slice(0, 60),
    desde: enIso(e.live.broadcast_start),
  };
}
/** 75 → «1:15»; 3700 → «1:01:40». */
export function reloj(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  const [h, m, r] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), String(s % 60).padStart(2, "0")];
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}
