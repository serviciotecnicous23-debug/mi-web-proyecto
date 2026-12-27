/**
 * El freno de «Enviar enlace» para confirmar el correo (/api/resend-my-verification, 27-dic-2026). Cada pedido es un
 * correo de verdad en la única fila de envío (server/email.ts manda dos por segundo), y el freno general de la API deja
 * 120 pedidos por minuto a cada cuenta: sin este, una sola cuenta llenaba la fila y atrasaba los correos de todos.
 * Ahora cada cuenta puede pedir uno por minuto y cinco por día (el día de Texas, como el resto de la web).
 *
 * Vive en la memoria del proceso, como los otros frenos: nada corre de fondo. Lo viejo se borra al anotar algo nuevo, y
 * si el servidor se reinicia empieza de cero (está bien: el freno solo cuida la fila de correos).
 */

/** Lo que hay que esperar entre un correo y el siguiente. */
export const ESPERA_ENTRE_ENLACES_MS = 60_000;
/** Cuántos correos puede pedir una cuenta en un día. */
export const ENLACES_POR_DIA = 5;

export const MENSAJE_ENLACE_RECIENTE = "Ya te lo mandamos hace un momento: revisa tu correo.";
export const MENSAJE_TOPE_DE_ENLACES = "Hoy ya te mandamos varios enlaces. Revisa tu correo (también en «Spam») o inténtalo mañana.";

/** Desde cuántas cuentas anotadas se borran las de otros días. */
const PODAR_DESDE = 2000;

const ZONA = "America/Chicago";
const formatoDia = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" });
const formatoHora = new Intl.DateTimeFormat("en-US", { timeZone: ZONA, hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" });

/** El día de Texas de un momento, como AAAA-MM-DD. */
export const diaDeTexas = (ms: number): string => formatoDia.format(new Date(ms));

/** Los segundos que faltan para la medianoche de Texas (el día del cambio de hora puede errar por una hora). */
export function segundosHastaManana(ms: number): number {
  const partes = Object.fromEntries(formatoHora.formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  const pasados = Number(partes.hour) * 3600 + Number(partes.minute) * 60 + Number(partes.second);
  return Number.isFinite(pasados) ? Math.max(60, 86_400 - pasados) : 86_400;
}

type Registro = { dia: string; veces: number; ultimo: number };

/** La respuesta del freno: si se puede mandar (y cómo deshacerlo si el envío falla) o por qué no. */
export type Turno =
  | { puede: true; devolver: () => void }
  | { puede: false; motivo: "reciente" | "tope"; segundos: number };

/** Un freno con su propia memoria. `reloj` es para las pruebas. */
export function crearFrenoDeEnlaces(reloj: () => number = Date.now) {
  const cuentas = new Map<number, Registro>();

  function podar(dia: string, ahora: number): void {
    if (cuentas.size < PODAR_DESDE) return;
    for (const [id, r] of cuentas) if (r.dia !== dia && ahora - r.ultimo >= ESPERA_ENTRE_ENLACES_MS) cuentas.delete(id);
  }

  return {
    /**
     * Pide turno para mandar un correo a esa cuenta. Si se puede, queda anotado en ese mismo momento: así dos pedidos
     * juntos no pasan los dos. Si después el envío falla, `devolver()` lo deshace (la persona no gastó su turno).
     */
    tomar(userId: number): Turno {
      const ahora = reloj();
      const dia = diaDeTexas(ahora);
      const antes = cuentas.get(userId);
      const veces = antes && antes.dia === dia ? antes.veces : 0;
      // primero el tope del día: si ya no puede hoy, eso es lo que tiene que saber
      if (veces >= ENLACES_POR_DIA) return { puede: false, motivo: "tope", segundos: segundosHastaManana(ahora) };
      // la espera cuenta también de un día al otro (el de las 11:59 de la noche frena el de las 12:00)
      if (antes && ahora - antes.ultimo < ESPERA_ENTRE_ENLACES_MS) {
        return { puede: false, motivo: "reciente", segundos: Math.max(1, Math.ceil((ESPERA_ENTRE_ENLACES_MS - (ahora - antes.ultimo)) / 1000)) };
      }
      cuentas.set(userId, { dia, veces: veces + 1, ultimo: ahora });
      podar(dia, ahora);
      return {
        puede: true,
        devolver: () => {
          // solo si nada se anotó después
          if (cuentas.get(userId)?.ultimo !== ahora) return;
          if (antes) cuentas.set(userId, antes);
          else cuentas.delete(userId);
        },
      };
    },
    /** Cuántas cuentas recuerda (para las pruebas). */
    get recordadas(): number {
      return cuentas.size;
    },
  };
}
