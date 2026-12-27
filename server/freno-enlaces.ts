/**
 * El freno de «Enviar enlace» para confirmar el correo (/api/resend-my-verification y la página pública,
 * /api/resend-verification; 27-dic-2026). Cada pedido es un correo de verdad en la única fila de envío (server/email.ts
 * manda dos por segundo), y el freno general de la API deja 120 pedidos por minuto a cada cuenta: sin este, una sola cuenta
 * llenaba la fila y atrasaba los correos de todos.
 *
 * Cada cuenta puede pedir uno por minuto y cinco por día a cada dirección, y diez por día entre todas (el día de Texas, como
 * el resto de la web). Por dirección: quien escribió mal su correo, lo corrige en «Mis datos» y pide otra vez, recibe el
 * enlace en el bueno enseguida (antes le decía «ya te lo mandamos» sin mandar nada, o quedaba frenado hasta mañana). El tope
 * de la cuenta: cambiar de correo una y otra vez no abre envíos sin fin. Si el correo no sale, el turno se devuelve.
 *
 * Vive en la memoria del proceso, como los otros frenos: nada corre de fondo. Lo viejo se borra al anotar algo nuevo, y
 * si el servidor se reinicia empieza de cero (está bien: el freno solo cuida la fila de correos).
 */

/** Lo que hay que esperar entre un correo y el siguiente a la misma dirección. */
export const ESPERA_ENTRE_ENLACES_MS = 60_000;
/** Cuántos correos puede pedir una cuenta en un día a una misma dirección. */
export const ENLACES_POR_DIA = 5;
/** Cuántos puede pedir una cuenta en un día entre todas sus direcciones. */
export const ENLACES_POR_DIA_POR_CUENTA = 10;

export const MENSAJE_ENLACE_RECIENTE = "Ya te lo mandamos hace un momento: revisa tu correo.";
export const MENSAJE_TOPE_DE_ENLACES = "Hoy ya te mandamos varios enlaces. Revisa tu correo (también en «Spam») o inténtalo mañana.";
/** El tope de la cuenta (entre todas sus direcciones): a la dirección de ahora puede no haber salido ninguno. */
export const MENSAJE_TOPE_DE_LA_CUENTA = "Hoy ya pediste muchos enlaces. Inténtalo otra vez mañana.";

/** Desde cuántos registros (de direcciones o de cuentas) se borran los de otros días. */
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
  | { puede: false; motivo: "reciente" | "tope" | "tope-cuenta"; segundos: number };

/** La dirección como buzón: sin espacios alrededor ni mayúsculas. */
const claveDe = (userId: number, correo: string) => `${userId}:${correo.trim().toLowerCase()}`;

/** Cuántas veces se anotó ese día de Texas. */
const vecesDel = (r: Registro | undefined, dia: string) => (r && r.dia === dia ? r.veces : 0);

/** Un freno con su propia memoria. `reloj` es para las pruebas. */
export function crearFrenoDeEnlaces(reloj: () => number = Date.now) {
  const direcciones = new Map<string, Registro>();
  const cuentas = new Map<number, Registro>();

  function podar<K>(mapa: Map<K, Registro>, dia: string, ahora: number): void {
    if (mapa.size < PODAR_DESDE) return;
    for (const [clave, r] of mapa) if (r.dia !== dia && ahora - r.ultimo >= ESPERA_ENTRE_ENLACES_MS) mapa.delete(clave);
  }

  return {
    /**
     * Pide turno para mandar un correo a esa dirección de esa cuenta. Si se puede, queda anotado en ese mismo momento: así
     * dos pedidos juntos no pasan los dos. Si después el envío falla (también mucho después, cuando contesta el servicio de
     * correo), `devolver()` lo deshace: la persona no gastó su turno. Llamarlo dos veces no deshace dos.
     */
    tomar(userId: number, correo: string): Turno {
      const ahora = reloj();
      const dia = diaDeTexas(ahora);
      const clave = claveDe(userId, correo);
      const antes = direcciones.get(clave);
      const antesDeLaCuenta = cuentas.get(userId);
      const veces = vecesDel(antes, dia);
      const vecesDeLaCuenta = vecesDel(antesDeLaCuenta, dia);
      // primero los topes del día: si ya no puede hoy, eso es lo que tiene que saber. El de la dirección («ya te mandamos
      // varios»), y si no, el de la cuenta («pediste muchos»: a esta dirección quizá no salió ninguno)
      if (veces >= ENLACES_POR_DIA) return { puede: false, motivo: "tope", segundos: segundosHastaManana(ahora) };
      if (vecesDeLaCuenta >= ENLACES_POR_DIA_POR_CUENTA) return { puede: false, motivo: "tope-cuenta", segundos: segundosHastaManana(ahora) };
      // la espera cuenta también de un día al otro (el de las 11:59 de la noche frena el de las 12:00)
      if (antes && ahora - antes.ultimo < ESPERA_ENTRE_ENLACES_MS) {
        return { puede: false, motivo: "reciente", segundos: Math.max(1, Math.ceil((ESPERA_ENTRE_ENLACES_MS - (ahora - antes.ultimo)) / 1000)) };
      }
      const nuevo: Registro = { dia, veces: veces + 1, ultimo: ahora };
      const nuevoDeLaCuenta: Registro = { dia, veces: vecesDeLaCuenta + 1, ultimo: ahora };
      direcciones.set(clave, nuevo);
      cuentas.set(userId, nuevoDeLaCuenta);
      podar(direcciones, dia, ahora);
      podar(cuentas, dia, ahora);
      let devuelto = false;
      return {
        puede: true,
        devolver: () => {
          if (devuelto) return;
          devuelto = true;
          // la dirección queda como estaba (también sin la espera del minuto), si nada se anotó después
          if (direcciones.get(clave) === nuevo) {
            if (antes) direcciones.set(clave, antes);
            else direcciones.delete(clave);
          }
          // la cuenta, igual; si después se anotó otra dirección suya, ese mismo día cuenta uno menos
          const ahoraDeLaCuenta = cuentas.get(userId);
          if (ahoraDeLaCuenta === nuevoDeLaCuenta) {
            if (antesDeLaCuenta) cuentas.set(userId, antesDeLaCuenta);
            else cuentas.delete(userId);
          } else if (ahoraDeLaCuenta && ahoraDeLaCuenta.dia === dia && ahoraDeLaCuenta.veces > 0) {
            cuentas.set(userId, { ...ahoraDeLaCuenta, veces: ahoraDeLaCuenta.veces - 1 });
          }
        },
      };
    },
    /** Cuántas direcciones recuerda (para las pruebas). */
    get recordadas(): number {
      return direcciones.size;
    },
    /** Cuántas cuentas recuerda (para las pruebas). */
    get cuentasRecordadas(): number {
      return cuentas.size;
    },
  };
}
