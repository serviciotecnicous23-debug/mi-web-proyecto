/**
 * La voz que pasa por la página (shared/voz.ts), en el servidor: a quiénes les llega, cuánto puede mandar cada quien y los datos que
 * gasta al mes. De lo que se habla no se guarda nada.
 */
import { empacaTrozo, leeTrozo, type VozVista } from "@shared/voz";
import { pool } from "./db";

/** Cuántos trozos puede mandar todavía cada quien: 60 por segundo, y un poco más de golpe si su red se destrabó. */
const GOLPE = 90;
const quedanDe = new Map<number, { at: number; n: number }>();
function puede(u: number, ahora: number): boolean {
  if (quedanDe.size > 2000) quedanDe.clear();
  const c = quedanDe.get(u) ?? { at: ahora, n: GOLPE };
  quedanDe.set(u, c);
  c.n = Math.min(GOLPE, c.n + (ahora - c.at) * 0.06);
  c.at = ahora;
  if (c.n < 1) return false;
  c.n--;
  return true;
}
/**
 * Lo que dijo alguien y a quiénes les llega: gente de su sala que también está en la voz, y solo a quien él dice que le hace falta. Nada,
 * si no tiene el micrófono abierto, si manda de más o si el trozo está mal hecho.
 */
export function reparte(sala: readonly { u: number; pj: number; voz?: VozVista | null }[], u: number, b: Uint8Array, ahora = Date.now()): { sale: Uint8Array; a: number[] } | null {
  const m = sala.find((x) => x.u === u), t = m?.voz?.modo === "habla" && m.voz.r && puede(u, ahora) ? leeTrozo(b) : null;
  if (!m || !t) return null;
  return { sale: empacaTrozo({ ...t, gente: [m.pj] }), a: sala.filter((x) => x !== m && x.voz?.r && t.gente.includes(x.pj)).map((x) => x.u) };
}
/** La misma persona, cuando por la página ya no se puede: le queda el camino directo. */
export const sinRelevo = ({ id, modo }: VozVista): VozVista => ({ id, modo });

// ---------------------------------------------------------------- los datos del mes
/**
 * El plan de Render trae 5 GB al mes para toda la web y lo que pase de ahí se cobra: la voz tiene su parte y, al llegar al tope, hasta el
 * mes que viene solo queda el camino directo, que no gasta nada. Una hora de charla entre dos gasta de 7 a 24 MB. `VOZ_MB_AL_MES` en el
 * servidor cambia el tope sin publicar (0 la apaga).
 */
export const VOZ_DATOS_SQL = `
CREATE TABLE IF NOT EXISTS "game_voz_datos" (
  "mes" text PRIMARY KEY,
  "bytes" bigint NOT NULL DEFAULT 0
);`;

/** Lo que la red le suma a cada mensaje (las cabeceras). */
const SOBRE = 50;
const enMB = (x: string | undefined, si: number) => Math.max(0, Number(x ?? si) || 0) * 1_000_000;

/** Lleva la cuenta de los datos del mes de una parte de la web. `parte` va delante del mes: cada una tiene su renglón y su tope. */
export function cuentaDeDatos(parte: string, tope: number) {
  let mes = "", gastado = 0, sinAnotar = 0;
  let reloj: ReturnType<typeof setTimeout> | null = null;
  /** Suma en la base lo que no se ha anotado, y de paso se entera del total (puede haber otro servidor anotando). */
  async function anotar() {
    if (reloj) clearTimeout(reloj);
    reloj = null;
    const suma = sinAnotar, m = mes;
    sinAnotar = 0;
    try {
      const { rows } = await pool.query(
        `INSERT INTO game_voz_datos (mes, bytes) VALUES ($1, $2) ON CONFLICT (mes) DO UPDATE SET bytes = game_voz_datos.bytes + excluded.bytes RETURNING bytes`,
        [parte + m, suma],
      );
      if (m === mes) gastado = Number(rows[0].bytes) + sinAnotar;
    } catch (err) {
      if (m === mes) sinAnotar += suma;
      console.error("[voz] los datos del mes:", err);
    }
  }
  return {
    /** ¿Queda para hablar por la página este mes? */
    queda(ahora = Date.now()): boolean {
      const hoy = new Date(ahora).toISOString().slice(0, 7);
      if (hoy !== mes) {
        mes = hoy;
        gastado = sinAnotar = 0;
        void anotar();
      }
      return gastado < tope;
    },
    gasta(bytes: number) {
      gastado += bytes + SOBRE;
      sinAnotar += bytes + SOBRE;
      if (reloj) return;
      reloj = setTimeout(() => void anotar(), 20_000);
      reloj.unref?.();
    },
  };
}
export const { queda: quedaVoz, gasta: gastaVoz } = cuentaDeDatos("", enMB(process.env.VOZ_MB_AL_MES, 500));
/** La de los invitados de la radio (server/invitado.ts): una hora entre dos gasta unos 60 MB, y solo cuando sus redes no dejan el directo. */
export const datosDeLaRadio = cuentaDeDatos("radio:", enMB(process.env.RADIO_MB_AL_MES, 700));
