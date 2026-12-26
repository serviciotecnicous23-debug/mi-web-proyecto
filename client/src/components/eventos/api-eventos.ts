// Los eventos y quiénes van (26-dic-2026). Usan las mismas claves que hooks/use-users (el panel de la Administración), así
// lo que cambia aquí se ve allá sin recargar. Crear y cambiar un evento lo hace la ventana del panel (VentanaEvento).
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Event as Evento } from "@shared/schema";
import type { Respuesta } from "@/components/comunidad/cita";
import { pedir } from "@/lib/pedir";

export type { Evento };

const EVENTOS = "/api/events";
const ASISTENTES = "/api/events/:eventId/rsvps";
const MIA = "/api/events/:eventId/my-rsvp";

export type AsistenteEvento = {
  id: number;
  eventId: number;
  userId: number;
  status: Respuesta;
  user: { id: number; username: string | null; displayName: string | null; avatarUrl: string | null };
};
/** Sin cuenta, `rsvps` llega vacía y solo se sabe cuántos confirmaron. */
export type AsistentesEvento = { rsvps: AsistenteEvento[]; count: number };

export function useEventos() {
  return useQuery({ queryKey: [EVENTOS], queryFn: () => pedir<Evento[]>("GET", EVENTOS) });
}

export function useAsistentesEvento(id: number) {
  return useQuery({ queryKey: [ASISTENTES, id], queryFn: () => pedir<AsistentesEvento>("GET", `/api/events/${id}/rsvps`) });
}

/** Lo que respondió quien mira (solo con cuenta). */
export function useMiAsistencia(id: number, conCuenta: boolean) {
  return useQuery({
    queryKey: [MIA, id],
    queryFn: () => pedir<{ status: Respuesta } | null>("GET", `/api/events/${id}/my-rsvp`),
    enabled: conCuenta,
    staleTime: 60_000,
  });
}

/** Responder (`estado`) o quitar la respuesta (`null`); se ve al momento y vuelve atrás si falla. */
export function useResponderEvento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, estado }: { id: number; estado: Respuesta | null }) =>
      estado ? pedir("POST", `/api/events/${id}/rsvp`, { status: estado, reminder: true }) : pedir("DELETE", `/api/events/${id}/rsvp`),
    onMutate: async ({ id, estado }) => {
      await qc.cancelQueries({ queryKey: [MIA, id] });
      const antes = qc.getQueryData<{ status: Respuesta } | null>([MIA, id]);
      qc.setQueryData<{ status: Respuesta } | null>([MIA, id], estado ? { status: estado } : null);
      return { antes };
    },
    onError: (_e, { id }, ctx) => qc.setQueryData([MIA, id], ctx?.antes ?? null),
    onSettled: (_d, _e, { id }) => {
      void qc.invalidateQueries({ queryKey: [MIA, id] });
      void qc.invalidateQueries({ queryKey: [ASISTENTES, id] });
      void qc.invalidateQueries({ queryKey: ["/api/notifications"] });
      void qc.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });
}

export function useBorrarEvento() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => pedir("DELETE", `/api/events/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [EVENTOS] });
      void qc.invalidateQueries({ queryKey: ["/api/calendar/events"] });
    },
  });
}

/** Hasta cuándo se cuenta «en curso» si no dice a qué hora termina. */
const DURA = 3 * 60 * 60 * 1000;

export type MomentoEvento = "ahora" | "proximo" | "pasado";
export function momentoDe(e: Evento, ahora: number): MomentoEvento {
  const empieza = new Date(e.eventDate).getTime();
  const termina = e.eventEndDate ? new Date(e.eventEndDate).getTime() : empieza + DURA;
  return ahora < empieza ? "proximo" : ahora < termina ? "ahora" : "pasado";
}

/** «En línea» si no tiene un lugar de verdad (para no ofrecer «Cómo llegar»). */
export const esEnLinea = (lugar: string) => /^(en l[ií]nea|online|virtual|por (zoom|internet|youtube|facebook)|internet)\b/i.test(lugar.trim());
