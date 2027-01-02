/**
 * ¿Alguien transmite en la radio ahora mismo? Lo pregunta la web entera (las barras, la bolita y la portada), así que la emisora
 * recibe como mucho una pregunta cada 20 segundos, haya una persona o mil, y ninguna si nadie tiene la web abierta.
 */
import type { Express } from "express";
import { AZURACAST_STATION_SHORTCODE, DEFAULT_AZURACAST_BASE_URL } from "@shared/radio";
import { leerDirecto, type Directo } from "@shared/radio-ahora";
import { RUTAS } from "@shared/rutas-livianas";

const CADA = 20_000;
/** Si la emisora no contesta, lo último que se supo vale este rato. */
const AGUANTA = 90_000;
/** Recién conectado todavía no cuenta: «Comprobar la clave» de la Cabina también se conecta, un segundo y medio. */
const ASENTADO = 15_000;

export function crearRadioEnVivo(preguntar: () => Promise<unknown>, ahora: () => number = Date.now) {
  let vivo: Directo | null = null, pregunto = -Infinity, contesto = -Infinity, ultimo = -Infinity;
  let enCamino: Promise<void> | null = null;
  const mirar = async () => {
    try {
      const d = leerDirecto(await preguntar()), t = ahora();
      contesto = t;
      // quien se cayó y volvió enseguida sigue en vivo: no se le espera otra vez
      const asentado = !d?.desde || t - Date.parse(d.desde) >= ASENTADO || t - ultimo < AGUANTA;
      vivo = d && asentado ? d : null;
      if (vivo) ultimo = t;
    } catch {
      if (ahora() - contesto > AGUANTA) vivo = null;
    }
  };
  return async (): Promise<Directo | null> => {
    if (!enCamino && ahora() - pregunto >= CADA) {
      pregunto = ahora();
      enCamino = mirar().finally(() => { enCamino = null; });
    }
    await enCamino;
    return vivo;
  };
}

let preguntarle: () => Promise<Directo | null> = async () => null;
/** Quién transmite en la radio ahora mismo, con la misma memoria que la ruta (server/app-widgets.ts). */
export const quienTransmite = () => preguntarle();

/** Va antes de la sesión (server/routes.ts): no lee la cuenta ni la base. */
export function registerRadioEnVivo(app: Express) {
  const direccion = process.env.RADIO_METADATA_URL || `${DEFAULT_AZURACAST_BASE_URL}/api/nowplaying/${AZURACAST_STATION_SHORTCODE}`;
  const enVivo = crearRadioEnVivo(async () => {
    const r = await fetch(direccion, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  });
  preguntarle = enVivo;
  app.get(RUTAS.radio.enVivo, async (_req, res) => {
    const vivo = await enVivo();
    res.set("Cache-Control", "public, max-age=15").json({ vivo });
  });
}
