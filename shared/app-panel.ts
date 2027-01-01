// La prueba de la aplicación en el panel (Administración → Sitio → Aplicación): cuántos la abrieron y a quiénes se puede
// sumar. Solo lo ve la Administración, así que se queda en español (SOLO_ADMIN en scripts/idiomas/extraer.ts).
import { DIAS_QUE_PIDE_GOOGLE, PERSONAS_QUE_PIDE_GOOGLE, cuantosProbadores, leerCorreoGoogle, type Probador } from "./app-movil";
import { diaDeLaSede } from "./visitas";

/** Cuántas personas distintas ya la abrieron: son las que de verdad la tienen instalada. */
export const cuantosLaAbrieron = (p: readonly (Pick<Probador, "correo" | "abierta"> & { id?: number })[]): number => cuantosProbadores(p.filter((x) => x.abierta));

/** La gente de la prueba en dos partes: quienes ya la abrieron (la última que entró, primero) y quienes todavía no. */
export function comoVaLaGente<T extends Pick<Probador, "abierta">>(p: readonly T[]): { yaLaAbrieron: T[]; todaviaNo: T[] } {
  return {
    yaLaAbrieron: p.filter((x) => x.abierta).sort((a, b) => b.abierta!.localeCompare(a.abierta!)),
    todaviaNo: p.filter((x) => !x.abierta),
  };
}

/** Lo que dice el panel sobre las doce personas: cuántas hay en la lista, cuántas la abrieron y cuántas faltan. */
export function avanceDeLaPrueba(enLista: number, abrieron: number): string {
  if (!enLista) return `Todavía no hay nadie en la lista. Faltan ${PERSONAS_QUE_PIDE_GOOGLE}.`;
  const abierta = abrieron === 0 ? (enLista === 1 ? "todavía no la abre" : "ninguna la ha abierto todavía") : abrieron === 1 ? "la abrió 1" : `la abrieron ${abrieron}`;
  const faltan = PERSONAS_QUE_PIDE_GOOGLE - abrieron;
  const hay = `Hay ${enLista} en la lista y ${abierta}`;
  return faltan <= 0 ? `${hay}: ya alcanza.` : `${hay}. ${faltan === 1 ? "Falta 1" : `Faltan ${faltan}`}.`;
}

/** Los días de la prueba, contados en días de la sede desde que Google contó a las doce, y el día en que se cumplen. */
export function diasDeLaPrueba(desde: string, ahora = new Date()): { van: number; cumple: Date } {
  const dia = (d: Date) => Date.parse(diaDeLaSede(d));
  const empezo = dia(new Date(desde));
  return {
    van: Math.min(DIAS_QUE_PIDE_GOOGLE, Math.max(0, Math.round((dia(ahora) - empezo) / 86_400_000))),
    cumple: new Date(empezo + DIAS_QUE_PIDE_GOOGLE * 86_400_000),
  };
}

const DIA_COMPLETO = new Intl.DateTimeFormat("es", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
/** Lo que dice el panel sobre los catorce días: cuántos van y cuándo se cumplen. */
export function avanceDeLosDias(desde: string, ahora = new Date()): string {
  const { van, cumple } = diasDeLaPrueba(desde, ahora);
  if (van >= DIAS_QUE_PIDE_GOOGLE) return "Ya se cumplieron.";
  return `${van === 0 ? "Empezaron hoy" : van === 1 ? "Va 1 día" : `Van ${van} días`}. Si nadie se sale, se cumplen el ${DIA_COMPLETO.format(cumple).replace(",", "")}.`;
}

// ---------------------------------------------------------------- sumar personas desde el panel (30-dic-2026)

/** Cuántas cuentas, como mucho, suma la Administración de una vez. */
export const MAXIMO_POR_SUMAR = 200;
/** Lo que hace falta saber de una cuenta para sumarla a la prueba. */
export type PorSumar = { id: number; nombre: string; correo: string | null; activa: boolean; aprobada: boolean };
export type NoSumada = { id: number; nombre: string; motivo: string };
export const MOTIVO_SIN_GMAIL = "No tiene un correo de Gmail en su cuenta.";
export const MOTIVO_SIN_APROBAR = "Su cuenta todavía no está aprobada.";
export const MOTIVO_SIN_CUENTA = "Esa cuenta no existe.";
/** Lo que contesta el servidor cuando la petición no sirve. */
export const SUMAR_A_NADIE = "Elige a quién sumar.";
export const SUMAR_MAL_ESCRITO = "La lista de personas no está bien. Vuelve a elegirlas.";
export const SUMAR_A_DEMASIADOS = `Se suman ${MAXIMO_POR_SUMAR} personas como mucho cada vez.`;

/**
 * Quiénes de los pedidos entran en la prueba y con qué correo (el de su cuenta, que tiene que ser de Gmail), y por qué no
 * los demás. Un correo es una sola fila: entre dos cuentas con el mismo, entra la primera que se pidió.
 */
export function quienesEntran(pedidas: readonly PorSumar[], enLaPrueba: readonly { id: number; correo: string }[]): { entran: { id: number; nombre: string; correo: string }[]; fuera: NoSumada[] } {
  const ids = new Set(enLaPrueba.map((p) => p.id));
  const correos = new Set(enLaPrueba.map((p) => p.correo.trim().toLowerCase()));
  const entran: { id: number; nombre: string; correo: string }[] = [];
  const fuera: NoSumada[] = [];
  for (const { id, nombre, ...p } of pedidas) {
    const correo = leerCorreoGoogle(p.correo);
    const motivo = ids.has(id) ? "Ya está en la lista de la prueba."
      : !p.activa ? "Esa cuenta no está activa."
      : !p.aprobada ? MOTIVO_SIN_APROBAR
      : !correo || !/@(gmail|googlemail)\.com$/.test(correo) ? MOTIVO_SIN_GMAIL
      : correos.has(correo) ? "Otra persona de la prueba tiene ese mismo correo."
      : null;
    if (motivo || !correo) {
      fuera.push({ id, nombre, motivo: motivo ?? MOTIVO_SIN_GMAIL });
      continue;
    }
    ids.add(id);
    correos.add(correo);
    entran.push({ id, nombre, correo });
  }
  return { entran, fuera };
}
