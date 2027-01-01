/**
 * Las salas de video: Oración, Eventos, «En vivo» y la clase del aula. El estado de cada una se guarda en `site_content`.
 * Se entra por la sala de la página (Jitsi, gratis) o por el enlace que pega quien dirige (Zoom, Meet, WhatsApp…).
 */
import { enlaceLimpio } from "./en-vivo";

export type SalaEnVivo = {
  isLive: boolean;
  /** El nombre de la sala de la página. Lo tiene siempre, para poder volver a ella; vacío para quien no puede entrar. */
  roomName: string;
  startedBy: number | null;
  startedByName: string;
  startedAt: string | null;
  title: string;
  /** El enlace de quien dirige. Sin él (también en las salas abiertas antes del 1-ene-2027), se entra por la de la página. */
  enlace?: string;
};
export const SALA_CERRADA: SalaEnVivo = { isLive: false, roomName: "", startedBy: null, startedByName: "", startedAt: null, title: "" };

export const LARGO_ENLACE = 500;
export const ENLACE_NO_SIRVE = "Pega el enlace completo, como te lo dan Zoom, Meet o WhatsApp: empieza con https://";

/** El enlace de una reunión, o el que venga dentro de la invitación pegada entera: solo https y sin usuario ni clave; null si no sirve. */
export function enlaceDeReunion(x: unknown): string | null {
  // la invitación de Teams trae primero el enlace de su ayuda (aka.ms): ese no es; y al copiar se pegan letras invisibles (\p{Cf})
  const limpio = typeof x === "string" ? enlaceLimpio(x.replace(/https:\/\/aka\.ms\/\S+|\p{Cf}/giu, "")) : null;
  if (!limpio || limpio.length > LARGO_ENLACE) return null;
  const { protocol, username, password } = new URL(limpio);
  return protocol === "https:" && !username && !password ? limpio : null;
}
