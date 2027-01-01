/** Las cuentas de la bandeja de la Cabina: qué entra en cada filtro, qué falta por ver y cómo queda al llegar algo en vivo. */
import { TIPOS_DE_MENSAJE, type AjustesDeEscribenos, type BandejaDeCabina, type ConversacionDeCabina, type MensajeDeCabina, type TipoDeMensaje } from "@shared/cabina-mensajes";

export type Filtro = "pendientes" | TipoDeMensaje | "apartados" | "atendidos";

const bloqueadas = (b: BandejaDeCabina) => new Set(b.conversaciones.filter((c) => c.bloqueada).map((c) => c.id));
/** Los que se ven en un filtro, del más nuevo al más viejo. */
export function enElFiltro(b: BandejaDeCabina, filtro: Filtro): MensajeDeCabina[] {
  const fuera = bloqueadas(b);
  return b.mensajes.filter((m) => {
    if (m.delEquipo) return false;
    if (filtro === "apartados") return m.apartado;
    if (filtro === "atendidos") return m.atendido !== null;
    return m.atendido === null && !fuera.has(m.conversacion) && (filtro === "pendientes" || m.tipo === filtro);
  }).reverse();
}
/** Los filtros que tienen algo, con cuántos: siempre «Por atender» primero. */
export function filtrosCon(b: BandejaDeCabina): [Filtro, number][] {
  const todos: Filtro[] = ["pendientes", ...TIPOS_DE_MENSAJE, "apartados", "atendidos"];
  return todos.map((f) => [f, enElFiltro(b, f).length] as [Filtro, number]).filter(([f, n]) => f === "pendientes" || n > 0);
}
/** Los que nadie ha mirado todavía (el número de la pestaña de la Cabina). */
export const sinLeer = (b: BandejaDeCabina): MensajeDeCabina[] => enElFiltro(b, "pendientes").filter((m) => m.visto === null);
/** La conversación entera de un oyente, en orden. */
export const hiloDe = (b: BandejaDeCabina, conversacion: number): MensajeDeCabina[] => b.mensajes.filter((m) => m.conversacion === conversacion);

export type Llegada =
  | { tipo: "mensaje"; mensaje: MensajeDeCabina; conversacion: ConversacionDeCabina }
  | { tipo: "cambio"; mensajes: MensajeDeCabina[] }
  | { tipo: "borrado"; mensaje: number }
  | { tipo: "borrada"; conversacion: number }
  | { tipo: "conversacion"; conversacion: ConversacionDeCabina }
  | { tipo: "ajustes"; ajustes: AjustesDeEscribenos };
const conEsta = (cs: ConversacionDeCabina[], c: ConversacionDeCabina) => (cs.some((x) => x.id === c.id) ? cs.map((x) => (x.id === c.id ? c : x)) : [...cs, c]);
/** La bandeja con lo que acaba de llegar por el canal en vivo. Lo mismo dos veces no se repite. */
export function conLoQueLlega(b: BandejaDeCabina, x: Llegada): BandejaDeCabina {
  switch (x.tipo) {
    case "mensaje": {
      const hay = b.mensajes.some((m) => m.id === x.mensaje.id);
      return { ...b, conversaciones: conEsta(b.conversaciones, x.conversacion), mensajes: hay ? b.mensajes : [...b.mensajes, x.mensaje].sort((p, q) => p.id - q.id) };
    }
    case "cambio": {
      const nuevos = new Map(x.mensajes.map((m) => [m.id, m]));
      return { ...b, mensajes: b.mensajes.map((m) => nuevos.get(m.id) ?? m) };
    }
    case "borrado":
      return { ...b, mensajes: b.mensajes.filter((m) => m.id !== x.mensaje) };
    case "borrada":
      return { ...b, conversaciones: b.conversaciones.filter((c) => c.id !== x.conversacion), mensajes: b.mensajes.filter((m) => m.conversacion !== x.conversacion) };
    case "conversacion":
      return { ...b, conversaciones: conEsta(b.conversaciones, x.conversacion) };
    case "ajustes":
      return { ...b, ajustes: x.ajustes };
  }
}

const HORA = new Intl.DateTimeFormat("es-US", { hour: "numeric", minute: "2-digit" });
const DIA = new Intl.DateTimeFormat("es", { weekday: "short", day: "numeric", month: "short" });
/** «ahora», «hace 5 min», «8:15 p. m.», «mié, 30 dic». */
export function hace(cuando: number, ahora = Date.now()): string {
  const min = Math.floor((ahora - cuando) / 60_000);
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  return new Date(cuando).toDateString() === new Date(ahora).toDateString() ? HORA.format(cuando) : DIA.format(cuando);
}
